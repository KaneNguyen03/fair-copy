import io

from PIL import Image, ImageOps

LONGER_SIDE = 1600


def normalised_png(source: bytes, longest: int = LONGER_SIDE) -> bytes:
    with Image.open(io.BytesIO(source)) as opened:
        upright = ImageOps.exif_transpose(opened).convert("RGB")
    scale = longest / max(upright.size)
    if scale < 1:
        size = (round(upright.width * scale), round(upright.height * scale))
        upright = upright.resize(size, Image.Resampling.LANCZOS)
    buffer = io.BytesIO()
    upright.save(buffer, format="PNG")
    return buffer.getvalue()


def crop_png(png: bytes, box: tuple[int, int, int, int]) -> bytes:
    with Image.open(io.BytesIO(png)) as page:
        buffer = io.BytesIO()
        page.crop(box).save(buffer, format="PNG")
    return buffer.getvalue()


def size_of(png: bytes) -> tuple[int, int]:
    with Image.open(io.BytesIO(png)) as image:
        width, height = image.size
    return int(width), int(height)
