import copy
import json
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

import pytest
from fair_copy_batch.generator.truth import fill
from fair_copy_batch.golden import sealed
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.reader.pictures import papers_of
from fair_copy_batch.reader.stored import ROOT
from fair_copy_batch.reader.truths import truths_of
from fair_copy_batch.vision import frozen
from fair_copy_batch.vision.checks import problems, too_little_found
from fair_copy_batch.vision.fits import fits_of
from fair_copy_batch.vision.read import MOST_REPEATS
from fair_copy_batch.vision.runs import as_said
from fair_copy_batch.vision.shards import drafts_of

Item = dict[str, Any]
SPLITS = ("calibration", "test")


@dataclass
class Run:
    papers: list[Item]
    documents: dict[str, Item]
    features: Item

    def first(self, source: str) -> Item:
        return next(one for one in self.papers if one["source"] == source)


def read(folder: str, split: str) -> Item:
    found: Item = json.loads(
        (ROOT / "evals" / folder / f"extractor-b-{split}.json").read_text()
    )
    return found


def committed(split: str) -> Run:
    return Run(
        as_said(read("answers", split)["papers"]),
        {one["id"]: one for one in read("predictions", split)["documents"]},
        {one["id"]: one["fields"] for one in read("features", split)["documents"]},
    )


@pytest.fixture(scope="module")
def calibration() -> Run:
    return committed("calibration")


def said_of(run: Run, split: str = "calibration") -> list[str]:
    return problems(split, run.papers, run.documents, run.features)


@pytest.mark.parametrize("split", SPLITS)
def test_a_committed_run_has_no_problem(split: str) -> None:
    run = committed(split)
    assert said_of(run, split) == []
    assert len(run.papers) == len(items_of(split, ("generated", "cord", "fatura")))


def placeless(value: object) -> object:
    if isinstance(value, dict):
        return {k: [] if k == "at" else placeless(v) for k, v in value.items()}
    return [placeless(one) for one in value] if isinstance(value, list) else value


@pytest.mark.parametrize("split", SPLITS)
def test_the_fields_are_made_again_from_the_committed_answers(split: str) -> None:
    run = committed(split)
    own = [one for one in run.papers if one["source"] != "cord"]
    drafts = drafts_of(own)["documents"]
    assert isinstance(drafts, list)
    refused = {one["id"]: one["refused"] for one in drafts if "refused" in one}
    for identifier, why in refused.items():
        assert run.documents[identifier]["refused"] == why
    for filled in fill([one["draft"] for one in drafts if "draft" in one]):
        document = run.documents[filled.id]
        if "refused" not in document:
            assert placeless(json.loads(filled.truth)) == document["document"]


def turned(run: Run) -> None:
    for answer in run.first("generated")["answers"]:
        answer["width"], answer["height"] = answer["height"], answer["width"]


def another_picture_sent(run: Run) -> None:
    one, other = run.papers[:2]
    one["answers"][0]["picture"] = other["answers"][0]["picture"]


def pictures_of_the_next(run: Run) -> None:
    shard = [one for one in run.papers if one["shard"] == run.papers[0]["shard"]]
    kept = [(one["pictures"], one["answers"]) for one in shard]
    for paper, (pictures, answers) in zip(shard, kept[1:] + kept[:1], strict=True):
        paper["pictures"], paper["answers"] = pictures, answers


def empty_taken_as_read(run: Run) -> None:
    document = run.documents[run.papers[0]["id"]]["document"]
    document["fields"] = {name: {"status": "absent"} for name in document["fields"]}
    document["lineItems"] = {"status": "absent"}


def one_line_over_and_over(run: Run) -> None:
    lines = next(
        one["document"]["lineItems"]
        for one in run.documents.values()
        if one.get("document", {}).get("lineItems", {}).get("rows")
    )
    lines["rows"] = lines["rows"][:1] * (MOST_REPEATS + 1)


def cut_off(run: Run) -> None:
    run.first("cord")["answers"][0]["finish"] = "length"


def shard_scored_twice(run: Run) -> None:
    shard = run.papers[0]["shard"]
    run.papers += copy.deepcopy([one for one in run.papers if one["shard"] == shard])


def paper_lost(run: Run) -> None:
    del run.papers[7]


def sealed_read(run: Run) -> None:
    every = json.loads((ROOT / "docs" / "golden" / "sets.json").read_text())
    kept = {str(item["id"]) for item in sealed.unsealed(every)}
    closed = next(str(item["id"]) for item in every if str(item["id"]) not in kept)
    run.documents[closed] = run.documents[run.papers[0]["id"]]
    run.papers.append({**copy.deepcopy(run.papers[0]), "id": closed})


