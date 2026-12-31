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
fault_of_the_guard = re.compile(
    r"\w*(?:Error|Fault)\b(?:: \[Errno \d+\]|: a drawn page could not be written)?"
    r"|the process with the limits ended by an error of its own"
)


def shown(kind: str, message: str) -> str:
    if own_message.match(message):
        return message
    fault = fault_of_the_guard.match(message)
    if kind.endswith(".OwnFaultError") and fault:
        return fault[0]
    return "(message withheld)"


def summary(log: str) -> list[str]:
    lines = []
    for raw in log.splitlines():
        if match := frame.match(raw):
            place = f"{Path(match['file']).name}:{match['line']}"
            lines.append(f"  at {place} in {match['function']}")
        elif match := error.match(raw.strip()):
            said = shown(match["kind"], match["message"] or "")
            lines.append(f"{match['kind']}: {said}")
    return lines[-40:]


def main(arguments: list[str]) -> int:
    for line in summary(Path(arguments[0]).read_text(errors="replace")):
        print(line)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
