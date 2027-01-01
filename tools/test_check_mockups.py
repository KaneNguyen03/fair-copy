import shutil
from pathlib import Path

import pytest
from check_mockups import MOCKUPS, SITE_STYLES, check

repository = Path(__file__).resolve().parents[1]


def test_the_mockups_add_up_and_use_only_tokens() -> None:
    problems, summary = check(repository)
    assert problems == []
    assert summary.startswith("36 drawn documents")


planted = {
    "a line that is not quantity times price": (
        "review.html",
        "886.20</td>",
        "886.30</td>",
        "HP-24117 disagrees",
    ),
    "a flag the sums no longer need": (
        "review.html",
        'data-flags="subtotal"',
        'data-flags=""',
        "HP-24117 disagrees",
    ),
    "a queue total that differs from its paper": (
        "queue.html",
        "4,130.00 USD",
        "4,180.00 USD",
        "HP-24117: the queue",
    ),
    "a status count that differs from the rows": (
        "queue.html",
        '<span class="tally-count figure">3</span',
        '<span class="tally-count figure">4</span',
        "status count for hold",
    ),
    "a Vietnamese line read the English way": (
        "cases.html",
        "<span data-qty>2,9</span>",
        "<span data-qty>2.9</span>",
        "HD-2612-0047",
    ),
    "a raw colour": (
        "screens.css",
        "color: var(--ink);",
        "color: #1f2a44;",
        "raw colour",
    ),
    "a named colour": (
        "screens.css",
        "color: var(--ink);",
        "color: navy;",
        "raw colour",
    ),
    "a pixel font size": (
        "screens.css",
        "font-size: var(--text-md);",
        "font-size: 16px;",
        "font-size",
    ),
    "a raw gap": ("queue.css", "gap: var(--space-8);", "gap: 2rem;", "gap"),
    "a raw radius": (
        "screens.css",
        "border-radius: var(--radius-card);",
        "border-radius: 6px;",
        "border-radius",
    ),
    "an e-mail domain that could be real": (
        "review.html",
        "@harrow-pike.example",
        "@harrow-pike.com",
        "e-mail domain",
    ),
    "a phone number that could ring": (
        "review.html",
        "(503) 555-0142",
        "(503) 555-2142",
        "555-01xx",
    ),
    "a phone number wrapped across two lines": (
        "cases.html",
        "(562)\n                  555-0177",
        "(562)\n                  555-2177",
        "555-01xx",
    ),
    "a visitor sentence that does not add up": (
        "queue.html",
        "50 real Indonesian",
        "60 real Indonesian",
        "visitor sentence",
    ),
}


@pytest.mark.parametrize("fault", sorted(planted))
def test_a_planted_fault_is_reported(tmp_path: Path, fault: str) -> None:
    name, old, new, expected = planted[fault]
    shutil.copytree(repository / MOCKUPS, tmp_path / MOCKUPS)
    path = tmp_path / MOCKUPS / name
    text = path.read_text(encoding="utf-8")
    assert old in text
    path.write_text(text.replace(old, new, 1), encoding="utf-8")
    problems, _ = check(tmp_path)
    assert any(expected in problem for problem in problems), problems


@pytest.mark.parametrize(
    ("old", "new", "expected"),
    [
        ("width: var(--size-thumb);", "width: 48px;", "width '48px' is not a token"),
        ("color: var(--stamp);", "color: #b3261e;", "raw colour"),
        ("font-size: var(--text-xs);", "font-size: 12px;", "font-size"),
    ],
)
def test_a_raw_size_or_colour_of_the_site_is_reported(
    tmp_path: Path, old: str, new: str, expected: str
) -> None:
    for folder in (MOCKUPS, SITE_STYLES):
        shutil.copytree(repository / folder, tmp_path / folder)
    assert check(tmp_path)[0] == []
    path = tmp_path / SITE_STYLES / "queue.css"
    text = path.read_text(encoding="utf-8")
    assert old in text
    path.write_text(text.replace(old, new, 1), encoding="utf-8")
    problems, _ = check(tmp_path)
    assert any(
        problem.startswith("site/src/styles/queue.css") and expected in problem
        for problem in problems
    ), problems
