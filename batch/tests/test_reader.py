import copy
import json
from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest
from fair_copy_batch.generator.truth import fill
from fair_copy_batch.golden import sealed, sets
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.mapper.words import lines_of, seen_words
from fair_copy_batch.reader import checks, frozen, losses, outlet, runs
from fair_copy_batch.reader.checks import in_place, problems
from fair_copy_batch.reader.mapping import drafts_of, words_of
from fair_copy_batch.reader.pictures import shard_of
from fair_copy_batch.reader.shards import LeakError, packed, papers_read
from fair_copy_batch.reader.stored import (
    ROOT,
    SETTINGS,
    Page,
    Quad,
    TextLine,
    as_json,
    from_json,
    page_key,
)
from fair_copy_batch.reader.truths import truths_of

Paper = dict[str, Any]
SPLITS = ("calibration", "test")


def committed(folder: str, split: str, reader: str = "extractor-a") -> Paper:
    path = ROOT / "evals" / folder / f"{reader}-{split}.json"
    found: Paper = json.loads(path.read_text())
    return found


@pytest.fixture(scope="module")
def papers() -> list[Paper]:
    found: list[Paper] = committed("words", "calibration")["papers"]
    return found


@pytest.fixture(scope="module")
def few() -> tuple[list[Paper], dict[str, Any]]:
    items = shard_of("calibration", "generated", 0, 60)
    kept = {str(item["id"]) for item in items}
    mine = [
        paper
        for paper in committed("words", "calibration")["papers"]
        if paper["id"] in kept
    ]
    places: dict[str, Any] = truths_of("generated", items)["places"]  # type: ignore[assignment]  # the truths are plain JSON
    return mine, places


def placeless(value: object) -> object:
    if isinstance(value, dict):
        return {k: [] if k == "at" else placeless(v) for k, v in value.items()}
    return [placeless(one) for one in value] if isinstance(value, list) else value


@pytest.mark.parametrize("split", SPLITS)
def test_the_fields_are_made_again_from_the_committed_words(split: str) -> None:
    own = [
        one for one in committed("words", split)["papers"] if one["source"] != "cord"
    ]
    drafts = drafts_of(own, "rules")["documents"]
    assert isinstance(drafts, list)
    predicted = {
        one["id"]: one.get("document")
        for one in committed("predictions", split)["documents"]
    }
    for filled in fill([one["draft"] for one in drafts]):
        assert placeless(json.loads(filled.truth)) == predicted[filled.id], filled.id
    features = {
        one["id"]: one["fields"] for one in committed("features", split)["documents"]
    }
    assert all(one["features"] == features[one["id"]] for one in drafts)


@pytest.mark.parametrize("split", SPLITS)
def test_a_committed_run_has_no_problem(split: str) -> None:
    run = committed("words", split)["papers"]
    assert problems(split, run) == []
    assert len(run) == len(items_of(split, ("generated", "cord", "fatura")))


def read_twice(run: list[Paper]) -> None:
    run += copy.deepcopy(run[:4])


def skipped(run: list[Paper]) -> None:
    del run[7]


def sealed_read(run: list[Paper]) -> None:
    every = json.loads((sets.OUT / "sets.json").read_text())
    kept = {str(item["id"]) for item in sealed.unsealed(every)}
    closed = next(str(item["id"]) for item in every if str(item["id"]) not in kept)
    run.append({**copy.deepcopy(run[0]), "id": closed})


def words_of_the_next(run: list[Paper]) -> None:
    pages = [(paper["pictures"], paper["pages"]) for paper in run]
    for paper, (pictures, read) in zip(run, pages[1:] + pages[:1], strict=True):
        paper["pictures"], paper["pages"] = pictures, read


def second_page_lost(run: list[Paper]) -> None:
    paper = next(one for one in run if len(one["pages"]) > 1)
    paper["pages"].pop()


def another_model(run: list[Paper]) -> None:
    for paper in run:
        for page in paper["pages"]:
            page["recognition"] = "general"
            page["key"] = page_key(page["picture"], "general", SETTINGS)


def other_settings(run: list[Paper]) -> None:
    for page in run[0]["pages"]:
        settings = {**SETTINGS, "box threshold": 0.6}
        page["key"] = page_key(page["picture"], "latin", settings)


def text_left_in(run: list[Paper]) -> None:
    receipt = next(one for one in run if one["source"] == "cord")
    receipt["pages"][0]["lines"][0][0] = "Harbour soup"


