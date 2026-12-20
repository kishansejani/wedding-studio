"""Kankotri pages: vigat niche PAGES ma badlo, pachhi `python build.py` chalavo (pachhi `python video.py`)."""
import math, random, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).parent
WORK, OUT = ROOT / "work", ROOT / "output"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
W, H = 1080, 1920
MAROON, DEEP, GOLD, LIGHTGOLD, CREAM, GREEN = "#7a0f1f", "#560815", "#b8862b", "#ecd089", "#fdf6e6", "#2f6b3a"

# ---------------------------------------------------------------- art (SVG)
def marigold(x, y, r, c="#f59a0b"):
    petals = "".join(
        f'<circle cx="{x + math.cos(a) * r * .68:.1f}" cy="{y + math.sin(a) * r * .68:.1f}" r="{r * .42:.1f}" fill="{c}"/>'
        for a in (i * math.tau / 10 for i in range(10)))
    return petals + f'<circle cx="{x}" cy="{y}" r="{r * .66:.1f}" fill="{c}"/><circle cx="{x}" cy="{y}" r="{r * .3:.1f}" fill="#c2410c"/>'

def mango_leaf(x, y, length, angle=0):
    w = length * .26
    return (f'<g transform="translate({x} {y}) rotate({angle})">'
            f'<path d="M0 0 C{w} {length*.22} {w} {length*.68} 0 {length} C{-w} {length*.68} {-w} {length*.22} 0 0Z" fill="{GREEN}"/>'
            f'<path d="M0 6 L0 {length*.9}" stroke="#9cc27a" stroke-width="2" fill="none"/></g>')

def toran():
    s = []
    for i in range(19):
        x = i * 60
        s.append(mango_leaf(x, 34, 82 if i % 2 else 68, 4 if i % 2 else -4))
    for i in range(37):
        s.append(marigold(i * 30, 30 + (6 if i % 2 else 0), 21, "#f59a0b" if i % 2 else "#facc15"))
    for x, n in ((34, 17), (1046, 17)):
        s.append(f'<path d="M{x} 40 L{x} {60 + n*44}" stroke="{LIGHTGOLD}" stroke-width="2"/>')
        for i in range(n):
            s.append(marigold(x, 84 + i * 44, 17, "#f59a0b" if i % 3 else "#fff7e0"))
        s.append(mango_leaf(x, 84 + n * 44 - 20, 60))
    return "".join(s)

def arch_path():
    """Nakshidar (cusped) mehrab."""
    left = [(66, 1960), (66, 640)]
    bez = ((66, 640), (80, 330), (360, 330), (540, 140))
    pts = []
    for i in range(8):
        t = i / 7
        pts.append(tuple((1-t)**3*bez[0][k] + 3*(1-t)**2*t*bez[1][k] + 3*(1-t)*t*t*bez[2][k] + t**3*bez[3][k] for k in (0, 1)))
    d = f"M{left[0][0]} {left[0][1]} L{left[1][0]} {left[1][1]} "
    for (x, y) in pts[1:]:
        d += f"A52 52 0 0 1 {x:.1f} {y:.1f} "
    for (x, y) in reversed(pts[:-1]):
        d += f"A52 52 0 0 1 {W - x:.1f} {y:.1f} "
    return d + f"L{W - 66} 1960 Z"

def banana_leaf(x, y, length, angle, color):
    w = length * .2
    ribs = "".join(f'<path d="M0 {-length*t:.0f} Q{s*w*.6:.0f} {-length*(t+.05):.0f} {s*w*.92*math.sin(math.pi*t):.0f} {-length*(t+.12):.0f}" stroke="#1f4d2a" stroke-width="1.6" fill="none" opacity=".5"/>'
                   for t in (.2, .32, .44, .56, .68, .8) for s in (-1, 1))
    return (f'<g transform="translate({x} {y}) rotate({angle})">'
            f'<path d="M0 0 C{w*1.5} {-length*.25} {w*1.1} {-length*.8} 0 {-length} C{-w*1.1} {-length*.8} {-w*1.5} {-length*.25} 0 0Z" fill="{color}"/>'
            f'{ribs}<path d="M0 30 L0 {-length*.95}" stroke="#cfe0a8" stroke-width="4" fill="none"/></g>')

