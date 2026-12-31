import re
from collections.abc import Iterator

from fair_copy_batch.generator.truth import FIELDS, ROW_CELLS
from fair_copy_batch.guard.rules import Word
from fair_copy_batch.reader import losses
from fair_copy_batch.reader.stored import RECOGNITION, WITHHELD
from fair_copy_batch.vision.read import REFUSALS

NAMES = {
    *("split", "source", "reader", "papers", "judged", "id", "pictures", "words"),
    *("pages", "sha256", "bytes", "picture", "key", "recognition", "width", "height"),
    *("seconds", "lines", "language", "values", "rows", "whole", "lost", "missing"),
    *("truth", "predicted", "right", "invented", "processor", "loadSeconds", "read"),
    *("kept", "settings", "versions", "document", "documents", "features", "flagged"),
    *("nearest", "refused", "schemaVersion", "kind", "locale", "country", "currency"),
    *("pageCount", "fields", "lineItems", "status", "text", "value", "issue"),
    *("reason", "at", "minor", "micro", "milli", "milliPercent", "placed"),
    *("answers", "finish", "promptTokens", "cachedTokens", "answerTokens"),
    *("promptSeconds", "fits", "shard"),
    *FIELDS,
    *ROW_CELLS,
}
SAID = {
    *("dev", "calibration", "test", "cord", "id", WITHHELD, *RECOGNITION),
    *("right", "wrong", "missing", "invented", "empty", "doubtful", "unsettled"),
    losses.NOT_FOUND,
    losses.READ_WRONG,
    losses.UNWRITABLE,
    losses.MAPPER,
    losses.NO_PLACE,
    losses.LANGUAGE,
    losses.NO_RESULT,
    *("the reader gave no result", "no picture was laid out", "none"),
    "the reading breaks the schema",
    *("stop", "length", *REFUSALS, *Word),
    *("exempt", "not-declared"),
    *("absent", "unreadable", "not-looked-for", "invalid", "ambiguous", "read"),
    *("receipt", "invoice", "order", "id-ID", "en-GB", "vi-VN", "ID", "GB", "VN"),
    *("IDR", "GBP", "VND", "USD", "EUR", "INR"),
}
SHAPES = re.compile(
    r"[0-9a-f]{64}|cord/\d+/\d+|\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2})?|cord-(?:train|valid|test)-\d{4}"
    rf"|(?:{'|'.join(FIELDS)})|row-\d+-(?:{'|'.join(ROW_CELLS)})"
    rf"|lineItems\.\d+\.(?:{'|'.join(ROW_CELLS)})"
)


def leaks(value: object, where: str = "$") -> Iterator[str]:
    if isinstance(value, str):
        if value not in SAID and not SHAPES.fullmatch(value):
            yield f"{where}: a text that may not leave the runner"
    elif isinstance(value, dict):
        for name, inner in value.items():
            if name not in NAMES and not SHAPES.fullmatch(name):
                yield f"{where}: a name that may not leave the runner"
            elif name not in ("settings", "versions", "processor"):
                yield from leaks(inner, f"{where}.{name}")
    elif isinstance(value, list):
        for index, inner in enumerate(value):
            yield from leaks(inner, f"{where}[{index}]")
