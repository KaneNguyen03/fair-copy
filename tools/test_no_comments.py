import re
import subprocess
import sys
from pathlib import Path

import pytest
from no_comments import documentation_hosts, find_forbidden, main

repository = Path(__file__).resolve().parents[1]
narration = "# add one to the total\ntotal = 1\n"


def refused_lines(source: str, filename: str = "batch/src/probe.py") -> list[int]:
    return [line for line, _ in find_forbidden(source, filename)]


def run(*command: str, stdin: str | None = None) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        command,
        cwd=repository,
        input=stdin,
        capture_output=True,
        text=True,
        timeout=120,
    )


directives_before_narration = {
    "a file-level ruff noqa": "# ruff: noqa\n",
    "a file-level flake8 noqa": "# flake8: noqa\n",
    "a blanket noqa": "# noqa\n",
    "a file-level ruff ignore": "# ruff: file-ignore[F401]\n",
    "a range disable without a reason": "# ruff: disable[F401]\n",
    "a mypy ignore-errors pragma": "# mypy: ignore-errors\n",
    "a blanket type ignore": "# type: ignore\n",
}


@pytest.mark.parametrize(
    "directive",
    directives_before_narration.values(),
    ids=directives_before_narration.keys(),
)
def test_refuses_a_directive_and_still_reports_the_comment_after_it(
    directive: str,
) -> None:
    assert refused_lines(directive + narration) == [1, 2]


