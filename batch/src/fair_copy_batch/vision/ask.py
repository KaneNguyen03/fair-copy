import argparse
import json
import sys
import time
from pathlib import Path

from fair_copy_batch.guard.door import read_in
from fair_copy_batch.guard.rules import Word
from fair_copy_batch.reader.ocr import processor
from fair_copy_batch.reader.stored import sha256
from fair_copy_batch.spike.images import normalised_png, size_of
from fair_copy_batch.spike.llama import call, image_part, start_server
from fair_copy_batch.vision.asking import asked_in_time
from fair_copy_batch.vision.form import GGUF, PROMPT, SCHEMA, SETTINGS, answer_key
from fair_copy_batch.vision.tokens import tokens_of

LONGEST_WAIT = 3600.0


def body_for(png: bytes) -> dict[str, object]:
    return {
        "messages": [
            {
                "role": "user",
                "content": [image_part(png), {"type": "text", "text": PROMPT}],
            }
        ],
        "temperature": SETTINGS["temperature"],
        "max_tokens": SETTINGS["most answer tokens"],
        "response_format": {
            "type": "json_schema",
            "json_schema": {"name": "form", "strict": True, "schema": SCHEMA},
        },
        "logprobs": True,
        "top_logprobs": 1,
        "post_sampling_probs": False,
        "cache_prompt": False,
    }


def asked(socket: Path, source: bytes) -> dict[str, object]:
    png = normalised_png(source, int(str(SETTINGS["longest side"])))
    width, height = size_of(png)
    started = time.monotonic()
    answer = call(socket, "/v1/chat/completions", body_for(png), LONGEST_WAIT)
    seconds = time.monotonic() - started
    if not isinstance(answer, dict):
        raise RuntimeError("llama-server returned no object")
    choice = answer["choices"][0]
    timings = answer["timings"]
    entries = (choice.get("logprobs") or {}).get("content") or []
    content = choice["message"]["content"] or ""
    picture = sha256(source)
    return {
        "picture": picture,
        "key": answer_key(picture),
        "width": width,
        "height": height,
        "content": content,
        "finish": choice["finish_reason"],
        **tokens_of(content, entries),
        "promptTokens": timings["prompt_n"],
        "cachedTokens": timings.get("cache_n", 0),
        "answerTokens": timings["predicted_n"],
        "promptSeconds": round(timings["prompt_ms"] / 1000, 3),
        "seconds": round(seconds, 3),
    }


def answer_of(folder: Path, picture: Path) -> Path:
    return folder / f"{answer_key(picture.name)}.json"


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.vision.ask")
    parser.add_argument("--pictures", type=Path, required=True)
    parser.add_argument("--gguf", type=Path, required=True)
    parser.add_argument("--server", type=Path, required=True)
    parser.add_argument("--private", type=Path, required=True)
    options = parser.parse_args(arguments)
    private: Path = options.private
    out = private / "answers"
    out.mkdir(parents=True, exist_ok=True)
    socket = private / "llama.sock"
    process, load_seconds = start_server(
        options.server,
        options.gguf / GGUF[0],
        options.gguf / GGUF[1],
        socket,
        private / "llama-server.log",
    )
    pictures = sorted(options.pictures.iterdir())
    kept = [one for one in pictures if answer_of(out, one).is_file()]

    def ask(picture: Path) -> None:
        source = read_in(picture)
        if sha256(source) != picture.name:
            raise RuntimeError(f"picture {picture.name} does not match its name")
        target = answer_of(out, picture)
        partial = target.with_suffix(".part")
        partial.write_text(json.dumps(asked(socket, source), ensure_ascii=False))
        partial.replace(target)

    try:
        left = [one for one in pictures if one not in kept]
        refused = asked_in_time(left, ask, time.monotonic)
    finally:
        process.terminate()
        process.wait(timeout=60)
    read = len(left) - len(refused)
    late = sum(one.word == Word.NOT_ASKED for one in refused.values())
    (private / "refused.json").write_text(
        json.dumps({picture.name: one.told() for picture, one in refused.items()})
    )
    (private / "model.json").write_text(
        json.dumps(
            {
                "processor": processor(),
                "loadSeconds": round(load_seconds, 3),
                "read": read,
                "kept": len(kept),
            }
        )
    )
    print(
        f"read {read} pictures, {len(kept)} already read,"
        f" {len(refused) - late} refused, {late} not asked since the time was up"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
