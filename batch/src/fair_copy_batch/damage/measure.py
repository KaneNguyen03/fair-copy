import json
import sys
import time

from fair_copy_batch.damage.document import base_from, damage
from fair_copy_batch.damage.kinds import KINDS, LEVELS
from fair_copy_batch.generator.generate import build
from fair_copy_batch.generator.truth import fill

PAPERS = ("invoice", "receipt", "order", "long", "vn1", "vn2")
DOCUMENTS = 100
FIRST_SEED = 301


def main(arguments: list[str]) -> int:
    kinds = tuple(arguments) or KINDS
    started = time.perf_counter()
    wanted = [(PAPERS[n % len(PAPERS)], FIRST_SEED + n) for n in range(DOCUMENTS)]
    built = [build(seed, paper) for paper, seed in wanted]
    truths = [json.loads(one.truth) for one in fill([one.draft for one in built])]
    bases = [base_from(one, truth) for one, truth in zip(built, truths, strict=True)]
    prepared = time.perf_counter() - started
    for kind in kinds:
        lost_by_level: dict[str, list[int]] = {}
        for level in LEVELS:
            start = time.perf_counter()
            values = images = doubt = plain = 0
            lost_by_level[level] = []
            by_paper: dict[str, list[int]] = {}
            for base in bases:
                one = damage(base, kind, level)
                images += len(one.pages)
                seen = one.record["values"]
                assert isinstance(seen, dict)
                gone = sum(not value["readable"] for value in seen.values())
                doubt += sum(bool(value["doubtful"]) for value in seen.values())
                plain += sum(
                    value["readable"] and not value["doubtful"]
                    for value in seen.values()
                )
                values += len(seen)
                lost_by_level[level].append(gone)
                share = by_paper.setdefault(base.paper, [0, 0])
                share[0] += gone
                share[1] += len(seen)
            seconds = time.perf_counter() - start
            lost = sum(lost_by_level[level])
            summary = {
                "documents": len(bases),
                "images": images,
                "values": values,
                "called unreadable, all doubtful": lost,
                "share called unreadable, all doubtful": round(lost / values, 4),
                "doubtful": round(doubt / values, 4),
                "plainly readable": round(plain / values, 4),
                "called unreadable by paper, of all values": by_paper,
                "seconds per image": round(seconds / images, 3),
            }
            print(json.dumps({f"{kind} {level}": summary}), flush=True)
        light, medium, heavy = (lost_by_level[level] for level in LEVELS)
        order = {
            "medium above heavy": sum(
                m > h for m, h in zip(medium, heavy, strict=True)
            ),
            "light above medium": sum(
                lo > m for lo, m in zip(light, medium, strict=True)
            ),
        }
        print(json.dumps({f"{kind} out of order": order}), flush=True)
    print(json.dumps({"base documents built and filled, seconds": round(prepared, 1)}))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
