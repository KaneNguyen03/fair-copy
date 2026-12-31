import ctypes
import json
import math
import resource
import sys
from pathlib import Path
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    import numpy as np
    import pypdfium2
    from numpy.typing import NDArray

BROKEN = "broken: cannot be decoded"
TOO_MUCH_MEMORY = "guard: took too much memory"
TOO_MANY_PIXELS = "guard: too many pixels"
TOO_MANY_PAGES = "guard: too many pages"
ENCRYPTED = "guard: encrypted"
Given = dict[str, Any]


class Refusal(Exception):
    pass


def by_pillow(given: Given) -> dict[str, object]:
    from PIL import Image, ImageOps

    with Image.open(given["source"], formats=(given["kind"].upper(),)) as opened:
        width, height = opened.size
        if given["task"] == "picture":
            opened.load()
            return {"width": width, "height": height}
        upright = ImageOps.exif_transpose(opened).convert("RGB")
    scale = given["longest"] / max(upright.size)
    if scale < 1:
        size = (round(upright.width * scale), round(upright.height * scale))
        upright = upright.resize(size, Image.Resampling.LANCZOS)
    upright.save(Path(given["folder"]) / "page.png", format="PNG")
    return {"width": width, "height": height}


def by_opencv(given: Given) -> dict[str, object]:
    import cv2
    import numpy as np

    source = np.fromfile(given["source"], dtype=np.uint8)
    try:
        found = cv2.imdecode(source, cv2.IMREAD_COLOR | cv2.IMREAD_IGNORE_ORIENTATION)
    except cv2.error as error:
        if error.code == cv2.Error.StsNoMem:
            raise MemoryError from error
        raise
    if found is None:
        raise Refusal(BROKEN)
    height, width = found.shape[:2]
    return {"width": width, "height": height}


def picture(given: Given) -> dict[str, object]:
    try:
        import PIL  # noqa: F401  # only asks whether the jobs' decoder is here
    except ImportError:
        return by_opencv(given)
    return by_pillow(given)


def luminance(picture: "NDArray[np.uint8]") -> "NDArray[np.float64]":
    import numpy as np

    share = picture.astype(float) / 255
    linear = np.where(share <= 0.03928, share / 12.92, ((share + 0.055) / 1.055) ** 2.4)
    return np.asarray(linear @ np.array([0.0722, 0.7152, 0.2126]), dtype=np.float64)


def contrast(place: "NDArray[np.uint8]") -> float:
    if place.size == 0:
        return 1.0
    light = luminance(place)
    return float((light.max() + 0.05) / (light.min() + 0.05))


def around(picture: "NDArray[np.uint8]", box: list[int]) -> "NDArray[np.uint8]":
    left, top, right, bottom = box
    return picture[max(0, top - 1) : bottom + 2, max(0, left - 1) : right + 2]


def box_of(
    page: "pypdfium2.PdfPage",
    text: "pypdfium2.PdfTextPage",
    at: int,
    width: int,
    height: int,
) -> list[int]:
    from pypdfium2 import raw

    left, right, bottom, top = (ctypes.c_double() for _ in range(4))
    raw.FPDFText_GetCharBox(text, at, left, right, bottom, top)
    across, down = [], []
    for x, y in ((left, bottom), (right, top)):
        seen_x, seen_y = ctypes.c_int(), ctypes.c_int()
        raw.FPDF_PageToDevice(page, 0, 0, width, height, 0, x, y, seen_x, seen_y)
        across.append(seen_x.value)
        down.append(seen_y.value)
    return [min(across), min(down), max(across), max(down)]


def points_of(text: "pypdfium2.PdfTextPage", at: int) -> float:
    from pypdfium2 import raw

    matrix = raw.FS_MATRIX()
    raw.FPDFText_GetMatrix(text, at, matrix)
    return float(raw.FPDFText_GetFontSize(text, at)) * math.hypot(matrix.c, matrix.d)


def is_drawn(text: "pypdfium2.PdfTextPage", at: int) -> bool:
    from pypdfium2 import raw

    mode = raw.FPDFTextObj_GetTextRenderMode(raw.FPDFText_GetTextObject(text, at))
    return bool(mode != raw.FPDF_TEXTRENDERMODE_INVISIBLE)


def hidden_on(
    page: "pypdfium2.PdfPage", picture: "NDArray[np.uint8]", given: Given
) -> dict[str, list[list[int]]]:
    from pypdfium2 import raw

    height, width = picture.shape[:2]
    text = page.get_textpage()
    found: dict[str, list[list[int]]] = {}
    for at in range(text.count_chars()):
        if not chr(raw.FPDFText_GetUnicode(text, at)).strip():
            continue
        box = box_of(page, text, at, width, height)
        left, top, right, bottom = box
        if left < -1 or top < -1 or right > width + 1 or bottom > height + 1:
            what = "off the page"
        elif not is_drawn(text, at):
            what = "invisible"
        elif points_of(text, at) < given["least points"]:
            what = "tiny"
        elif contrast(around(picture, box)) < given["contrast"]:
            what = "pale"
        else:
            continue
        found.setdefault(what, []).append(box)
    return found


def drawn_size(page: "pypdfium2.PdfPage", scale: float) -> int:
    width, height = page.get_size()
    return int(math.ceil(width * scale) * math.ceil(height * scale))


def by_pdfium(given: Given) -> dict[str, object]:
    import cv2
    import pypdfium2
    from pypdfium2 import raw

    try:
        document = pypdfium2.PdfDocument(given["source"])
    except pypdfium2.PdfiumError as error:
        if error.err_code == raw.FPDF_ERR_PASSWORD:
            raise Refusal(ENCRYPTED) from error
        raise
    if raw.FPDF_GetSecurityHandlerRevision(document) != -1:
        raise Refusal(ENCRYPTED)
    if len(document) > given["most pages"]:
        raise Refusal(TOO_MANY_PAGES)
    scale = given["drawn at"] / 72
    pages = [document[at] for at in range(len(document))]
    if any(drawn_size(page, scale) > given["most pixels"] for page in pages):
        raise Refusal(TOO_MANY_PIXELS)
    hidden: list[dict[str, object]] = []
    for at, page in enumerate(pages):
        picture = page.render(scale=scale).to_numpy()
        cv2.imwrite(str(Path(given["folder"]) / f"page-{at}.png"), picture)
        for what, boxes in hidden_on(page, picture, given).items():
            lefts, tops, rights, bottoms = zip(*boxes, strict=True)
            edges = (min(lefts), min(tops), max(rights), max(bottoms))
            hidden.append(
                {
                    "page": at,
                    "what": what,
                    "characters": len(boxes),
                    "box": [round(edge / scale, 1) for edge in edges],
                }
            )
    return {"pages": len(pages), "hidden": hidden}


TASKS = {"picture": picture, "normalise": by_pillow, "document": by_pdfium}


def answer(given: Given) -> dict[str, object]:
    try:
        return TASKS[given["task"]](given)
    except Refusal as refusal:
        return {"word": str(refusal)}
    except MemoryError:
        return {"word": TOO_MUCH_MEMORY}
    except Exception as error:
        if type(error).__name__ == "DecompressionBombError":
            return {"word": TOO_MANY_PIXELS}
        return {"word": BROKEN, "detail": type(error).__name__}


if __name__ == "__main__":
    given = json.loads(sys.argv[1])
    resource.setrlimit(resource.RLIMIT_AS, (given["memory"], given["memory"]))
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    Path(given["said"]).write_text(json.dumps(answer(given)))