def words_of_the_next(run: Run) -> None:
    items = papers_of("calibration", "generated")[:4]
    names = [str(item["id"]) for item in items]
    places = truths_of("generated", items)["places"]
    assert isinstance(places, dict)
    mine = [one for one in run.papers if one["id"] in names]
    said = [one["answers"] for one in mine]
    moved = [
        {**one, "answers": answers}
        for one, answers in zip(mine, said[1:] + said[:1], strict=True)
    ]
    documents = drafts_of(moved)["documents"]
    assert isinstance(documents, list)
    for paper, fits in zip(mine, fits_of(places, documents).values(), strict=True):
        paper["fits"] = fits


def page_before_from_the_cache(run: Run) -> None:
    run.papers[3]["answers"][0]["cachedTokens"] = 2100


def last_answer_again(run: Run) -> None:
    one, other = [one for one in run.papers if one["source"] == "generated"][:2]
    for part in ("content", "tokens"):
        other["answers"][0][part] = one["answers"][0][part]


def another_prompt(run: Run) -> None:
    for paper in run.papers:
        for answer in paper["answers"]:
            answer["key"] = "0" * 64


def probability_of_another_field(run: Run) -> None:
    fields = run.features[run.first("generated")["id"]]
    fields["total"], fields["supplierName"] = fields["supplierName"], fields["total"]


def receipt_text_left_in(run: Run) -> None:
    run.first("cord")["answers"][0]["content"] = "Harbour soup"


@pytest.mark.parametrize(
    ("bend", "said"),
    [
        (turned, "a picture turned or scaled"),
        (another_picture_sent, "an answer to another picture"),
        (pictures_of_the_next, "not the pictures of this paper"),
        (empty_taken_as_read, "an empty answer, taken as read"),
        (one_line_over_and_over, "one line over and over, taken as read"),
        (cut_off, "an answer cut off, taken as read"),
        (shard_scored_twice, "was read 2 times"),
        (paper_lost, "has no result and no line"),
        (sealed_read, "is not a paper of calibration"),
        (words_of_the_next, "values of another paper"),
        (page_before_from_the_cache, "tokens came from the page before"),
        (last_answer_again, "has word for word the answer of"),
        (another_prompt, "not asked by the frozen form, model and settings"),
        (probability_of_another_field, "a probability that is not of its own value"),
        (receipt_text_left_in, "still holds a receipt's text"),
    ],
)
def test_a_broken_run_is_refused_by_name(
    bend: Callable[[Run], None], said: str, calibration: Run
) -> None:
    run = copy.deepcopy(calibration)
    bend(run)
    assert any(said in one for one in said_of(run))


LATE = "not asked, the time was up"


def cut_after(run: Run, pages: int) -> str:
    shard = [one for one in run.papers if one["shard"] == "generated/6/10"]
    pictures = sorted(page["sha256"] for one in shard for page in one["pictures"])
    late = [
        one
        for one in shard
        if any(page["sha256"] in pictures[pages:] for page in one["pictures"])
    ]
    for paper in late:
        paper["answers"], paper["missing"] = [], LATE
        paper["fits"] = [0, paper["fits"][1], 0]
    return "; ".join(f"{one['id']}: {LATE}" for one in shard if one in late)


@pytest.mark.parametrize("pages", [10, 12, 13])
def test_a_paper_that_was_not_asked_does_not_count_against_its_shard(
    pages: int, calibration: Run
) -> None:
    run = copy.deepcopy(calibration)
    assert cut_after(run, pages)
    assert too_little_found(run.papers) == []


def test_a_shard_that_gave_too_little_names_what_was_not_asked_beside_it(
    calibration: Run,
) -> None:
    run = copy.deepcopy(calibration)
    beside = cut_after(run, 12)
    for paper in run.papers:
        if paper["shard"] == "generated/6/10" and "missing" not in paper:
            paper["fits"][0] = 0
    (said,) = too_little_found(run.papers)
    assert said == f"shard generated/6/10: 0 of 212 printed values found; {beside}"


def test_a_shard_of_nothing_but_papers_not_asked_is_named(calibration: Run) -> None:
    run = copy.deepcopy(calibration)
    beside = cut_after(run, 0)
    assert too_little_found(run.papers) == [
        f"shard generated/6/10: no paper was read; {beside}"
    ]


def test_a_paper_without_a_result_still_counts_against_its_shard(
    calibration: Run,
) -> None:
    run = copy.deepcopy(calibration)
    cut_after(run, 0)
    for paper in run.papers:
        if "missing" in paper:
            paper["missing"] = "the reader gave no result"
    assert too_little_found(run.papers) == [
        "shard generated/6/10: 0 of 425 printed values found"
    ]


def test_a_form_that_moved_after_the_freeze_is_refused(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(frozen, "form_hash", lambda: "0" * 64)
    assert frozen.moved() == ["not the frozen one: the prompt and form"]
    frozen.refuse_what_moved("dev")
    with pytest.raises(frozen.NotFrozenError, match="prompt and form"):
        frozen.refuse_what_moved("test")
