import argparse
import json
import re
import subprocess
from collections import Counter
from functools import cache
from typing import Any

from fair_copy_batch.generator.truth import ROOT
from fair_copy_batch.golden.additions import FILES, LABELS, OUT, identifier_of
from fair_copy_batch.golden.keys import KEYS
from fair_copy_batch.spike.amounts import parse_amount

EVALS = ROOT / "evals"
CELLS = ("quantity", "unitPrice", "discount", "taxRate", "amount")
PRICES = ("unitPrice", "amount")
NAMES = {"cnt": "quantity", "unitprice": "unitPrice", "price": "amount"}
COUNT = re.compile(r"[x@\s]*(\d+)(?:[.,]0+)?[x@\s]*", re.IGNORECASE)
Numbers = dict[str, int | None]
Addition = tuple[int | None, Numbers]
Lines = list[tuple[int, int | None]]
Score = tuple[int, ...]
Told = dict[int, int]


def number_in(value: dict[str, Any] | None) -> int | None:
    numbers = [one for one in (value or {}).values() if isinstance(one, int)]
    return numbers[0] if numbers else None


def from_the_key(split: str) -> dict[str, list[Addition]]:
    documents = json.loads((OUT / f"cord-{split}.json").read_text())["documents"]
    return {
        one["id"]: [
            (
                each["under"],
                {
                    name: number_in(cell["value"])
                    for name, cell in each["cells"].items()
                },
            )
            for each in one["additions"]
        ]
        for one in documents
    }


def number_of(name: str, text: str) -> int | None:
    if name == "quantity":
        found = COUNT.fullmatch(text)
        return int(found[1]) * 1000 if found else None
    amount = parse_amount(text)
    return amount if amount is None or name == "amount" else amount * 10_000


def from_the_labels(split: str) -> dict[str, list[Addition]]:
    key = json.loads((KEYS / f"cord-{split}.json").read_text())["documents"]
    ours = {one["id"] for one in key}
    found: dict[str, list[Addition]] = {}
    for path in sorted(LABELS.glob(FILES[split])):
        for row in json.loads(path.read_text(encoding="utf-8")):
            identifier = identifier_of(row)
            if identifier not in ours:
                continue
            items: list[int] = []
            additions: dict[tuple[int, int], Numbers] = {}
            for line in row["valid_line"]:
                text = " ".join(
                    word["text"] for word in line["words"] if not word["is_key"]
                ).strip()
                _, *names = line["category"].split(".")
                if not text or not line["category"].startswith("menu."):
                    continue
                if names[0] == "sub":
                    numbers = additions.setdefault(
                        (line["group_id"], line["sub_group_id"]), {}
                    )
                    if names[1] in NAMES:
                        name = NAMES[names[1]]
                        numbers[name] = number_of(name, text)
                elif names[0] in ("nm", "discountprice", *NAMES):
                    items += [line["group_id"]] * (line["group_id"] not in items)
            if additions:
                found[identifier] = [
                    (items.index(item) if item in items else None, numbers)
                    for (item, _), numbers in additions.items()
                ]
    return found


def given_on(document: dict[str, Any] | None) -> list[dict[str, int]]:
    rows = (document or {"lineItems": {}})["lineItems"].get("rows", [])
    return [
        {
            name: number
            for name in CELLS
            if row.get(name, {}).get("status") == "read"
            and (number := number_in(row[name]["value"])) is not None
        }
        for row in rows
    ]


def score_of(given: dict[str, int], label: Numbers, sure: set[str]) -> Score | None:
    known = {name: number for name, number in label.items() if number is not None}
    both = [name for name in given if name in known]
    if any(given[name] != known[name] for name in both):
        return None
    prices = [name for name in both if name in PRICES]
    if not prices:
        return None
    return (
        len(both),
        len(both) - len(given),
        -1,
        -len(sure & set(both)),
        -int(any(given[name] != 0 for name in prices)),
    )


