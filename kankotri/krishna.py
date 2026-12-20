"""Shrinathji - Morpankh theme.
`python krishna.py` = pages + PDF, `python krishna.py video` = video. Vigat royal.py na PAGES mathi.
Potanu Shrinathji nu chitra (transparent PNG) mukvu hoy to: assets/shrinathji.png
"""
import math, random, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
from build import CHROME, W, H, ganesh
import royal
from garden import leaf, flower, lotus, pad, peacock, tree

ROOT = Path(__file__).parent
WORK, OUT = ROOT / "work", ROOT / "output" / "krishna"
GOLD, CREAM = "#c8992e", "#fff6e0"
N = 8

# (panel rang, lakhan, motu lakhan, naam, panel no aakar)
LOOK = [
    (None, "#fff3d4", "#ffd978", "#ffffff", None),
    ("#fff7e6", "#33241c", "#0e5a63", "#9b1d45", "arch"),
    ("#fffdf6", "#2e2a22", "#1d4e89", "#a02b52", "oval"),
    ("#fff8e8", "#33241c", "#175c43", "#a3281f", "scallop"),
    ("#fffaf0", "#3a2316", "#8a1f16", "#0e5a63", "frame"),
    ("#fdf8ec", "#1c2440", "#14307a", "#8a1f4f", "rect"),
    ("#fff6ee", "#3a1c24", "#7c1740", "#14606e", "arch"),
    ("#0d1d4a", "#fff3d4", "#ffd978", "#ffffff", "oval"),
]

# ---------------------------------------------------------------- morpankh, gaay, shrinathji
def feather(x, y, length, angle=0):
    r = random.Random(int(x * 7 + y * 3 + angle))
    k = length / 300
    barbs = []
    for i in range(46):
        t = i / 46
        by = -30 - t * 215
        reach = 34 + 46 * math.sin(math.pi * min(1, t * .8 + .1))
        for s in (-1, 1):
            barbs.append(f'<path d="M0 {by:.0f} Q{s*reach*.55:.0f} {by-18:.0f} {s*reach*r.uniform(.85,1.15):.0f} {by-r.uniform(40,62):.0f}" stroke="{r.choice(("#1f8a5b", "#2fa36b", "#7a8f2a", "#b59a34", "#14706e"))}" stroke-width="2.4" fill="none" opacity=".92"/>')
    eye = "".join(f'<ellipse cx="0" cy="{cy}" rx="{rx}" ry="{ry}" fill="{c}"/>' for cy, rx, ry, c in
                  ((-252, 52, 66, "#c9a23a"), (-250, 43, 55, "#2f9a72"), (-247, 34, 44, "#b8862b"), (-243, 27, 34, "#11a3b5"), (-236, 18, 24, "#173a9c"), (-231, 10, 13, "#0a1040")))
    top = "".join(f'<path d="M0 -270 Q{v*.5} -320 {v} {-350+abs(v)*.5}" stroke="#2fa36b" stroke-width="2.4" fill="none"/>' for v in range(-56, 57, 9))
    return (f'<g transform="translate({x} {y}) rotate({angle}) scale({k})">{"".join(barbs)}{top}{eye}'
            '<path d="M0 90 Q-4 -60 0 -225" stroke="#e8d9a0" stroke-width="5" fill="none"/></g>')

