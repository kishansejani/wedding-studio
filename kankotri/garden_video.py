"""Baagicha theme no PDF ane video. Pehla `python garden.py`, pachhi `python garden_video.py`."""
import math, random, subprocess, time
from concurrent.futures import ThreadPoolExecutor
from fractions import Fraction
from multiprocessing import Pool
import av, numpy as np
from PIL import Image, ImageDraw
from build import CHROME, W, H
import garden as G

FPS, SR, FADE = 30, 44100, 0.9
DUR = [7.0, 7.0, 9.0, 8.5, 8.5, 9.0, 8.0, 8.5]
START = [sum(DUR[:i]) - i * FADE for i in range(len(DUR))]
TOTAL = START[-1] + DUR[-1]
N = len(G.PAGES)
FINAL = G.royal.ROOT / "output" / "final"

# ---------------------------------------------------------------- layers (Chrome)
def layer_html(i, name):
    svg = G.scene(i)
    a = svg.index("</defs>") + len("</defs>")
    b = svg.index('url(#sky)"/>', a) + len('url(#sky)"/>')
    c = svg.index('<path d="M36 36 H')
    d = svg.index(f'<rect width="{W}" height="{H}" filter=')
    head = svg[:a]
    if name in ("sky", "garden", "frame"):
        body = {"sky": svg[a:b] + svg[d:-6], "garden": svg[b:c], "frame": svg[c:d]}[name]
        return f'<!doctype html><meta charset="utf-8"><style>{G.CSS}</style>{head}{body}</svg>'
    full = G.html(i)
    css = f".bg{{display:none}}.col>div{{visibility:hidden}}.col>div:nth-child({name + 1}){{visibility:visible}}"
    return full + f"<style>{css}</style>"

def shot(job):
    i, name = job
    png = G.WORK / f"gv{i}_{name}.png"
    if png.exists() and png.stat().st_size:
        return
    src = png.with_suffix(".html")
    src.write_text(layer_html(i, name), encoding="utf-8")
    for attempt in range(4):
        try:
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                            f"--window-size={W},{H}", "--default-background-color=00000000", "--virtual-time-budget=15000",
                            f"--user-data-dir={G.WORK / f'prof_{png.stem}_{attempt}'}", f"--screenshot={png}", src.as_uri()],
                           check=True, capture_output=True, timeout=60)
            if png.exists():
                return
        except subprocess.TimeoutExpired:
            print("retry", png.stem, flush=True)
    raise RuntimeError(f"render fail: {png.name}")

# ---------------------------------------------------------------- animation
def ease(x):
    x = min(1.0, max(0.0, x))
    return 1 - (1 - x) ** 3

def petal(color, size):
    s = size * 4
    im = Image.new("RGBA", (s, s))
    ImageDraw.Draw(im).ellipse([s * .22, 0, s * .78, s], fill=color)
    return im.resize((size, size), Image.LANCZOS)

PETALS, CACHE = [], {}
def setup():
    r = random.Random(7)
    for _ in range(30):
        base = petal(r.choice([(232, 120, 140, 230), (245, 170, 185, 230), (255, 240, 228, 235), (214, 90, 120, 210)]), r.randint(18, 36))
        PETALS.append(([base.rotate(a, resample=Image.BICUBIC) for a in range(0, 360, 20)], r.choice((r.uniform(20, 190), r.uniform(890, 1060))),
                       r.uniform(0, H + 200), r.uniform(80, 160), r.uniform(20, 55), r.uniform(0, 6.28), r.uniform(3, 9)))

def load(i):
    if i not in CACHE:
        get = lambda n: Image.open(G.WORK / f"gv{i}_{n}.png").convert("RGBA")
        blocks = []
        for n in range(len(G.PAGES[i])):
            im = get(n)
            box = im.getchannel("A").getbbox()
            blocks.append((im.crop(box), box[0], box[1]))
        CACHE[i] = (get("sky"), get("garden"), get("frame"), blocks)
    return CACHE[i]

def zoomed(im, s, cy):
    """(540, cy) ne sthir rakhi ne s gano motu."""
    if s <= 1.001:
        return im
    return im.transform(im.size, Image.AFFINE, (1 / s, 0, 540 * (1 - 1 / s), 0, 1 / s, cy * (1 - 1 / s)), resample=Image.BILINEAR)

