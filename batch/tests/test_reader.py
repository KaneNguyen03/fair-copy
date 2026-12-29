import json

import pytest
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.reader import outlet
from fair_copy_batch.reader.stored import ROOT


def receipts_read(split: str) -> list[dict[str, object]]:
    path = ROOT / "evals" / "predictions" / f"oracle-words-our-rules-{split}.json"
    documents = json.loads(path.read_text())["documents"]
    return [one for one in documents if str(one["id"]).startswith("cord-")]


@pytest.mark.parametrize("split", ["calibration", "test"])
def test_a_withheld_receipt_passes_the_outlet(split: str) -> None:
    receipts = receipts_read(split)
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
