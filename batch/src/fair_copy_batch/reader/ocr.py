import argparse
import json
import platform
import sys
from importlib.metadata import version
from pathlib import Path

from fair_copy_batch.guard.door import read_in
from fair_copy_batch.guard.rules import RefusedFile
from fair_copy_batch.reader.stored import (
    RECOGNITION,
    SETTINGS,
    Page,
    TextLine,
    as_json,
    page_key,
    sha256,
)
from fair_copy_batch.spike import paddle
from fair_copy_batch.spike.images import normalised_png, size_of

CPU = Path("/proc/cpuinfo")


def processor() -> str:
    names = [
        line.split(":", 1)[1].strip()
        for line in CPU.read_text().splitlines()
        if line.startswith("model name")
    ]
    return names[0] if names else platform.machine()


def corners(quad: object) -> list[tuple[int, int]]:
    found = []
    for corner in paddle.listed(quad):
        x, y = (round(paddle.number(value)) for value in paddle.listed(corner)[:2])
        found.append((x, y))
    if len(found) != 4:
        raise TypeError(f"PaddleOCR returned a box of {len(found)} corners")
    return found


def text_lines(result: dict[str, object]) -> tuple[TextLine, ...]:
    texts = paddle.listed(result.get("rec_texts"))
    scores = paddle.listed(result.get("rec_scores"))
    quads = paddle.listed(result.get("rec_polys"))
    lines = []
    for text, score, quad in zip(texts, scores, quads, strict=True):
        a, b, c, d = corners(quad)
        lines.append(TextLine(str(text), round(paddle.number(score), 4), (a, b, c, d)))
    return tuple(lines)


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.reader.ocr")
    parser.add_argument("--pictures", type=Path, required=True)
    parser.add_argument("--models", type=Path, required=True)
    parser.add_argument("--recognition", choices=tuple(RECOGNITION), required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--longest-side", type=int, default=SETTINGS["longest side"])
    parser.add_argument(
        "--box-threshold", type=float, default=SETTINGS["box threshold"]
    )
    options = parser.parse_args(arguments)
    settings = {
        **SETTINGS,
        "longest side": options.longest_side,
        "box threshold": options.box_threshold,
    }
    options.out.mkdir(parents=True, exist_ok=True)
    options.work.mkdir(parents=True, exist_ok=True)
    pipeline, load_seconds = paddle.load_ocr(
        options.models, RECOGNITION[options.recognition], options.box_threshold
    )
    read, kept = 0, 0
    refused: dict[str, dict[str, str]] = {}
    for picture in sorted(options.pictures.iterdir()):
        source = read_in(picture)
        digest = sha256(source)
        if digest != picture.name:
            raise RuntimeError(f"picture {picture.name} does not match its name")
        key = page_key(digest, options.recognition, settings)
        target = options.out / f"{key}.json"
        if target.is_file():
            kept += 1
            continue
        try:
            png = normalised_png(source, options.longest_side)
        except RefusedFile as refusal:
            refused[digest] = refusal.told()
            continue
        upright = options.work / "page.png"
        upright.write_bytes(png)
        result, seconds = paddle.predict(pipeline, upright)
        width, height = size_of(png)
        page = Page(
            digest,
            key,
            options.recognition,
            width,
            height,
            round(seconds, 3),
            text_lines(result),
        )
        partial = target.with_suffix(".part")
        partial.write_text(json.dumps(as_json(page), ensure_ascii=False))
        partial.replace(target)
        read += 1
    (options.report.parent / "refused.json").write_text(json.dumps(refused))
    options.report.write_text(
        json.dumps(
            {
                "processor": processor(),
                "recognition": options.recognition,
                "loadSeconds": round(load_seconds, 3),
                "read": read,
                "kept": kept,
                "settings": settings,
                "versions": {
                    name: version(name) for name in ("paddlepaddle", "paddleocr")
                },
            }
        )
    )
    print(f"read {read} pictures, {kept} already read, {len(refused)} refused")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
