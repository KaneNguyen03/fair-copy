import re
import sys
from pathlib import Path

frame = re.compile(
    r'^\s*File "(?P<file>[^"]+)", line (?P<line>\d+), in (?P<function>[\w<>]+)\s*$'
)
error = re.compile(
    r"^(?P<kind>[A-Za-z_][\w.]*(?:Error|Exception|Exit|Interrupt))"
    r"(?::\s?(?P<message>.*))?$"
)
own_message = re.compile(
    r"^(?:llama-server [\w ./]{0,80}"
    r"|PaddleOCR returned [\w ]{0,60}"
    r"|no pinned hash for [\w./-]{1,120}"
    r"|[\w./-]{1,120} (?:is missing or )?does not match its pinned hash"
    r"|found \d+ FATURA templates"
    r"|results refused by the sanitizer: \d+"
    r"|\d+ texts would leave the runner, first at \$[\w.\[\]-]*: a (?:text|name) that"
    r" may not leave the runner)$"
)


def summary(log: str) -> list[str]:
    lines = []
    for raw in log.splitlines():
        if match := frame.match(raw):
            place = f"{Path(match['file']).name}:{match['line']}"
            lines.append(f"  at {place} in {match['function']}")
        elif match := error.match(raw.strip()):
            message = match["message"] or ""
            shown = message if own_message.match(message) else "(message withheld)"
            lines.append(f"{match['kind']}: {shown}")
    return lines[-40:]


def main(arguments: list[str]) -> int:
    for line in summary(Path(arguments[0]).read_text(errors="replace")):
        print(line)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
