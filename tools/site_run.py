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
from typing import Any

import cv2
from design_screenshots import ALLOWED, Browser, ThrownInThePage
from design_screenshots import SCREENSHOTS as MOCKED
from site_truth import (
    CHOSEN,
    COVERED,
    HIDDEN,
    IN_QUESTION,
    TELLS,
    Area,
    Picture,
    decoded,
    found_in,
    is_boxed,
    on_the_sheet,
)

SITE = Path("site/dist")
PLACED = Path("site/src/desk/placed.json")
CUT_PAPERS = Path("site/src/gallery/cuts.json")
DAMAGED = Path("site/src/gallery/damage.json")
WRONG_PAPERS = Path("site/src/gallery/wrong.json")
WALKED = Path("site/src/walk/walk.json")
SCREENS = Path("docs/screens")
AXE = Path("node_modules/axe-core/axe.min.js")
PHONE, DESK = 390, 1280
NARROWEST = 320
WIDTHS = (NARROWEST, PHONE, 768, 1024, DESK)
STACKED_AND_NOT = (PHONE, 768)
SCHEMES = ("light", "dark")
HEIGHTS = {True: 844, False: 900}
WHOLE_PAGES = 2600
USUAL_TEXT, LARGE_TEXT = 16, 32
TALLEST_SHOT = 16_000
TAGS = ("wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice")
LONGEST_WAIT = 20
MOST_TABS = 400
SHOT_QUALITY = 82
LEAST_COLUMN = 200
SAME_ELSEWHERE = {"target-size": ".box"}
KEYS = {"Tab": 9, "Enter": 13, "Escape": 27, "ArrowRight": 39}

ON_HOLD = "generated-000372"
VIETNAMESE = "generated-vn1-000095"
FATURA = "fatura-13-079"
SECOND = "generated-000338"
NO_ONE_RATE = "The paper prints none, or several"
LONG_NAMES = ("generated-000360", "generated-order-000021")
LONG = "generated-long-000026"
RECEIPT = "generated-receipt-000016"
WITH_COLUMNS = "fatura-42-185"
A_NAME_AS_READ = "CÔNG TY CỔ PHẦN VẬN TẢI THẠCH VÍ"
A_NAME = "CÔNG TY CỔ PHẦN VẬN TẢI THẠCH VĨ"

FOLDS = (
    "What one reader alone could let pass",
    "What two readers cost",
    "What is asked and what is held for nothing",
    "How many papers must be opened",
    "Field by field",
    "By level of damage",
)