def kalash(x, y, k=1.0):
    return (f'<g transform="translate({x} {y}) scale({k})">'
            + "".join(mango_leaf(0, -92, 66, a) for a in (-125, 125, -155, 155))
            + f'<ellipse cx="0" cy="-138" rx="30" ry="38" fill="#8a5a2b"/><path d="M-14 -172 L0 -194 L14 -172Z" fill="#a9713a"/>'
            f'<path d="M-44 -100 H44 L32 -78 C86 -58 92 30 30 62 H-30 C-92 30 -86 -58 -32 -78Z" fill="url(#brass)" stroke="#7c5312" stroke-width="3"/>'
            f'<rect x="-50" y="-112" width="100" height="14" rx="7" fill="url(#brass)" stroke="#7c5312" stroke-width="2"/>'
            f'<rect x="-42" y="62" width="84" height="16" rx="6" fill="url(#brass)" stroke="#7c5312" stroke-width="2"/>'
            f'<path d="M-66 -28 H66" stroke="{MAROON}" stroke-width="9"/>'
            f'<text x="0" y="30" font-size="58" text-anchor="middle" fill="{MAROON}" font-family="Nirmala UI">卐</text></g>')

def palace(y):
    s = [f'<g fill="{GOLD}" opacity=".30">']
    for x, w, h in ((250, 70, 90), (335, 90, 130), (445, 190, 175), (655, 90, 130), (760, 70, 90)):
        s.append(f'<rect x="{x}" y="{y-h}" width="{w}" height="{h}"/>')
        s.append(f'<path d="M{x} {y-h} C{x} {y-h-w*.5} {x+w*.4} {y-h-w*.45} {x+w/2} {y-h-w*.72} C{x+w*.6} {y-h-w*.45} {x+w} {y-h-w*.5} {x+w} {y-h}Z"/>')
        s.append(f'<rect x="{x+w/2-2}" y="{y-h-w*.72-26}" width="4" height="28"/>')
    s.append('</g>')
    for x in (282, 380, 492, 540, 588, 700, 795):
        s.append(f'<path d="M{x-13} {y} V{y-38} Q{x} {y-66} {x+13} {y-38} V{y}Z" fill="{CREAM}"/>')
    return "".join(s)

def mandala(cx, cy, r, op):
    s = [f'<g fill="none" stroke="{GOLD}" stroke-width="2" opacity="{op}">']
    for k, n in ((1, 32), (.74, 24), (.5, 16), (.28, 8)):
        for i in range(n):
            s.append(f'<path d="M0 0 C{r*k*.16} {-r*k*.5} {r*k*.14} {-r*k*.85} 0 {-r*k} C{-r*k*.14} {-r*k*.85} {-r*k*.16} {-r*k*.5} 0 0" transform="translate({cx} {cy}) rotate({i*360/n})"/>')
        s.append(f'<circle cx="{cx}" cy="{cy}" r="{r*k}"/>')
    return "".join(s) + "</g>"

def ganesh(size):
    red, edge = "#b3151f", "#e9c46a"
    ear = (f'<path d="M72 96 C40 52 2 66 8 108 C12 142 40 160 74 142 C60 130 62 110 72 96Z" fill="{red}" stroke="{edge}" stroke-width="3"/>'
           f'<path d="M58 98 C38 80 22 90 24 110 C26 128 40 138 58 134" fill="none" stroke="{edge}" stroke-width="3" stroke-linecap="round"/>')
    return f'''<svg width="{size}" height="{size}" viewBox="0 0 200 200">
      {ear}<g transform="translate(200 0) scale(-1 1)">{ear}</g>
      <path d="M100 6 L110 22 C126 26 134 40 136 54 C146 58 148 66 146 72 H54 C52 66 54 58 64 54 C66 40 74 26 90 22Z" fill="{GOLD}" stroke="{red}" stroke-width="3"/>
      <circle cx="100" cy="42" r="8" fill="{red}"/><path d="M62 60 H138" stroke="{red}" stroke-width="3"/>
      <path d="M62 72 C56 100 70 124 84 132 C86 160 100 184 126 184 C150 184 160 160 146 148 C138 142 126 148 130 158 C133 164 141 162 140 157 C146 164 140 171 129 170 C116 168 112 152 114 134 C130 124 144 100 138 72Z" fill="{red}" stroke="{edge}" stroke-width="3"/>
      <path d="M88 76 Q100 106 112 76" fill="none" stroke="{edge}" stroke-width="4" stroke-linecap="round"/>
      <path d="M100 74 V94" stroke="{edge}" stroke-width="4" stroke-linecap="round"/>
      <path d="M70 90 Q79 83 88 91 Q79 95 70 90Z M112 91 Q121 83 130 90 Q121 95 112 91Z" fill="#fff6dc"/>
      <path d="M84 128 Q68 138 60 126 Q74 126 80 116Z M118 128 Q128 134 136 130 Q128 122 122 118Z" fill="#fff6dc" stroke="{GOLD}" stroke-width="2"/>
      <path d="M106 140 Q118 144 126 138 M108 152 Q118 156 126 150" fill="none" stroke="{edge}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>'''

