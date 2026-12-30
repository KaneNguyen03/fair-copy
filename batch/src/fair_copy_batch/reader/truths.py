from fair_copy_batch.damage.document import texts_of
from fair_copy_batch.golden import keys
from fair_copy_batch.reader.pictures import Item, damaged


def places_of(
    truth: dict[str, object], texts: dict[str, str]
) -> dict[str, dict[str, object]]:
    fields = truth["fields"]
    items = truth["lineItems"]
    assert isinstance(fields, dict) and isinstance(items, dict)
    cells = {
        f"row-{index}-{cell}": value
        for index, row in enumerate(items.get("rows", []))
        for cell, value in row.items()
        if cell != "at"
    }
    return {
        path: {"text": texts[path], "at": value["at"]}
        for path, value in {**fields, **cells}.items()
        if path in texts and value.get("at")
    }


def generated_truths(items: list[Item]) -> dict[str, object]:
    entries, doubtful, places = [], {}, {}
    for item, base, made in damaged(items):
        identifier = str(item["id"])
        entries.append(keys.entry(item, {identifier: base.truth}))
        values = made.record["values"]
        assert isinstance(values, dict)
        doubtful[identifier] = sorted(
            key for key, value in values.items() if value["doubtful"]
        )
        places[identifier] = places_of(made.truth, base.texts)
    return {"entries": entries, "doubtful": doubtful, "places": places}


def public_truths(items: list[Item]) -> dict[str, object]:
    entries, places = [], {}
    for item in items:
        identifier = str(item["id"])
        truth = keys.truth_of(item, {})
        entries.append(keys.entry(item, {}))
        places[identifier] = places_of(truth, texts_of(truth))
    return {
        "entries": entries,
        "doubtful": {str(item["id"]): [] for item in items},
        "places": places,
    }


def truths_of(source: str, items: list[Item]) -> dict[str, object]:
    return generated_truths(items) if source == "generated" else public_truths(items)
