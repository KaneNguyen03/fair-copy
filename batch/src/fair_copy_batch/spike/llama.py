import base64
import http.client
import json
import math
import re
import socket
import subprocess
import time
from dataclasses import dataclass
from pathlib import Path

THREADS = 4
CONTEXT = 8192


class UnixConnection(http.client.HTTPConnection):
    def __init__(self, socket_path: Path, timeout: float) -> None:
        super().__init__("localhost", timeout=timeout)
        self.socket_path = socket_path

    def connect(self) -> None:
        unix = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        unix.settimeout(self.timeout)
        unix.connect(str(self.socket_path))
        self.sock = unix


@dataclass(frozen=True)
class Reply:
    content: str
    values: dict[str, object] | None
    min_probs: dict[str, float | None]
    token_count: int
    tail: list[str]
    wall_seconds: float
    prompt_tokens: int | None
    prompt_ms: float | None
    predicted_tokens: int | None
    predicted_ms: float | None


def call(
    socket_path: Path, path: str, body: dict[str, object] | None, timeout: float
) -> object:
    connection = UnixConnection(socket_path, timeout)
    try:
        if body is None:
            connection.request("GET", path)
        else:
            payload = json.dumps(body).encode()
            connection.request(
                "POST", path, payload, {"Content-Type": "application/json"}
            )
        response = connection.getresponse()
        data = response.read()
        if response.status != 200:
            raise RuntimeError(f"llama-server answered {response.status} on {path}")
        return json.loads(data)
    finally:
        connection.close()


def start_server(
    binary: Path, model: Path, projector: Path, socket_path: Path, log: Path
) -> tuple[subprocess.Popen[bytes], float]:
    started = time.monotonic()
    with log.open("wb") as sink:
        process = subprocess.Popen(
            [
                str(binary),
                "-m",
                str(model),
                "--mmproj",
                str(projector),
                "--host",
                str(socket_path),
                "-t",
                str(THREADS),
                "-tb",
                str(THREADS),
                "-c",
                str(CONTEXT),
                "-np",
                "1",
                "--no-webui",
                "--offline",
                "--no-cache-prompt",
            ],
            stdout=sink,
            stderr=subprocess.STDOUT,
            stdin=subprocess.DEVNULL,
        )
    while True:
        if process.poll() is not None:
            raise RuntimeError("llama-server exited while loading")
        if time.monotonic() - started > 900:
            process.kill()
            raise RuntimeError("llama-server did not load in 900 s")
        try:
            call(socket_path, "/health", None, 5)
            return process, time.monotonic() - started
        except (OSError, RuntimeError, ValueError):
            time.sleep(0.5)


def image_part(png: bytes) -> dict[str, object]:
    encoded = base64.b64encode(png).decode()
    return {
        "type": "image_url",
        "image_url": {"url": f"data:image/png;base64,{encoded}"},
    }


def value_spans(content: str, fields: tuple[str, ...]) -> dict[str, tuple[int, int]]:
    spans = {}
    for field in fields:
        match = re.search(rf'"{field}"\s*:\s*("((?:[^"\\]|\\.)*)"|null)', content)
        if match:
            spans[field] = (
                match.span(2) if match.group(2) is not None else match.span(1)
            )
    return spans


def min_probs(
    content: str, tokens: list[tuple[str, float]], fields: tuple[str, ...]
) -> dict[str, float | None]:
    offsets = []
    position = 0
    for text, logprob in tokens:
        offsets.append((position, position + len(text), logprob))
        position += len(text)
    shift = "".join(text for text, _ in tokens).find(content) if content else -1
    found: dict[str, float | None] = dict.fromkeys(fields)
    if shift < 0:
        return found
    for field, (value_start, value_end) in value_spans(content, fields).items():
        start, end = value_start + shift, value_end + shift
        if start == end:
            continue
        overlapping = [
            lp for begin, finish, lp in offsets if begin < end and finish > start
        ]
        if overlapping:
            found[field] = math.exp(min(overlapping))
    return found


def ask(
    socket_path: Path,
    parts: list[dict[str, object]],
    schema: dict[str, object],
    fields: tuple[str, ...],
    max_tokens: int,
) -> Reply:
    body = {
        "messages": [{"role": "user", "content": parts}],
        "temperature": 0,
        "max_tokens": max_tokens,
        "response_format": {
            "type": "json_schema",
            "json_schema": {"name": "fields", "strict": True, "schema": schema},
        },
        "logprobs": True,
        "top_logprobs": 1,
        "n_probs": 1,
        "cache_prompt": False,
    }
    started = time.monotonic()
    answer = call(socket_path, "/v1/chat/completions", body, 1800)
    wall = time.monotonic() - started
    if not isinstance(answer, dict):
        raise RuntimeError("llama-server returned no object")
    choice = answer["choices"][0]
    content = choice["message"]["content"] or ""
    entries = (choice.get("logprobs") or {}).get("content") or []
    tokens = [(entry["token"], float(entry["logprob"])) for entry in entries]
    try:
        parsed = json.loads(content)
        values = parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        values = None
    timings = answer.get("timings") or {}
    return Reply(
        content=content,
        values=values,
        min_probs=min_probs(content, tokens, fields),
        token_count=len(tokens),
        tail=[text for text, _ in tokens[-3:]],
        wall_seconds=wall,
        prompt_tokens=timings.get("prompt_n"),
        prompt_ms=timings.get("prompt_ms"),
        predicted_tokens=timings.get("predicted_n"),
        predicted_ms=timings.get("predicted_ms"),
    )


def first_token_seconds(socket_path: Path) -> float:
    started = time.monotonic()
    call(
        socket_path,
        "/v1/chat/completions",
        {
            "messages": [{"role": "user", "content": "Say OK."}],
            "max_tokens": 1,
            "temperature": 0,
        },
        600,
    )
    return time.monotonic() - started
