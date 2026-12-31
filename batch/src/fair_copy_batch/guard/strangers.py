import resource
import struct
import time
import zlib
from collections.abc import Callable

FILLER = b"thank you for your order "
PACKED_TEXT_LIMIT = 1_048_576

CATALOG = b"<< /Type /Catalog /Pages 2 0 R >>"
HELVETICA = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
FONT_RESOURCES = b"/Resources << /Font << /F1 3 0 R >> >>"
VISIBLE_LINE = b"BT /F1 12 Tf 72 700 Td (thank you for your order) Tj ET"


def png_chunk(kind: bytes, body: bytes) -> bytes:
    checksum = zlib.crc32(kind + body)
    return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", checksum)


def png_file(
    width: int,
    height: int,
    bits: int,
    colour_type: int,
    packed_rows: bytes,
    before_picture: bytes = b"",
    after_picture: bytes = b"",
) -> bytes:
    header = struct.pack(">IIBBBBB", width, height, bits, colour_type, 0, 0, 0)
    return b"".join(
        (
            b"\x89PNG\r\n\x1a\n",
            png_chunk(b"IHDR", header),
            before_picture,
            png_chunk(b"IDAT", packed_rows),
            after_picture,
            png_chunk(b"IEND", b""),
        )
    )


def grey_rows(width: int, height: int) -> bytes:
    return zlib.compress((b"\x00" + b"\xc0" * width) * height)


def repeated_rows(rows: bytes, repeats: int) -> bytes:
    packer = zlib.compressobj(9, zlib.DEFLATED, -15)
    independent_block = packer.compress(rows) + packer.flush(zlib.Z_FULL_FLUSH)
    checksum = 1
    for _ in range(repeats):
        checksum = zlib.adler32(rows, checksum)
    empty_last_block = b"\x03\x00"
    return b"".join(
        (
            b"\x78\xda",
            independent_block * repeats,
            empty_last_block,
            struct.pack(">I", checksum),
        )
    )


