from typing import cast


def lengths_and_logprobs(content: str, entries: list[dict[str, object]]) -> list[float]:
    texts = [bytes(cast(list[int], entry["bytes"])) for entry in entries]
    own = content.encode()
    first = b"".join(texts).find(own)
    if first < 0:
        raise RuntimeError("llama-server returned tokens that do not spell its answer")
    kept: list[float] = []
    at = -first
    for text, entry in zip(texts, entries, strict=True):
        length = min(at + len(text), len(own)) - max(at, 0)
        at += len(text)
        if length > 0:
            kept += [length, round(cast(float, entry["logprob"]), 4) or 0]
    return kept
