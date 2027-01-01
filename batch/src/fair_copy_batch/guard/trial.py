import argparse
import io
import resource
import sys
import time
from collections.abc import Callable, Iterator
from pathlib import Path

from fair_copy_batch.guard import hostile, strangers
from fair_copy_batch.guard.door import let_in
from fair_copy_batch.guard.rules import RefusedFile, Word
from fair_copy_batch.spike.images import normalised_png, size_of

LONGEST = 1600
FILLED_BY_PILLOW = {"png-rows-end-halfway-behind-a-whole-header"}
SCANS = "jpeg-thirty-thousand-scans-over-one-picture"
SCANS_SECONDS = 5.0
Files = dict[str, tuple[Callable[[], bytes], str | None]]


def as_before(source: bytes, longest: int) -> tuple[bytes, tuple[int, int]]:
    from PIL import Image, ImageOps

    with Image.open(io.BytesIO(source)) as opened:
        upright = ImageOps.exif_transpose(opened).convert("RGB")
    scale = longest / max(upright.size)
    if scale < 1:
        size = (round(upright.width * scale), round(upright.height * scale))
        upright = upright.resize(size, Image.Resampling.LANCZOS)
    buffer = io.BytesIO()
    upright.save(buffer, format="PNG")
    return buffer.getvalue(), upright.size


def turned_photograph() -> bytes:
    from PIL import Image

    fade = Image.linear_gradient("L").resize((4032, 3024))
    ring = Image.radial_gradient("L").resize((4032, 3024))
    exif = Image.Exif()
    exif[0x0112] = 6
    buffer = io.BytesIO()
    Image.merge("RGB", (fade, ring, fade.transpose(Image.Transpose.ROTATE_180))).save(
        buffer, format="JPEG", quality=92, exif=exif
    )
    return buffer.getvalue()


def in_four_colours_at_the_limit() -> bytes:
    from PIL import Image

    size = (8000, 8000)
    fade = Image.linear_gradient("L").resize(size)
    ring = Image.radial_gradient("L").resize(size)
    grain = Image.effect_noise((2000, 2000), 60).resize(size)
    exif = Image.Exif()
    exif[0x0112] = 6
    buffer = io.BytesIO()
    Image.merge("CMYK", (fade, ring, grain, ring)).save(
        buffer, format="JPEG", quality=75, progressive=True, exif=exif
    )
    return buffer.getvalue()


def pictures() -> Files:
    strip = hostile.Grid(10_000, 1)
    return {
        "a strip that is scaled to nothing": (lambda: hostile.png(strip), Word.BROKEN),
        **dict(hostile.PICTURES),
        "a photograph of 12 megapixels held upright": (turned_photograph, None),
        "a turned progressive photograph of 64 megapixels in four colours": (
            in_four_colours_at_the_limit,
            None,
        ),
        **{
            name: file
            for name, file in strangers.FILES.items()
            if not name.startswith("pdf-")
        },
    }


def largest_child() -> int:
    return resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss // 1024


def is_as_before(page: bytes, source: bytes) -> bool:
    import cv2
    import numpy as np

    before, size = as_before(source, LONGEST)
    seen = cv2.imdecode(np.frombuffer(page, dtype=np.uint8), cv2.IMREAD_COLOR)
    return (
        (page, size_of(page)) == (before, size)
        and seen is not None
        and seen.shape[1::-1] == size
    )


def problems() -> Iterator[str]:
    print("seconds, the largest child until then, what came, the file")
    for name, (build, word) in pictures().items():
        source, page, answer = build(), None, None
        started = time.monotonic()
        try:
            if name == SCANS:
                let_in(source, seconds=SCANS_SECONDS)
            else:
                page = normalised_png(source, LONGEST)
        except RefusedFile as refusal:
            answer = str(refusal.word)
        took = time.monotonic() - started
        said = f"{took:5.1f} s  {largest_child():4} MB  {answer or 'passes'}  {name}"
        print(said, flush=True)
        if page is not None and not is_as_before(page, source):
            yield f"{name}: another picture than before"
        if name in FILLED_BY_PILLOW:
            word = None
        if answer != word:
            yield f"{name}: {answer or 'passes'}, not {word or 'passes'}"


def otherwise(folder: Path, split: str) -> Iterator[str]:
    same, longest = 0, 0.0
    for path in sorted(folder.iterdir()):
        source = path.read_bytes()
        started = time.monotonic()
        try:
            page = normalised_png(source, LONGEST)
        except RefusedFile as refusal:
            yield f"{path.name}: {refusal}"
            continue
        longest = max(longest, time.monotonic() - started)
        if is_as_before(page, source):
            same += 1
        else:
            yield f"{path.name}: another picture than before"
    print(f"{same} pictures of {split} come out as they came out before")
    print(f"the longest took {longest:.1f} s")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.guard.trial")
    parser.add_argument("--pictures", type=Path)
    parser.add_argument("--split", default="no split")
    options = parser.parse_args(arguments)
    found = list(
        problems()
        if options.pictures is None
        else otherwise(options.pictures, options.split)
    )
    print(f"the largest child held {largest_child()} MB")
    print("\n".join(found) or "every file is told as it should be")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
