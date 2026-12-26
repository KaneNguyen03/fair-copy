import re
import sys
from pathlib import Path

TOKENS = Path("site/src/styles/tokens.css")
DOCUMENT_TOKENS = Path("docs/design/mockups/document-tokens.css")

text_pairs = (
    ("ink", "paper", "body text, headings"),
    ("ink", "paper-raised", "text in cards"),
    ("ink", "paper-sunken", "text in the page viewer and states"),
    ("ink-muted", "paper", "secondary text, labels"),
    ("ink-muted", "paper-raised", "readings, notes in cards"),
    ("ink-muted", "paper-sunken", "notes in the viewer"),
    ("stamp", "paper", "stamps, flag counts, page tabs"),
    ("stamp", "paper-raised", "stamps and Hold buttons in cards"),
    ("tick", "paper", "Measured tag, tick words"),
    ("tick", "paper-raised", "Measured tag in cards"),
    ("on-ink", "ink", "primary buttons, pressed filters"),
    ("on-sheet-flag", "doc-paper", "box numbers on a document"),
    ("on-sheet-focus", "doc-paper", "corrected box number, text on a document"),
    ("on-sheet-label", "on-sheet-focus", "current box number"),
    ("on-sheet-focus", "doc-paper-thermal", "Auto-accepted mark on a receipt"),
)
mark_pairs = (
    ("line", "paper", "button, chip and key borders"),
    ("line", "paper-raised", "borders inside cards"),
    ("line", "paper-sunken", "zoom buttons in the viewer"),
    ("focus", "paper", "focus outline"),
    ("focus", "paper-raised", "focus outline in cards, current card"),
    ("stamp", "paper-raised", "stamp borders, flagged card edge"),
    ("tick", "paper-raised", "tick marks"),
    ("on-sheet-flag", "doc-paper", "box around a field in doubt"),
    ("on-sheet-tick", "doc-paper", "box around a field read without doubt"),
    ("on-sheet-focus", "doc-paper", "box around the current or corrected field"),
)
custom_property = re.compile(r"--([\w-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;")


def colours(block: str) -> dict[str, str]:
    return dict(custom_property.findall(block))


def schemes(root: Path) -> dict[str, dict[str, str]]:
    tokens = (root / TOKENS).read_text(encoding="utf-8")
    document = (root / DOCUMENT_TOKENS).read_text(encoding="utf-8")
    paper = {
        name: value
        for name, value in colours(document).items()
        if name.startswith("doc-paper")
    }
    light = colours(tokens.split("@media (prefers-color-scheme: dark)")[0]) | paper
    dark_block = tokens.split(':root[data-scheme="dark"]')[1].split("}")[0]
    dark = light | colours(dark_block)
    return {"light": light, "dark": dark}


def luminance(value: str) -> float:
    channels = [int(value[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [
        c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels
    ]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def ratio(a: str, b: str) -> float:
    high, low = sorted((luminance(a), luminance(b)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def measure(root: Path) -> tuple[list[str], list[str]]:
    found = schemes(root)
    rows = []
    failures = []
    tokens = (root / TOKENS).read_text(encoding="utf-8")
    preferred = colours(
        tokens.split("@media (prefers-color-scheme: dark)")[1].split("}")[0]
    )
    if preferred != colours(tokens.split(':root[data-scheme="dark"]')[1].split("}")[0]):
        failures.append(
            "dark: the prefers-color-scheme block and the data-scheme block differ"
        )
    sections = (
        ("Text", 4.5, text_pairs),
        ("Borders, marks and focus", 3.0, mark_pairs),
    )
    for title, needed, pairs in sections:
        rows.append(f"\n## {title}, {needed}:1\n")
        rows.append("| Foreground on background | Used for | Light | Dark |")
        rows.append("| --- | --- | --- | --- |")
        for foreground, background, use in pairs:
            cells = []
            for scheme, palette in found.items():
                value = ratio(palette[foreground], palette[background])
                cells.append(f"{value:.2f}:1")
                if value < needed:
                    failures.append(
                        f"{scheme}: {foreground} on {background} "
                        f"is {value:.2f}:1, below {needed}:1"
                    )
            rows.append(
                f"| {foreground} on {background} | {use} | {cells[0]} | {cells[1]} |"
            )
    return rows, failures


def main() -> int:
    rows, failures = measure(Path.cwd())
    print("\n".join(rows))
    for failure in failures:
        print(failure)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