def cow(x, y, k, flip=1):
    horns = '<path d="M84 -92 q-4 -34 14 -40 M106 -92 q10 -30 30 -30" stroke="#c8992e" stroke-width="9" fill="none" stroke-linecap="round"/>'
    legs = "".join(f'<path d="M{a} 10 L{a-3} 92 h22 L{a+20} 10Z" fill="{c}" stroke="#b9a68c" stroke-width="2"/><rect x="{a-4}" y="84" width="24" height="12" fill="#c8992e"/>'
                   for a, c in ((-70, "#e9ddc8"), (38, "#e9ddc8"), (-96, "#fffaf0"), (14, "#fffaf0")))
    dots = "".join(f'<circle cx="{a}" cy="{b}" r="{c}" fill="#d9641f" opacity=".85"/>' for a, b, c in ((-66, -24, 11), (-30, 2, 8), (2, -30, 13), (34, 4, 7), (-92, 0, 7)))
    return (f'<g transform="translate({x} {y}) scale({k*flip} {k})">{legs}{horns}'
            '<path d="M-106 -30 q-34 18 -24 78" stroke="#b9a68c" stroke-width="5" fill="none"/><ellipse cx="-24" cy="-8" rx="92" ry="46" fill="#fffaf0" stroke="#b9a68c" stroke-width="2"/>'
            '<path d="M30 -38 C52 -88 80 -102 108 -96 C130 -88 146 -62 140 -48 C132 -36 112 -44 96 -40 C90 -16 66 6 40 6Z" fill="#fffaf0" stroke="#b9a68c" stroke-width="2"/>'
            '<path d="M80 -86 q-26 -2 -30 14 q18 10 34 -2Z" fill="#f0d9c4"/><ellipse cx="108" cy="-74" rx="8" ry="5" fill="#2a1d18"/><ellipse cx="136" cy="-52" rx="9" ry="8" fill="#e8a9a0"/>'
            f'{dots}<path d="M58 -46 Q74 -4 100 -40" stroke="#a3281f" stroke-width="8" fill="none"/><circle cx="78" cy="-12" r="11" fill="#c8992e"/></g>')

