import itertools
import struct
import zlib
from dataclasses import dataclass

from fair_copy_batch.public.web import Refused

END = b"PK\x05\x06"
ENTRY = b"PK\x01\x02"
LOCAL = b"PK\x03\x04"
MOST_UNPACKED = 1 << 20


@dataclass(frozen=True)
class Member:
    name: str
    method: int
    flags: int
    crc: int
    packed: int
    size: int
    offset: int


def end_record(tail: bytes) -> tuple[int, int, int]:
    at = tail.rfind(END)
    if at < 0 or len(tail) < at + 22:
        message = "the archive's last bytes hold no end of central directory"
        raise Refused(message)
    entries, size, offset = struct.unpack("<HII", tail[at + 10 : at + 20])
    if entries == 0xFFFF or 0xFFFFFFFF in (size, offset):
        message = "the archive needs ZIP64 records, which this reader does not take"
        raise Refused(message)
    return entries, size, offset


def members(directory: bytes) -> list[Member]:
    found = []
    at = 0
    while at < len(directory):
        if directory[at : at + 4] != ENTRY:
            message = f"the central directory breaks off at byte {at}"
            raise Refused(message)
        fields = struct.unpack("<IHHHHHHIIIHHHHHII", directory[at : at + 46])
        name_length, extra_length, comment_length = fields[10:13]
        raw_name = directory[at + 46 : at + 46 + name_length]
        try:
            name = raw_name.decode("utf-8")
        except UnicodeDecodeError as error:
            message = f"a name in the archive is not UTF-8: {raw_name!r}"
            raise Refused(message) from error
        found.append(
            Member(
                name, fields[4], fields[3], fields[7], fields[8], fields[9], fields[16]
            )
        )
        at += 46 + name_length + extra_length + comment_length
    return found


def outside(name: str, folder: str) -> bool:
    parts = name.split("/")
    return (
        not name.startswith(folder)
        or name.startswith("/")
        or "\\" in name
        or ".." in parts
        or ":" in parts[0]
    )


def spans(
    chosen: list[Member], everything: list[Member], end: int, longest: int
) -> list[tuple[int, int, list[Member]]]:
    starts = sorted({member.offset for member in everything} | {end})
    after = dict(itertools.pairwise(starts))
    found: list[tuple[int, int, list[Member]]] = []
    for member in sorted(chosen, key=lambda member: member.offset):
        stop = after[member.offset] - 1
        if (
            found
            and found[-1][1] + 1 == member.offset
            and (stop - found[-1][0] < longest)
        ):
            first, _, inside = found[-1]
            found[-1] = (first, stop, [*inside, member])
        else:
            found.append((member.offset, stop, [member]))
    return found


def unpacked(
    span_start: int, data: bytes, member: Member, most: int = MOST_UNPACKED
) -> bytes:
    at = member.offset - span_start
    if data[at : at + 4] != LOCAL:
        message = f"{member.name} has no local header where the directory says"
        raise Refused(message)
    name_length, extra_length = struct.unpack("<HH", data[at + 26 : at + 30])
    if data[at + 30 : at + 30 + name_length].decode("utf-8", "replace") != member.name:
        message = f"the local header at {member.offset} names another file"
        raise Refused(message)
    if member.flags & 1:
        message = f"{member.name} is encrypted"
        raise Refused(message)
    start = at + 30 + name_length + extra_length
    raw = data[start : start + member.packed]
    if member.method == 8:
        body = zlib.decompressobj(-15).decompress(raw, most + 1)
    elif member.method == 0:
        body = raw
    else:
        message = f"{member.name} uses compression method {member.method}"
        raise Refused(message)
    if len(body) > most:
        message = f"{member.name} unpacks to more than {most} bytes"
        raise Refused(message)
    if len(body) != member.size or zlib.crc32(body) != member.crc:
        message = f"{member.name} does not match its size and CRC in the directory"
        raise Refused(message)
    return body
