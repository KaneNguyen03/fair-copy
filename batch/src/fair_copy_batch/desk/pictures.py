import json
from collections.abc import Iterator
from pathlib import Path

import cv2
import numpy as np
from numpy.typing import NDArray

from fair_copy_batch.guard.door import let_in
from fair_copy_batch.reader.pictures import generated_pictures
from fair_copy_batch.reader.stored import ROOT, sha256

Picture = NDArray[np.uint8]
Item = dict[str, object]
FOLDER = Path("site/public/papers")
ALLOWED = Path("tools/allowed_media.json")
LONGEST = 1600
SMALL = 480
QUALITY = 70
LICENCES = {"generated": "MIT", "FATURA": "CC-BY-4.0"}


class WrongPage(Exception):
    pass


def fatura_file(identifier: str) -> str:
    _, template, instance = identifier.split("-")
    return f"Template{int(template)}_Instance{int(instance)}.jpg"


def is_fatura(identifier: str) -> bool:
    return identifier.startswith("fatura-")


def page_name(identifier: str, page: int) -> str:
    return f"{identifier}-{page}.{'jpg' if is_fatura(identifier) else 'webp'}"


def small_name(identifier: str) -> str:
    return f"{identifier}-small.webp"


def decoded(page: bytes) -> Picture:
    found = cv2.imdecode(np.frombuffer(page, np.uint8), cv2.IMREAD_COLOR)
    assert found is not None
    return np.asarray(found, np.uint8)


def smaller(picture: Picture, longest: int) -> Picture:
    height, width = picture.shape[:2]
    scale = longest / max(height, width)
    if scale >= 1:
        return picture
    size = (round(width * scale), round(height * scale))
    return np.asarray(cv2.resize(picture, size, interpolation=cv2.INTER_AREA), np.uint8)


def png(picture: Picture) -> bytes:
    done, packed = cv2.imencode(".png", picture)
    assert done
    return packed.tobytes()


def webp(picture: Picture, longest: int) -> bytes:
    done, packed = cv2.imencode(
        ".webp", smaller(picture, longest), [cv2.IMWRITE_WEBP_QUALITY, QUALITY]
    )
    assert done
    return packed.tobytes()


def files_of(identifier: str, pages: list[bytes]) -> Iterator[tuple[str, bytes]]:
    from_outside = is_fatura(identifier)
    opened = [decoded(let_in(page) if from_outside else page) for page in pages]
    for number, (page, picture) in enumerate(zip(pages, opened, strict=True), start=1):
        kept = page if from_outside else webp(picture, LONGEST)
        yield page_name(identifier, number), kept
    yield small_name(identifier), webp(opened[0], SMALL)


def held(identifier: str, pages: list[bytes], read: dict[str, list[str]]) -> None:
    if [sha256(page) for page in pages] != read[identifier]:
        message = f"{identifier} is not the page the readers read"
        raise WrongPage(message)


def listed(files: dict[str, bytes], before: list[Item]) -> list[Item]:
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
    return [
        *mine,
        *(one for one in before if not str(one["path"]).startswith(folder)),
    ]


def written(
    items: list[Item], fetched: Path, read: dict[str, list[str]], root: Path = ROOT
) -> dict[str, bytes]:
    ours = [item for item in items if item["source"] == "generated"]
    theirs = [
        (name, [(fetched / fatura_file(name)).read_bytes()])
        for name in (str(item["id"]) for item in items if item["source"] == "fatura")
    ]
    files: dict[str, bytes] = {}
    for identifier, pages in [*generated_pictures(ours), *theirs]:
        held(identifier, pages, read)
        files.update(files_of(identifier, pages))
    folder = root / FOLDER
    folder.mkdir(parents=True, exist_ok=True)
    for path in folder.iterdir():
        if path.name not in files:
            path.unlink()
    for name, data in files.items():
        (folder / name).write_bytes(data)
    allowed = root / ALLOWED
    entries = listed(files, json.loads(allowed.read_text()))
    allowed.write_text(json.dumps(entries, indent=2) + "\n")
    return files
