import json
import subprocess
from pathlib import Path

from fair_copy_batch.reader.checks import SOURCES, problems
from fair_copy_batch.reader.losses import agreement, split_in_three
from fair_copy_batch.reader.mapping import FEATURES, drafts_of
from fair_copy_batch.reader.pictures import papers_of
from fair_copy_batch.reader.stored import ROOT, SETTINGS, model_hashes
from fair_copy_batch.reader.truths import truths_of

EVALS = ROOT / "evals"
RUNS = ROOT / "batch" / "runs" / "reader"
Item = dict[str, object]


class BrokenRunError(Exception):
    pass


def words_file(split: str) -> Path:
    return EVALS / "words" / f"extractor-a-{split}.json"


def features_file(split: str) -> Path:
    return EVALS / "features" / f"extractor-a-{split}.json"


def losses_file(split: str) -> Path:
    return EVALS / "losses" / f"extractor-a-{split}.json"


def one_a_line(head: Item, name: str, members: list[Item]) -> str:
    def text(value: object) -> str:
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))

    lines = [f" {json.dumps(key)}: {text(value)}," for key, value in head.items()]
    rows = ",\n".join(f"  {text(member)}" for member in members)
    return "\n".join(["{", *lines, f' "{name}": [', rows, " ]", "}", ""])


def saved(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def judged_by_scorer(drafts: Path, truths: Path) -> tuple[list[Item], list[Item]]:
    out = drafts.with_suffix(".judged.json")
    subprocess.run(
        ["node", "tools/judge.ts", str(drafts), str(truths), str(out)],
        cwd=ROOT,
        check=True,
    )
    found = json.loads(out.read_text())
    return found["judged"], found["documents"]


def fatura_judged(split: str, shard: Item) -> None:
    RUNS.mkdir(parents=True, exist_ok=True)
    papers = shard["papers"]
    assert isinstance(papers, list)
    truths = truths_of("fatura", papers_of(split, "fatura"))
    drafts_path, truths_path = RUNS / "fatura.json", RUNS / "fatura.truths.json"
    drafts_path.write_text(json.dumps(drafts_of(papers, "rules"), ensure_ascii=False))
    truths_path.write_text(json.dumps(truths, ensure_ascii=False))
    judged, documents = judged_by_scorer(drafts_path, truths_path)
    places = truths["places"]
    assert isinstance(places, dict)
    shard["judged"] = split_in_three(judged, documents, places, papers)
    shard["placed"] = agreement(places, papers)


def settings_of(shards: list[Item]) -> tuple[dict[str, str], dict[str, object]]:
    readers = [shard["reader"] for shard in shards]
    processors: set[str] = set()
    load = 0.0
    versions: dict[str, str] = {}
    for reader in readers:
        assert isinstance(reader, dict)
        processors.add(str(reader["processor"]))
        load = max(load, float(reader["loadSeconds"]))
        versions = reader["versions"]
    settings = {
        "words": "read from the picture by PP-OCRv5 on GitHub's runners",
        **{f"model {name}": digest for name, digest in model_hashes("latin").items()},
        **versions,
        **{name: str(value) for name, value in SETTINGS.items()},
        "kept": "every text of a CORD receipt withheld; no places kept",
    }
    run: dict[str, object] = {
        "workflow": ".github/workflows/extractor-a.yml",
        "processor": ", ".join(sorted(processors)),
        "loadSeconds": load,
    }
    return settings, run


def drafts_with_receipts(
    mode: str, papers: list[Item], receipts: dict[str, Item], shards: list[Item]
) -> Item:
    own = [paper for paper in papers if paper["source"] != "cord"]
    drafts = drafts_of(own, mode)
    documents = drafts["documents"]
    assert isinstance(documents, list)
    by_id = {
        **{str(one["id"]): one for one in documents},
        **{one: {**found, "source": "cord"} for one, found in receipts.items()},
    }
    settings, run = settings_of(shards)
    return {
        **drafts,
        "settings": {**settings, "rules": str(drafts["rules"]), "mapper": mode},
        "run": run,
        "documents": [by_id[str(paper["id"])] for paper in papers],
    }


def collected(split: str, folder: Path) -> dict[str, int]:
    shards = [
        json.loads(path.read_text()) for path in sorted(folder.glob("*/shard.json"))
    ]
    for shard in shards:
        if shard["source"] == "fatura":
            fatura_judged(split, shard)
    papers = [
        {**paper, "placed": shard["placed"].get(paper["id"])}
        for shard in shards
        for paper in shard["papers"]
    ]
    found = problems(split, papers)
    if found:
        raise BrokenRunError("\n".join(found))
    order = [str(item["id"]) for source in SOURCES for item in papers_of(split, source)]
    papers.sort(key=lambda paper: order.index(str(paper["id"])))
    settings, run = settings_of(shards)
    saved(
        words_file(split),
        one_a_line(
            {"split": split, "settings": settings, "run": run}, "papers", papers
        ),
    )
    receipts: dict[str, dict[str, Item]] = {"rules": {}, "nearest": {}}
    features: dict[str, object] = {}
    lost: dict[str, Item] = {}
    for shard in shards:
        lost.update({str(one["id"]): one for one in shard["judged"]})
        if shard["source"] == "cord":
            receipts["rules"].update({one["id"]: one for one in shard["documents"]})
            receipts["nearest"].update({one["id"]: one for one in shard["nearest"]})
            features.update(shard["features"])
    for mode, found_receipts in receipts.items():
        drafts = drafts_with_receipts(mode, papers, found_receipts, shards)
        saved(RUNS / f"{mode}-{split}.json", json.dumps(drafts, ensure_ascii=False))
        if mode == "rules":
            documents = drafts["documents"]
            assert isinstance(documents, list)
            features.update(
                {
                    str(one["id"]): one["features"]
                    for one in documents
                    if "features" in one
                }
            )
    saved(
        features_file(split),
        one_a_line(
            {"split": split, "extractor": "A", "features": list(FEATURES)},
            "documents",
            [{"id": one, "fields": features[one]} for one in order if one in features],
        ),
    )
    saved(
        losses_file(split),
        one_a_line(
            {"split": split},
            "documents",
            [
                {name: lost[one][name] for name in ("id", "source", "language", "lost")}
                for one in order
            ],
        ),
    )
    return {
        "papers": len(papers),
        "without a result": sum(1 for paper in papers if "missing" in paper),
    }
