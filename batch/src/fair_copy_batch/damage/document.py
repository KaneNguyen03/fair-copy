import hashlib
import json
import platform
from dataclasses import dataclass
from datetime import date
from pathlib import Path

import cv2
import numpy as np
import typst

from fair_copy_batch.damage.geometry import (
    Image,
    Map,
    Rect,
    box_through,
    corners,
    point_through,
)
from fair_copy_batch.damage.kinds import KINDS, LEVELS, Facts, Parameters, damaged, draw
from fair_copy_batch.damage.readable import Seen, doubtful, judged, marked
from fair_copy_batch.generator.generate import Built, build
from fair_copy_batch.generator.render import (
    FONTS,
    PPI,
    TEMPLATES,
    Mark,
    invoice_input,
    marks_of,
)
from fair_copy_batch.generator.truth import fill

COPIES = {
    "number": ("number-copy",),
    "total": ("amountDue", "total-copy"),
    "amountDue": ("total",),
}
PAPER_OF = {
    "receipt": "receipt",
    "order": "order",
    "long": "long",
    "vn1": "vn1",
    "vn2": "vn2",
    "hi": "hi",
}


class Refused(Exception):
    pass


@dataclass(frozen=True)
class Base:
    id: str
    paper: str
    seed: int
    truth: dict[str, object]
    pages: tuple[Image, ...]
    blanks: tuple[Image, ...]
    marks: tuple[Mark, ...]
    scale: tuple[float, float]
    texts: dict[str, str]


@dataclass(frozen=True)
class Damaged:
    id: str
    pages: tuple[Image, ...]
    maps: tuple[Map, ...]
    truth: dict[str, object]
    record: dict[str, object]


def pixel_hash(image: Image) -> str:
    height, width, depth = image.shape
    header = f"{width}x{height}x{depth}\n".encode()
    return hashlib.sha256(header + np.ascontiguousarray(image).tobytes()).hexdigest()


def decoded(png: bytes) -> Image:
    found = cv2.imdecode(np.frombuffer(png, dtype=np.uint8), cv2.IMREAD_COLOR)
    if found is None:
        raise Refused("an image that does not decode as PNG")
    return np.asarray(found, dtype=np.uint8)


def paper_and_seed(document_id: str) -> tuple[str, int]:
    parts = document_id.split("-")
    if len(parts) == 2 and parts[0] == "generated":
        return "invoice", int(parts[1])
    if len(parts) == 3 and parts[0] == "generated" and parts[1] in PAPER_OF:
        return parts[1], int(parts[2])
    raise Refused(f"{document_id} is not a generated document")


def blank_pages(built: Built) -> tuple[tuple[Image, ...], tuple[Mark, ...]]:
    compiler = typst.Compiler(
        str(TEMPLATES[str(built.data["paper"])]),
        font_paths=[str(FONTS)],
        ignore_system_fonts=True,
        sys_inputs={**invoice_input(built.data), "blank": "marked", "copies": "marked"},
    )
    pages = compiler.compile(format="png", ppi=PPI)
    assert pages is not None
    pngs = (pages,) if isinstance(pages, bytes) else tuple(pages)
    copies = tuple(mark for mark in marks_of(compiler) if mark.key.endswith("-copy"))
    return tuple(decoded(png) for png in pngs), copies


def base_from(built: Built, truth: dict[str, object]) -> Base:
    blanks, copies = blank_pages(built)
    paper, seed = paper_and_seed(built.id)
    pages = tuple(decoded(png) for png in built.rendered.pngs)
    height, width = pages[0].shape[:2]
    scale = (width / built.rendered.width, height / built.rendered.height)
    texts = texts_of(truth)
    for copy, own in (("number-copy", "number"), ("total-copy", "total")):
        if own in texts:
            texts[copy] = texts[own]
    hidden = built.data.get("hidden")
    if isinstance(hidden, dict):
        texts["hidden"] = " ".join(
            str(hidden[key]) for key in ("text", "figure") if hidden[key]
        )
    return Base(
        built.id,
        paper,
        seed,
        truth,
        pages,
        blanks,
        built.rendered.marks + copies,
        scale,
        texts,
    )


def texts_of(truth: dict[str, object]) -> dict[str, str]:
    found: dict[str, str] = {}
    fields = truth["fields"]
    assert isinstance(fields, dict)
    for name, value in fields.items():
        if value.get("status") == "read":
            found[name] = str(value["text"])
    items = truth["lineItems"]
    assert isinstance(items, dict)
    for index, row in enumerate(items.get("rows", [])):
        for cell, value in row.items():
            if cell != "at" and value.get("status") == "read":
                found[f"row-{index}-{cell}"] = str(value["text"])
    return found


