import argparse
import base64
import functools
import hashlib
import http.server
import itertools
import json
import subprocess
import sys
import tempfile
import threading
import time
from collections import Counter
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from pathlib import Path

from design_screenshots import ALLOWED, Browser
from design_screenshots import SCREENSHOTS as MOCKED

SITE = Path("site/dist")
SCREENS = Path("docs/screens")
AXE = Path("node_modules/axe-core/axe.min.js")
PHONE, DESK = 390, 1280
WIDTHS = (320, PHONE, 768, 1024, DESK)
SCHEMES = ("light", "dark")
HEIGHTS = {True: 844, False: 900}
TAGS = ("wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice")
LONGEST_WAIT = 20
MOST_TABS = 400
SHOT_QUALITY = 82
LEAST_COLUMN = 200
SAME_ELSEWHERE = {"target-size": ".box"}
KEYS = {"Tab": 9, "Enter": 13, "Escape": 27}

ON_HOLD = "generated-000372"
VIETNAMESE = "generated-vn1-000095"
FATURA = "fatura-13-079"
SECOND = "generated-000338"
A_NAME_AS_READ = "CÔNG TY CỔ PHẦN VẬN TẢI THẠCH VÍ"
A_NAME = "CÔNG TY CỔ PHẦN VẬN TẢI THẠCH VĨ"

WATCH = """
window.faults = [];
addEventListener('error', (event) => faults.push(String(event.message)));
addEventListener('unhandledrejection', (event) => faults.push(String(event.reason)));
const loud = console.error;
console.error = (...all) => { faults.push(all.map(String).join(' ')); loud(...all); };
"""
NO_STORAGE = """
Object.defineProperty(window, 'localStorage', {
  get() { throw new DOMException('no storage', 'SecurityError'); },
});
"""
SETTLED = """
Promise.all([document.fonts.ready, ...[...document.images].map((image) => {
  if (!image.checkVisibility()) return null;
  image.loading = 'eager';
  return image.decode().catch(() => faults.push('no picture: ' + image.src));
})]).then(() => new Promise((done) =>
  requestAnimationFrame(() => setTimeout(done, 60)))).then(() => true)
"""
FIND = """
(text, within) => {
  const named = (one) => {
    const copy = one.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((part) => part.remove());
    const pictures = [...copy.querySelectorAll('img')].map(({ alt }) => alt);
    return (one.getAttribute('aria-label') ?? pictures.join(' ') + copy.textContent)
      .replace(/\\s+/g, ' ').trim();
  };
  const controls = within + ' :is(a, button, summary, input, label)';
  const shown = [...document.querySelectorAll(controls)].filter((one) =>
    one.checkVisibility() && !one.closest('[aria-hidden="true"]'));
  return shown.find((one) => named(one) === text)
    ?? shown.find((one) => named(one).startsWith(text));
}
"""
POINT = """
((find) => {
  const found = find(%s, %s);
  if (found === undefined) return null;
  const how = { block: 'center', inline: 'center', behavior: 'instant' };
  found.scrollIntoView(how);
  const box = found.getClientRects()[0];
  const at = [box.left + box.width / 2, box.top + box.height / 2];
  const hit = document.elementFromPoint(...at);
  const isHit = hit !== null && (found.contains(hit) || hit.contains(found));
  return isHit ? at : 'covered';
})(%s)
"""
AXE_RUN = """
axe.run(document, {
  runOnly: { type: 'tag', values: %s },
  resultTypes: ['violations', 'incomplete'],
}).then(({ violations, incomplete }) => JSON.stringify(
  [violations, incomplete].map((some) => some.map(({ id, nodes }) =>
    [id, nodes.map(({ target }) => String(target))]))))
"""
WIDE = """
(() => {
  const root = document.documentElement;
  return Math.max(0, root.scrollWidth - root.clientWidth);
})()
"""
NAMES = """
JSON.stringify([...document.querySelectorAll('.row h4 a')].map((name) => {
  const cell = name.closest('.row-words');
  const isCut = [cell, name.parentElement].some((one) =>
    one.scrollWidth > one.clientWidth || one.scrollHeight > one.clientHeight + 1);
  const { width } = cell.getBoundingClientRect();
  const isForeign = name.closest('[lang="vi"]') !== null;
  return [name.textContent, Math.round(width), isCut, isForeign];
}))
"""
HEADINGS = """
JSON.stringify([...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
  .filter((one) => one.checkVisibility())
  .map((one) => Number(one.tagName[1])))
"""
ELSEWHERE = """
JSON.stringify(performance.getEntriesByType('resource').map(({ name }) => name)
  .filter((name) => !name.startsWith(location.origin + '/'))
  .filter((name) => !name.startsWith('data:')))
"""
IS_ONE = "(([one, kind]) => document.querySelector(one).matches(kind))(%s)"
CONTRAST = """
((one) => {
  const found = document.querySelector(one);
  const parts = (colour) => colour.match(/[\\d.]+/g).map(Number);
  const light = (colour) => {
    const [r, g, b] = parts(colour).slice(0, 3).map((part) => {
      const share = part / 255;
      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  let under = found;
  const back = (at) => getComputedStyle(at).backgroundColor;
  while (under !== null && (parts(back(under))[3] ?? 1) === 0) {
    under = under.parentElement;
  }
  const style = getComputedStyle(found);
  const ground = under === null ? 'rgb(255, 255, 255)' : back(under);
  const two = [light(style.color), light(ground)].sort((a, b) => b - a);
  const size = parseFloat(style.fontSize);
  const isLarge = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
  return (two[0] + 0.05) / (two[1] + 0.05) >= (isLarge ? 3 : 4.5);
})(%s)
"""
KIND = """
((one) => {
  const found = document.querySelector(one);
  return found.className || found.tagName.toLowerCase() + ' in '
    + (found.parentElement.className || found.parentElement.tagName.toLowerCase());
})(%s)
"""
HERE = "document.readyState === 'complete' && document.querySelector('h1') !== null"


