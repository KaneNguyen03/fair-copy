#let spot(key, body, width: auto, stretch: false) = context {
  let p = here().position()
  let s = if width == auto { measure(body) } else { measure(body, width: width) }
  [#metadata((
    key: key,
    page: p.page,
    x: p.x / 1pt,
    y: p.y / 1pt,
    w: (if stretch { width } else { s.width }) / 1pt,
    h: s.height / 1pt,
  )) <fc>]
}

#let mark(key, body) = box[#spot(key, body)#body]
#let markblock(key, body) = layout(size => block(width: size.width)[#spot(key, body, width: size.width)#body])
#let lines-of(items) = items.join(linebreak())
#let markwide(key, body) = layout(size => block(width: size.width)[#spot(key, body, width: size.width, stretch: true)#body])
