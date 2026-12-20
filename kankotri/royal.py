"""Rajwadi theme. `python royal.py` = sample pages. Vigat niche PAGES ma badlo."""
import math, random, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
from build import CHROME, W, H, ganesh

ROOT = Path(__file__).parent
WORK, OUT = ROOT / "work", ROOT / "output" / "royal"
GOLD, LIGHT, DARK = "#d9a84e", "#ffe9ad", "#8a5a14"

# (aakash upar, vachche, kshitij, mahel no rang, paani)
THEMES = {
    "sapphire": ("#050a24", "#14245c", "#5a4a8c", "#0b1234", "#0a1440"),
    "emerald":  ("#021a18", "#06433c", "#3f8a6c", "#042b27", "#053a34"),
    "wine":     ("#1c0313", "#520a30", "#b8495a", "#2d0520", "#3c0826"),
    "amber":    ("#2a0f02", "#6e2f07", "#d98a2b", "#3b1703", "#4c2005"),
    "plum":     ("#12062a", "#361260", "#9a4f8e", "#1e0a3c", "#27104a"),
    "teal":     ("#03151f", "#08394f", "#3b7f8f", "#052433", "#07303f"),
}

def dome(cx, base, w, fill, line=GOLD):
    h = w * .72
    return (f'<path d="M{cx-w/2} {base} C{cx-w*.66} {base-h*.55} {cx-w*.12} {base-h*.62} {cx} {base-h} C{cx+w*.12} {base-h*.62} {cx+w*.66} {base-h*.55} {cx+w/2} {base}Z" fill="{fill}" stroke="{line}" stroke-width="2"/>'
            f'<path d="M{cx} {base-h} v{-w*.22}" stroke="{line}" stroke-width="3"/><circle cx="{cx}" cy="{base-h-w*.24}" r="{max(3, w*.04)}" fill="{LIGHT}"/>')

def window(x, y, w, h):
    return f'<path d="M{x-w/2} {y} v{-h*.6} Q{x-w/2} {y-h*.85} {x} {y-h} Q{x+w/2} {y-h*.85} {x+w/2} {y-h*.6} V{y}Z" fill="url(#lit)"/>'

