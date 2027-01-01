import ast
import gzip
import json
import resource
import struct
import subprocess
import sys
import time
import zlib
from collections import Counter
from collections.abc import Callable, Iterator
from pathlib import Path

import cv2
import numpy as np
import pytest
from fair_copy_batch.generator.generate import build, drawn_of
from fair_copy_batch.generator.hidden import HIDDEN, hidden_data
from fair_copy_batch.generator.render import TEMPLATES, render
from fair_copy_batch.guard import child, door, header, hostile, pdf, rules, strangers
from fair_copy_batch.guard.__main__ import main as command
from fair_copy_batch.guard.apart import CHILD, apart
from fair_copy_batch.guard.header import Header, look
from fair_copy_batch.guard.refusals import lines_of
from fair_copy_batch.guard.rules import (
    ASKING_SECONDS,
    MOST_BYTES,
    MOST_PACKED,
    SECONDS,
    RefusedFile,
    Told,
    Word,
)
from fair_copy_batch.guard.trial import SCANS, SCANS_SECONDS
from fair_copy_batch.guard.trial import main as trial
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.public import archive, parquet
from fair_copy_batch.public.web import Refused
from fair_copy_batch.reader import pictures
from fair_copy_batch.reader.mapping import drafts_of
from fair_copy_batch.reader.outlet import leaks
from fair_copy_batch.reader.shards import papers_read as read_by_a
from fair_copy_batch.reader.stored import sha256
from fair_copy_batch.spike import images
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


class Counted:
    def __init__(self) -> None:
        self.inner = zlib.decompressobj()
        self.after_the_end = 0

    @property
    def eof(self) -> bool:
        return self.inner.eof

    @property
    def unconsumed_tail(self) -> bytes:
        return self.inner.unconsumed_tail

    def decompress(self, packed: bytes, most: int) -> bytes:
        self.after_the_end += self.inner.eof
        return self.inner.decompress(packed, most)


SIZES = [
    header.STEP * steps + more
    for steps in (0, 1, 2, 16)
    for more in (-1, 0, 1)
    if steps or more >= 0
]


