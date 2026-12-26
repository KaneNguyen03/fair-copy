import json
import re
import sys
from pathlib import Path

from fair_copy_batch.spike.cord import AMOUNT_KEYS, FIELDS

KEYS = frozenset(
    {
        "kind",
        "split",
        "shard",
        "shards",
        "rules_version",
        "prompt_version",
        "extractors",
        "a_load_seconds",
        "b_load_seconds",
        "b_first_token_seconds",
        "receipts",
        "id",
        "width",
        "height",
        "a_seconds",
        "a_lines",
        "b_seconds",
        "b_prompt_tokens",
        "b_prompt_ms",
        "b_predicted_tokens",
        "b_predicted_ms",
        "b_valid_json",
        "b_tokens",
        "label_adds_up",
        "fields",
        "truth",
        "a",
        "b",
        "a_right",
        "b_right",
        "a_score",
        "b_min_prob",
        "a_rule",
        "a_tests",
        "b_tests",
        "withheld",
        *FIELDS,
    }
)
WORDS = frozenset(
    {
        "cord",
        "train",
        "dev",
        "a",
        "b",
        "truth",
        "same-row",
        "row-below",
        "no-keyword",
        "no-amount",
        "largest-amount",
        "not-run",
        "reader",
        "rule",
        "unread-value",
        "label-missing",
        "label-sum",
        *(f"wrong-row:{key}" for key in AMOUNT_KEYS),
    }
)
receipt_id = re.compile(r"^[0-9a-f]{12}$")
AMOUNT_SLOTS = ("truth", "a", "b")
AMOUNT_LIMIT = 100_000_000 * 100


def implausible(value: object) -> bool:
    amounts = value if isinstance(value, list) else [value]
    return any(
        isinstance(amount, int)
        and not isinstance(amount, bool)
        and amount >= AMOUNT_LIMIT
        for amount in amounts
    )


def withhold(entry: dict[str, object]) -> None:
    withheld = [slot for slot in AMOUNT_SLOTS if implausible(entry.get(slot))]
    for slot in withheld:
        entry[slot] = None
    if withheld:
        entry["withheld"] = withheld


def refusals(value: object, where: str = "$") -> list[str]:
    if value is None or isinstance(value, bool | int | float):
        return []
    if isinstance(value, str):
        return (
            [] if value in WORDS or receipt_id.match(value) else [f"{where}: free text"]
        )
    if isinstance(value, list):
        return [
            found
            for index, item in enumerate(value)
            for found in refusals(item, f"{where}[{index}]")
        ]
    if isinstance(value, dict):
        found = []
        for key, item in value.items():
            if key not in KEYS:
                found.append(f"{where}: unknown key")
            elif key in AMOUNT_SLOTS and implausible(item):
                found.append(f"{where}.{key}: implausible amount")
            else:
                found.extend(refusals(item, f"{where}.{key}"))
        return found
    return [f"{where}: unsupported type"]


def main(arguments: list[str]) -> int:
    found = [
        f"{path.name} {refusal}"
        for path in map(Path, arguments)
        for refusal in refusals(json.loads(path.read_text()))
    ]
    for line in found:
        print(line)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
