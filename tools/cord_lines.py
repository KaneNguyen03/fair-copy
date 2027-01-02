import hashlib
import json
import re
import secrets
import subprocess
import sys
import unicodedata
from pathlib import Path

from privacy_gate import repository_files

LIST = Path("tools/cord_lines.json")
CORD = Path("data/fetched/cord")
SHORTEST = 16
FEWEST_LETTERS = 10
FEWEST_WORDS = 3
FEWEST_LETTER_WORDS = 2
LONGEST_FILE = 5_000_000


def normalised(text: str) -> str:
    folded = unicodedata.normalize("NFKC", text).casefold()
    return " ".join(re.sub(r"[^\w]+|_", " ", folded).split())


def long_enough(line: str) -> bool:
    words = line.split()
    return (
        len(line) >= SHORTEST
        and len(words) >= FEWEST_WORDS
        and sum(any(char.isalpha() for char in word) for word in words)
        >= FEWEST_LETTER_WORDS
        and sum(char.isalpha() for char in line) >= FEWEST_LETTERS
    )


def digest(salt: str, line: str) -> str:
    return hashlib.sha256(f"{salt}\n{line}".encode()).hexdigest()[:16]


def receipt_lines(row: dict[str, object]) -> set[str]:
    found = set()
    printed: dict[int, list[str]] = {}
    lines = row["valid_line"]
    assert isinstance(lines, list)
    for line in lines:
        words = line["words"]
        found.add(normalised(" ".join(str(word["text"]) for word in words)))
        for word in words:
            printed.setdefault(int(word["row_id"]), []).append(str(word["text"]))
    found |= {normalised(" ".join(words)) for words in printed.values()}
    return {line for line in found if long_enough(line)}


def build(folder: Path) -> dict[str, object]:
    salt = secrets.token_hex(16)
    lines: set[str] = set()
    for path in sorted(folder.glob("*.json")):
        for row in json.loads(path.read_text(encoding="utf-8")):
            lines |= receipt_lines(row)
    counts = [len(line.split()) for line in lines]
    return {
        "salt": salt,
        "words": [min(counts, default=FEWEST_WORDS), max(counts, default=FEWEST_WORDS)],
        "starts": sorted({digest(salt, " ".join(line.split()[:2])) for line in lines}),
        "hashes": sorted({digest(salt, line) for line in lines}),
    }


Kept = tuple[str, int, int, frozenset[str], frozenset[str]]


def loaded(text: str) -> Kept:
    kept = json.loads(text)
    fewest, most = kept["words"]
    return (
        str(kept["salt"]),
        int(fewest),
        int(most),
        frozenset(kept["starts"]),
        frozenset(kept["hashes"]),
    )


def windows(text: str, kept: Kept) -> set[str]:
    salt, fewest, most, starts, _ = kept
    found = set()
    for raw in text.splitlines():
        words = normalised(raw).split()
        for start in range(len(words) - 1):
            if digest(salt, f"{words[start]} {words[start + 1]}") not in starts:
                continue
            for size in range(fewest, most + 1):
                window = " ".join(words[start : start + size])
                if start + size <= len(words) and long_enough(window):
                    found.add(window)
    return found


def lines_found(text: str, kept: Kept) -> int:
    salt, _, _, _, hashes = kept
    return sum(digest(salt, window) in hashes for window in windows(text, kept))


def findings(root: Path, kept: Kept) -> list[str]:
    found = []
    for name in repository_files(root):
        path = root / name
        if name == LIST or path.stat().st_size > LONGEST_FILE:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        count = lines_found(text, kept)
        if count:
            found.append(f"{name}: {count} line(s) of a CORD receipt")
    message = subprocess.run(
        ["git", "log", "-1", "--format=%B"],
        cwd=root,
        capture_output=True,
        text=True,
        check=False,
    ).stdout
    count = lines_found(message, kept)
    if count:
        found.append(f"the last commit message: {count} line(s) of a CORD receipt")
    return found


def main(arguments: list[str]) -> int:
    root = Path.cwd()
    if arguments == ["--build"]:
        (root / LIST).write_text(json.dumps(build(root / CORD), indent=1) + "\n")
        return 0
    kept = loaded((root / LIST).read_text(encoding="utf-8"))
    if arguments == ["--stdin"]:
        count = lines_found(sys.stdin.read(), kept)
        print(f"{count} line(s) of a CORD receipt" if count else "no line of CORD")
        return 1 if count else 0
    found = findings(root, kept)
    for line in found:
        print(f"refused, {line}: no text line of a CORD label may be committed")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
