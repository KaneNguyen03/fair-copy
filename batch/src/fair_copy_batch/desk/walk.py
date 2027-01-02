import json
from pathlib import Path

from fair_copy_batch.desk.command import placed
from fair_copy_batch.desk.pictures import held
from fair_copy_batch.guard.door import let_in
from fair_copy_batch.guard.header import look
from fair_copy_batch.guard.rules import MOST_BYTES, MOST_PIXELS
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.reader import mapping
from fair_copy_batch.reader.frozen import RECORD as RECORD_OF_A
from fair_copy_batch.reader.frozen import read_otherwise
from fair_copy_batch.reader.mapping import pages_of
from fair_copy_batch.reader.pictures import damaged, generated_pictures
from fair_copy_batch.reader.runs import saved
from fair_copy_batch.reader.stored import ROOT, sha256
from fair_copy_batch.vision import shards
from fair_copy_batch.vision.form import answer_key
from fair_copy_batch.vision.frozen import RECORD as RECORD_OF_B
from fair_copy_batch.vision.runs import as_kept, as_said
from fair_copy_batch.vision.shards import answers_of

Item = dict[str, object]
PAPER = "generated-001207"
FOLDER = ROOT / "evals" / "walk"
MADE = FOLDER / "paper.json"
DRAFTS = {"a": FOLDER / "drafts-a.json", "b": FOLDER / "drafts-b.json"}
KEPT = {"a": FOLDER / "extractor-a.json", "b": FOLDER / "extractor-b.json"}
RUNS: dict[str, Item] = {
    "a": {
        "run": 52566420167,
        "started": "2026-12-29T16:41:59Z",
        "commit": "fd3f9e5017bd862a3a60a4cd42b7bb7bc16f21f4",
        "workflow": ".github/workflows/extractor-a.yml",
        "artefact": "dev-generated-2-00",
    },
    "b": {
        "run": 52696995667,
        "started": "2026-12-30T06:43:48Z",
        "commit": "0125936c4c6c9b72a96c818b30403f3578c8cec2",
        "workflow": ".github/workflows/extractor-b.yml",
        "artefact": "dev-generated-14-of-20-1",
    },
}
RECORDS = {"a": RECORD_OF_A, "b": RECORD_OF_B}


class ReadOtherwise(Exception):
    pass


def text_of(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, indent=1) + "\n"


def kept(reader: str) -> Item:
    found: Item = json.loads(KEPT[reader].read_text(encoding="utf-8"))
    return found


def paper_of(reader: str) -> Item:
    paper = kept(reader)["paper"]
    assert isinstance(paper, dict)
    return paper


def keep(reader: str, shard: Path) -> None:
    source = shard.read_bytes()
    read = json.loads(source)
    (paper,) = (one for one in read["papers"] if one["id"] == PAPER)
    saved(
        KEPT[reader],
        text_of(
            {
                **RUNS[reader],
                "shard": sha256(source),
                "frozenRecord": sha256(RECORDS[reader].read_bytes()),
                "reader": read["reader"],
                "paper": paper if reader == "a" else as_kept([paper])[0],
            }
        ),
    )


def item() -> Item:
    (found,) = (one for one in items_of("dev", ("generated",)) if one["id"] == PAPER)
    return found


def picture_of(paper: Item) -> str:
    pictures = paper["pictures"]
    assert isinstance(pictures, list)
    (one,) = pictures
    return str(one["sha256"])


def refuse_another_reading() -> None:
    found = read_otherwise(pages_of(paper_of("a")))
    for answer in answers_of(paper_of("b")):
        if answer["key"] != answer_key(str(answer["picture"])):
            found.append("B was not asked with the frozen form, model and settings")
    if picture_of(paper_of("a")) != picture_of(paper_of("b")):
        found.append("A and B did not read one picture")
    for reader, record in RECORDS.items():
        if kept(reader)["frozenRecord"] != sha256(record.read_bytes()):
            found.append(f"the frozen record of {reader.upper()} is another one")
    if found:
        raise ReadOtherwise("; ".join(found))


def page() -> bytes:
    ((identifier, (picture,)),) = generated_pictures([item()])
    held(identifier, [picture], {identifier: [picture_of(paper_of("a"))]})
    return picture


def seen_at_the_door(picture: bytes) -> Item:
    header = look(let_in(picture))
    return {
        "kind": header.kind,
        "bytes": len(picture),
        "mostBytes": MOST_BYTES,
        "width": header.width,
        "height": header.height,
        "mostPixels": MOST_PIXELS,
    }


def drafts() -> dict[str, Item]:
    return {
        "a": mapping.drafts_of([paper_of("a")], "rules"),
        "b": shards.drafts_of(as_said([paper_of("b")])),
    }


def made() -> Item:
    refuse_another_reading()
    ((_, _, damage),) = damaged([item()])
    values = damage.record["values"]
    assert isinstance(values, dict)
    (answer,) = answers_of(as_said([paper_of("b")])[0])
    return {
        "id": PAPER,
        "door": seen_at_the_door(page()),
        "truth": damage.truth,
        "doubtful": [name for name, one in values.items() if one["doubtful"]],
        "values": len(values),
        "placed": placed(PAPER, paper_of("a")),
        "answer": answer["content"],
    }


def main(arguments: list[str]) -> int:
    if arguments[:1] == ["keep"]:
        for reader, shard in zip(KEPT, arguments[1:], strict=True):
            keep(reader, Path(shard))
    saved(MADE, text_of(made()))
    for reader, draft in drafts().items():
        saved(DRAFTS[reader], text_of(draft))
    print(f"{FOLDER.relative_to(ROOT)} written")
    return 0


if __name__ == "__main__":
    import sys

    sys.exit(main(sys.argv[1:]))
