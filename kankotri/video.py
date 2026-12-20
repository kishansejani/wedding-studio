"""Kankotri video: pehla `python build.py`, pachhi `python video.py`."""
import math, random, wave
from fractions import Fraction
import av, numpy as np
from PIL import Image, ImageDraw
from build import PAGES, WORK, OUT, W, H

FPS, SR, FADE = 30, 44100, 0.8
DUR = [7.0, 8.5, 8.0, 8.0, 7.5, 7.0, 8.0]
START = [sum(DUR[:i]) - i * FADE for i in range(len(DUR))]
TOTAL = START[-1] + DUR[-1]

def ease(x):
    x = min(1.0, max(0.0, x))
    return 1 - (1 - x) ** 3

bgs, layers = [], []
for i, blocks in enumerate(PAGES):
    bgs.append(Image.open(WORK / f"p{i}_bg.png").convert("RGBA"))
    ls = []
    for n in range(len(blocks)):
        im = Image.open(WORK / f"p{i}_b{n}.png").convert("RGBA")
        box = im.getchannel("A").getbbox()
        ls.append((im.crop(box), box[0], box[1]))
    layers.append(ls)

def page_frame(i, t):
    canvas = bgs[i].copy()
    n = len(layers[i])
    step = min(0.65, (DUR[i] - 3.5) / max(1, n - 1))
    for k, (im, x, y) in enumerate(layers[i]):
        p = ease((t - 0.5 - k * step) / 0.9)
        if p <= 0:
            continue
        if i == 0 and k in (1, 2):              # Ganesh ane title: nana thi mota
            s = 0.7 + 0.3 * p
            im2 = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BILINEAR)
            x += (im.width - im2.width) // 2
            y += (im.height - im2.height) // 2
            im = im2
        else:
            y += int(46 * (1 - p))
        if p < 1:
            im = im.copy()
            im.putalpha(im.getchannel("A").point(lambda a: int(a * p)))
        canvas.alpha_composite(im, (x, y))
    return canvas

# ---------- pankhdi ane chamak
def petal(color, size):
    s = size * 4
    im = Image.new("RGBA", (s, s))
    ImageDraw.Draw(im).ellipse([s * .2, 0, s * .8, s], fill=color)
    return im.resize((size, size), Image.LANCZOS)

random.seed(7)
PETALS = []
for _ in range(34):
    base = petal(random.choice([(190, 18, 60, 225), (245, 154, 11, 225), (250, 204, 21, 215), (219, 39, 90, 200)]), random.randint(20, 38))
    sprites = [base.rotate(a, resample=Image.BICUBIC) for a in range(0, 360, 20)]
    PETALS.append((sprites, random.random() * W, random.random() * (H + 200), random.uniform(80, 170),
                   random.uniform(20, 70), random.random() * 6.28, random.uniform(3, 9)))

def petals(canvas, t):
    for sprites, x0, y0, v, sway, ph, spin in PETALS:
        y = (y0 + v * t) % (H + 200) - 100
        x = x0 + sway * math.sin(t * 1.3 + ph)
        # lakhan par ochha dekhay te mate vachche na bhag ma pankhdi nani baju par
        if 200 < x < W - 200:
            x = x * 200 / W if x < W / 2 else W - (W - x) * 200 / W
        canvas.alpha_composite(sprites[int((t * spin + ph) * 3) % len(sprites)], (max(0, int(x)), max(0, int(y))))

def frame(t):
    i = max(k for k in range(len(PAGES)) if START[k] <= t)
    canvas = page_frame(i, t - START[i])
    if i and t - START[i] < FADE:
        prev = page_frame(i - 1, t - START[i - 1])
        canvas = Image.blend(prev, canvas, ease((t - START[i]) / FADE))
    petals(canvas, t)
    out = canvas.convert("RGB")
    k = min(1.0, t / 0.8, (TOTAL - t) / 1.2)
    return out if k >= 1 else Image.blend(Image.new("RGB", out.size), out, max(0.0, k))