@pytest.mark.parametrize(
    ("bend", "said"),
    [
        (read_twice, "was read 2 times"),
        (skipped, "has no result and no line"),
        (sealed_read, "is not a paper of calibration"),
        (words_of_the_next, "was not read from its own pages, in order"),
        (second_page_lost, "was not read from its own pages, in order"),
        (another_model, "was not read by the frozen models and settings"),
        (other_settings, "was not read by the frozen models and settings"),
        (text_left_in, "still holds a receipt's text"),
    ],
)
def test_a_broken_pipeline_is_refused_by_name(
    bend: Callable[[list[Paper]], None], said: str, papers: list[Paper]
) -> None:
    run = copy.deepcopy(papers)
    bend(run)
    assert any(said in one for one in problems("calibration", run))


def test_rules_that_moved_after_the_freeze_are_refused(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(frozen, "rules_hash", lambda: "0" * 64)
    assert frozen.moved() == ["the rules are not the frozen ones"]
    frozen.refuse_what_moved("dev")
    with pytest.raises(frozen.NotFrozenError, match="rules"):
        frozen.refuse_what_moved("test")


def turned(page: Paper) -> Paper:
    lines = [
        [
            text,
            score,
            [
                value
                for at in range(0, 8, 2)
                for value in (quad[at + 1], page["width"] - quad[at])
            ],
        ]
        for text, score, quad in page["lines"]
    ]
    return {**page, "width": page["height"], "height": page["width"], "lines": lines}


def half_scale(page: Paper) -> Paper:
    lines = [
        [text, score, [v // 2 for v in quad]] for text, score, quad in page["lines"]
    ]
    return {**page, "lines": lines}


def as_read(page: Paper) -> Paper:
    return page


@pytest.mark.parametrize(
    ("bend", "refused"), [(as_read, False), (turned, True), (half_scale, True)]
)
def test_words_that_do_not_stand_where_the_key_says_are_refused(
    bend: Callable[[Paper], Paper],
    refused: bool,
    few: tuple[list[Paper], dict[str, Any]],
) -> None:
    mine, places = few
    bent = [{**one, "pages": [bend(page) for page in one["pages"]]} for one in mine]
    placed = losses.agreement(places, bent)
    run = [{**one, "placed": placed[one["id"]]} for one in bent]
    said = [one for one in in_place(run) if one.startswith("generated")]
    assert bool(said) == refused


def test_the_truth_of_the_next_paper_does_not_fit_the_words_of_this_one(
    few: tuple[list[Paper], dict[str, Any]],
) -> None:
    mine, places = few
    names = [one["id"] for one in mine]
    shifted = dict(
        zip(names, [places[one] for one in names[1:] + names[:1]], strict=True)
    )
    placed = losses.agreement(shifted, mine)
    run = [{**one, "placed": placed[one["id"]]} for one in mine]
    assert any(one.startswith("generated") for one in in_place(run))


def quad(left: int, top: int, right: int, bottom: int, lean: float = 0.0) -> Quad:
    down = round(lean * (right - left))
    return ((left, top), (right, top + down), (right, bottom + down), (left, bottom))


def page_of(*lines: tuple[str, Quad]) -> Page:
    read = tuple(TextLine(text, 0.9, at) for text, at in lines)
    return Page("0" * 64, "1" * 64, "latin", 1000, 1400, 1.0, read)


AT = [{"page": 1, "box": [0.1, 0.1, 0.3, 0.12]}]


@pytest.mark.parametrize(
    ("lines", "part"),
    [
        ([], losses.NOT_FOUND),
        ([("£12.00", quad(700, 140, 900, 168))], losses.NOT_FOUND),
        ([("£12.80", quad(100, 140, 300, 168))], losses.READ_WRONG),
        ([("Total: £12.00", quad(60, 138, 310, 170))], losses.MAPPER),
        (
            [("£ 12", quad(100, 140, 180, 168)), (".00", quad(180, 140, 300, 168))],
            losses.MAPPER,
        ),
    ],
)
def test_a_loss_gets_the_first_cause_that_fits(
    lines: list[tuple[str, Quad]], part: str
) -> None:
    assert losses.part_of("£12.00", AT, [page_of(*lines)]) == part


def test_a_letter_the_model_cannot_write_and_a_wrong_language_stand_apart() -> None:
    judged: list[dict[str, object]] = [
        {
            "id": "one",
            "language": "vi",
            "values": [["buyerName", "wrong"], ["total", "wrong"]],
        }
    ]
    places: dict[str, Any] = {
        "one": {
            "buyerName": {"text": "Công ty Suất", "at": AT},
            "total": {"text": "12.000", "at": AT},
        }
    }
    page = page_of(("Công ty Sut 12.000", quad(100, 140, 300, 168)))
    paper: Paper = {
        "id": "one",
        "pages": [
            {
                "picture": page.picture,
                "key": page.key,
                "recognition": "latin",
                "width": 1000,
                "height": 1400,
                "seconds": 1,
                "lines": [
                    [
                        "Công ty Sut 12.000",
                        0.9,
                        [100, 140, 300, 140, 300, 168, 100, 168],
                    ]
                ],
            }
        ],
    }
    read: list[dict[str, object]] = [{"id": "one", "document": {"locale": "en-GB"}}]
    found = losses.split_in_three(judged, read, places, [paper])
    assert found[0]["lost"] == {
        "buyerName": losses.UNWRITABLE,
        "total": losses.LANGUAGE,
    }


def test_the_lines_of_a_leaning_page_are_levelled() -> None:
    rows = [
        (f"item number {row}", quad(100, 200 + 40 * row, 420, 228 + 40 * row, 0.08))
        for row in range(6)
    ]
    amounts = [
        (f"{row}.50", quad(800, 256 + 40 * row, 870, 284 + 40 * row, 0.08))
        for row in range(6)
    ]
    page = page_of(*rows, *amounts)
    words = seen_words(
        [(one.text, one.score, one.quad) for one in page.lines], 1000, 1400, 1
    )
    assert [line.text for line in lines_of(words)] == [
        f"item number {row} {row}.50" for row in range(6)
    ]


def test_a_page_with_no_words_is_read_as_a_paper_with_nothing_on_it() -> None:
    page = page_of()
    assert words_of([page]) == []
    paper: Paper = {
        "id": "generated-000004",
        "source": "generated",
        "pictures": [],
        "pages": [
            {
                **copy.deepcopy(committed("words", "test")["papers"][0]["pages"][0]),
                "lines": [],
            }
        ],
    }
    documents = drafts_of([paper], "rules")["documents"]
    assert isinstance(documents, list)
    assert documents[0]["draft"]["lineItems"] == {"status": "absent"}
    assert from_json(paper["pages"][0]).lines == ()


def test_a_paper_without_a_result_is_refused_by_name_and_stays_in_the_run() -> None:
    lost: Paper = {
        "id": "generated-000004",
        "source": "generated",
        "missing": "the reader gave no result",
        "pictures": [{"sha256": "0" * 64, "bytes": 1}],
    }
    documents = drafts_of([lost], "rules")["documents"]
    assert documents == [
        {
            "id": "generated-000004",
            "source": "generated",
            "pages": lost["pictures"],
            "refused": "the reader gave no result",
        }
    ]


@pytest.mark.parametrize("split", SPLITS)
def test_a_withheld_receipt_passes_the_outlet(split: str) -> None:
    for reader in (
        "oracle-words-our-rules",
        "extractor-a",
        "words-of-a-the-nearest-number",
    ):
        documents = committed("predictions", split, reader)["documents"]
        receipts = [one for one in documents if one["id"].startswith("cord-")]
        assert len(receipts) == len(items_of(split, ("cord",)))
        assert list(outlet.leaks({"documents": receipts})) == []


def test_a_word_of_a_receipt_does_not_pass_the_outlet() -> None:
    planted = {"papers": [{"pages": [{"lines": [["Harbour soup", 0.9, [1, 2]]]}]}]}
    assert list(outlet.leaks(planted)) == [
        "$.papers[0].pages[0].lines[0][0]: a text that may not leave the runner"
    ]
    assert list(outlet.leaks({"Harbour soup": 1})) == [
        "$: a name that may not leave the runner"
    ]


@pytest.mark.parametrize(
    "planted",
    [
        {"text": "withheld Harbour soup"},
        {"value": {"text": "Harbour soup"}},
        {"flagged": ["total", "tax", "Harbour soup"]},
    ],
)
def test_the_outlet_reads_every_text_to_its_end(planted: Paper) -> None:
    assert len(list(outlet.leaks({"documents": [planted]}))) == 1


def invented(source: str, *pages: tuple[str, ...]) -> Paper:
    pictures = [
        f"{number}{source.encode().hex()}".ljust(64, "0")
        for number in range(1, max(1, len(pages)) + 1)
    ]
    read = [
        Page(
            picture,
            page_key(picture, "latin", SETTINGS),
            "latin",
            1000,
            1400,
            1.0,
            tuple(TextLine(text, 0.9, quad(100, 140, 300, 168)) for text in texts),
        )
        for picture, texts in zip(
            pictures, pages or (("Harbour soup", "12.000"),), strict=True
        )
    ]
    return {
        "id": "cord-test-0001" if source == "cord" else f"{source}-invented",
        "source": source,
        "pictures": [{"sha256": picture, "bytes": 1} for picture in pictures],
        "words": "0" * 64,
        "pages": [as_json(page) for page in read],
    }


READER = {"processor": "one", "loadSeconds": 1.0, "versions": {}}


def judged_of(paper: Paper) -> Paper:
    return {
        "id": paper["id"],
        "source": paper["source"],
        "language": "id",
        "values": [],
    }


@pytest.mark.parametrize("leaks_in", [None, "rules", "nearest"])
def test_the_job_refuses_to_pack_a_text_of_a_receipt(
    leaks_in: str | None, tmp_path: Path
) -> None:
    receipt = invented("cord")

    def scored(mode: str) -> Paper:
        name = "Harbour soup" if mode == leaks_in else "withheld"
        document = {"fields": {"supplierName": {"status": "read", "text": name}}}
        return {
            "judged": [judged_of(receipt)],
            "documents": [
                {"id": receipt["id"], "document": {**document, "locale": "id-ID"}}
            ],
        }

    for file, value in {
        "ocr.json": READER,
        "judged-rules.json": scored("rules"),
        "judged-nearest.json": scored("nearest"),
        "truths.json": {"places": {receipt["id"]: {}}},
        "rules.json": {"documents": []},
    }.items():
        (tmp_path / file).write_text(json.dumps(value))
    if leaks_in is None:
        shard = packed("test", "cord", [receipt], tmp_path)
        assert "Harbour" not in json.dumps(shard)
    else:
        with pytest.raises(LeakError):
            packed("test", "cord", [receipt], tmp_path)


def test_a_paper_the_reader_gave_nothing_for_stays_in_the_shard(tmp_path: Path) -> None:
    read = invented("generated")
    lost = {"id": "generated-lost", "pages": [{"sha256": "f" * 64, "bytes": 1}]}
    index = [{"id": read["id"], "pages": read["pictures"]}, lost]
    (tmp_path / "index.json").write_text(json.dumps(index))
    (tmp_path / "words").mkdir()
    (tmp_path / "words" / "one.json").write_text(json.dumps(read["pages"][0]))
    items: list[dict[str, object]] = [{"id": read["id"]}, {"id": "generated-lost"}]
    papers = papers_read("generated", items, tmp_path)
    assert [paper.get("missing") for paper in papers] == [
        None,
        "the reader gave no result",
    ]


@pytest.mark.parametrize(
    ("receipt", "refused"),
    [
        ([("withheld", "withheld")], None),
        ([("withheld", "Harbour soup")], "still holds a receipt's text"),
        ([("withheld",), ("Harbour soup",)], "still holds a receipt's text"),
        (None, "has no result and no line"),
    ],
)
def test_a_run_that_fails_a_check_is_not_written(
    receipt: list[tuple[str, ...]] | None,
    refused: str | None,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    shards = {
        source: invented(source, *(receipt or []))
        if source == "cord"
        else invented(source)
        for source in checks.SOURCES
    }

    def papers_of(split: str, source: str) -> list[dict[str, object]]:
        return [{"id": shards[source]["id"]}]

    for source, paper in shards.items():
        folder = tmp_path / "shards" / source
        folder.mkdir(parents=True)
        shard = {
            "split": "test",
            "source": source,
            "reader": READER,
            "papers": [] if source == "cord" and receipt is None else [paper],
            "judged": [{**judged_of(paper), "lost": {}}],
            "placed": {paper["id"]: [9, 10]},
            "documents": [{"id": paper["id"], "refused": "none", "pages": []}],
            "nearest": [{"id": paper["id"], "refused": "none", "pages": []}],
            "features": {},
        }
        (folder / "shard.json").write_text(json.dumps(shard))
    monkeypatch.setattr(checks, "papers_of", papers_of)
    monkeypatch.setattr(runs, "papers_of", papers_of)
    monkeypatch.setattr(runs, "fatura_judged", lambda split, shard: None)
    monkeypatch.setattr(runs, "EVALS", tmp_path / "evals")
    monkeypatch.setattr(runs, "RUNS", tmp_path / "runs")
    if refused is None:
        counted = runs.collected("test", tmp_path / "shards")
        assert counted == {"papers": 3, "without a result": 0}
        assert (tmp_path / "evals" / "words" / "extractor-a-test.json").is_file()
    else:
        with pytest.raises(runs.BrokenRunError, match=refused):
            runs.collected("test", tmp_path / "shards")
        assert not (tmp_path / "evals").exists()


def test_six_values_in_ten_stand_in_place_and_no_source_goes_uncounted() -> None:
    def run(there: int) -> list[Paper]:
        return [{"source": one, "placed": [there, 100]} for one in checks.SOURCES]

    assert in_place(run(60)) == []
    assert len(in_place(run(59))) == 3
    assert len(in_place(run(60)[1:])) == 1