class FailedRun(Exception):
    pass


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:
        del format, args


@contextmanager
def served(folder: Path) -> Iterator[str]:
    handler = functools.partial(Quiet, directory=str(folder))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_address[1]}/"
    finally:
        server.shutdown()
        server.server_close()
        thread.join()


class Visitor:
    def __init__(self, browser: Browser, base: str, axe: str) -> None:
        self.browser, self.base, self.axe = browser, base, axe
        self.faults: list[str] = []
        self.incomplete: Counter[str] = Counter()
        self.excused: Counter[str] = Counter()
        self.states = 0
        self.measured = 0
        browser.call("Page.enable")
        browser.call("Page.addScriptToEvaluateOnNewDocument", source=WATCH)

    def say(self, expression: str) -> object:
        return self.browser.evaluate(expression)

    def look(self, width: int, scheme: str) -> None:
        phone = width < 600
        self.browser.call(
            "Emulation.setDeviceMetricsOverride",
            width=width,
            height=HEIGHTS[phone],
            deviceScaleFactor=2 if phone else 1,
            mobile=phone,
        )
        self.browser.call(
            "Emulation.setEmulatedMedia",
            features=[
                {"name": "prefers-color-scheme", "value": scheme},
                {"name": "prefers-reduced-motion", "value": "reduce"},
            ],
        )

    def until(self, expression: str, what: str) -> None:
        deadline = time.monotonic() + LONGEST_WAIT
        while self.say(expression) is not True:
            if time.monotonic() > deadline:
                raise FailedRun(f"waited in vain for {what}")
            time.sleep(0.05)

    def arrive(self, address: str = "", *, clean: bool = True) -> None:
        self.browser.call("Page.navigate", url="about:blank")
        if clean:
            self.browser.call(
                "Storage.clearDataForOrigin", origin=self.base, storageTypes="all"
            )
        self.browser.call("Page.navigate", url=self.base + address)
        self.until(
            HERE,
            f"the page at {address or 'the start'}",
        )
        self.settle()

    def settle(self) -> None:
        self.say(SETTLED)

    def click(self, text: str, within: str = "body") -> None:
        call = POINT % (json.dumps(text), json.dumps(within), FIND.strip())
        at = self.say(call)
        if not isinstance(at, list):
            raise FailedRun(f"{text!r} {'is covered' if at else 'is not there'}")
        for kind in ("mousePressed", "mouseReleased"):
            self.browser.call(
                "Input.dispatchMouseEvent",
                type=kind,
                x=at[0],
                y=at[1],
                button="left",
                clickCount=1,
            )
        self.settle()

    def key(self, name: str) -> None:
        text = {"text": "\r"} if name == "Enter" else {}
        for kind in ("keyDown", "keyUp"):
            self.browser.call(
                "Input.dispatchKeyEvent",
                type=kind,
                key=name,
                code=name,
                windowsVirtualKeyCode=KEYS[name],
                **(text if kind == "keyDown" else {}),
            )

    def write(self, text: str) -> None:
        self.browser.call("Input.insertText", text=text)

    def tab_to(self, text: str) -> int:
        wanted = json.dumps(text)
        for count in range(1, MOST_TABS):
            self.key("Tab")
            name = (
                "(document.activeElement.getAttribute('aria-label')"
                " ?? document.activeElement.textContent).trim()"
            )
            if self.say(f"{name}.startsWith({wanted})") is True:
                if self.say(IS_SEEN) is True:
                    return count
                raise FailedRun(f"{text!r} has the focus and does not show it")
        raise FailedRun(f"no Tab leads to {text!r}")

    def expect(self, expression: str, what: str) -> None:
        if self.say(expression) is not True:
            raise FailedRun(f"{what}; the page says {self.say(SUMMARY)}")

    def check(self, state: str) -> None:
        self.states += 1
        self.settle()
        where = f"{state}, {self.say('innerWidth')} px, {self.say(SCHEME)}"
        wide = self.say(WIDE)
        if wide != 0:
            self.faults.append(f"{where}: {wide} px wider than the window")
        seen = json.loads(str(self.say("JSON.stringify(faults.splice(0))")))
        seen += [f"asked {one}" for one in json.loads(str(self.say(ELSEWHERE)))]
        levels = json.loads(str(self.say(HEADINGS)))
        if levels.count(1) != 1 or any(
            after > before + 1 for before, after in itertools.pairwise(levels)
        ):
            seen.append(f"headings {levels}")
        if self.say("typeof axe") != "object":
            self.say(f"{self.axe};true")
        found = self.say(AXE_RUN % json.dumps(TAGS))
        violations, incomplete = json.loads(str(found))
        for rule, nodes in violations:
            excused = SAME_ELSEWHERE.get(rule)
            found_here = [
                one
                for one in nodes
                if excused is None
                or self.say(IS_ONE % json.dumps([one, excused])) is False
            ]
            if excused is not None:
                self.excused[rule] += len(nodes) - len(found_here)
            if found_here:
                seen.append(f"axe, {rule}: {len(found_here)}, first {found_here[0]}")
        for rule, nodes in incomplete:
            for one in nodes:
                if rule == "color-contrast":
                    self.measured += 1
                    if self.say(CONTRAST % json.dumps(one)) is not True:
                        seen.append(f"contrast of {one}")
                    continue
                kind = self.say(KIND % json.dumps(one))
                self.incomplete[f"{rule}, {kind}"] += 1
        self.faults += [f"{where}: {one}" for one in seen]

    def shoot(self, path: Path) -> None:
        self.settle()
        height = self.say("document.documentElement.scrollHeight")
        width = self.say("innerWidth")
        assert isinstance(width, int)
        phone = width < 600
        metrics = {
            "width": width,
            "deviceScaleFactor": 2 if phone else 1,
            "mobile": phone,
        }
        self.browser.call(
            "Emulation.setDeviceMetricsOverride", height=height, **metrics
        )
        self.settle()
        shot = self.browser.call(
            "Page.captureScreenshot", format="webp", quality=SHOT_QUALITY
        )
        path.write_bytes(base64.b64decode(shot["data"]))
        self.browser.call(
            "Emulation.setDeviceMetricsOverride", height=HEIGHTS[phone], **metrics
        )


