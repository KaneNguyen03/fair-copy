import re
import unicodedata

from fair_copy_batch.reader.losses import SAME

EDGES = re.compile(r"^[^\w%]+|[^\w%]+$")
BEFORE = r"(?<!\w)(?<!\d[.,])"
AFTER = r"(?!\w|[.,]\d)"


def alike(text: str) -> str:
    plain = unicodedata.normalize("NFC", text).translate(SAME).casefold()
    return " ".join(plain.split())


def on_the_paper(value: str, printed: str) -> bool:
    words = [EDGES.sub("", word) for word in alike(value).split()]
    return all(
        re.search(f"{BEFORE}{re.escape(word)}{AFTER}", printed)
        for word in words
        if word
    )
