import hashlib
import json
import random
from collections.abc import Iterator
from dataclasses import dataclass
from pathlib import Path

from fair_copy_batch.damage.document import damage_seed
from fair_copy_batch.damage.kinds import KINDS, LEVELS
from fair_copy_batch.generator.draw import Invoice
from fair_copy_batch.generator.generate import Built, Drawn, build, drawn_of, written
from fair_copy_batch.generator.order import Order
from fair_copy_batch.generator.pools import SPLITS
from fair_copy_batch.generator.receipt import Receipt
from fair_copy_batch.generator.truth import fill
from fair_copy_batch.generator.vietnam import VnInvoice

ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / "docs" / "golden"
IMPORTED = ROOT / "data" / "imported"
SPIKE = ROOT / "docs" / "qa" / "spike-1" / "results"
SPLIT_NAMES = ("test", "calibration", "dev")
SPLIT_OF = {name: split for split, names in SPLITS for name in names}
GENERATED = {
    "test": {
        "invoice": 40,
        "long": 12,
        "vn1": 16,
        "vn2": 12,
        "receipt": 9,
        "order": 5,
        "hi": 6,
    },
    "calibration": {"invoice": 65, "long": 18, "vn1": 46, "receipt": 14, "order": 7},
    "dev": {"invoice": 35, "long": 10, "vn1": 25, "receipt": 20, "order": 10},
}
PUBLIC = {
    "cord": {"test": 50, "calibration": 100, "dev": 789},
    "fatura": {"test": 30, "calibration": 50, "dev": 100},
}
EMPTY = {"own-receipt": 20, "print-capture": 30}
SEED = "golden-2026-12-29"
SCAN = 8000
ACCOUNT_CHANGED = {
    "test": "Lowmoor Courier Company Ltd",
    "dev": "Fennhallow Garden Maintenance Ltd",
}
AT_MOST_CHANGED = 6
SMALL_INVOICES = 8
SMALL_UNDER = 10000


@dataclass(frozen=True)
class Party:
    name: str
    tax: str
    bank: str


@dataclass(frozen=True)
class Drawing:
    paper: str
    seed: int
    drawn: Drawn
    parties: tuple[Party, ...]
    number: str
    language: str


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def squeezed(text: str) -> str:
    return "".join(text.split()).upper()


def parties_of(drawn: Drawn) -> tuple[tuple[Party, ...], str]:
    if isinstance(drawn, Invoice):
        return (
            (
                Party(drawn.supplier.name, squeezed(drawn.supplier_vat), drawn.iban),
                Party(drawn.buyer.name, squeezed(drawn.buyer_vat or ""), ""),
            ),
            drawn.number,
        )
    if isinstance(drawn, VnInvoice):
        return (
            (
                Party(drawn.seller.name, drawn.seller.tax_code, ""),
                Party(drawn.buyer.name, drawn.buyer.tax_code, ""),
            ),
            str(drawn.number),
        )
    if isinstance(drawn, Receipt):
        return ((Party(drawn.shop.name, squeezed(drawn.shop.vat), ""),), drawn.number)
    if isinstance(drawn, Order):
        return (
            (
                Party(drawn.buyer.name, "", ""),
                Party(drawn.supplier.name, squeezed(drawn.supplier.vat), ""),
            ),
            drawn.number,
        )
    raise TypeError(type(drawn).__name__)


def drawing(paper: str, seed: int) -> Drawing:
    drawn, data = drawn_of(seed, paper)
    parties, number = parties_of(drawn)
    language = "vi" if isinstance(drawn, VnInvoice) else "en"
    return Drawing(
        str(data["paper"]) if paper != "hi" else paper,
        seed,
        drawn,
        parties,
        number,
        language,
    )


def family(drawn: Drawn) -> str:
    if isinstance(drawn, Invoice):
        return "invoice"
    if isinstance(drawn, VnInvoice):
        return f"vn{drawn.layout}"
    return type(drawn).__name__.lower()


def drawn_hash(drawn: Drawn) -> str:
    return sha256(repr(drawn).encode())


def split_of(found: Drawing) -> str | None:
    splits = {SPLIT_OF.get(party.name) for party in found.parties}
    if len(splits) != 1 or None in splits:
        return None
    return splits.pop()


def content_hash(truth: str) -> str:
    document = json.loads(truth)
    document.pop("id", None)
    return sha256(json.dumps(document, ensure_ascii=False, sort_keys=True).encode())


