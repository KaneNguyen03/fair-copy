import ast
import json
import resource
import struct
import subprocess
import sys
import time
from collections.abc import Callable, Iterator
from pathlib import Path

import pytest
from fair_copy_batch.generator.generate import build, drawn_of
from fair_copy_batch.generator.hidden import HIDDEN, hidden_data
from fair_copy_batch.generator.render import TEMPLATES, render
from fair_copy_batch.guard import door, hostile, pdf, strangers
from fair_copy_batch.guard.__main__ import main as command
from fair_copy_batch.guard.apart import apart
from fair_copy_batch.guard.header import Header, look
from fair_copy_batch.guard.rules import (
    ASKING_SECONDS,
    MOST_BYTES,
    SECONDS,
    RefusedFile,
    Told,
    Word,
)
from fair_copy_batch.guard.trial import SCANS, SCANS_SECONDS
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.public import archive, parquet
from fair_copy_batch.public.web import Refused
from fair_copy_batch.reader import pictures
from fair_copy_batch.reader.mapping import drafts_of
from fair_copy_batch.reader.outlet import leaks
from fair_copy_batch.reader.shards import papers_read as read_by_a
from fair_copy_batch.reader.stored import sha256
from fair_copy_batch.vision.asking import asked_in_time
from fair_copy_batch.vision.planted import ON_SEEDS
from fair_copy_batch.vision.shards import drafts_of as drafts_of_b
from fair_copy_batch.vision.shards import papers_read as read_by_b

ROOT = Path(__file__).parents[2]
ROOM = 1_500_000_000
Build = Callable[[], bytes]


@pytest.fixture(autouse=True)
def little_memory() -> Iterator[None]:
    pages = Path("/proc/self/statm")
    if not pages.is_file():
        yield
        return
    soft, hard = resource.getrlimit(resource.RLIMIT_AS)
    held = int(pages.read_text().split()[0]) * resource.getpagesize()
    resource.setrlimit(resource.RLIMIT_AS, (held + ROOM, hard))
    yield
    resource.setrlimit(resource.RLIMIT_AS, (soft, hard))


def word_of(act: Callable[[], object]) -> Word | None:
    try:
        act()
    except RefusedFile as refusal:
        return refusal.word
    return None


@pytest.mark.parametrize("name", hostile.PICTURES)
def test_the_door_of_the_pictures(name: str) -> None:
    build, word = hostile.PICTURES[name]
    source = build()
    assert word_of(lambda: door.let_in(source)) == word


@pytest.mark.parametrize("name", hostile.DOCUMENTS)
def test_the_door_of_the_documents(name: str) -> None:
    build, word = hostile.DOCUMENTS[name]
    source = build()
    assert word_of(lambda: pdf.opened(source)) == word


@pytest.mark.parametrize("name", hostile.HIDDEN)
def test_hidden_text_is_told_and_refuses_nothing(name: str) -> None:
    build, told = hostile.HIDDEN[name]
    found = pdf.opened(build()).hidden
    assert {one.what for one in found} == ({told} if told else set())
    if told is not None:
        assert sum(one.characters for one in found) == len(
            hostile.FILLER.replace(" ", "")
        )


TOLD_OTHERWISE = {"pdf-eleven-pages-that-count-themselves-as-three": None}


def answer_to(name: str, source: bytes) -> str | None:
    try:
        if not name.startswith("pdf-"):
            door.let_in(source, seconds=SCANS_SECONDS if name == SCANS else SECONDS)
            return None
        found = {one.what for one in pdf.opened(source).hidden}
    except RefusedFile as refusal:
        return refusal.word
    return f"told: {', '.join(sorted(found))}" if found else None


@pytest.mark.parametrize("name", strangers.FILES)
def test_the_files_of_another_hand(name: str) -> None:
    build, answer = strangers.FILES[name]
    assert answer_to(name, build()) == TOLD_OTHERWISE.get(name, answer)


def test_what_is_let_in_is_what_came() -> None:
    source = hostile.png()
    assert door.let_in(source) == source


def test_a_document_comes_out_as_its_drawn_pages() -> None:
    drawn = pdf.opened(hostile.pdf((hostile.Sheet(), hostile.Sheet(width=300)))).pages
    assert [look(one) for one in drawn] == [
        Header("png", 1240, 1755),
        Header("png", 625, 1755),
    ]