@pytest.mark.parametrize("behind", [b"", b"x", bytes(70_000)])
@pytest.mark.parametrize("packing", [0, 9])
@pytest.mark.parametrize("size", SIZES)
def test_a_packed_text_counts_for_what_comes_out_of_it(
    size: int, packing: int, behind: bytes, monkeypatch: pytest.MonkeyPatch
) -> None:
    unpacker = Counted()
    packed = zlib.compress((b"thank you " * (size // 10 + 1))[:size], packing) + behind
    monkeypatch.setattr(zlib, "decompressobj", lambda: unpacker)
    if size > MOST_PACKED:
        with pytest.raises(RefusedFile, match="too large"):
            header.unpacked_size(packed, MOST_PACKED)
    else:
        assert header.unpacked_size(packed, MOST_PACKED) == size
    assert unpacker.after_the_end == 0


class Endless:
    eof = False

    def __init__(self, gives: bytes) -> None:
        self.gives = gives
        self.rounds = 0
        self.unconsumed_tail = b"the same again"

    def decompress(self, packed: bytes, most: int) -> bytes:
        self.rounds += 1
        assert self.rounds < 100, "the look goes on and on"
        return self.gives


@pytest.mark.parametrize("gives", [b"", b"x", bytes(header.STEP)])
def test_the_look_ends_whatever_the_unpacker_hands_back(
    gives: bytes, monkeypatch: pytest.MonkeyPatch
) -> None:
    unpacker = Endless(gives)
    monkeypatch.setattr(zlib, "decompressobj", lambda: unpacker)
    word = word_of(lambda: header.unpacked_size(b"packed", MOST_PACKED))
    assert word == (Word.TOO_MUCH_PACKED if len(gives) == header.STEP else None)
    assert unpacker.rounds <= MOST_PACKED // header.STEP + 2


def test_the_same_bomb_without_the_guard_takes_it(tmp_path: Path) -> None:
    build, _ = hostile.PICTURES["a PNG of 30,000 by 30,000"]
    source = build()
    assert (
        word_of(lambda: apart("picture", "png", source, tmp_path))
        == Word.TOO_MUCH_MEMORY
    )


CHILDREN = {
    "sleeps": ("import time; time.sleep(60)", 2.0, Word.TOO_LONG),
    "dies": ("import os; os.abort()", SECONDS, Word.DIED),
    "goes without a word": ("", SECONDS, Word.DIED),
    "is ended by a library": ("import os; os._exit(1)", SECONDS, Word.DIED),
    "falls over an error of Python": ("raise MemoryError", SECONDS, Word.DIED),
}


@pytest.mark.parametrize("name", CHILDREN)
def test_a_child_that_gives_no_answer_has_a_word_of_its_own(
    name: str, tmp_path: Path
) -> None:
    text, seconds, word = CHILDREN[name]
    script = tmp_path / "child.py"
    script.write_text(text)
    source = hostile.png()

    def act() -> object:
        return apart("picture", "png", source, tmp_path, script=script, seconds=seconds)

    assert word_of(act) == word


@pytest.mark.parametrize(
    ("text", "ending"),
    [("import os; os.abort()", "signal 6"), ("import os; os._exit(1)", "exit 1")],
)
def test_the_exit_of_a_child_that_died_is_told_and_nothing_else(
    text: str, ending: str, tmp_path: Path
) -> None:
    script = tmp_path / "child.py"
    script.write_text(text)
    with pytest.raises(rules.RefusedFile) as died:
        apart("picture", "png", hostile.png(), tmp_path, script=script)
    assert died.value.told() == {"refused": Word.DIED, "ending": ending}
    broken = rules.RefusedFile(Word.BROKEN, "OSError")
    assert broken.told() == {"refused": Word.BROKEN}


def without_its_module(_: Path) -> object:
    return door.normalised(hostile.png(), 1600)


def with_a_limit_the_system_does_not_take(folder: Path) -> object:
    return apart("picture", "png", hostile.png(), folder, memory=1 << 70)


def after(folder: Path, before: str) -> object:
    script = folder / "child.py"
    script.write_text(
        f"import json, runpy, sys\n{before}\n"
        f"runpy.run_path({str(CHILD)!r}, run_name='__main__')\n"
    )
    return apart("document", "pdf", hostile.pdf(), folder, script=script)


WITHOUT_PDFIUM = """
class Gone:
    def find_spec(self, name, path=None, target=None):
        if name == "pypdfium2":
            raise OSError("libpdfium.so: cannot open shared object file")
sys.meta_path.insert(0, Gone())
"""
WITHOUT_ROOM_ON_THE_DISK = """
import resource
resource.setrlimit(resource.RLIMIT_FSIZE, (1000, 1000))
"""
WITHOUT_ROOM_FOR_THE_ANSWER = """
given = json.loads(sys.argv[1])
given["said"] = "/dev/full"
sys.argv[1] = json.dumps(given)
"""


def without_the_library_of_pdfium(folder: Path) -> object:
    return after(folder, WITHOUT_PDFIUM)


def without_room_on_the_disk(folder: Path) -> object:
    return after(folder, WITHOUT_ROOM_ON_THE_DISK)


def without_room_for_its_answer(folder: Path) -> object:
    return after(folder, WITHOUT_ROOM_FOR_THE_ANSWER)


@pytest.mark.parametrize(
    ("act", "name"),
    [
        (without_its_module, "ModuleNotFoundError: No module named 'PIL'"),
        (without_room_on_the_disk, "a drawn page could not be written"),
        (with_a_limit_the_system_does_not_take, "OverflowError"),
        (without_the_library_of_pdfium, "OSError: libpdfium.so"),
        (without_room_for_its_answer, "could not write its answer"),
    ],
)
def test_a_fault_of_our_own_is_no_word_about_the_file(
    act: Callable[[Path], object], name: str, tmp_path: Path
) -> None:
    with pytest.raises(rules.OwnFaultError, match=name):
        act(tmp_path)


def test_a_page_that_finds_no_memory_while_it_is_written_is_no_fault_of_ours(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(cv2, "imwrite", lambda *_: False)
    page = np.zeros((30, 40, 3), dtype=np.uint8)
    with pytest.raises(MemoryError):
        child.keep(page, tmp_path / "page-0.png")
    with pytest.raises(child.OwnFault, match="could not be written"):
        child.keep(page, Path("/dev/full"))


@pytest.mark.parametrize("error", [ImportError, OSError, ValueError])
def test_whatever_goes_wrong_over_what_the_file_holds_is_the_files(
    error: type[Exception],
) -> None:
    with pytest.raises(child.Refusal) as refusal, child.what_the_file_holds():
        raise error
    assert refusal.value.told == {"word": Word.BROKEN, "detail": error.__name__}


def test_a_run_without_a_reader_names_a_picture_that_the_door_refuses(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    (tmp_path / "one").write_bytes(hostile.PICTURES["a PNG of 30,000 by 30,000"][0]())
    assert trial(["--pictures", str(tmp_path), "--split", "dev"]) == 1
    said = capsys.readouterr().out.splitlines()
    assert said[0] == "0 pictures of dev come out as they came out before"
    assert said[-1] == f"one: {Word.TOO_MANY_PIXELS} (30000 by 30000)"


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


OPENERS = {
    *("imdecode", "imread", "imdecodemulti", "imreadmulti", "VideoCapture"),
    *("PdfDocument", "FPDF_LoadDocument", "FPDF_LoadMemDocument"),
    *("ZipFile", "TarFile", "decompressobj", "unpack_archive"),
    *("GzipFile", "BZ2File", "LZMAFile", "BZ2Decompressor", "LZMADecompressor"),
    *("read_table", "read_pandas", "ParquetFile"),
}
OPENING = {"open", "decompress"}
MODULES = {
    *("PIL", "cv2", "pypdfium2", "pyarrow"),
    *("tarfile", "zipfile", "zlib", "gzip", "bz2", "lzma"),
}
OWN = "opens what this repository drew itself"
PINNED = "opens a file that is pinned by its hash"
BOUND = "unpacks no more than its bound"
LIMITS = "is the process with the limits"
BEFORE = "holds the door against how it was before"
OPENED = {
    "damage/document.py: imdecode": (1, OWN),
    "damage/kinds.py: imdecode": (1, OWN),
    "damage/eye.py: imread": (1, OWN),
    "desk/pictures.py: imdecode": (1, "opens our own page, or one the door let in"),
    "generator/render.py: PdfDocument": (1, OWN),
    "mapper/words.py: PdfDocument": (1, OWN),
    "spike/images.py: open": (1, "cuts a crop out of the picture the door gave"),
    "spike/cord_job.py: read_table": (1, PINNED),
    "spike/search.py: read_table": (1, PINNED),
    "spike/search.py: ZipFile": (1, "opens the logs of our own runs, not pinned"),
    "spike/fatura_job.py: ZipFile": (1, PINNED),
    "reader/pictures.py: ZipFile": (1, PINNED),
    "public/archive.py: decompressobj": (1, BOUND),
    "public/parquet.py: decompressobj": (1, BOUND),
    "guard/header.py: decompressobj": (1, BOUND),
    "guard/child.py: open": (1, LIMITS),
    "guard/child.py: imdecode": (1, LIMITS),
    "guard/child.py: PdfDocument": (1, LIMITS),
    "guard/trial.py: open": (1, BEFORE),
    "guard/trial.py: imdecode": (1, BEFORE),
}
IMPORTED = {
    "cv2": {
        *("damage/command.py", "damage/document.py", "damage/eye.py"),
        *("damage/geometry.py", "damage/hashes.py", "damage/kinds.py"),
        *("damage/readable.py", "desk/pictures.py", "golden/readable.py"),
        *("guard/child.py", "guard/trial.py", "reader/pictures.py"),
    },
    "PIL": {"guard/child.py", "guard/trial.py", "spike/images.py"},
    "pypdfium2": {"generator/render.py", "guard/child.py", "mapper/words.py"},
    "pyarrow": {"spike/cord_job.py", "spike/search.py"},
    "zipfile": {"reader/pictures.py", "spike/fatura_job.py", "spike/search.py"},
    "zlib": {
        *("guard/header.py", "guard/hostile.py", "guard/strangers.py"),
        *("public/archive.py", "public/fetch.py", "public/parquet.py"),
    },
}


def imported(path: Path) -> Iterator[tuple[str, str]]:
    for node in ast.walk(ast.parse(path.read_text())):
        if isinstance(node, ast.Import):
            yield from ((alias.name.split(".")[0], alias.name) for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module:
            module = node.module.split(".")[0]
            yield from ((module, alias.name) for alias in node.names)


def opened(path: Path) -> Iterator[str]:
    yield from (
        name
        for module, name in imported(path)
        if name in OPENERS or (module in MODULES and name in OPENING)
    )
    for node in ast.walk(ast.parse(path.read_text())):
        if isinstance(node, ast.Attribute):
            owner = ast.unparse(node.value).split(".")[-1]
            if node.attr in OPENERS or (
                node.attr in OPENING and owner in {"Image", *MODULES}
            ):
                yield node.attr


def sources() -> dict[str, Path]:
    package = ROOT / "batch" / "src" / "fair_copy_batch"
    return {
        path.relative_to(package).as_posix(): path
        for path in sorted(package.rglob("*.py"))
    }


def test_nobody_opens_a_file_without_the_guard() -> None:
    found = Counter(
        f"{name}: {opener}"
        for name, path in sources().items()
        for opener in opened(path)
    )
    assert found == {place: count for place, (count, _) in OPENED.items()}


def test_nobody_else_imports_what_could_open_a_file() -> None:
    found: dict[str, set[str]] = {}
    for name, path in sources().items():
        for module, _ in imported(path):
            if module in MODULES:
                found.setdefault(module, set()).add(name)
    assert found == IMPORTED


@pytest.mark.parametrize(
    "name",
    ["a PNG of 30,000 by 30,000", "a JPEG with a second frame", "a PDF"],
)
def test_the_way_in_that_both_readers_take_refuses_by_its_word(name: str) -> None:
    build, word = hostile.PICTURES[name]
    source = build()
    assert word_of(lambda: images.normalised_png(source)) == word


def test_a_page_of_our_own_is_no_file_from_outside() -> None:
    page = hostile.png(hostile.Grid(41, 31), hostile.packed_profile(MOST_PACKED + 1))
    assert images.size_of(page) == (41, 31)


def test_the_readers_own_door_holds_the_picture_against_its_header(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(door, "apart", lambda *_, **__: {"width": 41, "height": 30})
    assert word_of(lambda: door.normalised(hostile.png(), 1600)) == Word.TWO_SIZES


def test_what_was_filled_into_a_form_is_drawn() -> None:
    page = cv2.imdecode(
        np.frombuffer(pdf.opened(hostile.filled_form()).pages[0], np.uint8), 0
    )
    assert page is not None
    left, bottom, right, top = (round(edge * 150 / 72) for edge in hostile.FIELD)
    field = page[page.shape[0] - top : page.shape[0] - bottom, left:right]
    assert int((field < 128).sum()) > 1000


def test_red_weighs_more_than_blue_in_the_contrast() -> None:
    blue_green_red = np.array([[[255, 0, 0], [0, 0, 255]]], dtype=np.uint8)
    assert child.luminance(blue_green_red).round(4).tolist() == [[0.0722, 0.2126]]


HONEST = hostile.png()


def drawn_from(pages: dict[str, list[bytes]]) -> Callable[..., Iterator[object]]:
    def drawn(*_: object) -> Iterator[object]:
        yield from pages.items()

    return drawn


PAPERS = {
    "cord-valid-0001": [HONEST],
    "cord-valid-0002": [HONEST[:20]],
    "cord-valid-0003": [HONEST, hostile.png(hostile.Grid(8001, 8000))],
    "cord-valid-0004": [HONEST[:20], hostile.png(hostile.Grid(8001, 8000))],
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
        Word.BROKEN,
    ]
    assert not list(leaks([one["refused"] for one in documents]))


def test_the_public_line_counts_what_was_refused_and_names_how_a_decoder_died(
    laid_out: Path,
) -> None:
    assert lines_of(laid_out) == [f"2 {Word.BROKEN}", f"1 {Word.TOO_MANY_PIXELS}"]
    died = RefusedFile(Word.DIED, "signal 9").told()
    late = RefusedFile(Word.NOT_ASKED).told()
    pages = {"one": died, "two": died, "three": late}
    (laid_out / "refused.json").write_text(json.dumps(pages))
    assert lines_of(laid_out) == [
        f"2 {Word.BROKEN}",
        f"2 {Word.DIED}, signal 9",
        f"1 {Word.TOO_MANY_PIXELS}",
        f"1 {Word.NOT_ASKED}",
    ]


def test_a_run_that_refused_nothing_says_so(tmp_path: Path) -> None:
    (tmp_path / "index.json").write_text(json.dumps([{"id": "one", "pages": []}]))
    assert lines_of(tmp_path) == ["nothing was refused"]


@pytest.mark.parametrize("word", [Word.NOT_ASKED, Word.DIED])
@pytest.mark.parametrize("reader", ["A", "B"])
def test_a_refusal_while_reading_keeps_its_word_too(
    reader: str, word: Word, laid_out: Path
) -> None:
    told = RefusedFile(word, "signal 6").told()
    (laid_out / "refused.json").write_text(json.dumps({sha256(HONEST): told}))
    for folder in ("words", "answers"):
        (laid_out / folder).mkdir()
    items: list[dict[str, object]] = [{"id": "cord-valid-0001"}]
    papers = (read_by_a if reader == "A" else read_by_b)("cord", items, laid_out)
    assert [paper["missing"] for paper in papers] == [word]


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
    words = {page: refusal.word for page, refusal in refused.items()}
    assert words == {f"page {at}": Word.NOT_ASKED for at in range(4, 7)}


def test_a_page_that_the_door_refuses_does_not_end_the_asking() -> None:
    def ask(name: str) -> None:
        if name == "page 1":
            raise RefusedFile(Word.BROKEN)

    refused = asked_in_time(["page 0", "page 1", "page 2"], ask, Clock(1.0))
    assert {page: one.word for page, one in refused.items()} == {"page 1": Word.BROKEN}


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


def test_a_page_of_a_column_with_a_size_below_nought_is_refused() -> None:
    page = b"\x15\x04\x25\x11\x4c\x15\x00\x00\x00"
    with pytest.raises(Refused, match="below nought"):
        parquet.strings(parquet.Chunk(0, len(page), 0, 0), page)


@pytest.mark.parametrize("cut", [8, 20])
def test_a_page_of_a_column_that_breaks_off_is_refused(cut: int) -> None:
    whole = gzip.compress(bytes(range(256)) * 8)
    assert parquet.unpack(2, whole) == bytes(range(256)) * 8
    with pytest.raises(Refused, match="breaks off"):
        parquet.unpack(2, whole[:-cut])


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


def test_the_command_tells_a_fault_of_its_own_apart_from_a_refusal(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    def failing(_: bytes) -> bytes:
        raise rules.OwnFaultError("ValueError: current limit exceeds maximum limit")

    monkeypatch.setattr("fair_copy_batch.guard.__main__.let_in", failing)
    (tmp_path / "picture.png").write_bytes(hostile.png())
    assert command([str(tmp_path / "picture.png")]) == 3
    assert capsys.readouterr().out.startswith("the guard itself failed: ValueError")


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
