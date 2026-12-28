import copy
import random

import numpy as np
from numpy.typing import NDArray

from fair_copy_batch.golden import cases, sets

FEATURES = ("paper", "language", "supplier")
CATEGORICAL = (*FEATURES, "outcome")
RULES = ("supplier", "po", "amount", "side", "lines", "duplicate", "bank", "decision")
UNJUDGED = ("not printed", "no supplier")
NUMERIC = ("pages", "lines", "total digits", "total height", "file bytes")
SHUFFLES = 200
NEIGHBOURS = 5


def features_of(item: dict[str, object], truth: dict[str, object]) -> dict[str, object]:
    fields = truth["fields"]
    assert isinstance(fields, dict)
    total = fields.get("total", {})
    at = total.get("at") or [{"box": [0, 0, 0, 0]}]
    minor = (
        total.get("value", {}).get("minor", 0) if total.get("status") == "read" else 0
    )
    items = truth["lineItems"]
    assert isinstance(items, dict)
    pages = item["pages"]
    assert isinstance(pages, list)
    return {
        "paper": item["paper"],
        "language": item["language"],
        "supplier": item["supplier"],
        "pages": len(pages),
        "lines": len(items.get("rows", [])),
        "total digits": len(str(abs(int(minor)))),
        "total height": float(at[0]["box"][1]),
        "file bytes": sum(int(page["bytes"]) for page in pages),
    }


def matrix(
    rows: list[dict[str, object]], names: tuple[str, ...]
) -> NDArray[np.float64]:
    columns: list[NDArray[np.float64]] = []
    for name in names:
        values = [row[name] for row in rows]
        if name in CATEGORICAL:
            for level in sorted({str(value) for value in values}):
                columns.append(np.array([float(str(v) == level) for v in values]))
        else:
            column = np.array([float(str(v)) for v in values])
            spread = column.std()
            columns.append((column - column.mean()) / spread if spread else column * 0)
    return np.stack(columns, axis=1) if columns else np.zeros((len(rows), 1))


def balanced(truth: list[str], guess: list[str]) -> float:
    labels = sorted(set(truth))
    recalls = []
    for label in labels:
        members = [g for t, g in zip(truth, guess, strict=True) if t == label]
        recalls.append(sum(g == label for g in members) / len(members))
    return float(np.mean(recalls))


def left_out(features: NDArray[np.float64], labels: list[str]) -> float:
    distance = ((features[:, None, :] - features[None, :, :]) ** 2).sum(axis=2)
    np.fill_diagonal(distance, np.inf)
    guesses = []
    for index in range(len(labels)):
        nearest = np.argsort(distance[index], kind="stable")[:NEIGHBOURS]
        votes: dict[str, int] = {}
        for at in nearest:
            votes[labels[at]] = votes.get(labels[at], 0) + 1
        best = max(votes.values())
        guesses.append(next(labels[at] for at in nearest if votes[labels[at]] == best))
    return balanced(labels, guesses)


def told(
    rows: list[dict[str, object]], labels: list[str], names: tuple[str, ...], key: str
) -> dict[str, object]:
    features = matrix(rows, names)
    score = left_out(features, labels)
    rng = random.Random(f"{sets.SEED}/trivial/{key}")
    beaten = 0
    for _ in range(SHUFFLES):
        shuffled = labels[:]
        rng.shuffle(shuffled)
        beaten += left_out(features, shuffled) >= score
    singles = {
        name: round(left_out(matrix(rows, (name,)), labels), 3) for name in names
    }
    best = max(singles, key=lambda name: singles[name])
    return {
        "n": len(labels),
        "groups": {label: labels.count(label) for label in sorted(set(labels))},
        "chance": round(1 / len(set(labels)), 3),
        "reader": round(score, 3),
        "p": round((beaten + 1) / (SHUFFLES + 1), 3),
        "best feature": best,
        "best feature reader": singles[best],
    }


def damage_of(item: dict[str, object]) -> dict[str, str]:
    plan = item["damage"]
    assert isinstance(plan, dict)
    return {str(key): str(value) for key, value in plan.items()}


def groups(
    items: list[dict[str, object]],
    truths: dict[str, dict[str, object]],
    plan: list[dict[str, object]],
) -> dict[str, dict[str, object]]:
    generated = [item for item in items if item["source"] == "generated"]
    rows = {
        str(item["id"]): features_of(item, truths[str(item["id"])])
        for item in generated
    }
    every = FEATURES + NUMERIC
    found: dict[str, dict[str, object]] = {}
    by_id = {str(case["id"]): case for case in plan}
    for rule in RULES:
        members = [
            case
            for case in plan
            if case[rule] not in UNJUDGED and rows.get(str(case["id"])) is not None
        ]
        if len({str(case[rule]) for case in members}) < 2:
            continue
        found[f"case: {rule}"] = told(
            [rows[str(case["id"])] for case in members],
            [str(by_id[str(case["id"])][rule]) for case in members],
            every,
            rule,
        )
    test = [item for item in generated if item["split"] == "test"]
    found["damage level, test"] = told(
        [rows[str(item["id"])] for item in test],
        [damage_of(item)["level"] for item in test],
        every,
        "level",
    )
    found["damage kind, test"] = told(
        [rows[str(item["id"])] for item in test],
        [damage_of(item)["kind"] for item in test],
        every,
        "kind",
    )
    found["language, test"] = told(
        [rows[str(item["id"])] for item in test],
        [str(item["language"]) for item in test],
        ("pages", "lines", "total digits", "total height", "file bytes"),
        "language",
    )
    shared = {"invoice", "long", "vn1", "receipt", "order"}
    both = [
        item
        for item in generated
        if item["split"] in ("test", "calibration") and item["paper"] in shared
    ]
    found["test against calibration, shared papers"] = told(
        [rows[str(item["id"])] for item in both],
        [str(item["split"]) for item in both],
        (
            "paper",
            "language",
            "pages",
            "lines",
            "total digits",
            "total height",
            "file bytes",
        ),
        "split",
    )
    return found


def crossed(plan: list[dict[str, object]]) -> dict[str, dict[str, object]]:
    found: dict[str, dict[str, object]] = {}
    for known in RULES:
        for wanted in RULES:
            members = [
                case
                for case in plan
                if known != wanted
                and case[known] not in UNJUDGED
                and case[wanted] not in UNJUDGED
            ]
            if len({str(case[wanted]) for case in members}) < 2:
                continue
            rows: list[dict[str, object]] = [
                {"outcome": str(case[known])} for case in members
            ]
            result = told(
                rows,
                [str(case[wanted]) for case in members],
                ("outcome",),
                f"{known}/{wanted}",
            )
            found[f"{known} tells {wanted}"] = {
                key: result[key] for key in ("n", "chance", "reader", "p")
            }
    return found


def figures(
    items: list[dict[str, object]], truths: dict[str, dict[str, object]]
) -> dict[str, object]:
    naive_items = copy.deepcopy(items)
    sets.damage_plan(naive_items, naive=True)
    naive_plan = cases.case_plan(naive_items, truths, naive=True)
    plan = cases.case_plan(items, truths)
    return {
        "command": "npm run golden",
        "reader": (
            f"leave-one-out {NEIGHBOURS} nearest neighbours, balanced accuracy,"
            f" {SHUFFLES} label shuffles for p"
        ),
        "before": groups(naive_items, truths, naive_plan),
        "after": groups(items, truths, plan),
        "rule against rule": crossed(plan),
    }
