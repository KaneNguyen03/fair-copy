import ast
import io
import re
import subprocess
import sys
import tokenize
from pathlib import Path

MESSAGE = (
    "Remove this comment and let names, types and structure say it. "
    "AGENTS.md lists the comments that may stay."
)
NOTEBOOK_MESSAGE = (
    "Notebooks are refused in this repository. AGENTS.md rule 2 lists the checked "
    "file types."
)
UNREADABLE_MESSAGE = (
    "Cannot check this file: save it as UTF-8 without a byte order mark, "
    "with valid syntax."
)
checked_suffixes = (".py", ".pyi", ".html", ".css", ".ipynb")

documentation_hosts = frozenset(
    {
        "developers.cloudflare.com",
        "developer.mozilla.org",
        "nodejs.org",
        "docs.npmjs.com",
        "www.typescriptlang.org",
        "eslint.org",
        "typescript-eslint.io",
        "prettier.io",
        "vitest.dev",
        "vite.dev",
        "react.dev",
        "docs.github.com",
        "docs.python.org",
        "peps.python.org",
        "docs.astral.sh",
        "docs.pytest.org",
        "www.rfc-editor.org",
        "datatracker.ietf.org",
    }
)
spdx_identifiers = ("MIT", "Apache-2.0")
copyright_holders = ("Kane Nguyen",)

link_on_host = re.compile(r"^https://([a-z0-9.-]+)/\S+$")
link_to_this_repository = re.compile(
    r"^https://github\.com/KaneNguyen03/fair-copy/(?:issues|pull)/\d+"
    r"(?:#(?:issuecomment|pullrequestreview)-\d+)?$"
)
copyright_line = re.compile(r"^Copyright (?:\(c\) )?\d{4}(?:-\d{4})? (.+)$")
licence_start = re.compile(r"^(?:SPDX-License-Identifier|Copyright)")
python_directive = re.compile(
    r"(?:noqa|pragma|nosec)(?![a-z])|type\s*:|coding[:=]|-\*-|pyre-|\w+\s*:\s*ignore"
    r"|(?:fmt|yapf|isort|ruff|flake8|mypy|pyright|pyrefly|(?<![a-z])ty"
    r"|pylint|pytype)\s*:",
    re.IGNORECASE,
)
not_prose = re.compile(r"#|\w:(?!//)")
markup_directive = re.compile(r"^(?:prettier-ignore|@license|@preserve)", re.IGNORECASE)

codes = r"[A-Z]+\d+(?:, [A-Z]+\d+)*"
justified_suppression = re.compile(
    rf"^# (?:noqa: {codes}|ruff: (?:ignore|disable)\[{codes}\]"
    r"|type: ignore\[[a-z-]+(?:, [a-z-]+)*\])  # (?P<reason>\S.*)$"
)
range_suppression_end = re.compile(rf"^# ruff: enable\[{codes}\]$")

html_comment = re.compile(r"<!--(?P<comment>.*?)-->", re.DOTALL)
css_string_or_comment = re.compile(
    r"""(?P<string>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|/\*(?P<comment>.*?)\*/""",
    re.DOTALL,
)

Definition = ast.FunctionDef | ast.AsyncFunctionDef | ast.ClassDef
literal_parts = (
    ast.Tuple,
    ast.List,
    ast.Set,
    ast.Dict,
    ast.BinOp,
    ast.UnaryOp,
    ast.BoolOp,
    ast.Compare,
    ast.Await,
    ast.Call,
    ast.Subscript,
    ast.Slice,
    ast.Starred,
    ast.keyword,
    ast.expr_context,
    ast.operator,
    ast.unaryop,
    ast.boolop,
    ast.cmpop,
)


def lines_of(text: str) -> list[str]:
    return [
        line
        for line in (re.sub(r"^[\s#*/]*", "", raw).rstrip() for raw in text.split("\n"))
        if line
    ]


def is_licence_line(line: str) -> bool:
    match = copyright_line.match(line)
    spdx_lines = {f"SPDX-License-Identifier: {name}" for name in spdx_identifiers}
    return line in spdx_lines or (
        match is not None and match.group(1) in copyright_holders
    )


def is_kept_licence(text: str, leading: bool) -> bool:
    return leading and all(is_licence_line(line) for line in lines_of(text))


def has_kept_link(text: str) -> bool:
    for token in text.split():
        host = link_on_host.match(token)
        if link_to_this_repository.match(token) or (
            host is not None and host.group(1) in documentation_hosts
        ):
            return True
    return False


def comment_kind(text: str, start: tuple[int, int]) -> str:
    lines = lines_of(text)
    if (start == (1, 0) and text.startswith("#!")) or python_directive.search(text):
        return "directive"
    if lines and licence_start.match(lines[0]):
        return "licence"
    return "plain"