def background():
    a = arch_path()
    leaves = ""
    for side in (1, -1):
        g = (banana_leaf(96, 1880, 430, -16, "#2f6b3a") + banana_leaf(100, 1890, 340, 20, "#3f8047")
             + banana_leaf(80, 1900, 270, 48, "#569153"))
        leaves += g if side == 1 else f'<g transform="translate({W} 0) scale(-1 1)">{g}</g>'
    dots = "".join(marigold(x, 1872, 20, "#f59a0b" if i % 2 else "#be123c") for i, x in enumerate(range(290, 800, 42)))
    return f'''<svg class="bg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
    <defs>
      <radialGradient id="paper" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#f7e8c8"/></radialGradient>
      <radialGradient id="red" cx="50%" cy="20%" r="90%"><stop offset="0" stop-color="{MAROON}"/><stop offset="1" stop-color="{DEEP}"/></radialGradient>
      <linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#9a6a15"/><stop offset=".4" stop-color="#f7dc85"/><stop offset="1" stop-color="#a8741a"/></linearGradient>
    </defs>
    <rect width="{W}" height="{H}" fill="url(#paper)"/>
    {mandala(540, 1000, 430, .09)}
    <path d="M0 0 H{W} V{H} H0Z {a}" fill="url(#red)" fill-rule="evenodd"/>
    {mandala(110, 320, 90, .55)}{mandala(970, 320, 90, .55)}
    <path d="{a}" fill="none" stroke="{GOLD}" stroke-width="10"/>
    <path d="{a}" fill="none" stroke="{LIGHTGOLD}" stroke-width="3" transform="translate(540 1000) scale(.962 .978) translate(-540 -1000)"/>
    {palace(1850)}
    <rect x="0" y="1884" width="{W}" height="36" fill="{DEEP}"/><path d="M0 1884 H{W}" stroke="{GOLD}" stroke-width="5"/>
    {leaves}{kalash(178, 1786, .92)}{kalash(W - 178, 1786, .92)}{dots}{toran()}
    </svg>'''

# ---------------------------------------------------------------- lakhan
def head(t):
    return f'<div class="head"><span>❖</span> {t} <span>❖</span></div>'

def rule():
    return ('<svg class="rule" width="420" height="28" viewBox="0 0 420 28">'
            f'<path d="M10 14 H180 M240 14 H410" stroke="{GOLD}" stroke-width="3"/>'
            f'<path d="M210 2 L224 14 L210 26 L196 14Z" fill="{MAROON}"/>'
            f'<circle cx="186" cy="14" r="5" fill="{GOLD}"/><circle cx="234" cy="14" r="5" fill="{GOLD}"/></svg>')

def event(name, *lines):
    return f'<div class="ev"><div class="evn">{name}</div>' + "".join(f"<div>{l}</div>" for l in lines) + "</div>"

def names(title, people, cls="list"):
    return head(title) + f'<div class="{cls}">' + "".join(f"<div>{p}</div>" for p in people) + "</div>"

TOP = '<div class="mantra">|| શ્રી ગણેશાય નમઃ ||</div><div class="mata">|| શ્રી ઉમિયા માતાજી ||</div>'

