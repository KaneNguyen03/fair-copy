import argparse
import base64
import hashlib
import json
import os
import select
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

MOCKUPS = Path("docs/design/mockups")
SCREENSHOTS = Path("docs/design/screenshots")
ALLOWED = Path("tools/allowed_media.json")
LONGEST_ANSWER = 60

shots = (
    ("01-queue-390-light", "queue.html", 390, "light"),
    ("02-queue-1280-light", "queue.html", 1280, "light"),
    ("03-review-390-light", "review.html", 390, "light"),
    ("04-review-1024-light", "review.html", 1024, "light"),
    ("05-review-1280-light", "review.html", 1280, "light"),
    ("06-review-1280-dark", "review.html", 1280, "dark"),
    ("07-cases-390-light", "cases.html", 390, "light"),
    ("08-cases-1280-light", "cases.html", 1280, "light"),
    ("09-scorecard-390-light", "scorecard.html", 390, "light"),
    ("10-scorecard-1280-light", "scorecard.html", 1280, "light"),
    ("11-test-set-390-light", "test-set.html", 390, "light"),
    ("12-test-set-1280-light", "test-set.html", 1280, "light"),
)


class ThrownInThePage(RuntimeError):
    pass


class Browser:
    def __init__(self, binary: str, profile: str) -> None:
        commands_read, self.commands = os.pipe()
        self.replies, replies_write = os.pipe()
        self.process = subprocess.Popen(
            [
                "sh",
                "-c",
                f'exec "$0" "$@" 3<&{commands_read} 4>&{replies_write}',
                binary,
                "--headless",
                "--remote-debugging-pipe",
                f"--user-data-dir={profile}",
                "--no-first-run",
                "--no-sandbox",
                "--hide-scrollbars",
                "--force-color-profile=srgb",
            ],
            pass_fds=(commands_read, replies_write),
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        os.close(commands_read)
        os.close(replies_write)
        self.pending = b""
        self.next_id = 0
        target = self.call("Target.createTarget", url="about:blank")["targetId"]
        self.session = self.call(
            "Target.attachToTarget", targetId=target, flatten=True
        )["sessionId"]

    def call(self, method: str, **params: object) -> dict[str, Any]:
        self.next_id += 1
        message = {"id": self.next_id, "method": method, "params": params}
        if method.split(".")[0] not in {"Target", "Browser"}:
            message["sessionId"] = self.session
        os.write(self.commands, json.dumps(message).encode() + b"\0")
        while True:
            while b"\0" not in self.pending:
                if not select.select([self.replies], [], [], LONGEST_ANSWER)[0]:
                    raise RuntimeError(f"the browser gives no answer to {method}")
                chunk = os.read(self.replies, 1 << 20)
                if not chunk:
                    raise RuntimeError(f"the browser closed during {method}")
                self.pending += chunk
            raw, self.pending = self.pending.split(b"\0", 1)
            reply = json.loads(raw)
            if reply.get("id") != self.next_id:
                continue
            if "error" in reply:
                raise RuntimeError(f"{method}: {reply['error']}")
            result: dict[str, Any] = reply["result"]
            return result

    def evaluate(self, expression: str) -> object:
        result = self.call(
            "Runtime.evaluate",
            expression=expression,
            awaitPromise=True,
            returnByValue=True,
        )
        if "exceptionDetails" in result:
            thrown = result["exceptionDetails"]
            raise ThrownInThePage(
                thrown.get("exception", {}).get("description") or thrown["text"]
            )
        return result["result"].get("value")

    def shoot(self, page: Path, width: int, scheme: str) -> bytes:
        phone = width < 600
        metrics = {"width": width, "deviceScaleFactor": 2 if phone else 1}
        self.call(
            "Emulation.setDeviceMetricsOverride", height=900, mobile=phone, **metrics
        )
        self.call(
            "Emulation.setEmulatedMedia",
            features=[
                {"name": "prefers-color-scheme", "value": scheme},
                {"name": "prefers-reduced-motion", "value": "reduce"},
            ],
        )
        url = page.resolve().as_uri()
        self.call("Page.navigate", url=url)
        ready = (
            f"location.href === {json.dumps(url)} && document.readyState === 'complete'"
        )
        deadline = time.monotonic() + 30
        while not self.evaluate(ready):
            if time.monotonic() > deadline:
                raise RuntimeError(f"{page} did not load")
            time.sleep(0.1)
        self.evaluate("document.fonts.ready.then(() => true)")
        height = self.evaluate("document.documentElement.scrollHeight")
        self.call(
            "Emulation.setDeviceMetricsOverride", height=height, mobile=phone, **metrics
        )
        height = self.evaluate("document.documentElement.scrollHeight")
        self.call(
            "Emulation.setDeviceMetricsOverride", height=height, mobile=phone, **metrics
        )
        shot = self.call("Page.captureScreenshot", format="png", fromSurface=True)
        return base64.b64decode(shot["data"])

    def close(self) -> None:
        self.process.terminate()
        self.process.wait(timeout=30)
        os.close(self.commands)
        os.close(self.replies)


def capture(binary: str, root: Path, names: set[str]) -> None:
    (root / SCREENSHOTS).mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as profile:
        browser = Browser(binary, profile)
        try:
            for name, page, width, scheme in shots:
                if names and name not in names:
                    continue
                image = browser.shoot(root / MOCKUPS / page, width, scheme)
                (root / SCREENSHOTS / f"{name}.png").write_bytes(image)
                print(f"{name}.png {len(image)} bytes")
        finally:
            browser.close()


def allowed_entries(root: Path) -> list[dict[str, str]]:
    source = root / ALLOWED
    kept = [
        entry
        for entry in (
            json.loads(source.read_text(encoding="utf-8")) if source.is_file() else []
        )
        if not entry["path"].startswith(f"{SCREENSHOTS.as_posix()}/")
    ]
    screenshots = [
        {
            "path": path.relative_to(root).as_posix(),
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
            "source": "generated",
            "licence": "MIT",
        }
        for path in sorted((root / SCREENSHOTS).glob("*.png"))
    ]
    return kept + screenshots


def allow(root: Path) -> None:
    entries = allowed_entries(root)
    (root / ALLOWED).write_text(json.dumps(entries, indent=2) + "\n", encoding="utf-8")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", help="a Chromium binary; without it, only list")
    parser.add_argument("--only", action="append", default=[])
    options = parser.parse_args(arguments)
    root = Path.cwd()
    if options.browser:
        capture(options.browser, root, set(options.only))
    allow(root)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
