import json
from collections.abc import Iterator
from pathlib import Path

import cv2

from fair_copy_batch.damage.document import Damaged, base_from, damage
from fair_copy_batch.generator.generate import build
from fair_copy_batch.generator.truth import fill
from fair_copy_batch.golden.sets import OUT
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.public.archive import members, spans, unpacked
from fair_copy_batch.public.command import MANIFEST
from fair_copy_batch.public.fetch import FATURA_SIZE, FATURA_SPAN, FATURA_URL, matches
from fair_copy_batch.public.parquet import column_chunks, footer_length, strings
from fair_copy_batch.public.web import Client
from fair_copy_batch.reader.stored import sha256

Item = dict[str, object]
CORD_FILE = {"dev": "cord-train", "calibration": "cord-dev", "test": "cord-test"}
CORD_DEV_RECEIPTS = 200
FATURA_FOLDER = "invoices_dataset_final/images"
READABILITY = OUT / "readability.json"


class WrongPicture(Exception):
    pass


def papers_of(split: str, source: str) -> list[Item]:
    items = items_of(split, (source,))
    if (split, source) == ("dev", "cord"):
        return [item for item in items if int(str(item["id"])[-4:]) < CORD_DEV_RECEIPTS]
    return items


def shard_of(split: str, source: str, shard: int, of: int) -> list[Item]:
    return papers_of(split, source)[shard::of]


def damaged(items: list[Item]) -> Iterator[tuple[Item, Damaged]]:
    built = [build(int(str(item["seed"])), str(item["paper"])) for item in items]
    filled = fill([one.draft for one in built])
    for item, one, result in zip(items, built, filled, strict=True):
        plan = item["damage"]
        assert isinstance(plan, dict)
        base = base_from(one, json.loads(result.truth))
        yield (
            item,
            damage(base, str(plan["kind"]), str(plan["level"]), int(plan["seed"])),
        )


def golden_hashes() -> dict[str, list[str]]:
    return {
        str(document["id"]): [str(page["sha256"]) for page in document["pages"]]
        for document in json.loads(READABILITY.read_text())["documents"]
    }


def generated_pictures(items: list[Item]) -> Iterator[tuple[str, list[bytes]]]:
    golden = golden_hashes()
    for item, made in damaged(items):
        identifier = str(item["id"])
        pages = []
        for image in made.pages:
            ok, png = cv2.imencode(".png", image)
            assert ok
            pages.append(png.tobytes())
        expected = golden.get(identifier)
        if expected is not None and expected != [sha256(page) for page in pages]:
            raise WrongPicture(f"{identifier} is not the page of the golden set")
        yield identifier, pages


def column(data: bytes, name: str, depth: int) -> list[bytes | None]:
    length = footer_length(data[-8:])
    return [
        value
        for chunk in column_chunks(data[-8 - length : -8], name)
        for value in strings(
            chunk, data[chunk.start : chunk.start + chunk.length], depth
        )
    ]


def cord_pictures(
    items: list[Item], data: Path, split: str
) -> Iterator[tuple[str, list[bytes]]]:
    wanted = {str(item["id"]) for item in items}
    parquet = (data / f"{CORD_FILE[split]}.parquet").read_bytes()
    labels = column(parquet, "ground_truth", 1)
    images = column(parquet, "image.bytes", 2)
    for label, image in zip(labels, images, strict=True):
        assert label is not None and image is not None
        meta = json.loads(label)["meta"]
        identifier = f"cord-{meta['split']}-{int(meta['image_id']):04d}"
        if identifier in wanted:
            yield identifier, [image]


def fatura_name(identifier: str) -> str:
    _, template, instance = identifier.split("-")
    return f"{FATURA_FOLDER}/Template{int(template)}_Instance{int(instance)}.jpg"


def fatura_pictures(
    items: list[Item], client: Client
) -> Iterator[tuple[str, list[bytes]]]:
    def part_of(first: int, last: int) -> bytes:
        return client.get(
            FATURA_URL, "application/octet-stream", (first, last, FATURA_SIZE)
        )

    kept = json.loads(MANIFEST.read_text())["fatura"]["directory"]
    listing = part_of(kept["offset"], kept["offset"] + kept["size"] - 1)
    matches(kept, listing, "FATURA's central directory")
    everything = members(listing)
    wanted = {fatura_name(str(item["id"])): str(item["id"]) for item in items}
    chosen = [member for member in everything if member.name in wanted]
    for first, last, inside in spans(chosen, everything, kept["offset"], FATURA_SPAN):
        data = part_of(first, last)
        for member in inside:
            yield wanted[member.name], [unpacked(first, data, member)]


def drawn(
    split: str, source: str, items: list[Item], data: Path
) -> Iterator[tuple[str, list[bytes]]]:
    if source == "generated":
        return generated_pictures(items)
    if source == "cord":
        return cord_pictures(items, data, split)
    return fatura_pictures(items, Client())


def written(
    split: str, source: str, items: list[Item], data: Path, private: Path
) -> list[dict[str, object]]:
    folder = private / "pictures"
    folder.mkdir(parents=True, exist_ok=True)
    index: list[dict[str, object]] = []
    for identifier, pages in drawn(split, source, items, data):
        for page in pages:
            (folder / sha256(page)).write_bytes(page)
        index.append(
            {
                "id": identifier,
                "source": source,
                "split": split,
                "pages": [
                    {"sha256": sha256(page), "bytes": len(page)} for page in pages
                ],
            }
        )
    (private / "index.json").write_text(json.dumps(index))
    return index
