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
FORM = os.environ.get("FORM", "ordered")
TITLE = "title"
PARTY = {"name": "Name", "tax_id": "TaxId", "address": "Address"}
PARTIES = ("supplier", "buyer")
DETAILS = {
    "number": "number",
    "series": "series",
    "issue_date": "issueDate",
    "due_date": "dueDate",
    "order_number": "poNumber",
    "currency": "currency",
    "bank_account": "bankAccount",
}
PERIOD = "period"
AMOUNTS = {
    "subtotal": "subtotal",
    "discount": "discount",
    "tax_rate": "taxRate",
    "tax": "tax",
    "service_charge": "serviceCharge",
    "rounding": "rounding",
    "total": "total",
    "amount_due": "amountDue",
}
CELLS = {
    "description": "description",
    "quantity": "quantity",
    "unit_price": "unitPrice",
    "discount": "discount",
    "tax_rate": "taxRate",
    "amount": "amount",
}
OTHER = "other"
TEXT: dict[str, object] = {"type": "string"}
PRINTED: dict[str, object] = {"anyOf": [TEXT, {"type": "null"}]}


def closed(**parts: object) -> dict[str, object]:
    return {
        "type": "object",
        "properties": parts,
        "required": list(parts),
        "additionalProperties": False,
    }


def listed(item: object) -> dict[str, object]:
    return {"type": "array", "items": item}


def one_of(names: list[str]) -> dict[str, object]:
    return {"type": "string", "enum": [*names, OTHER]}


def entry(names: list[str]) -> dict[str, object]:
    return closed(label=TEXT, field=one_of(names), value=TEXT)


SLOTS = [
    *("number", "issue_date", "order_number", "series", "currency", "bank_account"),
    *("due_date", PERIOD),
]
SUMS = [
    *("subtotal", "tax_rate", "tax", "total"),
    *("discount", "service_charge", "rounding", "amount_due"),
]
ROWS = listed(closed(**dict.fromkeys(CELLS, PRINTED)))
PARTY_PARTS = {name: closed(**dict.fromkeys(PARTY, PRINTED)) for name in PARTIES}
SCHEMA = {
    "ordered": closed(
        title=PRINTED,
        **PARTY_PARTS,
        **dict.fromkeys(SLOTS, PRINTED),
        lines=ROWS,
        **dict.fromkeys(SUMS, PRINTED),
    ),
    "listed": closed(
        title=PRINTED,
        **PARTY_PARTS,
        details=listed(entry([*DETAILS, PERIOD])),
        columns=listed(TEXT),
        lines=ROWS,
        amounts=listed(entry(list(AMOUNTS))),
    ),
    "table": closed(
        title=PRINTED,
        **PARTY_PARTS,
        details=listed(entry([*DETAILS, PERIOD])),
        columns=listed(closed(heading=TEXT, field=one_of(list(CELLS)))),
        rows=listed(listed(TEXT)),
        amounts=listed(entry(list(AMOUNTS))),
    ),
}[FORM]
OPENING = """This picture is one page of a business document. Copy what is printed on \
it into the form. Answer with the JSON alone.

Copy every value exactly as it is printed: each letter with its accents, each digit, \
each separator, each currency sign. Do not translate, convert, round, add up or guess. \
"""
PARTIES_ASKED = """title: the title of the document.
supplier: the party that sells. buyer: the party that buys. Of each: its name; its \
tax_id, the number it is registered under for tax, never a telephone number; its \
address, the street and the place alone.
"""
KINDS_OF_DETAIL = """number, the document's own number; issue_date, the day it was \
made out; order_number, the number of a purchase order; series, a code for a series of \
documents; currency, printed on its own; bank_account, the number of the account to \
pay into; due_date, the day by which to pay; period, the days a service covers"""
KINDS_OF_AMOUNT = """subtotal, the sum before tax; tax_rate, the rate of tax; tax, the \
amount of tax; total, the final amount of the document; discount, an amount taken off; \
service_charge, an amount for service; rounding, an amount that rounds the total; \
amount_due, an amount still to pay, printed beside the total"""
LINES_ASKED = """every line of goods or services on this page, from top to bottom: its \
description, quantity, unit_price, discount, tax_rate and amount, null for each one \
that this line does not print. Where a line prints a single amount, that is its amount.
"""
ENTRIES_ASKED = f"""details: one entry for each number, date and reference printed \
outside the table and the sums. label: its label as printed. field: which it is \
({KINDS_OF_DETAIL}; or other). value: the value as printed, without its label.
"""
SUMS_ASKED = f"""amounts: one entry for each line of the sums printed under the table, \
from top to bottom. label: its label as printed. field: which it is \
({KINDS_OF_AMOUNT}; or other, such as cash handed over or change). value: the value as \
printed, without its label."""
PROMPT = {
    "ordered": f"""{OPENING}Most pages print only some of these values: answer null \
for each one that this page does not print.

{PARTIES_ASKED}Then, outside the table and the sums: {KINDS_OF_DETAIL}.
lines: {LINES_ASKED}Then the sums under the table: {KINDS_OF_AMOUNT}.""",
    "listed": f"""{OPENING}What this page does not print stays out: answer null, or \
leave the entry out of the list.

{PARTIES_ASKED}{ENTRIES_ASKED}columns: the headings of the table of goods or \
services, from left to right; an empty list where no headings are printed.
lines: {LINES_ASKED}{SUMS_ASKED}""",
    "table": f"""{OPENING}What this page does not print stays out: answer null, or \
leave the entry out of the list.

{PARTIES_ASKED}{ENTRIES_ASKED}columns: one entry for each column of the table of goods \
or services, from left to right. heading: its heading as printed, empty where none is \
printed. field: which it is (description, quantity, unit_price, discount, tax_rate, \
amount, the amount of the line; or other).
rows: every line of goods or services on this page, from top to bottom, each as a list \
with one value for each column, in the order of the columns; an empty text where the \
line prints nothing in that column.
{SUMS_ASKED}""",
}[FORM]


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
