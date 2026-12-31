import json
from collections.abc import Callable
from pathlib import Path
from types import SimpleNamespace

import pytest
from fair_copy_batch.guard import hostile, rules
from fair_copy_batch.guard.rules import (
    ASKING_SECONDS,
    MOST_PACKED,
    RefusedFile,
    Word,
)
from fair_copy_batch.reader import ocr
from fair_copy_batch.reader.stored import sha256
from fair_copy_batch.spike import paddle
from fair_copy_batch.spike.images import normalised_png
from fair_copy_batch.vision import ask

SIZES = (31, 32, 33, 34)
PAGES = [hostile.png(hostile.Grid(width, 30)) for width in SIZES]
BROKEN = hostile.png(hostile.Grid(35, 30))
WITH_A_LARGE_PROFILE = hostile.png(
    hostile.Grid(36, 30), hostile.packed_profile(MOST_PACKED + 1)
)


class Server:
    def terminate(self) -> None:
        pass

    def wait(self, timeout: float) -> None:
        pass


@pytest.fixture
def pictures(tmp_path: Path) -> Path:
    folder = tmp_path / "pictures"
    folder.mkdir()
    for page in (*PAGES, BROKEN):
        (folder / sha256(page)).write_bytes(page)
    return folder


def refused_in(folder: Path) -> dict[str, str]:
    found = json.loads((folder / "refused.json").read_text())
    return {picture: one["refused"] for picture, one in found.items()}


def job_of_b(
    pictures: Path,
    folder: Path,
    asked: Callable[[Path, bytes], dict[str, object]],
    monkeypatch: pytest.MonkeyPatch,
) -> int:
    monkeypatch.setattr(ask, "start_server", lambda *_: (Server(), 1.0))
    monkeypatch.setattr(ask, "asked", asked)
    given = ["--pictures", pictures, "--gguf", folder, "--server", folder]
    return ask.main([str(one) for one in (*given, "--private", folder)])


def test_the_job_of_b_goes_on_after_a_refusal_and_ends_when_its_time_is_up(
    pictures: Path,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    now = [0.0]

    def asked(_: Path, source: bytes) -> dict[str, object]:
        now[0] += ASKING_SECONDS / 3
        if source == BROKEN:
            raise RefusedFile(Word.BROKEN)
        return {"picture": sha256(source)}

    monkeypatch.setattr(
        "fair_copy_batch.vision.ask.time", SimpleNamespace(monotonic=lambda: now[0])
    )
    assert job_of_b(pictures, tmp_path, asked, monkeypatch) == 0
    order = sorted(path.name for path in pictures.iterdir())
    refused = refused_in(tmp_path)
    late = [name for name in order if refused.get(name) == Word.NOT_ASKED]
    assert late == order[3:]
    answers = [
        json.loads(path.read_text())["picture"]
        for path in (tmp_path / "answers").iterdir()
    ]
    assert sorted([*answers, *refused]) == order
    read, broken = len(answers), 3 - len(answers)
    assert capsys.readouterr().out.splitlines()[-1] == (
        f"read {read} pictures, 0 already read, {broken} refused,"
        " 2 not asked since the time was up"
    )


def job_of_a(pictures: Path, folder: Path, monkeypatch: pytest.MonkeyPatch) -> int:
    monkeypatch.setattr(paddle, "load_ocr", lambda *_: (None, 1.0))
    monkeypatch.setattr(paddle, "predict", lambda *_: ({}, 1.0))
    monkeypatch.setattr(ocr, "version", lambda _: "0")
    given = ["--pictures", pictures, "--models", folder, "--recognition", "latin"]
    given += ["--work", folder / "work", "--out", folder / "words"]
    return ocr.main([str(one) for one in (*given, "--report", folder / "a.json")])


def test_the_job_of_a_goes_on_after_a_refusal(
    pictures: Path,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    def normalised(source: bytes, _: int) -> bytes:
        if source == BROKEN:
            raise RefusedFile(Word.BROKEN)
        return source

    name = sha256(WITH_A_LARGE_PROFILE)
    (pictures / name).write_bytes(WITH_A_LARGE_PROFILE)
    monkeypatch.setattr(ocr, "normalised_png", normalised)
    assert job_of_a(pictures, tmp_path, monkeypatch) == 0
    assert refused_in(tmp_path) == {sha256(BROKEN): Word.BROKEN}
    read = [json.loads(one.read_text()) for one in (tmp_path / "words").glob("*.json")]
    assert sorted(page["width"] for page in read) == [*SIZES, 36]
    assert capsys.readouterr().out.splitlines()[-1] == (
        "read 5 pictures, 0 already read, 1 refused"
    )


@pytest.mark.parametrize("reader", ["A", "B"])
def test_a_fault_of_our_own_ends_the_job_and_marks_no_picture(
    reader: str, pictures: Path, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    def asked(_: Path, source: bytes) -> dict[str, object]:
        return {"page": normalised_png(source)}

    with pytest.raises(rules.OwnFaultError, match="No module named 'PIL'"):
        if reader == "A":
            job_of_a(pictures, tmp_path, monkeypatch)
        else:
            job_of_b(pictures, tmp_path, asked, monkeypatch)
    assert not (tmp_path / "refused.json").exists()
