from collections.abc import Iterator, Mapping

from fair_copy_batch.spike.amounts import parse_amount

FIELDS = ("total", "subtotal", "tax", "service")
TRUTH_KEYS = {
    "total": "total.total_price",
    "subtotal": "sub_total.subtotal_price",
    "tax": "sub_total.tax_price",
    "service": "sub_total.service_price",
}
AMOUNT_KEYS = frozenset(
    {
        "total.total_price",
        "total.total_etc",
        "total.cashprice",
        "total.changeprice",
        "total.creditcardprice",
        "total.emoneyprice",
        "sub_total.subtotal_price",
        "sub_total.discount_price",
        "sub_total.service_price",
        "sub_total.othersvc_price",
        "sub_total.tax_price",
        "sub_total.etc",
        "menu.price",
        "menu.unitprice",
        "menu.discountprice",
        "menu.itemsubtotal",
        "menu.sub_price",
        "menu.sub_unitprice",
        "menu.sub_etc",
    }
)

type Truth = dict[str, list[int] | None]


def strings_in(value: object) -> Iterator[str]:
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for item in value:
            yield from strings_in(item)


def labelled_amounts(gt_parse: Mapping[str, object]) -> Iterator[tuple[str, int]]:
    for group in ("total", "sub_total"):
        section = gt_parse.get(group)
        if isinstance(section, dict):
            for key, value in section.items():
                name = f"{group}.{key}"
                if name in AMOUNT_KEYS:
                    for text in strings_in(value):
                        amount = parse_amount(text)
                        if amount is not None:
                            yield name, amount
    yield from menu_amounts(gt_parse.get("menu"), "menu")


def menu_amounts(node: object, prefix: str) -> Iterator[tuple[str, int]]:
    if isinstance(node, list):
        for item in node:
            yield from menu_amounts(item, prefix)
    elif isinstance(node, dict):
        for key, value in node.items():
            if key == "sub":
                yield from menu_amounts(value, f"{prefix}.sub")
                continue
            name = f"menu.{key}" if prefix == "menu" else f"menu.sub_{key}"
            if name in AMOUNT_KEYS:
                for text in strings_in(value):
                    amount = parse_amount(text)
                    if amount is not None:
                        yield name, amount


def truth_of(gt_parse: Mapping[str, object]) -> Truth:
    found = list(labelled_amounts(gt_parse))
    return {
        field: [amount for key, amount in found if key == TRUTH_KEYS[field]] or None
        for field in FIELDS
    }


def label_adds_up(gt_parse: dict[str, object]) -> bool | None:
    sums: dict[str, int] = {}
    for key, amount in labelled_amounts(gt_parse):
        if key.startswith(("total.total_price", "sub_total.")):
            sums.setdefault(key, amount)
    total = sums.get("total.total_price")
    subtotal = sums.get("sub_total.subtotal_price")
    if total is None or subtotal is None:
        return None
    charges = sum(
        sums.get(f"sub_total.{key}", 0)
        for key in ("tax_price", "service_price", "othersvc_price")
    )
    discount = sums.get("sub_total.discount_price", 0)
    return total in (subtotal + charges - discount, subtotal + charges + discount)
