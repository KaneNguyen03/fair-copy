import io

from fair_copy_batch.guard.door import normalised
from fair_copy_batch.guard.header import look

LONGER_SIDE = 1600


def normalised_png(source: bytes, longest: int = LONGER_SIDE) -> bytes:
    return normalised(source, longest)


def crop_png(png: bytes, box: tuple[int, int, int, int]) -> bytes:
    from PIL import Image

    with Image.open(io.BytesIO(png)) as page:
        buffer = io.BytesIO()
        page.crop(box).save(buffer, format="PNG")
    return buffer.getvalue()


def size_of(png: bytes) -> tuple[int, int]:
    header = look(png)
    return header.width, header.height