# Darek page = blocks ni list (video ma ek pachhi ek dekhay chhe)
PAGES = [
  [ TOP,
    ganesh(330),
    '<div class="title">શુભ વિવાહ</div>' + rule(),
    '<div class="couple">ચિ. દર્શન</div><div class="sang">સંગ</div><div class="couple">ચિ. ક્રિષ્ના</div>',
    '<div class="date">તા. ૨૯-૧૧-૨૦૨૭, સોમવાર</div><div class="place">પટેલ સમાજ, કેશોદ</div>',
  ],
  [ TOP + head("સ્નેહભર્યું આમંત્રણ"),
    '<p>પરમ કૃપાળુ પરમાત્માની અસીમ કૃપા<br>તથા કુળદેવી શ્રી ઉમિયા માતાજીના આશીર્વાદથી<br>અમારા આંગણે રૂડો અવસર આવ્યો છે.</p>',
    '<div class="couple">ચિ. દર્શન</div><p class="rel">અ.સૌ. ભાવનાબેન તથા શ્રી રમેશભાઈ પટેલના સુપુત્ર<br>ગં.સ્વ. શાંતાબેન તથા સ્વ. મોહનભાઈ પટેલના પૌત્ર<br>(કેશોદ)</p>',
    rule() + '<div class="sang">સંગ</div>',
    '<div class="couple">ચિ. ક્રિષ્ના</div><p class="rel">અ.સૌ. હંસાબેન તથા શ્રી સુરેશભાઈ પટેલના સુપુત્રી<br>(જૂનાગઢ)</p>',
    '<p>ના શુભ લગ્ન નિર્ધાર્યા છે. આ મંગલ પ્રસંગે<br>સહપરિવાર પધારી નવદંપતીને<br>આશીર્વાદ આપવા ભાવભર્યું નિમંત્રણ.</p>',
  ],
  [ TOP + head("મંગલ પ્રસંગો") + '<div class="day">તા. ૨૮-૧૧-૨૦૨૭, રવિવાર</div>',
    event("ગણેશ સ્થાપના", "સવારે ૮:૦૦ કલાકે"),
    event("મંડપ મુહૂર્ત", "સવારે ૯:૩૦ કલાકે"),
    event("પીઠી (હલ્દી રસમ)", "સવારે ૧૧:૦૦ કલાકે"),
    event("ભોજન સમારંભ", "બપોરે ૧૨:૩૦ કલાકે"),
    event("દાંડિયા રાસ", "રાત્રે ૮:૩૦ કલાકે"),
    '<div class="place">સ્થળ : પટેલ સમાજ, કેશોદ</div>',
  ],
  [ TOP + head("શુભ લગ્ન") + '<div class="day">તા. ૨૯-૧૧-૨૦૨૭, સોમવાર</div>',
    event("જાન પ્રસ્થાન", "સવારે ૮:૦૦ કલાકે"),
    event("જાન આગમન", "સવારે ૧૦:૦૦ કલાકે"),
    event("હસ્ત મેળાપ", "બપોરે ૧૨:૧૫ કલાકે"),
    event("ભોજન સમારંભ", "બપોરે ૧:૦૦ કલાકે"),
    event("સત્કાર સમારંભ (રિસેપ્શન)", "સાંજે ૭:૦૦ કલાકે"),
    rule() + '<div class="place">લગ્ન સ્થળ : પટેલ સમાજ, કેશોદ</div>',
  ],
  [ TOP,
    names("નિમંત્રક", ["શ્રી રમેશભાઈ મોહનભાઈ પટેલ", "અ.સૌ. ભાવનાબેન રમેશભાઈ પટેલ"]),
    '<p>“માતૃકૃપા”, ઉમિયા નગર, કેશોદ<br>મો. ૯૮XXX XXXXX</p>' + rule(),
    names("દર્શનાભિલાષી", ["શ્રી ભરતભાઈ મોહનભાઈ પટેલ", "શ્રી કિશોરભાઈ મોહનભાઈ પટેલ", "શ્રી જયેશભાઈ રમેશભાઈ પટેલ",
                           "શ્રી નિલેશભાઈ ભરતભાઈ પટેલ", "શ્રી હાર્દિક કિશોરભાઈ પટેલ"]),
    '<p class="small">તથા સમસ્ત પટેલ પરિવારના જય ઉમિયા માતાજી</p>',
  ],
  [ TOP,
    names("મોસાળ પક્ષ", ["શ્રી પ્રવીણભાઈ કાનજીભાઈ પટેલ", "શ્રી દિનેશભાઈ કાનજીભાઈ પટેલ", "(માણાવદર)"]),
    rule(),
    names("ફઈ - ફુવા", ["અ.સૌ. રીટાબેન અશોકકુમાર", "અ.સૌ. મીનાબેન વિજયકુમાર"]),
    rule(),
    names("સ્નેહાધીન", ["નીરવ, મિલન, ધ્રુવ", "પૂજા, ખુશી, રિદ્ધિ"]),
  ],
  [ TOP,
    head("ટહુકો"),
    '<div class="tahuko">“ઢોલ ઢબૂકશે ને શરણાઈ ગાશે,<br>અમારા દર્શનકાકાનાં લગ્ન થાશે,<br>જલૂલ જલૂલ આવજો હોં ને!”</div><p>— આરવ, વિહાન, કાવ્યા</p>',
    rule(),
    ganesh(230),
    '<div class="title mid">અવશ્ય પધારશો</div><div class="place">પટેલ સમાજ, કેશોદ (જિ. જૂનાગઢ)</div><div class="date">૨૮ અને ૨૯ નવેમ્બર ૨૦૨૭</div>',
  ],
]