def honest_deep_phone_photo() -> bytes:
    width, height, rows_at_once = 8160, 6144, 64
    row = b"\x00" + b"\xff" * (width * 8)
    packed = repeated_rows(row * rows_at_once, height // rows_at_once)
    return png_file(width, height, 16, 6, packed)


def packed_beside_the_picture_one_byte_past() -> bytes:
    third = PACKED_TEXT_LIMIT // 3 + 1
    rest = PACKED_TEXT_LIMIT + 1 - 2 * third
    filler = FILLER * (third // len(FILLER) + 1)
    profile = png_chunk(b"iCCP", b"profile\x00\x00" + zlib.compress(bytes(third)))
    text = png_chunk(b"zTXt", b"Comment\x00\x00" + zlib.compress(filler[:third]))
    late_text = png_chunk(
        b"iTXt", b"Description\x00\x01\x00\x00\x00" + zlib.compress(filler[:rest])
    )
    return png_file(64, 64, 8, 0, grey_rows(64, 64), profile + text, late_text)


def rows_that_end_halfway() -> bytes:
    return png_file(1000, 1000, 8, 0, grey_rows(1000, 500))


def jpeg_segment(marker: int, body: bytes) -> bytes:
    return struct.pack(">BBH", 0xFF, marker, len(body) + 2) + body


def jpeg_tables(ac_symbol: int) -> bytes:
    one_code_of_one_bit = b"\x01" + bytes(15)
    return b"".join(
        (
            jpeg_segment(0xDB, b"\x00" + b"\x01" * 64),
            jpeg_segment(0xC4, b"\x00" + one_code_of_one_bit + b"\x00"),
            jpeg_segment(0xC4, b"\x10" + one_code_of_one_bit + bytes((ac_symbol,))),
        )
    )


def jpeg_grey_header(marker: int, width: int, height: int) -> bytes:
    return jpeg_segment(
        marker, struct.pack(">BHHB", 8, height, width, 1) + b"\x01\x11\x00"
    )


def jpeg_scan(first: int, last: int, precision: int, coded: bytes) -> bytes:
    return jpeg_segment(0xDA, bytes((1, 1, 0x00, first, last, precision))) + coded


def jpeg_grey_frame(width: int, height: int) -> bytes:
    blocks = (width // 8) * (height // 8)
    two_zero_bits_a_block = bytes(blocks * 2 // 8)
    return jpeg_grey_header(0xC0, width, height) + jpeg_scan(
        0, 63, 0x00, two_zero_bits_a_block
    )


def jpeg_file(*parts: bytes) -> bytes:
    return b"\xff\xd8" + b"".join(parts) + b"\xff\xd9"


def exif_turned_with_thumbnail(thumbnail: bytes) -> bytes:
    short, long = 3, 4
    second_directory_at = 8 + 2 + 12 + 4
    thumbnail_at = second_directory_at + 2 + 3 * 12 + 4
    first_directory = struct.pack(
        "<HHHIHHI", 1, 0x0112, short, 1, 6, 0, second_directory_at
    )
    second_directory = struct.pack(
        "<HHHIHHHHIIHHIII",
        3,
        0x0103,
        short,
        1,
        6,
        0,
        0x0201,
        long,
        1,
        thumbnail_at,
        0x0202,
        long,
        1,
        len(thumbnail),
        0,
    )
    tiff_header = b"II*\x00" + struct.pack("<I", 8)
    return jpeg_segment(
        0xE1,
        b"Exif\x00\x00" + tiff_header + first_directory + second_directory + thumbnail,
    )


def honest_photo_held_sideways() -> bytes:
    tables = jpeg_tables(ac_symbol=0x00)
    thumbnail = jpeg_file(tables, jpeg_grey_frame(160, 120))
    return jpeg_file(
        exif_turned_with_thumbnail(thumbnail), tables, jpeg_grey_frame(4032, 3024)
    )


def second_header_behind_the_first_scan() -> bytes:
    return jpeg_file(
        jpeg_tables(ac_symbol=0x00),
        jpeg_grey_frame(64, 64),
        jpeg_grey_frame(4000, 3000),
    )


def thirty_thousand_scans() -> bytes:
    width, height, scans = 8000, 6144, 30_000
    blocks = (width // 8) * (height // 8)
    runs = 32
    blocks_beyond_shortest_run = blocks // runs - (1 << 14)
    run_bits = "0" + format(blocks_beyond_shortest_run, "014b")
    empty_blocks = int(run_bits * runs, 2).to_bytes(len(run_bits) * runs // 8, "big")
    return jpeg_file(
        jpeg_tables(ac_symbol=0xE0),
        jpeg_grey_header(0xC2, width, height),
        jpeg_scan(0, 0, 0x00, bytes(blocks // 8)),
        jpeg_scan(1, 63, 0x01, empty_blocks),
        jpeg_scan(1, 63, 0x10, empty_blocks) * scans,
    )


def pdf_file(objects: list[bytes]) -> bytes:
    written = bytearray(b"%PDF-1.7\n")
    places: list[int] = []
    for number, content in enumerate(objects, start=1):
        places.append(len(written))
        written += b"%d 0 obj\n%b\nendobj\n" % (number, content)
    table_at = len(written)
    written += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1)
    for place in places:
        written += b"%010d 00000 n \n" % place
    written += b"trailer\n<< /Size %d /Root 1 0 R >>\n" % (len(objects) + 1)
    written += b"startxref\n%d\n%%%%EOF\n" % table_at
    return bytes(written)


def pdf_stream(drawing: bytes) -> bytes:
    return b"<< /Length %d >>\nstream\n%b\nendstream" % (len(drawing), drawing)


def pdf_page(parent: int, drawing: int, boxes: bytes) -> bytes:
    return b"<< /Type /Page /Parent %d 0 R /Contents %d 0 R %b %b >>" % (
        parent,
        drawing,
        FONT_RESOURCES,
        boxes,
    )


def pdf_of_one_page(boxes: bytes, drawing: bytes) -> bytes:
    return pdf_file(
        [
            CATALOG,
            b"<< /Type /Pages /Kids [4 0 R] /Count 1 >>",
            HELVETICA,
            pdf_page(2, 5, boxes),
            pdf_stream(drawing),
        ]
    )


def honest_landscape_page_far_from_zero() -> bytes:
    return pdf_of_one_page(
        b"/MediaBox [1000 1000 1595 1842] /Rotate 90",
        b"BT /F1 1 Tf 0 12 -12 0 1200 1100 Tm (thank you for your order) Tj ET",
    )


def line_outside_the_crop() -> bytes:
    hidden_line = b"BT /F1 12 Tf 72 200 Td (thank you for your order) Tj ET"
    return pdf_of_one_page(
        b"/MediaBox [0 0 595 842] /CropBox [0 421 595 842]",
        VISIBLE_LINE + b"\n" + hidden_line,
    )


def eleven_pages_counted_as_three() -> bytes:
    pages, first_page = 11, 5
    kids = b" ".join(b"%d 0 R" % (first_page + index) for index in range(pages))
    return pdf_file(
        [
            CATALOG,
            b"<< /Type /Pages /Kids [%b] /Count 3 >>" % kids,
            HELVETICA,
            pdf_stream(VISIBLE_LINE),
            *[pdf_page(2, 4, b"/MediaBox [0 0 595 842]")] * pages,
        ]
    )


def huge_last_page_that_inherits_its_size() -> bytes:
    return pdf_file(
        [
            CATALOG,
            b"<< /Type /Pages /Kids [5 0 R 6 0 R] /Count 2 /MediaBox [0 0 595 842] >>",
            HELVETICA,
            pdf_stream(VISIBLE_LINE),
            pdf_page(2, 4, b""),
            b"<< /Type /Pages /Parent 2 0 R /Kids [7 0 R] /Count 1"
            b" /MediaBox [0 0 3900 3900] >>",
            pdf_page(6, 4, b""),
        ]
    )


FILES: dict[str, tuple[Callable[[], bytes], str | None]] = {
    "png-honest-50-megapixels-of-sixteen-bits-and-four-channels": (
        honest_deep_phone_photo,
        None,
    ),
    "png-profile-and-two-texts-each-inside-together-one-byte-past": (
        packed_beside_the_picture_one_byte_past,
        "guard: a text or profile too large",
    ),
    "png-rows-end-halfway-behind-a-whole-header": (
        rows_that_end_halfway,
        "broken: cannot be decoded",
    ),
    "jpeg-honest-photo-held-sideways-with-its-thumbnail": (
        honest_photo_held_sideways,
        None,
    ),
    "jpeg-second-header-behind-the-first-scan": (
        second_header_behind_the_first_scan,
        "guard: more than one size",
    ),
    "jpeg-thirty-thousand-scans-over-one-picture": (
        thirty_thousand_scans,
        "guard: took too long",
    ),
    "pdf-honest-landscape-page-far-from-zero-with-print-of-size-one-scaled-up": (
        honest_landscape_page_far_from_zero,
        None,
    ),
    "pdf-line-inside-the-media-box-and-outside-the-crop-box": (
        line_outside_the_crop,
        "told: off the page",
    ),
    "pdf-eleven-pages-that-count-themselves-as-three": (
        eleven_pages_counted_as_three,
        "guard: too many pages",
    ),
    "pdf-huge-last-page-that-inherits-its-size": (
        huge_last_page_that_inherits_its_size,
        "guard: too many pixels",
    ),
}


def show_lengths_and_first_bytes() -> None:
    for name, (build, answer) in FILES.items():
        started = time.perf_counter()
        built = build()
        seconds = time.perf_counter() - started
        print(f"{seconds:5.2f} s {len(built):>9} {built[:8]!r} {name}: {answer}")
    peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    print(f"{len(FILES)} files, peak memory {peak} KiB")


if __name__ == "__main__":
    show_lengths_and_first_bytes()