def shrinathji(cx, base, k):
    """base = kamal (charan) ni unchai. Akruti ~ 620 x 960."""
    own = ROOT / "assets" / "shrinathji.png"
    if own.exists():
        return f'<image href="{own.as_uri()}" x="{cx-330*k}" y="{base-940*k}" width="{660*k}" height="{960*k}" preserveAspectRatio="xMidYMax meet"/>'
    skin, sh = "#1d2150", "#343a7a"
    halo = "".join(f'<path transform="translate(0 -700) rotate({a})" d="M0 -150 C24 -170 24 -205 0 -232 C-24 -205 -24 -170 0 -150Z" fill="{"#f3c24a" if a % 30 == 0 else "#e2702c"}"/>' for a in range(0, 360, 15))
    crown_feathers = "".join(feather(dx, -792, ln, a) for dx, ln, a in ((-52, 120, -38), (52, 120, 38), (-30, 150, -17), (30, 150, 17), (0, 180, 0)))
    pleats = "".join(f'<path d="M{v*.34:.0f} -420 L{v:.0f} -92" stroke="#f6d273" stroke-width="7"/>' for v in range(-200, 201, 40))
    hem = "".join(flower(v, -92 + 22 * math.cos(v / 215 * math.pi / 2), 15, "#f7f0dc", "#d9641f") for v in range(-204, 205, 34))
    butis = "".join(f'<circle cx="{v*(.42+row*.2):.0f}" cy="{-350+row*92}" r="7" fill="#fff1c2"/>' for row in range(3) for v in range(-180, 181, 72))
    def garland(w, top, bottom, cols, rad, n=44):
        out = []
        for i in range(n + 1):
            t = i / n
            x = -w * math.cos(math.pi * t)
            y = top + (bottom - top) * math.sin(math.pi * t) ** .75
            out.append(flower(x, y, rad, cols[i % len(cols)], "#f7d36b"))
        return "".join(out)
    def pearls(w, top, bottom):
        return "".join(f'<circle cx="{-w*math.cos(math.pi*i/36):.0f}" cy="{top+(bottom-top)*math.sin(math.pi*i/36):.0f}" r="6" fill="#fffaf0" stroke="#c8992e" stroke-width="1.5"/>' for i in range(37))
    def eye(x, s):
        return (f'<g transform="translate({x} -686) scale({s} 1)"><path d="M-30 4 C-16 -20 18 -20 36 -10 C22 12 -8 18 -30 4Z" fill="#fffdf6" stroke="#c43a2b" stroke-width="2.5"/>'
                '<circle cx="3" cy="-3" r="12" fill="#12060c"/><circle cx="7" cy="-7" r="3.5" fill="#fff"/><path d="M-32 -16 C-10 -36 22 -36 44 -20" stroke="#0a0c24" stroke-width="5" fill="none" stroke-linecap="round"/></g>')
    return f'''<g transform="translate({cx} {base}) scale({k})">
      <circle cx="0" cy="-700" r="236" fill="#8c1f2e" stroke="{GOLD}" stroke-width="6"/>{halo}<circle cx="0" cy="-700" r="150" fill="#1f6b52" stroke="#f3c24a" stroke-width="6"/>
      <path d="M62 -560 C150 -560 176 -640 186 -736" stroke="{skin}" stroke-width="44" fill="none" stroke-linecap="round"/>
      <path d="M170 -738 C158 -772 164 -800 172 -806 L180 -776 L186 -820 L197 -776 L206 -816 L209 -772 L222 -798 C222 -766 214 -742 204 -732Z" fill="{skin}" stroke="{sh}" stroke-width="3"/>
      <path d="M160 -690 l48 8 M164 -708 l46 8" stroke="{GOLD}" stroke-width="10"/>
      <path d="M-62 -560 C-138 -540 -156 -470 -96 -432" stroke="{skin}" stroke-width="44" fill="none" stroke-linecap="round"/>
      <circle cx="-90" cy="-430" r="30" fill="{skin}" stroke="{sh}" stroke-width="3"/><path d="M-148 -500 l42 20" stroke="{GOLD}" stroke-width="13"/>
      <path d="M-58 -90 h40 v64 h-40Z M18 -90 h40 v64 h-40Z" fill="{skin}"/><path d="M-60 -48 h44 M16 -48 h44" stroke="{GOLD}" stroke-width="11"/>
      <path d="M-70 -430 C-110 -300 -170 -180 -222 -88 Q0 -36 222 -88 C170 -180 110 -300 70 -430Z" fill="#b51f36" stroke="{GOLD}" stroke-width="8"/>{pleats}{butis}{hem}
      <path d="M-78 -580 C-96 -520 -80 -460 -70 -420 H70 C80 -460 96 -520 78 -580 Q0 -610 -78 -580Z" fill="#e8a21c" stroke="{GOLD}" stroke-width="6"/>
      <path d="M-76 -430 H76" stroke="#1f6b52" stroke-width="30"/><path d="M-20 -416 L-44 -250 L-8 -262 L0 -416 L14 -250 L48 -262 L20 -416Z" fill="#1f6b52" stroke="{GOLD}" stroke-width="4"/>
      {pearls(52, -586, -506)}{pearls(74, -588, -462)}
      {garland(96, -590, -262, ["#f4f0e2", "#ef8fa6", "#f4f0e2"], 15)}
      {garland(128, -580, -130, ["#e2702c", "#f3c24a"], 17, 56)}
      <path d="M-22 -620 h44 v34 h-44Z" fill="{skin}"/>
      <path d="M-84 -712 C-92 -648 -52 -596 0 -596 C52 -596 92 -648 84 -712 C78 -772 -78 -772 -84 -712Z" fill="{skin}" stroke="{sh}" stroke-width="4"/>
      {eye(-40, -1)}{eye(40, 1)}
      <path d="M-16 -738 C-14 -700 -8 -690 0 -690 C8 -690 14 -700 16 -738" stroke="#fff6e0" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M0 -732 V-700" stroke="#e2402c" stroke-width="7" stroke-linecap="round"/>
      <path d="M-3 -690 Q-12 -658 4 -656" stroke="{sh}" stroke-width="5" fill="none"/><path d="M-26 -636 Q0 -620 26 -636 Q0 -642 -26 -636Z" fill="#d8434a"/>
      <path d="M0 -618 l10 10 l-10 11 l-10 -11Z" fill="#fff" stroke="{GOLD}" stroke-width="2"/>
      {crown_feathers}
      <path d="M-92 -740 C-86 -790 -60 -806 -46 -804 L-24 -838 L0 -806 L24 -838 L46 -804 C60 -806 86 -790 92 -740 Q0 -770 -92 -740Z" fill="#f0bc3c" stroke="#8a5a14" stroke-width="4"/>
      <path d="M-92 -744 Q0 -776 92 -744" stroke="#b51f36" stroke-width="12" fill="none"/>
      {"".join(f'<circle cx="{v}" cy="{-750 - 20*math.cos(v/92*math.pi/2):.0f}" r="7" fill="#fffaf0"/>' for v in range(-78, 79, 26))}
      <circle cx="0" cy="-792" r="13" fill="#1f8a5b" stroke="#fff6e0" stroke-width="3"/>
      {"".join(f'<circle cx="{s*96}" cy="-672" r="20" fill="#f0bc3c" stroke="#8a5a14" stroke-width="3"/><circle cx="{s*96}" cy="-672" r="8" fill="#b51f36"/><path d="M{s*98} -724 C{s*128} -680 {s*122} -620 {s*112} -586" stroke="#fffaf0" stroke-width="7" stroke-dasharray="1 13" stroke-linecap="round" fill="none"/>' for s in (-1, 1))}
      {"".join(lotus(x, 20, s) for x, s in ((-92, .8), (92, .8)))}{lotus(0, 34, 1.05)}
    </g>'''

