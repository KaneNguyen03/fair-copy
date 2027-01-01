import hashlib
import struct
import zlib
from collections.abc import Callable
from dataclasses import dataclass

from fair_copy_batch.guard.rules import MOST_BYTES, MOST_PACKED, Told, Word

MEBIBYTE = 1 << 20
SIGNATURE = b"\x89PNG\r\n\x1a\n"
FILLER = "Thank you for your order"
CAPITALS = "H" * 20
DAMAGED_TEXTS_HELD = MOST_PACKED // (64 << 10)
Build = Callable[[], bytes]


def zeros(count: int) -> bytes:
    packer = zlib.compressobj(9, zlib.DEFLATED, -15)
    block = packer.compress(bytes(MEBIBYTE)) + packer.flush(zlib.Z_FULL_FLUSH)
    last = zlib.compressobj(9, zlib.DEFLATED, -15)
    rest = last.compress(bytes(count % MEBIBYTE)) + last.flush()
    check = struct.pack(">HH", count % 65521, 1)
    return b"\x78\xda" + block * (count // MEBIBYTE) + rest + check


def chunk(kind: bytes, body: bytes) -> bytes:
    check = zlib.crc32(kind + body)
    return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", check)


@dataclass(frozen=True)
class Grid:
    width: int = 40
    height: int = 30
    bits: int = 1
    colour: int = 0

    def header(self) -> bytes:
        sizes = struct.pack(">II", self.width, self.height)
        return chunk(b"IHDR", sizes + bytes((self.bits, self.colour, 0, 0, 0)))

    def pixels(self) -> bytes:
        channels = {0: 1, 2: 3, 6: 4}[self.colour]
        row = 1 + (self.width * self.bits * channels + 7) // 8
        return chunk(b"IDAT", zeros(row * self.height))


def png(
    grid: Grid | None = None, *between: bytes, header: bytes | None = None
) -> bytes:
    grid = grid or Grid()
    parts = (header or grid.header(), *between, grid.pixels(), chunk(b"IEND", b""))
    return SIGNATURE + b"".join(parts)


def padded_png(size: int) -> bytes:
    missing = size - len(png())
    parts = []
    while missing > 0:
        body = min(MEBIBYTE, missing - 12)
        if 0 < missing - 12 - body < 12:
            body -= 12
        parts.append(chunk(b"prVt", bytes(body)))
        missing -= body + 12
    return png(None, *parts)


def packed_text(count: int, behind: bytes = b"") -> bytes:
    return chunk(b"zTXt", b"note\0\0" + zeros(count) + behind)


def packed_profile(count: int, behind: bytes = b"") -> bytes:
    return chunk(b"iCCP", b"screen\0\0" + zeros(count) + behind)


def text_that_breaks_off() -> bytes:
    good = b"note\0\0" + zeros(MOST_PACKED)
    return chunk(b"zTXt", good[:-6] + b"\xff" * 6)


def damaged(kind: bytes, name: bytes = b"note\0\0") -> bytes:
    good = name + zlib.compress(FILLER.encode())
    return chunk(kind, good[:-1] + bytes((good[-1] ^ 1,)))


def international(mark: int, body: bytes) -> bytes:
    return chunk(b"iTXt", b"note\0" + bytes((mark, 0, 0, 0)) + body)


def segment(marker: int, body: bytes) -> bytes:
    return b"\xff" + bytes((marker,)) + struct.pack(">H", len(body) + 2) + body


def frame(width: int, height: int) -> bytes:
    return segment(0xC0, struct.pack(">BHHB", 8, height, width, 1) + b"\x01\x11\x00")


def one_code(table: int, symbol: int) -> bytes:
    return segment(0xC4, bytes((table, 1, *([0] * 15), symbol)))


def jpeg(
    width: int = 40,
    height: int = 30,
    before: bytes = b"",
    after_frame: bytes = b"",
    after_end: bytes = b"",
) -> bytes:
    blocks = ((width + 7) // 8) * ((height + 7) // 8)
    whole, rest = divmod(blocks * 2, 8)
    scan = bytes(whole) + (bytes((0xFF >> rest,)) if rest else b"")
    return b"".join(
        (
            b"\xff\xd8",
            before,
            segment(0xDB, b"\0" + bytes([16] * 64)),
            frame(width, height),
            after_frame,
            one_code(0x00, 0x00),
            one_code(0x10, 0x00),
            segment(0xDA, b"\x01\x01\x00\x00\x3f\x00"),
            scan,
            b"\xff\xd9",
            after_end,
        )
    )


def exif(orientation: int, thumbnail: bytes = b"") -> bytes:
    entries = struct.pack(">HHIHH", 0x0112, 3, 1, orientation, 0)
    first = struct.pack(">H", 1) + entries
    second = struct.pack(">HHII", 0x0201, 4, 1, 56) + struct.pack(
        ">HHII", 0x0202, 4, 1, len(thumbnail)
    )
    body = b"MM\0*" + struct.pack(">I", 8) + first + struct.pack(">I", 26)
    body += struct.pack(">H", 2) + second + struct.pack(">I", 0)
    return segment(0xE1, b"Exif\0\0" + body + thumbnail)


def profile(count: int) -> bytes:
    parts = [bytes(min(60_000, count - at)) for at in range(0, count, 60_000)]
    return b"".join(
        segment(0xE2, b"ICC_PROFILE\0" + bytes((number, len(parts))) + part)
        for number, part in enumerate(parts, 1)
    )


def progressive_in_four_colours(width: int, height: int, orientation: int) -> bytes:
    colours = range(1, 5)
    blocks = ((width + 7) // 8) * ((height + 7) // 8)
    sizes = struct.pack(">BHHB", 8, height, width, len(colours))
    return b"".join(
        (
            b"\xff\xd8",
            exif(orientation),
            segment(0xEE, b"Adobe" + struct.pack(">HHHB", 100, 0, 0, 0)),
            segment(0xDB, b"\0" + bytes([16] * 64)),
            segment(0xC2, sizes + b"".join(bytes((one, 0x11, 0)) for one in colours)),
            one_code(0x00, 0x00),
            segment(
                0xDA, bytes((4, *(b for one in colours for b in (one, 0)), 0, 0, 0))
            ),
            bytes(blocks // 2) + (b"\x0f" if blocks % 2 else b""),
            b"\xff\xd9",
        )
    )


PADDING = bytes.fromhex(
    "28bf4e5e4e758a4164004e56fffa01082e2e00b6d0683e802f0ca9fe6453697a"
)


def rc4(key: bytes, data: bytes) -> bytes:
    state = list(range(256))
    at = 0
    for index in range(256):
        at = (at + state[index] + key[index % len(key)]) % 256
        state[index], state[at] = state[at], state[index]
    out = bytearray()
    first = second = 0
    for byte in data:
        first = (first + 1) % 256
        second = (second + state[first]) % 256
        state[first], state[second] = state[second], state[first]
        out.append(byte ^ state[(state[first] + state[second]) % 256])
    return bytes(out)


def digest(data: bytes) -> bytes:
    return hashlib.md5(data, usedforsecurity=False).digest()


def locked(opening: bytes, owner: bytes) -> tuple[bytes, bytes]:
    identity = bytes(range(16))
    padded = (opening + PADDING)[:32]
    owned = rc4(digest((owner + PADDING)[:32])[:5], padded)
    allowed = struct.pack("<i", -4)
    key = digest(padded + owned + allowed + identity)[:5]
    body = b"<< /Filter /Standard /V 1 /R 2 /P -4 /O <%s> /U <%s> >>" % (
        owned.hex().encode(),
        rc4(key, PADDING).hex().encode(),
    )
    return body, b"/ID [<%s> <%s>]" % ((identity.hex().encode(),) * 2)


@dataclass(frozen=True)
class Sheet:
    content: bytes = b""
    width: int = 595
    height: int = 842
    turned: int = 0
    packed: bytes | None = None
    notes: bytes = b""


def pdf(
    sheets: tuple[Sheet, ...] = (Sheet(),),
    catalogue: bytes = b"",
    lock: tuple[bytes, bytes] | None = None,
    more: tuple[bytes, ...] = (),
) -> bytes:
    kids = b" ".join(b"%d 0 R" % (4 + 2 * at) for at in range(len(sheets)))
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R %s >>" % catalogue,
        b"<< /Type /Pages /Count %d /Kids [%s] >>" % (len(sheets), kids),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    for at, sheet in enumerate(sheets):
        objects.append(
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %d %d] /Rotate %d"
            b" /Resources << /Font << /F1 3 0 R >> >> /Contents %d 0 R %s>>"
            % (sheet.width, sheet.height, sheet.turned, 5 + 2 * at, sheet.notes)
        )
        body = sheet.content if sheet.packed is None else sheet.packed
        filtered = b"" if sheet.packed is None else b" /Filter /FlateDecode"
        objects.append(
            b"<< /Length %d%s >>\nstream\n%s\nendstream" % (len(body), filtered, body)
        )
    objects += more
    trailer = b""
    if lock is not None:
        objects.append(lock[0])
        trailer = b"/Encrypt %d 0 R %s" % (len(objects), lock[1])
    parts = [b"%PDF-1.7\n"]
    places = []
    length = len(parts[0])
    for number, body in enumerate(objects, 1):
        places.append(length)
        parts.append(b"%d 0 obj\n%s\nendobj\n" % (number, body))
        length += len(parts[-1])
    parts.append(b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1))
    parts += [b"%010d 00000 n \n" % place for place in places]
    parts.append(b"trailer\n<< /Size %d /Root 1 0 R " % (len(objects) + 1))
    parts.append(b"%s >>\nstartxref\n%d\n%%%%EOF\n" % (trailer, length))
    return b"".join(parts)


def words(
    size: float = 12,
    x: float = 72,
    y: float = 700,
    grey: float = 0,
    mode: int = 0,
    scale: float = 1,
    text: str = FILLER,
) -> bytes:
    return (
        f"BT {grey} g {mode} Tr /F1 {size} Tf {scale} 0 0 {scale} {x} {y} Tm"
        f" ({text}) Tj ET\n"
    ).encode()


def bar(
    grey: float, x: float = 60, y: float = 690, w: float = 300, h: float = 30
) -> bytes:
    return f"{grey} g {x} {y} {w} {h} re f\n".encode()


def page(*content: bytes, turned: int = 0) -> bytes:
    return pdf((Sheet(words(y=760) + b"".join(content), turned=turned),))


def filled_form() -> bytes:
    field = (
        b"<< /Type /Annot /Subtype /Widget /FT /Tx /T (name) /V (%s) /F 4"
        b" /DA (/F1 12 Tf 0 g) /Rect [%d %d %d %d] /P 4 0 R >>"
    ) % (FILLER.encode(), *FIELD)
    return pdf(
        (Sheet(notes=b"/Annots [6 0 R] "),),
        b"/AcroForm << /Fields [6 0 R] /NeedAppearances true"
        b" /DA (/F1 12 Tf 0 g) /DR << /Font << /F1 3 0 R >> >> >>",
        more=(field,),
    )


FIELD = (72, 600, 300, 620)
PICTURES: dict[str, tuple[Build, Word | None]] = {
    "one byte past the size": (lambda: padded_png(MOST_BYTES + 1), Word.TOO_LARGE),
    "the whole size": (lambda: padded_png(MOST_BYTES), None),
    "nothing at all": (lambda: b"", Word.UNKNOWN),
    "another kind of picture": (lambda: b"GIF89a" + bytes(40), Word.UNKNOWN),
    "a text": (lambda: FILLER.encode(), Word.UNKNOWN),
    "a PDF": (pdf, Word.A_PDF),
    "a PNG of 30,000 by 30,000": (
        lambda: png(Grid(30_000, 30_000)),
        Word.TOO_MANY_PIXELS,
    ),
    "a PNG of 8,001 by 8,000": (lambda: png(Grid(8001, 8000)), Word.TOO_MANY_PIXELS),
    "a PNG of 8,000 by 8,000": (lambda: png(Grid(8000, 8000)), None),
    "a PNG of 8,000 by 8,000 with 16 bits and four channels": (
        lambda: png(Grid(8000, 8000, 16, 6)),
        None,
    ),
    "a JPEG of 8,001 by 8,000": (lambda: jpeg(8001, 8000), Word.TOO_MANY_PIXELS),
    "a JPEG as a phone of 50 megapixels gives it": (lambda: jpeg(8160, 6144), None),
    "a PNG with a second header": (
        lambda: png(None, Grid(9000, 9000).header()),
        Word.TWO_SIZES,
    ),
    "a JPEG with a second frame": (
        lambda: jpeg(after_frame=frame(9000, 9000)),
        Word.TWO_SIZES,
    ),
    "a JPEG with a thumbnail that has a frame of its own": (
        lambda: jpeg(before=exif(1, jpeg(9000, 16)[:400])),
        None,
    ),
    "a JPEG turned by its orientation": (lambda: jpeg(before=exif(6)), None),
    "a JPEG with another behind its end": (
        lambda: jpeg(after_end=jpeg(9000, 9000)[:400]),
        None,
    ),
    "a PNG with a packed text past the bound": (
        lambda: png(None, packed_text(MOST_PACKED + 1)),
        Word.TOO_MUCH_PACKED,
    ),
    "a PNG with a packed profile of two gigabytes": (
        lambda: png(None, packed_profile(2048 * MEBIBYTE)),
        Word.TOO_MUCH_PACKED,
    ),
    "a PNG with packed texts that add up": (
        lambda: png(None, *(packed_text(MOST_PACKED // 4) for _ in range(5))),
        Word.TOO_MUCH_PACKED,
    ),
    "a PNG with a packed text at the bound": (
        lambda: png(None, packed_text(MOST_PACKED)),
        None,
    ),
    "a PNG with packed texts that break off": (
        lambda: png(None, *([text_that_breaks_off()] * 300)),
        Word.TOO_MUCH_PACKED,
    ),
    "a PNG with a long packed text and a byte behind its end": (
        lambda: png(None, packed_text(70_000, b"x")),
        None,
    ),
    "a PNG with a long profile and a byte behind its end": (
        lambda: png(None, packed_profile(140_000, b"x")),
        None,
    ),
    "a PNG with too much packed and bytes behind its end": (
        lambda: png(None, packed_text(MOST_PACKED + 1, bytes(70_000))),
        Word.TOO_MUCH_PACKED,
    ),
    "a PNG with as many short damaged texts as the bound holds": (
        lambda: png(None, *([damaged(b"zTXt")] * DAMAGED_TEXTS_HELD)),
        None,
    ),
    "a PNG with one short damaged text more": (
        lambda: png(None, *([damaged(b"zTXt")] * (DAMAGED_TEXTS_HELD + 1))),
        Word.TOO_MUCH_PACKED,
    ),
    "a PNG with a damaged packed text": (lambda: png(None, damaged(b"zTXt")), None),
    "a PNG with a damaged profile": (lambda: png(None, damaged(b"iCCP")), None),
    "a PNG with a text that only says it is packed": (
        lambda: png(None, international(1, FILLER.encode())),
        None,
    ),
    "a PNG with a packed text under another mark": (
        lambda: png(None, international(2, zeros(MOST_PACKED + 1))),
        Word.TOO_MUCH_PACKED,
    ),
    "a JPEG with a profile larger than a PNG may have": (
        lambda: jpeg(before=profile(MOST_PACKED + 1)),
        None,
    ),
    "a turned progressive JPEG of 8,000 by 8,000 in four colours": (
        lambda: progressive_in_four_colours(8000, 8000, 6),
        None,
    ),
    "a JPEG that is nothing but filling": (
        lambda: b"\xff\xd8" + b"\xff" * 60_000 + b"\0",
        Word.BROKEN,
    ),
    "a PNG without width": (lambda: png(Grid(0, 30)), Word.BROKEN),
    "a PNG cut off in its header": (lambda: png()[:20], Word.BROKEN),
    "a JPEG cut off before its frame": (lambda: jpeg()[:40], Word.BROKEN),
    "a PNG without its pixels": (
        lambda: SIGNATURE + Grid().header() + chunk(b"IEND", b""),
        Word.BROKEN,
    ),
    "a PNG cut off in its picture": (
        lambda: png(Grid(3000, 3000))[:700],
        Word.BROKEN,
    ),
    "a JPEG cut off in its picture": (lambda: jpeg(2000, 2000)[:8000], Word.BROKEN),
    "a small PNG": (png, None),
    "a small JPEG": (jpeg, None),
}

SCRIPT = b"/OpenAction << /S /JavaScript /JS (while \\(true\\) {}) >>"
DOCUMENTS: dict[str, tuple[Build, Word | None]] = {
    "eleven pages": (lambda: pdf((Sheet(),) * 11), Word.TOO_MANY_PAGES),
    "twenty thousand pages": (lambda: pdf((Sheet(),) * 20_000), Word.TOO_MANY_PAGES),
    "ten pages": (lambda: pdf((Sheet(),) * 10), None),
    "a page of 200,000 points": (
        lambda: pdf((Sheet(width=200_000, height=200_000),)),
        Word.TOO_MANY_PIXELS,
    ),
    "a page one point too wide": (
        lambda: pdf((Sheet(width=3841, height=3840),)),
        Word.TOO_MANY_PIXELS,
    ),
    "a page as large as it may be": (
        lambda: pdf((Sheet(width=3839, height=3840),)),
        None,
    ),
    "a page as wide as a PNG may be": (
        lambda: pdf((Sheet(width=479_999, height=1),)),
        None,
    ),
    "a page a point wider than a PNG may be": (
        lambda: pdf((Sheet(width=480_000, height=1),)),
        Word.TOO_MANY_PIXELS,
    ),
    "a page a point taller than a PNG may be": (
        lambda: pdf((Sheet(width=1, height=480_000),)),
        Word.TOO_MANY_PIXELS,
    ),
    "a large page behind a small one": (
        lambda: pdf((Sheet(), Sheet(width=9000, height=9000))),
        Word.TOO_MANY_PIXELS,
    ),
    "ten large pages": (
        lambda: pdf((Sheet(width=3000, height=3000),) * 10),
        Word.TOO_MANY_PIXELS,
    ),
    "locked for whoever opens it": (
        lambda: pdf(lock=locked(b"open", b"owner")),
        Word.ENCRYPTED,
    ),
    "locked by its owner alone": (
        lambda: pdf(lock=locked(b"", b"owner")),
        Word.ENCRYPTED,
    ),
    "a page of three gigabytes": (
        lambda: pdf((Sheet(packed=zeros(3072 * MEBIBYTE)),)),
        Word.DIED,
    ),
    "a script that runs for ever": (lambda: pdf(catalogue=SCRIPT), None),
    "a form that is filled in": (filled_form, None),
    "cut off": (lambda: pdf()[:60], Word.BROKEN),
}

HIDDEN: dict[str, tuple[Build, Told | None]] = {
    "plain print": (lambda: page(words()), None),
    "a page that is turned": (lambda: page(words(), turned=90), None),
    "white print on a dark bar": (lambda: page(bar(0.1), words(grey=1)), None),
    "a font of one point drawn twelve times as large": (
        lambda: page(words(size=1, scale=12)),
        None,
    ),
    "print of 5 points": (lambda: page(words(size=5)), None),
    "print of 4.9 points": (lambda: page(words(size=4.9)), Told.TINY),
    "print of a size below nought, turned back": (
        lambda: page(words(size=-12, scale=-1)),
        None,
    ),
    "print of 12 points drawn at a third": (
        lambda: page(words(size=12, scale=0.3)),
        Told.TINY,
    ),
    "white print on white": (lambda: page(words(grey=1)), Told.PALE),
    "print just dark enough": (lambda: page(words(grey=0.71)), None),
    "print just too pale": (lambda: page(words(grey=0.72)), Told.PALE),
    "pale print": (lambda: page(words(grey=0.85)), Told.PALE),
    "print behind a picture": (lambda: page(words(), bar(0.5)), Told.PALE),
    "print that stands on the edge of the page": (
        lambda: page(words(y=0, text=CAPITALS)),
        None,
    ),
    "print a point over the edge of the page": (
        lambda: page(words(y=-1, text=CAPITALS)),
        Told.OFF_THE_PAGE,
    ),
    "print beside the page": (lambda: page(words(x=700)), Told.OFF_THE_PAGE),
    "print beside a page that is turned": (
        lambda: page(words(y=900), turned=90),
        Told.OFF_THE_PAGE,
    ),
    "print that is not drawn": (lambda: page(words(mode=3)), Told.INVISIBLE),
}
