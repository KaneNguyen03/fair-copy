import struct
import zlib
from dataclasses import dataclass

from fair_copy_batch.public.web import Refused

MOST_UNPACKED = 64 << 20
MAGIC = b"PAR1"
Struct = dict[int, object]


class Thrift:
    def __init__(self, data: bytes, at: int = 0) -> None:
        self.data = data
        self.at = at

    def byte(self) -> int:
        if self.at >= len(self.data):
            message = "a Parquet structure runs past its bytes"
            raise Refused(message)
        value = self.data[self.at]
        self.at += 1
        return value

    def varint(self) -> int:
        shift = result = 0
        while True:
            value = self.byte()
            result |= (value & 0x7F) << shift
            if not value & 0x80:
                return result
            shift += 7
            if shift > 70:
                message = "a Parquet number is longer than ten bytes"
                raise Refused(message)

    def zigzag(self) -> int:
        value = self.varint()
        return (value >> 1) ^ -(value & 1)

    def value(self, kind: int) -> object:
        if kind in (1, 2):
            return kind == 1
        if kind == 3:
            return struct.unpack("b", bytes([self.byte()]))[0]
        if kind in (4, 5, 6):
            return self.zigzag()
        if kind == 7:
            self.at += 8
            return struct.unpack("<d", self.data[self.at - 8 : self.at])[0]
        if kind == 8:
            length = self.varint()
            self.at += length
            return self.data[self.at - length : self.at]
        if kind in (9, 10):
            head = self.byte()
            size = head >> 4 if head >> 4 != 15 else self.varint()
            element = head & 0x0F
            return [
                self.byte() == 1 if element in (1, 2) else self.value(element)
                for _ in range(size)
            ]
        if kind == 12:
            return self.structure()
        message = f"a Parquet field has the Thrift type {kind}, which is not read here"
        raise Refused(message)

    def structure(self) -> Struct:
        found: Struct = {}
        last = 0
        while True:
            head = self.byte()
            if head == 0:
                return found
            delta, kind = head >> 4, head & 0x0F
            last = last + delta if delta else self.zigzag()
            found[last] = self.value(kind)


def integer(found: Struct, key: int) -> int:
    value = found.get(key)
    if not isinstance(value, int) or isinstance(value, bool):
        message = f"a Parquet field {key} is not a number"
        raise Refused(message)
    return value


def part(found: object, key: int) -> Struct:
    value = found.get(key) if isinstance(found, dict) else None
    if not isinstance(value, dict):
        message = f"a Parquet field {key} is not a structure"
        raise Refused(message)
    return value


def items(found: Struct, key: int) -> list[object]:
    value = found.get(key)
    if not isinstance(value, list):
        message = f"a Parquet field {key} is not a list"
        raise Refused(message)
    return value


@dataclass(frozen=True)
class Chunk:
    start: int
    length: int
    codec: int
    rows: int


def footer_length(end: bytes) -> int:
    if len(end) != 8 or end[4:] != MAGIC:
        message = "the file does not end as a Parquet file"
        raise Refused(message)
    return int(struct.unpack("<I", end[:4])[0])


def column_chunks(metadata: bytes, column: str) -> list[Chunk]:
    meta = Thrift(metadata).structure()
    found = []
    for group in items(meta, 4):
        assert isinstance(group, dict)
        for chunk in items(group, 1):
            data = part(chunk, 3)
            path = [
                bytes(name).decode()
                for name in items(data, 3)
                if isinstance(name, bytes)
            ]
            if path == column.split("."):
                start = integer(data, 11) if 11 in data else integer(data, 9)
                found.append(
                    Chunk(start, integer(data, 7), integer(data, 4), integer(group, 3))
                )
    if not found:
        message = f"the Parquet file has no column {column}"
        raise Refused(message)
    return found


def no_more_than(size: int, most: int) -> None:
    if size > most:
        message = f"a page of a Parquet column unpacks to more than {most} bytes"
        raise Refused(message)


