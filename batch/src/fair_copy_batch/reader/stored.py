import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
MODELS = ROOT / "batch" / "models" / "models.json"
WITHHELD = "withheld"
DETECTION = "PP-OCRv5_mobile_det"
RECOGNITION = {
    "general": "PP-OCRv5_mobile_rec",
    "latin": "latin_PP-OCRv5_mobile_rec",
}
SETTINGS: dict[str, object] = {
    "longest side": 1600,
    "box threshold": 0.4,
    "page orientation": "not corrected",
    "unwarping": "off",
    "text line orientation": "off",
    "device": "cpu",
    "threads": 4,
    "mkldnn": True,
}

Corner = tuple[int, int]
Quad = tuple[Corner, Corner, Corner, Corner]


@dataclass(frozen=True)
class TextLine:
    text: str
    score: float
    quad: Quad


@dataclass(frozen=True)
class Page:
    picture: str
    key: str
    recognition: str
    width: int
    height: int
    seconds: float
    lines: tuple[TextLine, ...]


def canonical(value: object) -> bytes:
    return json.dumps(
        value, ensure_ascii=False, sort_keys=True, separators=(",", ":")
    ).encode()


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def model_hashes(recognition: str) -> dict[str, str]:
    entries = json.loads(MODELS.read_text())
    return {
        name: next(
            str(entry["sha256"])
            for entry in entries
            if entry["path"] == f"paddle/{name}/inference.pdiparams"
        )
        for name in (DETECTION, RECOGNITION[recognition])
    }


def page_key(picture: str, recognition: str, settings: dict[str, object]) -> str:
    return sha256(
        canonical(
            {
                "picture": picture,
                "models": model_hashes(recognition),
                "settings": settings,
            }
        )
    )


def as_json(page: Page) -> dict[str, object]:
    return {
        "picture": page.picture,
        "key": page.key,
        "recognition": page.recognition,
        "width": page.width,
        "height": page.height,
        "seconds": page.seconds,
        "lines": [
            [line.text, line.score, [value for corner in line.quad for value in corner]]
            for line in page.lines
        ],
    }


def from_json(value: dict[str, object]) -> Page:
    lines = value["lines"]
    assert isinstance(lines, list)
    return Page(
        str(value["picture"]),
        str(value["key"]),
        str(value["recognition"]),
        int(str(value["width"])),
        int(str(value["height"])),
        float(str(value["seconds"])),
        tuple(
            TextLine(
                str(text),
                float(score),
                (
                    (int(quad[0]), int(quad[1])),
                    (int(quad[2]), int(quad[3])),
                    (int(quad[4]), int(quad[5])),
                    (int(quad[6]), int(quad[7])),
                ),
            )
            for text, score, quad in lines
        ),
    )


def withheld(page: Page) -> Page:
    return Page(
        page.picture,
        page.key,
        page.recognition,
        page.width,
        page.height,
        page.seconds,
        tuple(TextLine(WITHHELD, line.score, line.quad) for line in page.lines),
    )


def words_hash(pages: list[Page]) -> str:
    return sha256(
        canonical(
            [
                [[line.text, line.score, line.quad] for line in page.lines]
                for page in pages
            ]
        )
    )