def generated_item(
    found: Drawing, split: str, built: Built, truth: str
) -> dict[str, object]:
    pages = [{"sha256": sha256(png), "bytes": len(png)} for png in built.rendered.pngs]
    issuer = found.parties[0] if found.paper != "order" else found.parties[1]
    return {
        "id": built.id,
        "source": "generated",
        "split": split,
        "paper": found.paper,
        "seed": found.seed,
        "language": found.language,
        "supplier": issuer.name,
        "drawn": drawn_hash(found.drawn),
        "truth": {"sha256": sha256(truth.encode()), "bytes": len(truth.encode())},
        "content": content_hash(truth),
        "pages": pages,
    }


def candidates(paper: str) -> Iterator[Drawing]:
    if paper == "hi":
        return (drawing("hi", seed) for seed in range(1, 7))
    return (drawing(paper, seed) for seed in range(1, SCAN))


def room_of(
    found: Drawing, split: str, rooms: dict[tuple[str, str], int], wanted: int
) -> str | None:
    if found.paper != "invoice" or split not in ACCOUNT_CHANGED:
        return "plain"
    if not isinstance(found.drawn, Invoice):
        raise TypeError(type(found.drawn).__name__)
    changed = found.parties[0].name == ACCOUNT_CHANGED[split]
    if changed and rooms.get((split, "changed"), 0) >= AT_MOST_CHANGED:
        return None
    small = found.drawn.total_pence < SMALL_UNDER and not changed
    if small and rooms.get((split, "small"), 0) < SMALL_INVOICES:
        return "small"
    plain = rooms.get((split, "plain"), 0) + rooms.get((split, "changed"), 0)
    if plain < wanted - SMALL_INVOICES:
        return "changed" if changed else "plain"
    return None


def generated_sets() -> tuple[list[dict[str, object]], dict[str, dict[str, object]]]:
    papers = sorted({paper for counts in GENERATED.values() for paper in counts})
    chosen: list[tuple[Drawing, str]] = []
    pairs: set[tuple[str, str, str]] = set()
    for paper in papers:
        rooms: dict[tuple[str, str], int] = {}
        wanted = {split: GENERATED[split].get(paper, 0) for split in SPLIT_NAMES}
        taken = dict.fromkeys(SPLIT_NAMES, 0)
        for found in candidates(paper):
            split = "test" if paper == "hi" else split_of(found)
            if split is None or taken[split] >= wanted[split]:
                continue
            pair = (
                family(found.drawn),
                found.parties[0].name,
                found.number,
            )
            if pair in pairs:
                continue
            room = room_of(found, split, rooms, wanted[split])
            if room is None:
                continue
            rooms[(split, room)] = rooms.get((split, room), 0) + 1
            pairs.add(pair)
            chosen.append((found, split))
            taken[split] += 1
            if taken == wanted:
                break
        if taken != wanted:
            raise ValueError(f"{paper}: drew {taken}, wanted {wanted}")
    built = [build(found.seed, found.paper) for found, _ in chosen]
    filled = fill([one.draft for one in built])
    items: list[dict[str, object]] = []
    truths: dict[str, dict[str, object]] = {}
    contents: set[str] = set()
    for (found, split), one, result in zip(chosen, built, filled, strict=True):
        if not written(one, result):
            raise ValueError(f"{one.id}: {'; '.join(result.errors + result.flags)}")
        item = generated_item(found, split, one, result.truth)
        if item["content"] in contents:
            raise ValueError(f"{one.id} repeats the content of another paper")
        contents.add(str(item["content"]))
        items.append(item)
        truths[one.id] = json.loads(result.truth)
    return items, truths


def damage_keys(
    item: dict[str, object], kind: str, level: str
) -> list[tuple[str, ...]]:
    paper, language = str(item["paper"]), str(item["language"])
    return [
        ("paper-kind", paper, kind),
        ("language-kind", language, kind),
        ("paper-level", paper, level),
        ("kind", kind),
        ("level", level),
        ("combo", kind, level),
    ]


