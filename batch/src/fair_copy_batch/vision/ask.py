import argparse
import json
import sys
import time
from pathlib import Path

from fair_copy_batch.reader.ocr import processor
from fair_copy_batch.reader.stored import sha256
from fair_copy_batch.spike.images import normalised_png, size_of
from fair_copy_batch.spike.llama import call, image_part, start_server
from fair_copy_batch.vision.form import GGUF, PROMPT, SCHEMA, SETTINGS, answer_key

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
    picture = sha256(source)
    return {
        "picture": picture,
        "key": answer_key(picture),
        "width": width,
        "height": height,
        "content": choice["message"]["content"] or "",
        "finish": choice["finish_reason"],
        "tokens": [
            [bytes(entry["bytes"]).decode("latin-1"), round(entry["logprob"], 5)]
            for entry in entries
        ],
        "promptTokens": timings["prompt_n"],
        "cachedTokens": timings.get("cache_n", 0),
        "answerTokens": timings["predicted_n"],
        "promptSeconds": round(timings["prompt_ms"] / 1000, 3),
        "seconds": round(seconds, 3),
    }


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
    read, kept = 0, 0
    try:
        for picture in sorted(options.pictures.iterdir()):
            source = picture.read_bytes()
            if sha256(source) != picture.name:
                raise RuntimeError(f"picture {picture.name} does not match its name")
            target = out / f"{answer_key(picture.name)}.json"
            if target.is_file():
                kept += 1
                continue
            partial = target.with_suffix(".part")
            partial.write_text(json.dumps(asked(socket, source), ensure_ascii=False))
            partial.replace(target)
            read += 1
    finally:
        process.terminate()
        process.wait(timeout=60)
    (private / "model.json").write_text(
        json.dumps(
            {
                "processor": processor(),
                "loadSeconds": round(load_seconds, 3),
                "read": read,
                "kept": kept,
            }
        )
    )
    print(f"read {read} pictures, {kept} already read")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
