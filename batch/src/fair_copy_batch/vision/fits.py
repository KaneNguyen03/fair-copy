from fair_copy_batch.reader.losses import squeezed

Item = dict[str, object]
Places = dict[str, dict[str, dict[str, object]]]


def texts_given(document: Item) -> set[str]:
    draft = document.get("draft")
    if not isinstance(draft, dict):
        return set()
    rows = draft["lineItems"].get("rows", [])
    cells = [cell for row in rows for name, cell in row.items() if name != "at"]
    return {
        squeezed(str(one["text"]))
        for one in (*draft["fields"].values(), *cells)
        if one["status"] == "read"
    }


def fits_of(places: Places, documents: list[Item]) -> dict[str, list[int]]:
    printed = {
        identifier: {squeezed(str(place["text"])) for place in found.values()}
        for identifier, found in places.items()
    }
    alone = {
        identifier: texts.difference(
            *(other for name, other in printed.items() if name != identifier)
        )
        for identifier, texts in printed.items()
    }
    found = {}
    for document in documents:
        identifier = str(document["id"])
        given = texts_given(document)
        others = [
            len(texts & given) for name, texts in alone.items() if name != identifier
        ]
        found[identifier] = [
            len(alone[identifier] & given),
            len(alone[identifier]),
            max(others, default=0),
        ]
    return found
