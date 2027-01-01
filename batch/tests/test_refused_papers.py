import json
from collections.abc import Iterable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import pytest
from fair_copy_batch.guard.rules import RefusedFile, Word
from fair_copy_batch.mapper.command import MAPPERS
from fair_copy_batch.mapper.rules import Mapped, detect
from fair_copy_batch.reader import runs as runs_of_a
from fair_copy_batch.reader import shards as shards_of_a
from fair_copy_batch.reader.checks import SOURCES
from fair_copy_batch.reader.stored import ROOT
from fair_copy_batch.vision import checks, invented
from fair_copy_batch.vision import runs as runs_of_b
from fair_copy_batch.vision import shards as shards_of_b

Item = dict[str, Any]
SPLIT = "calibration"
KEPT_BY_A = ("words", "features", "losses")
KEPT_BY_B = ("answers", "features")


def path_of(folder: str, reader: str) -> str:
    return f"{folder}/extractor-{reader}-{SPLIT}.json"


def committed(folder: str, reader: str) -> Item:
    found: Item = json.loads((ROOT / "evals" / path_of(folder, reader)).read_text())
    return found


def by_id(members: Iterable[Item]) -> dict[str, Item]:
    return {str(one["id"]): one for one in members}


@dataclass
class Joining:
    root: Path
    refused_by_a: dict[str, Word] = field(default_factory=dict)
    refused_by_b: dict[str, Word] = field(default_factory=dict)

    @property
    def evals(self) -> Path:
        return self.root / "evals"

    def private(self, name: str, papers: list[Item], refused: dict[str, Word]) -> Path:
        folder = self.root / "private" / name
        for part in ("words", "answers"):
            (folder / part).mkdir(parents=True)
        at_the_door = {
            identifier: word
            for identifier, word in refused.items()
            if word != Word.NOT_ASKED
        }
        index = [
            {
                "id": paper["id"],
                "pages": paper["pictures"],
                **(
                    RefusedFile(at_the_door[paper["id"]]).told()
                    if paper["id"] in at_the_door
                    else {}
                ),
            }
            for paper in papers
        ]
        late = {
            paper["pictures"][-1]["sha256"]: RefusedFile(refused[paper["id"]]).told()
            for paper in papers
            if refused.get(paper["id"]) == Word.NOT_ASKED
        }
        for paper in papers:
            read = [*paper.get("pages", []), *paper.get("answers", [])]
            for one in read:
                if paper["id"] not in at_the_door and one["picture"] not in late:
                    part = "words" if "pages" in paper else "answers"
                    (folder / part / f"{one['picture']}.json").write_text(
                        json.dumps(one)
                    )
        (folder / "index.json").write_text(json.dumps(index))
        (folder / "refused.json").write_text(json.dumps(late))
        return folder

    def shard(self, reader: str, name: str, shard: Item) -> None:
        folder = self.root / f"shards-{reader}" / name.replace("/", "-")
        folder.mkdir(parents=True)
        (folder / "shard.json").write_text(json.dumps(shard))

    def documents(self, reader: str, drafts: str) -> dict[str, Item]:
        truths = self.root / "no-truths.json"
        truths.write_text(json.dumps({"entries": [], "doubtful": {}}))
        path = self.root / f"runs-{reader}" / f"{drafts}-{SPLIT}.json"
        return by_id(runs_of_a.judged_by_scorer(path, truths)[1])

    def by_a(self) -> dict[str, Any]:
        kept = committed("words", "a")
        features = by_id(committed("features", "a")["documents"])
        lost = by_id(committed("losses", "a")["documents"])
        documents = by_id(committed("predictions", "a")["documents"])
        for source in SOURCES:
            mine = [one for one in kept["papers"] if one["source"] == source]
            private = self.private(f"a-{source}", mine, self.refused_by_a)
            papers = shards_of_a.papers_read(source, mine, private)
            for paper, one in zip(papers, mine, strict=True):
                if "words" in paper:
                    paper["words"] = one["words"]
            read = [str(one["id"]) for one in papers if "missing" not in one]
            given = [
                documents[str(one["id"])]
                if "missing" not in one
                else {
                    "id": one["id"],
                    "pages": one["pictures"],
                    "seconds": 0,
                    "refused": one["missing"],
                }
                for one in papers
            ]
            shard = {
                "split": SPLIT,
                "source": source,
                "reader": {
                    **kept["run"],
                    "versions": {
                        name: kept["settings"][name]
                        for name in ("paddlepaddle", "paddleocr")
                    },
                },
                "papers": papers,
                "judged": [lost[one["id"]] for one in mine],
                "placed": {one["id"]: one["placed"] for one in mine},
                "documents": given,
                "nearest": given,
                "features": {
                    one: features[one]["fields"] for one in read if one in features
                },
            }
            self.shard("a", source, shard)
        return runs_of_a.collected(SPLIT, self.root / "shards-a")

    def by_b(self) -> dict[str, Any]:
        kept = committed("answers", "b")
        asked = runs_of_b.as_said(kept["papers"])
        features = by_id(committed("features", "b")["documents"])
        documents = by_id(committed("predictions", "b")["documents"])
        for name in dict.fromkeys(str(one["shard"]) for one in asked):
            mine: list[Item] = [one for one in asked if one["shard"] == name]
            source = name.split("/")[0]
            private = self.private(f"b-{name}", mine, self.refused_by_b)
            papers = shards_of_b.papers_read(source, mine, private)
            read = [str(one["id"]) for one in papers if "missing" not in one]
            shard = {
                "split": SPLIT,
                "source": source,
                "shard": name,
                "reader": kept["run"],
                "papers": papers,
                "features": {
                    one: features[one]["fields"] for one in read if one in features
                },
                "fits": {
                    one["id"]: one["fits"]
                    if one["id"] in read
                    else [0, one["fits"][1], 0]
                    for one in mine
                },
            }
            if source == "cord":
                shard["papers"] = [shards_of_b.without_text(one) for one in papers]
                shard["documents"] = [
                    documents[str(one["id"])]
                    if "missing" not in one
                    else shards_of_b.document_of(one)
                    for one in papers
                ]
            self.shard("b", name, shard)
        return runs_of_b.collected(SPLIT, self.root / "shards-b")


