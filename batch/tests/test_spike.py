import hashlib
import json
import math
from pathlib import Path

import pytest
from fair_copy_batch.spike import sanitize
from fair_copy_batch.spike.amounts import amounts_in, parse_amount
from fair_copy_batch.spike.cord import label_adds_up, labelled_amounts, truth_of
from fair_copy_batch.spike.crops import crop_boxes
from fair_copy_batch.spike.failure import summary
from fair_copy_batch.spike.fetch import is_valid, unexpected_files
from fair_copy_batch.spike.llama import min_probs
from fair_copy_batch.spike.rules import OcrLine, read_receipt
from fair_copy_batch.spike.sanitize import refusals
from fair_copy_batch.spike.scoring import is_right, miss_tests, wilson
from fair_copy_batch.spike.search import label_texts, receipt_words
from fair_copy_batch.spike.selection import fatura_pages, first_by_hash


@pytest.mark.parametrize(
    ("text", "minor_units"),
    [
        ("45.500", 4_550_000),
        ("45,500", 4_550_000),
        ("Rp 1.234.567", 123_456_700),
        ("1,234,567", 123_456_700),
        ("45.500,00", 4_550_000),
        ("45,500.00", 4_550_000),
        ("45.500,-", 4_550_000),
        ("12.5", 1_250),
        ("Rp. 9.000", 900_000),
        ("no digits", None),
        ("", None),
    ],
)
def test_parses_amounts_to_minor_units(text: str, minor_units: int | None) -> None:
    assert parse_amount(text) == minor_units


def test_finds_money_tokens_and_skips_counts_and_rates() -> None:
    assert amounts_in("TAX 10% 4.500 2x 15.000 qty 3") == [450_000, 1_500_000]


def made_up_label() -> dict[str, object]:
    return {
        "menu": [
            {"nm": "ITEM A", "price": "20.000"},
            {"nm": "ITEM B", "price": "30,000"},
        ],
        "sub_total": {"subtotal_price": "50.000", "tax_price": "5.000"},
        "total": {
            "total_price": "55.000",
            "cashprice": "60.000",
            "changeprice": "5.000",
        },
    }


def test_reads_the_truth_and_absent_fields_from_a_label() -> None:
    assert truth_of(made_up_label()) == {
        "total": [5_500_000],
        "subtotal": [5_000_000],
        "tax": [500_000],
        "service": None,
    }


def test_keeps_every_value_of_a_list_in_the_label() -> None:
    label = {"total": {"total_price": ["55.000", "55,000"]}}
    assert truth_of(label)["total"] == [5_500_000, 5_500_000]


def test_names_other_label_rows_and_checks_the_sum() -> None:
    names = {key for key, _ in labelled_amounts(made_up_label())}
    assert {"total.cashprice", "total.changeprice", "menu.price"} <= names
    assert label_adds_up(made_up_label()) is True
    broken = made_up_label() | {"total": {"total_price": "99.000"}}
    assert label_adds_up(broken) is False
    assert label_adds_up({"total": {"total_price": "1.000"}}) is None


def line(text: str, top: float, left: float = 0, score: float = 0.9) -> OcrLine:
    return OcrLine(text, score, (left, top, left + 100, top + 20))


def test_rules_read_each_field_from_its_keyword_row() -> None:
    lines = [
        line("ITEM A", 0),
        line("20.000", 0, 300),
        line("SUBTOTAL", 40),
        line("50.000", 42, 300),
        line("TAX 10%", 80),
        line("5.000", 81, 300, 0.8),
        line("TOTAL", 120),
        line("55.000", 120, 300),
        line("CASH", 160),
        line("60.000", 160, 300),
    ]
    readings = read_receipt(lines)
    assert readings["subtotal"].amount == 5_000_000
    assert readings["tax"].amount == 500_000
    assert readings["tax"].score == 0.8
    assert readings["total"].amount == 5_500_000
    assert readings["total"].rule == "same-row"
    assert readings["service"].amount is None
    assert readings["service"].rule == "no-keyword"


def test_rules_take_the_amount_below_a_keyword_without_one() -> None:
    readings = read_receipt([line("GRAND TOTAL", 0), line("55.000", 40, 300)])
    assert readings["total"].amount == 5_500_000
    assert readings["total"].rule == "row-below"


def test_rules_read_a_keyword_through_ocr_confusions() -> None:
    readings = read_receipt([line("T0TA1", 0), line("55.000", 0, 300)])
    assert readings["total"].amount == 5_500_000


def test_rules_take_the_amount_nearest_the_keyword_line() -> None:
    lines = [
        line("SUBTOTAL", 0),
        line("20.000", 2, 300),
        line("TAX", 9),
        line("2.000", 10, 300),
    ]
    rows = read_receipt(lines)
    assert rows["tax"].amount == 200_000


