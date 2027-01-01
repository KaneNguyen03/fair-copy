import json
from pathlib import Path

from fair_copy_batch.reader.checks import SOURCES
from fair_copy_batch.reader.pictures import papers_of
from fair_copy_batch.reader.runs import EVALS, BrokenRunError, one_a_line, saved
from fair_copy_batch.reader.stored import ROOT
from fair_copy_batch.reader.truths import truths_of
from fair_copy_batch.vision.checks import problems, turned_away
from fair_copy_batch.vision.fits import fits_of
from fair_copy_batch.vision.form import (
    CELLS,
    HEADER,
    SETTINGS,
    form_hash,
    model_hashes,
)
from fair_copy_batch.vision.read import FEATURES
from fair_copy_batch.vision.shards import Item, Paper, answers_of, drafts_of

SCHEMA_NAMES = {**HEADER, **CELLS}
RUNS = ROOT / "batch" / "runs" / "vision"


def answers_file(split: str) -> Path:
    return EVALS / "answers" / f"extractor-b-{split}.json"


def features_file(split: str) -> Path:
    return EVALS / "features" / f"extractor-b-{split}.json"


def renamed(papers: list[Paper], names: dict[str, str]) -> list[Paper]:
    def with_names(content: str) -> str:
        for name, other in names.items():
            content = content.replace(f'"{name}":', f'"{other}":')
        return content

    return [
        paper
        if paper["source"] == "cord"
        else {
            **paper,
            "answers": [
                {**answer, "content": with_names(str(answer["content"]))}
                for answer in answers_of(paper)
            ],
        }
        for paper in papers
    ]


def as_kept(papers: list[Paper]) -> list[Paper]:
    kept = renamed(papers, SCHEMA_NAMES)
    assert as_said(kept) == papers
    return kept


def as_said(kept: list[Paper]) -> list[Paper]:
    return renamed(kept, {name: asked for asked, name in SCHEMA_NAMES.items()})


def settings_of(shards: list[Item]) -> tuple[dict[str, str], Item]:
    processors: set[str] = set()
    load = 0.0
    for shard in shards:
        reader = shard["reader"]
        assert isinstance(reader, dict)
        processors.add(str(reader["processor"]))
        load = max(load, float(reader["loadSeconds"]))
    settings = {
        "words": "none; the model reads the picture and fills in a form",
        **{f"model {name}": digest for name, digest in model_hashes().items()},
        "form": form_hash(),
        **{name: str(value) for name, value in SETTINGS.items()},
        "kept": "every text of a CORD receipt withheld",
    }
    run: Item = {
        "workflow": ".github/workflows/extractor-b.yml",
        "processor": ", ".join(sorted(processors)),
        "loadSeconds": load,
    }
    return settings, run


def documents_of(split: str, shard: Item) -> list[Item]:
    papers = shard["papers"]
    assert isinstance(papers, list)
    if shard["source"] == "cord":
        kept = shard["documents"]
        assert isinstance(kept, list)
        return [{**one, "source": "cord"} for one in kept]
    documents = drafts_of(papers)["documents"]
    assert isinstance(documents, list)
    if shard["source"] == "fatura":
        read = {str(paper["id"]) for paper in papers}
        items = [one for one in papers_of(split, "fatura") if str(one["id"]) in read]
        places = truths_of("fatura", items)["places"]
        assert isinstance(places, dict)
        shard["fits"] = fits_of(places, documents)
    return documents


def joined(
    split: str, folder: Path
) -> tuple[list[Item], list[Paper], dict[str, Item], Item]:
    shards = [
        json.loads(path.read_text()) for path in sorted(folder.glob("*/shard.json"))
    ]
    papers: list[Paper] = []
    documents: dict[str, Item] = {}
    features: Item = {}
    for shard in shards:
        documents.update({str(one["id"]): one for one in documents_of(split, shard)})
        features.update(shard["features"])
        papers += [
            {**paper, "shard": shard["shard"], "fits": shard["fits"][paper["id"]]}
            for paper in shard["papers"]
        ]
    return shards, papers, documents, features


def collected(split: str, folder: Path) -> dict[str, object]:
    shards, papers, documents, features = joined(split, folder)
    found = problems(split, papers, documents, features)
    if found:
        raise BrokenRunError("\n".join(found))
    order = [str(item["id"]) for source in SOURCES for item in papers_of(split, source)]
    papers.sort(key=lambda paper: order.index(str(paper["id"])))
    settings, run = settings_of(shards)
    head: Item = {"split": split, "settings": settings, "run": run}
    saved(answers_file(split), one_a_line(head, "papers", as_kept(papers)))
    saved(
        features_file(split),
        one_a_line(
            {"split": split, "extractor": "B", "features": list(FEATURES)},
            "documents",
            [{"id": one, "fields": features[one]} for one in order if one in features],
        ),
    )
    drafts = {**drafts_of([]), "settings": settings, "run": run}
    drafts["documents"] = [documents[one] for one in order]
    saved(RUNS / f"form-{split}.json", json.dumps(drafts, ensure_ascii=False))
    return {
        "papers": len(papers),
        "refused": sum(1 for one in documents.values() if "refused" in one),
        "not read": turned_away(papers),
    }
