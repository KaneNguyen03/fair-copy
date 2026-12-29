import argparse
import json
from pathlib import Path

from fair_copy_batch.reader import pictures
from fair_copy_batch.reader.shards import packed


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.reader")
    parser.add_argument("step", choices=("pictures", "pack"))
    parser.add_argument(
        "--split", choices=("dev", "calibration", "test"), required=True
    )
    parser.add_argument(
        "--source", choices=("generated", "cord", "fatura"), required=True
    )
    parser.add_argument("--shard", type=int, required=True)
    parser.add_argument("--of", type=int, required=True)
    parser.add_argument("--private", type=Path, required=True)
    parser.add_argument("--data", type=Path, default=Path("."))
    parser.add_argument("--out", type=Path)
    options = parser.parse_args(arguments)
    items = pictures.shard_of(options.split, options.source, options.shard, options.of)
    if options.step == "pictures":
        index = pictures.written(
            options.split, options.source, items, options.data, options.private
        )
        print(f"{len(index)} papers of {options.split} for the reader")
        return 0
    shard = packed(options.split, options.source, items, options.private)
    options.out.write_text(json.dumps(shard, ensure_ascii=False))
    papers = shard["papers"]
    assert isinstance(papers, list)
    print(f"packed {len(papers)} papers of {options.split}")
    return 0
