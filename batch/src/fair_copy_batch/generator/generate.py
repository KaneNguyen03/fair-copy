import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

from fair_copy_batch.generator.draw import Invoice, draw_invoice, printed
from fair_copy_batch.generator.render import TEMPLATE, Rendered, render
from fair_copy_batch.generator.truth import Filled, draft, fill


@dataclass(frozen=True)
class Built:
    id: str
    invoice: Invoice
    data: dict[str, object]
    rendered: Rendered
    draft: dict[str, object]


def document_id(seed: int) -> str:
    return f"generated-{seed:06d}"


def build(seed: int, template: Path = TEMPLATE) -> Built:
    invoice = draw_invoice(seed)
    data = printed(invoice)
    rendered = render(data, template)
    return Built(
        document_id(seed),
        invoice,
        data,
        rendered,
        draft(document_id(seed), data, rendered),
    )


def written(built: Built, filled: Filled) -> bool:
    return (
        not filled.errors
        and not filled.flags
        and built.rendered.page_count == 1
        and filled.id == built.id
    )


def generate(seed: int, count: int, out: Path) -> tuple[list[str], list[str]]:
    kept: list[str] = []
    refused: list[str] = []
    next_seed = seed
    while len(kept) < count and next_seed < seed + 2 * count:
        batch = [build(one) for one in range(next_seed, next_seed + count - len(kept))]
        next_seed += len(batch)
        for built, filled in zip(
            batch, fill([one.draft for one in batch]), strict=True
        ):
            if not written(built, filled):
                refused.append(f"{built.id}: {'; '.join(filled.errors + filled.flags)}")
                continue
            out.mkdir(parents=True, exist_ok=True)
            (out / f"{built.id}.pdf").write_bytes(built.rendered.pdf)
            (out / f"{built.id}.png").write_bytes(built.rendered.png)
            (out / f"{built.id}.json").write_text(filled.truth, encoding="utf-8")
            kept.append(built.id)
    return kept, refused


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.generator")
    parser.add_argument("--seed", type=int, required=True)
    parser.add_argument("--count", type=int, default=1)
    parser.add_argument("--out", type=Path, default=Path("data/generated"))
    options = parser.parse_args(arguments)
    kept, refused = generate(options.seed, options.count, options.out)
    for line in refused:
        print(f"not written, {line}", file=sys.stderr)
    print(f"wrote {len(kept)} documents to {options.out}")
    return 0 if len(kept) == options.count else 1
