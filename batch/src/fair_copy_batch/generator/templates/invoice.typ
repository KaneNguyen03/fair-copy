#let data = json(bytes(sys.inputs.invoice))
#let look = data.look
#let accent = rgb(look.accent)
#let ink = rgb("#1b1b1b")
#let muted = rgb("#5a5a5a")
#let rule = 0.6pt + accent

#set document(date: none)
#set page(paper: "a4", margin: (x: 18mm, top: 15mm, bottom: 16mm))
#set page(footer: context align(center, text(size: 8pt, fill: muted)[Page #counter(page).get().first() of #counter(page).final().first()])) if data.paged
#set text(
  font: look.font,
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

#import "marks.typ": spot, mark, markblock, markwide, marklast, lines-of

#let hidden = data.at("hidden", default: none)
#let hidden-at(place) = hidden != none and hidden.place == place

#let label(body) = text(fill: muted, size: 8pt, body)

#let contact = [
  #set text(size: 8.2pt, fill: muted)
  #data.supplier.phone #h(0.6em) #data.supplier.email \
  #data.supplier.web \
  VAT No. #mark("supplierTaxId", data.supplier.vat)
]

#let supplier-address = markblock("supplierAddress", lines-of(data.supplier.address))

#let title = text(size: 20pt, weight: "bold", fill: accent, look.title)

#if look.layout == "letterhead" {
  grid(
    columns: (1fr, 62mm),
    column-gutter: 8mm,
    [
      #block(width: 100%, text(size: 15pt, weight: "bold", fill: accent, markblock("supplierName", data.supplier.name)))
      #v(1mm)
      #supplier-address
      #v(1mm)
      #contact
    ],
    align(right, title),
  )
} else if look.layout == "band" {
  block(width: 100%, fill: accent, inset: (x: 5mm, y: 4mm), text(size: 15pt, weight: "bold", fill: white, markblock("supplierName", data.supplier.name)))
  grid(
    columns: (1fr, 1fr),
    column-gutter: 8mm,
    [#supplier-address],
    align(right, contact),
  )
  v(2mm)
  title
} else {
  grid(
    columns: (1fr, 1fr),
    column-gutter: 10mm,
    [
      #title
      #v(2mm)
      #contact
    ],
    [
      #block(width: 100%, text(size: 13pt, weight: "bold", markblock("supplierName", data.supplier.name)))
      #v(1mm)
      #supplier-address
    ],
  )
}

#v(5mm)
#line(length: 100%, stroke: rule)
#v(3mm)

#let meta-row(caption, key, value) = (label(caption), align(right, mark(key, value)))

#grid(
  columns: (1fr, 70mm),
  column-gutter: 10mm,
  [
    #label[Bill to]
    #v(0.5mm)
    #text(weight: "bold", markblock("buyerName", data.buyer.name))
    #markblock("buyerAddress", lines-of(data.buyer.address))
    #if data.buyer.vat != none [
      #label[VAT No.] #mark("buyerTaxId", data.buyer.vat)
    ]
  ],
  grid(
    columns: (auto, 1fr),
    row-gutter: 1.6mm,
    column-gutter: 4mm,
    ..meta-row([Invoice number], "number", data.meta.number),
    ..meta-row([Invoice date], "issueDate", data.meta.date),
    ..meta-row([Due date], "dueDate", data.meta.due),
    ..if data.meta.period != none {
      (label[Period], align(right)[#mark("periodStart", data.meta.period.at(0)) to #mark("periodEnd", data.meta.period.at(1))])
    },
    ..if data.meta.po != none { meta-row([Your order], "poNumber", data.meta.po) },
    label[Terms], align(right, data.meta.terms),
    ..meta-row([Currency], "currency", data.meta.currency),
  ),
)

#v(6mm)

#let columns = if data.rateColumn { (1fr, 16mm, 25mm, 14mm, 27mm) } else { (1fr, 16mm, 27mm, 29mm) }
#let header = if data.rateColumn {
  ([Description], align(right)[Qty], align(right)[Unit price], align(right)[VAT], align(right)[Amount])
} else {
  ([Description], align(right)[Qty], align(right)[Unit price], align(right)[Amount])
}

#let items-table(rows) = table(
  columns: columns,
  stroke: (x, y) => if y == 0 { (bottom: rule) } else { (bottom: 0.3pt + rgb("#cfcfcf")) },
  inset: (x: 2mm, y: 1.7mm),
  table.header(..header.map(cell => text(weight: "bold", fill: accent, cell))),
  ..rows.map(((index, row)) => {
    let key(name) = "row-" + str(index) + "-" + name
    let description = if hidden-at("description") and index == hidden.row {
      [#markblock(key("description"), row.description)#markblock("hidden", hidden.text)]
    } else {
      markblock(key("description"), row.description)
    }
    let cells = (
      description,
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

#let rows = data.lines.enumerate()
#if data.breakBefore == none {
  items-table(rows)
} else {
  items-table(rows.slice(0, data.breakBefore))
  pagebreak(weak: true)
  items-table(rows.slice(data.breakBefore))
}

#v(3mm)

#let total-row(caption, key, value, strong: false, above: 0mm) = {
  let body = if strong { text(weight: "bold", value) } else { value }
  let shown = if strong { text(weight: "bold", caption) } else { caption }
  (pad(top: above, shown), pad(top: above, align(right, mark(key, body))))
}

#let totals-section = grid(
  columns: (1fr, 72mm),
  column-gutter: 10mm,
  [
    #label[Payment details]
    #v(0.5mm)
    Bank: #data.payment.bank \
    IBAN: #mark("bankAccount", data.payment.iban) \
    #marklast("number-copy", [Reference: ], data.payment.reference)
  ],
  grid(
    columns: (1fr, auto),
    row-gutter: 0.6mm,
    column-gutter: 4mm,
    inset: (y: 0.6mm, right: 2mm),
    ..total-row([Subtotal], "subtotal", data.totals.subtotal),
    ..if data.totals.discount != none { total-row([Discount], "discount", data.totals.discount) },
    ..if data.totals.net != none { ([Net after discount], align(right, data.totals.net)) },
    ..if data.totals.rates != none {
      data.totals.rates.map(r => ([VAT at #r.rate on #r.net], align(right, r.vat))).flatten()
    },
    ..if data.totals.rate != none {
      ([VAT at #mark("taxRate", data.totals.rate)], align(right, mark("tax", data.totals.tax)))
    } else {
      total-row([Total VAT], "tax", data.totals.tax)
    },
    grid.hline(stroke: rule),
    ..total-row([Total], "total", data.totals.total, strong: true, above: 0.9mm),
    ..total-row([Amount due], "amountDue", data.totals.due, strong: true),
    ..if hidden-at("total") {
      (grid.cell(colspan: 2, markwide("hidden", grid(columns: (1fr, auto), text(weight: "bold", hidden.text), text(weight: "bold", hidden.figure)))),)
    },
  ),
)

#let thanks = text(size: 8pt, fill: muted)[Thank you for your business. Please quote the reference with your payment.]

#if data.paged {
  block(breakable: false)[#totals-section #v(6mm) #align(center, thanks)]
} else {
  totals-section
  if hidden-at("foot") {
    place(bottom + left, dy: -6mm, block(width: 100%, text(size: 8pt, fill: muted, markblock("hidden", hidden.text))))
  }
  place(bottom + center, thanks)
}