refused = {
    "narration": ("batch/src/probe.py", narration),
    "a banner": ("batch/src/probe.py", "# ===== helpers =====\ntotal = 1\n"),
    "commented-out code": ("batch/src/probe.py", "# total = 2\ntotal = 1\n"),
    "a trailing comment": ("batch/src/probe.py", "total = 1  # add one\n"),
    "a comment in a .pyi stub": ("batch/src/probe.pyi", "# narration\ntotal: int\n"),
    "a shebang": ("batch/src/probe.py", "#!/usr/bin/env python\ntotal = 1\n"),
    "a coding cookie": ("batch/src/probe.py", "# -*- coding: utf-8 -*-\ntotal = 1\n"),
    "type: ignore": ("batch/src/probe.py", "total: int = 'one'  # type: ignore\n"),
    "a type comment": ("batch/src/probe.py", "totals = []  # type: list[int]\n"),
    "mypy: ignore-errors": ("batch/src/probe.py", "# mypy: ignore-errors\ntotal = 1\n"),
    "type: ignore with a code and no reason": (
        "batch/src/probe.py",
        "total: int = 'one'  # type: ignore[assignment]\n",
    ),
    "fmt: skip": ("batch/src/probe.py", "total  =  1  # fmt: skip\n"),
    "fmt: off": ("batch/src/probe.py", "# fmt: off\ntotal  =  1\n# fmt: on\n"),
    "yapf: disable": ("batch/src/probe.py", "# yapf: disable\ntotal = 1\n"),
    "pragma: no cover": (
        "batch/src/probe.py",
        "def total() -> int:  # pragma: no cover\n    return 1\n",
    ),
    "isort: skip": ("batch/src/probe.py", "import os  # isort: skip\n"),
    "a pylint disable": ("batch/src/probe.py", "import os  # pylint: disable=W0611\n"),
    "a pyright ignore": ("batch/src/probe.py", "import os  # pyright: ignore\n"),
    "nosec": ("batch/src/probe.py", "import pickle  # nosec\n"),
    "a suppression without a reason": (
        "batch/src/probe.py",
        "import os  # noqa: F401\n",
    ),
    "a ruff ignore without a reason": (
        "batch/src/probe.py",
        "import os  # ruff: ignore[F401]\n",
    ),
    "a suppression with an ESLint-style reason": (
        "batch/src/probe.py",
        "import os  # noqa: F401 -- re-exported\n",
    ),
    "a suppression behind narration": (
        "batch/src/probe.py",
        "import os  # re-exported # noqa: F401  # reason\n",
    ),
    "ruff: enable with narration": (
        "batch/src/probe.py",
        "# ruff: enable[F401] the loop below is slow\ntotal = 1\n",
    ),
    "ruff: enable with a reason": (
        "batch/src/probe.py",
        "# ruff: enable[F401]  # narration\ntotal = 1\n",
    ),
    "a licence after code": (
        "batch/src/probe.py",
        "total = 1\n# SPDX-License-Identifier: MIT\n",
    ),
    "narration starting with Copyright": (
        "batch/src/probe.py",
        "# Copyright aside, this loop is slow\ntotal = 1\n",
    ),
    "a link to another host": (
        "batch/src/probe.py",
        "# slow, see https://example.com/page\ntotal = 1\n",
    ),
    "an allowed host inside another link": (
        "batch/src/probe.py",
        "# see https://example.com/?u=https://docs.python.org/3/\ntotal = 1\n",
    ),
    "an allowed link that is not a whole token": (
        "batch/src/probe.py",
        "# slow (https://docs.python.org/3/library/)\ntotal = 1\n",
    ),
    "a look-alike host": (
        "batch/src/probe.py",
        "# https://docs.python.org.example.com/3/\ntotal = 1\n",
    ),
    "an allowed host as user information": (
        "batch/src/probe.py",
        "# https://docs.python.org@example.com/3/\ntotal = 1\n",
    ),
    "a plain http link": (
        "batch/src/probe.py",
        "# http://docs.python.org/3/\ntotal = 1\n",
    ),
    "a bare host": ("batch/src/probe.py", "# https://docs.python.org/\ntotal = 1\n"),
    "an issue in another repository": (
        "batch/src/probe.py",
        "# TODO fix later https://github.com/someone/else/issues/1\ntotal = 1\n",
    ),
    "a file link in this repository": (
        "batch/src/probe.py",
        "# https://github.com/KaneNguyen03/fair-copy/blob/main/README.md\ntotal = 1\n",
    ),
    "a link inside commented-out code": (
        "batch/src/probe.py",
        '# api = "https://developers.cloudflare.com/api"\ntotal = 1\n',
    ),
    "a docstring on a private function": (
        "batch/src/probe.py",
        'def _add(n: int) -> int:\n    """Add one."""\n    return n + 1\n',
    ),
    "a module docstring": ("batch/src/probe.py", '"""Totals."""\ntotal = 1\n'),
    "a docstring on a nested function": (
        "batch/src/probe.py",
        "def add(n: int) -> int:\n"
        "    def inner() -> int:\n"
        '        """Inner."""\n'
        "        return n\n"
        "    return inner()\n",
    ),
    "a docstring on a method": (
        "batch/src/probe.py",
        "class Total:\n"
        "    def add(self, n: int) -> int:\n"
        '        """Add a count."""\n'
        "        return n\n",
    ),
    "a docstring on a dunder method": (
        "batch/src/probe.py",
        'class Total:\n    def __init__(self) -> None:\n        """Make."""\n',
    ),
    "a docstring in a test module": (
        "batch/tests/test_probe.py",
        'def test_adds() -> None:\n    """Adds."""\n',
    ),
    "an empty docstring": (
        "batch/src/probe.py",
        'def add(n: int) -> int:\n    """ """\n    return n\n',
    ),
}


@pytest.mark.parametrize(("filename", "source"), refused.values(), ids=refused.keys())
def test_refuses(filename: str, source: str) -> None:
    assert refused_lines(source, filename) != []


