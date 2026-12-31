from collections.abc import Callable, Iterable

from fair_copy_batch.guard.rules import Word


def asked_in_time[Page](
    pages: Iterable[Page], ask: Callable[[Page], None], clock: Callable[[], float]
) -> dict[Page, Word]:
    raise NotImplementedError
