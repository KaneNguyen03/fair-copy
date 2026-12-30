import json
import os

from fair_copy_batch.reader.stored import MODELS, canonical, sha256

GGUF = ("Qwen3-VL-2B-Instruct-Q8_0.gguf", "mmproj-Qwen3-VL-2B-Instruct-Q8_0.gguf")
SETTINGS: dict[str, object] = {
    "llama.cpp": "b13712",
    "longest side": 1600,
    "temperature": 0,
    "threads": 4,
    "context": 8192,
    "most answer tokens": 5000,
    "prompt cache": "off",
    "probabilities": "of the raw logits, before the form closes any token",
}
TITLE = "title"
HEADER = {
    "supplier_name": "supplierName",
    "supplier_tax_number": "supplierTaxId",
    "supplier_address": "supplierAddress",
    "buyer_name": "buyerName",
    "buyer_tax_number": "buyerTaxId",
    "buyer_address": "buyerAddress",
    "series": "series",
    "number": "number",
    "issue_date": "issueDate",
    "due_date": "dueDate",
    "order_number": "poNumber",
    "period_start": "periodStart",
    "period_end": "periodEnd",
    "currency": "currency",
    "subtotal": "subtotal",
    "discount": "discount",
    "tax_rate": "taxRate",
    "tax": "tax",
    "service_charge": "serviceCharge",
    "rounding": "rounding",
    "total": "total",
    "amount_due": "amountDue",
    "bank_account": "bankAccount",
}
CELLS = {
    "description": "description",
    "quantity": "quantity",
    "unit_price": "unitPrice",
    "discount": "discount",
    "tax_rate": "taxRate",
    "amount": "amount",
}
LINES = "lines"
PRINTED = {"anyOf": [{"type": "string"}, {"type": "null"}]}
COLUMNS = "columns"
FORM = os.environ.get("FORM", "null")


def closed(names: tuple[str, ...], **more: object) -> dict[str, object]:
    optional = "optional" in FORM
    return {
        "type": "object",
        "properties": {
            **dict.fromkeys(names, {"type": "string"} if optional else PRINTED),
            **more,
        },
        "required": [*(() if optional else names), *more],
        "additionalProperties": False,
    }


HEADINGS = {COLUMNS: {"type": "array", "items": {"type": "string"}}}
SCHEMA = closed(
    (TITLE, *HEADER),
    **(HEADINGS if "columns" in FORM else {}),
    **{LINES: {"type": "array", "items": closed(tuple(CELLS))}},
)
EMPTY_PLACE = {
    False: "answer null",
    True: "leave its name out of the answer",
}["optional" in FORM]
PROMPT = f"""This picture is one page of a business document. Copy what is printed on \
it into the form. Answer with the JSON alone.

Copy every value exactly as it is printed: each letter with its accents, each digit, \
each separator, each currency sign. Do not translate, convert, round or add up. Give \
the value without the label printed beside it.

Most pages print only some of these values. For each one that this page does not \
print, {EMPTY_PLACE}. Never write 0 for a value that is not printed, and never copy a \
value into a second place because the place is empty.

title: the title of the document.
supplier_name, supplier_tax_number, supplier_address: the party that sells.
buyer_name, buyer_tax_number, buyer_address: the party that buys.
series: a code printed under a label of its own, apart from the number.
number: the document's own number, with every letter and sign in it.
issue_date: the day the document was made out.
due_date: the day by which to pay, where the page names one.
order_number: the number of a purchase order.
period_start, period_end: the first and the last day of a period of service, where the \
page names such a period.
currency: the currency, where it is printed on its own.
subtotal: the sum before tax.
discount: an amount taken off that sum, where a line of its own prints it.
tax_rate: the rate of tax, where one rate is printed for the whole document.
tax: the amount of tax.
service_charge: an amount for service, where a line of its own prints it.
rounding: an amount that rounds the total, where a line of its own prints it.
total: the final amount of the document, not the cash handed over or the change.
amount_due: an amount still to pay, where a line of its own prints it beside the total.
bank_account: the number of the account to pay into.
{
    "columns: the headings of the table of goods or services, from left to right; an "
    "empty list where no headings are printed." + chr(10)
    if "columns" in FORM
    else ""
}lines: every line of goods or services on this page, from top to bottom: its \
description, quantity, unit_price, discount, tax_rate and amount, each only where that \
line prints it. Where a line prints a single amount, that is its amount."""


def model_hashes() -> dict[str, str]:
    entries = json.loads(MODELS.read_text())
    return {
        name: next(
            str(entry["sha256"]) for entry in entries if entry["path"] == f"gguf/{name}"
        )
        for name in GGUF
    }


def form_hash() -> str:
    return sha256(canonical({"prompt": PROMPT, "schema": SCHEMA}))


def answer_key(picture: str) -> str:
    return sha256(
        canonical(
            {
                "picture": picture,
                "models": model_hashes(),
                "form": form_hash(),
                "settings": SETTINGS,
            }
        )
    )
