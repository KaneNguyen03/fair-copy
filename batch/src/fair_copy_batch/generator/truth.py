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
KINDS = {
    "invoice": "invoice",
    "long": "invoice",
    "receipt": "receipt",
    "order": "order",
    "vn1": "invoice",
    "vn2": "invoice",
}
SETTINGS = {
    "vn1": ("vi-VN", "VN", "VND"),
    "vn2": ("vi-VN", "VN", "VND"),
}
BRITISH = ("en-GB", "GB", "GBP")

Box = tuple[float, float, float, float]


@dataclass(frozen=True)
class Filled:
    id: str
    truth: str
    errors: tuple[str, ...]
    flags: tuple[str, ...]


def field_texts(data: dict[str, object]) -> dict[str, str]:
    paper = data.get("paper", "invoice")
    found = (
        receipt_texts(data)
        if paper == "receipt"
        else order_texts(data)
        if paper == "order"
        else vn_texts(data)
        if paper in SETTINGS
        else invoice_texts(data)
    )
    return {name: value for name, value in found.items() if isinstance(value, str)}


def receipt_texts(data: dict[str, object]) -> dict[str, object]:
    shop = section(data, "shop")
    meta = section(data, "meta")
    totals = section(data, "totals")
    return {
        "supplierName": shop["name"],
        "supplierTaxId": shop["vat"],
        "supplierAddress": " ".join(text_list(shop["address"])),
        "number": meta["number"],
        "issueDate": meta["date"],
        "taxRate": totals["rate"],
        "tax": totals["tax"],
        "total": totals["total"],
    }


def order_texts(data: dict[str, object]) -> dict[str, object]:
    buyer = section(data, "buyer")
    supplier = section(data, "supplier")
    meta = section(data, "meta")
    totals = section(data, "totals")
    return {
        "supplierName": supplier["name"],
        "supplierAddress": " ".join(text_list(supplier["address"])),
        "buyerName": buyer["name"],
        "buyerTaxId": buyer["vat"],
        "buyerAddress": " ".join(text_list(buyer["address"])),
        "poNumber": meta["number"],
        "issueDate": meta["date"],
        "currency": meta["currency"],
        "subtotal": totals["subtotal"],
        "taxRate": totals["rate"],
        "tax": totals["tax"],
        "total": totals["total"],
    }


def vn_texts(data: dict[str, object]) -> dict[str, object]:
    supplier = section(data, "supplier")
    buyer = section(data, "buyer")
    meta = section(data, "meta")
    totals = section(data, "totals")
    return {
        "supplierName": supplier["name"],
        "supplierTaxId": supplier["vat"],
        "supplierAddress": " ".join(text_list(supplier["address"])),
        "buyerName": buyer["name"],
        "buyerTaxId": buyer["vat"],
        "buyerAddress": " ".join(text_list(buyer["address"])),
        "series": meta["series"],
        "number": meta["number"],
        "issueDate": meta["date"],
        "currency": meta["currency"],
        "subtotal": totals["subtotal"],
        "taxRate": totals["rate"],
        "tax": totals["tax"],
        "total": totals["total"],
    }


def invoice_texts(data: dict[str, object]) -> dict[str, object]:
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
    period = meta.get("period")
    if isinstance(period, list):
        found["periodStart"], found["periodEnd"] = period
    return found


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


Placed = tuple[int, Box]


def located(*places: Placed) -> list[dict[str, object]]:
    return [
        {"page": page, "box": list(union([box for at, box in places if at == page]))}
        for page in sorted({page for page, _ in places})
    ]


def placed(rendered: Rendered) -> dict[str, Placed]:
    found: dict[str, Placed] = {}
    for mark in rendered.marks:
        if mark.key in found:
            message = f"{mark.key} is marked twice"
            raise ValueError(message)
        found[mark.key] = (mark.page, box_of(mark, rendered))
    return found


def draft(
    document_id: str, data: dict[str, object], rendered: Rendered
) -> dict[str, object]:
    places = placed(rendered)
    texts = field_texts(data)
    paper = str(data.get("paper", "invoice"))
    locale, country, currency = SETTINGS.get(paper, BRITISH)
    fields: dict[str, object] = {
        name: (
            {"status": "read", "text": texts[name], "at": located(places[name])}
            if name in texts
            else ABSENT
        )
        for name in FIELDS
    }
    rows = []
    every_cell: list[Placed] = []
    for index, cells in enumerate(row_texts(data)):
        cell_places = {name: places[f"row-{index}-{name}"] for name in cells}
        row: dict[str, object] = {
            name: (
                {
                    "status": "read",
                    "text": cells[name],
                    "at": located(cell_places[name]),
                }
                if name in cells
                else ABSENT
            )
            for name in ROW_CELLS
        }
        row["at"] = located(*cell_places.values())
        rows.append(row)
        every_cell.extend(cell_places.values())
    return {
        "schemaVersion": 1,
        "id": document_id,
        "source": "generated",
        "kind": KINDS[paper],
        "locale": locale,
        "country": country,
        "currency": currency,
        "pageCount": rendered.page_count,
        "fields": fields,
        "lineItems": {"status": "read", "rows": rows, "at": located(*every_cell)},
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