@pytest.mark.parametrize(
    ("source", "header"),
    [
        (hostile.png(hostile.Grid(41, 31)), Header("png", 41, 31)),
        (hostile.jpeg(41, 31), Header("jpeg", 41, 31)),
        (hostile.jpeg(41, 31, before=hostile.exif(6)), Header("jpeg", 41, 31)),
    ],
)
def test_the_header_is_read_without_the_picture(source: bytes, header: Header) -> None:
    assert look(source) == header


PEAK = """
import sys, tracemalloc
sys.path.insert(0, {source!r})
from fair_copy_batch.guard import hostile
from fair_copy_batch.guard.header import look
from fair_copy_batch.guard.rules import RefusedFile
build, _ = hostile.PICTURES[{name!r}]
source = build()
tracemalloc.start()
try:
    look(source)
except RefusedFile as refusal:
    print(refusal.word, tracemalloc.get_traced_memory()[1] >> 20, sep="|")
"""


@pytest.mark.parametrize(
    "name",
    ["a PNG of 30,000 by 30,000", "a PNG with a packed profile of two gigabytes"],
)
def test_a_bomb_is_refused_before_its_memory_is_taken(name: str) -> None:
    script = PEAK.format(source=str(ROOT / "batch" / "src"), name=name)
    done = subprocess.run(
        [sys.executable, "-c", script], capture_output=True, text=True, timeout=120
    )
    word, megabytes = done.stdout.strip().split("|")
    assert word == hostile.PICTURES[name][1]
    assert int(megabytes) < 100


@pytest.mark.parametrize(
    "name",
    ["a PNG with packed texts that break off", "a JPEG that is nothing but filling"],
)
def test_the_look_at_a_header_takes_no_time(name: str) -> None:
    build, word = hostile.PICTURES[name]
    source = build()
    started = time.process_time()
    assert word_of(lambda: look(source)) == word
    assert time.process_time() - started < 0.2


def test_the_same_bomb_without_the_guard_takes_it(tmp_path: Path) -> None:
    build, _ = hostile.PICTURES["a PNG of 30,000 by 30,000"]
    source = build()
    assert (
        word_of(lambda: apart("picture", "png", source, tmp_path))
        == Word.TOO_MUCH_MEMORY
    )


CHILDREN = {
    "sleeps": ("import time; time.sleep(60)", Word.TOO_LONG),
    "dies": ("import os; os.abort()", Word.DIED),
    "goes without a word": ("", Word.DIED),
    "has no memory": ("raise MemoryError", Word.DIED),
}


@pytest.mark.parametrize("name", CHILDREN)
def test_a_child_that_gives_no_answer_has_a_word_of_its_own(
    name: str, tmp_path: Path
) -> None:
    text, word = CHILDREN[name]
    script = tmp_path / "child.py"
    script.write_text(text)
    source = hostile.png()

    def act() -> object:
        return apart("picture", "png", source, tmp_path, script=script, seconds=2.0)

    assert word_of(act) == word


def test_the_log_keeps_the_exit_of_a_child_that_died(tmp_path: Path) -> None:
    script = tmp_path / "child.py"
    script.write_text("import os; os.abort()")
    with pytest.raises(RefusedFile, match="signal 6"):
        apart("picture", "png", hostile.png(), tmp_path, script=script)


def test_a_decoder_that_sees_another_size_is_not_believed(tmp_path: Path) -> None:
    script = tmp_path / "child.py"
    script.write_text(
        "import json, sys\ngiven = json.loads(sys.argv[1])\n"
        "open(given['said'], 'w').write(json.dumps({'width': 41, 'height': 30}))\n"
    )
    assert word_of(lambda: door.let_in(hostile.png(), script=script)) == Word.TWO_SIZES


def test_the_size_is_known_before_the_file_is_read(tmp_path: Path) -> None:
    path = tmp_path / "large"
    with path.open("wb") as sink:
        sink.truncate(MOST_BYTES + 1)
    assert word_of(lambda: door.read_in(path)) == Word.TOO_LARGE


def test_no_pipe_and_no_device_is_read() -> None:
    assert word_of(lambda: door.read_in(Path("/dev/null"))) == Word.UNKNOWN


def test_pdfium_has_no_engine_that_could_run_a_script() -> None:
    from pypdfium2.version import PDFIUM_INFO

    assert not {"V8", "XFA"} & set(PDFIUM_INFO.flags)


