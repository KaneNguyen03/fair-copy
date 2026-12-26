import argparse
import hashlib
import json
import sys
import zipfile
from pathlib import Path, PurePosixPath
from typing import Any

from fair_copy_batch.spike import llama, paddle
from fair_copy_batch.spike.crops import crop_boxes
from fair_copy_batch.spike.images import crop_png, normalised_png, size_of
from fair_copy_batch.spike.prompts import (
    INVOICE_FIELDS,
    INVOICE_PROMPT,
    INVOICE_SCHEMA,
    RECEIPT_FIELDS,
    RECEIPT_SCHEMA,
)
from fair_copy_batch.spike.rules import read_receipt
from fair_copy_batch.spike.selection import fatura_pages


def reply_record(reply: llama.Reply) -> dict[str, object]:
    return {
        "seconds": reply.wall_seconds,
        "prompt_tokens": reply.prompt_tokens,
        "prompt_ms": reply.prompt_ms,
        "predicted_tokens": reply.predicted_tokens,
        "predicted_ms": reply.predicted_ms,
        "valid_json": reply.values is not None,
        "min_probs": reply.min_probs,
        "token_count": reply.token_count,
        "tail": reply.tail,
    }


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--zip", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--paddle-models", type=Path, required=True)
    parser.add_argument("--gguf", type=Path, required=True)
    parser.add_argument("--server", type=Path, required=True)
    options = parser.parse_args(arguments)
    work = options.work
    with zipfile.ZipFile(options.zip) as archive:
        names = archive.namelist()
        print(f"zip members: {len(names)}; first: {names[:8]}")
        chosen = fatura_pages(names)
        pages: list[dict[str, Any]] = []
        for name in chosen:
            source = archive.read(name)
            png = normalised_png(source)
            path = work / (PurePosixPath(name).stem + ".png")
            path.write_bytes(png)
            width, height = size_of(png)
            pages.append(
                {
                    "name": name,
                    "jpg_sha256": hashlib.sha256(source).hexdigest(),
                    "png_sha256": hashlib.sha256(png).hexdigest(),
                    "width": width,
                    "height": height,
                    "path": path,
                    "png": png,
                }
            )
    print(f"pages: {[page['name'] for page in pages]}")

    ocr, ocr_load = paddle.load_ocr(options.paddle_models)
    for page in pages:
        result, seconds = paddle.predict(ocr, page["path"])
        lines = paddle.ocr_lines(result)
        page["a_ocr_seconds"] = seconds
        page["a_ocr_lines"] = len(lines)
        page["a_rules_fired"] = sorted(
            field
            for field, reading in read_receipt(lines).items()
            if reading.amount is not None
        )
        print(f"A ocr {page['name']}: {seconds:.2f} s, {len(lines)} lines")
    del ocr

    tables_load = None
    tables_error = None
    for page in pages:
        page["crop_boxes"] = []
    try:
        tables, tables_load = paddle.load_tables(options.paddle_models)
        for page in pages:
            result, seconds = paddle.predict(tables, page["path"])
            regions = paddle.layout_regions(result)
            page["a_table_seconds"] = seconds
            page["a_tables"] = paddle.table_count(result)
            page["a_regions"] = [region.label for region in regions]
            page["crop_boxes"] = crop_boxes(
                [(region.label, region.box) for region in regions],
                page["width"],
                page["height"],
            )
            print(
                f"A tables {page['name']}: {seconds:.2f} s, {page['a_tables']} tables"
            )
        del tables
    except Exception as error:
        tables_error = f"{type(error).__name__}: {error}"
        print(f"A tables failed, B goes on with whole pages: {tables_error}")

    socket_path = work / "llama.sock"
    process, b_load = llama.start_server(
        options.server,
        options.gguf / "Qwen3-VL-2B-Instruct-Q8_0.gguf",
        options.gguf / "mmproj-Qwen3-VL-2B-Instruct-Q8_0.gguf",
        socket_path,
        work / "llama-server.log",
    )
    try:
        first_token = llama.first_token_seconds(socket_path)
        smoke = llama.ask(
            socket_path,
            [
                {
                    "type": "text",
                    "text": "No receipt is attached. Answer null for every field.",
                }
            ],
            RECEIPT_SCHEMA,
            RECEIPT_FIELDS,
            64,
        )
        print(f"B load {b_load:.1f} s, first token {first_token:.2f} s")
        print(f"B schema check: {smoke.content}")
        for page in pages:
            whole = llama.ask(
                socket_path,
                [
                    llama.image_part(page["png"]),
                    {"type": "text", "text": INVOICE_PROMPT},
                ],
                INVOICE_SCHEMA,
                INVOICE_FIELDS,
                256,
            )
            page["b_whole"] = reply_record(whole) | {"values": whole.values}
            print(
                f"B whole {page['name']}: {whole.wall_seconds:.1f} s, {whole.content}"
            )
            crops: list[dict[str, Any]] = []
            for box in page["crop_boxes"]:
                reply = llama.ask(
                    socket_path,
                    [
                        llama.image_part(crop_png(page["png"], box)),
                        {"type": "text", "text": INVOICE_PROMPT},
                    ],
                    INVOICE_SCHEMA,
                    INVOICE_FIELDS,
                    256,
                )
                crops.append(reply_record(reply) | {"box": list(box)})
            page["b_crops"] = crops
            page["b_crops_seconds"] = sum(float(crop["seconds"]) for crop in crops)
            total = page["b_crops_seconds"]
            print(f"B crops {page['name']}: {len(crops)} crops, {total:.1f} s")
    finally:
        process.terminate()
        process.wait(timeout=60)

    for page in pages:
        del page["path"], page["png"]
    output = {
        "kind": "fatura",
        "a_ocr_load_seconds": ocr_load,
        "a_tables_load_seconds": tables_load,
        "a_tables_error": tables_error,
        "b_load_seconds": b_load,
        "b_first_token_seconds": first_token,
        "b_schema_check_valid": smoke.values is not None,
        "pages": pages,
    }
    options.out.write_text(json.dumps(output, indent=2) + "\n")
    return 1 if tables_error else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
