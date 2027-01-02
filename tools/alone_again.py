import json
import re
import sys
import unicodedata
from collections import defaultdict
from collections.abc import Callable, Iterator
from fractions import Fraction
from pathlib import Path
from typing import Any, NamedTuple

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "our papers": "generated",
    "CORD, possibly seen in training": "cord",
    "FATURA": "fatura",
}
PARTS = 5
MOST_AT_FAULT = Fraction(2, 100)
CELLS = ("description", "quantity", "unitPrice", "discount", "taxRate", "amount")
NUMBERS = ("minor", "micro", "milli", "milliPercent")
DATED = re.compile(r"\d{4}-\d{2}-\d{2}")
CODES = {"series", "number", "poNumber"}
ADDRESSES = {"supplierAddress", "buyerAddress"}
TONES = "\u0300\u0301\u0303\u0309\u0323"
EARLY = re.compile(f"([oO])([{TONES}])([aAeE])|([uU])([{TONES}])([yY])")
SAME_SIGN = str.maketrans(
    {
        **dict.fromkeys("\u2018\u2019\u201a\u201b\u2032", "'"),
        **dict.fromkeys("\u201c\u201d\u201e\u201f\u2033", '"'),
        **dict.fromkeys("\u2010\u2011\u2012\u2013\u2014\u2015\u2212", "-"),
    }
)
SCORES: dict[str, dict[str, Callable[[list[float]], float]]] = {
    "a": {
        "lowest score of its lines": lambda own: own[0],
        "mean score of its lines": lambda own: own[1],
    },
    "b": {
        "lowest probability inside it": lambda own: own[0],
        "mean probability inside it": lambda own: own[1],
        "probability that it opens": lambda own: own[2],
        "the lower of the lowest and of its opening": lambda own: min(own[0], own[2]),
    },
}


class Value(NamedTuple):
    own: list[float]
    right: bool


class Paper(NamedTuple):
    source: str
    group: str
    printed: int
    values: list[Value]


def read(path: str) -> dict[str, Any]:
    found: dict[str, Any] = json.loads((ROOT / path).read_text(encoding="utf-8"))
    return found


def value_of(field: dict[str, Any] | None) -> object:
    return field.get("value") if field and field["status"] == "read" else None


def plain(name: str, value: object) -> object:
    if isinstance(value, dict):
        if "id" in value:
            return value["id"]
        if "scheme" in value:
            return value["scheme"], value["number"], value.get("bankCode")
        number = next(value[one] for one in NUMBERS if one in value)
        return number, value.get("currency")
    if not isinstance(value, str) or DATED.fullmatch(value) or name == "taxRate":
        return value
    text = unicodedata.normalize("NFD", value.translate(SAME_SIGN))
    text = EARLY.sub(
        lambda found: "".join(part or "" for part in found.group(1, 3, 2, 4, 6, 5)),
        text,
    )
    text = unicodedata.normalize("NFC", text)
    if name in CODES:
        return re.sub(r"[\s\-./\\_#:]", "", text.upper())
    return " ".join(re.split(r"[\s,]+", text)).strip() if name in ADDRESSES else text


def same(name: str, truth: object, given: object) -> bool:
    return bool(plain(name, truth) == plain(name, given))


def paired(worth: list[list[int]]) -> dict[int, int]:
    """Pairs lines so that most values agree, then so that they stand nearest."""
    taken: dict[int, int] = {}
    edges = [
        (line, other, (-right, abs(line - other)))
        for line, row in enumerate(worth)
        for other, right in enumerate(row)
        if right > 0
    ]
    while True:
        cost: dict[tuple[str, int], tuple[int, int]] = {
            ("line", line): (0, 0) for line in range(len(worth)) if line not in taken
        }
        came: dict[tuple[str, int], tuple[str, int]] = {}
        moved = True
        while moved:
            moved = False
            for line, other, (right, far) in edges:
                is_taken = taken.get(line) == other
                start, end = ("line", line), ("other", other)
                if is_taken:
                    start, end, right, far = end, start, -right, -far
                if start not in cost:
                    continue
                reached = cost[start][0] + right, cost[start][1] + far
                if end not in cost or reached < cost[end]:
                    cost[end], came[end], moved = reached, start, True
        free = [
            (cost[end], end)
            for end in cost
            if end[0] == "other" and end[1] not in taken.values()
        ]
        if not free or min(free)[0] >= (0, 0):
            return taken
        end = min(free)[1]
        while end in came:
            start = came[end]
            if end[0] == "other":
                taken[start[1]] = end[1]
            end = start


