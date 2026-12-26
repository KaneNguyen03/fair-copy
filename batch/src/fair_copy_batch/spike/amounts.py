import re

MINOR_DIGITS = 2
MINOR_UNIT: int = 10**MINOR_DIGITS

trailing_dash = re.compile(r"[.,]\s*-\s*$")
not_amount_character = re.compile(r"[^\d.,]")
decimal_tail = re.compile(r"^(?P<whole>.*?)[.,](?P<fraction>\d{1,2})$")
money_token = re.compile(r"^[^\d%]*\d[\d.,]*[^\d%]*$")


def parse_amount(text: str) -> int | None:
    kept = not_amount_character.sub("", trailing_dash.sub("", text.strip())).strip(".,")
    if not any(character.isdigit() for character in kept):
        return None
    match = decimal_tail.match(kept)
    whole, fraction = (match["whole"], match["fraction"]) if match else (kept, "")
    whole_digits = re.sub(r"\D", "", whole) or "0"
    return int(whole_digits) * MINOR_UNIT + int(fraction.ljust(MINOR_DIGITS, "0"))


def amounts_in(text: str) -> list[int]:
    found = []
    for token in text.split():
        digits = sum(character.isdigit() for character in token)
        if digits >= 3 and money_token.match(token):
            amount = parse_amount(token)
            if amount is not None:
                found.append(amount)
    return found
