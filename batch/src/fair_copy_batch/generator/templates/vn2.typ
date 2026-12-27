#let data = json(bytes(sys.inputs.invoice))
#let look = data.look
#let ink-red = rgb(look.accent)
#let ink = rgb("#202020")
#let frame = 0.9pt + ink-red
#let thin = 0.5pt + ink-red
#let tint = rgb("#f6e9e7")

#set document(date: none)
#set page(paper: "a4", margin: (x: 12mm, top: 11mm, bottom: 14mm))
#set text(
  font: look.font,
  size: 8.4pt,
  fill: ink,
  fallback: false,
  hyphenate: false,
  lang: "vi",
  top-edge: "ascender",
  bottom-edge: "descender",
)
#set par(justify: false, leading: 0.5em, spacing: 0.6em)

#import "marks.typ": spot, mark, markblock, lines-of

#let caption(body) = text(weight: "bold", body)
#let entry(name, body) = (caption(name), body)
#let lines(..rows) = grid(
  columns: (41mm, 1fr),
  column-gutter: 2mm,
  row-gutter: 1.6mm,
  ..rows.pos().flatten(),
)

#grid(
  columns: (1fr, 52mm),
  column-gutter: 6mm,
  align(center)[
    #v(1mm)
    #text(size: 16pt, weight: "bold", fill: ink-red)[HÓA ĐƠN GIÁ TRỊ GIA TĂNG]
    #v(1.5mm)
    #mark("issueDate", data.meta.date)
    #v(1mm)
    #text(size: 7.6pt)[Mã CQT: #data.meta.authority]
  ],
  block(
    stroke: frame,
    inset: 2.6mm,
    width: 100%,
    grid(
      columns: (auto, 1fr),
      column-gutter: 2mm,
      row-gutter: 1.6mm,
      [Mẫu số:], [#data.meta.form],
      [Ký hiệu:], mark("series", data.meta.series),
      [Số:], text(size: 11pt, weight: "bold", fill: ink-red, mark("number", data.meta.number)),
    ),
  ),
)

#v(3mm)

#block(
  stroke: frame,
  inset: 2.6mm,
  width: 100%,
  lines(
    entry([Đơn vị bán hàng:], text(weight: "bold", fill: ink-red, markblock("supplierName", data.supplier.name))),
    entry([Mã số thuế:], mark("supplierTaxId", data.supplier.vat)),
    entry([Địa chỉ:], markblock("supplierAddress", lines-of(data.supplier.address))),
  ),
)

#v(-0.9pt)

#block(
  stroke: frame,
  inset: 2.6mm,
  width: 100%,
  lines(
    entry([Họ tên người mua hàng:], []),
    entry([Tên đơn vị:], markblock("buyerName", data.buyer.name)),
    entry([Mã số thuế:], mark("buyerTaxId", data.buyer.vat)),
    entry([Địa chỉ:], markblock("buyerAddress", lines-of(data.buyer.address))),
    entry([Hình thức thanh toán:], data.meta.payment),
  ),
)

#v(3mm)

#table(
  columns: (10mm, 1fr, 14mm, 18mm, 24mm, 30mm),
  stroke: thin,
  inset: (x: 1.8mm, y: 1.7mm),
  fill: (x, y) => if y == 0 { tint },
  align: (x, y) => if y == 0 { center + horizon } else if x == 0 or x == 2 { center } else if x == 1 { left } else { right },
  table.header(..([STT], [Tên hàng hóa, dịch vụ], [ĐVT], [Số lượng], [Đơn giá], [Thành tiền]).map(caption)),
  ..data.lines.enumerate().map(((index, row)) => {
    let key(name) = "row-" + str(index) + "-" + name
    (
      row.index,
      markblock(key("description"), row.description),
      row.unit,
      mark(key("quantity"), row.quantity),
      mark(key("unitPrice"), row.unitPrice),
      mark(key("amount"), row.amount),
    )
  }).flatten(),
)

#v(-0.5pt)

#block(
  stroke: frame,
  inset: 2.6mm,
  width: 100%,
  [
    #grid(
      columns: (1fr, 34mm),
      column-gutter: 3mm,
      row-gutter: 1.8mm,
      [Cộng tiền hàng hóa, dịch vụ:], align(right, mark("subtotal", data.totals.subtotal)),
      [Thuế suất thuế GTGT: #mark("taxRate", data.totals.rate) #h(1fr) Tiền thuế GTGT:], align(right, mark("tax", data.totals.tax)),
      caption[Tổng cộng tiền thanh toán:], align(right, caption(mark("total", data.totals.total))),
    )
    #v(1mm)
    #line(length: 100%, stroke: thin)
    #v(0.6mm)
    Số tiền bằng chữ: #text(style: "italic", data.totals.words)
  ],
)

#v(7mm)

#grid(
  columns: (1fr, 1fr),
  align(center)[
    #caption[NGƯỜI MUA HÀNG] \
    #text(size: 7.6pt, style: "italic")[(Ký, ghi rõ họ tên)]
  ],
  align(center)[
    #caption[NGƯỜI BÁN HÀNG] \
    #text(size: 7.6pt, style: "italic")[(Ký, đóng dấu, ghi rõ họ tên)]
    #v(2mm)
    #block(
      stroke: (paint: ink-red, thickness: 0.8pt, dash: "dashed"),
      inset: (x: 3mm, y: 2mm),
      align(left, text(size: 7.4pt, fill: ink-red)[
        Ký bởi: #data.signature.by \
        Ngày ký: #data.signature.date \
        Serial: #data.signature.serial
      ]),
    )
  ],
)

#place(bottom + center, text(size: 7.4pt)[(Cần kiểm tra, đối chiếu khi lập, giao, nhận hóa đơn)])
