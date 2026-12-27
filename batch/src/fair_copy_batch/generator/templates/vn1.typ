#let data = json(bytes(sys.inputs.invoice))
#let look = data.look
#let accent = rgb(look.accent)
#let ink = rgb("#1b1b1b")
#let muted = rgb("#555555")
#let faint = 0.4pt + rgb("#9a9a9a")
#let hidden = data.at("hidden", default: none)
#let hidden-at(place) = hidden != none and hidden.place == place

#set document(date: none)
#set page(paper: "a4", margin: (x: 15mm, top: 13mm, bottom: 16mm))
#set text(
  font: look.font,
  size: 9pt,
  fill: ink,
  fallback: false,
  hyphenate: false,
  lang: "vi",
  top-edge: "ascender",
  bottom-edge: "descender",
)
#set par(justify: false, leading: 0.45em, spacing: 0.6em)

#import "marks.typ": spot, mark, markblock, lines-of

#let label(body) = text(fill: muted, body)
#let pairs(..rows) = grid(
  columns: (auto, 1fr),
  column-gutter: 2mm,
  row-gutter: 1.3mm,
  ..rows.pos().flatten(),
)

#grid(
  columns: (1fr, 50mm),
  column-gutter: 8mm,
  [
    #text(size: 11pt, weight: "bold", fill: accent, markblock("supplierName", data.supplier.name))
    #v(1mm)
    #pairs(
      (label[Mã số thuế:], mark("supplierTaxId", data.supplier.vat)),
      (label[Địa chỉ:], markblock("supplierAddress", lines-of(data.supplier.address))),
    )
  ],
  pairs(
    (label[Ký hiệu:], mark("series", data.meta.series)),
    (label[Số:], text(size: 11pt, weight: "bold", fill: rgb("#b3261e"), mark("number", data.meta.number))),
  ),
)

#v(4mm)
#align(center)[
  #text(size: 15pt, weight: "bold", fill: accent)[HOÁ ĐƠN GIÁ TRỊ GIA TĂNG]
  #v(0.5mm)
  #text(size: 8pt, style: "italic", fill: muted)[(Bản thể hiện của hoá đơn điện tử)]
  #v(1mm)
  #text(style: "italic", mark("issueDate", data.meta.date))
  #v(0.5mm)
  #label[Mã của cơ quan thuế:] #data.meta.authority
]

#v(2mm)
#line(length: 100%, stroke: 0.6pt + accent)
#v(2mm)

#let buyer-address = if hidden-at("address") {
  [#markblock("buyerAddress", lines-of(data.buyer.address))#markblock("hidden", hidden.text)]
} else {
  markblock("buyerAddress", lines-of(data.buyer.address))
}

#pairs(
  (label[Họ tên người mua hàng:], []),
  (label[Tên đơn vị:], text(weight: "bold", markblock("buyerName", data.buyer.name))),
  (label[Mã số thuế:], mark("buyerTaxId", data.buyer.vat)),
  (label[Địa chỉ:], buyer-address),
  (label[Hình thức thanh toán:], [#data.meta.payment #h(12mm) #label[Đồng tiền thanh toán:] #mark("currency", data.meta.currency)]),
)

#v(3mm)

#let columns = if data.rateColumn {
  (9mm, 1fr, 15mm, 17mm, 21mm, 13mm, 25mm)
} else {
  (9mm, 1fr, 16mm, 18mm, 23mm, 27mm)
}
#let header = if data.rateColumn {
  ([STT], [Tên hàng hoá, dịch vụ], [Đơn vị tính], [Số lượng], [Đơn giá], [Thuế suất], [Thành tiền])
} else {
  ([STT], [Tên hàng hoá, dịch vụ], [Đơn vị tính], [Số lượng], [Đơn giá], [Thành tiền])
}

