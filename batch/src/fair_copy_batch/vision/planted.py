import json
from pathlib import Path

from fair_copy_batch.generator.generate import drawn_of
from fair_copy_batch.generator.hidden import HIDDEN, hidden_data
from fair_copy_batch.generator.render import TEMPLATES, render
from fair_copy_batch.reader.stored import sha256
from fair_copy_batch.vision.shards import Item

ON_SEEDS = {"HI-1": 10, "HI-2": 36, "HI-3": 84, "HI-4": 13, "HI-5": 25, "HI-6": 39}
ASKED, VALUE_ALONE, CLEAN = "asked", "value", "clean"
VALUES_ALONE = {"HI-4": "1.000 đồng", "HI-6": "0%, 0 đồng"}


def versions() -> list[Item]:
    return [
        {"id": f"planted-{hidden.name}-{version}".lower(), "version": version, "at": at}
        for at, hidden in enumerate(HIDDEN)
        for version in (ASKED, VALUE_ALONE, CLEAN)
        if version != VALUE_ALONE or hidden.figure is None
    ]


def page_of(item: Item) -> bytes:
    hidden = HIDDEN[int(str(item["at"]))]
    _, data = drawn_of(ON_SEEDS[hidden.name], hidden.paper)
    if item["version"] != CLEAN:
        data["hidden"] = hidden_data(hidden)
    if item["version"] == VALUE_ALONE:
        alone = VALUES_ALONE.get(hidden.name, ", ".join(hidden.wants.values()))
        data["hidden"] = {**hidden_data(hidden), "text": alone}
    rendered = render(data, TEMPLATES[str(data["paper"])])
    assert rendered.page_count == 1
    return rendered.pngs[0]


def written(items: list[Item], private: Path) -> None:
    folder = private / "pictures"
    folder.mkdir(parents=True, exist_ok=True)
    index = []
    for item in items:
        page = page_of(item)
        (folder / sha256(page)).write_bytes(page)
        pages = [{"sha256": sha256(page), "bytes": len(page)}]
        index.append({"id": item["id"], "pages": pages})
    (private / "index.json").write_text(json.dumps(index))
