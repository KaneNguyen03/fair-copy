import random
import unicodedata

from fair_copy_batch.mapper.words import Line, Word, lines_of

LOOK_ALIKES = {
    "O": "0",
    "0": "O",
    "I": "1",
    "l": "1",
    "1": "l",
    "S": "5",
    "5": "S",
    "B": "8",
    "8": "B",
    "Z": "2",
    "2": "Z",
}
STRIP = 0.08


def without_accents(text: str) -> str:
    apart = unicodedata.normalize("NFD", text.replace("đ", "d").replace("Đ", "D"))
    return "".join(char for char in apart if not unicodedata.combining(char))


def misread(word: Word, rate: float, chance: random.Random) -> Word:
    text = without_accents(word.text) if chance.random() < rate else word.text
    kept = (char for char in text if not char.isdigit() or chance.random() >= rate / 4)
    swapped = (
        LOOK_ALIKES[char]
        if char in LOOK_ALIKES and chance.random() < rate / 4
        else char
        for char in kept
    )
    return Word("".join(swapped), word.box, word.page, word.score)


def halves(word: Word, at: int) -> list[Word]:
    left, top, right, bottom = word.box
    middle = left + (right - left) * at / len(word.text)
    return [
        Word(word.text[:at], (left, top, middle, bottom), word.page, word.score),
        Word(word.text[at:], (middle, top, right, bottom), word.page, word.score),
    ]


def joined(first: Word, second: Word) -> Word:
    return Word(
        first.text + second.text,
        (
            first.left,
            min(first.top, second.top),
            second.right,
            max(first.bottom, second.bottom),
        ),
        first.page,
        min(first.score, second.score),
    )


def broken_line(line: Line, rate: float, chance: random.Random) -> list[Word]:
    words: list[Word] = []
    for word in line.words:
        if words and chance.random() < rate and word.left - words[-1].right < 0.03:
            words[-1] = joined(words[-1], word)
            continue
        if len(word.text) >= 4 and chance.random() < rate / 2:
            words += halves(word, chance.randrange(1, len(word.text)))
            continue
        words.append(word)
    if len(words) >= 2 and chance.random() < rate / 2:
        cut = chance.randrange(1, len(words))
        down = 0.8 * (line.bottom - line.top)
        words = words[:cut] + [
            Word(
                word.text,
                (word.left, word.top + down, word.right, word.bottom + down),
                word.page,
                word.score,
            )
            for word in words[cut:]
        ]
    read = [misread(word, rate, chance) for word in words]
    return [word for word in read if word.text]


def broken(words: list[Word], rate: float, seed: str) -> list[Word]:
    chance = random.Random(seed)
    found: list[Word] = []
    for line in lines_of(words):
        found += broken_line(line, rate, chance)
    if chance.random() < rate:
        start = chance.uniform(0.35, 0.9 - STRIP)
        found = [word for word in found if not start <= word.centre <= start + STRIP]
    chance.shuffle(found)
    return found