def test_rules_fall_back_to_the_largest_amount_off_payment_rows() -> None:
    readings = read_receipt(
        [
            line("ITEM", 0),
            line("30.000", 0, 300),
            line("CASH", 40),
            line("50.000", 40, 300),
        ]
    )
    assert readings["total"].amount == 3_000_000
    assert readings["total"].rule == "largest-amount"


def test_rules_take_the_largest_of_several_total_rows() -> None:
    readings = read_receipt(
        [
            line("TOTAL", 0),
            line("80.000", 0, 300),
            line("TOTAL", 40),
            line("88.000", 40, 300),
        ]
    )
    assert readings["total"].amount == 8_800_000


def test_scores_absent_fields_and_lists() -> None:
    assert is_right(None, None)
    assert not is_right(None, 100)
    assert is_right([100, 200], 200)
    assert not is_right([100], None)


def test_wilson_interval_matches_a_known_value() -> None:
    low, high = wilson(16, 20)
    assert math.isclose(low, 0.5840, abs_tol=1e-4)
    assert math.isclose(high, 0.9193, abs_tol=1e-4)
    assert wilson(20, 20)[1] == 1.0


def test_sorts_a_miss_into_words() -> None:
    label = list(labelled_amounts(made_up_label()))
    read = {5_500_000, 6_000_000}
    cash_as_total = miss_tests(
        "total",
        "b",
        [5_500_000],
        {"a": 5_500_000, "b": 6_000_000},
        read,
        set(),
        label,
        True,
    )
    assert cash_as_total == ["wrong-row:total.cashprice"]
    unread = miss_tests(
        "total", "a", [7_000_000], {"a": None, "b": None}, read, set(), label, True
    )
    assert unread == ["reader"]
    rule = miss_tests(
        "total", "a", [5_500_000], {"a": None, "b": None}, read, set(), label, None
    )
    assert rule == ["rule"]
    missing = miss_tests(
        "service",
        "a",
        None,
        {"a": 6_000_000, "b": 6_000_000},
        read,
        {6_000_000},
        label,
        False,
    )
    assert "label-missing" in missing
    assert "label-sum" in missing


def test_finds_the_lowest_value_token_probability() -> None:
    content = '{"total": "55.000", "tax": null}'
    tokens = [
        ('{"', 0.0),
        ("total", 0.0),
        ('":', 0.0),
        (' "', 0.0),
        ("55", math.log(0.9)),
        (".000", math.log(0.6)),
        ('",', 0.0),
        (' "tax": ', 0.0),
        ("null", math.log(0.7)),
        ("}", 0.0),
    ]
    probabilities = min_probs(content, tokens, ("total", "tax", "service"))
    assert math.isclose(probabilities["total"] or 0, 0.6)
    assert math.isclose(probabilities["tax"] or 0, 0.7)
    assert probabilities["service"] is None


def test_finds_probabilities_when_an_end_token_follows_the_reply() -> None:
    tokens = [
        ('{"tax": ', 0.0),
        ("1.000", math.log(0.5)),
        ("}", 0.0),
        ("<|im_end|>", 0.0),
    ]
    content = '{"tax": 1.000}'
    assert min_probs(content, tokens, ("tax",)) == {"tax": None}
    quoted = [
        ('{"tax": "', 0.0),
        ("1.000", math.log(0.5)),
        ('"}', 0.0),
        ("<|im_end|>", 0.0),
    ]
    probability = min_probs('{"tax": "1.000"}', quoted, ("tax",))["tax"]
    assert math.isclose(probability or 0, 0.5)


def test_gives_no_probability_when_tokens_do_not_rebuild_the_reply() -> None:
    assert min_probs('{"tax": null}', [("{", 0.0)], ("tax",)) == {"tax": None}


def test_sanitizer_refuses_free_text_and_unknown_keys() -> None:
    clean = {
        "kind": "cord",
        "receipts": [{"id": "0123456789ab", "fields": {"total": {"a": 1}}}],
    }
    assert refusals(clean) == []
    assert refusals({"kind": "TOTAL 45.500"}) == ["$.kind: free text"]
    assert refusals({"ocr": 1}) == ["$: unknown key"]
    assert refusals(
        {"a_tests": ["wrong-row:total.cashprice", "wrong-row:menu.nm"]}
    ) == ["$.a_tests[1]: free text"]


def test_sanitizer_refuses_an_amount_of_100_million_rupiah_or_more() -> None:
    limit = 100_000_000 * 100
    assert refusals({"fields": {"total": {"a": limit - 1, "truth": [1]}}}) == []
    assert refusals({"fields": {"total": {"a": limit}}}) == [
        "$.fields.total.a: implausible amount"
    ]
    assert refusals({"b": limit * 1000}) == ["$.b: implausible amount"]
    assert refusals({"truth": [100, limit]}) == ["$.truth: implausible amount"]


