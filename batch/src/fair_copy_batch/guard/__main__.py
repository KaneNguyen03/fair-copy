import sys
from pathlib import Path

from fair_copy_batch.guard.door import let_in, read_in
from fair_copy_batch.guard.header import kind_of
from fair_copy_batch.guard.pdf import opened
from fair_copy_batch.guard.rules import OwnFaultError, RefusedFile


def told_of(path: Path) -> list[str]:
    source = read_in(path)
    if kind_of(source) != "pdf":
        let_in(source)
        return ["passes, a picture"]
    found = opened(source)
    return [
        f"passes, a PDF of {len(found.pages)} pages",
        *(
            f"page {one.page + 1}: {one.characters} characters {one.what}"
            for one in found.hidden
        ),
    ]


def main(arguments: list[str]) -> int:
    if len(arguments) != 1:
        print("python -m fair_copy_batch.guard <file>")
        return 2
    try:
        print("\n".join(told_of(Path(arguments[0]))))
    except RefusedFile as refusal:
        print(refusal)
        return 1
    except OwnFaultError as fault:
        print(f"the guard itself failed: {fault}")
        return 3
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