def verdicts(
    names: Iterator[tuple[str, str]] | list[tuple[str, str]],
    truth: dict[str, Any],
    given: dict[str, Any],
    unsure: set[str],
) -> Iterator[tuple[str, str]]:
    for name, doubt in names:
        there, found = truth.get(name), value_of(given.get(name))
        if not there or there["status"] in ("not-looked-for", "unreadable"):
            continue
        if doubt in unsure:
            continue
        if there["status"] == "absent":
            if found is not None:
                yield name, "made up"
        elif value_of(there) is not None:
            if found is None:
                yield name, "missing"
            else:
                right = same(name, value_of(there), found)
                yield name, "right" if right else "wrong"


def judged(
    truth: dict[str, Any],
    document: dict[str, Any] | None,
    unsure: set[str],
) -> Iterator[tuple[str, str]]:
    given = document or {"fields": {}, "lineItems": {}}
    fields = [(name, name) for name in truth["fields"]]
    yield from verdicts(fields, truth["fields"], given["fields"], unsure)
    if truth["lineItems"]["status"] == "not-looked-for":
        return
    lines = truth["lineItems"].get("rows", [])
    others = given["lineItems"].get("rows", [])
    worth = [
        [
            sum(
                value_of(line.get(cell)) is not None
                and value_of(other.get(cell)) is not None
                and same(cell, value_of(line[cell]), value_of(other[cell]))
                for cell in CELLS
            )
            for other in others
        ]
        for line in lines
    ]
    pairs = paired(worth)
    for at, line in enumerate(lines):
        pair = pairs.get(at)
        cells = [(cell, f"row-{at}-{cell}") for cell in CELLS]
        other = {} if pair is None else others[pair]
        for cell, verdict in verdicts(cells, line, other, unsure):
            yield f"lineItems.{pair}.{cell}", verdict
    for at, other in enumerate(others):
        if at not in pairs.values():
            for cell in CELLS:
                if value_of(other.get(cell)) is not None:
                    yield f"lineItems.{at}.{cell}", "made up"


def groups_of(entries: list[dict[str, Any]]) -> dict[str, str]:
    above: dict[str, str] = {}

    def top(name: str) -> str:
        while name in above:
            name = above[name]
        return name

    for one in entries:
        if one["source"] == "generated":
            seller, buyer = top("from " + one["supplier"]), top("to " + one["buyer"])
            if seller != buyer:
                above[seller] = buyer
    return {
        one["id"]: top("from " + one["supplier"])
        if one["source"] == "generated"
        else one["id"].rsplit("-", 1)[0]
        if one["source"] == "fatura"
        else one["id"]
        for one in entries
    }


def unsure_places() -> dict[str, set[str]]:
    return {
        one["id"]: {name for name, mark in one["values"].items() if mark[1]}
        for one in read("docs/golden/readability.json")["documents"]
    }


def papers_by(reader: str) -> list[Paper]:
    entries = [
        one
        for source in SOURCES.values()
        for one in read(f"evals/keys/{source}-calibration.json")["documents"]
    ]
    unsure = unsure_places()
    name = f"extractor-{reader}-calibration.json"
    given = {one["id"]: one for one in read(f"evals/predictions/{name}")["documents"]}
    own = {one["id"]: one for one in read(f"evals/features/{name}")["documents"]}
    groups = groups_of(entries)
    papers = []
    for one in entries:
        document = given.get(one["id"], {}).get("document")
        found = list(judged(one["truth"], document, unsure.get(one["id"], set())))
        scores = own.get(one["id"], {"fields": {}})["fields"]
        papers.append(
            Paper(
                one["source"],
                groups[one["id"]],
                sum(verdict != "made up" for _, verdict in found),
                [
                    Value(scores[path], verdict == "right")
                    for path, verdict in found
                    if verdict != "missing"
                ],
            )
        )
    return papers


def parts_of(papers: list[Paper]) -> dict[str, int]:
    part: dict[str, int] = {}
    for source in SOURCES.values():
        sizes: dict[str, int] = defaultdict(int)
        for paper in papers:
            if paper.source == source:
                sizes[paper.group] += 1
        held = [0] * PARTS
        for group in sorted(sizes, key=lambda one: (-sizes[one], one)):
            at = held.index(min(held))
            part[group] = at
            held[at] += sizes[group]
    return part