# ---------------------------------------------------------------- darek page nu alag background
def dots(r, n, color, y0=0, y1=H, size=(1, 3.2)):
    return "".join(f'<circle cx="{r.uniform(0, W):.0f}" cy="{r.uniform(y0, y1):.0f}" r="{r.uniform(*size):.1f}" fill="{color}" opacity="{r.uniform(.25, .8):.2f}"/>' for _ in range(n))

def border(c1, c2):
    beads = "".join(f'<circle cx="{x}" cy="{y}" r="8" fill="{c2}"/>' for x in range(30, 1060, 34) for y in (30, H - 30))
    beads += "".join(f'<circle cx="{x}" cy="{y}" r="8" fill="{c2}"/>' for y in range(64, H - 40, 34) for x in (30, W - 30))
    return f'<rect x="12" y="12" width="{W-24}" height="{H-24}" fill="none" stroke="{c1}" stroke-width="6"/><rect x="48" y="48" width="{W-96}" height="{H-96}" fill="none" stroke="{c1}" stroke-width="3"/>{beads}'

def panel(kind, fill):
    if kind == "arch":
        d = "M110 1500 V560 C110 420 230 440 270 360 C330 250 450 290 540 170 C630 290 750 250 810 360 C850 440 970 420 970 560 V1500 Q540 1550 110 1500Z"
    elif kind == "oval":
        d = "M540 180 C850 180 990 470 990 850 C990 1250 850 1540 540 1540 C230 1540 90 1250 90 850 C90 470 230 180 540 180Z"
    elif kind == "scallop":
        pts = [(x, 230) for x in range(100, 981, 110)] + [(980, y) for y in range(340, 1471, 113)] + [(x, 1470) for x in range(870, 99, -110)] + [(100, y) for y in range(1357, 229, -113)]
        d = "M100 230 " + "".join(f"A58 58 0 0 1 {x} {y} " for x, y in pts[1:]) + "Z"
    elif kind == "frame":
        d = "M180 200 H900 L990 290 V1420 L900 1510 H180 L90 1420 V290Z"
    else:
        d = "M140 210 H940 Q980 210 980 250 V1470 Q980 1510 940 1510 H140 Q100 1510 100 1470 V250 Q100 210 140 210Z"
    return (f'<path d="{d}" fill="{fill}" opacity=".965"/><path d="{d}" fill="none" stroke="{GOLD}" stroke-width="9"/>'
            f'<path d="{d}" fill="none" stroke="{GOLD}" stroke-width="2.5" transform="translate(540 850) scale(.962 .975) translate(-540 -850)"/>')

