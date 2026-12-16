# Generates the PNG app icons (Android/iOS install) from scratch.
# Usage: python tools/make-icons.py      (needs Pillow and a Tamil font; Windows ships Nirmala UI)
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), '..', 'app', 'icons')
FONTS = [(os.path.expandvars(r'%LOCALAPPDATA%\\Microsoft\\Windows\\Fonts\\AnekTamil-Bold.ttf'), 0), ('C:/Windows/Fonts/Nirmala.ttc', 1), ('C:/Windows/Fonts/Nirmala.ttc', 0),
         ('C:/Windows/Fonts/lathab.ttf', 0), ('/usr/share/fonts/truetype/noto/NotoSansTamil-Bold.ttf', 0)]


def font(size):
    for path, index in FONTS:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size, index=index)
            except OSError:
                continue
    raise SystemExit('No Tamil font found; edit FONTS in tools/make-icons.py')


def icon(size, maskable=False):
    """Apple-style: a white ௲ (1000) on a vertical systemBlue gradient. Maskable icons are full-bleed with a wider safe margin."""
    s = 4  # supersample for smooth edges
    n = size * s
    top, bottom = (64, 156, 255), (0, 102, 230)  # lighter and deeper systemBlue
    grad = Image.new('RGBA', (1, n))
    for y in range(n):
        t = y / (n - 1)
        grad.putpixel((0, y), tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)) + (255,))
    grad = grad.resize((n, n))
    mask = Image.new('L', (n, n), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, n - 1, n - 1], radius=0 if maskable else int(n * 0.2237), fill=255)
    img = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    img.paste(grad, (0, 0), mask)
    d = ImageDraw.Draw(img)
    f = font(int(n * (0.44 if maskable else 0.56)))
    box = d.textbbox((0, 0), '௲', font=f)
    d.text(((n - (box[2] - box[0])) / 2 - box[0], (n - (box[3] - box[1])) / 2 - box[1]), '௲', font=f, fill=(255, 255, 255))
    return img.resize((size, size), Image.LANCZOS)


os.makedirs(OUT, exist_ok=True)
for name, size, mask in [('icon-192.png', 192, False), ('icon-512.png', 512, False),
                         ('icon-maskable-512.png', 512, True), ('apple-touch-icon.png', 180, True)]:
    icon(size, mask).save(os.path.join(OUT, name), optimize=True)
    print('wrote', name)
