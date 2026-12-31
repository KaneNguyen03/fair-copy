from pathlib import Path

from fair_copy_batch.guard.rules import MEMORY, SECONDS

CHILD = Path(__file__).with_name("child.py")


def apart(
    task: str,
    kind: str,
    source: bytes,
    folder: Path,
    longest: int = 0,
    script: Path = CHILD,
    seconds: float = SECONDS,
    memory: int = MEMORY,
) -> dict[str, object]:
    raise NotImplementedError
