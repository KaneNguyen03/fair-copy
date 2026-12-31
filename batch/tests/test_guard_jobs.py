import json
from pathlib import Path
from types import SimpleNamespace

import pytest
from fair_copy_batch.guard import hostile
from fair_copy_batch.guard.rules import ASKING_SECONDS, RefusedFile, Word
from fair_copy_batch.reader import ocr
from fair_copy_batch.reader.stored import sha256
from fair_copy_batch.spike import paddle
from fair_copy_batch.vision import ask

SIZES = (31, 32, 33, 34)
PAGES = [hostile.png(hostile.Grid(width, 30)) for width in SIZES]
BROKEN = hostile.png(hostile.Grid(35, 30))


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
    assert isinstance(found, dict)
    return found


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

    monkeypatch.setattr(ask, "start_server", lambda *_: (Server(), 1.0))
    monkeypatch.setattr(ask, "asked", asked)
    monkeypatch.setattr(
        "fair_copy_batch.vision.ask.time", SimpleNamespace(monotonic=lambda: now[0])
    )
    given = ["--pictures", pictures, "--gguf", tmp_path, "--server", tmp_path]
    assert ask.main([str(one) for one in (*given, "--private", tmp_path)]) == 0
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

    monkeypatch.setattr(paddle, "load_ocr", lambda *_: (None, 1.0))
    monkeypatch.setattr(paddle, "predict", lambda *_: ({}, 1.0))
    monkeypatch.setattr(ocr, "normalised_png", normalised)
    monkeypatch.setattr(ocr, "version", lambda _: "0")
    out = tmp_path / "words"
    given = ["--pictures", pictures, "--models", tmp_path, "--recognition", "latin"]
    given += [
        "--work",
        tmp_path / "work",
        "--out",
        out,
        "--report",
        tmp_path / "a.json",
    ]
    assert ocr.main([str(one) for one in given]) == 0
    assert refused_in(tmp_path) == {sha256(BROKEN): Word.BROKEN}
    assert len(list(out.glob("*.json"))) == len(PAGES)
    assert capsys.readouterr().out.splitlines()[-1] == (
        "read 4 pictures, 0 already read, 1 refused"
    )
