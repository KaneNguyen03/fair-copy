import argparse
from pathlib import Path

from fair_copy_batch.reader import pictures
from fair_copy_batch.reader.command import written
from fair_copy_batch.reader.truths import truths_of
from fair_copy_batch.vision.shards import drafts_of, packed, papers_read

SOURCES = ("generated", "cord", "fatura")
STEPS = ("pictures", "fields", "truths", "pack")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.vision")
    parser.add_argument("step", choices=STEPS)
    parser.add_argument(
        "--split", choices=("dev", "calibration", "test"), required=True
    )
    parser.add_argument("--source", choices=SOURCES, default="generated")
    parser.add_argument("--shard", type=int, default=0)
    parser.add_argument("--of", type=int, default=1)
    parser.add_argument("--private", type=Path, default=Path("."))
    parser.add_argument("--data", type=Path, default=Path("."))
    parser.add_argument("--out", type=Path)
    options = parser.parse_args(arguments)
    private: Path = options.private
    items = pictures.shard_of(options.split, options.source, options.shard, options.of)
    if options.step == "pictures":
        pictures.written(options.split, options.source, items, options.data, private)
    elif options.step == "truths":
        written(truths_of(options.source, items), private / "truths.json")
    else:
        papers = papers_read(options.source, items, private)
        if options.step == "fields":
            written(drafts_of(papers), private / "drafts.json")
        else:
            written(packed(options.split, options.source, papers, private), options.out)
    print(f"{options.step}: {len(items)} papers of {options.split}")
    return 0