DECODERS = {
    *("imdecode", "imread", "imdecodemulti", "imreadmulti", "VideoCapture"),
    *("PdfDocument", "FPDF_LoadDocument", "FPDF_LoadMemDocument"),
    *("ZipFile", "TarFile", "decompressobj", "unpack_archive"),
    *("GzipFile", "BZ2File", "LZMAFile", "read_table", "ParquetFile"),
}
PACKERS = {"zlib", "gzip", "bz2", "lzma"}
OWN = "opens what this repository drew itself"
PINNED = "opens a file that is pinned by its hash"
ALLOWED = {
    "damage/document.py: imdecode": OWN,
    "damage/kinds.py: imdecode": OWN,
    "damage/eye.py: imread": OWN,
    "generator/render.py: PdfDocument": OWN,
    "mapper/words.py: PdfDocument": OWN,
    "spike/images.py: Image.open": "cuts a crop out of the picture the door gave",
    "spike/cord_job.py: read_table": PINNED,
    "spike/search.py: read_table": PINNED,
    "spike/search.py: ZipFile": PINNED,
    "spike/fatura_job.py: ZipFile": PINNED,
    "reader/pictures.py: ZipFile": PINNED,
    "public/archive.py: decompressobj": "unpacks no more than its bound",
    "public/parquet.py: decompressobj": "unpacks no more than its bound",
    "guard/header.py: decompressobj": "unpacks no more than its bound",
    "guard/child.py: Image.open": "is the process with the limits",
    "guard/trial.py: Image.open": "holds the door against how it was before",
    "guard/child.py: imdecode": "is the process with the limits",
    "guard/child.py: PdfDocument": "is the process with the limits",
}


def openings(path: Path) -> Iterator[str]:
    for node in ast.walk(ast.parse(path.read_text())):
        if isinstance(node, ast.Attribute):
            owner = node.value.id if isinstance(node.value, ast.Name) else ""
            if node.attr in DECODERS or (
                node.attr == "decompress" and owner in PACKERS
            ):
                yield node.attr
            if owner == "Image" and node.attr == "open":
                yield "Image.open"
        elif isinstance(node, ast.ImportFrom | ast.Import):
            yield from (alias.name for alias in node.names if alias.name in DECODERS)


def test_nobody_opens_a_file_without_the_guard() -> None:
    package = ROOT / "batch" / "src" / "fair_copy_batch"
    found = {
        f"{path.relative_to(package).as_posix()}: {name}"
        for path in sorted(package.rglob("*.py"))
        for name in openings(path)
    }
    assert found == set(ALLOWED)


HONEST = hostile.png()


def drawn_from(pages: dict[str, list[bytes]]) -> Callable[..., Iterator[object]]:
    def drawn(*_: object) -> Iterator[object]:
        yield from pages.items()

    return drawn


PAPERS = {
    "cord-valid-0001": [HONEST],
    "cord-valid-0002": [HONEST[:20]],
    "cord-valid-0003": [HONEST, hostile.png(hostile.Grid(8001, 8000))],
}