SCHEME = "matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'"
SUMMARY = (
    "location.hash + ' | ' + [...document.querySelectorAll('h1, .stamp-large, #why,"
    " .card-current h3, .end')].map((one) => one.textContent).join(' | ')"
)


OPEN = "parseInt(document.querySelector('.paper-stands .small').textContent) || 0"


IS_SEEN = """
(() => {
  const { outlineStyle, outlineWidth } = getComputedStyle(document.activeElement);
  return outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2;
})()
"""
IN_VIEW = """
(() => {
  const { top, bottom } = document.querySelector('.viewer').getBoundingClientRect();
  return scrollY > 200 && top >= 0 && bottom <= innerHeight;
})()
"""


def stands(word: str) -> str:
    return f"document.querySelector('.paper-stands .stamp').textContent === '{word}'"


def is_focused(selector: str) -> str:
    return f"document.activeElement.matches('{selector}')"


def a_paper_is_released(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.check("the queue")
    visitor.click("FATURA, CC BY 4.0")
    visitor.expect(is_focused("#credit"), "FATURA's line is not reached")
    visitor.click("Open an invoice on hold")
    visitor.expect(stands("On hold"), "the paper is not on hold")
    visitor.expect(is_focused("h1"), "the focus is not on the paper's name")
    visitor.check("a paper on hold")
    is_desk = visitor.say("innerWidth") == DESK
    visitor.click("Open the page large" if is_desk else "The whole page")
    visitor.expect("document.querySelector('dialog').open", "the page is not large")
    visitor.check("the page, large")
    visitor.click("Back to the questions")
    visitor.expect("!document.querySelector('dialog').open", "the page stays large")
    visitor.click("Use", ".card-current")
    visitor.expect("document.querySelector('.problem') !== null", "nothing is refused")
    visitor.check("a typed answer that is refused")
    visitor.click("A reads", ".card-current")
    visitor.expect(stands("Needs review"), "the hold is not lifted")
    visitor.expect(
        is_focused(".card-current h3"), "the focus is not on the next question"
    )
    visitor.check("one answer given")
    visitor.click("B reads", ".card-current")
    visitor.click("B reads", ".card-current")
    visitor.expect(stands("Released"), "the paper is not released")
    visitor.expect(is_focused(".end"), "the focus is not on the end")
    visitor.check("a paper released")
    visitor.click("Back to the queue")
    visitor.check("the queue with one paper released")
    visitor.expect(
        "document.querySelector('.section-head').textContent.includes('1 released')",
        "the queue does not count what is released",
    )
    visitor.say("history.back()")
    visitor.until("document.querySelector('.paper-head') !== null", "the way back")
    visitor.click("Take back", ".given")
    visitor.expect("!(" + stands("Released") + ")", "an answer taken back stays")
    visitor.check("an answer taken back")
    visitor.click("Clear my answers")
    visitor.expect("localStorage.length === 0", "the answers are not cleared")
    visitor.expect(stands("On hold"), "without the answers it is not on hold")


def a_table_is_answered(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.click(A_NAME_AS_READ, ".ledger")
    visitor.expect(
        f"location.hash.includes('{VIETNAMESE}')", "another paper was opened"
    )
    visitor.check("a Vietnamese paper")
    visitor.click("Column “Tax rate”", ".cards")
    visitor.check("a column in question")
    visitor.click("The paper has no such column")
    visitor.check("a column that is not there")
    visitor.click("The table", ".lines")
    visitor.click("Line 1", ".lines")
    visitor.check("a line of the table")
    visitor.click("The paper has no such line")
    visitor.check("a line left out")
    visitor.click("Both readers agree")
    visitor.check("what both readers agree on")
    visitor.click("Total", ".alike")
    visitor.expect(
        "document.querySelector('.card-current h3').textContent === 'Total'",
        "an agreed value does not open",
    )
    visitor.check("an agreed value, asked again")
    visitor.click("due date", ".missing")
    visitor.expect(
        "document.querySelector('.card-current h3').textContent === 'Due date'",
        "a value that nobody gives does not open",
    )
    visitor.check("a value that neither reader gives")
    visitor.click("Total", ".alike")
    left = visitor.say(OPEN)
    visitor.click("Or type it", ".card-current")
    visitor.write("banana")
    visitor.key("Enter")
    visitor.settle()
    visitor.expect("document.querySelector('.problem') !== null", "no refusal")
    visitor.expect(f"({OPEN}) === {left} + 1", "a disputed value is not a question")
    visitor.check("an agreed value that is disputed")
    visitor.arrive("#/", clean=False)
    visitor.expect(
        "document.querySelector('.section-head').textContent.includes(' open')",
        "the queue is gone after a dispute",
    )


def a_foreign_paper(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.click("Fernandez PLC", ".ledger")
    visitor.expect(
        "document.querySelector('.credit').textContent.includes('CC BY 4.0')",
        "FATURA's line is missing",
    )
    visitor.check("a paper of FATURA")
    if visitor.say("innerWidth") == DESK:
        visitor.say("document.querySelector('.questions').scrollIntoView()")
        visitor.settle()
        visitor.expect(IN_VIEW, "the page does not stay beside the questions")


def by_keys_alone(visitor: Visitor) -> None:
    visitor.arrive()
    tabs = [visitor.tab_to("Open an invoice on hold")]
    visitor.key("Enter")
    visitor.settle()
    for reading in ("A reads", "B reads", "B reads"):
        tabs.append(visitor.tab_to(reading))
        visitor.key("Enter")
        visitor.settle()
    visitor.expect(stands("Released"), "keys alone do not release the paper")
    visitor.tab_to("Back to the queue")
    visitor.key("Enter")
    visitor.settle()
    visitor.expect("document.querySelector('.group') !== null", "no way back by keys")
    print(f"by keys alone: released after {tabs} Tabs")


def nothing_to_lean_on(visitor: Visitor) -> None:
    visitor.arrive("#/paper/generated-0")
    visitor.check("an address that leads nowhere")
    visitor.click("Go to the queue")
    visitor.expect("document.querySelector('.group') !== null", "no way out")
    script = visitor.browser.call(
        "Page.addScriptToEvaluateOnNewDocument", source=NO_STORAGE
    )
    visitor.arrive(f"#/paper/{ON_HOLD}", clean=False)
    visitor.click("A reads", ".card-current")
    visitor.expect(stands("Needs review"), "without a storage no answer is taken")
    visitor.check("a browser that keeps nothing")
    visitor.browser.call(
        "Page.removeScriptToEvaluateOnNewDocument", identifier=script["identifier"]
    )


def every_paper(visitor: Visitor) -> None:
    visitor.arrive()
    for at in range(16):
        visitor.say(f"document.querySelectorAll('.row h4 a')[{at}].click()")
        visitor.settle()
        visitor.check(f"paper {at + 1}")
        visitor.click("Queue", ".crumbs")


def every_width(visitor: Visitor) -> None:
    for width in WIDTHS:
        visitor.look(width, "light")
        visitor.arrive()
        names = json.loads(str(visitor.say(NAMES)))
        for foreign in (True, False):
            some = [one for one in names if one[3] is foreign]
            name, column, _, _ = max(some, key=lambda one: len(one[0]))
            print(f"{width} px: {column} px for {name!r}")
        narrowest = min(column for _, column, _, _ in names)
        if narrowest < LEAST_COLUMN:
            visitor.faults.append(f"{width} px: a name has {narrowest} px")
        cut = [name for name, _, is_cut, _ in names if is_cut]
        if cut:
            visitor.faults.append(f"{width} px: cut names {cut}")
        for address in (
            "",
            *(f"#/paper/{one}" for one in (ON_HOLD, VIETNAMESE, FATURA)),
        ):
            visitor.arrive(address)
            wide = visitor.say(WIDE)
            if wide != 0:
                visitor.faults.append(
                    f"{width} px, {address or 'queue'}: {wide} px wide"
                )


WAYS: tuple[Callable[[Visitor], None], ...] = (
    a_paper_is_released,
    a_table_is_answered,
    a_foreign_paper,
    nothing_to_lean_on,
)


CURRENT = "document.querySelector('.card-current')"


def three_released(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.click("Open an invoice on hold")
    for reading in ("A reads", "B reads", "B reads"):
        visitor.click(reading, ".card-current")
    visitor.click("Back to the queue")
    visitor.say(f"location.hash = '#/paper/{SECOND}'")
    visitor.settle()
    for reading in ("B reads", "B reads"):
        visitor.click(reading, ".card-current")
    visitor.click("Back to the queue")
    visitor.click(A_NAME_AS_READ, ".ledger")
    visitor.click("Or type it", ".card-current")
    visitor.write(A_NAME)
    visitor.key("Enter")
    visitor.settle()
    while visitor.say(f"{CURRENT} !== null") is True:
        heading = str(visitor.say(f"{CURRENT}.querySelector('h3').textContent"))
        way = (
            "The paper has no such column"
            if "column" in heading
            else "The paper prints none"
            if heading == "Purchase order"
            else "B reads"
        )
        visitor.click(way, ".card-current")
    visitor.expect(stands("Released"), "the third paper is not released")


def on_the_queue(visitor: Visitor) -> None:
    visitor.arrive()


def on_hold(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.say("document.querySelector('.row h4 a').click()")
    visitor.settle()
    visitor.expect(stands("On hold"), "the first paper is not on hold")


def on_a_vietnamese_paper(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.click(A_NAME_AS_READ, ".ledger")


def on_a_foreign_paper(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.click("Fernandez PLC", ".ledger")


def back_on_the_queue(visitor: Visitor) -> None:
    three_released(visitor)
    visitor.click("Back to the queue")


SHOTS: tuple[tuple[str, Callable[[Visitor], None], int, str, str], ...] = (
    ("01-queue", on_the_queue, PHONE, "light", "FATURA"),
    ("02-queue", on_the_queue, DESK, "light", "FATURA"),
    ("03-on-hold", on_hold, PHONE, "light", "generated"),
    ("04-on-hold", on_hold, DESK, "light", "generated"),
    ("05-vietnamese", on_a_vietnamese_paper, PHONE, "light", "generated"),
    ("06-fatura", on_a_foreign_paper, DESK, "light", "FATURA"),
    ("07-queue-three-released", back_on_the_queue, DESK, "light", "FATURA"),
    ("08-released", three_released, DESK, "light", "generated"),
    ("09-queue", on_the_queue, PHONE, "dark", "FATURA"),
    ("10-queue", on_the_queue, DESK, "dark", "FATURA"),
    ("11-on-hold", on_hold, PHONE, "dark", "generated"),
    ("12-on-hold", on_hold, DESK, "dark", "generated"),
)
LICENCES = {"FATURA": "CC-BY-4.0", "generated": "MIT"}


def shot_name(name: str, width: int, scheme: str) -> str:
    return f"{name}-{width}-{scheme}.webp"


def shots(visitor: Visitor, folder: Path) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    for name, way, width, scheme, _ in SHOTS:
        visitor.look(width, scheme)
        way(visitor)
        path = folder / shot_name(name, width, scheme)
        visitor.shoot(path)
        print(f"{path.name} {path.stat().st_size} bytes")


def allowed_entries(root: Path) -> list[dict[str, str]]:
    kept = [
        entry
        for entry in json.loads((root / ALLOWED).read_text(encoding="utf-8"))
        if not entry["path"].startswith(f"{SCREENS.as_posix()}/")
    ]
    mine = [
        {
            "path": path.as_posix(),
            "sha256": hashlib.sha256((root / path).read_bytes()).hexdigest(),
            "source": source,
            "licence": LICENCES[source],
        }
        for name, _, width, scheme, source in SHOTS
        for path in (SCREENS / shot_name(name, width, scheme),)
    ]
    mockups = [one for one in kept if one["path"].startswith(f"{MOCKED.as_posix()}/")]
    return [*(one for one in kept if one not in mockups), *mine, *mockups]


def walk(visitor: Visitor, way: Callable[[Visitor], None]) -> None:
    try:
        way(visitor)
    except FailedRun as failure:
        visitor.faults.append(f"{way.__name__} ends: {failure}")


def run_only(visitor: Visitor, names: list[str]) -> None:
    for way in (*WAYS, by_keys_alone, every_paper, every_width):
        if way.__name__ in names:
            for width in (PHONE, DESK):
                visitor.look(width, "light")
                walk(visitor, way)


def run(visitor: Visitor) -> None:
    for width in (PHONE, DESK):
        for scheme in SCHEMES:
            visitor.look(width, scheme)
            for way in WAYS:
                walk(visitor, way)
    for width in (PHONE, DESK):
        visitor.look(width, "light")
        walk(visitor, by_keys_alone)
        walk(visitor, every_paper)
    walk(visitor, every_width)


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", required=True, help="a Chromium or Chrome binary")
    parser.add_argument(
        "--shots", action="store_true", help=f"only take the pictures in {SCREENS}"
    )
    parser.add_argument("--only", action="append", help="one way, by its name")
    options = parser.parse_args(arguments)
    version = subprocess.run(
        [options.browser, "--version"], capture_output=True, text=True, check=True
    )
    print(version.stdout.strip())
    started = time.monotonic()
    with served(SITE) as base, tempfile.TemporaryDirectory() as profile:
        browser = Browser(options.browser, profile)
        visitor = Visitor(browser, base, AXE.read_text(encoding="utf-8"))
        try:
            if options.shots:
                shots(visitor, SCREENS)
                entries = json.dumps(allowed_entries(Path.cwd()), indent=2)
                ALLOWED.write_text(entries + "\n", encoding="utf-8")
                return 0
            if options.only:
                run_only(visitor, options.only)
            else:
                run(visitor)
        finally:
            browser.close()
    print(f"{visitor.states} states in {time.monotonic() - started:.0f} seconds")
    print(f"contrasts axe leaves open, worked out here: {visitor.measured}")
    for rule, count in sorted(visitor.incomplete.items()):
        print(f"axe cannot tell, {rule}: {count}")
    for rule, count in sorted(visitor.excused.items()):
        print(f"excused, {rule} on {SAME_ELSEWHERE[rule]}: {count}")
    for fault in dict.fromkeys(visitor.faults):
        print(f"fault, {fault}")
    return 1 if visitor.faults else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
