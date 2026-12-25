PROMPT_VERSION = 2

AMOUNT = {
    "anyOf": [{"type": "string", "pattern": "^[1-9][0-9.,]{2,14}$"}, {"type": "null"}]
}
SHORT_TEXT = {"anyOf": [{"type": "string", "maxLength": 60}, {"type": "null"}]}

RECEIPT_FIELDS = ("total", "subtotal", "tax", "service")
RECEIPT_SCHEMA = {
    "type": "object",
    "properties": {field: AMOUNT for field in RECEIPT_FIELDS},
    "required": list(RECEIPT_FIELDS),
    "additionalProperties": False,
}
RECEIPT_PROMPT = (
    "This image is a shop receipt from Indonesia. Read four amounts printed on it "
    "and answer in JSON. Take each amount only from the line whose label names it, "
    "and copy its digits and separators exactly as printed, without the currency. "
    "total: the final amount to pay, on the line labelled TOTAL or GRAND TOTAL; "
    "never the cash handed over, the change (KEMBALI) or an item price. "
    "subtotal: only from a line labelled SUBTOTAL or SUB TOTAL; if no such line is "
    "printed, null, even when it would equal the total. "
    "tax: only from a line labelled TAX, PAJAK, PPN or PB1. "
    "service: only from a line labelled SERVICE, SERVICE CHARGE or SVC; never the "
    "change. "
    "When the receipt prints no such line, answer null for that field; never 0."
)

INVOICE_FIELDS = (
    "supplier_name",
    "invoice_number",
    "issue_date",
    "due_date",
    "buyer_name",
    "currency",
    "subtotal",
    "tax",
    "total",
)
INVOICE_SCHEMA = {
    "type": "object",
    "properties": {
        field: AMOUNT if field in ("subtotal", "tax", "total") else SHORT_TEXT
        for field in INVOICE_FIELDS
    },
    "required": list(INVOICE_FIELDS),
    "additionalProperties": False,
}
INVOICE_PROMPT = (
    "This image is an invoice, or a part of one. Read these fields and answer in JSON: "
    "supplier_name, invoice_number, issue_date, due_date, buyer_name, currency, "
    "subtotal, tax and total. Copy each value exactly as printed. Use null for a "
    "field that is not printed in this image."
)