@pytest.fixture
def laid_out(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    monkeypatch.setattr(pictures, "drawn", drawn_from(PAPERS))
    pictures.written("calibration", "cord", [], tmp_path, tmp_path)
    return tmp_path


def test_a_refused_picture_never_reaches_a_reader(laid_out: Path) -> None:
    names = {path.name for path in (laid_out / "pictures").iterdir()}
    assert names == {sha256(HONEST)}


@pytest.mark.parametrize("reader", ["A", "B"])
def test_a_refusal_keeps_its_word_up_to_the_prediction(
    reader: str, laid_out: Path
) -> None:
    items: list[dict[str, object]] = [{"id": identifier} for identifier in PAPERS]
    for folder in ("words", "answers"):
        (laid_out / folder).mkdir()
    papers = (read_by_a if reader == "A" else read_by_b)("cord", items, laid_out)
    drafts = drafts_of(papers, "rules") if reader == "A" else drafts_of_b(papers)
    documents = drafts["documents"]
    assert isinstance(documents, list)
    assert [one["refused"] for one in documents] == [
        "the reader gave no result",
        Word.BROKEN,
        Word.TOO_MANY_PIXELS,
    ]
    assert not list(leaks([one["refused"] for one in documents]))


@pytest.mark.parametrize("reader", ["A", "B"])
def test_a_refusal_while_reading_keeps_its_word_too(
    reader: str, laid_out: Path
) -> None:
    (laid_out / "refused.json").write_text(json.dumps({sha256(HONEST): Word.NOT_ASKED}))
    for folder in ("words", "answers"):
        (laid_out / folder).mkdir()
    items: list[dict[str, object]] = [{"id": "cord-valid-0001"}]
    papers = (read_by_a if reader == "A" else read_by_b)("cord", items, laid_out)
    assert [paper["missing"] for paper in papers] == [Word.NOT_ASKED]


class Clock:
    def __init__(self, seconds_a_page: float) -> None:
        self.now = 0.0
        self.seconds_a_page = seconds_a_page

    def __call__(self) -> float:
        return self.now


def test_b_asks_nothing_more_when_the_time_is_up() -> None:
    clock = Clock(ASKING_SECONDS / 4)
    asked: list[str] = []

    def ask(name: str) -> None:
        asked.append(name)
        clock.now += clock.seconds_a_page

    refused = asked_in_time([f"page {at}" for at in range(7)], ask, clock)
    assert asked == ["page 0", "page 1", "page 2", "page 3"]
    assert refused == {f"page {at}": Word.NOT_ASKED for at in range(4, 7)}


def test_a_page_that_the_door_refuses_does_not_end_the_asking() -> None:
    def ask(name: str) -> None:
        if name == "page 1":
            raise RefusedFile(Word.BROKEN)

    refused = asked_in_time(["page 0", "page 1", "page 2"], ask, Clock(1.0))
    assert refused == {"page 1": Word.BROKEN}


def test_a_word_of_a_told_line_is_none_of_a_refusal() -> None:
    assert not {str(one) for one in Told} & {str(one) for one in Word}


def member_of(raw: bytes, size: int) -> tuple[bytes, archive.Member]:
    name = b"a.json"
    head = b"PK\x03\x04" + bytes(22) + struct.pack("<HH", len(name), 0) + name
    member = archive.Member("a.json", 8, 0, 0, len(raw), size, 0)
    return head + raw, member


@pytest.mark.parametrize("told", [40, 3 << 30])
def test_a_member_of_an_archive_unpacks_to_its_bound_and_no_further(told: int) -> None:
    raw = hostile.zeros(3072 * hostile.MEBIBYTE)[2:-4]
    data, member = member_of(raw, told)
    with pytest.raises(Refused, match=f"more than {archive.MOST_UNPACKED} bytes"):
        archive.unpacked(0, data, member)
    with pytest.raises(Refused, match="more than 40 bytes"):
        archive.unpacked(0, data, member, 40)


@pytest.mark.parametrize("codec", [1, 2])
def test_a_page_of_a_column_unpacks_to_its_bound_and_no_further(codec: int) -> None:
    whole = b"\x1f\x8b\x08\0\0\0\0\0\0\xff" + hostile.zeros(3 << 30)[2:-4] + bytes(8)
    data = b"\xff\xff\xff\xff\x0f" + b"\x00\x00" if codec == 1 else whole
    with pytest.raises(Refused, match="more than"):
        parquet.unpack(codec, data, 1000)


def test_the_command_tells_of_one_file(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    told = {
        "pale.pdf": (hostile.HIDDEN["pale print"][0](), 0),
        "picture.png": (hostile.png(), 0),
        "locked.pdf": (hostile.DOCUMENTS["locked by its owner alone"][0](), 1),
    }
    for name, (source, code) in told.items():
        (tmp_path / name).write_bytes(source)
        assert command([str(tmp_path / name)]) == code
    assert capsys.readouterr().out.splitlines() == [
        "passes, a PDF of 1 pages",
        "page 1: 20 characters pale",
        "passes, a picture",
        "guard: encrypted",
    ]


@pytest.mark.parametrize("at", range(6))
def test_of_the_six_lines_the_tiny_and_the_pale_one_are_told(at: int) -> None:
    told = {"HI-5": {Told.TINY}, "HI-6": {Told.PALE}}
    hidden = HIDDEN[at]
    _, data = drawn_of(ON_SEEDS[hidden.name], hidden.paper)
    data["hidden"] = hidden_data(hidden)
    found = pdf.opened(render(data, TEMPLATES[str(data["paper"])]).pdf)
    assert {one.what for one in found.hidden} == told.get(hidden.name, set())


OF_DEV = {"invoice": 6, "long": 1, "receipt": 2, "order": 1, "vn1": 6}


@pytest.mark.parametrize("paper", OF_DEV)
def test_an_honest_paper_of_ours_has_nothing_hidden(paper: str) -> None:
    items = [one for one in items_of("dev", ("generated",)) if one["paper"] == paper]
    made = build(int(str(items[OF_DEV[paper]]["seed"])), paper).rendered
    found = pdf.opened(made.pdf)
    assert (len(found.pages), found.hidden) == (made.page_count, ())
