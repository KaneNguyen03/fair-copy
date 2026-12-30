from typing import TypedDict


class Likely(TypedDict):
    id: int


class Entry(Likely):
    bytes: list[int]
    logprob: float
    top_logprobs: list[Likely]


def tokens_of(content: str, entries: list[Entry]) -> dict[str, list[float]]:
    texts = [bytes(entry["bytes"]) for entry in entries]
    own = content.encode()
    first = b"".join(texts).find(own)
    if first < 0:
        raise RuntimeError("llama-server returned tokens that do not spell its answer")
    tokens: list[float] = []
    overruled: list[float] = []
    at = -first
    for text, entry in zip(texts, entries, strict=True):
        start, at = max(at, 0), at + len(text)
        length = min(at, len(own)) - start
        if length > 0:
            tokens += [length, round(entry["logprob"], 4) or 0]
            if entry["top_logprobs"][0]["id"] != entry["id"]:
                overruled.append(start)
    return {"tokens": tokens, "overruled": overruled}
