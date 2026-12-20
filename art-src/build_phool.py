# AI ચિત્ર માંથી theme ના પારદર્શક ભાગ બનાવે
import numpy as np
from PIL import Image
W, H = 1080, 1920
src, out = 'art-src/phool/', 'public/themes/phool/'

def load(n):
    im = Image.open(src + n + '.png').convert('RGB')
    w, h = im.size
    return im.crop((int(w * .035), int(h * .025), int(w * .965), int(h * .975)))

def cut(im):  # સફેદ ને પારદર્શક
    a = np.array(im).astype(float)
    ink = 255 - a.min(axis=2)
    alpha = np.clip((ink - 6) / 26, 0, 1)
    return Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8), 'RGBA')

def cover(im):
    k = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    return im.crop(((im.width - W) // 2, 0, (im.width - W) // 2 + W, H))

def layer(part, x, y):
    c = Image.new('RGBA', (W, H))
    c.paste(part, (x, y))
    return c

def save(im, n): im.save(out + n + '.webp', quality=90, method=6)

save(cover(load('sky')), 'sky')
save(cover(cut(load('top'))), 'top')
p = cut(load('left')); p = p.crop(p.getbbox())
p = p.resize((round(p.width * 1300 / p.height), 1300), Image.LANCZOS)
left = layer(p, 24 - max(0, p.width - 250) // 2, H - 1300 - 110)
save(left, 'left')
save(left.transpose(Image.FLIP_LEFT_RIGHT), 'right')
b = cut(load('bottom')); b = b.crop(b.getbbox())
b = b.resize((W, round(b.height * W / b.width)), Image.LANCZOS)
save(layer(b, 0, H - b.height), 'bottom')
print('left', p.size, 'bottom', b.size)
