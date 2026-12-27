#let data = json(bytes(sys.inputs.stamp))
#set document(date: none)
#set page(width: auto, height: auto, margin: 3pt, fill: none)
#set text(font: "Liberation Sans", weight: "bold", fallback: false, size: 17pt, fill: black)
#box(
  stroke: 2.2pt + black,
  radius: 5pt,
  inset: 2.5pt,
  box(
    stroke: 0.9pt + black,
    radius: 3.5pt,
    inset: (x: 9pt, y: 5pt),
    align(center, stack(spacing: 4pt, text(tracking: 1.5pt, data.word), text(size: 10pt, data.date))),
  ),
)
