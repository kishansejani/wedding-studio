"""Pastel baagicha (pichwai style) theme. `python garden.py` = sample pages. Vigat royal.py na PAGES mathi aave chhe."""
import math, random, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from build import CHROME, W, H, ganesh
import royal

WORK, OUT = royal.WORK, royal.ROOT / "output" / "garden"
TEAL, INK, ROSE, GOLD = "#1f5c57", "#3c2a20", "#a8324f", "#b08534"
GREENS = ["#2f5d46", "#3f7454", "#588a5c", "#7ca36b", "#24493a"]

# (aakash upar, niche, kamaan no rang, kinari, haathi/chhatri)
THEMES = [
    ("#eef6e8", "#d3ead9", "#2f6b52", "#c4545f", "shrinathji"),
    ("#fdf3e6", "#f8dfc8", "#8c3f4d", "#1f5c57", "chhatri"),
    ("#eef4fb", "#d5e6f4", "#2d5f73", "#c4545f", "elephant"),
    ("#fdeef0", "#f6d5dc", "#9a3d5c", "#2f6b52", "swan"),
    ("#fbf6e4", "#efe4bd", "#4f6b35", "#c4545f", "elephant"),
    ("#f3eefb", "#ded4f1", "#54477f", "#1f5c57", "chhatri"),
    ("#e9f7f4", "#cbe9e3", "#1f6660", "#c4545f", "swan"),
    ("#fdf3e6", "#f5dcd0", "#8c3f4d", "#2f6b52", "chhatri"),
]

def leaf(x, y, l, a, c, wd=.34):
    return (f'<path transform="translate({x:.0f} {y:.0f}) rotate({a:.0f})" d="M0 0 C{l*wd:.1f} {-l*.3:.1f} {l*wd*.7:.1f} {-l*.75:.1f} 0 {-l:.1f} '
            f'C{-l*wd*.7:.1f} {-l*.75:.1f} {-l*wd:.1f} {-l*.3:.1f} 0 0Z" fill="{c}"/>')

def flower(x, y, r, c="#e8788c", mid="#f7d36b"):
    p = "".join(f'<circle cx="{x + math.cos(a)*r*.6:.1f}" cy="{y + math.sin(a)*r*.6:.1f}" r="{r*.48:.1f}" fill="{c}"/>' for a in (i * math.tau / 6 for i in range(6)))
    return p + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.36:.1f}" fill="{mid}"/>'

