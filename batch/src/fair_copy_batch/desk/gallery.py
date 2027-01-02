import json
import sys
from collections import defaultdict
from pathlib import Path

from fair_copy_batch.damage.document import Base, damage
from fair_copy_batch.damage.kinds import KINDS, LEVELS
from fair_copy_batch.desk.command import PICTURES, one_a_line, pictures_read, words
from fair_copy_batch.desk.pictures import (
    LICENCES,
    Picture,
    decoded,
    fatura_file,
    files_of,
    held,
    is_fatura,
    page_name,
    png,
    smaller,
    webp,
)
from fair_copy_batch.desk.places import Line, Place, Read, edges_of, line_of
from fair_copy_batch.desk.walk import PAPER, item, page
from fair_copy_batch.guard.door import let_in
from fair_copy_batch.mapper.words import Word
from fair_copy_batch.public.command import FETCHED, MANIFEST
from fair_copy_batch.public.fetch import fetch_fatura_pictures
from fair_copy_batch.public.web import Client, Refused
from fair_copy_batch.reader.pictures import damaged, generated_pictures, papers_of
from fair_copy_batch.reader.runs import saved
from fair_copy_batch.reader.stored import ROOT, sha256

Item = dict[str, object]
Files = dict[str, bytes]
SITE = ROOT / "site" / "src" / "gallery"
WRONG = SITE / "wrong.json"
CUTS = SITE / "cuts.json"
DAMAGE = SITE / "damage.json"
FOLDER = Path("site/public/gallery")
ALLOWED = Path("tools/allowed_media.json")
THUMB = 400
WHOLE_PAGE: list[float] = [0, 0, 1, 1]
PRINTED: list[float] = [0, 0, 1, 0.48]
DETAIL: list[float] = [0.8, 0.392, 0.15, 0.072]
PARTS = {"stain": WHOLE_PAGE, "shadow": WHOLE_PAGE, "blur": DETAIL}
LARGE = 960
LEAST_WIDTH = 0.5
ROOM_ASIDE = 0.08
ROOM_ABOVE = 0.03
ROOM_IN_BOX = 0.1


def wrong() -> list[Item]:
    papers: list[Item] = json.loads(WRONG.read_text(encoding="utf-8"))["papers"]
    return papers


def measured(name: str, data: bytes) -> Item:
    height, width = decoded(data).shape[:2]
    return {"picture": name, "width": width, "height": height}


def within(start: float, size: float) -> float:
    return min(max(0.0, start), 1 - size)


def cut_around(places: list[Place]) -> tuple[list[float], list[float]]:
    edges = [edges_of(corners) for _, *corners in places]
    left, top = min(one[0] for one in edges), min(one[1] for one in edges)
    right, bottom = max(one[2] for one in edges), max(one[3] for one in edges)
    width = min(1.0, max(LEAST_WIDTH, right - left + ROOM_ASIDE))
    height = min(1.0, bottom - top + 2 * ROOM_ABOVE)
    region = [
        within((left + right) / 2 - width / 2, width),
        within(top - ROOM_ABOVE, height),
        width,
        height,
    ]
    box = [
        (left - region[0]) / width,
        (top - region[1]) / height,
        (right - left) / width,
        (bottom - top) / height,
    ]
    return region, box


def places_of(read: Read, path: str) -> list[Place]:
    by_line: dict[Line, list[Word]] = defaultdict(list)
    for word in read.taken[path]:
        by_line[line_of(word)].append(word)
    return [read.place_on(line, by_line[line], ROOM_IN_BOX) for line in sorted(by_line)]


def cut_of(picture: Picture, region: list[float]) -> Picture:
    height, width = picture.shape[:2]
    left, top = round(region[0] * width), round(region[1] * height)
    right = round((region[0] + region[2]) * width)
    bottom = round((region[1] + region[3]) * height)
    return picture[top:bottom, left:right]


def pages_of_the_wrong(papers: dict[str, Item]) -> dict[str, bytes]:
    ids = [str(one["id"]) for one in wrong()]
    ours = [one for one in papers_of("calibration", "generated") if one["id"] in ids]
    found = {one: (pages[0], len(pages)) for one, pages in generated_pictures(ours)}
    for one in ids:
        if is_fatura(one):
            found[one] = ((PICTURES / fatura_file(one)).read_bytes(), 1)
    read = pictures_read(papers)
    for one, (first, count) in found.items():
        assert count == 1
        held(one, [first], read)
    return {one: found[one][0] for one in ids}