refused_with_an_allowed_link = {
    "a blanket noqa": "import os  # noqa https://docs.astral.sh/ruff/linter/\n",
    "a file-level ruff noqa": "# ruff: noqa https://docs.astral.sh/ruff/linter/\n",
    "type: ignore": (
        "total: int = 'one'  # type: ignore https://docs.python.org/3/library/\n"
    ),
    "mypy: ignore-errors": "# mypy: ignore-errors https://docs.python.org/3/\n",
    "fmt: off": "# fmt: off https://docs.astral.sh/ruff/formatter/\n",
    "fmt: skip": "total  =  1  # fmt: skip https://docs.astral.sh/ruff/formatter/\n",
    "pragma: no cover": "total = 1  # pragma: no cover https://docs.pytest.org/en/\n",
    "isort: skip": "import os  # isort: skip https://docs.astral.sh/ruff/linter/\n",
    "a shebang": "#!/usr/bin/env python https://docs.python.org/3/using/unix.html\n",
    "a coding cookie": "# -*- coding: utf-8 -*- https://peps.python.org/pep-0263/\n",
    "NOQA": "import os  # NOQA https://docs.astral.sh/ruff/linter/\n",
    "NoQa with codes and a reason": "import os  # NoQa: F401  # re-exported\n",
    "TYPE: IGNORE": (
        "total: int = 'one'  # TYPE: IGNORE https://docs.python.org/3/library/\n"
    ),
    "Type: Ignore with a code and a reason": (
        "total: int = 'one'  # Type: Ignore[assignment]  # the stub is wrong\n"
    ),
    "PRAGMA: NO COVER": "total = 1  # PRAGMA: NO COVER https://docs.pytest.org/en/\n",
    "Pragma: No Cover": "total = 1  # Pragma: No Cover https://docs.pytest.org/en/\n",
    "FMT: OFF": "# FMT: OFF https://docs.astral.sh/ruff/formatter/\n",
    "Fmt: Skip": "total  =  1  # Fmt: Skip https://docs.astral.sh/ruff/formatter/\n",
    "RUFF: NOQA": "# RUFF: NOQA https://docs.astral.sh/ruff/linter/\n",
    "Ruff: Ignore with a code and a reason": "import os  # Ruff: Ignore[F401]  # why\n",
    "ISORT: SKIP": "import os  # ISORT: SKIP https://docs.astral.sh/ruff/linter/\n",
    "ty: ignore": (
        "total = 1  # ty: ignore[unused-ignore-comment] https://docs.astral.sh/ty/\n"
    ),
    "pyrefly: ignore": "total = 1  # pyrefly: ignore https://docs.python.org/3/\n",
    "basedpyright: ignore": (
        "total = 1  # basedpyright: ignore https://docs.python.org/3/\n"
    ),
    "Ty: Ignore": "total = 1  # Ty: Ignore https://docs.astral.sh/ty/\n",
    "PYREFLY: IGNORE": "total = 1  # PYREFLY: IGNORE https://docs.python.org/3/\n",
    "BasedPyright: Ignore": (
        "total = 1  # BasedPyright: Ignore https://docs.python.org/3/\n"
    ),
    "any other word followed by : ignore": (
        "total = 1  # zuban: ignore https://docs.python.org/3/\n"
    ),
    "ty: a file-level setting": "# ty: strict https://docs.astral.sh/ty/\ntotal = 1\n",
    "isort: skip glued to a word": (
        "import sys  # keep_isort: skip https://docs.astral.sh/ruff/linter/\n"
        "import os\n"
    ),
}

