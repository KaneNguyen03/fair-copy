import json
from pathlib import Path

reference = json.loads(
    (Path(__file__).parents[2] / "core" / "src" / "reference.json").read_text(
        encoding="utf-8"
    )
)


def test_minor_digits_and_rounding_come_from_the_shared_table() -> None:
    currencies = reference["currencies"]
    assert {code: entry["minorDigits"] for code, entry in currencies.items()} == {
        "VND": 0,
        "IDR": 2,
        "GBP": 2,
        "USD": 2,
        "EUR": 2,
    }
    assert currencies["IDR"]["roundingUnit"] == 100
    assert all(
        entry["bound"]["invoice"] > entry["bound"]["receipt"] > 0
        for entry in currencies.values()
    )


def test_tax_rates_hold_the_two_windows_of_vietnams_eight_per_cent() -> None:
    rates = reference["taxRates"]
    assert [(window["from"], window["to"]) for window in rates["VN"]["windows"]] == [
        ("2022-02-01", "2022-12-31"),
        ("2023-07-01", "2026-12-31"),
    ]
    assert rates["ID"]["milliPercent"] == [10000, 11000, 12000]
    assert rates["US"] is None


def test_every_source_lists_what_it_never_looks_for() -> None:
    assert set(reference["notLookedFor"]) == {
        "cord",
        "fcc",
        "fatura",
        "own-receipt",
        "print-capture",
        "generated",
    }
    assert reference["notLookedFor"]["generated"]["fields"] == []