def cuts() -> tuple[Files, list[Item]]:
    papers = words()
    files: Files = {}
    found: list[Item] = []
    pages = pages_of_the_wrong(papers)
    for one in wrong():
        name = str(one["id"])
        read = Read(papers[name])
        region, box = cut_around(places_of(read, str(one["inA"])))
        source = pages[name]
        picture = decoded(let_in(source) if is_fatura(name) else source)
        whole, cut = page_name(name, 1), f"{name}-cut.webp"
        mine = {
            whole: dict(files_of(name, [source]))[whole],
            cut: webp(cut_of(picture, region), max(picture.shape[:2])),
        }
        files.update(mine)
        found.append(
            {
                "id": name,
                "page": measured(whole, mine[whole]),
                "cut": measured(cut, mine[cut]),
                "box": [round(edge, 4) for edge in box],
                "centre": [
                    round(region[0] + region[2] * (box[0] + box[2] / 2), 4),
                    round(region[1] + region[3] * (box[1] + box[3] / 2), 4),
                ],
            }
        )
    return files, found


def thumb(picture: Picture, part: list[float]) -> bytes:
    shown = cut_of(picture, part)
    height, width = shown.shape[:2]
    return webp(shown, round(THUMB * max(1, height / width)))


def both_sizes(picture: Picture, name: str, part: list[float]) -> tuple[Files, Item]:
    made = {
        "small": (f"{name}-small.webp", thumb(picture, part)),
        "large": (f"{name}.webp", webp(picture, LARGE)),
    }
    return dict(made.values()), {
        size: measured(file, data) for size, (file, data) in made.items()
    }


def surely_readable(record: Item) -> int:
    values = record["values"]
    assert isinstance(values, dict)
    return sum(not one["doubtful"] for one in values.values())


def one_paper_damaged(base: Base, read: str) -> tuple[Files, Item]:
    files, clean = both_sizes(base.pages[0], f"{base.id}-clean", PRINTED)
    pages: list[Item] = []
    values = 0
    for kind in KINDS:
        part = PARTS.get(kind, PRINTED)
        for level in LEVELS:
            made = damage(base, kind, level)
            name = f"{base.id}-{kind}-{level}"
            more, sizes = both_sizes(made.pages[0], name, part)
            files.update(more)
            held_values = made.record["values"]
            assert isinstance(held_values, dict)
            values = len(held_values)
            pages.append(
                {
                    "kind": kind,
                    "level": level,
                    **sizes,
                    "part": part,
                    "surely": surely_readable(made.record),
                    "isRead": sha256(png(made.pages[0])) == read,
                }
            )
    return files, {"id": base.id, "values": values, "clean": clean, "pages": pages}


def listed(files: Files, before: list[Item]) -> list[Item]:
    folder = f"{FOLDER.as_posix()}/"
    mine: list[Item] = [
        {
            "path": f"{folder}{name}",
            "sha256": sha256(data),
            "source": source,
            "licence": LICENCES[source],
        }
        for name, data in sorted(files.items())
        for source in ("FATURA" if is_fatura(name) else "generated",)
    ]
    is_mine = [str(one["path"]).startswith(folder) for one in before]
    at = is_mine.index(True) if any(is_mine) else len(before)
    others = [
        one for one, mine_before in zip(before, is_mine, strict=True) if not mine_before
    ]
    return [*others[:at], *mine, *others[at:]]


def text_of(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, indent=1) + "\n"


def made() -> tuple[Files, str, str]:
    ((_, base, _),) = damaged([item()])
    files, found = cuts()
    source = page()
    more, shown = one_paper_damaged(base, sha256(source))
    read = decoded(source)
    walked = {page_name(PAPER, 1): webp(read, max(smaller(read, 1600).shape[:2]))}
    return {**files, **more, **walked}, one_a_line(found), text_of(shown)


def pictures(root: Path = ROOT) -> Files:
    files, kept_cuts, kept_damage = made()
    folder = root / FOLDER
    folder.mkdir(parents=True, exist_ok=True)
    for gone in {one.name for one in folder.iterdir()} - set(files):
        (folder / gone).unlink()
    for name, data in files.items():
        (folder / name).write_bytes(data)
    saved(CUTS, kept_cuts)
    saved(DAMAGE, kept_damage)
    before = json.loads((root / ALLOWED).read_text())
    saved(root / ALLOWED, json.dumps(listed(files, before), indent=2) + "\n")
    return files


def fetch() -> None:
    manifest = json.loads(MANIFEST.read_text())
    names = [
        fatura_file(str(one["id"])) for one in wrong() if is_fatura(str(one["id"]))
    ]
    fetch_fatura_pictures(Client(), FETCHED, manifest, names)
    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")
    print(f"{len(names)} pictures of FATURA fetched; manifest written")


def main(arguments: list[str]) -> int:
    if arguments == ["fetch"]:
        try:
            fetch()
        except Refused as refusal:
            print(f"refused: {refusal}", file=sys.stderr)
            return 1
        return 0
    files = pictures()
    print(f"{len(files)} files, {sum(map(len, files.values()))} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
