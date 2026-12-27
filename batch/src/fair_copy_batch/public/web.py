import http.client
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import IO

USER_AGENT = "fair-copy-data/1.0"
LONGEST_WAIT = 120.0
TRUSTED = {"huggingface.co": (".hf.co",)}
CONTENT_RANGE = re.compile(r"bytes (\d+)-(\d+)/(\d+)")


class Refused(Exception):
    pass


class SameHostOnly(urllib.request.HTTPRedirectHandler):
    def redirect_request(
        self,
        req: urllib.request.Request,
        fp: IO[bytes],
        code: int,
        msg: str,
        headers: http.client.HTTPMessage,
        newurl: str,
    ) -> urllib.request.Request | None:
        asked = urllib.parse.urlsplit(req.full_url).hostname
        told = urllib.parse.urlsplit(newurl).hostname
        if told != asked and not (told or "").endswith(TRUSTED.get(asked or "", ())):
            message = f"{asked} redirected to another host, {told}; nothing was taken"
            raise Refused(message)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


@dataclass
class Client:
    pace: float = 2.0
    tries: int = 4
    sleep: Callable[[float], None] = time.sleep
    last: dict[str, float] = field(default_factory=dict)

    def wait_turn(self, host: str) -> None:
        since = time.monotonic() - self.last.get(host, -self.pace)
        if since < self.pace:
            self.sleep(self.pace - since)
        self.last[host] = time.monotonic()

    def get(
        self,
        url: str,
        expect: str,
        byte_range: tuple[int, int, int] | None = None,
    ) -> bytes:
        host = urllib.parse.urlsplit(url).hostname or ""
        opener = urllib.request.build_opener(SameHostOnly)
        headers = {"User-Agent": USER_AGENT, "Accept": "*/*"}
        if byte_range is not None:
            headers["Range"] = f"bytes={byte_range[0]}-{byte_range[1]}"
        for attempt in range(self.tries):
            self.wait_turn(host)
            try:
                with opener.open(
                    urllib.request.Request(url, headers=headers), timeout=120
                ) as answer:
                    body = answer.read()
                    return checked(url, answer, body, expect, byte_range)
            except http.client.IncompleteRead as error:
                message = f"{url} broke off after {len(error.partial)} bytes"
                raise Refused(message) from error
            except urllib.error.HTTPError as error:
                if error.code not in (429, 503) or attempt == self.tries - 1:
                    message = f"{host} answered {error.code} for {url}"
                    raise Refused(message) from error
                told = error.headers.get("Retry-After", "")
                wait = float(told) if told.isdigit() else self.pace * 2 ** (attempt + 1)
                self.sleep(min(LONGEST_WAIT, wait))
        message = f"{host} gave nothing usable for {url}"
        raise Refused(message)


def checked(
    url: str,
    answer: http.client.HTTPResponse,
    body: bytes,
    expect: str,
    byte_range: tuple[int, int, int] | None,
) -> bytes:
    headers = answer.headers
    status = answer.status
    kind = headers.get("Content-Type", "")
    if not kind.startswith(expect):
        message = (
            f"{url} answered with {kind or 'no type'} where {expect} was asked for"
        )
        raise Refused(message)
    length = headers.get("Content-Length")
    if length is not None and int(length) != len(body):
        message = f"{url} sent {len(body)} of the {length} bytes it announced"
        raise Refused(message)
    if byte_range is None:
        return body
    first, last, total = byte_range
    found = CONTENT_RANGE.fullmatch(headers.get("Content-Range", ""))
    if status != 206 or found is None:
        message = f"{url} did not answer the range {first}-{last} with a part"
        raise Refused(message)
    if tuple(map(int, found.groups())) != (first, last, total):
        message = (
            f"{url} sent {found.group(0)} where bytes {first}-{last}/{total} were asked"
            " for: another file or another revision"
        )
        raise Refused(message)
    if len(body) != last - first + 1:
        message = f"{url} sent {len(body)} bytes of the {last - first + 1} asked for"
        raise Refused(message)
    return body
