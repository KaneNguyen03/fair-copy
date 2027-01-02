import json
from pathlib import Path

import pytest
from fair_copy_batch.desk import walk
from fair_copy_batch.reader.stored import ROOT
from fair_copy_batch.vision.form import CELLS, SCHEMA
from fair_copy_batch.vision.shards import answers_of


@pytest.fixture
def elsewhere(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Path:
    for name in ("extractor-a.json", "extractor-b.json"):
        (tmp_path / name).write_bytes((walk.FOLDER / name).read_bytes())
    monkeypatch.setattr(
        walk, "KEPT", {one: tmp_path / f"extractor-{one}.json" for one in ("a", "b")}
    )
    return tmp_path


def test_the_paper_and_its_drafts_come_out_of_the_kept_readings() -> None:
    assert walk.text_of(walk.made()) == walk.MADE.read_text(encoding="utf-8")
    for reader, draft in walk.drafts().items():
        assert walk.text_of(draft) == walk.DRAFTS[reader].read_text(encoding="utf-8")


def test_the_answer_has_the_names_that_the_model_was_asked_for() -> None:
    said = json.loads(str(walk.made()["answer"]))
    (kept,) = answers_of(walk.paper_of("b"))
    with_our_names = json.loads(str(kept["content"]))
    assert list(said) == SCHEMA["required"]
    assert [set(line) for line in said["lines"]] == [set(CELLS)]
    assert list(said.values())[:-1] == list(with_our_names.values())[:-1]


def test_the_page_drawn_again_is_the_one_both_read() -> None:
    assert len(walk.page()) == 266603


@pytest.mark.parametrize(
    ("reader", "part", "name", "message"),
    [
        ("a", "pages", "key", "not read by the frozen models and settings"),
        ("b", "answers", "key", "not asked with the frozen form"),
    ],
)
def test_a_reading_by_other_models_is_refused(
    elsewhere: Path, reader: str, part: str, name: str, message: str
) -> None:
    path = elsewhere / f"extractor-{reader}.json"
    kept = json.loads(path.read_text())
    kept["paper"][part][0][name] = "another"
    path.write_text(json.dumps(kept))
    with pytest.raises(walk.ReadOtherwise, match=message):
        walk.refuse_another_reading()


def test_two_pictures_and_another_record_are_refused(elsewhere: Path) -> None:
    path = elsewhere / "extractor-b.json"
    kept = json.loads(path.read_text())
    kept["frozenRecord"] = "another"
    kept["paper"]["pictures"][0]["sha256"] = "another"
    path.write_text(json.dumps(kept))
    with pytest.raises(
        walk.ReadOtherwise, match="did not read one picture; the frozen"
    ):
        walk.refuse_another_reading()


def test_the_runs_are_named_with_their_commits() -> None:
    for reader in ("a", "b"):
        kept = walk.kept(reader)
        assert {name: kept[name] for name in walk.RUNS[reader]} == walk.RUNS[reader]
    assert (ROOT / "evals" / "walk").is_dir()
