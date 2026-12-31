import tempfile
from pathlib import Path

from fair_copy_batch.guard.apart import CHILD, apart
from fair_copy_batch.guard.header import Header, look
from fair_copy_batch.guard.rules import MOST_BYTES, SECONDS, RefusedFile, Word


def read_in(path: Path) -> bytes:
    if not path.is_file():
        raise RefusedFile(Word.UNKNOWN, "no plain file")
    if path.stat().st_size > MOST_BYTES:
        raise RefusedFile(Word.TOO_LARGE, f"{path.stat().st_size} bytes")
    return path.read_bytes()


def held_against(header: Header, said: dict[str, object]) -> None:
    if (said["width"], said["height"]) != (header.width, header.height):
        raise RefusedFile(
            Word.TWO_SIZES,
            f"{header.width} by {header.height} in the header,"
            f" {said['width']} by {said['height']} decoded",
        )


def let_in(source: bytes, script: Path = CHILD, seconds: float = SECONDS) -> bytes:
    header = look(source)
    with tempfile.TemporaryDirectory(prefix="guard-") as folder:
        said = apart(
            "picture",
            header.kind,
            source,
            Path(folder),
            script=script,
            seconds=seconds,
        )
    held_against(header, said)
    return source


def normalised(source: bytes, longest: int) -> bytes:
    header = look(source)
    with tempfile.TemporaryDirectory(prefix="guard-") as folder:
        said = apart("normalise", header.kind, source, Path(folder), longest=longest)
        held_against(header, said)
        return (Path(folder) / "page.png").read_bytes()