reasons_holding_a_directive = {
    "isort: skip_file": (
        "import sys  # noqa: F401  # isort: skip_file\n"
        "import os  # noqa: F401  # reason\n"
    ),
    "fmt: skip": "import os,sys  # noqa: E401, F401, I001  # fmt: skip\n",
    "a file-level ruff: noqa": "# noqa: E501  # ruff: noqa: F401\nimport os\n",
    "noqa": "import os  # noqa: F401  # noqa\n",
    "pragma: no cover": "import os  # noqa: F401  # pragma: no cover\n",
    "nosec": "import os  # noqa: F401  # nosec\n",
    "noqa after a type ignore": (
        "total: int = 'one'  # type: ignore[assignment]  # noqa: E501\n"
    ),
    "type: ignore after a noqa": (
        "total: int = 'one'  # noqa: E501  # type: ignore[assignment]\n"
    ),
    "ty: ignore after a ruff ignore": (
        "import os  # ruff: ignore[F401]  # ty: ignore[unresolved-import]\n"
    ),
    "fmt: skip after prose": "import os  # noqa: F401  # re-exported # fmt: skip\n",
    "ISORT: SKIP_FILE in upper case": ("import os  # noqa: F401  # ISORT: SKIP_FILE\n"),
    "isort: skip_file glued to a word": (
        "import sys  # noqa: F401  # reexported_isort: skip_file\n"
        "import os  # noqa: F401  # reason\n"
    ),
    "isort:skip_file glued to a digit": (
        "import sys  # noqa: F401  # 2isort:skip_file\n"
        "import os  # noqa: F401  # reason\n"
    ),
    "isort: skip glued to a word": (
        "import sys  # noqa: F401  # keep_isort: skip\n"
        "import os  # noqa: F401  # reason\n"
    ),
    "isort: skip_file glued to a letter": (
        "import sys  # noqa: F401  # reasonisort: skip_file\n"
        "import os  # noqa: F401  # reason\n"
    ),
    "fmt: skip glued to a word": (
        "import os,sys  # noqa: E401, F401, I001  # kept_fmt: skip\n"
    ),
    "a colon after a word": "import os  # noqa: F401  # re-exported, see: the jobs\n",
    "pragma glued to a digit": "import os  # noqa: F401  # 3pragma no cover\n",
}


@pytest.mark.parametrize(
    "source",
    reasons_holding_a_directive.values(),
    ids=reasons_holding_a_directive.keys(),
)
def test_refuses_a_suppression_whose_reason_is_or_holds_a_directive(
    source: str,
) -> None:
    assert 1 in refused_lines(source)


honest_reasons = {
    "pragmatic": "a pragmatic re-export for the batch jobs",
    "the word type": "the type of export the batch jobs need",
    "the word format": "re-exported so the format stays stable",
    "words ending in ty": "kept for the quantity and city fields",
    "a link in prose": "see https://docs.astral.sh/ruff/linter/ for the rule",
}


@pytest.mark.parametrize("reason", honest_reasons.values(), ids=honest_reasons.keys())
def test_keeps_a_suppression_with_an_honest_reason(reason: str) -> None:
    assert refused_lines(f"import os  # noqa: F401  # {reason}\n") == []


@pytest.mark.parametrize(
    "source",
    refused_with_an_allowed_link.values(),
    ids=refused_with_an_allowed_link.keys(),
)
def test_refuses_even_when_it_carries_an_allowed_link(source: str) -> None:
    assert 1 in refused_lines(source)


refused_as_a_licence = {
    "narration after a copyright year": (
        "# Copyright 2026 the retry below waits because the vendor API is flaky\n"
        "total = 1\n",
        [1],
    ),
    "two copyright lines of narration": (
        "# Copyright 2026 the retry below waits\n"
        "# Copyright 2026 because the vendor API is flaky\n"
        "total = 1\n",
        [1, 2],
    ),
    "narration as SPDX terms": (
        "# SPDX-License-Identifier: retries-three-times AND backs-off OR gives-up\n"
        "total = 1\n",
        [1],
    ),
    "narration after an SPDX identifier": (
        "# SPDX-License-Identifier: MIT and this loop is slow\ntotal = 1\n",
        [1],
    ),
    "narration after the holder": (
        "# Copyright (c) 2026 Kane Nguyen, this loop is slow\ntotal = 1\n",
        [1],
    ),
    "a copyright sentence with an allowed link": (
        "# Copyright aside, see https://docs.python.org/3/\ntotal = 1\n",
        [1],
    ),
}


@pytest.mark.parametrize(
    ("source", "lines"),
    refused_as_a_licence.values(),
    ids=refused_as_a_licence.keys(),
)
def test_refuses_as_a_licence(source: str, lines: list[int]) -> None:
    assert refused_lines(source) == lines


