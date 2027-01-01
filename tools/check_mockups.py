import re
import sys
from collections import Counter
from decimal import Decimal
from html.parser import HTMLParser
from pathlib import Path

MOCKUPS = Path("docs/design/mockups")
SITE_STYLES = Path("site/src/styles")
TOKEN_SHEETS = frozenset({"document-tokens.css", "tokens.css"})
minor_digits = {"USD": 2, "VND": 0, "IDR": 2}
void_elements = frozenset(
    {
        "area",
        "base",
        "br",
        "col",
        "embed",
        "hr",
        "img",
        "input",
        "link",
        "meta",
        "source",
        "track",
        "wbr",
    }
)
named_colours = frozenset(
    """
    aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond
    blue blueviolet brown burlywood cadetblue chartreuse chocolate coral
    cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
    darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid
    darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey
    darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue
    firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod
    gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki
    lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
    lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon
    lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue
    lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue
    mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen
    mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin
    navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod
    palegreen paleturquoise palevioletred papayawhip peru pink plum powderblue
    purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown
    seagreen seashell sienna silver skyblue slateblue slategray slategrey snow
    springgreen steelblue tan teal thistle tomato turquoise violet wheat white
    whitesmoke yellow yellowgreen
    """.split()
)
hex_colour = re.compile(r"#[0-9a-fA-F]{3,8}\b")
colour_function = re.compile(
    r"\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(", re.IGNORECASE
)
declaration = re.compile(r"(?P<property>-{0,2}[a-zA-Z][\w-]*)\s*:\s*(?P<value>[^;{}]+)")
spacing_properties = re.compile(
    r"^(?:padding|margin)(?:-[a-z-]+)?$|^(?:gap|row-gap|column-gap)$"
)
radius_properties = re.compile(r"^border(?:-[a-z]+)*-radius$")
colour_attributes = frozenset(
    {"fill", "stroke", "color", "stop-color", "flood-color", "lighting-color"}
)
email = re.compile(r"[\w.+-]+@([\w-]+(?:\.[\w-]+)+)")
us_phone = re.compile(r"\(\d{3}\) (\d{3})-(\d{4})")
vietnamese_phone = re.compile(r"(?<![\d.])0[1-9]\d{8,9}(?![\d.])")
sentence = re.compile(
    r"These results come from (\d+) test documents: (.+?); supplier matching"
)


class Node:
    def __init__(
        self, tag: str, attrs: dict[str, str | None], parent: "Node | None"
    ) -> None:
        self.tag = tag
        self.attrs = attrs
        self.parent = parent
        self.children: list[Node | str] = []

    def text(self) -> str:
        return "".join(
            child if isinstance(child, str) else child.text() for child in self.children
        )

    def descendants(self) -> list["Node"]:
        found = []
        for child in self.children:
            if isinstance(child, Node):
                found.append(child)
                found.extend(child.descendants())
        return found

    def first(self, attribute: str) -> "Node | None":
        return next(
            (node for node in self.descendants() if attribute in node.attrs), None
        )


