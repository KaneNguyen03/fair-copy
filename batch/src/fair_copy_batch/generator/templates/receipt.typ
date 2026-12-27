#import "marks.typ": mark, markblock, markwide, markcopy, lines-of

#let data = json(bytes(sys.inputs.invoice))
#let cut = line(length: 100%, stroke: (thickness: 0.5pt, dash: if data.look.dashes { "dashed" } else { "solid" }))

#set document(date: none)
#set page(width: 80mm, height: auto, margin: (x: 4mm, y: 6mm))
#set text(
  font: data.look.font,
  size: 8pt,
  fallback: false,
  hyphenate: false,
  lang: "en",
  region: "gb",
  top-edge: "ascender",
  bottom-edge: "descender",
)
#set par(justify: false, leading: 0.35em, spacing: 0.5em)

#align(center)[
  #text(size: 10pt, weight: "bold", markwide("supplierName", data.shop.name))
  #markwide("supplierAddress", lines-of(data.shop.address))
  Tel #data.shop.phone \
  VAT No. #mark("supplierTaxId", data.shop.vat)
]

#cut

#grid(
  columns: (auto, 1fr),
  row-gutter: 1mm,
  [Receipt], align(right, mark("number", data.meta.number)),
  [Date], align(right, mark("issueDate", data.meta.date)),
)

#cut

#for (index, row) in data.lines.enumerate() {
  let key(name) = "row-" + str(index) + "-" + name
  grid(
    columns: (1fr, auto),
    column-gutter: 2mm,
    markblock(key("description"), row.description), align(right, mark(key("amount"), row.amount)),
  )
  if row.quantity != none {
    pad(left: 3mm)[#mark(key("quantity"), row.quantity) x #mark(key("unitPrice"), row.unitPrice)]
  }
}

#cut

#grid(
  columns: (1fr, auto),
  row-gutter: 1.2mm,
  text(size: 10pt, weight: "bold")[TOTAL], align(right, text(size: 10pt, weight: "bold", mark("total", data.totals.total))),
  ..if data.payment.method == "Card" {
    ([Card], align(right, markcopy("total-copy", data.totals.total)))
  } else {
    ([Cash], align(right, data.payment.tendered), [Change], align(right, data.payment.change))
  },
  [VAT #mark("taxRate", data.totals.rate) included], align(right, mark("tax", data.totals.tax)),
)

#cut

#align(center)[
  Thank you for shopping with us \
  Please keep your receipt
]
