import json
import subprocess
from dataclasses import dataclass
from pathlib import Path

from fair_copy_batch.generator.render import Mark, Rendered

ROOT = Path(__file__).resolve().parents[4]
FILL = ROOT / "tools" / "fill-truth.ts"
FIELDS = (
    "supplierName",
    "supplierTaxId",
    "supplierAddress",
    "buyerName",
    "buyerTaxId",
    "buyerAddress",
    "series",
    "number",
    "issueDate",
    "dueDate",
    "poNumber",
    "periodStart",
    "periodEnd",
    "currency",
    "subtotal",
    "discount",
    "taxRate",
    "tax",
    "serviceCharge",
    "rounding",
    "total",
    "amountDue",
    "bankAccount",
)
ROW_CELLS = ("description", "quantity", "unitPrice", "discount", "taxRate", "amount")
ABSENT = {"status": "absent"}

Box = tuple[float, float, float, float]


@dataclass(frozen=True)
class Filled:
    id: str
    truth: str
    errors: tuple[str, ...]
    flags: tuple[str, ...]


def field_texts(data: dict[str, object]) -> dict[str, str]:
    supplier = section(data, "supplier")
    buyer = section(data, "buyer")
    meta = section(data, "meta")
    totals = section(data, "totals")
    payment = section(data, "payment")
    found = {
        "supplierName": supplier["name"],
        "supplierTaxId": supplier["vat"],
        "supplierAddress": " ".join(text_list(supplier["address"])),
        "buyerName": buyer["name"],
        "buyerTaxId": buyer["vat"],
        "buyerAddress": " ".join(text_list(buyer["address"])),
        "number": meta["number"],
        "issueDate": meta["date"],
        "dueDate": meta["due"],
        "poNumber": meta["po"],
        "currency": meta["currency"],
        "subtotal": totals["subtotal"],
        "discount": totals["discount"],
        "taxRate": totals["rate"],
        "tax": totals["tax"],
        "total": totals["total"],
        "amountDue": totals["due"],
        "bankAccount": payment["iban"],
    }
    return {name: value for name, value in found.items() if isinstance(value, str)}


def row_texts(data: dict[str, object]) -> list[dict[str, str]]:
    rows = data["lines"]
    assert isinstance(rows, list)
    texts = []
    for row in rows:
        assert isinstance(row, dict)
        texts.append(
            {
                cell: str(row[source])
                for cell, source in (
                    ("description", "description"),
                    ("quantity", "quantity"),
                    ("unitPrice", "unitPrice"),
                    ("taxRate", "rate"),
                    ("amount", "amount"),
                )
                if row[source] is not None
            }
        )
    return texts


def section(data: dict[str, object], name: str) -> dict[str, object]:
    value = data[name]
    assert isinstance(value, dict)
    return value


def text_list(value: object) -> list[str]:
    assert isinstance(value, list)
    return [str(item) for item in value]


def box_of(mark: Mark, rendered: Rendered) -> Box:
    def fraction(value: float, whole: float) -> float:
        return round(min(1.0, max(0.0, value / whole)), 6)

    return (
        fraction(mark.x, rendered.width),
        fraction(mark.y, rendered.height),
        fraction(mark.x + mark.w, rendered.width),
        fraction(mark.y + mark.h, rendered.height),
    )


def union(boxes: list[Box]) -> Box:
    return (
        min(box[0] for box in boxes),
        min(box[1] for box in boxes),
        max(box[2] for box in boxes),
        max(box[3] for box in boxes),
    )


def located(box: Box) -> list[dict[str, object]]:
    return [{"page": 1, "box": list(box)}]


def draft(
    document_id: str, data: dict[str, object], rendered: Rendered
) -> dict[str, object]:
    boxes = {mark.key: box_of(mark, rendered) for mark in rendered.marks}
    texts = field_texts(data)
    fields: dict[str, object] = {
        name: (
            {"status": "read", "text": texts[name], "at": located(boxes[name])}
            if name in texts
            else ABSENT
        )
        for name in FIELDS
    }
    rows = []
    for index, cells in enumerate(row_texts(data)):
        cell_boxes = {name: boxes[f"row-{index}-{name}"] for name in cells}
        row: dict[str, object] = {
            name: (
                {"status": "read", "text": cells[name], "at": located(cell_boxes[name])}
                if name in cells
                else ABSENT
            )
            for name in ROW_CELLS
        }
        row["at"] = located(union(list(cell_boxes.values())))
        rows.append((row, union(list(cell_boxes.values()))))
    return {
        "schemaVersion": 1,
        "id": document_id,
        "source": "generated",
        "kind": "invoice",
        "locale": "en-GB",
        "country": "GB",
        "currency": "GBP",
        "pageCount": rendered.page_count,
        "fields": fields,
        "lineItems": {
            "status": "read",
            "rows": [row for row, _ in rows],
            "at": located(union([box for _, box in rows])),
        },
    }


def fill(drafts: list[dict[str, object]]) -> list[Filled]:
    done = subprocess.run(
        ["node", str(FILL)],
        input=json.dumps(drafts, ensure_ascii=False).encode(),
        capture_output=True,
        check=True,
        cwd=ROOT,
    )
    return [
        Filled(
            str(result["id"]),
            str(result["truth"]),
            tuple(str(error) for error in result["errors"]),
            tuple(f"{flag['rule']}: {flag['detail']}" for flag in result["flags"]),
        )
        for result in json.loads(done.stdout)
    ]