refused_exactly = {
    "an issue link whose fragment is prose": (
        "batch/src/probe.py",
        "# https://github.com/KaneNguyen03/fair-copy/issues/1#this-loop-is-slow\n"
        "total = 1\n",
        [1],
    ),
    "a docstring in conftest.py": (
        "batch/conftest.py",
        'def add(n: int) -> int:\n    """Add one."""\n    return n\n',
        [2],
    ),
    "a docstring in a tests folder": (
        "batch/tests/probe.py",
        'def add(n: int) -> int:\n    """Add one."""\n    return n\n',
        [2],
    ),
}


@pytest.mark.parametrize(
    ("filename", "source", "lines"),
    refused_exactly.values(),
    ids=refused_exactly.keys(),
)
def test_refuses_exactly(filename: str, source: str, lines: list[int]) -> None:
    assert refused_lines(source, filename) == lines


string_statements = {
    "a string statement": '"narration"\ntotal = 1\n',
    "an f-string statement": 'f"narration"\ntotal = 1\n',
    "an f-string with a name": 'total = 1\nf"narration {total}"\n',
    "a bytes statement": 'b"narration"\ntotal = 1\n',
    "a string behind not": 'not "the next line adds one"\n',
    "a string behind await": (
        'async def add() -> None:\n    await "the next line adds one"\n'
    ),
    "a call on a string": '"the next line adds one".strip()\n',
    "a call on an f-string": 'f"the next line adds one".join("!")\n',
    "a string in a tuple": '("the next line adds one", 0)\n',
    "a string in a list": '["the next line adds one"]\n',
    "a string in a dict": '{"why": "the next line adds one"}\n',
    "a subscript of a string": '"the next line adds one"[0]\n',
    "joined strings": '"the next line " + "adds one"\n',
    "a string in a function body": (
        "def add(n: int) -> int:\n    n += 1\n    '''explain'''\n    return n\n"
    ),
}


@pytest.mark.parametrize(
    "source", string_statements.values(), ids=string_statements.keys()
)
def test_refuses_a_string_used_as_a_comment(source: str) -> None:
    assert refused_lines(source) != []


kept = {
    "an SPDX licence line": ("batch/src/probe.py", "# SPDX-License-Identifier: MIT\n"),
    "a leading licence block": (
        "batch/src/probe.py",
        "# Copyright (c) 2026 Kane Nguyen\n# SPDX-License-Identifier: MIT\ntotal = 1\n",
    ),
    "a documentation link": (
        "batch/src/probe.py",
        "# SQLite counts from 1: https://docs.python.org/3/library/sqlite3.html\n"
        "first = 1\n",
    ),
    "an RFC link": (
        "batch/src/probe.py",
        "# Reserved domains: https://www.rfc-editor.org/rfc/rfc2606\n"
        'domain = "example.com"\n',
    ),
    "an issue in this repository": (
        "batch/src/probe.py",
        "# Blocked on https://github.com/KaneNguyen03/fair-copy/issues/1\ntotal = 1\n",
    ),
    "a justified noqa": (
        "batch/src/probe.py",
        "import os  # noqa: F401  # re-exported for the batch jobs\n",
    ),
    "a justified noqa of two codes": (
        "batch/src/probe.py",
        "import os  # noqa: F401, E401  # re-exported for the batch jobs\n",
    ),
    "a justified ruff ignore": (
        "batch/src/probe.py",
        "import os  # ruff: ignore[F401]  # re-exported for the batch jobs\n",
    ),
    "a justified range suppression": (
        "batch/src/probe.py",
        "# ruff: disable[F401]  # re-exported for the batch jobs\n"
        "import os\n"
        "# ruff: enable[F401]\n",
    ),
    "a justified type ignore": (
        "batch/src/probe.py",
        "total: int = 'one'  # type: ignore[assignment]  # the vendor stub is wrong\n",
    ),
    "a copyright line naming the holder in LICENSE": (
        "batch/src/probe.py",
        "# Copyright (c) 2026 Kane Nguyen\ntotal = 1\n",
    ),
    "a link to a comment on an issue in this repository": (
        "batch/src/probe.py",
        "# Blocked on "
        "https://github.com/KaneNguyen03/fair-copy/issues/1#issuecomment-123\n"
        "total = 1\n",
    ),
    "a suppression whose reason is a link": (
        "batch/src/probe.py",
        "import os  # noqa: F401  # https://docs.astral.sh/ruff/linter/\n",
    ),
    "a call that passes a string": (
        "batch/src/probe.py",
        'def shout(text: str) -> str:\n    return text.upper()\n\n\nshout("hi")\n',
    ),
    "a docstring on a public function": (
        "batch/src/probe.py",
        'def add(n: int) -> int:\n    """Add one."""\n    return n + 1\n',
    ),
    "a docstring on a public async function": (
        "batch/src/probe.py",
        'async def add(n: int) -> int:\n    """Add one."""\n    return n + 1\n',
    ),
    "a docstring on a public class": (
        "batch/src/probe.py",
        'class Total:\n    """A running total."""\n',
    ),
    "a hash inside a string": ("batch/src/probe.py", "pattern = '# not a comment'\n"),
    "an ellipsis body": ("batch/src/probe.py", "def add() -> None:\n    ...\n"),
}


