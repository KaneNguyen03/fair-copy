import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

from fair_copy_batch.generator.draw import (
    Invoice,
    draw_invoice,
    draw_long_invoice,
    printed,
)
from fair_copy_batch.generator.hidden import hidden_data, hidden_of
from fair_copy_batch.generator.order import Order, draw_order, printed_order
from fair_copy_batch.generator.receipt import Receipt, draw_receipt, printed_receipt
from fair_copy_batch.generator.render import TEMPLATES, Rendered, render
from fair_copy_batch.generator.truth import Filled, draft, fill
from fair_copy_batch.generator.vietnam import VnInvoice, draw_vn, printed_vn

PAPERS = ("invoice", "receipt", "order", "long", "vn1", "vn2", "hi")
PAGES = {
    "invoice": (1, 1),
    "receipt": (1, 1),
    "order": (1, 1),
    "long": (2, 3),
    "vn1": (1, 1),
    "vn2": (1, 1),
    "hi": (1, 1),
}
Drawn = Invoice | Receipt | Order | VnInvoice
KEPT_WITH_TOTALS = 3


@dataclass(frozen=True)
class Built:
    id: str
    paper: str
    drawn: Drawn
    data: dict[str, object]
    rendered: Rendered
    draft: dict[str, object]


def document_id(seed: int, paper: str = "invoice") -> str:
    return (
        f"generated-{seed:06d}"
        if paper == "invoice"
        else f"generated-{paper}-{seed:06d}"
    )


def drawn_of(seed: int, paper: str) -> tuple[Drawn, dict[str, object]]:
    if paper == "hi":
        hidden = hidden_of(seed)
        drawn, data = drawn_of(hidden.seed, hidden.paper)
        data["hidden"] = hidden_data(hidden)
        return drawn, data
    if paper in ("vn1", "vn2"):
        vn_invoice = draw_vn(seed, int(paper[2]))
        return vn_invoice, printed_vn(vn_invoice)
    if paper == "receipt":
        receipt = draw_receipt(seed)
        return receipt, printed_receipt(receipt)
    if paper == "order":
        order = draw_order(seed)
        return order, printed_order(order)
    invoice = draw_long_invoice(seed) if paper == "long" else draw_invoice(seed)
    return invoice, printed(invoice)


def totals_alone(rendered: Rendered) -> bool:
    rows = [mark.page for mark in rendered.marks if mark.key.startswith("row-")]
    totals = [mark.page for mark in rendered.marks if mark.key == "total"]
    return max(totals) > max(rows)


def build(seed: int, paper: str = "invoice", template: Path | None = None) -> Built:
    drawn, data = drawn_of(seed, paper)
    source = template or TEMPLATES[str(data["paper"])]
    rendered = render(data, source)
    if totals_alone(rendered):
        lines = data["lines"]
        assert isinstance(lines, list)
        data["breakBefore"] = len(lines) - KEPT_WITH_TOTALS
        rendered = render(data, source)
    return Built(
        document_id(seed, paper),
        paper,
        drawn,
        data,
        rendered,
        draft(document_id(seed, paper), data, rendered),
    )


def written(built: Built, filled: Filled) -> bool:
    fewest, most = PAGES[built.paper]
    return (
        not filled.errors
        and not filled.flags
        and fewest <= built.rendered.page_count <= most
        and not totals_alone(built.rendered)
        and filled.id == built.id
    )


def page_names(built: Built) -> list[str]:
    if built.rendered.page_count == 1:
        return [f"{built.id}.png"]
    return [
        f"{built.id}-p{page}.png" for page in range(1, built.rendered.page_count + 1)
    ]


def generate(
    seed: int, count: int, out: Path, paper: str = "invoice"
) -> tuple[list[str], list[str]]:
    kept: list[str] = []
    refused: list[str] = []
    next_seed = seed
    while len(kept) < count and next_seed < seed + 2 * count:
        batch = [
            build(one, paper) for one in range(next_seed, next_seed + count - len(kept))
        ]
        next_seed += len(batch)
        for built, filled in zip(
            batch, fill([one.draft for one in batch]), strict=True
        ):
            if not written(built, filled):
                refused.append(f"{built.id}: {'; '.join(filled.errors + filled.flags)}")
                continue
            out.mkdir(parents=True, exist_ok=True)
            (out / f"{built.id}.pdf").write_bytes(built.rendered.pdf)
            for name, png in zip(page_names(built), built.rendered.pngs, strict=True):
                (out / name).write_bytes(png)
            (out / f"{built.id}.json").write_text(filled.truth, encoding="utf-8")
            kept.append(built.id)
    return kept, refused


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.generator")
    parser.add_argument("--seed", type=int, required=True)
    parser.add_argument("--count", type=int, default=1)
    parser.add_argument("--paper", choices=PAPERS, default="invoice")
    parser.add_argument("--out", type=Path, default=Path("data/generated"))
    options = parser.parse_args(arguments)
    kept, refused = generate(options.seed, options.count, options.out, options.paper)
    for line in refused:
        print(f"not written, {line}", file=sys.stderr)
    print(f"wrote {len(kept)} documents to {options.out}")
    return 0 if len(kept) == options.count else 1