def tree(r, x, y, rx, ry, blooms="#f3f0e4"):
    """Gol ghatadar vruksh (miniature painting jevu)."""
    s = [f'<path d="M{x-7} {y+ry+90} Q{x} {y+ry*.4} {x-3} {y} L{x+5} {y} Q{x+3} {y+ry*.4} {x+9} {y+ry+90}Z" fill="#7a5638"/>',
         f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{GREENS[4]}"/>']
    for i in range(int(rx * ry / 60)):
        a, d = r.uniform(0, math.tau), math.sqrt(r.random())
        px, py = x + math.cos(a) * rx * d, y + math.sin(a) * ry * d
        s.append(leaf(px, py, r.uniform(17, 30), math.degrees(a) + 90 + r.uniform(-25, 25), r.choice(GREENS[:4])))
    if blooms:
        for i in range(int(rx * ry / 700)):
            a, d = r.uniform(0, math.tau), math.sqrt(r.random()) * .92
            s.append(flower(x + math.cos(a) * rx * d, y + math.sin(a) * ry * d, r.uniform(6, 9), blooms))
    return "".join(s)

def cypress(r, x, base, h):
    s = [f'<path d="M{x} {base-h} C{x+h*.2} {base-h*.6} {x+h*.19} {base-h*.15} {x} {base} C{x-h*.19} {base-h*.15} {x-h*.2} {base-h*.6} {x} {base-h}Z" fill="{GREENS[0]}"/>']
    for i in range(int(h / 2.6)):
        t = r.random()
        half = h * .13 * math.sin(math.pi * min(.98, t * .85 + .12))
        s.append(leaf(x + r.uniform(-half, half), base - (1 - t) * h * .92, r.uniform(14, 22), r.uniform(-20, 20), r.choice(GREENS[1:4])))
    return "".join(s)

def palm(r, x, base, h):
    s = [f'<path d="M{x-8} {base} Q{x+14} {base-h*.5} {x} {base-h} L{x+10} {base-h} Q{x+28} {base-h*.5} {x+10} {base}Z" fill="#8a6440"/>']
    s += [f'<path d="M{x-6} {base-h*t:.0f} h24" stroke="#6b4a2c" stroke-width="3"/>' for t in (i / 12 for i in range(1, 12))]
    for a in (-105, -72, -40, -8, 26, 60, 98):
        rad = math.radians(a - 90)
        ex, ey = x + 4 + math.cos(rad) * h * .5, base - h + math.sin(rad) * h * .36 + abs(a) * .9
        cx, cy = x + 4 + math.cos(rad) * h * .28, base - h + math.sin(rad) * h * .5
        s.append(f'<path d="M{x+4} {base-h} Q{cx:.0f} {cy:.0f} {ex:.0f} {ey:.0f}" stroke="{GREENS[0]}" stroke-width="4" fill="none"/>')
        for i in range(1, 15):
            t = i / 15
            px, py = ((1-t)**2 * p0 + 2*(1-t)*t * p1 + t*t * p2 for p0, p1, p2 in ((x+4, cx, ex), (base-h, cy, ey)))
            for side in (-1, 1):
                s.append(leaf(px, py, 46 * (1 - t * .55), a + side * 62 + 25, r.choice(GREENS[1:4]), .14))
    return "".join(s)

def banana(x, y, l, a, c):
    ribs = "".join(f'<path d="M0 {-l*t:.0f} L{s*l*.17*math.sin(math.pi*t):.0f} {-l*(t+.11):.0f}" stroke="#c9ddb0" stroke-width="1.5" opacity=".6"/>' for t in (i / 11 for i in range(1, 10)) for s in (-1, 1))
    return (f'<g transform="translate({x} {y}) rotate({a})"><path d="M0 0 C{l*.3} {-l*.25} {l*.22} {-l*.8} 0 {-l} C{-l*.22} {-l*.8} {-l*.3} {-l*.25} 0 0Z" fill="{c}"/>'
            f'<path d="M0 20 V{-l*.94:.0f}" stroke="#d8e8bc" stroke-width="3"/>{ribs}</g>')

def bush(r, x, y, rx, col):
    s = [leaf(x + r.uniform(-rx, rx) * .6, y + r.uniform(0, 14), r.uniform(rx * .4, rx * .9), r.uniform(-75, 75), r.choice(GREENS[:4])) for _ in range(34)]
    s += [flower(x + r.uniform(-rx, rx) * .8, y - r.uniform(8, rx * .65), r.uniform(7, 11), col) for _ in range(8)]
    return "".join(s)

def lotus(x, y, k, a=0):
    def p(ang, l, wd, c):
        return f'<path transform="rotate({ang})" d="M0 0 C{wd} {-l*.28} {wd*.85} {-l*.74} 0 {-l} C{-wd*.85} {-l*.74} {-wd} {-l*.28} 0 0Z" fill="url(#{c})" stroke="#c9607a" stroke-width="1"/>'
    g = "".join(p(v, 78, 24, "pk2") for v in (-76, 76, -52, 52)) + "".join(p(v, 100, 27, "pk") for v in (-28, 28, 0)) + "".join(p(v, 58, 18, "pk2") for v in (-58, 58))
    return f'<g transform="translate({x} {y}) rotate({a}) scale({k})">{g}</g>'

def pad(x, y, rx, c="#5f9468"):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{rx*.34}" fill="{c}" stroke="#35684a" stroke-width="2"/><path d="M{x-rx} {y} H{x+rx} M{x} {y} l{rx*.6} {-rx*.24} M{x} {y} l{-rx*.6} {rx*.24}" stroke="#a9cc9c" stroke-width="1.2"/>'

def peacock(x, y, k, flip=1):
    tail = []
    for i in range(9):
        a = 8 + i * 5
        L = 230 - abs(i - 4) * 14
        ex, ey = -math.sin(math.radians(a + 20)) * L * .7, math.cos(math.radians(a)) * L * .8
        tail.append(f'<path d="M-10 6 Q{ex*.2-20:.0f} {ey*.7:.0f} {ex:.0f} {ey:.0f}" stroke="{("#1f7a6b", "#2f8f5b", "#14606e")[i % 3]}" stroke-width="12" fill="none" stroke-linecap="round"/>'
                    f'<ellipse cx="{ex:.0f}" cy="{ey:.0f}" rx="9" ry="13" fill="#d9a441"/><circle cx="{ex:.0f}" cy="{ey:.0f}" r="6" fill="#163f7a"/>')
    return (f'<g transform="translate({x} {y}) scale({k*flip} {k})">{"".join(tail)}'
            '<path d="M-24 0 C-14 -28 26 -30 34 -8 C42 -34 30 -62 40 -82 C46 -94 66 -92 66 -78 C66 -68 54 -70 54 -60 C54 -30 66 -8 46 14 C28 30 -8 28 -24 0Z" fill="#1c4f9c"/>'
            '<path d="M-6 -6 C10 -20 34 -10 36 6 C20 18 0 12 -6 -6Z" fill="#2c8a7a"/>'
            '<path d="M64 -82 L80 -76 L64 -72Z" fill="#c98a2c"/><circle cx="57" cy="-81" r="3" fill="#fff"/>'
            '<path d="M48 -90 L40 -112 M52 -91 L52 -114 M56 -90 L64 -111" stroke="#1c4f9c" stroke-width="2"/>'
            '<circle cx="40" cy="-113" r="4" fill="#d9a441"/><circle cx="52" cy="-115" r="4" fill="#d9a441"/><circle cx="64" cy="-112" r="4" fill="#d9a441"/>'
            '<path d="M10 24 v26 M24 22 v28" stroke="#9a6a2c" stroke-width="4"/></g>')

def swan(x, y, k, flip=1):
    return (f'<g transform="translate({x} {y}) scale({k*flip} {k})"><path d="M-70 -6 C-60 30 30 34 52 4 C66 -16 40 -34 48 -54 C54 -70 74 -68 74 -54 L92 -46 L72 -42 C58 -40 70 -24 72 -6 C74 34 -40 52 -70 -6Z" fill="#fffdf8" stroke="#9aa8a4" stroke-width="2"/>'
            '<path d="M-86 -28 C-40 -40 6 -28 24 0 C-14 18 -60 12 -86 -28Z" fill="#f3f1ea" stroke="#9aa8a4" stroke-width="2"/>'
            '<path d="M-74 -22 Q-30 -22 4 2 M-60 -10 Q-30 -8 -8 8" stroke="#bcc6c2" stroke-width="2" fill="none"/><path d="M74 -54 L94 -46 L74 -46Z" fill="#e8912d"/><circle cx="66" cy="-55" r="3" fill="#333"/></g>')

def chhatri(x, base, k):
    cols = "".join(f'<rect x="{v-7}" y="-190" width="14" height="190" fill="url(#marble)" stroke="#b79c78" stroke-width="1.5"/>' for v in (-96, -34, 34, 96))
    arches = "".join(f'<path d="M{a} -150 Q{a+6} -180 {(a+b)/2} -184 Q{b-6} -180 {b} -150 L{b} -190 L{a} -190Z" fill="url(#marble)" stroke="#b79c78" stroke-width="1.5"/>' for a, b in ((-90, -40), (-28, 28), (40, 90)))
    rail = "".join(f'<path d="M{v} -44 V0" stroke="#b79c78" stroke-width="3"/>' for v in range(-92, 100, 14))
    ribs = "".join(f'<path d="M{v} -222 Q{v*.9} -300 0 -340" stroke="#c6a678" stroke-width="2" fill="none"/>' for v in (-60, -30, 0, 30, 60))
    return (f'<g transform="translate({x} {base}) scale({k})">{cols}{arches}{rail}<path d="M-100 -46 H100" stroke="#b79c78" stroke-width="5"/>'
            '<rect x="-128" y="-208" width="256" height="18" fill="url(#marble)" stroke="#b79c78" stroke-width="2"/><path d="M-138 -208 L-116 -222 H116 L138 -208Z" fill="#e9c9a8"/>'
            f'<path d="M-92 -222 C-118 -292 -34 -296 0 -346 C34 -296 118 -292 92 -222Z" fill="url(#marble)" stroke="#b79c78" stroke-width="2"/>{ribs}'
            f'<path d="M0 -346 v-34" stroke="{GOLD}" stroke-width="5"/><circle cx="0" cy="-360" r="8" fill="{GOLD}"/><rect x="-118" y="0" width="236" height="26" fill="url(#marble)" stroke="#b79c78" stroke-width="2"/></g>')

def elephant(x, y, k, flip=1):
    """Shangarelo haathi ane ambaadi."""
    skin, line = "#9d98a3", "#6c6774"
    legs = "".join(f'<path d="M{a} 0 L{a-4} 118 Q{a+22} 128 {a+48} 118 L{a+44} 0Z" fill="{c}" stroke="{line}" stroke-width="2"/><path d="M{a-3} 100 h50" stroke="{GOLD}" stroke-width="9"/>'
                   for a, c in ((-92, "#8b8691"), (60, "#8b8691"), (-128, skin), (22, skin)))
    dots = "".join(f'<circle cx="{v}" cy="{w}" r="7" fill="#f4d27a"/>' for v in range(-86, 50, 33) for w in (-40, -8, 24))
    fringe = "".join(f'<circle cx="{v}" cy="68" r="7" fill="{GOLD}"/>' for v in range(-100, 70, 17))
    return (f'<g transform="translate({x} {y}) scale({k*flip} {k})">{legs}'
            f'<ellipse cx="-20" cy="-20" rx="130" ry="84" fill="{skin}" stroke="{line}" stroke-width="2"/>'
            f'<path d="M-146 -30 q-30 20 -26 76" stroke="{line}" stroke-width="7" fill="none"/>'
            f'<path d="M72 -84 C130 -112 182 -72 172 -20 C168 14 190 60 214 74 C228 82 238 66 228 58 C222 72 208 66 200 48 C190 24 196 -6 186 -30 C200 30 150 36 108 22 C76 10 56 -60 72 -84Z" fill="{skin}" stroke="{line}" stroke-width="2"/>'
            f'<path d="M84 -66 C40 -76 40 16 90 24 C118 4 122 -44 84 -66Z" fill="#aba6b1" stroke="{line}" stroke-width="2"/>'
            f'<path d="M140 8 Q166 42 196 28 Q168 22 160 0Z" fill="#fff8e8" stroke="#b9a98a"/><circle cx="142" cy="-44" r="5" fill="#2b2530"/>'
            f'<path d="M104 -92 Q150 -100 166 -52 Q140 -62 118 -54Z" fill="{ROSE}" stroke="{GOLD}" stroke-width="4"/>'
            f'<path d="M-100 -90 Q-20 -116 58 -92 L72 62 Q-20 78 -112 62Z" fill="#a8324f" stroke="{GOLD}" stroke-width="7"/><path d="M-84 -74 Q-20 -94 42 -76 L54 46 Q-20 58 -94 46Z" fill="none" stroke="#f4d27a" stroke-width="3"/>{dots}{fringe}'
            f'<rect x="-82" y="-124" width="124" height="28" rx="6" fill="#1f5c57" stroke="{GOLD}" stroke-width="4"/>'
            + "".join(f'<path d="M{v} -124 V-196" stroke="{GOLD}" stroke-width="7"/>' for v in (-74, 34))
            + f'<path d="M-94 -194 Q-20 -274 54 -194Z" fill="#d9883a" stroke="{GOLD}" stroke-width="5"/><path d="M-94 -194 q18 20 37 0 q18 20 37 0 q18 20 37 0 q18 20 37 0" fill="{ROSE}"/>'
              f'<circle cx="-20" cy="-244" r="9" fill="{GOLD}"/><path d="M-60 -126 Q-44 -176 -20 -182 Q4 -176 20 -126Z" fill="#f2b84b"/><circle cx="-20" cy="-186" r="17" fill="#f1c9a5"/><path d="M-38 -190 Q-20 -222 -2 -190Z" fill="{ROSE}"/></g>')

def pillar(x):
    flutes = "".join(f'<path d="M{x+d} 560 V1610" stroke="#c9a989" stroke-width="2"/>' for d in (-11, 0, 11))
    capital = "".join(leaf(x + d * .5, 560, 54, d * 1.6, "#e7b9a0") for d in (-30, -15, 0, 15, 30))
    foot = "".join(leaf(x + d * .5, 1610, 60, d * 1.4, "#e7b9a0") for d in (-30, -15, 0, 15, 30))
    return (f'<rect x="{x-21}" y="548" width="42" height="1080" fill="url(#marble)" stroke="#b79c78" stroke-width="2"/>{flutes}{capital}{foot}'
            + "".join(f'<rect x="{x-34}" y="{y}" width="68" height="{h}" rx="4" fill="url(#marble)" stroke="#b79c78" stroke-width="2"/>' for y, h in ((536, 18), (1612, 22), (1638, 40))))

def arch_d(dx=0, dy=0):
    pts = [(82, 540), (100, 430), (158, 356), (246, 320), (334, 300), (420, 262), (482, 222), (540, 168)]
    d = f"M{82+dx} 560 L{82+dx} 540 "
    for x, y in pts[1:]:
        d += f"A52 52 0 0 1 {x+dx} {y+dy} "
    for x, y in reversed(pts[:-1]):
        d += f"A52 52 0 0 1 {W-x-dx} {y+dy} "
    return d + f"L{W-82-dx} 560"

def lantern(x, length):
    return (f'<path d="M{x} 200 V{length}" stroke="{GOLD}" stroke-width="2"/><g transform="translate({x} {length})"><path d="M-8 0 H8 L22 18 H-22Z" fill="{GOLD}"/>'
            f'<path d="M-22 18 L-16 56 H16 L22 18Z" fill="#fff1bd" stroke="{GOLD}" stroke-width="3"/><path d="M-6 18 V56 M6 18 V56" stroke="{GOLD}" stroke-width="1.5"/><path d="M-18 56 H18 L0 76Z" fill="{GOLD}"/><circle cy="80" r="4" fill="{ROSE}"/></g>')

def scene(i):
    sky, low, arch, edge, feature = THEMES[i]
    r = random.Random(20 + i)
    fill = f'M36 36 H{W-36} V560 H{W-82} V540 ' + "".join(
        f'A52 52 0 0 0 {x} {y} ' for x, y in [(W-100, 430), (W-158, 356), (W-246, 320), (W-334, 300), (W-420, 262), (W-482, 222), (540, 168), (482, 222), (420, 262), (334, 300), (246, 320), (158, 356), (100, 430), (82, 540)]) + 'V560 H36Z'
    vines = []
    for side in (1, -1):
        g = []
        for _ in range(230):
            x, y = r.uniform(44, 470), r.uniform(44, 500)
            if x + y * 1.15 < 560:
                g.append(leaf(x, y, r.uniform(16, 34), r.uniform(0, 360), r.choice(("#86ad7c", "#a3c293", "#6c976b"))))
        g += [flower(x, y, s, c) for x, y, s, c in ((150, 130, 22, "#f2a3b3"), (300, 96, 16, "#fff3e2"), (92, 262, 17, "#fff3e2"), (232, 206, 13, "#f7c65f"), (404, 120, 14, "#f2a3b3"), (84, 92, 13, "#f7c65f"), (100, 360, 12, "#f2a3b3"))]
        vines.append("".join(g) if side == 1 else f'<g transform="translate({W} 0) scale(-1 1)">{"".join(g)}</g>')
    clusters = []
    for side in (1, -1):
        g = "".join(leaf(70, 150, r.uniform(90, 170), a, r.choice(GREENS)) for a in (20, 45, 70, 98, 125, 150, -10))
        g += pad(150, 244, 66) + lotus(96, 196, .95, -18) + lotus(214, 150, .66, 20) + lotus(64, 330, .55, 4)
        clusters.append(g if side == 1 else f'<g transform="translate({W} 0) scale(-1 1)">{g}</g>')

    # baagicho
    ph = .76 if i == 5 else 1            # naam vala page par taad nicha
    back = cypress(r, 176, 1680, 300) + cypress(r, W - 176, 1680, 300) + palm(r, 92, 1700, 370 * ph) + palm(r, W - 106, 1700, 330 * ph)
    back += tree(r, 270, 1610, 108, 92) + tree(r, W - 270, 1610, 108, 92) + tree(r, 400, 1668, 80, 62, "#f2a3b3") + tree(r, W - 400, 1668, 80, 62, "#f2a3b3")
    if feature == "elephant":
        mid = elephant(520, 1650, .86)
    elif feature == "chhatri":
        mid = chhatri(540, 1732, .92) + peacock(516, 1678, .62)
    elif feature == "swan":
        mid = chhatri(540, 1690, .76)
    else:
        mid = chhatri(540, 1724, .9) + peacock(330, 1700, .7) + peacock(750, 1700, .7, -1)
    sides = "".join(banana(x, y, l, a, c) for x, y, l, a, c in ((86, 1800, 260, -18, GREENS[1]), (110, 1810, 210, 20, GREENS[2]), (W-86, 1800, 260, 18, GREENS[1]), (W-110, 1810, 210, -20, GREENS[2])))
    hedge = "".join(bush(r, x, 1770 + r.uniform(-8, 12), 70, c) for x, c in zip(range(60, 1100, 108), ["#e8788c", "#fff6e8", "#f2a3b3", "#f7c65f"] * 3) if not 330 < x < 750)
    ripples = "".join(f'<path d="M{r.uniform(40, 960):.0f} {r.uniform(1808, 1884):.0f} q20 -7 40 0 t40 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".75"/>' for _ in range(34))
    pond = f'<path d="M36 1790 Q540 1756 {W-36} 1790 V1884 H36Z" fill="url(#water)"/>{ripples}'
    front = "".join(pad(x, y, s) for x, y, s in ((130, 1858, 90), (300, 1872, 66), (W-130, 1858, 90), (W-300, 1872, 66), (452, 1868, 48), (628, 1868, 48)))
    front += lotus(132, 1852, .8) + lotus(300, 1866, .56) + lotus(W-132, 1852, .8) + lotus(W-300, 1866, .56) + lotus(452, 1864, .38) + lotus(628, 1864, .38)

    teeth = "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="{edge}"/>' for x in range(36, 1050, 24) for y in (24, 1896)) + \
            "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="{edge}"/>' for y in range(48, 1890, 24) for x in (24, W - 24))
    return f'''<svg class="bg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky}"/><stop offset=".6" stop-color="{sky}"/><stop offset=".95" stop-color="{low}"/></linearGradient>
      <linearGradient id="marble" x1="0" x2="1"><stop offset="0" stop-color="#e8d3bc"/><stop offset=".45" stop-color="#fffaf1"/><stop offset="1" stop-color="#dcc3a6"/></linearGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d6d3"/><stop offset="1" stop-color="#5da4a8"/></linearGradient>
      <linearGradient id="pk" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6f2"/><stop offset="1" stop-color="#ee89a0"/></linearGradient>
      <linearGradient id="pk2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fde6e2"/><stop offset="1" stop-color="#d9607f"/></linearGradient>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .33  0 0 0 0 .2  0 0 0 .13 0"/></filter>
    </defs>
    <rect width="{W}" height="{H}" fill="url(#sky)"/>
    {back}{mid}{sides}{pond}{hedge}{front}{swan(392, 1808, .8) + swan(690, 1808, .8, -1) if feature == "swan" else ""}
    <path d="{fill}" fill="{arch}"/>{"".join(vines)}
    <path d="{arch_d()}" fill="none" stroke="#fdf6e9" stroke-width="16"/><path d="{arch_d()}" fill="none" stroke="{GOLD}" stroke-width="4"/>
    {pillar(58)}{pillar(W-58)}
    {lantern(150, 420)}{lantern(W-150, 420)}
    {"".join(clusters)}
    <rect x="12" y="12" width="{W-24}" height="{H-24}" fill="none" stroke="{edge}" stroke-width="24" opacity=".22"/>{teeth}
    <rect x="36" y="36" width="{W-72}" height="{H-72}" fill="none" stroke="{GOLD}" stroke-width="4"/>
    <rect width="{W}" height="{H}" filter="url(#paper)"/>
    </svg>'''

# ---------------------------------------------------------------- pages
def om():
    g = ganesh(108).replace("#b3151f", "#a8324f").replace("#e9c46a", "#f7e3b0")
    return f'{g}<div class="mantra">॥ શ્રી ગણેશાય નમઃ ॥</div><div class="mata">॥ શ્રી ઉમિયા માતાજી ॥</div>'

def monogram():
    leaves = "".join(leaf(170 + 128 * math.cos(a), 170 + 128 * math.sin(a), 38, math.degrees(a) + s, GREENS[1 + (s > 100)])
                     for a in (math.radians(d) for d in range(115, 251, 13)) for s in (150, 205))
    return (f'<svg width="340" height="340" viewBox="0 0 340 340"><circle cx="170" cy="170" r="128" fill="none" stroke="{GOLD}" stroke-width="3"/><circle cx="170" cy="170" r="116" fill="none" stroke="{GOLD}" stroke-width="1.5"/>'
            f'{leaves}<g transform="translate(340 340) rotate(180)">{leaves}</g>{lotus(170, 300, .42)}'
            f'<g font-family="Kumar One" fill="{TEAL}" font-size="92" text-anchor="middle"><text x="104" y="200">વૈ</text><text x="240" y="200">આ</text></g>'
            f'<text x="170" y="196" font-family="Farsan" font-size="58" fill="{ROSE}" text-anchor="middle">&amp;</text></svg>')

R = royal.PAGES
nimantrak = R[0][1][4]
venue = R[6][1][1]
PAGES = [
    [om(), monogram(), '<div class="title" style="font-size:96px">શુભ વિવાહ</div>', '<div class="name">વૈભવ <b>&amp;</b> આયુષી</div>',
     '<div class="date">૧૮ - ૧૯ ફેબ્રુઆરી ૨૦૨૭</div><div class="place">પટેલ સમાજ, કેશોદ</div>'],
    [om(), nimantrak, royal.rule(), venue],
    R[1][1][1:], R[2][1][1:], R[3][1][1:], R[4][1][1:], R[5][1][1:],
    [R[6][1][2], royal.rule(), R[6][1][3], R[6][1][4]],
]
PAGES = [PAGES[0], PAGES[1]] + [[om()] + p for p in PAGES[2:]]
ORDER = [0, 1, 3, 2, 4, 5, 6, 7]        # cover, nimantrak, aamantran, prasango, lagn, ...
PAGES = [PAGES[k] for k in ORDER]
PAGES[1] = [PAGES[1][0]] + [f'<div style="zoom:1.18">{b}</div>' if 'svg width="520"' not in b else b for b in PAGES[1][1:]]
PAGES[3][1] = PAGES[3][1].replace('class="title" style="font-size:112px"', 'class="title" style="font-size:88px"')

CSS = f'''
@import url("https://fonts.googleapis.com/css2?family=Rasa:wght@500;600;700&family=Farsan&family=Kumar+One&display=block");
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{font-family:Rasa,Shruti,serif;color:{INK};text-align:center;font-weight:600}}
.bg{{position:absolute;left:0;top:0}}
.col{{position:absolute;left:110px;width:860px;top:236px;height:1116px;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center}}
.col>div{{width:100%;display:flex;flex-direction:column;align-items:center}}
.col>div>svg{{flex:none}}
.mantra{{font-size:30px;color:{ROSE}}}
.mata{{font-size:28px;color:{TEAL}}}
.title,.name{{font-family:"Kumar One",Farsan,serif;font-weight:400;color:{TEAL};line-height:1.35;padding:.4em 30px .1em;margin:-.34em 0 -.08em}}
.name{{font-size:78px;color:{ROSE}}}
.name b{{font-family:Farsan;font-weight:400;color:{GOLD}}}
.sang{{font-size:30px;color:{GOLD}}}
.date{{font-size:40px;color:{TEAL};border-top:2px solid {GOLD};border-bottom:2px solid {GOLD};padding:4px 34px}}
.place{{font-size:36px;margin-top:8px}}
.sub{{display:flex;align-items:center;justify-content:center;gap:16px;font-family:Farsan,serif;font-size:50px;color:{ROSE};line-height:1.25}}
.sub i{{width:10px;height:10px;background:{GOLD};transform:rotate(45deg)}}
p{{font-size:34px;line-height:1.42}}
p.small{{font-size:29px;color:{TEAL}}}
.list{{font-size:33px;line-height:1.4}}
.col.dense{{top:222px;height:1086px}}
.dense .row{{line-height:1.55}}
.col>div.row,.row{{display:flex;flex-direction:row;justify-content:space-between;align-items:flex-start;width:100%;font-size:28px;line-height:1.7;padding:0 20px}}
.row>.card{{width:390px;font-size:30px}}
.row>.card .sub{{font-size:44px}}
.card{{display:flex;flex-direction:column;align-items:center;font-size:31px;line-height:1.36}}
.tahuko{{font-family:Farsan,serif;font-size:35px;line-height:1.5;color:{TEAL}}}
.col>div>svg[width="520"]{{height:24px}}
'''

def html(i):
    body = "".join(f"<div>{b}</div>" for b in PAGES[i])
    dense = " dense" if "સ્નેહાધીન" in body else ""
    return f'<!doctype html><meta charset="utf-8"><style>{CSS}</style>{scene(i)}<div class="col{dense}">{body}</div>'

def shot(i):
    # darek page alag Chrome ma
    src, png = WORK / f"garden_{i}.html", OUT / f"sample_{i + 1}.png"
    src.write_text(html(i), encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={W},{H}", "--virtual-time-budget=15000", f"--user-data-dir={WORK / f'prof_g{i}'}",
                    f"--screenshot={png}", src.as_uri()], check=True, capture_output=True, timeout=180)
    return png

if __name__ == "__main__":
    WORK.mkdir(exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(8) as pool:
        files = list(pool.map(shot, range(len(PAGES))))
    sheet = Image.new("RGB", (4 * 540, 2 * 960), "white")
    for i, f in enumerate(files):
        sheet.paste(Image.open(f).convert("RGB").resize((540, 960), Image.LANCZOS), (i % 4 * 540, i // 4 * 960))
    sheet.save(OUT / "all_samples.png")
    print("done", len(files))
