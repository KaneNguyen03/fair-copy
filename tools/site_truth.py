from collections.abc import Sequence

import cv2
import numpy as np
from numpy.typing import NDArray

Picture = NDArray[np.uint8]
Area = tuple[float, float, float, float]

IN_QUESTION = (179, 38, 30)
CHOSEN = (31, 42, 68)
SAME_COLOUR = 26
ACROSS = 2
LEAST_OF_A_SIDE = 0.3
LEAST_ALIKE = 0.75

TELLS = """
(() => {
  const text = (one) => (document.querySelector(one)?.textContent ?? '')
    .replace(/\\s+/g, ' ').trim();
  const faults = [];
  const stamp = text('.paper-stands .stamp');
  const held = "Held against the shop's records";
  const none = 'No records are kept for this paper';
  const free = "Nothing in the shop's records speaks against it";
  const told = {
    'On hold': [/^On hold for (one reason|\\w+ reasons)$/, /It stays on hold: \\w/],
    'Needs review': [`${held}|${none}`, /It stays to be looked at: \\w/],
    Released: [free, /speaks against it, so the paper is released\\./],
    Settled: [none, /The paper is settled\\./],
  }[stamp];
  const open = parseInt(text('.paper-stands .small')) || 0;
  if (stamp !== '') {
    const [heading, end] = [text('#why'), text('.end')];
    const fits = typeof told[0] === 'string'
      ? told[0].split('|').includes(heading) : told[0].test(heading);
    if (!fits) faults.push(`${stamp} is headed ${heading}`);
    if ((end === '') !== (open > 0)) faults.push(`${open} open and ends ${end}`);
    if (end !== '' && !told[1].test(end)) faults.push(`${stamp} ends ${end}`);
    if (open > 0 && ['Released', 'Settled'].includes(stamp)) {
      faults.push(`${stamp} with ${open} open`);
    }
    const name = text('h1').replace(/ in question$/, '');
    if (!document.title.startsWith(name)) faults.push(`titled ${document.title}`);
  }
  const says = text('.questions [role="status"]');
  if (says !== '') {
    const left = parseInt(/(\\d+) questions? left\\.$/.exec(says)?.[1]);
    if (left !== open) faults.push(`says ${says} with ${open} open`);
    const isRefused = document.querySelector('.card-current .problem') !== null;
    if (says.startsWith('Not taken') && !isRefused) faults.push(`says ${says}`);
  }
  const lines = [...document.querySelectorAll('.lines .cards > li')]
    .map((one) => parseInt(/Line (\\d+)/.exec(one.textContent)?.[1]));
  if (lines.some((line, at) => at > 0 && line < lines[at - 1])) {
    faults.push(`lines stand ${lines}`);
  }
  return JSON.stringify(faults);
})()
"""
MUST_BE_SEEN = ", ".join(
    (
        *(".problem", ".on-record", ".in-doubt-mark", ".card-head p", ".end"),
        *(".reason h3", ".reason dt", ".reason dd", ".sums li", ".reading"),
        *(".paper-stands .stamp", ".row-stands .stamp", ".row-phrases"),
        *(".given li", ".silent", ".two-ways .button", ".clearing [role]"),
    )
)
HIDDEN = f"""
(() => {{
  const faults = [];
  const how = {{ opacityProperty: true, visibilityProperty: true }};
  for (const one of document.querySelectorAll('{MUST_BE_SEEN}')) {{
    if (one.closest('details:not([open])') || one.textContent === '') continue;
    const {{ width, height }} = one.getBoundingClientRect();
    if (!one.checkVisibility(how) || width < 4 || height < 4) {{
      faults.push(`not to be seen: ${{one.className}} ${{one.textContent}}`);
    }}
  }}
  return JSON.stringify(faults);
}})()
"""
COVERED = """
(() => {
  const within = document.querySelector('dialog[open]') ?? document.body;
  const walk = document.createTreeWalker(within, NodeFilter.SHOW_TEXT);
  const aside = '.visually-hidden, .skip, .viewer, .sheet, .alike-lines, .desk,'
    + ' .truth-whole';
  const faults = new Set();
  const range = document.createRange();
  const texts = [];
  const isClipped = (one) => one !== null
    && (getComputedStyle(one).clipPath !== 'none' || isClipped(one.parentElement));
  while (walk.nextNode()) {
    const own = walk.currentNode.parentElement;
    if (walk.currentNode.data.trim() !== '' && !own.closest(aside)
      && !(within === document.body && own.closest('dialog'))
      && own.checkVisibility() && !isClipped(own)) texts.push(walk.currentNode);
  }
  const back = scrollY;
  const end = document.documentElement.scrollHeight;
  for (let y = 0; y < end; y += innerHeight - 60) {
    scrollTo({ top: y, behavior: 'instant' });
    for (const text of texts) {
      const own = text.parentElement;
      range.selectNodeContents(text);
      for (const { left, right, top, bottom } of range.getClientRects()) {
        const middle = (top + bottom) / 2;
        if (right - left < 4 || middle < 1 || middle > innerHeight - 1) continue;
        for (const x of [left + 2, (left + right) / 2, right - 2]) {
          if (x > innerWidth - 1) continue;
          const hit = document.elementFromPoint(x, middle);
          const isOwn = hit !== null && (own.contains(hit) || hit.contains(own)
            || hit.matches('.row h4 a'));
          if (!isOwn) {
            const over = hit?.className || hit?.tagName;
            faults.add(`${over} lies over ${text.data.trim()}`);
          }
        }
      }
    }
  }
  scrollTo({ top: back, behavior: 'instant' });
  return JSON.stringify([...faults].slice(0, 5));
})()
"""