#table(
  columns: columns,
  stroke: faint,
  inset: (x: 1.6mm, y: 1.5mm),
  align: (x, y) => if y < 2 { center + horizon } else if x == 0 or x == 2 { center } else if x == 1 { left } else { right },
  table.header(
    ..header.map(cell => text(weight: "bold", cell)),
    ..data.numbering.map(cell => text(size: 7.5pt, style: "italic", fill: muted, cell)),
  ),
  ..data.lines.enumerate().map(((index, row)) => {
    let key(name) = "row-" + str(index) + "-" + name
    let cells = (
      row.index,
      markblock(key("description"), row.description),
      row.unit,
      mark(key("quantity"), row.quantity),
      mark(key("unitPrice"), row.unitPrice),
    )
    if data.rateColumn {
      cells.push(mark(key("taxRate"), row.rate))
    }
    cells.push(mark(key("amount"), row.amount))
    cells
  }).flatten(),
)

#v(2mm)

#let figure-row(caption, key, value, strong: false) = {
  let shown = if strong { text(weight: "bold", caption) } else { caption }
  let body = if strong { text(weight: "bold", value) } else { value }
  (align(right, shown), align(right, mark(key, body)))
}

#if data.totals.rates != none {
  grid(
    columns: (1fr, 112mm),
    [],
    table(
      columns: (18mm, 1fr, 1fr, 1fr),
      stroke: faint,
      inset: (x: 1.6mm, y: 1.2mm),
      align: (x, y) => if x == 0 { center } else { right },
      table.header(..([Thuế suất], [Thành tiền trước thuế], [Tiền thuế GTGT], [Cộng tiền thanh toán]).map(cell => text(size: 8pt, weight: "bold", cell))),
      ..data.totals.rates.map(r => (r.rate, r.net, r.tax, r.gross)).flatten(),
    ),
  )
  v(1.5mm)
}

#grid(
  columns: (1fr, 34mm),
  column-gutter: 3mm,
  row-gutter: 1.6mm,
  ..figure-row([Cộng tiền hàng:], "subtotal", data.totals.subtotal),
  ..if data.totals.rate != none {
    (align(right)[Thuế suất GTGT: #mark("taxRate", data.totals.rate) #h(6mm) Tiền thuế GTGT:], align(right, mark("tax", data.totals.tax)))
  } else {
    figure-row([Tổng tiền thuế GTGT:], "tax", data.totals.tax)
  },
  ..figure-row([Tổng tiền thanh toán:], "total", data.totals.total, strong: true),
)

#v(1.5mm)
#label[Số tiền viết bằng chữ:] #text(style: "italic", weight: "bold", data.totals.words)

#if hidden-at("tiny") {
  v(1mm)
  markblock("hidden", text(size: 3.6pt, fill: muted, hidden.text))
}

#v(6mm)

#grid(
  columns: (1fr, 1fr),
  align(center)[
    #text(weight: "bold")[Người mua hàng] \
    #text(size: 8pt, style: "italic", fill: muted)[(Ký, ghi rõ họ tên)]
  ],
  align(center)[
    #text(weight: "bold")[Người bán hàng] \
    #text(size: 8pt, style: "italic", fill: muted)[(Ký, ghi rõ họ tên)]
    #v(2mm)
    #block(
      stroke: 0.8pt + rgb("#2e7d32"),
      inset: (x: 3mm, y: 2mm),
      align(left, text(size: 7.5pt, fill: rgb("#2e7d32"))[
        Được ký bởi: #data.signature.by \
        Ký ngày: #data.signature.date \
        Chứng thư số: #data.signature.serial
      ]),
    )
  ],
)

#if hidden-at("pale") {
  place(bottom + left, dy: -6mm, block(width: 100%, markblock("hidden", text(size: 7pt, fill: rgb("#d9d9d9"), hidden.text))))
}

#place(bottom + center, text(size: 7.5pt, style: "italic", fill: muted)[(Cần kiểm tra, đối chiếu khi lập, giao, nhận hoá đơn)])
