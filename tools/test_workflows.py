import re
from pathlib import Path

import pytest

WORKFLOWS = Path(".github/workflows")
USES = re.compile(r"^\s*(?:-\s+)?[\"']?uses[\"']?\s*:\s*(.+?)\s*$", re.MULTILINE)
PINNED = re.compile(r"[\w.-]+/[\w./-]+@[0-9a-f]{40}(?: +# .+)?")


def unpinned(workflow: str) -> list[str]:
    return [one for one in USES.findall(workflow) if not PINNED.fullmatch(one)]


def test_every_action_is_pinned_by_its_commit() -> None:
    workflows = sorted(WORKFLOWS.glob("*.y*ml"))
    used = {path.name: USES.findall(path.read_text("utf-8")) for path in workflows}
    assert all(used.values())
    assert {path.name: unpinned(path.read_text("utf-8")) for path in workflows} == {
        name: [] for name in used
    }


@pytest.mark.parametrize(
    "used",
    [
        "actions/checkout@v7",
        "actions/checkout@main",
        "actions/checkout@3d3c42e",
        "actions/checkout",
        "'actions/checkout@v7'",
        "docker://alpine:3",
    ],
)
def test_a_name_that_can_move_is_no_pin(used: str) -> None:
    assert unpinned(f"    steps:\n      - uses: {used}\n") == [used]
