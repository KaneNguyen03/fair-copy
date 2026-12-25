PADDING = 8
PICTURE_LABELS = frozenset({"image", "seal", "chart", "header_image", "footer_image"})

type Box = tuple[int, int, int, int]


def padded(box: Box, width: int, height: int) -> Box:
    left, top, right, bottom = box
    return (
        max(0, left - PADDING),
        max(0, top - PADDING),
        min(width, right + PADDING),
        min(height, bottom + PADDING),
    )


def crop_boxes(regions: list[tuple[str, Box]], width: int, height: int) -> list[Box]:
    tables = [box for label, box in regions if label == "table"]
    thirds: dict[int, list[Box]] = {}
    for label, box in regions:
        if label == "table" or label in PICTURE_LABELS:
            continue
        centre = (box[1] + box[3]) / 2
        thirds.setdefault(min(2, int(3 * centre / height)), []).append(box)
    groups = [
        (
            min(box[0] for box in boxes),
            min(box[1] for box in boxes),
            max(box[2] for box in boxes),
            max(box[3] for box in boxes),
        )
        for _, boxes in sorted(thirds.items())
    ]
    return [
        box
        for box in (padded(box, width, height) for box in tables + groups)
        if box[2] > box[0] and box[3] > box[1]
    ]
