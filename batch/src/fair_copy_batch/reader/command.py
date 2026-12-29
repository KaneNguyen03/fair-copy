import argparse
import json
from pathlib import Path

from fair_copy_batch.mapper.command import MAPPERS
from fair_copy_batch.reader import pictures
from fair_copy_batch.reader.checks import SOURCES
from fair_copy_batch.reader.frozen import (
    NotFrozenError,
    read_otherwise,
    refuse_what_moved,
)
from fair_copy_batch.reader.mapping import drafts_of, pages_of
from fair_copy_batch.reader.runs import collected
from fair_copy_batch.reader.shards import packed, papers_read
from fair_copy_batch.reader.truths import truths_of

STEPS = ("pictures", "map", "truths", "pack", "collect")


def written(value: object, path: Path) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False), encoding="utf-8")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.reader")
    parser.add_argument("step", choices=STEPS)
    parser.add_argument(
        "--split", choices=("dev", "calibration", "test"), required=True
    )
    parser.add_argument("--source", choices=SOURCES, default="generated")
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
    items = pictures.shard_of(options.split, options.source, options.shard, options.of)
    if options.step == "pictures":
        pictures.written(options.split, options.source, items, options.data, private)
    elif options.step == "truths":
        written(truths_of(options.source, items), private / "truths.json")
    else:
        papers = papers_read(options.source, items, private)
        if options.split != "dev":
            pages = [page for paper in papers for page in pages_of(paper)]
            if read_otherwise(pages):
                raise NotFrozenError(f"{len(read_otherwise(pages))} pages")
        if options.step == "map":
            for mode in MAPPERS:
                written(drafts_of(papers, mode), private / f"{mode}.json")
        else:
            written(packed(options.split, options.source, papers, private), options.out)
    print(f"{options.step}: {len(items)} papers of {options.split}")
    return 0
