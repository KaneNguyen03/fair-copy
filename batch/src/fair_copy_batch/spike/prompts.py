PROMPT_VERSION = 1

AMOUNT = {
    "anyOf": [{"type": "string", "pattern": "^[0-9][0-9.,]{0,14}$"}, {"type": "null"}]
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
    "and answer in JSON. total: the final amount the customer has to pay, often "
    "labelled TOTAL or GRAND TOTAL; never the cash handed over and never the change. "
    "subtotal: the amount before tax and service, often labelled SUBTOTAL. tax: the "
    "tax amount, often labelled TAX, PAJAK, PPN or PB1. service: the service charge, "
    "often labelled SERVICE or SVC. Copy each amount's digits and separators exactly "
    "as printed, without the currency. Use null for an amount the receipt does not "
    "print."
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