def page_frame(i, t):
    sky, gard, frm, blocks = load(i)
    canvas = sky.copy()
    rise = int(150 * (1 - ease(t / 2.2)))                      # baagicho niche thi ubho thay
    g = zoomed(gard, 1 + .045 * t / DUR[i], 1884)              # camera dhire dhire najik
    canvas.alpha_composite(g, (0, rise))
    canvas.alpha_composite(zoomed(frm, 1 + .16 * (1 - ease(t / 1.8)), 900))   # darvaja ma pravesh
    step = min(0.7, (DUR[i] - 4.0) / max(1, len(blocks) - 1))
    for k, (im, x, y) in enumerate(blocks):
        p = ease((t - 0.8 - k * step) / 1.0)
        if p <= 0:
            continue
        big = (i == 0 and k in (1, 2, 3))
        if big and p < 1:
            s = .72 + .28 * p
            small = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BILINEAR)
            x, y, im = x + (im.width - small.width) // 2, y + (im.height - small.height) // 2, small
        elif not big:
            y += int(44 * (1 - p))
        if p < 1:
            im = im.copy()
            im.putalpha(im.getchannel("A").point(lambda a: int(a * p)))
        canvas.alpha_composite(im, (x, y))
        # lakhan par fartu soneri chamak
        q = (t - 1.4 - k * step) / 1.1
        if big and 0 < q < 1:
            xx = np.arange(im.width) + np.arange(im.height)[:, None] * .5
            band = np.exp(-((xx - (q * (im.width + im.height * .5 + 200) - 100)) / 45.0) ** 2)
            shine = Image.new("RGBA", im.size, (255, 236, 170, 0))
            shine.putalpha(Image.fromarray((band * np.asarray(im.getchannel("A")) * .9).astype(np.uint8)))
            canvas.alpha_composite(shine, (x, y))
    return canvas

def frame(f):
    t = f / FPS
    i = max(k for k in range(N) if START[k] <= t)
    canvas = page_frame(i, t - START[i])
    if i and t - START[i] < FADE:
        p = (t - START[i]) / FADE
        prev = zoomed(page_frame(i - 1, t - START[i - 1]), 1 + .22 * p * p, 900)
        canvas = Image.blend(prev, canvas, p * p * (3 - 2 * p))
    for sprites, x0, y0, v, sway, ph, spin in PETALS:
        y = (y0 + v * t) % (H + 200) - 100
        canvas.alpha_composite(sprites[int((t * spin + ph) * 3) % len(sprites)], (max(0, int(x0 + sway * math.sin(t * 1.3 + ph))), max(0, int(y))))
    out = canvas.convert("RGB")
    k = min(1.0, t / 0.8, (TOTAL - t) / 1.2)
    if k < 1:
        out = Image.blend(Image.new("RGB", out.size, (253, 243, 230)), out, max(0.0, k))
    return np.asarray(out)