def grad(name, a, b, c):
    return f'<linearGradient id="{name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset=".5" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></linearGradient>'

def art(i):
    r = random.Random(40 + i)
    fill, kind = LOOK[i][0], LOOK[i][4]
    if i == 0:      # Shrinathji darshan
        sky = ("#0b1450", "#182a7a", "#0a1038")
        cur = "".join(f'<path d="M{x} 56 q45 {r.uniform(60,90):.0f} 90 0Z" fill="{("#b51f36", "#e8a21c")[n % 2]}" stroke="{GOLD}" stroke-width="3"/>' for n, x in enumerate(range(48, 990, 90)))
        a = (dots(r, 260, "#ffe9a8", 60, 1900) + cur
             + '<path d="M150 1090 V430 C150 200 360 80 540 80 C720 80 930 200 930 430 V1090" fill="#0f5a4a" stroke="#f0bc3c" stroke-width="10"/>'
             + "".join(lotus(x, y, .42) for x, y in ((205, 420), (875, 420), (205, 640), (875, 640), (250, 250), (830, 250)))
             + shrinathji(540, 1075, .93) + cow(168, 1022, .9) + cow(W - 168, 1022, .9, -1)
             + "".join(feather(x, 1885, ln, an) for x, ln, an in ((70, 430, 12), (130, 330, 34), (W - 70, 430, -12), (W - 130, 330, -34)))
             + "".join(pad(x, y, s) + lotus(x, y - 8, s / 110) for x, y, s in ((300, 1850, 60), (420, 1872, 44), (660, 1872, 44), (780, 1850, 60), (540, 1866, 56))))
        front = border(GOLD, "#f0bc3c")
    elif i == 1:    # morpankh no pankho
        sky = ("#06363d", "#0b5d63", "#05272c")
        fan = "".join(feather(540, 1960, 470 + (abs(a) % 20) * 3, a) for a in range(-84, 85, 12))
        a = dots(r, 150, "#ffe9a8") + fan + "".join(feather(x, 90, 250, an) for x, an in ((100, 148), (W - 100, -148), (200, 172), (W - 200, -172)))
        front = panel(kind, fill) + border(GOLD, "#1f8a5b")
    elif i == 2:    # kadamba nu vruksh
        sky = ("#bfe3f2", "#e6f4ea", "#7fbf9a")
        a = (tree(r, 150, 210, 230, 190, "#f7c948") + tree(r, 930, 210, 230, 190, "#f7c948") + tree(r, 540, 70, 330, 140, "#f7c948")
             + tree(r, 90, 1560, 190, 150, "#f2a3b3") + tree(r, 990, 1560, 190, 150, "#f2a3b3")
             + "".join(f'<path d="M36 {y} q70 -20 140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>' for y in range(1720, 1880, 30)))
        front = panel(kind, fill) + "".join(pad(x, y, 70) + lotus(x, y - 12, .7) for x, y in ((110, 1820), (290, 1856), (540, 1830), (790, 1856), (970, 1820))) \
            + peacock(170, 1660, 1.15) + peacock(W - 170, 1660, 1.15, -1) + border(GOLD, "#1d4e89")
    elif i == 3:    # kamal talai
        sky = ("#0c3f2c", "#146043", "#072a1d")
        a = "".join(pad(x + (row % 2) * 90 + r.uniform(-20, 20), row * 150 + 60, r.uniform(62, 90), r.choice(("#2f7a4d", "#3b8a58", "#246640"))) + lotus(x + (row % 2) * 90, row * 150 + 50, r.uniform(.42, .72), r.uniform(-20, 20))
                    for row in range(13) for x in range(40, 1100, 190))
        front = panel(kind, fill) + "".join(lotus(x, 1800, s) for x, s in ((180, 1.3), (540, 1.6), (900, 1.3))) + border(GOLD, "#ef8fa6")
    elif i == 4:    # gaumata ane toran
        sky = ("#f6b73c", "#f9d77e", "#d9801f")
        rays = "".join(f'<path d="M540 960 L{540+1500*math.cos(a-.06):.0f} {960+1500*math.sin(a-.06):.0f} L{540+1500*math.cos(a+.06):.0f} {960+1500*math.sin(a+.06):.0f}Z" fill="#fff3c4" opacity=".3"/>' for a in (n * math.tau / 24 for n in range(24)))
        toran = "".join(leaf(x, 70, r.uniform(70, 100), 180 + r.uniform(-8, 8), "#2f7a4d") for x in range(40, 1080, 42)) + "".join(flower(x, 66 + 10 * (x // 34 % 2), 22, "#e2402c" if x // 34 % 3 == 0 else "#f08c1e") for x in range(40, 1070, 34))
        a = rays + toran + "".join(f'<path d="M{x} 60 V{ln}" stroke="#8a5a14" stroke-width="3"/>' + "".join(flower(x, y, 17, "#f08c1e" if y % 80 else "#fff3d4") for y in range(130, ln, 40)) for x, ln in ((66, 900), (W - 66, 900)))
        front = panel(kind, fill) + f'<rect x="36" y="1800" width="1008" height="90" fill="#2f7a4d"/>' + cow(200, 1716, 1.35) + cow(W - 200, 1716, 1.35, -1) + feather(540, 1870, 260, 0) + feather(500, 1880, 200, -34) + feather(580, 1880, 200, 34) + border("#8a1f16", "#b51f36")
    elif i == 5:    # morpankh ni bhat
        sky = ("#0f2266", "#1c3c96", "#0b174a")
        a = "".join(f'<g opacity=".85">{feather(x + (row % 2) * 100, row * 230 + 190, 150, 14 if row % 2 else -14)}</g>' for row in range(10) for x in range(20, 1100, 200))
        front = panel(kind, fill) + "".join(feather(x, 1895, 360, an) for x, an in ((130, 24), (W - 130, -24), (300, 58), (W - 300, -58))) + border(GOLD, "#11a3b5")
    elif i == 6:    # mor ni jodi ane gulabi mahel
        sky = ("#f7b7bd", "#f3d0c0", "#9d2f58")
        a = dots(r, 130, "#fff6e0", 60, 700, (2, 6))
        a += "".join(f'<path d="M{x} 1900 V{h} q{w/2} {-w*.75} {w} 0 V1900Z" fill="#b8486c" opacity=".55"/><circle cx="{x+w/2}" cy="{h-w*.42}" r="9" fill="{GOLD}"/>' for x, h, w in ((50, 1420, 150), (190, 1540, 110), (780, 1540, 110), (880, 1420, 150), (460, 1620, 160)))
        front = panel(kind, fill) + '<path d="M36 1790 H1044 V1884 H36Z" fill="#7c1740"/>' + peacock(250, 1720, 1.5) + peacock(W - 250, 1720, 1.5, -1) \
            + "".join(lotus(x, 1860, .62) for x in (90, 430, 540, 650, 990)) + "".join(feather(x, 330, 210, an) for x, an in ((110, -30), (W - 110, 30))) + border("#7c1740", "#c8992e")
    else:           # nachto mor, raat
        sky = ("#050b2c", "#0d1d4a", "#030718")
        plume = "".join(feather(540, 1900, ln, a) for ln, step in ((720, 9), (520, 12)) for a in range(-99, 100, step))
        a = dots(r, 320, "#ffe9a8") + plume
        front = panel(kind, fill) + peacock(516, 1760, 1.5) + "".join(flower(x, 1872, 18, "#f08c1e") for x in range(60, 1050, 38)) + border(GOLD, "#f0bc3c")
    return f'''<svg class="bg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{grad("sky", *sky)}
      <linearGradient id="pk" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6f2"/><stop offset="1" stop-color="#ee89a0"/></linearGradient>
      <linearGradient id="pk2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fde6e2"/><stop offset="1" stop-color="#d9607f"/></linearGradient></defs>
      <rect width="{W}" height="{H}" fill="url(#sky)"/>{a}{front}</svg>'''

# ---------------------------------------------------------------- lakhan (nava font)
FAMILIES = ["Noto Serif Gujarati", "Mogra"]

def om(i):
    g = ganesh(104).replace("#b3151f", LOOK[i][3] if i not in (0, 7) else "#e8a21c").replace("#e9c46a", "#fff0c2")
    return f'{g}<div class="mantra">॥ શ્રી ગણેશાય નમઃ ॥</div><div class="mata">॥ શ્રી ઉમિયા માતાજી ॥</div>'

def pages():
    R = [blocks for _, blocks in royal.PAGES]
    t = lambda b, size: b.replace("font-size:156px", f"font-size:{size}px").replace("font-size:112px", f"font-size:{size}px")
    cover = ['<div class="mantra">॥ શ્રી ગણેશાય નમઃ ॥ &nbsp; ॥ શ્રી ઉમિયા માતાજી ॥</div>', '<div class="title" style="font-size:118px">શુભ વિવાહ</div>',
             '<div class="name">વૈભવ <b>સંગ</b> આયુષી</div>', '<div class="date">૧૮ - ૧૯ ફેબ્રુઆરી ૨૦૨૭</div><div class="place">પટેલ સમાજ, કેશોદ</div>']
    rest = [
        [R[0][4], royal.rule(), R[6][1]],
        [t(R[2][1], 82), *R[2][2:]],
        [t(R[1][1], 68), *R[1][2:]],
        [t(R[3][1], 96), *R[3][2:]],
        R[4][1:],
        R[5][1:],
        [R[6][2], royal.rule(), R[6][3], t(R[6][4], 80)],
    ]
    return [cover] + [[om(i + 1)] + p for i, p in enumerate(rest)]

PAGES = pages()

def css(i):
    fill, ink, head, name, kind = LOOK[i]
    box = {0: (90, 900, 1100, 610), 2: (150, 780, 290, 1150), 7: (150, 780, 290, 1150), 1: (150, 780, 340, 1110), 6: (150, 780, 340, 1110)}.get(i, (150, 780, 262, 1190))
    return f'''@import url("https://fonts.googleapis.com/css2?family=Noto+Serif+Gujarati:wght@500;600;700;900&family=Mogra&display=block");
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{font-family:"Noto Serif Gujarati",Shruti,serif;color:{ink};text-align:center;font-weight:600}}
.bg{{position:absolute;left:0;top:0}}
.col{{position:absolute;left:{box[0]}px;width:{box[1]}px;top:{box[2]}px;height:{box[3]}px;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center}}
.col>div{{width:100%;display:flex;flex-direction:column;align-items:center}}
.col>div>svg{{flex:none}}
.mantra{{font-size:27px;font-weight:700;color:{head}}}
.mata{{font-size:25px;color:{name if i != 7 else head}}}
.title{{font-family:Mogra,serif;font-weight:400;color:{head};line-height:1.4;padding:.25em 30px 0;margin:-.2em 0 -.1em;white-space:nowrap}}
.name{{font-weight:900;font-size:66px;line-height:1.4;color:{name}}}
.name b{{font-size:.55em;color:{GOLD};margin:0 8px}}
.sang{{font-size:27px;color:{GOLD};font-weight:700}}
.date{{font-size:36px;font-weight:700;color:{head};border-top:2px solid {GOLD};border-bottom:2px solid {GOLD};padding:4px 30px}}
.place{{font-size:32px;margin-top:6px}}
.sub{{display:flex;align-items:center;justify-content:center;gap:16px;font-weight:900;font-size:39px;color:{name if i not in (0, 7) else head};line-height:1.5}}
.sub i{{width:10px;height:10px;background:{GOLD};transform:rotate(45deg)}}
p{{font-size:28px;line-height:1.6}}
p.small{{font-size:24px;color:{head}}}
.list{{font-size:28px;line-height:1.62}}
.col>div.row,.row{{display:flex;flex-direction:row;justify-content:space-between;align-items:flex-start;width:100%;font-size:22px;line-height:1.95;padding:0}}
.row>.card{{width:370px;font-size:25px}}
.row>.card .sub{{font-size:34px}}
.card{{display:flex;flex-direction:column;align-items:center;font-size:26px;line-height:1.55}}
.tahuko{{font-size:25px;line-height:1.75;color:{head};font-weight:700}}
.col>div>svg[width="520"]{{height:22px}}
'''

# font load thaya vagar no screenshot pakadva: khune lilo chorso rahi jay
GUARD = '<div id="g" style="position:fixed;left:0;top:0;width:6px;height:6px;background:#0f0;z-index:9"></div><script>' \
        'Promise.all(["500 30px \'Noto Serif Gujarati\'","600 30px \'Noto Serif Gujarati\'","700 30px \'Noto Serif Gujarati\'","900 30px \'Noto Serif Gujarati\'","30px Mogra"]' \
        '.map(f=>document.fonts.load(f,"ગુજરાતી"))).then(a=>{if(a.every(x=>x.length))document.getElementById("g").remove()})</script>'

def html(i, layer=None):
    hide = ""
    if layer == "bg":
        hide = ".col{visibility:hidden}"
    elif layer is not None:
        hide = f".bg{{display:none}}.col>div{{visibility:hidden}}.col>div:nth-child({layer + 1}){{visibility:visible}}"
    body = "".join(f"<div>{b}</div>" for b in PAGES[i])
    return f'<!doctype html><meta charset="utf-8"><style>{css(i)}{hide}</style>{art(i)}<div class="col">{body}</div>{GUARD}'

def render(i, layer, png):
    src = WORK / f"{png.parent.name}_{png.stem}.html"
    src.write_text(html(i, layer), encoding="utf-8")
    for attempt in range(5):
        png.unlink(missing_ok=True)
        try:
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--allow-file-access-from-files",
                            f"--window-size={W},{H}", "--default-background-color=00000000", "--virtual-time-budget=15000",
                            f"--user-data-dir={WORK / f'prof_{src.stem}_{attempt}'}", f"--screenshot={png}", src.as_uri()],
                           check=True, capture_output=True, timeout=60)
        except subprocess.TimeoutExpired:
            continue
        if png.exists():
            px = Image.open(png).convert("RGBA").getpixel((2, 2))
            if not (px[1] > 240 and px[0] < 20 and px[2] < 20 and px[3] > 240):
                return
    raise RuntimeError(f"render fail: {png.name}")

def main():
    WORK.mkdir(exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    files = [OUT / f"sample_{i + 1}.png" for i in range(N)]
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(render, range(N), [None] * N, files))
    imgs = [Image.open(f).convert("RGB") for f in files]
    imgs[0].save(OUT / "Kankotri_Shrinathji.pdf", save_all=True, append_images=imgs[1:], resolution=150, quality=95)
    sheet = Image.new("RGB", (4 * 540, 2 * 960), "white")
    for i, im in enumerate(imgs):
        sheet.paste(im.resize((540, 960), Image.LANCZOS), (i % 4 * 540, i // 4 * 960))
    sheet.save(OUT / "all_samples.png")
    print("done")

if __name__ == "__main__":
    if "video" in sys.argv:
        import krishna_video
        krishna_video.main()
    else:
        main()