def is_kept_comment(text: str, start: tuple[int, int], leading: bool) -> bool:
    kind = comment_kind(text, start)
    if kind == "directive":
        suppression = justified_suppression.match(text)
        if suppression is not None:
            reason = suppression.group("reason")
            return not (not_prose.search(reason) or python_directive.search(reason))
        return range_suppression_end.match(text) is not None
    if kind == "licence":
        return is_kept_licence(text, leading)
    return has_kept_link(text)


def is_kept_markup_comment(text: str, leading: bool) -> bool:
    lines = lines_of(text)
    if text.startswith("!"):
        return False
    if any(markup_directive.match(line) for line in lines):
        return False
    if lines and licence_start.match(lines[0]):
        return is_kept_licence(text, leading)
    return has_kept_link(text)


def is_test_module(filename: str) -> bool:
    path = Path(filename)
    return (
        path.name.startswith("test_")
        or path.name.endswith("_test.py")
        or path.name == "conftest.py"
        or "tests" in path.parts[:-1]
    )


def docstring_of(node: Definition) -> ast.stmt | None:
    first = node.body[0]
    if (
        isinstance(first, ast.Expr)
        and isinstance(first.value, ast.Constant)
        and isinstance(first.value.value, str)
        and first.value.value.strip()
    ):
        return first
    return None


def public_api_docstrings(tree: ast.Module) -> set[ast.stmt]:
    return {
        doc
        for node in tree.body
        if isinstance(node, Definition)
        and not node.name.startswith("_")
        and (doc := docstring_of(node)) is not None
    }


def is_literal_only(node: ast.AST) -> bool:
    if isinstance(node, ast.Constant | ast.JoinedStr):
        return True
    if isinstance(node, ast.Attribute):
        return is_literal_only(node.value)
    return isinstance(node, literal_parts) and all(
        is_literal_only(child) for child in ast.iter_child_nodes(node)
    )


def holds_text(node: ast.AST) -> bool:
    return any(
        isinstance(part, ast.JoinedStr)
        or (isinstance(part, ast.Constant) and isinstance(part.value, str | bytes))
        for part in ast.walk(node)
    )


def position(source: str, offset: int) -> tuple[int, int]:
    line_start = source.rfind("\n", 0, offset) + 1
    return source.count("\n", 0, offset) + 1, offset - line_start


def find_forbidden_markup(
    source: str, pattern: re.Pattern[str]
) -> list[tuple[int, int]]:
    found = []
    leading = True
    previous_end = 0
    for match in pattern.finditer(source):
        comment = match.group("comment")
        leading = leading and not source[previous_end : match.start()].strip()
        previous_end = match.end()
        if comment is None:
            leading = False
        elif not is_kept_markup_comment(comment, leading):
            found.append(position(source, match.start()))
    return found


def find_forbidden(source: str, filename: str) -> list[tuple[int, int]]:
    suffix = Path(filename).suffix
    if suffix == ".html":
        return find_forbidden_markup(source, html_comment)
    if suffix == ".css":
        return find_forbidden_markup(source, css_string_or_comment)
    tree = ast.parse(source, filename)
    allowed = set() if is_test_module(filename) else public_api_docstrings(tree)
    strings = [
        (node.lineno, node.col_offset)
        for node in ast.walk(tree)
        if isinstance(node, ast.Expr)
        and node not in allowed
        and holds_text(node.value)
        and is_literal_only(node.value)
    ]
    comments = []
    leading = True
    for token in tokenize.generate_tokens(io.StringIO(source).readline):
        if token.type == tokenize.COMMENT:
            if not is_kept_comment(token.string, token.start, leading):
                comments.append(token.start)
        elif token.type not in (tokenize.NL, tokenize.NEWLINE):
            leading = False
    return sorted(strings + comments)


def checked_files_in_repository() -> list[Path]:
    listing = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        check=True,
        capture_output=True,
        text=True,
        timeout=60,
    ).stdout
    return [
        Path(name)
        for name in listing.split("\0")
        if name.endswith(checked_suffixes) and Path(name).is_file()
    ]


def findings_for(path: Path) -> list[str]:
    if path.suffix == ".ipynb":
        return [f"{path}:1:1: {NOTEBOOK_MESSAGE}"]
    try:
        forbidden = find_forbidden(path.read_text(encoding="utf-8"), str(path))
    except (ValueError, SyntaxError, tokenize.TokenError) as error:
        return [f"{path}:1:1: {UNREADABLE_MESSAGE} {error}"]
    return [f"{path}:{line}:{column + 1}: {MESSAGE}" for line, column in forbidden]


def main(arguments: list[str]) -> int:
    paths = [Path(argument) for argument in arguments] or checked_files_in_repository()
    findings = [finding for path in paths for finding in findings_for(path)]
    for finding in findings:
        print(finding)
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
