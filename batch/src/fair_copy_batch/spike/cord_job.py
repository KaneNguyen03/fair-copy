import argparse
import hashlib
import json
import sys
from pathlib import Path

import pyarrow.parquet as pq

from fair_copy_batch.spike import llama, paddle
from fair_copy_batch.spike.amounts import parse_amount
from fair_copy_batch.spike.cord import FIELDS, label_adds_up, labelled_amounts, truth_of
from fair_copy_batch.spike.images import normalised_png, size_of
from fair_copy_batch.spike.prompts import PROMPT_VERSION, RECEIPT_PROMPT, RECEIPT_SCHEMA
from fair_copy_batch.spike.rules import (
    RULES_VERSION,
    all_amounts,
    keyword_amounts,
    read_receipt,
)
from fair_copy_batch.spike.sanitize import refusals, withhold
from fair_copy_batch.spike.scoring import is_right, miss_tests
from fair_copy_batch.spike.selection import RECEIPTS, first_by_hash


def load_receipts(
    parquet: Path, shard: int, shards: int
) -> list[tuple[str, bytes, dict[str, object]]]:
    table = pq.read_table(parquet, columns=["image", "ground_truth"])
    images = [cell["bytes"] for cell in table.column("image").to_pylist()]
    labels = table.column("ground_truth").to_pylist()
    hashes = [hashlib.sha256(image).hexdigest() for image in images]
    chosen = first_by_hash(hashes, RECEIPTS)[shard::shards]
    return [
        (hashes[index][:12], images[index], json.loads(labels[index])["gt_parse"])
        for index in chosen
    ]


def as_amount(value: object) -> int | None:
    return parse_amount(value) if isinstance(value, str) else None


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--parquet", type=Path, required=True)
    parser.add_argument("--split", choices=("train", "dev"), required=True)
    parser.add_argument("--private", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--paddle-models", type=Path, required=True)
    parser.add_argument("--gguf", type=Path, required=True)
    parser.add_argument("--server", type=Path, required=True)
    parser.add_argument("--shard", type=int, default=0)
    parser.add_argument("--shards", type=int, default=1)
    options = parser.parse_args(arguments)
    private = options.private
    receipts = load_receipts(options.parquet, options.shard, options.shards)
    pages = []
    for receipt_id, image, _ in receipts:
        png = normalised_png(image)
        path = private / f"{receipt_id}.png"
        path.write_bytes(png)
        pages.append((path, png))

    ocr, a_load = paddle.load_ocr(options.paddle_models)
    a_runs = []
    for path, _ in pages:
        result, seconds = paddle.predict(ocr, path)
        lines = paddle.ocr_lines(result)
        a_runs.append((lines, seconds))
    del ocr

    process, b_load = llama.start_server(
        options.server,
        options.gguf / "Qwen3-VL-2B-Instruct-Q8_0.gguf",
        options.gguf / "mmproj-Qwen3-VL-2B-Instruct-Q8_0.gguf",
        private / "llama.sock",
        private / "llama-server.log",
    )
    try:
        first_token = llama.first_token_seconds(private / "llama.sock")
        b_runs = [
            llama.ask(
                private / "llama.sock",
                [llama.image_part(png), {"type": "text", "text": RECEIPT_PROMPT}],
                RECEIPT_SCHEMA,
                FIELDS,
                128,
            )
            for _, png in pages
        ]
    finally:
        process.terminate()
        process.wait(timeout=60)

    records = []
    for (receipt_id, _, gt_parse), (_, png), (lines, a_seconds), reply in zip(
        receipts, pages, a_runs, b_runs, strict=True
    ):
        width, height = size_of(png)
        readings = read_receipt(lines)
        read = all_amounts(lines)
        label = list(labelled_amounts(gt_parse))
        truth = truth_of(gt_parse)
        adds_up = label_adds_up(gt_parse)
        values = reply.values or {}
        fields: dict[str, dict[str, object]] = {}
        for field in FIELDS:
            predictions = {
                "a": readings[field].amount,
                "b": as_amount(values.get(field)),
            }
            near = keyword_amounts(field, lines)
            fields[field] = {
                "truth": truth[field],
                "a": predictions["a"],
                "b": predictions["b"],
                "a_right": is_right(truth[field], predictions["a"]),
                "b_right": is_right(truth[field], predictions["b"]),
                "a_score": readings[field].score,
                "b_min_prob": reply.min_probs.get(field),
                "a_rule": readings[field].rule,
                "a_tests": miss_tests(
                    field, "a", truth[field], predictions, read, near, label, adds_up
                ),
                "b_tests": miss_tests(
                    field, "b", truth[field], predictions, read, near, label, adds_up
                ),
            }
            withhold(fields[field])
        records.append(
            {
                "id": receipt_id,
                "width": width,
                "height": height,
                "a_seconds": a_seconds,
                "a_lines": len(lines),
                "b_seconds": reply.wall_seconds,
                "b_prompt_tokens": reply.prompt_tokens,
                "b_prompt_ms": reply.prompt_ms,
                "b_predicted_tokens": reply.predicted_tokens,
                "b_predicted_ms": reply.predicted_ms,
                "b_valid_json": reply.values is not None,
                "b_tokens": reply.token_count,
                "label_adds_up": adds_up,
                "fields": fields,
            }
        )
    output = {
        "kind": "cord",
        "split": options.split,
        "shard": options.shard,
        "shards": options.shards,
        "rules_version": RULES_VERSION,
        "prompt_version": PROMPT_VERSION,
        "a_load_seconds": a_load,
        "b_load_seconds": b_load,
        "b_first_token_seconds": first_token,
        "receipts": records,
    }
    refused = refusals(output)
    if refused:
        raise RuntimeError(f"results refused by the sanitizer: {len(refused)}")
    options.out.write_text(json.dumps(output, indent=2) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
