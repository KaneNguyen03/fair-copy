import re
import unicodedata

from fair_copy_batch.reader.losses import SAME

EDGES = re.compile(r"^[^\w%]+|[^\w%]+$")
FIGURE = re.compile(
    r"(?<![\w.,])(?:\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d+[.,]\d{1,2})(?!\w|[.,]\d)"
)
DECIMALS = re.compile(r"[.,](\d{1,2})$")
DATE = re.compile(r"(?<![\w/.-])(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?!\w|[/.-]\d)")
BEFORE = r"(?<!\w)(?<!\d[.,])"
AFTER = r"(?!\w|[.,]\d)"


def ungrouped(figure: re.Match[str]) -> str:
    decimals = DECIMALS.search(figure[0])
    whole = figure[0][: decimals.start()] if decimals else figure[0]
    digits = re.sub(r"\D", "", whole)
    return f"{digits}.{decimals[1]}" if decimals else digits


def alike(text: str) -> str:
    plain = unicodedata.normalize("NFC", text).translate(SAME).casefold()
    words = DATE.sub(r"\1 \2 \3", " ".join(plain.split()))
    return FIGURE.sub(ungrouped, words)


def on_the_paper(value: str, printed: str) -> bool:
    words = [EDGES.sub("", word) for word in alike(value).split()]
    return all(
        re.search(f"{BEFORE}{re.escape(word)}{AFTER}", printed)
        for word in words
        if word
    )
