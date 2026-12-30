import json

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


def closed(names: tuple[str, ...], **more: object) -> dict[str, object]:
    return {
        "type": "object",
        "properties": {**dict.fromkeys(names, PRINTED), **more},
        "required": [*names, *more],
        "additionalProperties": False,
    }


SCHEMA = closed(
    (TITLE, *HEADER), **{LINES: {"type": "array", "items": closed(tuple(CELLS))}}
)
PROMPT = """This picture is one page of a business document. Read it and fill in the \
form. Answer with the JSON alone, on one line.

Copy every value exactly as it is printed: each letter with its accents, each digit, \
each separator, each currency sign. Do not translate, convert, round, add up or \
complete anything. Give the value alone, without the label printed beside it. Where \
this page does not print something, answer null. An empty place in the form is right; \
a guess is wrong.

title: the title of the document.
supplier_name, supplier_tax_number, supplier_address: the party that sells.
buyer_name, buyer_tax_number, buyer_address: the party that buys.
series: a series or symbol printed apart from the document's number.
number: the document's own number.
issue_date: the day the document was made out. due_date: the day by which to pay.
order_number: the number of the purchase order.
period_start, period_end: the two ends of the period the document covers.
currency: the currency, where it is printed on its own.
subtotal: the sum of the lines before tax. discount: what is taken off that sum.
tax_rate: the rate of tax, where one rate holds for the whole document.
tax: the amount of tax. service_charge: an amount for service.
rounding: an amount that rounds the total.
total: the final amount of the document, never the cash handed over or the change.
amount_due: the amount still to pay, where it is printed apart from the total.
bank_account: the account to pay into.
lines: every line of goods or services on this page, from top to bottom, each with its \
description, quantity, unit_price, discount, tax_rate and amount."""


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