def decoded(png: bytes) -> Picture:
    picture = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR)
    if picture is None:
        raise ValueError("no picture")
    return picture.astype(np.uint8)


def bounds(place: Sequence[float]) -> Area:
    across, down = place[1::2], place[2::2]
    return min(across), min(down), max(across), max(down)


def on_the_sheet(place: Sequence[float], sheet: Area) -> Area:
    left, top, width, height = sheet
    one, two, three, four = bounds(place)
    return (
        left + one * width,
        top + two * height,
        left + three * width,
        top + four * height,
    )


def sides_drawn(
    picture: Picture, area: Area, colour: tuple[int, int, int]
) -> tuple[float, float, float, float]:
    left, top, right, bottom = (round(part) for part in area)
    (height, width, _), around = picture.shape, 2 * ACROSS
    x, y = max(0, min(left - around, width)), max(0, min(top - around, height))
    part = picture[y : max(0, bottom) + around, x : max(0, right) + around, ::-1]
    is_drawn = (np.abs(part.astype(int) - np.array(colour)) <= SAME_COLOUR).all(axis=2)
    left, top, right, bottom = left - x, top - y, right - x, bottom - y

    def share(rows: tuple[int, int], columns: tuple[int, int], along: int) -> float:
        (first, last), (start, end) = rows, columns
        part = is_drawn[max(0, first) : last, max(0, start) : end]
        return float(part.any(axis=along).mean()) if part.size else 0.0

    inner = ACROSS + 2
    return (
        share((top - ACROSS, top + inner), (left, right), 0),
        share((bottom - inner, bottom + ACROSS), (left, right), 0),
        share((top, bottom), (left - ACROSS, left + inner), 1),
        share((top, bottom), (right - inner, right + ACROSS), 1),
    )


def is_boxed(picture: Picture, area: Area, colour: tuple[int, int, int]) -> bool:
    return min(sides_drawn(picture, area, colour)) >= LEAST_OF_A_SIDE


def found_in(cut: Picture, page: Picture, area: Area) -> Area | None:
    left, top, right, bottom = (round(part) for part in area)
    above = min(top, (bottom - top) // 2)
    print_ = page[top - above : bottom + above, left:right]
    if any(part > whole for part, whole in zip(print_.shape, cut.shape, strict=True)):
        return None
    counts = np.full(print_.shape[:2], 255, np.uint8)
    cv2.rectangle(
        counts, (0, above), (right - left - 1, above + bottom - top), 0, 2 * ACROSS + 3
    )
    alike = cv2.matchTemplate(
        cv2.cvtColor(cut, cv2.COLOR_BGR2GRAY),
        cv2.cvtColor(print_, cv2.COLOR_BGR2GRAY),
        cv2.TM_CCOEFF_NORMED,
        mask=counts,
    )
    _, most, _, at = cv2.minMaxLoc(np.where(np.isfinite(alike), alike, -1))
    if most < LEAST_ALIKE:
        return None
    first = at[1] + above
    return at[0], first, at[0] + right - left, first + bottom - top