# ---------- sangeet (code thi banavelu: tanpura, shehnai jevo sur, dholak)
def music():
    n = int(TOTAL * SR)
    mix = np.zeros(n + SR * 3)
    rng = np.random.default_rng(3)
    def add(start, sig, gain):
        a = int(start * SR)
        if a < n:
            mix[a:a + len(sig)] += sig[:len(mix) - a] * gain
    def tone(f, d, kind):
        t = np.arange(int(d * SR)) / SR
        if kind == "string":
            s = sum(np.sin(math.tau * f * h * t) * np.exp(-t * (0.7 + h * .35)) / h for h in range(1, 8))
            return s * np.minimum(1, t / .01)
        vib = 0.0045 * np.sin(math.tau * 5.6 * t) * np.minimum(1, t / .35)
        ph = math.tau * f * (t + np.cumsum(vib) / SR)
        s = sum(np.sin(ph * h) * a for h, a in ((1, 1), (2, .55), (3, .38), (4, .16), (5, .09)))
        return s * np.minimum(1, t / .07) * np.minimum(1, (d - t) / .12)
    sa = 261.63
    R = {"S": 1, "R": 9/8, "G": 5/4, "P": 3/2, "D": 5/3, "s": 2, "r": 9/4, "g": 5/2, "d": 5/6, "p": 3/4}
    beat = 60 / 84
    t = 0.0
    while t < TOTAL:
        for j, note in enumerate(("p", "s", "s", "S")):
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
    def drum(low):
        t = np.arange(int(.35 * SR)) / SR
        if low:
            return np.sin(math.tau * (78 * t + 2.2 * (1 - np.exp(-t * 30)))) * np.exp(-t * 11)
        return (np.sin(math.tau * 392 * t) * .7 + rng.standard_normal(len(t)) * .25) * np.exp(-t * 28)
    t = 8 * beat
    while t < TOTAL - 3:
        for pos, low, g in ((0, 1, .5), (.75, 0, .14), (1, 0, .2), (1.5, 1, .3), (2, 1, .42), (2.75, 0, .14), (3, 0, .22), (3.5, 0, .12)):
            add(t + pos * beat, drum(low), g)
        t += 4 * beat
    mix = mix[:n]
    env = np.minimum(1, np.minimum(np.arange(n) / (SR * 1.0), (n - np.arange(n)) / (SR * 3.0)))
    mix *= env
    return (mix / np.abs(mix).max() * .85).astype(np.float32)

def main():
    nframes = int(TOTAL * FPS)
    c = av.open(str(OUT / "Kankotri_Video.mp4"), "w")
    v = c.add_stream("libx264", rate=FPS)
    v.width, v.height, v.pix_fmt = W, H, "yuv420p"
    v.options = {"crf": "20", "preset": "medium"}
    a = c.add_stream("aac", rate=SR, layout="mono")
    for f in range(nframes):
        for p in v.encode(av.VideoFrame.from_image(frame(f / FPS))):
            c.mux(p)
        if f % 300 == 0:
            print(f, "/", nframes, flush=True)
    for p in v.encode():
        c.mux(p)
    pcm = music()
    for s in range(0, len(pcm), 1024):
        chunk = pcm[s:s + 1024]
        fr = av.AudioFrame.from_ndarray(chunk[None, :], format="fltp", layout="mono")
        fr.sample_rate, fr.pts, fr.time_base = SR, s, Fraction(1, SR)
        for p in a.encode(fr):
            c.mux(p)
    for p in a.encode():
        c.mux(p)
    c.close()
    sheet = Image.new("RGB", (5 * 360, 640), "white")
    for j, tt in enumerate((1.4, START[1] + .4, START[2] + 3, START[4] + 6, TOTAL - 3)):
        sheet.paste(frame(tt).resize((360, 640), Image.LANCZOS), (j * 360, 0))
    sheet.save(WORK / "video_sheet.png")
    print("done", round(TOTAL, 1), "sec")

if __name__ == "__main__":
    main()
