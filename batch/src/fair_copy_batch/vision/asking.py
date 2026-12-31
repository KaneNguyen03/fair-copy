from collections.abc import Callable, Iterable

from fair_copy_batch.guard.rules import ASKING_SECONDS, RefusedFile, Word


def asked_in_time[Page](
    pages: Iterable[Page], ask: Callable[[Page], None], clock: Callable[[], float]
) -> dict[Page, RefusedFile]:
    until = clock() + ASKING_SECONDS
    refused = {}
    for page in pages:
        if clock() >= until:
            refused[page] = RefusedFile(Word.NOT_ASKED)
            continue
        try:
            ask(page)
        except RefusedFile as refusal:
            refused[page] = refusal
    return refused
