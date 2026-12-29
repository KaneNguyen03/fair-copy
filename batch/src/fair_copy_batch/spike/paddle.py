import os
import time
from collections.abc import Iterable
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Protocol, SupportsFloat

from fair_copy_batch.spike.rules import OcrLine

THREADS = 4


class Predictor(Protocol):
    def predict(self, input: str) -> Iterable[object]: ...


def listed(value: object) -> list[object]:
    if isinstance(value, Iterable) and not isinstance(value, str | bytes):
        return list(value)
    return []


def number(value: object) -> float:
    if isinstance(value, SupportsFloat):
        return float(value)
    raise TypeError(f"PaddleOCR returned {value!r} where a number belongs")


os.environ.setdefault("PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK", "True")


def device_options() -> dict[str, object]:
    return {"device": "cpu", "cpu_threads": THREADS, "enable_mkldnn": True}


def ocr_options(
    models: Path, recognition: str = "PP-OCRv5_mobile_rec"
) -> dict[str, object]:
    return {
        "text_detection_model_name": "PP-OCRv5_mobile_det",
        "text_detection_model_dir": str(models / "PP-OCRv5_mobile_det"),
        "text_recognition_model_name": recognition,
        "text_recognition_model_dir": str(models / recognition),
        "use_textline_orientation": False,
    }


def table_options(models: Path) -> dict[str, object]:
    names = {
        "layout_detection": "PP-DocLayout_plus-L",
        "table_classification": "PP-LCNet_x1_0_table_cls",
        "wired_table_structure_recognition": "SLANeXt_wired",
        "wireless_table_structure_recognition": "SLANet_plus",
        "wired_table_cells_detection": "RT-DETR-L_wired_table_cell_det",
        "wireless_table_cells_detection": "RT-DETR-L_wireless_table_cell_det",
        "table_orientation_classify": "PP-LCNet_x1_0_doc_ori",
    }
    options: dict[str, object] = {}
    for role, name in names.items():
        options[f"{role}_model_name"] = name
        options[f"{role}_model_dir"] = str(models / name)
    return options


def load_ocr(
    models: Path,
    recognition: str = "PP-OCRv5_mobile_rec",
    box_threshold: float | None = None,
) -> tuple[Predictor, float]:
    started = time.monotonic()
    from paddleocr import PaddleOCR

    pipeline = PaddleOCR(
        use_doc_orientation_classify=False,
        use_doc_unwarping=False,
        text_det_box_thresh=box_threshold,
        **ocr_options(models, recognition),
        **device_options(),
    )
    return pipeline, time.monotonic() - started


def table_config() -> dict[str, object]:
    from paddlex.inference import load_pipeline_config

    config: dict[str, Any] = load_pipeline_config("PP-StructureV3")
    table_ocr = config["SubPipelines"]["TableRecognition"]["SubPipelines"]["GeneralOCR"]
    table_ocr["use_textline_orientation"] = False
    return config


def load_tables(models: Path) -> tuple[Predictor, float]:
    started = time.monotonic()
    from paddleocr import PPStructureV3

    pipeline = PPStructureV3(
        paddlex_config=table_config(),
        use_doc_orientation_classify=False,
        use_doc_unwarping=False,
        use_seal_recognition=False,
        use_table_recognition=True,
        use_formula_recognition=False,
        use_chart_recognition=False,
        use_region_detection=False,
        **ocr_options(models),
        **table_options(models),
        **device_options(),
    )
    return pipeline, time.monotonic() - started


def result_dict(result: object) -> dict[str, object]:
    data = getattr(result, "json", None)
    if callable(data):
        data = data()
    if isinstance(data, dict) and isinstance(data.get("res"), dict):
        res: dict[str, object] = data["res"]
        return res
    if isinstance(data, dict):
        return data
    raise RuntimeError("PaddleOCR returned a result without a JSON form")


def predict(pipeline: Predictor, image: Path) -> tuple[dict[str, object], float]:
    started = time.monotonic()
    results = list(pipeline.predict(str(image)))
    return result_dict(results[0]), time.monotonic() - started


def ocr_lines(result: dict[str, object]) -> list[OcrLine]:
    texts = listed(result.get("rec_texts"))
    scores = listed(result.get("rec_scores"))
    boxes = listed(result.get("rec_boxes"))
    lines = []
    for text, score, box in zip(texts, scores, boxes, strict=True):
        x0, y0, x1, y1 = (number(value) for value in listed(box)[:4])
        lines.append(OcrLine(str(text), number(score), (x0, y0, x1, y1)))
    return lines


@dataclass(frozen=True)
class Region:
    label: str
    box: tuple[int, int, int, int]


def layout_regions(result: dict[str, object]) -> list[Region]:
    layout = result.get("layout_det_res") or {}
    boxes = layout.get("boxes") if isinstance(layout, dict) else None
    return [
        Region(
            str(box["label"]),
            tuple(round(value) for value in box["coordinate"][:4]),
        )
        for box in boxes or []
    ]


def table_count(result: dict[str, object]) -> int:
    tables = result.get("table_res_list") or []
    return len(tables) if isinstance(tables, list) else 0