@pytest.fixture
def joining(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Joining:
    found = Joining(tmp_path)
    fits = {one["id"]: one["fits"] for one in committed("answers", "b")["papers"]}
    monkeypatch.setattr(runs_of_a, "EVALS", found.evals)
    monkeypatch.setattr(runs_of_b, "EVALS", found.evals)
    monkeypatch.setattr(runs_of_a, "RUNS", tmp_path / "runs-a")
    monkeypatch.setattr(runs_of_b, "RUNS", tmp_path / "runs-b")
    monkeypatch.setattr(runs_of_a, "fatura_judged", lambda split, shard: None)
    monkeypatch.setitem(MAPPERS, "nearest", lambda words: Mapped(*detect([])))
    monkeypatch.setattr(runs_of_b, "truths_of", lambda source, items: {"places": {}})
    monkeypatch.setattr(
        runs_of_b,
        "fits_of",
        lambda places, documents: {
            one["id"]: [0, fits[one["id"]][1], 0]
            if one.get("refused") in set(Word)
            else fits[one["id"]]
            for one in documents
        },
    )
    return found


def of_each_source(at: int, word: Word) -> dict[str, Word]:
    papers = committed("words", "a")["papers"]
    return {
        [str(one["id"]) for one in papers if one["source"] == source][at]: word
        for source in SOURCES
    }


def lines_of(path: Path, away: dict[str, Word]) -> list[str]:
    return [
        line
        for line in path.read_text().splitlines()
        if not any(f'"id":"{one}"' in line for one in away)
    ]


def test_refused_and_unasked_papers_go_through_the_joining_and_move_no_other(
    joining: Joining,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    by_both = of_each_source(3, Word.BROKEN)
    by_a_alone = of_each_source(7, Word.TOO_LONG)
    by_the_clock = of_each_source(5, Word.NOT_ASKED)
    joining.refused_by_a = {**by_both, **by_a_alone}
    joining.refused_by_b = {**by_both, **by_the_clock}
    assert joining.by_a()["without a result"] == len(joining.refused_by_a)
    assert joining.by_b()["not read"] == joining.refused_by_b
    for reader, drafts, folders, away in (
        ("a", "rules", KEPT_BY_A, joining.refused_by_a),
        ("b", "form", KEPT_BY_B, joining.refused_by_b),
    ):
        for folder in folders:
            name = path_of(folder, reader)
            assert lines_of(joining.evals / name, away) == lines_of(
                ROOT / "evals" / name, away
            )
        made = joining.documents(reader, drafts)
        before = by_id(committed("predictions", reader)["documents"])
        assert list(made) == list(before)
        assert {
            identifier: one.get("refused")
            for identifier, one in made.items()
            if one != before[identifier]
        } == away
    assert not set(joining.refused_by_a) & set(checks.seen_by_a(SPLIT))
    written: list[str] = []
    monkeypatch.setattr(invented, "saved", lambda _, text: written.append(text))
    monkeypatch.setattr(invented, "not_on_the_paper", lambda *_: [])
    invented.main(SPLIT, "b")
    held = json.loads(written[0])
    nobody_can_say = [one for one in joining.refused_by_a if one.startswith("fatura")]
    assert held["leftOut"] == nobody_can_say
    assert len(nobody_can_say) == 2
    printed = [one["id"] for one in committed("invented", "b")["documents"]]
    assert [one["id"] for one in held["documents"]] == [
        one for one in printed if one not in nobody_can_say
    ]
    assert capsys.readouterr().out.endswith(
        f"2 left out since A has no reading of them: {', '.join(nobody_can_say)}\n"
    )


def test_a_paper_that_neither_reader_read_is_not_told_as_left_out(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    read_by_a = invented.read_by_a(SPLIT)
    by_b_alone, by_nobody = list(read_by_a)[3], list(read_by_a)[5]
    prediction = committed("predictions", "b")
    for one in prediction["documents"]:
        if one["id"] == by_nobody:
            del one["document"]
            one["refused"] = Word.BROKEN
    (tmp_path / "predictions").mkdir()
    (tmp_path / path_of("predictions", "b")).write_text(json.dumps(prediction))
    written: list[str] = []
    monkeypatch.setattr(invented, "EVALS", tmp_path)
    monkeypatch.setattr(
        invented,
        "read_by_a",
        lambda _: {
            one: words
            for one, words in read_by_a.items()
            if one not in (by_b_alone, by_nobody)
        },
    )
    monkeypatch.setattr(invented, "not_on_the_paper", lambda *_: [])
    monkeypatch.setattr(invented, "saved", lambda _, text: written.append(text))
    invented.main(SPLIT, "b")
    held = json.loads(written[0])
    assert held["leftOut"] == [by_b_alone]
    assert not {by_b_alone, by_nobody} & {one["id"] for one in held["documents"]}
