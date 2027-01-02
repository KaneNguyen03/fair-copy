import hashlib
import json
from pathlib import Path

import pytest
from design_screenshots import (
    ALLOWED,
    SCREENSHOTS,
    Browser,
    allow,
    allowed_entries,
    shots,
)
from privacy_gate import findings

repository = Path(__file__).resolve().parents[1]
png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32


def test_every_screenshot_is_listed_as_generated_and_mit(tmp_path: Path) -> None:
    (tmp_path / SCREENSHOTS).mkdir(parents=True)
    (tmp_path / ALLOWED).parent.mkdir(parents=True)
    kept = {
        "path": "data/fatura/page.png",
        "sha256": "0" * 64,
        "source": "FATURA",
        "licence": "CC-BY-4.0",
    }
    stale = {
        "path": f"{SCREENSHOTS.as_posix()}/gone.png",
        "sha256": "1" * 64,
        "source": "generated",
        "licence": "MIT",
    }
    (tmp_path / ALLOWED).write_text(json.dumps([kept, stale]), encoding="utf-8")
    (tmp_path / SCREENSHOTS / "01-a.png").write_bytes(png)
    allow(tmp_path)
    entries = json.loads((tmp_path / ALLOWED).read_text(encoding="utf-8"))
    assert entries == [
        kept,
        {
            "path": f"{SCREENSHOTS.as_posix()}/01-a.png",
            "sha256": hashlib.sha256(png).hexdigest(),
            "source": "generated",
            "licence": "MIT",
        },
    ]
    assert findings([SCREENSHOTS / "01-a.png"], tmp_path) == []


def test_a_changed_screenshot_is_refused_until_listed_again(tmp_path: Path) -> None:
    (tmp_path / SCREENSHOTS).mkdir(parents=True)
    (tmp_path / ALLOWED).parent.mkdir(parents=True)
    (tmp_path / SCREENSHOTS / "01-a.png").write_bytes(png)
    allow(tmp_path)
    (tmp_path / SCREENSHOTS / "01-a.png").write_bytes(png + b"\x01")
    assert findings([SCREENSHOTS / "01-a.png"], tmp_path) != []


def test_the_committed_list_matches_the_committed_screenshots() -> None:
    names = [f"{name}.png" for name, *_ in shots]
    assert (
        sorted(path.name for path in (repository / SCREENSHOTS).glob("*.png")) == names
    )
    assert json.loads(
        (repository / ALLOWED).read_text(encoding="utf-8")
    ) == allowed_entries(repository)


class Answering(Browser):
    def __init__(self, answer: dict[str, object]) -> None:
        self.answer = answer

    def call(self, method: str, **params: object) -> dict[str, object]:
        return self.answer


def test_an_error_in_the_page_is_raised_and_not_taken_for_an_answer() -> None:
    told = "TypeError: Cannot read properties of null (reading 'click')"
    thrown: dict[str, object] = {"type": "object", "subtype": "error"}
    details = {"text": "Uncaught (in promise)", "exception": {"description": told}}
    with pytest.raises(RuntimeError, match="reading 'click'"):
        Answering({"result": thrown, "exceptionDetails": details}).evaluate("x")
    with pytest.raises(RuntimeError, match="Uncaught"):
        Answering(
            {"result": {}, "exceptionDetails": {"text": "Uncaught", "exception": {}}}
        ).evaluate("x")
    assert Answering({"result": {"type": "number", "value": 3}}).evaluate("x") == 3
    assert Answering({"result": {"type": "undefined"}}).evaluate("x") is None