def tower(cx, base, w, h, fill):
    s = [f'<rect x="{cx-w/2}" y="{base-h}" width="{w}" height="{h}" fill="{fill}" stroke="{GOLD}" stroke-width="1.5"/>',
         f'<rect x="{cx-w*.62}" y="{base-h-10}" width="{w*1.24}" height="12" fill="{GOLD}"/>']
    cols = max(1, int(w // 34))
    for r in range(int((h - 20) // 56)):
        for c in range(cols):
            s.append(window(cx - w / 2 + (c + .5) * w / cols, base - 16 - r * 56, 15, 34))
    s.append(dome(cx, base - h - 10, w * .96, fill))
    return "".join(s)

def palace(base, fill):
    s = []
    for x, w, h in ((70, 80, 120), (170, 100, 176), (282, 90, 128), (798, 90, 128), (910, 100, 176), (1010, 80, 120)):
        s.append(tower(x, base, w, h, fill))
    s.append(tower(402, base, 120, 170, fill) + tower(678, base, 120, 170, fill))
    s.append(tower(540, base, 210, 196, fill))
    s.append(f'<rect x="0" y="{base-52}" width="{W}" height="52" fill="{fill}"/><path d="M0 {base-52} H{W} M0 {base} H{W}" stroke="{GOLD}" stroke-width="3"/>')
    s += [window(x, base - 8, 18, 34) for x in range(26, W, 46)]
    return "".join(s)

def lotus(x, y, k):
    def petal(a, l, wd, c):
        return f'<path transform="rotate({a})" d="M0 0 C{wd} {-l*.3} {wd*.8} {-l*.78} 0 {-l} C{-wd*.8} {-l*.78} {-wd} {-l*.3} 0 0Z" fill="url(#{c})" stroke="#ffd9e2" stroke-width="1.2"/>'
    p = "".join(petal(a, 84, 25, "pk2") for a in (-72, 72, -48, 48)) + "".join(petal(a, 104, 28, "pk") for a in (-24, 24, 0))
    p += "".join(petal(a, 56, 19, "pk2") for a in (-58, 58, 0))
    return f'<g transform="translate({x} {y}) scale({k})">{p}</g>'

def pad(x, y, rx):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{rx*.28}" fill="url(#leaf)" stroke="#6fae7a" stroke-width="1.5"/>'
            + "".join(f'<path d="M{x} {y} L{x+rx*.92*math.cos(a):.0f} {y+rx*.26*math.sin(a):.0f}" stroke="#8cc496" stroke-width="1" opacity=".55"/>' for a in (i * math.tau / 11 for i in range(11))))

def diya(x, y, k=1.0):
    return (f'<g transform="translate({x} {y}) scale({k})"><circle cx="0" cy="-22" r="52" fill="url(#glow)"/>'
            f'<path d="M-30 0 Q0 30 30 0 Q14 7 0 6 Q-14 7 -30 0Z" fill="url(#gold)"/>'
            f'<path d="M0 -40 C13 -22 11 -5 0 -3 C-11 -5 -13 -22 0 -40Z" fill="#ffd35a"/><path d="M0 -27 C6 -17 5 -7 0 -6 C-5 -7 -6 -17 0 -27Z" fill="#fff6d8"/></g>')

def hanging(x, length, k=1.0):
    s = [f'<path d="M{x} 0 V{length}" stroke="{GOLD}" stroke-width="2.5"/>']
    for i, y in enumerate(range(70, int(length) - 20, 44)):
        s.append(f'<circle cx="{x}" cy="{y}" r="{9 if i % 2 else 13}" fill="url(#gold)"/>')
    s.append(f'<g transform="translate({x} {length}) scale({k})"><circle cx="0" cy="44" r="78" fill="url(#glow)"/>'
             f'<path d="M-9 0 H9 L30 24 H-30Z" fill="url(#gold)"/><path d="M-30 24 L-22 66 H22 L30 24Z" fill="url(#lit)" stroke="{GOLD}" stroke-width="3"/>'
             f'<path d="M-10 24 V66 M10 24 V66" stroke="{GOLD}" stroke-width="2"/><path d="M-24 66 H24 L0 92Z" fill="url(#gold)"/></g>')
    return "".join(s)

def jharokha():
    """Soneri nakshikaam vadi kamaan ane sthambh."""
    def lobes(sx):
        pts = [(46, 560), (62, 452), (112, 368), (190, 306), (286, 268), (388, 238), (470, 186), (540, 108)]
        d = f"M{sx(46)} 560 "
        sweep = 1 if sx(0) == 0 else 0
        for x, y in pts[1:]:
            d += f"A58 58 0 0 {sweep} {sx(x)} {y} "
        return d
    arch = "".join(f'<path d="{lobes(f)}" fill="none" stroke="url(#gold)" stroke-width="6"/>'
                   f'<path d="{lobes(f)}" fill="none" stroke="{GOLD}" stroke-width="2" transform="translate(0 -16)"/>'
                   for f in (lambda v: v, lambda v: W - v))
    cols = ""
    for x in (46, W - 46):
        cols += f'<path d="M{x-12} 560 V1650 M{x+12} 560 V1650" stroke="{GOLD}" stroke-width="3"/>'
        cols += "".join(f'<path d="M{x} {y-20} L{x+11} {y} L{x} {y+20} L{x-11} {y}Z" fill="none" stroke="{GOLD}" stroke-width="2"/><circle cx="{x}" cy="{y}" r="3.5" fill="{LIGHT}"/>' for y in range(600, 1640, 44))
        cols += f'<rect x="{x-24}" y="548" width="48" height="16" rx="4" fill="url(#gold)"/>'
    corner = ""
    for tf in ("", f"translate({W} 0) scale(-1 1)"):
        rays = "".join(f'<path d="M0 0 Q{150*math.cos(a+.13):.0f} {150*math.sin(a+.13):.0f} {190*math.cos(a):.0f} {190*math.sin(a):.0f} Q{150*math.cos(a-.13):.0f} {150*math.sin(a-.13):.0f} 0 0"/>' for a in (i * math.pi / 2 / 8 for i in range(9)))
        rings = "".join(f'<path d="M{r} 0 A{r} {r} 0 0 1 0 {r}"/>' for r in (70, 92, 200))
        corner += f'<g transform="{tf}"><g fill="none" stroke="{GOLD}" stroke-width="1.6" opacity=".75">{rays}{rings}</g></g>'
    border = (f'<rect x="12" y="12" width="{W-24}" height="{H-24}" fill="none" stroke="url(#gold)" stroke-width="5"/>'
              f'<rect x="24" y="24" width="{W-48}" height="{H-48}" fill="none" stroke="{GOLD}" stroke-width="1.5"/>')
    return border + corner + arch + cols

def scene(theme, seed):
    top, mid, hor, pal, water = THEMES[theme]
    r = random.Random(seed)
    base = 1668
    stars = "".join(f'<circle cx="{r.uniform(30, 1050):.0f}" cy="{r.uniform(30, 1360):.0f}" r="{r.choice((1, 1.4, 2, 2.6))}" fill="#fff3d0" opacity="{r.uniform(.2, .8):.2f}"/>' for _ in range(210))
    bokeh = "".join(f'<circle cx="{r.uniform(0, 1080):.0f}" cy="{r.uniform(1100, 1500):.0f}" r="{r.uniform(8, 34):.0f}" fill="url(#glow)" opacity="{r.uniform(.25, .7):.2f}"/>' for _ in range(38))
    rays = "".join(f'<path d="M540 {base-150} L{540+1500*math.cos(a-.035):.0f} {base-150+1500*math.sin(a-.035):.0f} L{540+1500*math.cos(a+.035):.0f} {base-150+1500*math.sin(a+.035):.0f}Z" fill="#ffd98a" opacity=".045"/>' for a in (math.pi + i * math.pi / 12 for i in range(1, 12)))
    ripples = "".join(f'<path d="M{x:.0f} {y:.0f} h{r.uniform(20, 130):.0f}" stroke="#ffd98a" stroke-width="{r.choice((2, 3))}" stroke-linecap="round" opacity="{r.uniform(.12, .55):.2f}"/>'
                      for x, y in ((r.uniform(30, 940), r.uniform(base + 12, 1890)) for _ in range(150)))
    pads = "".join(pad(*p) for p in ((96, 1842, 128), (258, 1884, 110), (984, 1842, 128), (822, 1884, 110), (176, 1786, 74), (904, 1786, 74)))
    flowers = lotus(120, 1832, 1.25) + lotus(268, 1874, .85) + lotus(960, 1832, 1.25) + lotus(812, 1874, .85) + lotus(48, 1780, .7) + lotus(1032, 1780, .7)
    lamps = "".join(diya(x, y, k) for x, y, k in ((420, 1776, .8), (540, 1838, 1.05), (660, 1776, .8), (356, 1868, .6), (724, 1868, .6)))
    return f'''<svg class="bg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset=".55" stop-color="{mid}"/><stop offset=".86" stop-color="{hor}"/></linearGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{water}"/><stop offset="1" stop-color="{top}"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{DARK}"/><stop offset=".3" stop-color="{LIGHT}"/><stop offset=".55" stop-color="{GOLD}"/><stop offset=".8" stop-color="{LIGHT}"/><stop offset="1" stop-color="{DARK}"/></linearGradient>
      <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#f08c1e"/></linearGradient>
      <linearGradient id="pk" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff0ee"/><stop offset="1" stop-color="#e5547c"/></linearGradient>
      <linearGradient id="pk2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe2dd"/><stop offset="1" stop-color="#b92b5c"/></linearGradient>
      <linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d8a5a"/><stop offset="1" stop-color="#0f3a28"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset=".35" stop-color="#ffab3d" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a2a" stop-opacity="0"/></radialGradient>
      <radialGradient id="moon"><stop offset="0" stop-color="#fff8e0" stop-opacity=".5"/><stop offset="1" stop-color="#fff8e0" stop-opacity="0"/></radialGradient>
      <pattern id="jali" width="76" height="76" patternUnits="userSpaceOnUse"><g fill="none" stroke="{GOLD}" stroke-width="1"><circle cx="38" cy="38" r="38"/><circle cx="0" cy="0" r="38"/><circle cx="76" cy="0" r="38"/><circle cx="0" cy="76" r="38"/><circle cx="76" cy="76" r="38"/></g></pattern>
    </defs>
    <rect width="{W}" height="{H}" fill="url(#sky)"/>
    <rect width="{W}" height="1500" fill="url(#jali)" opacity=".07"/>
    <circle cx="540" cy="330" r="420" fill="url(#moon)" opacity=".55"/>
    {stars}{rays}
    <g opacity=".3"><g transform="translate(0 {base*.3:.0f}) scale(1 .7)">{palace(base - 96, hor)}</g></g>
    {bokeh}<g transform="translate(0 {base*.3:.0f}) scale(1 .7)">{palace(base, pal)}</g>
    <rect y="{base}" width="{W}" height="{H-base}" fill="url(#water)"/>
    <g transform="translate(0 {2*base}) scale(1 -1)" opacity=".22">{palace(base, pal)}</g>
    {ripples}{pads}{flowers}{lamps}
    {jharokha()}
    {hanging(112, 300)}{hanging(186, 190, .7)}{hanging(W-112, 300)}{hanging(W-186, 190, .7)}
    </svg>'''

# ---------------------------------------------------------------- lakhan
def om(mata="શ્રી ઉમિયા માતાજી"):
    g = ganesh(132).replace("#b3151f", "#c8861f").replace("#e9c46a", "#fff0c2")
    return f'{g}<div class="mantra">॥ શ્રી ગણેશાય નમઃ ॥</div><div class="mata">॥ {mata} ॥</div>'

def title(t, size=112):
    return f'<div class="title" style="font-size:{size}px">{t}</div>' + rule()

def rule():
    return ('<svg width="520" height="34" viewBox="0 0 520 34"><g fill="none" stroke="#e8bd63" stroke-width="2.5">'
            '<path d="M0 17 H206 C224 17 224 3 236 8 C248 14 236 26 230 20"/><path d="M520 17 H314 C296 17 296 3 284 8 C272 14 284 26 290 20"/></g>'
            '<path d="M260 4 L273 17 L260 30 L247 17Z" fill="#ffe9ad"/></svg>')

def sub(t):
    return f'<div class="sub"><i></i>{t}<i></i></div>'

def card(name, *lines):
    return f'<div class="card">{sub(name)}' + "".join(f"<div>{l}</div>" for l in lines) + "</div>"

def pair(a, b):
    return f'<div class="row">{a}{b}</div>'

def cols(a, b):
    return pair("<div>" + "<br>".join(a) + "</div>", "<div>" + "<br>".join(b) + "</div>")

D1 = ("સંવત ૨૦૮૩, મહા સુદ ૧૨", "ગુરુવાર, તા. ૧૮-૦૨-૨૦૨૭")
D2 = ("સંવત ૨૦૮૩, મહા સુદ ૧૩", "શુક્રવાર, તા. ૧૯-૦૨-૨૦૨૭")
PHONE = "મો. ૯૮XXX XXXXX"

PAGES = [
  ("sapphire", [
    om(),
    title("શુભ વિવાહ", 156),
    '<div class="name">ચિ. વૈભવ</div><div class="sang">✦ સંગાથે ✦</div><div class="name">ચિ. આયુષી</div>',
    '<div class="date">શુક્રવાર, તા. ૧૯-૦૨-૨૦૨૭</div>',
    sub("નિમંત્રક") + '<div class="list">શ્રી દિનેશભાઈ શંભુભાઈ શેખાત<br>શ્રી મહેશભાઈ શંભુભાઈ શેખાત<br>શ્રી જગદીશભાઈ શંભુભાઈ શેખાત<br>૨૭, શિવમ વિલા, સાંઈનાથ સોસાયટી, કેશોદ<br>' + PHONE + "</div>",
  ]),
  ("amber", [
    om(),
    title("માંગલિક પ્રસંગો"),
    pair(card("સાંજીના ગીત", *D1, "બપોરે ૧:૦૦ કલાકે"), card("મંડપ મુહૂર્ત", *D1, "બપોરે ૧:૩૦ કલાકે")),
    card("રૂડા મામેરા શોભાવશે", *D1, "બપોરે ૩:૦૦ કલાકે"),
    pair(card("પીઠી", *D1, "બપોરે ૪:૦૦ કલાકે"), card("સંગીત સંધ્યા", *D1, "સાંજે ૭:૦૦ કલાકે")),
    '<div class="date">સ્થળ : પટેલ સમાજ, કેશોદ</div>',
  ]),
  ("wine", [
    om(),
    title("મંગલ પરિણય"),
    '<p>સહર્ષ ખુશાલી સાથે જણાવવાનું કે અમારા કુળદેવી<br>શ્રી ઉમિયા માતાજીની અસીમ કૃપાથી<br>કેશોદ નિવાસી અ.સૌ. જયશ્રીબેન તથા<br>શ્રી દિનેશભાઈ શંભુભાઈ શેખાતના સુપુત્ર</p>',
    '<div class="name">ચિ. વૈભવ</div><div class="sang">✦ ના શુભ લગ્ન ✦</div><div class="name">ચિ. આયુષી</div>',
    '<p>કેશોદ નિવાસી અ.સૌ. હિનાબેન તથા<br>શ્રી વિપુલભાઈ શામજીભાઈ ભીમાણીના સુપુત્રી<br>સાથે સંવત ૨૦૮૩, મહા સુદ ૧૩ ને<br>શુક્રવાર તા. ૧૯-૦૨-૨૦૨૭ ના શુભદિને નિર્ધાર્યા છે.</p>',
    '<p class="small">તો આ શુભ પ્રસંગે હાજર રહી, સ્નેહના સ્મિત રેલાવી<br>નવદંપતીને રૂડા આશીર્વાદ આપવા તેમજ અમારા પ્રસંગને<br>મંગલમય બનાવવા અમારું ભાવભર્યું આમંત્રણ છે.</p>',
  ]),
  ("emerald", [
    om(),
    title("શુભ લગ્ન"),
    pair(card("જાન પ્રસ્થાન", *D2, "સાંજે ૫:૦૦ કલાકે"), card("હસ્ત મેળાપ", *D2, "સાંજે ૭:૩૦ કલાકે")),
    card("શુભ લગ્ન સ્થળ", "પટેલ સમાજ,", "કેશોદ (જિ. જૂનાગઢ)"),
    sub("મધુર ટહુકો") + '<div class="tahuko">કંકુ છાંટણા પાઠવી કંકોત્રી, આપ સ્નેહથી સ્વીકારજો,<br>પ્રસંગ આપનો સમજી અમ આંગણું દીપાવજો,<br>અમારા કાકા તથા મામાના લગ્નમાં<br>જરૂર ને જરૂર આવજો...</div><div class="list">— જીયાન, દેવમ, હર્ષિવ, મંત્ર, ક્રિશા</div>',
  ]),
  ("plum", [
    om(),
    sub("સ્નેહાધીન") + cols(["શ્રી " + n + " શેખાત" for n in ("રમણભાઈ કરશનભાઈ", "મહેશભાઈ રણછોડભાઈ", "નરેશભાઈ દેવજીભાઈ", "હિતેશભાઈ માવજીભાઈ", "રમેશભાઈ કાનજીભાઈ", "દિનેશભાઈ ખીમજીભાઈ")],
                           ["શ્રી " + n + " શેખાત" for n in ("વિજયભાઈ અમરશીભાઈ", "પ્રકાશભાઈ વીરજીભાઈ", "સંજયભાઈ પરબતભાઈ", "મનોજભાઈ લક્ષ્મણભાઈ", "અશોકભાઈ મેઘજીભાઈ", "ભરતભાઈ મૂળજીભાઈ")]),
    rule(),
    sub("દર્શનાભિલાષી") + cols(["અ.સૌ. " + n + " શેખાત" for n in ("રીટાબેન રમણભાઈ", "નીતાબેન મહેશભાઈ", "ગીતાબેન નરેશભાઈ", "રીનાબેન હિતેશભાઈ", "ઉર્મિબેન રમેશભાઈ", "રીનાબેન દિનેશભાઈ")],
                              ["અ.સૌ. " + n + " શેખાત" for n in ("રેખાબેન વિજયભાઈ", "રીનાબેન પ્રકાશભાઈ", "નીતાબેન સંજયભાઈ", "રીટાબેન મનોજભાઈ", "ઉષાબેન અશોકભાઈ", "મીનાબેન ભરતભાઈ")]),
  ]),
  ("sapphire", [
    om(),
    sub("મોસાળ પક્ષ") + '<div class="list">શ્રી રાજેશભાઈ મનસુખભાઈ સવાણી<br>શ્રી મિતેશભાઈ નરેશભાઈ સવાણી<br>શ્રી ધ્રુવેશભાઈ કનૈયાલાલભાઈ સવાણી<br>શ્રી હિતેશભાઈ રમેશભાઈ સવાણી</div>',
    rule(),
    sub("ભાણેજ પક્ષ") + '<div class="list">શ્રી રાજ રણછોડભાઈ ભીમાણી<br>શ્રી મિહિર વીરજીભાઈ ભીમાણી<br>શ્રી રોમિત ખીમજીભાઈ ભીમાણી<br>શ્રી મિહિર રામજીભાઈ ભીમાણી</div>',
    rule(),
    sub("શુભેચ્છક") + '<div class="list">સેવન સ્ટાર રેસ્ટોરન્ટ્સ - કેશોદ<br>બ્રહ્માણી એન્ટરપ્રાઈઝ - કેશોદ</div>',
  ]),
  ("teal", [
    om(),
    card("શુભ સ્થળ", "પટેલ સમાજ,", "કેશોદ (જિ. જૂનાગઢ)"),
    card("અવસરનું આંગણું", "શ્રી દિનેશભાઈ શંભુભાઈ શેખાત", "શ્રી રાજ દિનેશભાઈ શેખાત", "૨૭, શિવમ વિલા, સાંઈનાથ સોસાયટી, કેશોદ", PHONE),
    sub("ઈ - આમંત્રણ") + '<p>અમારા સૌ મિત્રો, સગા સંબંધીઓ તથા વડીલોને દિલથી<br>આવકારીએ છીએ. અમારા પરિવારના શુભ પ્રસંગની આ<br>ડિજિટલ કંકોત્રીને રૂબરૂ આમંત્રણ તુલ્ય સમજી<br>અમારા આંગણે આવેલ શુભ લગ્ન પ્રસંગમાં જરૂર પધારશોજી.</p>',
    title("શેખાત પરિવાર", 100) + '<div class="sang">આપના આગમનની પ્રતીક્ષામાં...</div>',
  ]),
]

CSS = f'''
@import url("https://fonts.googleapis.com/css2?family=Rasa:wght@500;600;700&family=Farsan&family=Kumar+One&display=block");
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{font-family:Rasa,Shruti,serif;color:#fff4d8;text-align:center;font-weight:600;text-shadow:0 2px 10px rgba(0,0,0,.65)}}
.bg{{position:absolute;left:0;top:0}}
.col{{position:absolute;left:84px;width:912px;top:128px;height:1322px;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center}}
.col>div{{width:100%;display:flex;flex-direction:column;align-items:center}}
.col>div>svg{{flex:none}}
.mantra{{font-size:36px;color:{LIGHT};margin-top:2px}}
.mata{{font-size:32px;color:#f0c878}}
.title,.name{{font-family:"Kumar One",Farsan,serif;font-weight:400;text-shadow:none;background:linear-gradient(180deg,#fff7d6 12%,#f6d070 48%,#b9801f 72%,#ffe9a8);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6));line-height:1.35;padding:.45em 40px .12em;margin:-.34em 0 -.08em}}
.name{{font-size:88px}}
.sang{{font-size:34px;color:#f0c878}}
.date{{font-size:42px;color:{LIGHT};border-top:2px solid {GOLD};border-bottom:2px solid {GOLD};padding:6px 36px}}
.sub{{display:flex;align-items:center;justify-content:center;gap:18px;font-family:Farsan,serif;font-size:58px;color:#ffd97e;line-height:1.3}}
.sub i{{width:12px;height:12px;background:#ffd97e;transform:rotate(45deg)}}
p{{font-size:37px;line-height:1.5}}
p.small{{font-size:32px;color:#f3dfb4}}
.list{{font-size:36px;line-height:1.48}}
.col>div.row,.row{{display:flex;flex-direction:row;justify-content:space-between;align-items:flex-start;width:100%;font-size:31px;line-height:1.75;padding:0 6px}}
.row>.card{{width:440px}}
.card{{display:flex;flex-direction:column;align-items:center;font-size:35px;line-height:1.42}}
.row>.card{{font-size:33px}}
.row>.card .sub{{font-size:50px}}
.tahuko{{font-family:Farsan,serif;font-size:40px;line-height:1.55;margin:6px 0}}
'''

def html(i):
    theme, blocks = PAGES[i]
    body = "".join(f"<div>{b}</div>" for b in blocks)
    return f'<!doctype html><meta charset="utf-8"><style>{CSS}</style>{scene(theme, i + 4)}<div class="col">{body}</div>'

def shot(i):
    src = WORK / f"royal_{i}.html"
    png = OUT / f"sample_{i + 1}.png"
    src.write_text(html(i), encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={W},{H}", "--virtual-time-budget=15000", f"--user-data-dir={WORK / f'prof_r{i}'}",
                    f"--screenshot={png}", src.as_uri()], check=True, capture_output=True, timeout=180)
    return png

if __name__ == "__main__":
    WORK.mkdir(exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        files = list(pool.map(shot, range(len(PAGES))))
    sheet = Image.new("RGB", (4 * 540, 2 * 960), "#111111")
    for i, f in enumerate(files):
        sheet.paste(Image.open(f).convert("RGB").resize((540, 960), Image.LANCZOS), (i % 4 * 540, i // 4 * 960))
    sheet.save(OUT / "all_samples.png")
    print("done", len(files))
