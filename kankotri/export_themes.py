"""Banavela theme art ne software mate SVG file banave."""
from pathlib import Path
import garden, krishna, royal
OUT = Path(__file__).parent.parent / "public" / "themes"
def save(name, svg):
    svg = svg.replace('<svg class="bg"', '<svg xmlns="http://www.w3.org/2000/svg"', 1)
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")
for i in range(8):
    svg = garden.scene(i)
    save(f"garden-{i}", svg)
    # video ma parallax mate tran alag layer
    a = svg.index("</defs>") + 7
    b = svg.index('url(#sky)"/>', a) + 12
    c = svg.index('<path d="M36 36 H')
    d = svg.index('<rect width="1080" height="1920" filter=')
    head = svg[:a]
    for part, body in (("back", svg[a:b] + svg[d:-6]), ("mid", svg[b:c]), ("front", svg[c:d])):
        save(f"garden-{i}-{part}", head + body + "</svg>")
    save(f"krishna-{i}", krishna.art(i))
for i, t in enumerate(royal.THEMES):
    save(f"royal-{i}", royal.scene(t, i + 4))
g = krishna.ganesh(200).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
for n, (a, b) in {"red": ("#a8324f", "#f7e3b0"), "gold": ("#d99a22", "#fff0c2")}.items():
    (OUT / f"ganesh-{n}.svg").write_text(g.replace("#b3151f", a).replace("#e9c46a", b), encoding="utf-8")
print(len(list(OUT.glob("*.svg"))), "svg")
