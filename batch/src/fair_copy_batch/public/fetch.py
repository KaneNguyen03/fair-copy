import hashlib
import json
import re
import zlib
from datetime import date
from pathlib import Path

from fair_copy_batch.public.archive import (
    MOST_UNPACKED,
    Member,
    end_record,
    members,
    outside,
    spans,
    unpacked,
)
from fair_copy_batch.public.parquet import column_chunks, footer_length, strings
from fair_copy_batch.public.web import Client, Refused

CORD_DATASET = "naver-clova-ix/cord-v2"
CORD_REVISION = "7f0115a4b758a71d6473b8d085751692da2fef98"
CORD_INFO = f"https://huggingface.co/api/datasets/{CORD_DATASET}?blobs=true"
CORD_FILE = f"https://huggingface.co/datasets/{CORD_DATASET}/resolve/{CORD_REVISION}/"
CORD_SPLITS = {"train": 800, "validation": 100, "test": 100}
CORD_COLUMN = "ground_truth"
CORD_KEPT = ("gt_parse", "meta", "valid_line")
PARQUET = "application/octet-stream"

FATURA_URL = "https://zenodo.org/api/records/10371464/files/FATURA2.zip/content"
FATURA_SIZE = 690717658
FATURA_MD5 = "4c9404462f22c5241eb1a290a02eb2a2"
FATURA_FOLDER = "invoices_dataset_final/"
FATURA_WANTED = re.compile(
    r"invoices_dataset_final/Annotations/Original_Format/Template\d+_Instance\d+\.json"
)
FATURA_IMAGES = "invoices_dataset_final/images/"
FATURA_TAIL = 65536
FATURA_SPAN = 4_000_000


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def canonical(value: object) -> bytes:
    return json.dumps(
        value, ensure_ascii=False, sort_keys=True, separators=(",", ":")
    ).encode()


def matches(
    kept: dict[str, object] | None, data: bytes, what: str, size: str = "size"
) -> None:
    if kept is None:
        return
    if kept[size] != len(data) or kept["sha256"] != sha256(data):
        message = (
            f"{what} differs from the manifest: {len(data)} bytes, sha256"
            f" {sha256(data)}, where the manifest holds {kept[size]} bytes,"
            f" {kept['sha256']}"
        )
        raise Refused(message)


def intact(target: Path, member: Member) -> bool:
    if not target.is_file():
        return False
    body = target.read_bytes()
    return len(body) == member.size and zlib.crc32(body) == member.crc


def cord_files(info: dict[str, object]) -> dict[str, list[tuple[str, int, str]]]:
    if info.get("sha") != CORD_REVISION:
        message = f"CORD's dataset is now at {info.get('sha')}, not {CORD_REVISION}"
        raise Refused(message)
    siblings = info.get("siblings")
    assert isinstance(siblings, list)
    found: dict[str, list[tuple[str, int, str]]] = {split: [] for split in CORD_SPLITS}
    for sibling in siblings:
        name = sibling["rfilename"]
        split = name.removeprefix("data/").split("-", 1)[0]
        if name.endswith(".parquet") and split in found:
            found[split].append((name, sibling["size"], sibling["lfs"]["sha256"]))
    return {split: sorted(files) for split, files in found.items()}


def cord_labels(value: bytes | None, where: str) -> dict[str, object]:
    if value is None:
        message = f"{where} has no label"
        raise Refused(message)
    truth = json.loads(value)
    if not isinstance(truth, dict) or any(key not in truth for key in CORD_KEPT):
        message = f"{where} is not a CORD label"
        raise Refused(message)
    return {key: truth[key] for key in CORD_KEPT}


def fetch_cord(client: Client, root: Path, manifest: dict[str, object]) -> None:
    files = cord_files(json.loads(client.get(CORD_INFO, "application/json")))
    entry = manifest.setdefault(
        "cord", {"dataset": CORD_DATASET, "revision": CORD_REVISION, "files": []}
    )
    assert isinstance(entry, dict)
    known = {kept["path"]: kept for kept in entry["files"]}
    listed_now = sorted(
        (CORD_FILE + name, size, lfs)
        for listed in files.values()
        for name, size, lfs in listed
    )
    listed_before = sorted(
        (kept["url"], kept["size"], kept["lfsSha256"]) for kept in known.values()
    )
    if known and listed_now != listed_before:
        message = (
            f"CORD's list of files differs from the manifest: {len(listed_now)}"
            f" listed, {len(listed_before)} in the manifest"
        )
        raise Refused(message)
    kept_files = []
    for split, listed in files.items():
        rows_in_split = 0
        for number, (name, size, lfs) in enumerate(listed):
            path = root / "cord" / f"{split}-{number}.json"
            relative = path.relative_to(root.parent.parent).as_posix()
            kept = known.get(relative)
            url = CORD_FILE + name
            chunks: list[dict[str, object]] = []
            footer: dict[str, object] = {}
            if path.is_file():
                data = path.read_bytes()
            else:
                end = client.get(url, PARQUET, (size - 8, size - 1, size))
                length = footer_length(end)
                metadata = client.get(url, PARQUET, (size - 8 - length, size - 9, size))
                footer = {"length": length, "sha256": sha256(metadata)}
                matches(
                    kept and kept["metadata"],
                    metadata,
                    f"{relative}'s footer",
                    "length",
                )
                kept_chunks = kept["chunks"] if kept else []
                rows: list[object] = []
                for index, chunk in enumerate(column_chunks(metadata, CORD_COLUMN)):
                    raw = client.get(
                        url,
                        PARQUET,
                        (chunk.start, chunk.start + chunk.length - 1, size),
                    )
                    matches(
                        kept_chunks[index] if kept else None,
                        raw,
                        f"{relative}'s chunk {index}",
                        "length",
                    )
                    chunks.append(
                        {
                            "start": chunk.start,
                            "length": chunk.length,
                            "sha256": sha256(raw),
                        }
                    )
                    rows += [
                        {
                            "row": rows_in_split + len(rows) + index,
                            **cord_labels(value, f"{name} row {index}"),
                        }
                        for index, value in enumerate(strings(chunk, raw))
                    ]
                data = canonical(rows)
            matches(kept, data, relative, "bytes")
            count = len(json.loads(data))
            rows_in_split += count
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
            kept_files.append(
                kept
                or {
                    "path": relative,
                    "url": url,
                    "size": size,
                    "lfsSha256": lfs,
                    "metadata": footer,
                    "chunks": chunks,
                    "rows": count,
                    "bytes": len(data),
                    "sha256": sha256(data),
                    "fetched": date.today().isoformat(),
                }
            )
        if rows_in_split != CORD_SPLITS[split]:
            expected = CORD_SPLITS[split]
            message = f"CORD's {split} split holds {rows_in_split} rows, not {expected}"
            raise Refused(message)
    entry["files"] = kept_files