def snappy(data: bytes, most: int = MOST_UNPACKED) -> bytes:
    reader = Thrift(data)
    size = reader.varint()
    no_more_than(size, most)
    out = bytearray()
    at = reader.at
    while at < len(data):
        no_more_than(len(out), size)
        tag = data[at]
        at += 1
        kind = tag & 3
        if kind == 0:
            length = tag >> 2
            if length >= 60:
                extra = length - 59
                length = int.from_bytes(data[at : at + extra], "little")
                at += extra
            length += 1
            out += data[at : at + length]
            at += length
            continue
        if kind == 1:
            length = ((tag >> 2) & 7) + 4
            offset = ((tag >> 5) << 8) | data[at]
            at += 1
        elif kind == 2:
            length = (tag >> 2) + 1
            offset = int.from_bytes(data[at : at + 2], "little")
            at += 2
        else:
            length = (tag >> 2) + 1
            offset = int.from_bytes(data[at : at + 4], "little")
            at += 4
        if offset == 0 or offset > len(out):
            message = "a Snappy block points before its start"
            raise Refused(message)
        for _ in range(length):
            out.append(out[-offset])
    if len(out) != size:
        message = f"a Snappy block gave {len(out)} bytes, not {size}"
        raise Refused(message)
    return bytes(out)


def unpack(codec: int, data: bytes, most: int = MOST_UNPACKED) -> bytes:
    if codec == 0:
        return data
    if codec == 1:
        return snappy(data, most)
    if codec == 2:
        unpacker = zlib.decompressobj(31)
        page = unpacker.decompress(data, most + 1)
        no_more_than(len(page), most)
        if not unpacker.eof:
            message = "a gzip page of a Parquet column breaks off"
            raise Refused(message)
        return page
    message = f"the Parquet column uses codec {codec}, which is not read here"
    raise Refused(message)


def hybrid(data: bytes, width: int, count: int) -> list[int]:
    reader = Thrift(data)
    found: list[int] = []
    size = (width + 7) // 8
    while len(found) < count and reader.at < len(data):
        head = reader.varint()
        if head & 1:
            groups = head >> 1
            bits = int.from_bytes(
                data[reader.at : reader.at + groups * width], "little"
            )
            reader.at += groups * width
            found += [
                (bits >> (width * i)) & ((1 << width) - 1) for i in range(groups * 8)
            ]
        else:
            value = int.from_bytes(data[reader.at : reader.at + size], "little")
            reader.at += size
            found += [value] * (head >> 1)
    return found[:count]


def plain_strings(data: bytes, count: int) -> list[bytes]:
    found = []
    at = 0
    for _ in range(count):
        (length,) = struct.unpack("<I", data[at : at + 4])
        found.append(data[at + 4 : at + 4 + length])
        at += 4 + length
    return found


def strings(
    chunk: Chunk, data: bytes, depth: int = 1, most: int = MOST_UNPACKED
) -> list[bytes | None]:
    reader = Thrift(data)
    dictionary: list[bytes] = []
    values: list[bytes | None] = []
    while reader.at < len(data):
        header = reader.structure()
        size = integer(header, 3)
        if size < 0:
            message = "a page of a Parquet column has a size below nought"
            raise Refused(message)
        body = data[reader.at : reader.at + size]
        reader.at += size
        kind = integer(header, 1)
        if kind == 2:
            page = unpack(chunk.codec, body, most)
            dictionary = plain_strings(page, integer(part(header, 7), 1))
            continue
        if kind != 0:
            message = f"the Parquet column has a page of type {kind}, not read here"
            raise Refused(message)
        page = unpack(chunk.codec, body, most)
        count = integer(part(header, 5), 1)
        encoding = integer(part(header, 5), 2)
        (levels_length,) = struct.unpack("<I", page[:4])
        depths = hybrid(page[4 : 4 + levels_length], depth.bit_length(), count)
        levels = [found_at == depth for found_at in depths]
        rest = page[4 + levels_length :]
        present = sum(levels)
        if encoding == 0:
            found = plain_strings(rest, present)
        elif encoding in (2, 8):
            indices = hybrid(rest[1:], rest[0], present)
            found = [dictionary[index] for index in indices]
        else:
            message = f"the Parquet column uses encoding {encoding}, not read here"
            raise Refused(message)
        taken = iter(found)
        values += [next(taken) if level else None for level in levels]
    if len(values) != chunk.rows:
        message = f"a Parquet column chunk gave {len(values)} rows, not {chunk.rows}"
        raise Refused(message)
    return values