def threshold(
    papers: list[Paper], score: Callable[[list[float]], float]
) -> float | None:
    counts: dict[float, list[int]] = defaultdict(lambda: [0, 0])
    for paper in papers:
        for value in paper.values:
            counts[score(value.own)][value.right] += 1
    best: tuple[int, float] | None = None
    for least in counts:
        faults = sum(one[0] for at, one in counts.items() if at >= least)
        right = sum(one[1] for at, one in counts.items() if at >= least)
        is_kept = right > 0 and Fraction(faults, faults + right) <= MOST_AT_FAULT
        if is_kept and (best is None or (right, least) > best):
            best = right, least
    return best[1] if best else None


Counts = tuple[int, int, int, int]
Row = tuple[list[float | None], float | None, Counts, Counts]


def passing(
    papers: list[Paper],
    score: Callable[[list[float]], float],
    part: dict[str, int],
    bounds: list[float | None],
) -> Counts:
    right = faults = 0
    for paper in papers:
        least = bounds[part[paper.group]]
        for value in paper.values:
            if least is not None and score(value.own) >= least:
                right += value.right
                faults += not value.right
    return right, sum(paper.printed for paper in papers), faults, faults + right


def counted_again() -> dict[tuple[str, str, str, str], Row]:
    """Counts every row of the report by code that shares nothing with it."""
    rows: dict[tuple[str, str, str, str], Row] = {}
    for reader, scores in SCORES.items():
        papers = papers_by(reader)
        part = parts_of(papers)
        for name, score in scores.items():
            for on in ("all papers", "its own source"):
                for papers_read in ("all papers", *SOURCES):
                    if on != "all papers" and papers_read == "all papers":
                        continue
                    here = [
                        one
                        for one in papers
                        if one.source == SOURCES.get(papers_read, one.source)
                    ]
                    drawn = papers if on == "all papers" else here
                    bounds = [
                        threshold(
                            [one for one in drawn if part[one.group] != at], score
                        )
                        for at in range(PARTS)
                    ]
                    whole = threshold(drawn, score)
                    rows[reader, name, on, papers_read] = (
                        bounds,
                        whole,
                        passing(here, score, part, bounds),
                        passing(here, score, part, [whole] * PARTS),
                    )
    return rows


def passed_where_unsure() -> tuple[int, int]:
    merged = {
        one["id"]: one
        for one in read("evals/predictions/a-and-b-merged-calibration.json")[
            "documents"
        ]
    }
    least = read("core/src/calibrator.json")["threshold"]
    unsure = unsure_places()
    passed = others = 0
    for one in read("evals/keys/generated-calibration.json")["documents"]:
        given = merged[one["id"]]
        here = unsure.get(one["id"], set())
        known = set(judged(one["truth"], given["document"], here))
        for path, verdict in judged(one["truth"], given["document"], set()):
            is_passed = given["confidence"].get(path, 0) >= least
            if is_passed and (path, verdict) not in known:
                passed += 1
                others += verdict != "right"
    return passed, others


Group = tuple[int, float | None, Counts]


def groups_again() -> list[Group]:
    papers = papers_by("a")
    score = SCORES["a"]["lowest score of its lines"]
    part = parts_of(papers)
    ours = [one for one in papers if one.source == "generated"]
    found = []
    for name in {one.group for one in ours}:
        least = threshold([one for one in ours if one.group != name], score)
        members = [one for one in ours if one.group == name]
        bounds = [least] * PARTS
        found.append((len(members), least, passing(members, score, part, bounds)))
    return sorted(found, key=lambda one: -one[0])


def groups_reported() -> list[Group]:
    return [
        (one["papers"], one["bound"], counts_of(one))
        for one in read("evals/results/alone-calibration.json")["aOnOurGroups"]
    ]


def counts_of(outcome: dict[str, Any]) -> Counts:
    passes, faults = outcome["passes"], outcome["faults"]
    return passes["right"], passes["of"], faults["right"], faults["of"]


def reported() -> dict[tuple[str, str, str, str], Row]:
    return {
        (row["reader"], row["score"], row["drawnOn"], row["papers"]): (
            row["bounds"]["parts"],
            row["bounds"]["whole"],
            counts_of(row["inParts"]),
            counts_of(row["onTheSame"]),
        )
        for row in read("evals/results/alone-calibration.json")["rows"]
    }


def main() -> int:
    again, before = counted_again(), reported()
    others = [
        name for name in {**again, **before} if again.get(name) != before.get(name)
    ]
    for name in others:
        print(f"another count, {name}: {again.get(name)} and {before.get(name)}")
    print(f"{len(again)} rows counted again, {len(others)} of them otherwise")
    groups, groups_before = groups_again(), groups_reported()
    is_same = groups == groups_before
    print(f"our groups: {'the same' if is_same else (groups, groups_before)}")
    return 1 if others or not is_same else 0


if __name__ == "__main__":
    sys.exit(main())