def base_of(truth: dict[str, object], images: list[Image]) -> Base:
    document_id = str(truth["id"])
    paper, seed = paper_and_seed(document_id)
    built = build(seed, paper)
    clean = [decoded(png) for png in built.rendered.pngs]
    if len(images) != len(clean) or truth.get("pageCount") != len(clean):
        message = (
            f"{document_id} has {len(images)} images, its truth"
            f" {truth.get('pageCount')} pages and its seed {len(clean)}"
        )
        raise Refused(message)
    for number, (image, own) in enumerate(zip(images, clean, strict=True), start=1):
        if image.shape != own.shape:
            height, width = image.shape[:2]
            own_height, own_width = own.shape[:2]
            message = (
                f"page {number} of {document_id} is {width}x{height}, the page of"
                f" its truth {own_width}x{own_height}"
            )
            raise Refused(message)
        if pixel_hash(image) != pixel_hash(own):
            message = f"page {number} of {document_id} is not the page its seed draws"
            raise Refused(message)
    return base_from(built, truth)


def mark_rect(mark: Mark, scale: tuple[float, float]) -> Rect:
    across, down = scale
    return (
        mark.x * across,
        mark.y * down,
        (mark.x + mark.w) * across,
        (mark.y + mark.h) * down,
    )


def content_of(page: Image) -> Rect:
    dark = page.min(axis=2) < 200
    rows = np.flatnonzero(dark.any(axis=1))
    columns = np.flatnonzero(dark.any(axis=0))
    if not len(rows):
        height, width = page.shape[:2]
        return (0.0, 0.0, float(width), float(height))
    return (
        float(columns[0]),
        float(rows[0]),
        float(columns[-1] + 1),
        float(rows[-1] + 1),
    )


def facts_of(base: Base) -> list[Facts]:
    fields = base.truth["fields"]
    assert isinstance(fields, dict)
    issued = fields["issueDate"].get("value")
    language = "vi" if base.truth.get("locale") == "vi-VN" else "en"
    found = []
    for number, page in enumerate(base.pages, start=1):
        targets = {
            name: mark_rect(mark, base.scale)
            for mark in base.marks
            if mark.page == number
            for name, key in (("total", "total"), ("address", "supplierAddress"))
            if mark.key == key
        }
        height, width = page.shape[:2]
        found.append(
            Facts(
                width,
                height,
                language,
                date.fromisoformat(issued) if isinstance(issued, str) else None,
                content_of(page),
                targets,
            )
        )
    return found


def damage_seed(base_id: str, kind: str, level: str) -> int:
    digest = hashlib.sha256(f"{base_id}/{kind}/{level}".encode()).hexdigest()
    return int(digest[:12], 16)


def fraction_box(rect: Rect, page_map: Map) -> list[float]:
    def clamp(value: float, whole: int) -> float:
        return round(min(1.0, max(0.0, value / whole)), 6)

    return [
        clamp(rect[0], page_map.width),
        clamp(rect[1], page_map.height),
        clamp(rect[2], page_map.width),
        clamp(rect[3], page_map.height),
    ]


def clean_rects(locations: object, base: Base) -> list[tuple[int, Rect]]:
    assert isinstance(locations, list)
    found = []
    for location in locations:
        page = int(location["page"])
        height, width = base.pages[page - 1].shape[:2]
        x0, y0, x1, y1 = location["box"]
        found.append((page, (x0 * width, y0 * height, x1 * width, y1 * height)))
    return found


def moved(locations: object, base: Base, maps: list[Map]) -> list[dict[str, object]]:
    found = []
    for page, rect in clean_rects(locations, base):
        through = box_through(maps[page - 1], rect)
        assert through is not None
        found.append({"page": page, "box": fraction_box(through, maps[page - 1])})
    return found


