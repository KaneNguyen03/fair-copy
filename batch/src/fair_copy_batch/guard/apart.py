import json
import os
import subprocess
import sys
from pathlib import Path

from fair_copy_batch.guard.rules import (
    DRAWN_AT,
    LEAST_CONTRAST,
    LEAST_POINTS,
    MEMORY,
    MOST_PAGES,
    MOST_PIXELS,
    MOST_SIDE,
    SECONDS,
    OwnFaultError,
    RefusedFile,
    Word,
)

CHILD = Path(__file__).with_name("child.py")
ONE_THREAD = {"OPENBLAS_NUM_THREADS": "1", "OMP_NUM_THREADS": "1"}
NO_ANSWER = 74


def ending(code: int) -> str:
    return f"signal {-code}" if code < 0 else f"exit {code}"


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
    path, said = folder / "source", folder / "said.json"
    path.write_bytes(source)
    said.unlink(missing_ok=True)
    given = {
        "task": task,
        "kind": kind,
        "source": str(path),
        "said": str(said),
        "folder": str(folder),
        "longest": longest,
        "memory": memory,
        "most pages": MOST_PAGES,
        "most pixels": MOST_PIXELS,
        "most side": MOST_SIDE,
        "no answer": NO_ANSWER,
        "drawn at": DRAWN_AT,
        "least points": LEAST_POINTS,
        "contrast": LEAST_CONTRAST,
    }
    try:
        done = subprocess.run(
            [sys.executable, "-I", str(script), json.dumps(given)],
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            env={"PATH": os.environ.get("PATH", ""), **ONE_THREAD},
            timeout=seconds,
            check=False,
        )
    except subprocess.TimeoutExpired as error:
        raise RefusedFile(Word.TOO_LONG, f"{seconds:g} seconds") from error
    if done.returncode == NO_ANSWER:
        raise OwnFaultError("the process with the limits could not write its answer")
    if done.returncode != 0 or not said.is_file():
        raise RefusedFile(Word.DIED, ending(done.returncode))
    answer = json.loads(said.read_text())
    assert isinstance(answer, dict)
    if "fault" in answer:
        raise OwnFaultError(answer["fault"])
    if "word" in answer:
        raise RefusedFile(Word(answer["word"]), str(answer.get("detail", "")))
    return answer