CSS = f'''
@import url("https://fonts.googleapis.com/css2?family=Rasa:wght@500;600;700&family=Farsan&display=block");
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{font-family:Rasa,Shruti,serif;color:#4a1410;text-align:center;font-weight:600}}
.bg{{position:absolute;left:0;top:0}}
.col{{position:absolute;left:118px;width:844px;top:262px;height:1288px;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center}}
.col>div{{width:100%;display:flex;flex-direction:column;align-items:center}}
.mantra{{font-size:44px;color:{MAROON};font-weight:700}}
.mata{{font-size:38px;color:#8a6116;margin-top:2px}}
.title{{font-family:Farsan,Rasa,serif;font-size:150px;line-height:1.15;color:{MAROON};text-shadow:0 4px 0 {LIGHTGOLD}}}
.title.mid{{font-size:104px}}
.couple{{font-family:Farsan,Rasa,serif;font-size:100px;line-height:1.15;color:{MAROON}}}
.sang{{font-size:40px;color:#8a6116}}
.date{{font-size:46px;color:{MAROON};margin-top:6px}}
.place{{font-size:42px;color:{GREEN};font-weight:700}}
.head{{font-family:Farsan,Rasa,serif;font-size:66px;color:{MAROON};margin:8px 0;line-height:1.25}}
.head span{{color:{GOLD};font-size:34px;vertical-align:middle;margin:0 14px}}
p{{font-size:40px;line-height:1.55}}
p.rel{{font-size:36px;line-height:1.5}}
p.small{{font-size:36px;color:#8a6116}}
.day{{font-size:44px;color:#fff6dc;background:{MAROON};border:3px solid {GOLD};border-radius:60px;padding:4px 48px;margin-top:6px}}
.ev{{font-size:38px;line-height:1.35}}
.evn{{font-family:Farsan,Rasa,serif;font-size:58px;color:{MAROON}}}
.list{{font-size:40px;line-height:1.6}}
.tahuko{{font-family:Farsan,Rasa,serif;font-size:56px;line-height:1.6;color:{MAROON};margin-bottom:10px}}
'''

def html(page, layer):
    """layer None = akho page, 'bg' = fakt background, number = fakt e block (transparent)."""
    hide = ""
    if layer == "bg":
        hide = ".col{visibility:hidden}"
    elif layer is not None:
        hide = f".bg{{display:none}}.col>div{{visibility:hidden}}.col>div:nth-child({layer + 1}){{visibility:visible}}"
    blocks = "".join(f"<div>{b}</div>" for b in PAGES[page])
    return f'<!doctype html><meta charset="utf-8"><style>{CSS}{hide}</style>{background()}<div class="col">{blocks}</div>'

def shot(job):
    page, layer, png = job
    src = WORK / (png.stem + ".html")
    src.write_text(html(page, layer), encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={W},{H}", "--default-background-color=00000000", "--virtual-time-budget=15000",
                    f"--user-data-dir={WORK / ('prof_' + png.stem)}", f"--screenshot={png}", src.as_uri()],
                   check=True, capture_output=True, timeout=180)

if __name__ == "__main__":
    WORK.mkdir(exist_ok=True)
    OUT.mkdir(exist_ok=True)
    jobs = [(i, None, OUT / f"kankotri_page_{i + 1}.png") for i in range(len(PAGES))]
    if "p" not in sys.argv:
        for i, blocks in enumerate(PAGES):
            jobs.append((i, "bg", WORK / f"p{i}_bg.png"))
            jobs += [(i, n, WORK / f"p{i}_b{n}.png") for n in range(len(blocks))]
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(shot, jobs))
    pages = [Image.open(j[2]).convert("RGB") for j in jobs[:len(PAGES)]]
    pages[0].save(OUT / "Kankotri.pdf", save_all=True, append_images=pages[1:], resolution=150)
    sheet = Image.new("RGB", (4 * 432, 2 * 768), "white")
    for i, im in enumerate(pages):
        sheet.paste(im.resize((432, 768), Image.LANCZOS), (i % 4 * 432, i // 4 * 768))
    sheet.save(WORK / "sheet.png")
    print("done", len(jobs))
