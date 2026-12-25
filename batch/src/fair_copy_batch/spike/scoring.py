import math

from fair_copy_batch.spike.cord import TRUTH_KEYS

Z_95 = 1.959963984540054


def is_right(truth: list[int] | None, prediction: int | None) -> bool:
    if truth is None:
        return prediction is None
    return prediction in truth


def wilson(right: int, total: int, z: float = Z_95) -> tuple[float, float]:
    if total == 0:
        return (0.0, 1.0)
    share = right / total
    denominator = 1 + z * z / total
    centre = (share + z * z / (2 * total)) / denominator
    half = (
        z
        * math.sqrt(share * (1 - share) / total + z * z / (4 * total * total))
        / denominator
    )
    return (max(0.0, centre - half), min(1.0, centre + half))


def miss_tests(
    field: str,
    extractor: str,
    truth: list[int] | None,
    predictions: dict[str, int | None],
    read_amounts: set[int],
    keyword_amounts: set[int],
    label_amounts: list[tuple[str, int]],
    adds_up: bool | None,
) -> list[str]:
    prediction = predictions[extractor]
    if is_right(truth, prediction):
        return []
    tests = []
    truth_was_read = truth is not None and bool(set(truth) & read_amounts)
    if truth is not None and not truth_was_read:
        tests.append("reader")
    if extractor == "a" and truth_was_read:
        tests.append("rule")
    if prediction is not None and prediction not in read_amounts:
        tests.append("unread-value")
    if prediction is not None:
        rows = sorted(
            {
                key
                for key, amount in label_amounts
                if amount == prediction and key != TRUTH_KEYS[field]
            }
        )
        tests.extend(f"wrong-row:{key}" for key in rows)
    agreed = predictions["a"]
    if (
        truth is None
        and agreed is not None
        and agreed == predictions["b"]
        and agreed in keyword_amounts
    ):
        tests.append("label-missing")
    if adds_up is False:
        tests.append("label-sum")
    return tests