# ---------------------------------------------------------------- sangeet (code thi banavelu)
def music():
    n = int(TOTAL * SR)
    mix = np.zeros(n + SR * 4)
    rng = np.random.default_rng(3)
    def add(at, sig, gain):
        a = int(at * SR)
        if a < n:
            mix[a:a + len(sig)] += sig[:len(mix) - a] * gain
    def tone(f, d, kind):
        t = np.arange(int(d * SR)) / SR
        if kind == "string":
            return sum(np.sin(math.tau * f * h * t) * np.exp(-t * (.7 + h * .35)) / h for h in range(1, 8)) * np.minimum(1, t / .01)
        vib = .0045 * np.sin(math.tau * 5.6 * t) * np.minimum(1, t / .35)
        ph = math.tau * f * (t + np.cumsum(vib) / SR)
        s = sum(np.sin(ph * h) * a for h, a in ((1, 1), (2, .55), (3, .38), (4, .16), (5, .09)))
        return s * np.minimum(1, t / .07) * np.minimum(1, (d - t) / .12)
    R = {"S": 1, "R": 9/8, "G": 5/4, "P": 3/2, "D": 5/3, "s": 2, "r": 9/4, "g": 5/2, "d": 5/6, "p": 3/4}
    sa, beat, t = 261.63, 60 / 84, 0.0
    while t < TOTAL:
        for j, note in enumerate("pssS"):
            add(t + j * beat, tone(sa * R[note] / 2, 3.2, "string"), .11)
        t += 4 * beat
    phrases = ["G1 R1 S1 R1 G2 G2", "P1 G1 P1 D1 s3 D1", "D1 s1 r1 s1 D2 P2", "G1 P1 D1 P1 G2 R2",
               "S1 R1 G1 P1 D2 s2", "r1 g1 r1 s1 D2 s2", "s1 D1 P1 G1 R2 G2", "G1 R1 S1 d1 S4"]
    t, k = 4 * beat, 0
    while t < TOTAL - 4:
        for tok in phrases[k % len(phrases)].split():
            d = int(tok[1:]) * beat
            if t < TOTAL - 3:
                add(t, tone(sa * R[tok[0]], d * .97, "reed"), .13)
                add(t + .22, tone(sa * R[tok[0]], d * .97, "reed"), .03)
            t += d
        k += 1
    u = np.arange(int(.35 * SR)) / SR
    t = 8 * beat
    while t < TOTAL - 3:
        for pos, low, g in ((0, 1, .5), (.75, 0, .14), (1, 0, .2), (1.5, 1, .3), (2, 1, .42), (2.75, 0, .14), (3, 0, .22), (3.5, 0, .12)):
            hit = (np.sin(math.tau * (78 * u + 2.2 * (1 - np.exp(-u * 30)))) * np.exp(-u * 11) if low else
                   (np.sin(math.tau * 392 * u) * .7 + rng.standard_normal(len(u)) * .25) * np.exp(-u * 28))
            add(t + pos * beat, hit, g)
        t += 4 * beat
    for at in START[1:]:                                       # page badlay tyare ghantadi
        for j, note in enumerate("SGPs"):
            add(at + j * .09, tone(sa * R[note] * 2, 1.6, "string"), .09)
    mix = mix[:n]
    mix *= np.minimum(1, np.minimum(np.arange(n) / SR, (n - np.arange(n)) / (SR * 3.0)))
    return (mix / np.abs(mix).max() * .85).astype(np.float32)

def main():
    t0 = time.time()
    FINAL.mkdir(parents=True, exist_ok=True)
    pages = [Image.open(G.OUT / f"sample_{i + 1}.png").convert("RGB") for i in range(N)]
    pages[0].save(FINAL / "Kankotri.pdf", save_all=True, append_images=pages[1:], resolution=150, quality=95)
    jobs = [(i, name) for i in range(N) for name in ["sky", "garden", "frame", *range(len(G.PAGES[i]))]]
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(shot, jobs))
    print("layers", len(jobs), round(time.time() - t0), "s", flush=True)
    c = av.open(str(FINAL / "Kankotri_Video.mp4"), "w")
    v = c.add_stream("libx264", rate=FPS)
    v.width, v.height, v.pix_fmt = W, H, "yuv420p"
    v.options = {"crf": "21", "preset": "medium"}
    a = c.add_stream("aac", rate=SR, layout="mono")
    with Pool(6, initializer=setup) as pool:
        for arr in pool.imap(frame, range(int(TOTAL * FPS)), chunksize=8):
            for p in v.encode(av.VideoFrame.from_ndarray(arr, format="rgb24")):
                c.mux(p)
    for p in v.encode():
        c.mux(p)
    pcm = music()
    for s in range(0, len(pcm), 1024):
        fr = av.AudioFrame.from_ndarray(pcm[s:s + 1024][None, :], format="fltp", layout="mono")
        fr.sample_rate, fr.pts, fr.time_base = SR, s, Fraction(1, SR)
        for p in a.encode(fr):
            c.mux(p)
    for p in a.encode():
        c.mux(p)
    c.close()
    # tapas: video mathi frame kadhi ne contact sheet
    times = [START[0] + 5, START[1] + .45, START[2] + 1.2, START[2] + 8, START[3] + 7, START[4] + 7, START[5] + 7, TOTAL - 3]
    sheet = Image.new("RGB", (4 * 432, 2 * 768), "white")
    with av.open(str(FINAL / "Kankotri_Video.mp4")) as r:
        want, got = list(times), 0
        for fr in r.decode(video=0):
            if want and fr.time >= want[0]:
                sheet.paste(fr.to_image().resize((432, 768)), (got % 4 * 432, got // 4 * 768))
                got += 1
                want.pop(0)
        print("duration", round(r.duration / 1e6, 1), "audio streams", len(r.streams.audio))
    sheet.save(G.WORK / "video_sheet.png")
    print("done", round(time.time() - t0), "s")

if __name__ == "__main__":
    main()
