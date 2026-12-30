import argparse
import json
from pathlib import Path

from fair_copy_batch.reader import pictures
from fair_copy_batch.reader.checks import SOURCES
from fair_copy_batch.reader.command import written
from fair_copy_batch.reader.runs import BrokenRunError
from fair_copy_batch.reader.truths import truths_of
from fair_copy_batch.vision import planted
from fair_copy_batch.vision.checks import taken_as_read
from fair_copy_batch.vision.frozen import refuse_what_moved
from fair_copy_batch.vision.runs import collected
from fair_copy_batch.vision.shards import drafts_of, packed, papers_read

PLANTED = "planted"
STEPS = ("pictures", "fields", "truths", "pack", "collect")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.vision")
    parser.add_argument("step", choices=STEPS)
    parser.add_argument(
        "--split", choices=("dev", "calibration", "test"), required=True
    )
    parser.add_argument("--source", choices=(*SOURCES, PLANTED), default="generated")
    parser.add_argument("--shard", type=int, default=0)
    parser.add_argument("--of", type=int, default=1)
    parser.add_argument("--private", type=Path, default=Path("."))
    parser.add_argument("--shards", type=Path)
    parser.add_argument("--data", type=Path, default=Path("."))
    parser.add_argument("--out", type=Path)
    options = parser.parse_args(arguments)
    private: Path = options.private
    refuse_what_moved(options.split)
    if options.step == "collect":
        print(json.dumps(collected(options.split, options.shards)))
        return 0
    if options.source == PLANTED:
        items = planted.versions()[options.shard :: options.of]
    else:
        items = pictures.shard_of(
            options.split, options.source, options.shard, options.of
        )
    if options.source == PLANTED and options.step == "pictures":
        planted.written(items, private)
    elif options.step == "pictures":
        pictures.written(options.split, options.source, items, options.data, private)
    elif options.step == "truths":
        written(truths_of(options.source, items), private / "truths.json")
    else:
        papers = papers_read(options.source, items, private)
        if options.step == "fields":
            written(drafts_of(papers), private / "drafts.json")
        else:
            drafts = json.loads((private / "drafts.json").read_text())["documents"]
            found = taken_as_read(papers, {one["id"]: one for one in drafts})
            if found:
                raise BrokenRunError("; ".join(found))
            name = f"{options.source}/{options.shard}/{options.of}"
            written(packed(options.split, name, papers, private), options.out)
    print(f"{options.step}: {len(items)} papers of {options.split}")
    return 0
