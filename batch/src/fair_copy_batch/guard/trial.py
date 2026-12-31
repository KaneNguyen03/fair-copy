import argparse
import io
import resource
import sys
import time
from collections.abc import Callable, Iterator
from pathlib import Path

from fair_copy_batch.guard import hostile, strangers
from fair_copy_batch.guard.door import let_in, normalised
from fair_copy_batch.guard.rules import RefusedFile

LONGEST = 1600
FILLED_BY_PILLOW = {"png-rows-end-halfway-behind-a-whole-header"}
SCANS = "jpeg-thirty-thousand-scans-over-one-picture"
SCANS_SECONDS = 5.0
Files = dict[str, tuple[Callable[[], bytes], str | None]]


def as_before(source: bytes, longest: int) -> bytes:
    from PIL import Image, ImageOps

    with Image.open(io.BytesIO(source)) as opened:
        upright = ImageOps.exif_transpose(opened).convert("RGB")
    scale = longest / max(upright.size)
    if scale < 1:
        size = (round(upright.width * scale), round(upright.height * scale))
        upright = upright.resize(size, Image.Resampling.LANCZOS)
    buffer = io.BytesIO()
    upright.save(buffer, format="PNG")
    return buffer.getvalue()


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


def pictures() -> Files:
    return {
        **dict(hostile.PICTURES),
        "a photograph of 12 megapixels held upright": (turned_photograph, None),
        **{
            name: file
            for name, file in strangers.FILES.items()
            if not name.startswith("pdf-")
        },
    }


def problems() -> Iterator[str]:
    for name, (build, word) in pictures().items():
        source, answer = build(), None
        started = time.monotonic()
        try:
            if name == SCANS:
                let_in(source, seconds=SCANS_SECONDS)
            elif normalised(source, LONGEST) != as_before(source, LONGEST):
                yield f"{name}: another picture than before"
        except RefusedFile as refusal:
            answer = str(refusal.word)
        took = time.monotonic() - started
        print(f"{took:5.1f} s  {answer or 'passes'}  {name}")
        if name in FILLED_BY_PILLOW:
            word = None
        if answer != word:
            yield f"{name}: {answer or 'passes'}, not {word or 'passes'}"


def otherwise(folder: Path) -> Iterator[str]:
    paths = sorted(folder.iterdir())
    for path in paths:
        source = path.read_bytes()
        if normalised(source, LONGEST) != as_before(source, LONGEST):
            yield f"{path.name}: another picture than before"
    print(f"{len(paths)} pictures of dev come out as they came out before")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.guard.trial")
    parser.add_argument("--pictures", type=Path)
    options = parser.parse_args(arguments)
    found = list(
        problems() if options.pictures is None else otherwise(options.pictures)
    )
    peak = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss // 1024
    print(f"the largest child held {peak} MB")
    print("\n".join(found) or "every file is told as it should be")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