@pytest.mark.parametrize(("filename", "source"), kept.values(), ids=kept.keys())
def test_keeps(filename: str, source: str) -> None:
    assert refused_lines(source, filename) == []


def test_ruff_reports_an_unused_noqa_as_an_error() -> None:
    result = run(
        sys.executable,
        "-m",
        "ruff",
        "check",
        "--stdin-filename",
        "batch/src/probe.py",
        "-",
        stdin="total = 1  # noqa: F401  # the reason\n",
    )

    assert result.returncode == 1
    assert "RUF100" in result.stdout


def test_ruff_reports_an_unused_blanket_noqa_as_an_error() -> None:
    result = run(
        sys.executable,
        "-m",
        "ruff",
        "check",
        "--stdin-filename",
        "batch/src/probe.py",
        "-",
        stdin="total = 1  # noqa\n",
    )

    assert result.returncode == 1
    assert "PGH004" in result.stdout


def test_keeps_the_same_hosts_and_repository_as_the_typescript_rule() -> None:
    rule = (repository / "eslint-rules" / "no-comments.ts").read_text(encoding="utf-8")
    hosts = rule.split("new Set([", 1)[1].split("]);", 1)[0]

    assert set(re.findall(r'"([^"]+)"', hosts)) == documentation_hosts
    assert r"github\.com\/KaneNguyen03\/fair-copy\/(?:issues|pull)" in rule


