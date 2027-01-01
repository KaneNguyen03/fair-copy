import re
import zlib
from dataclasses import dataclass

from fair_copy_batch.guard.rules import (
    MOST_BYTES,
    MOST_PACKED,
    MOST_PIXELS,
    RefusedFile,
    Word,
)

PNG = b"\x89PNG\r\n\x1a\n"
JPEG = b"\xff\xd8\xff"
PDF = b"%PDF-"
STEP = 1 << 16
KINDS = {"png": PNG, "jpeg": JPEG, "pdf": PDF}
FRAMES = {*range(0xC0, 0xD0)} - {0xC4, 0xC8, 0xCC}
ALONE = {0x01, *range(0xD0, 0xD9)}
END = 0xD9
NEXT_MARKER = re.compile(rb"\xff[^\x00\xff\xd0-\xd7]")


@dataclass(frozen=True)
class Header:
    kind: str
    width: int
    height: int


def kind_of(source: bytes) -> str:
    if len(source) > MOST_BYTES:
        raise RefusedFile(Word.TOO_LARGE, f"{len(source)} bytes")
    for kind, start in KINDS.items():
        if source.startswith(start):
            return kind
    raise RefusedFile(Word.UNKNOWN)


def whole(source: bytes, at: int, length: int) -> bytes:
    found = source[at : at + length]
    if len(found) != length:
        raise RefusedFile(Word.BROKEN, "cut off in its header")
    return found


def number(source: bytes, at: int, length: int) -> int:
    return int.from_bytes(whole(source, at, length), "big")


def packed_part(kind: bytes, body: bytes) -> bytes:
    _, _, rest = body.partition(b"\0")
    if kind != b"iTXt":
        return rest[1:]
    if rest[:1] in (b"", b"\0"):
        return b""
    return rest[2:].partition(b"\0")[2].partition(b"\0")[2]


def unpacked_size(packed: bytes, room: int) -> int:
    unpacker, size = zlib.decompressobj(), 0
    try:
        for _ in range(room // STEP + 2):
            if unpacker.eof or not packed or size > room:
                break
            size += len(unpacker.decompress(packed, STEP))
            packed = unpacker.unconsumed_tail
    except zlib.error:
        size += STEP
    if size > room:
        raise RefusedFile(Word.TOO_MUCH_PACKED)
    return size


def png_size(source: bytes) -> tuple[int, int]:
    size: tuple[int, int] | None = None
    room = MOST_PACKED
    at = len(PNG)
    while at + 8 <= len(source):
        length, kind = number(source, at, 4), source[at + 4 : at + 8]
        if kind == b"IHDR":
            if size is not None:
                raise RefusedFile(Word.TWO_SIZES)
            size = number(source, at + 8, 4), number(source, at + 12, 4)
        elif size is None or kind == b"IEND":
            break
        elif kind in (b"zTXt", b"iTXt", b"iCCP"):
            packed = packed_part(kind, source[at + 8 : at + 8 + length])
            room -= unpacked_size(packed, room)
        at += length + 12
    if size is None:
        raise RefusedFile(Word.BROKEN, "no header")
    return size


def jpeg_size(source: bytes) -> tuple[int, int]:
    size: tuple[int, int] | None = None
    at = 2
    while found := NEXT_MARKER.search(source, at):
        marker, at = source[found.end() - 1], found.end()
        if marker == END:
            break
        if marker in ALONE:
            continue
        if marker in FRAMES:
            if size is not None:
                raise RefusedFile(Word.TWO_SIZES)
            size = number(source, at + 5, 2), number(source, at + 3, 2)
        at += max(2, number(source, at, 2))
    if size is None:
        raise RefusedFile(Word.BROKEN, "no frame")
    return size


def look(source: bytes) -> Header:
    kind = kind_of(source)
    if kind == "pdf":
        raise RefusedFile(Word.A_PDF)
    width, height = (png_size if kind == "png" else jpeg_size)(source)
    if width == 0 or height == 0:
        raise RefusedFile(Word.BROKEN, "no width or no height")
    if width * height > MOST_PIXELS:
        raise RefusedFile(Word.TOO_MANY_PIXELS, f"{width} by {height}")
    return Header(kind, width, height)
