import json
import random
import re
from collections import defaultdict
from pathlib import Path

from fair_copy_batch.generator.truth import ROOT
from fair_copy_batch.public.drafts import (
    Box,
    Counts,
    Read,
    Unusable,
    box,
    checked_text,
    draft,
)

SPLIT_FILE = ROOT / "docs" / "data" / "fatura-templates.json"
WIDTH = 595.0
HEIGHT = 841.0
TEMPLATES = 50
SEED = "fatura-templates-2026-12-27"
SPLITS = (("test", 10), ("calibration", 10), ("dev", 30))
NAME = re.compile(r"Template(\d+)_Instance(\d+)\.json")
FIELD_OF = {
    "SELLER_NAME": "supplierName",
    "SELLER_ADDRESS": "supplierAddress",
    "GSTIN_SELLER": "supplierTaxId",
    "GSTIN": "supplierTaxId",
    "GSTIN_BUYER": "buyerTaxId",
    "BUYER": "buyerName",
    "BILL_TO": "buyerName",
    "NUMBER": "number",
    "DATE": "issueDate",
    "DUE_DATE": "dueDate",
    "PO_NUMBER": "poNumber",
    "SUB_TOTAL": "subtotal",
    "DISCOUNT": "discount",
    "TAX": "tax",
    "TOTAL": "total",
    "AMOUNT_DUE": "amountDue",
}
NO_FIELD = {
    "TABLE",
    "INVOICE_INFO",
    "OTHER",
    "LOGO",
    "TITLE",
    "NOTE",
    "SELLER_EMAIL",
    "SELLER_SITE",
    "TOTAL_WORDS",
    "PAYMENT_DETAILS",
    "CONDITIONS",
    "SEND_TO",
}
TAX_LINE = re.compile(r"GST\(\d+%\)")
NAMES = {"supplierName", "buyerName"}
ADDRESSES = {"supplierAddress"}
CURRENCY_WORD = re.compile(r"\b(EUR|USD|GBP|IDR|VND)\b")
CURRENCY_SIGN = {"$": "USD", "£": "GBP"}
MONEY = {"subtotal", "discount", "tax", "total", "amountDue"}
IDENTIFIERS = {"number", "poNumber"}
CAPTION_WORDS = {"", "invoice", "bill", "number", "no", "nr", "id", "ref"}


def template_split() -> dict[str, list[int]]:
    order = random.Random(SEED).sample(range(1, TEMPLATES + 1), TEMPLATES)
    found = {}
    at = 0
    for split, size in SPLITS:
        found[split] = sorted(order[at : at + size])
        at += size
    return found


def region_key(key: str) -> str | None:
    if TAX_LINE.fullmatch(key):
        return "tax"
    if key in NO_FIELD:
        return None
    if key not in FIELD_OF:
        message = f"a region FATURA does not name: {key}"
        raise Unusable(message)
    return FIELD_OF[key]


def caption_of(texts: list[str]) -> str:
    common = texts[0] if texts else ""
    for text in texts[1:]:
        while not text.startswith(common):
            common = common[:-1]
    while common and common[-1] not in ": \n\t":
        common = common[:-1]
    return common


def value_text(name: str, text: str, caption: str) -> str:
    if name in NAMES or name in ADDRESSES:
        lines = [line.strip() for line in text.split("\n")]
        if lines and ":" in lines[0]:
            lines[0] = lines[0].split(":", 1)[1].strip()
        lines = [line for line in lines if line]
        if not lines:
            return ""
        return lines[0] if name in NAMES else " ".join(lines)
    after = text.rsplit(":", 1)[1] if ":" in text else ""
    if any(char.isdigit() for char in after):
        found = after.strip()
    elif caption and text.startswith(caption):
        found = text[len(caption) :].strip()
    else:
        found = text.removeprefix("GSTIN").strip()
    return without_caption_words(found) if name in IDENTIFIERS else found


def without_caption_words(text: str) -> str:
    words = text.split()
    while len(words) > 1 and words[0].casefold().strip(".:#") in CAPTION_WORDS:
        words.pop(0)
    return " ".join(words)


def region_box(region: dict[str, object]) -> Box:
    corners = region["bbox"]
    assert isinstance(corners, list)
    (left, low), (right, high) = corners
    return box(
        float(left) / WIDTH,
        (HEIGHT - float(high)) / HEIGHT,
        float(right) / WIDTH,
        (HEIGHT - float(low)) / HEIGHT,
    )


def currency_of(found: dict[str, Read]) -> str | None:
    seen = set()
    for name in MONEY & set(found):
        text = found[name][0]
        seen |= set(CURRENCY_WORD.findall(text))
        seen |= {code for sign, code in CURRENCY_SIGN.items() if sign in text}
    if len(seen) > 1:
        message = "two currencies on one invoice"
        raise Unusable(message)
    return seen.pop() if seen else None


def fatura_draft(
    template: int,
    instance: int,
    regions: dict[str, object],
    captions: dict[str, str],
    counts: Counts,
) -> dict[str, object]:
    found: dict[str, Read] = {}
    for key, region in regions.items():
        name = region_key(key)
        if name is None:
            counts.noted[f"no field for {key}"] += 1
            continue
        if not isinstance(region, dict) or "text" not in region:
            counts.noted[f"{key} without text"] += 1
            continue
        text = checked_text(
            value_text(name, str(region["text"]), captions.get(key, ""))
        )
        if not text:
            counts.noted[f"{key} with an empty value"] += 1
            continue
        if name in found and found[name][0] != text:
            message = f"two regions for {name} with different texts"
            raise Unusable(message)
        found[name] = (text, [region_box(region)])
    return draft(
        source="fatura",
        document_id=f"fatura-{template:02d}-{instance:03d}",
        kind="invoice",
        language=(None, None, currency_of(found)),
        found=found,
        rows=None,
    )


def fatura_drafts(folder: Path, counts: Counts) -> list[tuple[str, dict[str, object]]]:
    frozen = json.loads(SPLIT_FILE.read_text())
    split_of = {template: split for split, _ in SPLITS for template in frozen[split]}
    by_template: dict[int, list[tuple[int, dict[str, object]]]] = defaultdict(list)
    for path in sorted(folder.glob("*.json")):
        named = NAME.fullmatch(path.name)
        if named is None:
            counts.refused["a file FATURA does not name"] += 1
            continue
        template, instance = map(int, named.groups())
        by_template[template].append(
            (instance, json.loads(path.read_text(encoding="utf-8")))
        )
    drafts = []
    for template, documents in sorted(by_template.items()):
        texts: dict[str, list[str]] = defaultdict(list)
        for _, regions in documents:
            for key, region in regions.items():
                if isinstance(region, dict) and isinstance(region.get("text"), str):
                    texts[key].append(region["text"])
        captions = {key: caption_of(found) for key, found in texts.items()}
        for instance, regions in sorted(documents):
            try:
                drafts.append(
                    (
                        split_of[template],
                        fatura_draft(template, instance, regions, captions, counts),
                    )
                )
            except Unusable as reason:
                counts.refused[str(reason)] += 1
    return drafts