def best_way(scores: dict[tuple[int, int], Score]) -> Told:
    lines = sorted({line for line, _ in scores})

    @cache
    def best(
        at: int, used: frozenset[int]
    ) -> tuple[Score, tuple[tuple[int, int], ...]]:
        if at == len(lines):
            return (0, 0, 0, 0, 0), ()
        ways = [best(at + 1, used)]
        for (line, addition), score in scores.items():
            if line == lines[at] and addition not in used:
                rest, pairs = best(at + 1, used | {addition})
                total = tuple(
                    one + other for one, other in zip(score, rest, strict=True)
                )
                ways.append((total, ((line, addition), *pairs)))
        return max(ways, key=lambda way: way[0])

    return dict(best(0, frozenset())[1])


def counted_on(
    paper: dict[str, Any], lines: Lines, additions: list[Addition], threshold: float
) -> dict[str, int]:
    given = given_on(paper.get("document"))
    confidence = paper.get("confidence", {})
    sure = {
        line: {
            name
            for name in given[line]
            if confidence.get(f"lineItems.{line}.{name}", -1) >= threshold
        }
        for line, _ in lines
    }
    scores = {
        (line, at): score
        for line, _ in lines
        for at, (_, label) in enumerate(additions)
        if (score := score_of(given[line], label, sure[line])) is not None
    }
    items = dict(lines)
    told = best_way(
        {
            (line, at): score
            for (line, at), score in scores.items()
            if items[line] is not None and items[line] == additions[at][0]
        }
    )
    anywhere = best_way(scores)
    kept = [scores[pair] for pair in told.items()]
    left = Counter(item for line, item in lines if line not in told)
    unpriced = Counter(
        under
        for under, label in additions
        if all(label.get(name) is None for name in PRICES)
    )
    return {
        "told": len(told),
        "atAPrice": sum(-score[4] for score in kept),
        "atNought": sum(1 + score[4] for score in kept),
        "valuesThatLeave": sum(score[0] for score in kept),
        "valuesTheLabelLacks": sum(-score[1] for score in kept),
        "toldIfThePlaceDidNotMatter": max(0, len(anywhere) - len(told)),
        "mayBeWithoutAPrice": sum(
            min(left[item], number)
            for item, number in unpriced.items()
            if item is not None
        ),
        "acceptedFaultsThatLeave": sum(-score[3] for score in kept),
    }


def recounted(
    split: str, labels: dict[str, list[Addition]]
) -> dict[str, dict[str, int]]:
    done = subprocess.run(
        ["node", "tools/additions.ts", "lines", split],
        cwd=ROOT,
        check=True,
        capture_output=True,
    )
    threshold = json.loads((ROOT / "core" / "src" / "calibrator.json").read_text())[
        "threshold"
    ]
    found = {}
    for reader, receipts in json.loads(done.stdout).items():
        prediction = json.loads((EVALS / "predictions" / f"{reader}.json").read_text())
        papers = {one["id"]: one for one in prediction["documents"]}
        counts = [
            counted_on(
                papers.get(identifier, {}),
                [(line, item) for line, item in lines],
                labels.get(identifier, []),
                threshold,
            )
            for identifier, lines in receipts.items()
        ]
        found[reader] = {name: sum(one[name] for one in counts) for name in counts[0]}
    return found


def report_as_kept() -> dict[str, Any]:
    found: dict[str, Any] = json.loads(
        (EVALS / "results" / "additions.json").read_text()
    )
    return found


def reported(split: str) -> dict[str, dict[str, int]]:
    report = report_as_kept()
    return {
        name: {
            **one["additions"],
            "acceptedFaultsThatLeave": one["parts"]["source cord"]["accepted"][
                "printedAsAdditions"
            ],
        }
        for name, one in report["splits"][split]["readers"].items()
    }


def main() -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.golden.recount")
    parser.add_argument("--split", choices=tuple(FILES), required=True)
    split = parser.parse_args().split
    if split not in report_as_kept()["splits"]:
        print(f"{split} is not counted, so there is nothing to count again")
        return 2
    key, labels = from_the_key(split), from_the_labels(split)
    other = sorted(one for one in key if key[one] != labels.get(one))
    again, before = recounted(split, labels), reported(split)
    for reader, counts in again.items():
        same = counts == before[reader]
        print(f"{'the same' if same else 'ANOTHER COUNT'}  {reader}  {counts}")
    print(f"receipts whose additions the labels give otherwise than the key: {other}")
    return 0 if again == before else 1


if __name__ == "__main__":
    raise SystemExit(main())