WATCH = """
window.faults = [];
addEventListener('error', (event) => faults.push(String(event.message)));
addEventListener('unhandledrejection', (event) => faults.push(String(event.reason)));
const loud = console.error;
console.error = (...all) => { faults.push(all.map(String).join(' ')); loud(...all); };
"""
DEAF = """
addEventListener('storage', (event) => event.stopImmediatePropagation(), true);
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
MARKS = """
(() => {
  const faults = [];
  const ends = [...document.querySelectorAll('.axis span')]
    .map((one) => parseFloat(one.textContent));
  if (ends[0] !== 0) faults.push(`the scale begins at ${ends[0]}`);
  for (const lane of document.querySelectorAll('.lane')) {
    const name = lane.querySelector('.lane-name').textContent;
    const text = lane.querySelector('.backing').textContent;
    const [right, of, , lower, upper] = text.replace(/,/g, '')
      .match(/[\\d.]+/g).map(Number);
    const track = lane.querySelector('.lane-track');
    const [start, width] = [track.getBoundingClientRect().left + track.clientLeft,
      track.clientWidth];
    const at = (share) => start + width * share / ends.at(-1);
    const most = 1 + width * 0.05 / ends.at(-1);
    const mark = lane.querySelector('.lane-mark').getBoundingClientRect();
    const range = lane.querySelector('.lane-range').getBoundingClientRect();
    const pairs = [
      ['mark', mark.left + mark.width / 2, at(100 * right / of)],
      ['lower end', range.left, at(lower)], ['upper end', range.right, at(upper)],
    ];
    for (const [what, is, should] of pairs) {
      const off = Math.round(is - should);
      if (Math.abs(is - should) > most) faults.push(`${what} of ${name} is ${off} off`);
    }
  }
  return JSON.stringify(faults);
})()
"""
DRAWN = """
(() => {
  const light = (colour) => {
    const [r, g, b] = colour.match(/[\\d.]+/g).slice(0, 3).map((part) => part / 255);
    return 0.2126 * r ** 2.2 + 0.7152 * g ** 2.2 + 0.0722 * b ** 2.2;
  };
  const ground = light(getComputedStyle(document.documentElement).backgroundColor);
  const seen = (colour) => {
    const two = [light(colour), ground].sort((a, b) => b - a);
    return (two[0] + 0.05) / (two[1] + 0.05) >= 3;
  };
  const inks = [
    ...[...document.querySelectorAll('.curve-line, .curve circle')]
      .map((one) => [one, getComputedStyle(one).stroke]),
    ...[...document.querySelectorAll('.lane-mark')]
      .map((one) => [one, getComputedStyle(one).borderTopColor]),
    ...[...document.querySelectorAll('.lane-range')]
      .map((one) => [one, getComputedStyle(one, '::before').borderTopColor]),
  ];
  const faults = inks.filter(([, colour]) => !seen(colour))
    .map(([one, colour]) => `${one.getAttribute('class')} in ${colour} is not seen`);
  return JSON.stringify(inks.length === 14 ? [...new Set(faults)]
    : [`${inks.length} marks are drawn`]);
})()
"""
BROKEN = """
(() => {
  const isClipped = (one) => one !== null
    && (getComputedStyle(one).clipPath !== 'none' || isClipped(one.parentElement));
  const broken = new Set();
  const range = document.createRange();
  const texts = document.createTreeWalker(
    document.querySelector('main'), NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const text = texts.currentNode;
    if (isClipped(text.parentElement)) continue;
    for (const { 0: word, index } of text.data.matchAll(/[^\\s-]+/g)) {
      range.setStart(text, index);
      range.setEnd(text, index + word.length);
      const lines = [...range.getClientRects()].map(({ top }) => Math.round(top));
      const isAddress = word.startsWith('https://');
      if (new Set(lines).size > 1 && !isAddress) broken.add(word);
    }
  }
  return JSON.stringify([...broken]);
})()
"""
COLUMNS = """
JSON.stringify([...document.querySelectorAll('.figures')].map((table) => {
  const heads = [...table.querySelectorAll('thead th')].map((one) => one.textContent);
  const drawn = [...table.querySelectorAll('tbody td')].map((one, at) => [
    getComputedStyle(one, '::before').content, heads[at % heads.length]]);
  const row = getComputedStyle(table.querySelector('tbody tr'));
  const isStacked = row.display === 'block';
  const others = drawn.filter(([name, head]) =>
    isStacked ? name.split('"')[1] !== head : name !== 'none');
  return [heads, others.slice(0, 2)];
}))
"""
CUTS = """
((cuts) => {
  const faults = [];
  const shown = [...document.querySelectorAll('.wrong-cut')];
  for (const one of shown) {
    const picture = one.querySelector('img');
    const cut = cuts.find((some) => picture.src.endsWith(some.cut.picture));
    const [left, top, width, height] = cut.box;
    const whole = picture.getBoundingClientRect();
    const mark = one.querySelector('.cut-mark').getBoundingClientRect();
    const off = [
      whole.left + whole.width * (left + width / 2) - (mark.left + mark.width / 2),
      whole.top + whole.height * (top + height / 2) - (mark.top + mark.height / 2),
    ];
    if (off.some((by) => Math.abs(by) > 1.5)) {
      faults.push(`the box on ${cut.id} is ${off.map(Math.round)} off`);
    }
    if (mark.width < whole.width * width || mark.height < whole.height * height) {
      faults.push(`the box on ${cut.id} covers what it shows`);
    }
  }
  return JSON.stringify(shown.length === 5 ? faults : [`${shown.length} cuts`]);
})(%s)
"""
WHOLE = """
(() => {
  const faults = [];
  const frames = [...document.querySelectorAll('.thumb-frame')];
  for (const frame of frames) {
    const picture = frame.querySelector('img');
    const [outer, inner] = [frame, picture].map((one) => one.getBoundingClientRect());
    const isIn = inner.left >= outer.left && inner.right <= outer.right + 0.5
      && inner.top >= outer.top && inner.bottom <= outer.bottom + 0.5;
    const given = picture.getAttribute('width') / picture.getAttribute('height');
    const isBent = Math.abs(inner.width / inner.height / given - 1) > 0.03;
    if (!isIn || isBent) faults.push(`${picture.getAttribute('src')} is cut or bent`);
  }
  return JSON.stringify(frames.length === 28 ? faults : [`${frames.length} pages`]);
})()
"""
EACH_LARGE = """
(async (wanted) => {
  const faults = [];
  const opens = [...document.querySelectorAll(
    '.thumb-page, .wrong figcaption button, .others button')];
  for (const button of opens) {
    const own = button.closest('.thumb-page, .wrong, .others li');
    const shown = own.querySelector('img')?.getAttribute('src');
    const [name, page] = wanted.find(([sign]) => shown === undefined
      ? own.textContent.includes(sign) : shown.endsWith(sign)) ?? [shown, null];
    button.click();
    await new Promise((done) => setTimeout(done, 0));
    const large = document.querySelector('dialog img')?.getAttribute('src') ?? '';
    if (page === null || !large.endsWith(page)) faults.push(`${name} opens ${large}`);
    document.querySelector('dialog button')?.click();
    await new Promise((done) => setTimeout(done, 0));
  }
  return JSON.stringify(
    opens.length === wanted.length ? faults : [`${opens.length} pages open large`]);
})(%s)
"""
ONE_AFTER_THE_OTHER = """
(async () => {
  const [one, other] = document.querySelectorAll('.thumb-page');
  const dialog = document.querySelector('dialog');
  const drawn = async () => { for (let i = 0; i < 20; i += 1) await null; };
  const passed = () => new Promise((done) => setTimeout(done, 100));
  one.click();
  await passed();
  dialog.querySelector('button').click();
  await drawn();
  const isShut = !dialog.open;
  other.click();
  await passed();
  const isOpen = dialog.open;
  dialog.querySelector('button')?.click();
  await passed();
  return isShut && isOpen && !dialog.open;
})()
"""
ROOM = """
JSON.stringify([document.documentElement.scrollHeight,
  ...[...document.querySelectorAll('main img')].map((one) =>
    Math.round((one.closest('.cut-sheet') ?? one).getBoundingClientRect().height))])
