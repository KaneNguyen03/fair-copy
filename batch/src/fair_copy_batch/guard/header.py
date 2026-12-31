from dataclasses import dataclass


@dataclass(frozen=True)
class Header:
    kind: str
    width: int
    height: int


def look(source: bytes) -> Header:
    raise NotImplementedError