def fatura_members(
    client: Client, entry: dict[str, object]
) -> tuple[bytes, int, list[Member]]:
    tail_start = FATURA_SIZE - FATURA_TAIL
    tail = client.get(
        FATURA_URL,
        "application/octet-stream",
        (tail_start, FATURA_SIZE - 1, FATURA_SIZE),
    )
    count, size, offset = end_record(tail)
    directory = client.get(
        FATURA_URL,
        "application/octet-stream",
        (offset, offset + size - 1, FATURA_SIZE),
    )
    pinned = entry.get("directory")
    assert pinned is None or isinstance(pinned, dict)
    matches(pinned, directory, "FATURA's central directory")
    everything = members(directory)
    if len(everything) != count:
        message = f"FATURA's directory lists {len(everything)} files, not {count}"
        raise Refused(message)
    strays = [
        member.name for member in everything if outside(member.name, FATURA_FOLDER)
    ]
    if strays:
        message = f"FATURA's archive holds a path outside its folder: {strays[0]}"
        raise Refused(message)
    return directory, offset, everything


def fetch_fatura(client: Client, root: Path, manifest: dict[str, object]) -> None:
    entry = manifest.setdefault(
        "fatura", {"url": FATURA_URL, "size": FATURA_SIZE, "md5": FATURA_MD5}
    )
    assert isinstance(entry, dict)
    pinned = entry.get("directory")
    directory, offset, everything = fatura_members(client, entry)
    chosen = [member for member in everything if FATURA_WANTED.fullmatch(member.name)]
    folder = root / "fatura"
    folder.mkdir(parents=True, exist_ok=True)
    known = {span["offset"]: span for span in entry.get("spans", [])}
    kept_spans = []
    for first, last, inside in spans(chosen, everything, offset, FATURA_SPAN):
        targets = [folder / member.name.rsplit("/", 1)[1] for member in inside]
        if not all(map(intact, targets, inside)):
            data = client.get(
                FATURA_URL, "application/octet-stream", (first, last, FATURA_SIZE)
            )
            matches(known.get(first), data, f"FATURA's bytes {first}-{last}", "length")
            for member, target in zip(inside, targets, strict=True):
                most = member.size if pinned else MOST_UNPACKED
                target.write_bytes(unpacked(first, data, member, most))
            sha = sha256(data)
        else:
            sha = str(known[first]["sha256"]) if first in known else ""
        kept_spans.append(
            {
                "offset": first,
                "length": last - first + 1,
                "files": len(inside),
                "sha256": sha,
            }
        )
    listing = "\n".join(
        f"{member.name} {member.crc:08x} {member.size}" for member in chosen
    ).encode()
    entry.update(
        {
            "directory": {
                "offset": offset,
                "size": len(directory),
                "sha256": sha256(directory),
            },
            "spans": kept_spans,
            "files": {"count": len(chosen), "sha256": sha256(listing)},
            "fetched": entry.get("fetched", date.today().isoformat()),
        }
    )


def fetch_fatura_pictures(
    client: Client, root: Path, manifest: dict[str, object], names: list[str]
) -> None:
    entry = manifest["fatura"]
    assert isinstance(entry, dict)
    _, offset, everything = fatura_members(client, entry)
    wanted = {FATURA_IMAGES + name for name in names}
    chosen = [member for member in everything if member.name in wanted]
    if len(chosen) != len(wanted):
        message = f"FATURA's archive holds {len(chosen)} of {len(wanted)} pictures"
        raise Refused(message)
    folder = root / "fatura-pictures"
    folder.mkdir(parents=True, exist_ok=True)
    kept = {picture["path"]: picture for picture in entry.get("pictures", [])}
    for first, last, inside in spans(chosen, everything, offset, 0):
        for member in inside:
            target = folder / member.name.rsplit("/", 1)[1]
            if not intact(target, member):
                data = client.get(
                    FATURA_URL, "application/octet-stream", (first, last, FATURA_SIZE)
                )
                target.write_bytes(unpacked(first, data, member, member.size))
            body = target.read_bytes()
            matches(kept.get(member.name), body, member.name, "bytes")
            kept.setdefault(
                member.name,
                {
                    "path": member.name,
                    "offset": first,
                    "length": last - first + 1,
                    "bytes": len(body),
                    "sha256": sha256(body),
                    "fetched": date.today().isoformat(),
                },
            )
    entry["pictures"] = [kept[path] for path in sorted(kept)]
