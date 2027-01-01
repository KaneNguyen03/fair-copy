import argparse
import json
import sys
from pathlib import Path

from fair_copy_batch.desk.pictures import (
    fatura_file,
    page_name,
    small_name,
    written,
)
from fair_copy_batch.desk.places import Read
from fair_copy_batch.public.command import FETCHED, MANIFEST
from fair_copy_batch.public.fetch import fetch_fatura_pictures
from fair_copy_batch.public.web import Client, Refused
from fair_copy_batch.reader.pictures import damaged, papers_of
from fair_copy_batch.reader.runs import saved, words_file
from fair_copy_batch.reader.stored import ROOT

Item = dict[str, object]
SPLIT = "calibration"
DRAWN = ROOT / "site" / "src" / "desk" / "drawn.json"
PLACED = DRAWN.with_name("placed.json")
EVERY_PLACE = ROOT / "batch" / "runs" / "desk" / "every-place.json"
PICTURES = FETCHED / "fatura-pictures"
AT_A_TIME = 25


def drawn_ids() -> list[str]:
    return [str(paper["id"]) for paper in json.loads(DRAWN.read_text())["papers"]]


def words() -> dict[str, Item]:
    papers = json.loads(words_file(SPLIT).read_text())["papers"]
    return {str(paper["id"]): paper for paper in papers if paper["source"] != "cord"}


def pictures_read(papers: dict[str, Item]) -> dict[str, list[str]]:
    found = {}
    for identifier, paper in papers.items():
        pictures = paper["pictures"]
        assert isinstance(pictures, list)
        found[identifier] = [str(one["sha256"]) for one in pictures]
    return found


def placed(identifier: str, paper: Item) -> Item:
    read = Read(paper)
    return {
        "id": identifier,
        "pages": [
            {
                "picture": page_name(identifier, number),
                "width": page.width,
                "height": page.height,
            }
            for number, page in enumerate(read.pages, start=1)
        ],
        "small": small_name(identifier),
        "values": {path: read.places(taken) for path, taken in read.taken.items()},
        "sides": read.sides(),
        "table": read.strips(),
    }


def one_a_line(members: list[Item]) -> str:
    def text(member: Item) -> str:
        return json.dumps(member, ensure_ascii=False, separators=(",", ":"))

    return "\n".join(["[", ",\n".join(f" {text(one)}" for one in members), "]", ""])


def places_text() -> str:
    papers = words()
    return one_a_line([placed(one, papers[one]) for one in drawn_ids()])


def boxes_of(truth: Item) -> Item:
    fields, table = truth["fields"], truth["lineItems"]
    assert isinstance(fields, dict) and isinstance(table, dict)

    def at(one: Item) -> Item:
        return {"at": one.get("at", [])}

    return {
        "fields": {name: at(field) for name, field in fields.items()},
        "rows": [
            {name: at(cell) for name, cell in row.items() if name != "at"}
            for row in table.get("rows", [])
        ],
    }


def every_place() -> str:
    papers, items = words(), papers_of(SPLIT, "generated")
    found: list[Item] = []
    for start in range(0, len(items), AT_A_TIME):
        for item, _, made in damaged(items[start : start + AT_A_TIME]):
            read = Read(papers[str(item["id"])])
            found.append(
                {
                    "id": item["id"],
                    "values": {
                        path: read.places(taken) for path, taken in read.taken.items()
                    },
                    "table": read.strips(),
                    "truth": boxes_of(made.truth),
                }
            )
        print(f"{len(found)} of {len(items)} papers", flush=True)
    return one_a_line(found)


def fetch() -> None:
    manifest = json.loads(MANIFEST.read_text())
    names = [fatura_file(one) for one in drawn_ids() if one.startswith("fatura-")]
    fetch_fatura_pictures(Client(), FETCHED, manifest, names)
    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")
    print(f"{len(names)} pictures of FATURA fetched; manifest written")


def drawn_items() -> list[Item]:
    chosen = set(drawn_ids())
    return [
        item
        for source in ("generated", "fatura")
        for item in papers_of(SPLIT, source)
        if item["id"] in chosen
    ]


def pictures(fetched: Path = PICTURES) -> None:
    files = written(drawn_items(), fetched, pictures_read(words()))
    small = sum(len(data) for name, data in files.items() if "-small." in name)
    whole = sum(map(len, files.values())) - small
    print(f"{len(files)} files: pages {whole} bytes, small ones {small}")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.desk")
    parser.add_argument("step", choices=("places", "fetch", "pictures", "measure"))
    step = parser.parse_args(arguments).step
    if step == "places":
        saved(PLACED, places_text())
        print(f"{PLACED.relative_to(ROOT)} written")
    elif step == "measure":
        saved(EVERY_PLACE, every_place())
        print(f"{EVERY_PLACE.relative_to(ROOT)} written")
    elif step == "pictures":
        pictures()
    else:
        try:
            fetch()
        except Refused as refusal:
            print(f"refused: {refusal}", file=sys.stderr)
            return 1
    return 0