def damage_plan(items: list[dict[str, object]], naive: bool = False) -> None:
    combos = [(kind, level) for level in LEVELS for kind in KINDS]
    rng = random.Random(f"{SEED}/damage")
    for split in SPLIT_NAMES:
        members = [
            item
            for item in items
            if item["split"] == split and item["source"] == "generated"
        ]
        members.sort(key=lambda item: (str(item["paper"]), int(str(item["seed"]))))
        counts: dict[tuple[str, ...], int] = {}
        for index, item in enumerate(members):
            if naive:
                kind, level = rng.choice(combos)
            else:
                order = combos[index % len(combos) :] + combos[: index % len(combos)]
                kind, level = min(
                    order,
                    key=lambda combo: tuple(
                        counts.get(key, 0) for key in damage_keys(item, *combo)
                    ),
                )
            for key in damage_keys(item, kind, level):
                counts[key] = counts.get(key, 0) + 1
            item["damage"] = {
                "kind": kind,
                "level": level,
                "seed": damage_seed(str(item["id"]), kind, level),
            }


def imported(source: str, split: str) -> list[Path]:
    return sorted((IMPORTED / source / split).glob(f"{source}-*.json"))


def public_item(source: str, split: str, path: Path) -> dict[str, object]:
    data = path.read_bytes()
    return {
        "id": path.stem,
        "source": source,
        "split": split,
        "label": {"sha256": sha256(data), "bytes": len(data)},
    }


def spread(paths: list[Path], count: int, key: str) -> list[Path]:
    groups: dict[str, list[Path]] = {}
    for path in paths:
        groups.setdefault(path.stem.split("-")[1], []).append(path)
    rng = random.Random(key)
    picked: list[Path] = []
    names = sorted(groups)
    each, extra = divmod(count, len(names))
    for index, name in enumerate(names):
        take = each + (1 if index < extra else 0)
        picked += rng.sample(groups[name], min(take, len(groups[name])))
    return sorted(picked)


def spike_receipts() -> list[tuple[tuple[int, ...], ...]]:
    found = []
    for shard in sorted(SPIKE.glob("cord-dev-*/cord-dev-*.json")):
        for receipt in json.loads(shard.read_text())["receipts"]:
            fields = receipt["fields"]
            found.append(
                tuple(
                    tuple(fields[name]["truth"] or ())
                    for name in ("total", "subtotal", "tax", "service")
                )
            )
    return found


def cord_values(path: Path) -> tuple[tuple[int, ...], ...]:
    truth = json.loads(path.read_text())
    fields = truth["fields"]

    def minor(name: str) -> tuple[int, ...]:
        value = fields.get(name, {})
        if value.get("status") != "read" or not isinstance(value.get("value"), dict):
            return ()
        return (int(value["value"]["minor"]),)

    return (minor("total"), minor("subtotal"), minor("tax"), minor("serviceCharge"))


def public_sets() -> list[dict[str, object]]:
    items: list[dict[str, object]] = []
    for source, sizes in PUBLIC.items():
        for split, count in sizes.items():
            paths = imported(source, split)
            if source == "cord" and split == "test":
                paths = sorted(random.Random(f"{SEED}/cord/test").sample(paths, count))
            elif source == "fatura":
                paths = spread(paths, count, f"{SEED}/fatura/{split}")
            elif len(paths) != count:
                raise ValueError(
                    f"{source} {split}: {len(paths)} labels, wanted {count}"
                )
            items += [public_item(source, split, path) for path in paths]
    seen = spike_receipts()
    calibration = [
        item
        for item in items
        if item["source"] == "cord" and item["split"] == "calibration"
    ]
    matched: set[tuple[tuple[int, ...], ...]] = set()
    for item in calibration:
        values = cord_values(IMPORTED / "cord" / "calibration" / f"{item['id']}.json")
        if values in seen:
            item["look"] = "spike-1"
            item["fit"] = False
            matched.add(values)
    if matched != set(seen):
        raise ValueError("a receipt of the spike matches no label of CORD's dev split")
    return items


def empty_places() -> list[dict[str, object]]:
    return [
        {
            "id": f"{source}-{number:02d}",
            "source": source,
            "split": "test",
            "state": "empty",
        }
        for source, count in EMPTY.items()
        for number in range(1, count + 1)
    ]


def item_hash(item: dict[str, object]) -> str:
    return sha256(json.dumps(item, ensure_ascii=False, sort_keys=True).encode())


def all_sets(
    with_public: bool = True,
) -> tuple[list[dict[str, object]], dict[str, dict[str, object]]]:
    items, truths = generated_sets()
    damage_plan(items)
    if with_public:
        items += public_sets()
    items += empty_places()
    order = {name: index for index, name in enumerate(SPLIT_NAMES)}
    items.sort(
        key=lambda item: (
            order[str(item["split"])],
            str(item["source"]),
            str(item["id"]),
        )
    )
    return items, truths


def written_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
