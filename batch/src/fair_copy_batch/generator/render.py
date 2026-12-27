import json
from dataclasses import dataclass
from pathlib import Path

import pypdfium2
import typst

PACKAGE = Path(__file__).parent
TEMPLATE = PACKAGE / "templates" / "invoice.typ"
TEMPLATES = {
    "invoice": TEMPLATE,
    "long": TEMPLATE,
    "receipt": PACKAGE / "templates" / "receipt.typ",
    "order": PACKAGE / "templates" / "order.typ",
}
FONTS = PACKAGE / "fonts"
PPI = 150.0


@dataclass(frozen=True)
class Mark:
    key: str
    page: int
    x: float
    y: float
    w: float
    h: float


@dataclass(frozen=True)
class Rendered:
    pdf: bytes
    pngs: tuple[bytes, ...]
    marks: tuple[Mark, ...]
    page_count: int
    width: float
    height: float


def invoice_input(data: dict[str, object]) -> dict[str, str]:
    return {"invoice": json.dumps(data, ensure_ascii=False, sort_keys=True)}


def marks_of(template: Path, inputs: dict[str, str]) -> tuple[Mark, ...]:
    found = json.loads(
        typst.query(
            str(template),
            "<fc>",
            field="value",
            font_paths=[str(FONTS)],
            ignore_system_fonts=True,
            sys_inputs=inputs,
        )
    )
    return tuple(
        Mark(
            str(entry["key"]),
            int(entry["page"]),
            float(entry["x"]),
            float(entry["y"]),
            float(entry["w"]),
            float(entry["h"]),
        )
        for entry in found
    )


def render(data: dict[str, object], template: Path = TEMPLATE) -> Rendered:
    inputs = invoice_input(data)
    pdf = typst.compile(
        str(template),
        format="pdf",
        font_paths=[str(FONTS)],
        ignore_system_fonts=True,
        sys_inputs=inputs,
    )
    pages: bytes | list[bytes] = typst.compile(
        str(template),
        format="png",
        ppi=PPI,
        font_paths=[str(FONTS)],
        ignore_system_fonts=True,
        sys_inputs=inputs,
    )
    pngs = (pages,) if isinstance(pages, bytes) else tuple(pages)
    with pypdfium2.PdfDocument(pdf) as document:
        width, height = document[0].get_size()
    return Rendered(pdf, pngs, marks_of(template, inputs), len(pngs), width, height)