class Builder(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.root = Node("document", {}, None)
        self.current = self.root

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        node = Node(tag, dict(attrs), self.current)
        self.current.children.append(node)
        if tag not in void_elements:
            self.current = node

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.current.children.append(Node(tag, dict(attrs), self.current))

    def handle_endtag(self, tag: str) -> None:
        node = self.current
        while node.parent is not None and node.tag != tag:
            node = node.parent
        if node.parent is not None:
            self.current = node.parent

    def handle_data(self, data: str) -> None:
        self.current.children.append(data)


def parse(html: str) -> Node:
    builder = Builder()
    builder.feed(html)
    builder.close()
    return builder.root


def number(text: str, locale: str) -> Decimal:
    cleaned = re.sub(r"[^\d.,-]", "", text)
    if locale == "vi":
        cleaned = cleaned.replace(".", "").replace(",", ".")
    else:
        cleaned = cleaned.replace(",", "")
    return Decimal(cleaned)


def within(a: Decimal, b: Decimal, currency: str) -> bool:
    return abs(a - b) <= Decimal(1).scaleb(-minor_digits[currency])


def disagreements(doc: Node) -> tuple[set[str], int]:
    locale = doc.attrs["data-locale"] or "en"
    currency = doc.attrs["data-currency"] or "USD"
    found = set()
    lines = [node for node in doc.descendants() if "data-line" in node.attrs]
    total_lines = Decimal(0)
    for index, line in enumerate(lines, 1):
        quantity, price, amount = (
            line.first(key) for key in ("data-qty", "data-price", "data-amount")
        )
        if quantity is None or price is None or amount is None:
            found.add(f"line {index} incomplete")
            continue
        value = number(amount.text(), locale)
        total_lines += value
        if not within(
            number(quantity.text(), locale) * number(price.text(), locale),
            value,
            currency,
        ):
            found.add(f"line {index}")

    def read(key: str) -> Decimal | None:
        node = doc.first(key)
        return None if node is None else number(node.text(), locale)

    subtotal, tax, service, total = (
        read(key) for key in ("data-subtotal", "data-tax", "data-service", "data-total")
    )
    if lines and subtotal is not None and not within(total_lines, subtotal, currency):
        found.add("subtotal")
    if (
        lines
        and subtotal is None
        and total is not None
        and not within(total_lines, total, currency)
    ):
        found.add("total")
    if subtotal is not None and total is not None:
        if not within(subtotal + (tax or 0) + (service or 0), total, currency):
            found.add("total")
    rate = doc.attrs.get("data-tax-rate")
    if rate and subtotal is not None and tax is not None:
        if not within(subtotal * Decimal(rate) / 100, tax, currency):
            found.add("tax")
    tendered, change = read("data-tendered"), read("data-change")
    if (
        tendered is not None
        and change is not None
        and total is not None
        and tendered - total != change
    ):
        found.add("change")
    return found, len(lines)


def document_problems(
    name: str, tree: Node, totals: dict[str, set[str]]
) -> tuple[list[str], int, int]:
    problems = []
    documents = [node for node in tree.descendants() if "data-doc" in node.attrs]
    line_count = 0
    for doc in documents:
        found, lines = disagreements(doc)
        line_count += lines
        named = set((doc.attrs.get("data-flags") or "").split())
        if found != named:
            problems.append(
                f"{name}: {doc.attrs['data-doc']} disagrees on "
                f"{sorted(found) or 'nothing'}, "
                f"but its flags name {sorted(named) or 'nothing'}"
            )
        total = doc.first("data-total")
        if total is not None:
            base = (doc.attrs["data-doc"] or "").split("-copy")[0].split("-record")[0]
            value = number(total.text(), doc.attrs.get("data-locale") or "en")
            totals.setdefault(base, set()).add(f"{value:.2f}")
    for tape in (node for node in tree.descendants() if "data-tape" in node.attrs):
        addends = [
            number(node.text(), "en")
            for node in tape.descendants()
            if "data-addend" in node.attrs
        ]
        result = tape.first("data-sum")
        if result is None or sum(addends) != number(result.text(), "en"):
            problems.append(f"{name}: a tape does not add up")
    return problems, len(documents), line_count


def queue_problems(name: str, tree: Node, totals: dict[str, set[str]]) -> list[str]:
    problems = []
    rows = [node for node in tree.descendants() if "data-queue-doc" in node.attrs]
    for row in rows:
        cell = row.first("data-total")
        if cell is None:
            problems.append(
                f"{name}: queue row {row.attrs['data-queue-doc']} has no total"
            )
            continue
        value = number(cell.text(), "en")
        totals.setdefault(row.attrs["data-queue-doc"] or "", set()).add(f"{value:.2f}")
    for key in ("status", "source", "lang"):
        tally = Counter(row.attrs.get(f"data-{key}") for row in rows)
        for node in tree.descendants():
            wanted = node.attrs.get(f"data-count-{key}")
            if wanted is None:
                continue
            shown = re.findall(r"\d+", node.text())
            if not shown or int(shown[-1]) != tally[wanted]:
                problems.append(
                    f"{name}: the {key} count for {wanted} is not {tally[wanted]}"
                )
    return problems


def content_problems(name: str, html: str) -> list[str]:
    problems = []
    text = re.sub(r"\s+", " ", html)
    for domain in email.findall(text):
        if not (
            domain in {"example.com", "example.net", "example.org"}
            or domain.endswith(".example")
        ):
            problems.append(
                f"{name}: e-mail domain {domain} is not reserved for examples"
            )
    for exchange, line in us_phone.findall(text):
        if exchange != "555" or not line.startswith("01"):
            problems.append(
                f"{name}: phone number {exchange}-{line} "
                "is not in the fictional 555-01xx range"
            )
    problems.extend(
        f"{name}: {match} has the shape of a Vietnamese phone number"
        for match in vietnamese_phone.findall(text)
    )
    for match in sentence.finditer(re.sub(r"<[^>]+>|\s+", " ", text)):
        parts = [
            int(n)
            for n in re.findall(
                r"\b(\d+) (?:real|synthetic|invoices|of those)", match[2]
            )
        ]
        if sum(parts) != int(match[1]):
            problems.append(
                f"{name}: the visitor sentence adds up to {sum(parts)}, not {match[1]}"
            )
    return problems


def colour_problems(where: str, value: str) -> list[str]:
    words = set(
        re.findall(
            r"[a-zA-Z]+(?![a-zA-Z(])", re.sub(r"var\([^)]*\)|url\([^)]*\)", "", value)
        )
    )
    if (
        hex_colour.search(value)
        or colour_function.search(value)
        or words & named_colours
    ):
        return [f"{where}: raw colour in {value.strip()!r}"]
    return []


def declaration_problems(where: str, block: str) -> list[str]:
    problems = []
    for match in declaration.finditer(block):
        prop, value = match["property"].lower(), match["value"].strip()
        problems.extend(colour_problems(f"{where} {prop}", value))
        if prop.startswith("--"):
            continue
        tokens = re.findall(r"(?:calc|var)\((?:[^()]|\([^()]*\))*\)|\S+", value)
        if prop == "font-size" and not value.startswith("var("):
            problems.append(f"{where}: font-size {value!r} is not a token")
        if prop == "font" and value not in {"inherit"}:
            problems.append(f"{where}: font shorthand {value!r} hides its size")
        if spacing_properties.match(prop) or radius_properties.match(prop):
            for token in tokens:
                if token not in {"0", "auto"} and "var(" not in token:
                    problems.append(f"{where}: {prop} {value!r} is not a token")
                    break
    return problems


raw_length = re.compile(r"(?<![\w-])-?\d*\.?\d+(?:px|rem|em|pt|ch)\b")


def length_problems(path: Path, text: str) -> list[str]:
    body = re.sub(r"@media[^{]+\{", "", text)
    return [
        f"{path.as_posix()}: {match['property']} {match['value'].strip()!r} "
        "is not a token"
        for match in declaration.finditer(body)
        if raw_length.search(match["value"])
    ]


def style_problems(path: Path, text: str) -> list[str]:
    name = path.as_posix()
    if path.suffix == ".css":
        if path.name in TOKEN_SHEETS:
            return []
        body = re.sub(r"@media[^{]+\{", "", text)
        return [
            problem
            for block in re.findall(r"\{([^{}]*)\}", body)
            for problem in declaration_problems(name, block)
        ]
    problems = []
    for node in parse(text).descendants():
        style = node.attrs.get("style")
        if style:
            problems.extend(declaration_problems(f"{name} <{node.tag}>", style))
        for attribute in colour_attributes & node.attrs.keys():
            problems.extend(
                colour_problems(
                    f"{name} <{node.tag} {attribute}>", node.attrs[attribute] or ""
                )
            )
        if node.tag == "style":
            problems.append(f"{name}: a <style> element; put the rules in a stylesheet")
    return problems


def check(root: Path) -> tuple[list[str], str]:
    folder = root / MOCKUPS
    problems: list[str] = []
    drawn: dict[str, set[str]] = {}
    listed: dict[str, set[str]] = {}
    documents = lines = 0
    for path in sorted((root / SITE_STYLES).glob("*.css")):
        if path.name not in TOKEN_SHEETS:
            text = path.read_text(encoding="utf-8")
            problems.extend(style_problems(path.relative_to(root), text))
            problems.extend(length_problems(path.relative_to(root), text))
    for path in sorted(folder.glob("*.css")) + sorted(folder.glob("*.html")):
        text = path.read_text(encoding="utf-8")
        name = path.relative_to(root).as_posix()
        problems.extend(style_problems(path.relative_to(root), text))
        if path.suffix != ".html":
            continue
        problems.extend(content_problems(name, text))
        tree = parse(text)
        found, count, line_count = document_problems(name, tree, drawn)
        problems.extend(found)
        documents += count
        lines += line_count
        problems.extend(queue_problems(name, tree, listed))
    for number_shown, values in sorted(drawn.items()):
        if len(values) > 1:
            problems.append(
                f"{number_shown} is drawn with different totals: {sorted(values)}"
            )
        if number_shown in listed and listed[number_shown] != values:
            problems.append(
                f"{number_shown}: the queue total {sorted(listed[number_shown])} "
                f"is not the drawn {sorted(values)}"
            )
    queue_totals = sum(map(len, listed.values()))
    summary = (
        f"{documents} drawn documents, {lines} lines, "
        f"{queue_totals} queue totals checked"
    )
    return problems, summary


def main() -> int:
    problems, summary = check(Path.cwd())
    for problem in problems:
        print(problem)
    print(summary if not problems else f"{len(problems)} problems; {summary}")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