def test_reports_each_planted_comment_and_fails(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    planted = tmp_path / "planted.py"
    planted.write_text("total = 1\n# add one\n", encoding="utf-8")

    assert main([str(planted)]) == 1
    assert capsys.readouterr().out.startswith(f"{planted}:2:1: Remove this comment")


@pytest.mark.parametrize(
    "content",
    ["\ufefftotal = 1\n".encode(), b"name = 'caf\xe9'\n", b"total = (\n"],
    ids=["a byte order mark", "Latin-1", "a syntax error"],
)
def test_names_a_file_it_cannot_check(
    tmp_path: Path, capsys: pytest.CaptureFixture[str], content: bytes
) -> None:
    odd = tmp_path / "odd.py"
    odd.write_bytes(content)

    assert main([str(odd)]) == 1
    assert capsys.readouterr().out.startswith(f"{odd}:1:1: Cannot check this file")


def test_passes_a_clean_file(tmp_path: Path) -> None:
    clean = tmp_path / "clean.py"
    clean.write_text("total = 1\n", encoding="utf-8")

    assert main([str(clean)]) == 0


markup_refused = {
    "page.html": "<!doctype html>\n<!-- narration -->\n<p>x</p>\n",
    "style.css": "body {\n  margin: 0;\n}\n/* narration */\n",
    "late-licence.css": "body {\n  margin: 0;\n}\n/* Copyright 2026 Kane Nguyen */\n",
    "ignored.html": (
        "<!-- prettier-ignore https://prettier.io/docs/ignore -->\n<p>x</p>\n"
    ),
    "ignored.css": "/* prettier-ignore https://prettier.io/docs/ignore */\na {}\n",
    "preserved.css": "/*! keep https://developer.mozilla.org/docs/Web/CSS */\na {}\n",
    "narrated-licence.css": "/* Copyright 2026 the grid below is slow */\na {}\n",
}

markup_kept = {
    "page.html": "<!-- SPDX-License-Identifier: MIT -->\n<!doctype html>\n<p>x</p>\n",
    "style.css": "/* Copyright 2026 Kane Nguyen */\nbody {\n  margin: 0;\n}\n",
    "linked.css": (
        "/* Safari needs the prefix: https://developer.mozilla.org/docs/Web/CSS/x */\n"
        "body {\n  margin: 0;\n}\n"
    ),
    "string.css": 'a::after {\n  content: "/* not a comment */";\n}\n',
}


@pytest.mark.parametrize(
    ("filename", "source"), markup_refused.items(), ids=markup_refused.keys()
)
def test_refuses_markup_comments(filename: str, source: str) -> None:
    assert find_forbidden(source, filename) != []


@pytest.mark.parametrize(
    ("filename", "source"), markup_kept.items(), ids=markup_kept.keys()
)
def test_keeps_markup_comments(filename: str, source: str) -> None:
    assert find_forbidden(source, filename) == []


def test_checks_stubs_markup_and_refuses_notebooks_in_the_repository(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    subprocess.run(["git", "init", "--quiet", str(tmp_path)], check=True, timeout=60)
    for name, source in {
        "stub.pyi": "# narration\ntotal: int\n",
        "page.html": "<!-- narration -->\n",
        "style.css": "/* narration */\n",
        "notes.ipynb": "{}\n",
    }.items():
        (tmp_path / name).write_text(source, encoding="utf-8")
    monkeypatch.chdir(tmp_path)

    assert main([]) == 1
    reported = {line.split(":")[0] for line in capsys.readouterr().out.splitlines()}
    assert reported == {"stub.pyi", "page.html", "style.css", "notes.ipynb"}


def git_files(*arguments: str) -> list[str]:
    listing = run("git", "ls-files", "-z", *arguments)
    assert listing.returncode == 0, listing.stderr
    return [name for name in listing.stdout.split("\0") if name]


def git_python_files(*options: str) -> list[str]:
    return git_files(*options, "--", "*.py", "*.pyi")


def is_python_that_no_check_reads(name: str) -> bool:
    path = repository / name
    if path.suffix in (".py", ".pyi"):
        return False
    if path.suffix.lower() in (".py", ".pyi", ".pyw"):
        return True
    if path.is_symlink() or not path.is_file():
        return False
    with path.open("rb") as file:
        first_line = file.readline(256)
    return first_line.startswith(b"#!") and b"python" in first_line


def test_finds_no_python_file_that_no_check_reads() -> None:
    files = git_files("--cached", "--others", "--exclude-standard")

    assert "tools/no_comments.py" in files
    assert [name for name in files if is_python_that_no_check_reads(name)] == []


def test_ruff_checks_every_python_file_that_git_tracks_or_would_add() -> None:
    shown = run(sys.executable, "-m", "ruff", "check", "--show-files").stdout
    checked = {Path(line).resolve() for line in shown.splitlines()}
    files = git_python_files("--cached", "--others", "--exclude-standard")

    assert "tools/no_comments.py" in files
    assert [name for name in files if repository / name not in checked] == []


def test_finds_no_tracked_python_file_under_a_path_that_git_ignores() -> None:
    assert git_python_files("--cached", "--ignored", "--exclude-standard") == []
