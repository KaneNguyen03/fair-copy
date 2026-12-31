from pathlib import Path

from fair_copy_batch.guard.apart import CHILD


def read_in(path: Path) -> bytes:
    raise NotImplementedError


def let_in(source: bytes, script: Path = CHILD) -> bytes:
    raise NotImplementedError


def normalised(source: bytes, longest: int) -> bytes:
    raise NotImplementedError
