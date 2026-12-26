from pathlib import Path

from fair_copy_batch.spike.report import RESULTS, sections

repository = Path(__file__).resolve().parents[2]


def rows_of(markdown: str) -> list[list[str]]:
    return [
        [cell.strip() for cell in line.strip().strip("|").split("|")]
        for line in markdown.splitlines()
        if line.startswith("|") and not set(line.strip()) <= set("|-: ")
    ]


def stands_in(rows: list[list[str]], document: list[list[str]]) -> bool:
    return any(
        document[start : start + len(rows)] == rows
        for start in range(len(document) - len(rows) + 1)
    )


def test_every_figure_in_spike_1_comes_from_the_committed_results() -> None:
    document = rows_of((repository / "docs/qa/spike-1.md").read_text())
    generated = sections(repository / RESULTS)
    missing = [
        name
        for name, text in generated.items()
        if not stands_in(rows_of(text), document)
    ]
    assert missing == []
