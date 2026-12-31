#!/usr/bin/env python3
"""Generate a genuine Apple macOS .icns icon and Windows .ico icon from the Vector Phoenix Barcode Logo."""
import json, re, struct, io, os
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
with open(os.path.join(ROOT, 'com.phoenixcode.barcode/client/js/phoenix-logo.js'), 'r') as f:
    src = f.read()

shapes = json.loads(re.search(r'var SHAPES = (\[.*?\]);', src).group(1))
guards = json.loads(re.search(r'var GUARDS = (\[.*?\]);', src).group(1))

def render_app_icon(size):
    ss = 2
    S = size * ss
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Rounded macOS/Windows squircle obsidian tile
    margin = int(S * 0.06)
    rad = int(S * 0.22)
    draw.rounded_rectangle([margin, margin, S - margin, S - margin], radius=rad, fill=(20, 20, 25, 255), outline=(255, 108, 20, 140), width=max(2, S // 96))

    # Draw phoenix barcode mask
    pad = S * 0.16
    scale = (S - 2 * pad) / 236.0
    mask = Image.new('L', (S, S), 0)
    mdraw = ImageDraw.Draw(mask)
    for poly in shapes + guards:
        pts = [(pad + (x - 2) * scale, pad + (y - 2) * scale) for x, y in poly]
        mdraw.polygon(pts, fill=255)

    # Fiery bottom-to-top vertical gradient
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

    img.paste(grad, (0, 0), mask)
    return img.resize((size, size), Image.Resampling.LANCZOS)

# Build real Apple ICNS binary (PNG-encoded modern chunks: ic07=128, ic08=256, ic09=512)
chunks = []
for code, sz in [(b'ic07', 128), (b'ic08', 256), (b'ic09', 512)]:
    im = render_app_icon(sz)
    buf = io.BytesIO()
    im.save(buf, format='PNG')
    data = buf.getvalue()
    chunks.append(code + struct.pack('>I', len(data) + 8) + data)

body = b''.join(chunks)
icns_bytes = b'icns' + struct.pack('>I', len(body) + 8) + body

icns_path = os.path.join(ROOT, 'assets/PhoenixCode.icns')
with open(icns_path, 'wb') as f:
    f.write(icns_bytes)

# Also save Windows .ico & high-res PNG icon
icon_256 = render_app_icon(256)
icon_256.save(os.path.join(ROOT, 'assets/PhoenixCode.ico'), format='ICO', sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
icon_256.save(os.path.join(ROOT, 'assets/PhoenixCode-icon-256.png'), format='PNG')
print('Generated PhoenixCode.icns, PhoenixCode.ico, and PhoenixCode-icon-256.png!')
