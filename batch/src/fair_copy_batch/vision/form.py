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
FORM = os.environ.get("FORM", "long")
TITLE = "title"
PARTIES = {
    "supplier_name": "supplierName",
    "supplier_tax_id": "supplierTaxId",
    "supplier_address": "supplierAddress",
    "buyer_name": "buyerName",
    "buyer_tax_id": "buyerTaxId",
    "buyer_address": "buyerAddress",
}
DETAILS = {
    "number": "number",
    "issue_date": "issueDate",
    "order_number": "poNumber",
    "series": "series",
    "currency": "currency",
    "bank_account": "bankAccount",
    "due_date": "dueDate",
    "period_start": "periodStart",
    "period_end": "periodEnd",
}
SUMS = {
    "subtotal": "subtotal",
    "tax_rate": "taxRate",
    "tax": "tax",
    "total": "total",
    "discount": "discount",
    "service_charge": "serviceCharge",
    "rounding": "rounding",
    "amount_due": "amountDue",
}
HEADER = {**PARTIES, **DETAILS, **SUMS}
CELLS = {
    "description": "description",
    "quantity": "quantity",
    "unit_price": "unitPrice",
    "amount": "amount",
    "discount": "discount",
    "tax_rate": "taxRate",
}
LINES = "lines"
PRINTED: dict[str, object] = {"anyOf": [{"type": "string"}, {"type": "null"}]}


def closed(parts: dict[str, object]) -> dict[str, object]:
    return {
        "type": "object",
        "properties": parts,
        "required": list(parts),
        "additionalProperties": False,
    }


SCHEMA = closed(
    {
        **dict.fromkeys((TITLE, *PARTIES, *DETAILS), PRINTED),
        **dict.fromkeys(SUMS, PRINTED),
        LINES: {"type": "array", "items": closed(dict.fromkeys(CELLS, PRINTED))},
    }
)
EMPTY_PLACES = {
    "long": """Most pages print only some of these values. For each one that this page \
does not print, answer null. Never write 0 for a value that is not printed, and never \
copy a value into a second place because the place is empty.""",
    "short": """Where the page prints nothing for a place in the form, answer null: \
never 0, and never a value copied from another place.""",
}[FORM]
PROMPT = f"""This picture is one page of a business document. Copy what is printed on \
it into the form. Answer with the JSON alone.

Copy every value exactly as it is printed: each letter with its accents, each digit, \
each separator, each currency sign. Do not translate, convert, round or add up. Give \
the value without the label printed beside it.

{EMPTY_PLACES}

title: the title of the document.
supplier_name, supplier_tax_id, supplier_address: the party that sells. Its tax_id is \
the number it is registered under for tax, never a telephone number; its address is \
the street and the place alone.
buyer_name, buyer_tax_id, buyer_address: the party that buys, in the same way.
number: the document's own number, with every letter and sign in it.
issue_date: the day the document was made out.
order_number: the number of a purchase order.
series: a code for a series of documents, printed under a label of its own.
currency: the currency, where it is printed on its own.
bank_account: the number of the account to pay into, never the name of a bank.
due_date: the day by which to pay, where the page names one.
period_start, period_end: the first and the last day of a period of service, where the \
page names such a period.
subtotal: the sum before tax.
tax_rate: the rate of tax, where one rate is printed for the whole document.
tax: the amount of tax.
total: the final amount of the document, not the cash handed over or the change.
discount: an amount taken off the sum, where a line of its own prints it.
service_charge: an amount for service, where a line of its own prints it.
rounding: an amount that rounds the total, where a line of its own prints it.
amount_due: an amount still to pay, where a line of its own prints it beside the total.
lines: every line of goods or services on this page, from top to bottom. Of each: its \
description, what was sold; its quantity, how many were sold, never the line's own \
number and never a figure out of the description; its unit_price, the price of one; \
its amount, the price of the whole line; its discount and its tax_rate, where the line \
prints them. Goods printed on one row with their count and price on the next are one \
line."""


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
