import argparse
import json

from fair_copy_batch.mapper.command import words_of
from fair_copy_batch.reader.pictures import papers_of
from fair_copy_batch.reader.runs import EVALS, one_a_line, saved, words_file
from fair_copy_batch.vision.printed import alike, on_the_paper
from fair_copy_batch.vision.shards import Item

OWN_WORDS = ("generated", "fatura")


def texts_in(document: Item) -> dict[str, str]:
    fields, lines = document["fields"], document["lineItems"]
    assert isinstance(fields, dict) and isinstance(lines, dict)
    cells = {
        f"lineItems.{index}.{name}": cell
        for index, row in enumerate(lines.get("rows", []))
        for name, cell in row.items()
        if name != "at"
    }
    return {
        path: str(one["text"])
        for path, one in {**fields, **cells}.items()
        if one["status"] == "read"
    }


def read_by_a(split: str) -> dict[str, str]:
    return {
        paper["id"]: " ".join(
            line[0] for page in paper["pages"] for line in page["lines"]
        )
        for paper in json.loads(words_file(split).read_text())["papers"]
        if paper["source"] == "fatura" and paper["pages"]
    }


def not_on_the_paper(item: Item, document: Item, also: str) -> list[str]:
    words, _ = words_of(item, {})
    printed = alike(" ".join([*(word.text for word in words), also]))
    return [
        path
        for path, text in texts_in(document).items()
        if not on_the_paper(text, printed)
    ]


def main(split: str, reader: str) -> None:
    prediction = json.loads(
        (EVALS / "predictions" / f"extractor-{reader}-{split}.json").read_text()
    )
    documents = {one["id"]: one.get("document") for one in prediction["documents"]}
    also = read_by_a(split)
    left_out = [
        str(item["id"])
        for item in papers_of(split, "fatura")
        if documents[str(item["id"])] is not None and str(item["id"]) not in also
    ]
    members: list[Item] = [
        {
            "id": item["id"],
            "paths": not_on_the_paper(item, document, also.get(str(item["id"]), "")),
        }
        for source in OWN_WORDS
        for item in papers_of(split, source)
        if (document := documents[str(item["id"])]) is not None
        and item["id"] not in left_out
    ]
    head: Item = {"split": split, "reader": reader}
    if left_out:
        head["leftOut"] = left_out
    saved(
        EVALS / "invented" / f"extractor-{reader}-{split}.json",
        one_a_line(head, "documents", members),
    )
    print(
        f"{reader}, {split}: {len(members)} papers, {len(left_out)} left out since"
        f" A has no reading of them{': ' if left_out else ''}{', '.join(left_out)}"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(prog="fair_copy_batch.vision.invented")
    parser.add_argument("--split", choices=("calibration", "test"), required=True)
    parser.add_argument("--reader", choices=("a", "b"), required=True)
    options = parser.parse_args()
    main(options.split, options.reader)
