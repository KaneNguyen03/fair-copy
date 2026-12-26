import shutil
from pathlib import Path

import pytest
from contrast import DOCUMENT_TOKENS, TOKENS, measure

repository = Path(__file__).resolve().parents[1]


def test_every_pair_the_mockups_use_passes_in_both_schemes() -> None:
    rows, failures = measure(repository)
    assert failures == []
    assert (
        sum(
            row.startswith("| ") and "Foreground" not in row and "---" not in row
            for row in rows
        )
        == 25
    )


planted = {
    "muted text too pale": (
        "--ink-muted: #545e78;",
        "--ink-muted: #9aa0ad;",
        "light: ink-muted on paper",
    ),
    "a dark scheme that drifts": (
        "  --stamp: #ff8f84;\n  --tick",
        "  --stamp: #ff8f85;\n  --tick",
        "block differ",
    ),
}


@pytest.mark.parametrize("fault", sorted(planted))
def test_a_planted_fault_is_reported(tmp_path: Path, fault: str) -> None:
    old, new, expected = planted[fault]
    for path in (TOKENS, DOCUMENT_TOKENS):
        (tmp_path / path).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(repository / path, tmp_path / path)
    tokens = (tmp_path / TOKENS).read_text(encoding="utf-8")
    assert old in tokens
    index = tokens.rindex(old) if "drifts" in fault else tokens.index(old)
    (tmp_path / TOKENS).write_text(
        tokens[:index] + new + tokens[index + len(old) :], encoding="utf-8"
    )
    _, failures = measure(tmp_path)
    assert any(expected in failure for failure in failures), failures