"""
PLACES = """
((placed) => {
  const wanted = Object.values(placed.values).flat().map(([, ...at]) => {
    const [across, down] = [0, 1].map((side) => at.filter((_, i) => i %% 2 === side));
    return [across, down].map((some) => (Math.min(...some) + Math.max(...some)) / 2);
  });
  const [sheet, seen] = ['.steps .sheet img', '.steps .how-window']
    .map((one) => document.querySelector(one).getBoundingClientRect());
  const marks = [...document.querySelectorAll('.steps .cut-mark')]
    .map((one) => one.getBoundingClientRect());
  const off = marks.filter((mark, at) => {
    const [across, down] = wanted[at] ?? [0, 0];
    const [left, top] = [mark.left + mark.width / 2, mark.top + mark.height / 2];
    return Math.abs(sheet.left + across * sheet.width - left) > 1.5
      || Math.abs(sheet.top + down * sheet.height - top) > 1.5
      || mark.bottom > seen.bottom || mark.right > seen.right;
  });
  return JSON.stringify(marks.length === wanted.length ? off.map(() => 'a box is off')
    : [`${marks.length} boxes for ${wanted.length} places`]);
})(%s)
"""
MARKED = """
[...document.querySelectorAll('.cut-mark')].every((one) => {
  const [r, g, b] = getComputedStyle(one).borderTopColor.match(/\\d+/g).map(Number);
  return r > 120 && g < 90 && b < 90;
}) && document.querySelector('.cut-mark') !== null
"""
LARGE = "document.querySelector('dialog').open"
ASIDE = "document.querySelector('.page-dialog-pages').scrollLeft"
UNFOLDED = """
[...document.querySelectorAll('.fold-in')].every((one) =>
  one.checkVisibility() && one.getBoundingClientRect().height > 40)
