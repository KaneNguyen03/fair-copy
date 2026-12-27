#import "marks.typ": mark, markblock, lines-of

#let data = json(bytes(sys.inputs.invoice))
#let accent = rgb(data.look.accent)
#let ink = rgb("#1b1b1b")
#let muted = rgb("#5a5a5a")
#let edge = 0.6pt + ink

#set document(date: none)
#set page(paper: "a4", margin: (x: 18mm, top: 15mm, bottom: 16mm))
#set text(
  font: data.look.font,
  size: 9.2pt,
  fill: ink,
  fallback: false,
  hyphenate: false,
  lang: "en",
  region: "gb",
  top-edge: "ascender",
  bottom-edge: "descender",
)
#set par(justify: false, leading: 0.42em, spacing: 0.6em)

#let label(body) = text(fill: muted, size: 7.5pt, body)
#let shade = rgb("#eeeeee")

#grid(
  columns: (1fr, auto),
  column-gutter: 8mm,
  [
    #block(width: 100%, text(size: 14pt, weight: "bold", fill: accent, markblock("buyerName", data.buyer.name)))
    #v(1mm)
    #markblock("buyerAddress", lines-of(data.buyer.address))
    #v(1mm)
    #text(size: 8.2pt, fill: muted)[
      #data.buyer.phone #h(0.6em) #data.buyer.email \
      VAT No. #mark("buyerTaxId", data.buyer.vat)
    ]
  ],
  align(right, text(size: 18pt, weight: "bold", fill: accent)[PURCHASE ORDER]),
)

#v(6mm)

#grid(
  columns: (1fr, 1fr, 1fr, 1fr),
  stroke: edge,
  inset: (x: 2mm, y: 2mm),
  [#label[Order number] \ #mark("poNumber", data.meta.number)],
  [#label[Order date] \ #mark("issueDate", data.meta.date)],
  [#label[Deliver by] \ #data.meta.deliver],
  [#label[Currency] \ #mark("currency", data.meta.currency)],
)

#v(4mm)

#grid(
  columns: (1fr, 1fr),
  stroke: edge,
  inset: (x: 2mm, y: 2mm),
  [
    #label[To (supplier)]
    #v(0.5mm)
    #text(weight: "bold", markblock("supplierName", data.supplier.name))
    #markblock("supplierAddress", lines-of(data.supplier.address))
  ],
  [
    #label[Deliver to]
    #v(0.5mm)
    The address above \
    Goods inwards, weekdays only
  ],
)

#v(6mm)

#let columns = if data.rateColumn { (1fr, 16mm, 25mm, 14mm, 27mm) } else { (1fr, 16mm, 27mm, 29mm) }
#let header = if data.rateColumn {
  ([Description], align(right)[Qty], align(right)[Unit price], align(right)[VAT], align(right)[Amount])
} else {
  ([Description], align(right)[Qty], align(right)[Unit price], align(right)[Amount])
}

#table(
  columns: columns,
  stroke: edge,
  fill: (x, y) => if y == 0 { shade },
  inset: (x: 2mm, y: 1.7mm),
  table.header(..header.map(cell => text(weight: "bold", cell))),
  ..data.lines.enumerate().map(((index, row)) => {
    let key(name) = "row-" + str(index) + "-" + name
    let cells = (
      markblock(key("description"), row.description),
      align(right, mark(key("quantity"), row.quantity)),
      align(right, mark(key("unitPrice"), row.unitPrice)),
    )
    if data.rateColumn {
      cells.push(align(right, mark(key("taxRate"), row.rate)))
    }
    cells.push(align(right, mark(key("amount"), row.amount)))
    cells
  }).flatten(),
)

#v(4mm)

#grid(
  columns: (1fr, 72mm),
  column-gutter: 10mm,
  [
    #label[Ordered by] \
    #data.meta.orderedBy
    #v(8mm)
    #line(length: 60mm, stroke: 0.5pt + muted)
    #label[Authorised signature]
  ],
  grid(
    columns: (1fr, auto),
    stroke: edge,
    inset: (x: 2mm, y: 1.6mm),
    [Subtotal], align(right, mark("subtotal", data.totals.subtotal)),
    ..if data.totals.rate != none {
      ([VAT at #mark("taxRate", data.totals.rate)], align(right, mark("tax", data.totals.tax)))
    } else {
      ([VAT], align(right, mark("tax", data.totals.tax)))
    },
    text(weight: "bold")[Total], align(right, text(weight: "bold", mark("total", data.totals.total))),
  ),
)

#place(bottom + center, text(size: 8pt, fill: muted)[Please quote the order number on your invoice and delivery note.])
