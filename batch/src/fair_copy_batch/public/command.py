import argparse
import json
import shutil
import sys
from pathlib import Path

from fair_copy_batch.public.cord import cord_drafts
from fair_copy_batch.public.drafts import Counts, filled_into
from fair_copy_batch.public.fatura import fatura_drafts
from fair_copy_batch.public.fetch import fetch_cord, fetch_fatura
from fair_copy_batch.public.web import Client, Refused

ROOT = Path(__file__).resolve().parents[4]
MANIFEST = ROOT / "docs" / "data" / "manifest.json"
FETCHED = ROOT / "data" / "fetched"
IMPORTED = ROOT / "data" / "imported"
LEAST_FREE = 3_000_000_000


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.public")
    parser.add_argument("step", choices=("fetch", "import"))
    parser.add_argument("source", choices=("cord", "fatura"))
    options = parser.parse_args(arguments)
    if shutil.disk_usage(ROOT).free < LEAST_FREE:
        print("refused: under 3 GB of free disk", file=sys.stderr)
        return 1
    if options.step == "import":
        counts = Counts()
        drafter = cord_drafts if options.source == "cord" else fatura_drafts
        out = IMPORTED / options.source
        filled_into(drafter(FETCHED / options.source, counts), out, counts)
        print(json.dumps(counts.as_dict(), indent=1, ensure_ascii=False))
        return 0
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.is_file() else {}
    try:
        fetcher = fetch_cord if options.source == "cord" else fetch_fatura
        fetcher(Client(), FETCHED, manifest)
    except Refused as refusal:
        print(f"refused: {refusal}", file=sys.stderr)
        return 1
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")
    print(f"fetched {options.source}; manifest written")
    return 0