"""
NAMES = """
JSON.stringify([...document.querySelectorAll('.row h4 a')].map((name) => {
  const cell = name.closest('.row-words');
  const isCut = [cell, name.parentElement].some((one) =>
    one.scrollWidth > one.clientWidth || one.scrollHeight > one.clientHeight + 1);
  const { width } = cell.getBoundingClientRect();
  const isForeign = name.querySelector('[lang="vi"]') !== null;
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
SEEN = """
((text, within) => {
  const flat = (one) => (one.textContent ?? '').replace(/\\s+/g, ' ');
  const one = [...document.querySelectorAll(`${within}, ${within} *`)]
    .filter((some) => flat(some).includes(text)).at(-1);
  const how = { opacityProperty: true, visibilityProperty: true };
  if (one === undefined || !one.checkVisibility(how)) return false;
  one.scrollIntoView({ block: 'center', behavior: 'instant' });
  const { left, top, width, height } = one.getBoundingClientRect();
  const hit = document.elementFromPoint(left + width / 2, top + height / 2);
  return hit !== null && (one.contains(hit) || hit.contains(one));
})(%s, %s)
"""
SHEETS = """
((within) => {
  const last = (one) => one.getAttribute('href').split('/').at(-1);
  const all = (one) => [...document.querySelectorAll(one)];
  return JSON.stringify({
    sheets: all(`${within} .sheet > img`).map((one) => {
      const { left, top, width, height } = one.getBoundingClientRect();
      return [left, top, width, height];
    }),
    boxes: all(`${within} .box`).map(last),
    alike: all('.alike a').map(last),
    current: all(`${within} .box[aria-current="true"]`).map(last),
  });
})(%s)
"""
CUT = """
(() => {
  const cut = document.querySelector('.cell-chosen .cut-sheet')
    ?? document.querySelector('.card-current .cut-sheet');
  if (cut === null) return 'null';
  cut.scrollIntoView({ block: 'center', behavior: 'instant' });
  const { left, top, width, height } = cut.getBoundingClientRect();
  const shown = cut.querySelector('img').getBoundingClientRect().width;
  return JSON.stringify([left, top, width, height, shown]);
})()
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
        try:
            return self.browser.evaluate(expression)
        except ThrownInThePage as thrown:
            raise FailedRun(f"the page threw {thrown}") from thrown

    def look(self, width: int, scheme: str, forced: str = "none") -> None:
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
                {"name": "forced-colors", "value": forced},
            ],
        )

    def write_as_large_as(self, size: int) -> None:
        self.browser.call("Page.setFontSizes", fontSizes={"standard": size})

    def picture(self) -> Picture:
        shot = self.browser.call("Page.captureScreenshot", format="png")
        return decoded(base64.b64decode(shot["data"]))

    def until(self, expression: str, what: str) -> None:
        deadline = time.monotonic() + LONGEST_WAIT
        while self.say(expression) is not True:
            if time.monotonic() > deadline:
                raise FailedRun(f"waited in vain for {what}")
            time.sleep(0.05)

    def arrive(
        self, address: str = "", *, clean: bool = True, tall: bool = False
    ) -> None:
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
        if tall:
            self.browser.call(
                "Emulation.setDeviceMetricsOverride",
                width=DESK,
                height=WHOLE_PAGES,
                deviceScaleFactor=1,
                mobile=False,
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
            raise FailedRun(f"{what}; the page says {self.words()}")

    def sees(self, text: str, within: str = "main") -> None:
        if self.say(SEEN % (json.dumps(text), json.dumps(within))) is not True:
            raise FailedRun(f"{text!r} is not to be seen; the page says {self.words()}")

    def words(self) -> object:
        return self.say(SUMMARY)

    def take(self, reader: str, within: str = ".card-current") -> None:
        text = self.say(READING % json.dumps([within, reader]))
        self.click(f"{reader} reads", within)
        self.expect(IS_IN_SIGHT, "what has the focus is out of sight")
        self.sees(f"{text}, as reader {reader} has it", ".given")

    def check(self, state: str) -> None:
        self.states += 1
        self.settle()
        where = f"{state}, {self.say('innerWidth')} px, {self.say(SCHEME)}"
        wide = self.say(WIDE)
        if wide != 0:
            self.faults.append(f"{where}: {wide} px wider than the window")
        seen = json.loads(str(self.say("JSON.stringify(faults.splice(0))")))
        seen += [f"asked {one}" for one in json.loads(str(self.say(ELSEWHERE)))]
        for truth in (TELLS, HIDDEN, COVERED):
            seen += json.loads(str(self.say(truth)))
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

    def hold(self, measure: str) -> None:
        self.faults += json.loads(str(self.say(measure)))

    def marks_stand(self) -> None:
        for measure in (MARKS, DRAWN):
            self.hold(measure)

    def shoot(self, path: Path) -> None:
        self.settle()
        height = self.say("document.documentElement.scrollHeight")
        width = self.say("innerWidth")
        assert isinstance(width, int) and isinstance(height, int)
        phone = width < 600
        metrics = {
            "width": width,
            "deviceScaleFactor": min(2 if phone else 1, TALLEST_SHOT / height),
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


READING = """
(([within, reader]) => [...document.querySelectorAll(`${within} .reading`)]
  .find((one) => one.querySelector('.label').textContent === `${reader} reads`)
  .querySelector('.reading-text').innerText.replace(/\\s+/g, ' ').trim())(%s)
"""
SAYS = "document.querySelector('.questions [role=status]').textContent"
SPOKEN = "document.querySelector('.questions [role=status]').firstElementChild"
IS_IN_SIGHT = """
(() => {
  const { top, bottom } = document.activeElement.getBoundingClientRect();
  return document.activeElement !== document.body && top >= 0 && bottom <= innerHeight;
})()
"""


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


HAS_BUTTON = (
    "[...document.querySelectorAll('button')].some((one) => one.textContent === %s)"
)
HAS_UNDO = "document.activeElement.textContent === 'Undo'"
HAS_LINES = "document.querySelector('.card-current .cells') !== null"
LINE_HERE = "parseInt(document.querySelector('.card-current h3').textContent.slice(5))"
TABLE_IS_OPEN = "document.querySelector('details.lines').open"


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
    visitor.sees("On record GB84EXMP41375301242486 (supplier 3)", ".card-current")
    visitor.check("a paper on hold")
    is_desk = visitor.say("innerWidth") == DESK
    visitor.click("Open the page large" if is_desk else "The whole page")
    visitor.expect("document.querySelector('dialog').open", "the page is not large")
    visitor.check("the page, large")
    visitor.click("Back to the questions")
    visitor.expect("!document.querySelector('dialog').open", "the page stays large")
    visitor.click("Use", ".card-current")
    visitor.sees("Not taken: it holds no account number.", ".card-current .problem")
    visitor.expect(is_focused("#typed-bankAccount"), "the field lost the focus")
    visitor.expect(
        f"{SAYS}.startsWith('Not taken: it holds no account number.')", "nobody says so"
    )
    visitor.check("a typed answer that is refused")
    visitor.say(f"(window.before = {SPOKEN}) !== null")
    visitor.click("Use", ".card-current")
    visitor.expect(f"{SPOKEN} !== window.before", "a second refusal is not said")
    visitor.take("A")
    visitor.expect(f"{SAYS}.startsWith('Taken. ')", "nobody says that it is taken")
    visitor.expect(stands("Needs review"), "the hold is not lifted")
    visitor.expect(
        is_focused(".card-current h3"), "the focus is not on the next question"
    )
    visitor.check("one answer given")
    visitor.take("B")
    visitor.expect(
        is_focused(".card-current h3"), "the focus is not on the last question"
    )
    is_told(visitor, "Tax rate", "The one tax rate of the whole paper.")
    visitor.click(NO_ONE_RATE, ".card-current")
    visitor.sees("the paper prints none, or several", ".given")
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
    visitor.expect(f"{SAYS}.startsWith('Taken back. ')", "nobody says: taken back")
    visitor.expect(
        "location.hash.endsWith('/bankAccount') && " + is_focused(".card-current h3"),
        "what was taken back is not the question now",
    )
    visitor.check("an answer taken back")
    left = visitor.say(OPEN)
    visitor.click("Clear my answers")
    visitor.expect("localStorage.length === 0", "the answers are not cleared")
    visitor.expect(stands("On hold"), "without the answers it is not on hold")
    visitor.sees("Your answers are cleared.", ".masthead")
    visitor.expect(f"{SAYS} === ''", "an old sentence stays after clearing")
    visitor.expect(HAS_UNDO, "the focus is not on the way back")
    visitor.check("the answers cleared")
    visitor.key("Enter")
    visitor.settle()
    visitor.expect(f"({OPEN}) === {left}", "the answers do not come back")
    visitor.expect("localStorage.length === 1", "what came back is not kept")
    visitor.sees("Your answers are back.", ".masthead")
    visitor.click("Clear my answers")
    visitor.take("A")
    visitor.expect("!" + HAS_BUTTON % "'Undo'", "an old way back stays")
    visitor.sees("What you cleared is gone.", ".masthead")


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
    visitor.sees("Not taken: it is not an amount.", ".card-current .problem")
    visitor.expect(is_focused("#typed-total"), "a disputed value loses the focus")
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


def a_table_by_single_taps(visitor: Visitor) -> None:
    visitor.arrive(f"#/paper/{RECEIPT}")
    visitor.click("There is one", ".card-current")
    visitor.expect(is_focused(".cell-chosen h4"), "the first open cell is not opened")
    visitor.sees("Unit price", ".cell-chosen")
    visitor.check("a column that is there")
    line, count = 0, 0
    while visitor.say(HAS_LINES) is True:
        visitor.expect(TABLE_IS_OPEN, "the table is folded while a line is open")
        here = int(str(visitor.say(LINE_HERE)))
        if here < line:
            raise FailedRun(f"after line {line} comes line {here}")
        line, before = here, visitor.say(OPEN)
        cell = ".cells > " + (
            ".cell-chosen"
            if visitor.say("document.querySelector('.cell-chosen') !== null")
            else ":first-child"
        )
        name = f"document.querySelector('{cell} button.reading .label')?.textContent"
        reading = visitor.say(f"{name}?.[0] ?? null")
        if isinstance(reading, str):
            visitor.take(reading, cell)
        else:
            visitor.click("The paper prints none", cell)
        visitor.expect(f"({OPEN}) < {before}", "one tap is not one answer")
        count += 1
    visitor.expect(
        "document.querySelector('.lines') === null",
        f"after {count} answers a line is open and the visitor is not in the table",
    )
    print(f"the receipt's table: {count} answers, {count} taps and one to open it")
    visitor.check("a table answered to its end")


def two_tabs(visitor: Visitor) -> None:
    browser = visitor.browser
    visitor.arrive(f"#/paper/{ON_HOLD}")
    one = browser.session
    other = browser.call("Target.createTarget", url="about:blank")["targetId"]
    two = browser.call("Target.attachToTarget", targetId=other, flatten=True)
    width = visitor.say("innerWidth")
    assert isinstance(width, int)

    def turn_to(session: str) -> None:
        browser.session = session
        browser.call("Page.bringToFront")

    def arrive_deaf(address: str) -> None:
        deaf = browser.call("Page.addScriptToEvaluateOnNewDocument", source=DEAF)
        visitor.arrive(address, clean=False)
        browser.call("Page.removeScriptToEvaluateOnNewDocument", **deaf)

    try:
        turn_to(two["sessionId"])
        browser.call("Page.enable")
        browser.call("Page.addScriptToEvaluateOnNewDocument", source=WATCH)
        visitor.look(width, "light")
        visitor.arrive(f"#/paper/{SECOND}", clean=False)
        turn_to(one)
        visitor.take("A")
        turn_to(two["sessionId"])
        visitor.until(HAS_BUTTON % "'Clear my answers'", "the other tab's answer")
        visitor.take("B")
        visitor.say(f"location.hash = '#/paper/{ON_HOLD}'")
        visitor.settle()
        visitor.sees("as reader A has it", ".given")
        visitor.check("what another tab has answered")
        turn_to(one)
        arrive_deaf(f"#/paper/{SECOND}/total")
        turn_to(two["sessionId"])
        visitor.say(f"location.hash = '#/paper/{SECOND}/issueDate'")
        visitor.settle()
        visitor.take("A")
        visitor.say(f"location.hash = '#/paper/{SECOND}/total'")
        visitor.settle()
        visitor.take("A")
        turn_to(one)
        visitor.take("B")
        kept = json.loads(str(visitor.say("localStorage.getItem('fair-copy/desk')")))
        readers = {path: one["from"] for path, one in kept["answers"][SECOND].items()}
        if (readers.get("issueDate"), readers.get("total")) != ("a", "b"):
            raise FailedRun(f"of two tabs' answers these are kept: {readers}")
        if ON_HOLD not in kept["answers"]:
            raise FailedRun("another paper's answers are gone")
        turn_to(two["sessionId"])
        visitor.click("Clear my answers")
        visitor.sees("Your answers are cleared.", ".masthead")
        turn_to(one)
        visitor.say(f"location.hash = '#/paper/{SECOND}/total'")
        visitor.settle()
        visitor.take("A")
        turn_to(two["sessionId"])
        visitor.until("!" + HAS_BUTTON % "'Undo'", "the end of the way back")
        visitor.sees("What you cleared is gone.", ".masthead")
        visitor.click("Clear my answers")
        visitor.click("Undo")
        visitor.sees("Your answers are back.", ".masthead")
        turn_to(one)
        visitor.click("Clear my answers")
        turn_to(two["sessionId"])
        visitor.until(
            "!document.querySelector('.clearing').textContent.includes('back')",
            "the end of an old sentence",
        )
    finally:
        turn_to(one)
        browser.call("Target.closeTarget", targetId=other)


def columns_keep_their_names(visitor: Visitor, where: str) -> None:
    tables = json.loads(str(visitor.say(COLUMNS)))
    for _, others in tables:
        for name, head in others:
            visitor.faults.append(f"{where}: {name} is drawn in the column {head}")
    tree = visitor.browser.call("Accessibility.getFullAXTree")["nodes"]
    heard = [
        one["name"]["value"]
        for one in tree
        if not one["ignored"] and one["role"]["value"] == "columnheader"
    ]
    if heard != [head for heads, _ in tables for head in heads]:
        visitor.faults.append(f"{where}: by ear the columns are {heard[:4]}")


def is_told(visitor: Visitor, heading: str, meaning: str) -> None:
    visitor.sees(meaning, ".card-current")
    tree = visitor.browser.call("Accessibility.getFullAXTree")["nodes"]
    heard = [
        one.get("description", {}).get("value", "")
        for one in tree
        if not one["ignored"]
        and one["role"]["value"] == "heading"
        and one["name"]["value"] == heading
    ]
    if len(heard) != 1 or not heard[0].startswith(meaning):
        raise FailedRun(f"by ear {heading!r} is described as {heard}")


def words_hold(visitor: Visitor, where: str) -> None:
    broken = json.loads(str(visitor.say(BROKEN)))
    if broken:
        visitor.faults.append(f"{where}: words break, {broken[:3]}")


def words_stay_whole(visitor: Visitor, where: str) -> None:
    on_the_open_scorecard(visitor)
    columns_keep_their_names(visitor, where)
    words_hold(visitor, where)
    wide = visitor.say(WIDE)
    if wide != 0:
        visitor.faults.append(f"{where}, every fold open: {wide} px wide")


def with_large_text(visitor: Visitor) -> None:
    visitor.write_as_large_as(LARGE_TEXT)
    try:
        for address, state in (
            ("", "the queue"),
            (f"#/paper/{ON_HOLD}", "a paper on hold"),
            (f"#/paper/{ON_HOLD}/bankAccount/page", "the page"),
            (f"#/paper/{LONG}", "the long invoice"),
            (f"#/paper/{VIETNAMESE}", "a Vietnamese paper"),
            (f"#/paper/{VIETNAMESE}/column.taxRate", "a column"),
            (f"#/paper/{RECEIPT}/lineItems.0", "a line"),
            (f"#/paper/{FATURA}", "a paper of FATURA"),
            ("#/scorecard", "the scorecard"),
            ("#/papers", "the papers"),
            ("#/how", "how it works"),
            *((f"#/paper/{one}", "a long word in a name") for one in LONG_NAMES),
            (f"#/paper/{SECOND}/total", "an agreed value"),
        ):
            visitor.arrive(address)
            visitor.check(f"{state}, text twice as large")
        visitor.click("Use", ".card-current")
        visitor.check("a refusal, text twice as large")
        visitor.click("Clear my answers")
        visitor.check("the answers cleared, text twice as large")
        visitor.look(NARROWEST, "light")
        placed = json.loads(PLACED.read_text(encoding="utf-8"))
        papers = [f"#/paper/{paper['id']}" for paper in placed]
        for address in ("", "#/scorecard", "#/papers", "#/how", *papers):
            visitor.arrive(address)
            wide = visitor.say(WIDE)
            if wide != 0:
                visitor.faults.append(
                    f"{NARROWEST} px, {address or 'queue'}, text twice as large:"
                    f" {wide} px wide"
                )
        for width in WIDTHS:
            visitor.look(width, "light")
            words_stay_whole(visitor, f"{width} px, text twice as large")
            for address in ("#/papers", "#/how"):
                visitor.arrive(address)
                words_hold(visitor, f"{address}, {width} px, text twice as large")
            if width in STACKED_AND_NOT:
                visitor.check("the scorecard with every fold open, text twice as large")
    finally:
        visitor.write_as_large_as(USUAL_TEXT)


def boxes_drawn(visitor: Visitor, within: str, paper: dict[str, Any]) -> int:
    found = json.loads(str(visitor.say(SHEETS % json.dumps(within))))
    picture = visitor.picture()
    sheets: list[Area] = [tuple(one) for one in found["sheets"]]
    faults = [
        f"no box for {path}" for path in paper["values"] if path not in found["boxes"]
    ]
    drawn = 0
    for path, places in paper["values"].items():
        if path in found["alike"]:
            continue
        colour = CHOSEN if path in found["current"] else IN_QUESTION
        for place in places:
            area = on_the_sheet(place, sheets[int(place[0]) - 1])
            if is_boxed(picture, area, colour):
                drawn += 1
            else:
                faults.append(f"the box of {path} does not stand on its print")
    visitor.faults += [f"{paper['id']}: {one}" for one in faults]
    return drawn


def cut_on_its_print(visitor: Visitor, paper: dict[str, Any], path: str) -> None:
    visitor.say(f"location.hash = '#/paper/{paper['id']}/{path}'")
    visitor.settle()
    cut = json.loads(str(visitor.say(CUT)))
    place = paper["values"][path][0]
    page = paper["pages"][int(place[0]) - 1]
    if cut is None:
        visitor.faults.append(f"{paper['id']}: no cut for {path}")
        return
    left, top, width, height, shown = cut
    whole = visitor.picture()
    seen = whole[round(top) : round(top + height), round(left) : round(left + width)]
    printed = cv2.imread(str(SITE / "papers" / page["picture"]), cv2.IMREAD_COLOR)
    assert printed is not None
    scale = shown / page["width"]
    size = (round(shown), round(page["height"] * scale))
    how = cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR
    large = cv2.resize(printed, size, interpolation=how).astype("uint8")
    area = found_in(seen, large, on_the_sheet(place, (0, 0, *size)))
    if area is None:
        visitor.faults.append(f"{paper['id']}: the cut of {path} shows other print")
        return
    if not is_boxed(seen, area, IN_QUESTION):
        visitor.faults.append(f"{paper['id']}: the cut of {path} marks other print")


def boxes_on_their_print(visitor: Visitor) -> None:
    placed = json.loads(PLACED.read_text(encoding="utf-8"))
    boxes = cuts = 0
    for paper in placed:
        visitor.arrive(f"#/paper/{paper['id']}", tall=True)
        boxes += boxes_drawn(visitor, ".viewer", paper)
        alike = json.loads(str(visitor.say(SHEETS % json.dumps(".viewer"))))["alike"]
        values = paper["values"]
        last_page = max(place[0] for places in values.values() for place in places)
        single = [path for path in values if len(values[path]) == 1]
        asked = [path for path in single if path not in alike][:1]
        on_the_last = [path for path in single if values[path][0][0] == last_page][-1:]
        for path in dict.fromkeys(asked + on_the_last):
            cut_on_its_print(visitor, paper, path)
            cuts += 1
    hold = next(paper for paper in placed if paper["id"] == ON_HOLD)
    visitor.arrive(f"#/paper/{ON_HOLD}/page", tall=True)
    boxes += boxes_drawn(visitor, "dialog", hold)
    print(f"on their print: {boxes} boxes in question and {cuts} cuts")


def in_forced_colours(visitor: Visitor) -> None:
    placed = json.loads(PLACED.read_text(encoding="utf-8"))
    hold = next(paper for paper in placed if paper["id"] == ON_HOLD)
    visitor.look(DESK, "dark", "active")
    visitor.arrive(f"#/paper/{ON_HOLD}", tall=True)
    visitor.expect("matchMedia('(forced-colors: active)').matches", "no forced colours")
    boxes_drawn(visitor, ".viewer", hold)
    visitor.arrive("#/scorecard")
    visitor.marks_stand()
    for address in ("#/papers", "#/how"):
        visitor.arrive(address)
        visitor.expect(MARKED, f"{address}: a box is not seen in forced colours")
    visitor.look(DESK, "light")


def the_scorecard(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.click("the scorecard", ".notes")
    visitor.expect("location.hash === '#/scorecard'", "no way to the scorecard")
    visitor.expect(is_focused("h1"), "the focus is not on the scorecard's headline")
    visitor.expect(
        "document.title === 'Scorecard · Fair Copy'", "the scorecard has another title"
    )
    visitor.check("the scorecard")
    visitor.marks_stand()
    for fold in FOLDS:
        visitor.click(fold, ".fold")
    visitor.expect(
        "document.querySelector('.fold:not([open])') === null", "a fold stays shut"
    )
    visitor.check("the scorecard with every fold open")
    visitor.click("Queue", ".ways")
    visitor.expect("document.querySelector('.group') !== null", "no way to the queue")


def the_scorecard_on_paper(visitor: Visitor) -> None:
    visitor.arrive("#/scorecard")
    visitor.expect(
        f"!({UNFOLDED.strip()})", "the folds are open before they are printed"
    )
    visitor.browser.call("Emulation.setEmulatedMedia", media="print")
    visitor.expect(UNFOLDED.strip(), "a fold is not printed")
    visitor.browser.call("Emulation.setEmulatedMedia", media="")


def came_to(visitor: Visitor, name: str, address: str, title: str) -> None:
    visitor.arrive()
    visitor.click(name, ".ways")
    visitor.expect(f"location.hash === {json.dumps(address)}", f"no way to {name}")
    visitor.expect(is_focused("h1"), f"the focus is not on the headline of {name}")
    visitor.expect(
        f"document.title === {json.dumps(f'{title} · Fair Copy')}",
        f"{name} has another title",
    )
    visitor.check(name)


def every_fold_open(visitor: Visitor) -> None:
    for _ in range(MOST_TABS):
        shut = visitor.say(
            "[...document.querySelectorAll('main .fold:not([open]) > summary')]"
            ".find((one) => one.checkVisibility())?.textContent.trim() ?? null"
        )
        if shut is None:
            return
        visitor.click(str(shut), ".fold:not([open])")
    raise FailedRun("a fold stays shut")


def pages_by_their_small_ones() -> list[tuple[str, str]]:
    damage = json.loads(DAMAGED.read_text("utf-8"))
    clean = damage["clean"]["large"]["picture"]
    cuts = {one["id"]: one for one in json.loads(CUT_PAPERS.read_text("utf-8"))}
    wrong = json.loads(WRONG_PAPERS.read_text("utf-8"))["papers"]
    twice = [one for one in wrong if one["twice"] is not None]
    return [
        (clean, clean),
        *(
            (one["small"]["picture"], one["large"]["picture"])
            for one in damage["pages"]
        ),
        *(
            (
                one["printed"]
                if one in twice[1:]
                else cuts[one["id"]]["cut"]["picture"],
                cuts[one["id"]]["page"]["picture"],
            )
            for one in wrong
        ),
    ]


def the_papers(visitor: Visitor) -> None:
    came_to(visitor, "Papers", "#/papers", "Papers")
    visitor.hold(CUTS % json.dumps(json.loads(CUT_PAPERS.read_text("utf-8"))))
    visitor.hold(WHOLE)
    visitor.hold(EACH_LARGE % json.dumps(pages_by_their_small_ones()))
    visitor.expect(
        ONE_AFTER_THE_OTHER.strip(),
        "a page that is opened right after another is shut again",
    )
    every_fold_open(visitor)
    visitor.check("the papers with the truth open")
    visitor.click("Open large: Noise, heavy", ".kinds")
    visitor.expect(LARGE, "a damaged page is not large")
    visitor.check("a damaged page, large")
    if visitor.say("innerWidth") == PHONE:
        visitor.tab_to("Noise, heavy")
        for _ in range(5):
            visitor.key("ArrowRight")
        visitor.until(f"{ASIDE} > 0", "the page moves sideways by the keys")
    visitor.key("Escape")
    visitor.settle()
    visitor.expect(f"!{LARGE}", "the page stays large")
    visitor.expect(
        "document.activeElement.textContent.includes('Noise, heavy')",
        "the focus is not back on the page that was opened",
    )
    visitor.click("Open the page large", ".others")
    visitor.expect(
        "document.querySelector('dialog figcaption').textContent.includes("
        "'FATURA, CC BY 4.0')",
        "a page of FATURA is large without its licence",
    )
    visitor.click("Back to the papers", "dialog")
    visitor.expect(f"!{LARGE}", "the page of FATURA stays large")


def room_of_pictures(visitor: Visitor, address: str) -> None:
    try:
        visitor.browser.call("Fetch.enable", patterns=[{"resourceType": "Image"}])
        visitor.browser.call("Page.navigate", url="about:blank")
        visitor.browser.call("Page.navigate", url=visitor.base + address)
        visitor.until(
            "document.querySelector('main img') !== null"
            " && document.fonts.status === 'loaded'",
            f"{address} without its pictures",
        )
        visitor.expect(
            "[...document.images].every((one) => one.naturalWidth === 0)",
            f"{address}: a picture came though it was held back",
        )
        room = json.loads(str(visitor.say(ROOM)))
        visitor.browser.call("Page.navigate", url="about:blank")
        visitor.until("location.href === 'about:blank'", f"the end of {address}")
    finally:
        visitor.browser.call("Fetch.disable")
    visitor.arrive(address)
    visitor.expect(
        "[...document.querySelectorAll('main img')].every((one) =>"
        " !one.checkVisibility() || (one.complete && one.naturalWidth > 0))",
        f"{address}: a picture has not come",
    )
    taken = json.loads(str(visitor.say(ROOM)))
    if room != taken:
        visitor.faults.append(f"{address}: pictures move it, {room} to {taken}")


def pictures_have_their_room(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.browser.call("Network.enable")
    visitor.browser.call("Network.setCacheDisabled", cacheDisabled=True)
    try:
        for address in (
            "#/",
            f"#/paper/{VIETNAMESE}",
            f"#/paper/{VIETNAMESE}/poNumber",
            "#/papers",
            "#/how",
        ):
            room_of_pictures(visitor, address)
    finally:
        visitor.browser.call("Network.setCacheDisabled", cacheDisabled=False)


def how_it_works(visitor: Visitor) -> None:
    came_to(visitor, "How it works", "#/how", "How it works")
    placed = json.loads(WALKED.read_text("utf-8"))["placed"]
    visitor.hold(PLACES % json.dumps(placed))
    every_fold_open(visitor)
    visitor.check("how it works with every fold open")
    visitor.click("The papers", ".steps")
    visitor.expect("location.hash === '#/papers'", "no way from there to the papers")


def by_keys_alone(visitor: Visitor) -> None:
    visitor.arrive()
    tabs = [visitor.tab_to("Open an invoice on hold")]
    visitor.key("Enter")
    visitor.settle()
    for answer in ("A reads", "B reads", NO_ONE_RATE):
        tabs.append(visitor.tab_to(answer))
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
        link = f"document.querySelectorAll('.row h4 a')[{at}]"
        name = visitor.say(f"{link}.innerText.replace(/\\s+/g, ' ')")
        visitor.say(f"{link}.click()")
        visitor.settle()
        visitor.expect(
            f"document.querySelector('h1').innerText.replace(/\\s+/g, ' ')"
            f" === {json.dumps(name)}",
            f"the queue calls it {name}",
        )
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
            "#/scorecard",
            "#/papers",
            "#/how",
            *(f"#/paper/{one}" for one in (ON_HOLD, VIETNAMESE, FATURA)),
        ):
            visitor.arrive(address)
            wide = visitor.say(WIDE)
            if wide != 0:
                visitor.faults.append(
                    f"{width} px, {address or 'queue'}: {wide} px wide"
                )
        words_stay_whole(visitor, f"{width} px")


WAYS: tuple[Callable[[Visitor], None], ...] = (
    a_paper_is_released,
    a_table_is_answered,
    a_foreign_paper,
    nothing_to_lean_on,
    the_scorecard,
    the_papers,
    pictures_have_their_room,
    how_it_works,
)
ONCE_A_WIDTH = (by_keys_alone, a_table_by_single_taps, two_tabs, every_paper)
AT_THE_DESK = (boxes_on_their_print, in_forced_colours, the_scorecard_on_paper)


CURRENT = "document.querySelector('.card-current')"


def three_released(visitor: Visitor) -> None:
    visitor.arrive()
    visitor.click("Open an invoice on hold")
    for answer in ("A reads", "B reads", NO_ONE_RATE):
        visitor.click(answer, ".card-current")
    visitor.click("Back to the queue")
    visitor.say(f"location.hash = '#/paper/{SECOND}'")
    visitor.settle()
    for answer in ("B reads", NO_ONE_RATE):
        visitor.click(answer, ".card-current")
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


def on_the_scorecard(visitor: Visitor) -> None:
    visitor.arrive("#/scorecard")


def on_the_open_scorecard(visitor: Visitor) -> None:
    visitor.arrive("#/scorecard")
    for fold in FOLDS:
        visitor.click(fold, ".fold")


def on_how_it_works(visitor: Visitor) -> None:
    visitor.arrive("#/how")


def on_the_papers(visitor: Visitor) -> None:
    visitor.arrive("#/papers")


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
    ("13-scorecard", on_the_scorecard, PHONE, "light", "generated"),
    ("14-scorecard", on_the_scorecard, DESK, "light", "generated"),
    ("15-scorecard-open", on_the_open_scorecard, DESK, "light", "generated"),
    ("16-scorecard", on_the_scorecard, DESK, "dark", "generated"),
    ("17-scorecard-open", on_the_open_scorecard, PHONE, "light", "generated"),
    ("18-how", on_how_it_works, PHONE, "light", "generated"),
    ("19-how", on_how_it_works, DESK, "light", "generated"),
    ("20-how", on_how_it_works, PHONE, "dark", "generated"),
    ("21-how", on_how_it_works, DESK, "dark", "generated"),
    ("22-papers", on_the_papers, PHONE, "light", "FATURA"),
    ("23-papers", on_the_papers, DESK, "light", "FATURA"),
    ("24-papers", on_the_papers, PHONE, "dark", "FATURA"),
    ("25-papers", on_the_papers, DESK, "dark", "FATURA"),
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
    print(way.__name__, flush=True)
    try:
        way(visitor)
    except FailedRun as failure:
        visitor.faults.append(f"{way.__name__} ends: {failure}")


def run_only(visitor: Visitor, names: list[str]) -> None:
    one_width = {with_large_text: PHONE, **dict.fromkeys(AT_THE_DESK, DESK)}
    for way in (*WAYS, *ONCE_A_WIDTH, *one_width, every_width):
        if way.__name__ in names:
            for width in (one_width[way],) if way in one_width else (PHONE, DESK):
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
        for way in ONCE_A_WIDTH:
            walk(visitor, way)
        if width == PHONE:
            walk(visitor, with_large_text)
    for way in AT_THE_DESK:
        visitor.look(DESK, "light")
        walk(visitor, way)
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
    profiles = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
    with served(SITE) as base, profiles as profile:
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
