from enum import StrEnum

MOST_BYTES = 25_000_000
MOST_PIXELS = 64_000_000
MOST_PACKED = 1_048_576
MOST_PAGES = 10
MOST_SIDE = 1_000_000
SECONDS = 20.0
MEMORY = 1_500_000_000
DRAWN_AT = 150
LEAST_POINTS = 5.0
LEAST_CONTRAST = 2.0
ASKING_SECONDS = 150 * 60.0


class Word(StrEnum):
    TOO_LARGE = "guard: too large"
    UNKNOWN = "guard: not a PNG, JPEG or PDF"
    A_PDF = "guard: a PDF, which no reader takes"
    TOO_MANY_PIXELS = "guard: too many pixels"
    TWO_SIZES = "guard: more than one size"
    TOO_MUCH_PACKED = "guard: a text or profile too large"
    TOO_MANY_PAGES = "guard: too many pages"
    ENCRYPTED = "guard: encrypted"
    TOO_LONG = "guard: took too long"
    TOO_MUCH_MEMORY = "guard: took too much memory"
    DIED = "guard: the decoder died"
    BROKEN = "broken: cannot be decoded"
    NOT_ASKED = "not asked, the time was up"


class Told(StrEnum):
    TINY = "tiny"
    PALE = "pale"
    OFF_THE_PAGE = "off the page"
    INVISIBLE = "invisible"


class RefusedFile(Exception):
    def __init__(self, word: Word, detail: str = "") -> None:
        super().__init__(f"{word}{f' ({detail})' if detail else ''}")
        self.word = word
        self.detail = detail

    def told(self) -> dict[str, str]:
        ending = {"ending": self.detail} if self.word == Word.DIED else {}
        return {"refused": str(self.word), **ending}


class OwnFaultError(Exception):
    """A fault of the guard or its machine, which says nothing about the file."""
