from dataclasses import dataclass


@dataclass(frozen=True)
class Found:
    page: int
    what: str
    characters: int
    box: tuple[float, float, float, float]


@dataclass(frozen=True)
class Opened:
    pages: tuple[bytes, ...]
    hidden: tuple[Found, ...]


def opened(source: bytes) -> Opened:
    raise NotImplementedError
