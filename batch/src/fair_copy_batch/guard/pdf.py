import tempfile
from dataclasses import dataclass
from pathlib import Path

from fair_copy_batch.guard.apart import apart
from fair_copy_batch.guard.header import kind_of
from fair_copy_batch.guard.rules import RefusedFile, Word


@dataclass(frozen=True)
class Found:
    page: int
    what: str
    characters: int
    box: tuple[float, float, float, float]


@dataclass(frozen=True)
class Opened:
    pages: tuple[bytes, ...]
    hidden: tuple[Found, ...]


def opened(source: bytes) -> Opened:
    if kind_of(source) != "pdf":
        raise RefusedFile(Word.UNKNOWN, "no PDF")
    with tempfile.TemporaryDirectory(prefix="guard-") as name:
        folder = Path(name)
        said = apart("document", "pdf", source, folder)
        pages, hidden = said["pages"], said["hidden"]
        assert isinstance(pages, int) and isinstance(hidden, list)
        return Opened(
            tuple((folder / f"page-{at}.png").read_bytes() for at in range(pages)),
            tuple(
                Found(one["page"], one["what"], one["characters"], tuple(one["box"]))
                for one in hidden
            ),
        )
