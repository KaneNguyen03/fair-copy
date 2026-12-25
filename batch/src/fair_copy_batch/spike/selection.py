import re
from pathlib import PurePosixPath

FATURA_POSITIONS = (1, 11, 21, 31, 41)
RECEIPTS = 20
fatura_name = re.compile(
    r"template[_ -]?(?P<template>\d+).*?instance[_ -]?(?P<instance>\d+)\.jpe?g$", re.I
)


def first_by_hash(hashes: list[str], count: int) -> list[int]:
    return sorted(range(len(hashes)), key=lambda index: hashes[index])[:count]


def fatura_pages(names: list[str]) -> list[str]:
    instances: dict[int, list[tuple[int, str]]] = {}
    for name in names:
        path = PurePosixPath(name)
        if any("colo" in part.lower() for part in path.parts[:-1]):
            continue
        match = fatura_name.search(path.name)
        if match:
            instances.setdefault(int(match["template"]), []).append(
                (int(match["instance"]), name)
            )
    templates = sorted(instances)
    if len(templates) < max(FATURA_POSITIONS):
        raise ValueError(f"found {len(templates)} FATURA templates")
    return [min(instances[templates[position - 1]])[1] for position in FATURA_POSITIONS]
