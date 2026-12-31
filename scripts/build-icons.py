#!/usr/bin/env python3
"""Generate Apple macOS .icns, Windows .ico, and NSIS Setup .exe branding bitmaps from the Vector Phoenix Barcode Logo."""
import json, re, struct, io, os
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
with open(os.path.join(ROOT, 'com.phoenixcode.barcode/client/js/phoenix-logo.js'), 'r') as f:
    src = f.read()

shapes = json.loads(re.search(r'var SHAPES = (\[.*?\]);', src).group(1))
guards = json.loads(re.search(r'var GUARDS = (\[.*?\]);', src).group(1))

def make_phoenix_emblem(size):
    """Render supersampled RGBA fiery Phoenix Barcode emblem at given square pixel size."""
    ss = 2
    S = size * ss
    pad = S * 0.04
    scale = (S - 2 * pad) / 236.0
    mask = Image.new('L', (S, S), 0)
    mdraw = ImageDraw.Draw(mask)
    for poly in shapes + guards:
        pts = [(pad + (x - 2) * scale, pad + (y - 2) * scale) for x, y in poly]
        mdraw.polygon(pts, fill=255)

    grad = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    px = grad.load()
    for y in range(S):
        t = 1.0 - (y / max(1, S - 1))
        if t < 0.35:
            k = t / 0.35
            r, g, b = int(200 + 42 * k), int(25 + 43 * k), int(18 - 13 * k)
        elif t < 0.7:
            k = (t - 0.35) / 0.35
            r, g, b = int(242 + 13 * k), int(68 + 72 * k), int(5 - 5 * k)
        else:
            k = (t - 0.7) / 0.3
            r, g, b = 255, int(140 + 76 * k), int(77 * k)
        for x in range(S):
            px[x, y] = (r, g, b, 255)

    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    out.paste(grad, (0, 0), mask)
    return out.resize((size, size), Image.Resampling.LANCZOS)

def render_app_icon(size):
    ss = 2
    S = size * ss
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    margin = int(S * 0.06)
    rad = int(S * 0.22)
    draw.rounded_rectangle(
        [margin, margin, S - margin, S - margin],
        radius=rad,
        fill=(20, 20, 25, 255),
        outline=(255, 108, 20, 150),
        width=max(2, S // 96)
    )
    emblem = make_phoenix_emblem(int(S * 0.70))
    off = (S - emblem.width) // 2
    img.paste(emblem, (off, off), emblem)
    return img.resize((size, size), Image.Resampling.LANCZOS)

# 1. Real Apple ICNS binary (PNG-encoded modern chunks: ic07=128, ic08=256, ic09=512)
chunks = []
for code, sz in [(b'ic07', 128), (b'ic08', 256), (b'ic09', 512)]:
    im = render_app_icon(sz)
    buf = io.BytesIO()
    im.save(buf, format='PNG')
    data = buf.getvalue()
    chunks.append(code + struct.pack('>I', len(data) + 8) + data)

body = b''.join(chunks)
icns_bytes = b'icns' + struct.pack('>I', len(body) + 8) + body
with open(os.path.join(ROOT, 'assets/PhoenixCode.icns'), 'wb') as f:
    f.write(icns_bytes)

# 2. Windows .ico & 256px PNG icon
icon_256 = render_app_icon(256)
icon_256.save(os.path.join(ROOT, 'assets/PhoenixCode.ico'), format='ICO', sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
icon_256.save(os.path.join(ROOT, 'assets/PhoenixCode-icon-256.png'), format='PNG')

# 3. NSIS Welcome Sidebar Bitmap (164 x 314, 24-bit RGB BMP)
sb = Image.new('RGB', (164, 314), (18, 18, 23))
sb_px = sb.load()
for y in range(314):
    # Subtle warm obsidian gradient with fire glow near center-top
    for x in range(164):
        dx = (x - 82) / 90.0
        dy = (y - 115) / 130.0
        glow = max(0.0, 1.0 - (dx * dx + dy * dy))
        r = min(255, int(18 + glow * 44))
        g = min(255, int(18 + glow * 16))
        b = min(255, int(24 + glow * 4))
        sb_px[x, y] = (r, g, b)
sb_draw = ImageDraw.Draw(sb)
# Accent right border stripe in Phoenix Orange
sb_draw.rectangle([161, 0, 163, 313], fill=(242, 76, 5))
# Subtle decorative barcode ticks at bottom of sidebar
bar_x = 18
for w, gap in [(3,3),(6,3),(2,3),(8,4),(3,3),(5,3),(2,3),(7,4),(3,3),(4,3),(6,3),(2,3),(5,3),(3,3),(7,3),(2,3)]:
    if bar_x + w < 146:
        sb_draw.rectangle([bar_x, 268, bar_x + w, 294], fill=(255, 118, 26))
    bar_x += w + gap
emb_sb = make_phoenix_emblem(128)
sb.paste(emb_sb, (18, 56), emb_sb)
sb.save(os.path.join(ROOT, 'assets/installer-sidebar.bmp'), format='BMP')

# 4. NSIS Header Banner Bitmap (150 x 57, 24-bit RGB BMP)
hdr = Image.new('RGB', (150, 57), (20, 20, 26))
hdr_draw = ImageDraw.Draw(hdr)
hdr_draw.rectangle([0, 54, 149, 56], fill=(242, 76, 5))
emb_hdr = make_phoenix_emblem(44)
hdr.paste(emb_hdr, (96, 6), emb_hdr)
# Decorative mini barcode left accent in header
hx = 12
for w, gap in [(2,2),(4,2),(2,2),(5,3),(2,2),(3,2),(5,2),(2,2),(4,2),(2,2)]:
    hdr_draw.rectangle([hx, 15, hx + w, 40], fill=(255, 130, 20))
    hx += w + gap
hdr.save(os.path.join(ROOT, 'assets/installer-header.bmp'), format='BMP')

print('Generated PhoenixCode.icns, PhoenixCode.ico, installer-sidebar.bmp, and installer-header.bmp!')
