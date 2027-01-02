import json
import subprocess
from pathlib import Path

import pytest
from cord_lines import LIST, Kept, build, findings, lines_found, loaded, main

LINE = "Nasi Goreng Contoh Istimewa"


def word(text: str, row: int) -> dict[str, object]:
    return {"text": text, "is_key": 0, "row_id": row, "quad": {}}


def invented(folder: Path) -> Kept:
    rows = [
        {
            "valid_line": [
                {
                    "category": "menu.nm",
                    "words": [word(part, 1) for part in LINE.split()],
                },
                {"category": "menu.price", "words": [word("25.000", 1)]},
                {
                    "category": "sub_total.subtotal_price",
                    "words": [word("SUBTOTAL", 2), word("7.319", 2)],
                },
            ]
        }
    ]
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "train-0.json").write_text(json.dumps(rows))
    return loaded(json.dumps(build(folder)))


def repository(root: Path, files: dict[str, str], message: str) -> None:
    subprocess.run(["git", "init", "-q", str(root)], check=True)
    for name, text in files.items():
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        (root / name).write_text(text)
    subprocess.run(["git", "-C", str(root), "add", "."], check=True)
    subprocess.run(
        [
            "git",
            "-C",
            str(root),
            "-c",
            "user.name=t",
            "-c",
            "user.email=t@example.com",
            "commit",
            "-q",
            "-m",
            message,
        ],
        check=True,
    )


@pytest.mark.parametrize(
    "name", ["docs/notes.md", "batch/tests/test_receipts.py", "README.md"]
)
def test_a_cord_line_planted_in_a_tracked_file_is_refused(
    tmp_path: Path, name: str
) -> None:
    kept = invented(tmp_path / "cord")
    root = tmp_path / "repository"
    repository(
        root,
        {name: f"intro\nthe receipt said {LINE.upper()}, then paid\n"},
        "add notes",
    )
    assert findings(root, kept) == [f"{name}: 1 line(s) of a CORD receipt"]


def test_what_is_refused_is_a_text_line_and_not_every_number_of_a_receipt(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    invented(tmp_path / "cord")
    root = tmp_path / "repository"
    kept = json.dumps(build(tmp_path / "cord"))
    amounts = '{"subtotal": 7319, "amount": 25000}'
    repository(root, {LIST.as_posix(): kept, "keys.json": amounts}, "add the keys")
    monkeypatch.chdir(root)
    assert main([]) == 0
    assert capsys.readouterr().out == ""
    (root / "notes.md").write_text(LINE)
    assert main([]) == 1
    assert capsys.readouterr().out == (
        "refused, notes.md: 1 line(s) of a CORD receipt:"
        " no text line of a CORD label may be committed\n"
    )


def test_a_cord_line_planted_in_the_commit_message_is_refused(tmp_path: Path) -> None:
    kept = invented(tmp_path / "cord")
    root = tmp_path / "repository"
    repository(root, {"docs/notes.md": "nothing here\n"}, f"fix: {LINE.lower()}")
    assert findings(root, kept) == [
        "the last commit message: 1 line(s) of a CORD receipt"
    ]


def test_a_cord_line_in_a_log_is_found_before_it_is_posted(tmp_path: Path) -> None:
    kept = invented(tmp_path / "cord")
    assert lines_found(f"run 3: read '{LINE}' as total", kept) == 1
    assert lines_found("run 3: 988 documents, 12 refused", kept) == 0


def test_short_and_common_phrases_do_not_trip_the_gate(tmp_path: Path) -> None:
    kept = invented(tmp_path / "cord")
    assert lines_found("subtotal 7.319\nnasi goreng\ncốc giấy", kept) == 0
    salt, fewest, most, _, hashes = kept
    assert (fewest, most) == (4, 6)
    assert len(hashes) == 2
    assert len(salt) == 32
