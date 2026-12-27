#let rise = (
  "liberation sans": 0.26,
  "liberation serif": 0.32,
  "liberation mono": 0.37,
  "dejavu sans": 0.45,
)
#let blank = sys.inputs.at("blank", default: none) == "marked"

#let spot(key, body, width: auto, stretch: false, lead: none) = context {
  let p = here().position()
  let s = if width == auto { measure(body) } else { measure(body, width: width) }
  let ahead = if lead == none { 0pt } else { measure([#lead#body]).width - s.width }
  let family = if type(text.font) == array { text.font.first() } else { text.font }
  let above = rise.at(family) * text.size
  let below = 0.12 * text.size
  let side = 0.1 * text.size
  [#metadata((
    key: key,
    page: p.page,
    x: (p.x + ahead - side) / 1pt,
    y: (p.y - above) / 1pt,
    w: ((if stretch { width } else { s.width }) + 2 * side) / 1pt,
    h: (s.height + above + below) / 1pt,
  )) <fc>]
}

#let shown(body) = if blank { hide(body) } else { body }
#let mark(key, body) = box[#spot(key, body)#shown(body)]
#let markblock(key, body) = layout(size => block(width: size.width)[#spot(key, body, width: size.width)#shown(body)])
#let lines-of(items) = items.join(linebreak())
#let markwide(key, body) = layout(size => block(width: size.width)[#spot(key, body, width: size.width, stretch: true)#shown(body)])
#let marklast(key, lead, body) = box[#spot(key, body, lead: lead)#lead#shown(body)]