def test_the_job_withholds_an_implausible_amount_and_keeps_it_wrong() -> None:
    entry = {"truth": [5_500_000], "a": 10**12, "b": 5_500_000, "a_right": False}
    sanitize.withhold(entry)
    assert entry == {
        "truth": [5_500_000],
        "a": None,
        "b": 5_500_000,
        "a_right": False,
        "withheld": ["a"],
    }
    assert refusals(entry) == []
    truth_only: dict[str, object] = {"truth": [10**10], "a": None, "b": None}
    sanitize.withhold(truth_only)
    assert truth_only["truth"] is None
    assert truth_only["withheld"] == ["truth"]


def test_failure_summary_withholds_messages_it_does_not_own() -> None:
    log = "\n".join(
        [
            "Traceback (most recent call last):",
            '  File "/runner/work/cord_job.py", line 12, in main',
            "    secret = receipt_text",
            "ValueError: could not parse TOTAL 45.500",
            "RuntimeError: llama-server exited while loading",
        ]
    )
    assert summary(log) == [
        "  at cord_job.py:12 in main",
        "ValueError: (message withheld)",
        "RuntimeError: llama-server exited while loading",
    ]


def test_failure_summary_names_a_fault_of_the_guard_and_no_path() -> None:
    kind = "fair_copy_batch.guard.rules.OwnFaultError"
    told = {
        "OSError: [Errno 28] No space left on device: '/runner/work/page.png'": (
            "OSError: [Errno 28]"
        ),
        "ModuleNotFoundError: No module named 'PIL'": "ModuleNotFoundError",
        "OwnFault: a drawn page could not be written: '/runner/work/page.png'": (
            "OwnFault: a drawn page could not be written"
        ),
        "the process with the limits could not write its answer": (
            "the process with the limits could not write its answer"
        ),
        "Harbour soup": "(message withheld)",
    }
    assert summary("\n".join(f"{kind}: {one}" for one in told)) == [
        f"{kind}: {one}" for one in told.values()
    ]


def test_selects_fatura_pages_by_template_position() -> None:
    names = [
        f"data/images/Template{t}_Instance{i}.jpg"
        for t in range(1, 51)
        for i in (3, 0, 7)
    ]
    names += [f"data/colored_images/Template{t}_Instance0.jpg" for t in range(1, 51)]
    assert fatura_pages(names) == [
        f"data/images/Template{t}_Instance0.jpg" for t in (1, 11, 21, 31, 41)
    ]
    with pytest.raises(ValueError, match="found 3 FATURA templates"):
        fatura_pages(names[:9])


def test_selects_receipts_by_lowest_hash() -> None:
    assert first_by_hash(["c", "a", "d", "b"], 2) == [1, 3]


def test_crops_tables_alone_and_text_by_thirds() -> None:
    regions = [
        ("doc_title", (10, 10, 200, 40)),
        ("text", (10, 50, 300, 90)),
        ("table", (10, 400, 590, 600)),
        ("image", (400, 10, 590, 90)),
        ("text", (10, 900, 300, 950)),
    ]
    assert crop_boxes(regions, 600, 1000) == [
        (2, 392, 598, 608),
        (2, 2, 308, 98),
        (2, 892, 308, 958),
    ]


def test_fetch_checks_size_and_hash_and_lists_unpinned_files(tmp_path: Path) -> None:
    data = b"model bytes"
    (tmp_path / "gguf").mkdir()
    (tmp_path / "gguf" / "model.gguf").write_bytes(data)
    (tmp_path / "gguf" / "stray.png").write_bytes(b"x")
    blob = hashlib.sha1(b"blob 11\0" + data, usedforsecurity=False).hexdigest()
    entries = [
        {
            "path": "gguf/model.gguf",
            "size": len(data),
            "sha256": hashlib.sha256(data).hexdigest(),
        }
    ]
    assert is_valid(tmp_path / "gguf" / "model.gguf", entries[0])
    assert is_valid(
        tmp_path / "gguf" / "model.gguf",
        {"path": "gguf/model.gguf", "size": len(data), "git_blob_sha1": blob},
    )
    assert not is_valid(
        tmp_path / "gguf" / "model.gguf",
        {"path": "x", "size": len(data), "sha256": "0" * 64},
    )
    assert unexpected_files(entries, tmp_path) == ["gguf/stray.png"]


def test_search_words_come_from_label_lines_and_parse() -> None:
    label = json.dumps(
        {
            "valid_line": [{"words": [{"text": "KOPI"}, {"text": "SUSUKU"}]}],
            "gt_parse": {
                "menu": [{"nm": "ROTIBAKAR 2"}],
                "total": {"total_price": "12345678"},
            },
        }
    )
    assert receipt_words(label_texts(label)) == {"SUSUKU", "ROTIBAKAR", "12345678"}