def place_of(page: int, rect: Rect, page_map: Map) -> dict[str, object]:
    def fraction(x: float, y: float) -> list[float]:
        px, py = point_through(page_map, x, y)
        return [round(px / page_map.width, 6), round(py / page_map.height, 6)]

    return {
        "page": page,
        "centre": fraction((rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2),
        "corners": [fraction(x, y) for x, y in corners(rect)],
    }


def placed(locations: object, base: Base, maps: list[Map]) -> list[dict[str, object]]:
    return [
        place_of(page, rect, maps[page - 1])
        for page, rect in clean_rects(locations, base)
    ]


def entry(
    kind: str, seen: Seen | None, at: list[dict[str, object]]
) -> dict[str, object]:
    return {
        "readable": bool(seen and seen.readable),
        "doubtful": seen is None or doubtful(kind, seen),
        "score": seen.score if seen else 0.0,
        "height": seen.height if seen else 0.0,
        "at": at,
    }


def versions() -> dict[str, str]:
    return {
        "python": platform.python_version(),
        "numpy": np.__version__,
        "opencv": cv2.__version__,
        "typst": typst.__version__ if hasattr(typst, "__version__") else "0.15.2",
        "machine": platform.machine(),
    }


def damage(base: Base, kind: str, level: str, seed: int | None = None) -> Damaged:
    if kind not in KINDS or level not in LEVELS:
        raise Refused(f"no damage {kind} at {level}")
    chosen = damage_seed(base.id, kind, level) if seed is None else seed
    parameters = draw(kind, level, chosen, facts_of(base))
    return applied(base, kind, level, chosen, parameters)


def applied(
    base: Base, kind: str, level: str, seed: int, parameters: list[Parameters]
) -> Damaged:
    images: list[Image] = []
    maps: list[Map] = []
    for page, p in zip(base.pages, parameters, strict=True):
        image, page_map = damaged(kind, page, p)
        images.append(image)
        maps.append(page_map)
    seen: dict[str, Seen] = {}
    for mark in base.marks:
        index = mark.page - 1
        seen[mark.key] = judged(
            base.pages[index],
            base.blanks[index],
            images[index],
            maps[index],
            mark_rect(mark, base.scale),
            marked(base.texts.get(mark.key, "")),
        )
    marks = {mark.key: mark for mark in base.marks}
    truth = json.loads(json.dumps(base.truth))
    document_id = f"{base.id}-{kind}-{level}"
    truth["id"] = document_id
    values: dict[str, object] = {}

    def settle(
        key: str, value: dict[str, object], copies: tuple[str, ...]
    ) -> dict[str, object]:
        if value.get("status") != "read":
            return value
        moved_at = moved(value["at"], base, maps)
        first = seen.get(key)
        if first and first.readable:
            values[key] = entry(kind, first, placed(value["at"], base, maps))
            return {**value, "at": moved_at}
        for copy in copies:
            twin = seen.get(copy)
            if twin and twin.readable and copy in marks:
                rect = mark_rect(marks[copy], base.scale)
                page = marks[copy].page
                at = [place_of(page, rect, maps[page - 1])]
                values[key] = {**entry(kind, twin, at), "copy": copy}
                through = box_through(maps[page - 1], rect)
                assert through is not None
                return {
                    **value,
                    "at": [
                        {"page": page, "box": fraction_box(through, maps[page - 1])}
                    ],
                }
        values[key] = entry(kind, first, placed(value["at"], base, maps))
        return {"status": "unreadable", "at": moved_at}

    fields = truth["fields"]
    for name, value in fields.items():
        fields[name] = settle(name, value, COPIES.get(name, ()))
    items = truth["lineItems"]
    if items.get("status") == "read":
        for index, row in enumerate(items["rows"]):
            for cell, value in list(row.items()):
                if cell != "at":
                    row[cell] = settle(f"row-{index}-{cell}", value, ())
            row["at"] = moved(row["at"], base, maps)
        items["at"] = moved(items["at"], base, maps)
    record: dict[str, object] = {
        "id": document_id,
        "base": {
            "id": base.id,
            "paper": base.paper,
            "seed": base.seed,
            "pages": [pixel_hash(page) for page in base.pages],
        },
        "kind": kind,
        "level": level,
        "seed": seed,
        "pages": [
            {"parameters": p, "map": page_map.record(), "sha256": pixel_hash(image)}
            for p, page_map, image in zip(parameters, maps, images, strict=True)
        ],
        "values": values,
        "versions": versions(),
    }
    if "hidden" in seen:
        hidden = marks["hidden"]
        rect = mark_rect(hidden, base.scale)
        at = [place_of(hidden.page, rect, maps[hidden.page - 1])]
        record["hidden"] = entry(kind, seen["hidden"], at)
    return Damaged(document_id, tuple(images), tuple(maps), truth, record)


def filled_truths(found: list[Damaged]) -> list[str]:
    results = fill([one.truth for one in found])
    texts = []
    for one, result in zip(found, results, strict=True):
        if result.errors or result.id != one.id:
            raise Refused(f"{one.id}: {'; '.join(result.errors)}")
        texts.append(result.truth)
    return texts


def written(one: Damaged, truth: str, out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    names = (
        [f"{one.id}.png"]
        if len(one.pages) == 1
        else [f"{one.id}-p{n}.png" for n in range(1, len(one.pages) + 1)]
    )
    for name, image in zip(names, one.pages, strict=True):
        ok, png = cv2.imencode(".png", image)
        assert ok
        (out / name).write_bytes(png.tobytes())
    (out / f"{one.id}.json").write_text(truth, encoding="utf-8")
    (out / f"{one.id}.record.json").write_text(
        json.dumps(one.record, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
