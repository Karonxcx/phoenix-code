#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

function sampleCubic(p0, p1, p2, p3, steps = 20) {
  const pts = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
    const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
    pts.push([x, y]);
  }
  return pts;
}

function buildCurvePoly(start, segments) {
  const pts = [start];
  let cur = start;
  for (const seg of segments) {
    if (seg.type === 'L') {
      pts.push(seg.p);
      cur = seg.p;
    } else if (seg.type === 'C') {
      pts.push(...sampleCubic(cur, seg.c1, seg.c2, seg.p, seg.steps || 20));
      cur = seg.p;
    }
  }
  return pts;
}

function mirrorX(poly, cx = 120) {
  return poly.map(([x, y]) => [2 * cx - x, y]).reverse();
}

function clipHalfPlane(poly, keepFn, intersectFn) {
  if (!poly || poly.length < 3) return [];
  const out = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const curr = poly[i];
    const prev = poly[(i + n - 1) % n];
    const currIn = keepFn(curr);
    const prevIn = keepFn(prev);
    if (currIn) {
      if (!prevIn) out.push(intersectFn(prev, curr));
      out.push(curr);
    } else if (prevIn) {
      out.push(intersectFn(prev, curr));
    }
  }
  return out;
}

function intersectVertical(p1, p2, xLine) {
  const dx = p2[0] - p1[0];
  if (Math.abs(dx) < 1e-9) return [xLine, p1[1]];
  const t = (xLine - p1[0]) / dx;
  return [xLine, p1[1] + t * (p2[1] - p1[1])];
}

function clipToVerticalStrip(poly, x0, x1) {
  let res = clipHalfPlane(poly, p => p[0] >= x0 - 1e-7, (a, b) => intersectVertical(a, b, x0));
  res = clipHalfPlane(res, p => p[0] <= x1 + 1e-7, (a, b) => intersectVertical(a, b, x1));
  if (res.length < 3) return [];
  let area = 0;
  for (let i = 0; i < res.length; i++) {
    const a = res[i], b = res[(i + 1) % res.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  if (Math.abs(area) * 0.5 < 1.0) return [];
  return res.map(([x, y]) => [Number(x.toFixed(2)), Number(y.toFixed(2))]);
}

// --- REFINED MAJESTIC PHOENIX ANATOMY (ViewBox 0 0 240 240, Center X = 120) ---

// 1. Left Wing — Upper Primary Sweeping Wing (dramatic upward curved arch + 4 sculpted flame pinions)
const leftWingUpper = buildCurvePoly([107, 102], [
  // Sweeping leading edge rising in an S-arch to sharp high wingtip
  { type: 'C', c1: [84, 72], c2: [48, 32], p: [10, 22], steps: 26 },
  // Primary Pinion 1 (sharp outward feather tip curving inward)
  { type: 'C', c1: [16, 44], c2: [30, 62], p: [50, 74], steps: 14 },
  { type: 'L', p: [20, 60] },
  // Primary Pinion 2
  { type: 'C', c1: [27, 78], c2: [42, 92], p: [62, 101], steps: 14 },
  { type: 'L', p: [32, 90] },
  // Primary Pinion 3
  { type: 'C', c1: [42, 107], c2: [58, 118], p: [78, 123], steps: 14 },
  { type: 'L', p: [48, 116] },
  // Inner trailing sweep smoothly joining shoulder
  { type: 'C', c1: [64, 128], c2: [86, 132], p: [107, 130], steps: 14 },
  { type: 'L', p: [107, 102] }
]);

// 2. Left Wing — Lower Secondary Flame Covert Feather
const leftWingLower = buildCurvePoly([104, 136], [
  { type: 'C', c1: [82, 139], c2: [58, 134], p: [40, 124], steps: 18 },
  { type: 'C', c1: [52, 146], c2: [74, 159], p: [100, 158], steps: 18 },
  { type: 'L', p: [104, 136] }
]);

// 3. Right Wing (exact heraldic mirror)
const rightWingUpper = mirrorX(leftWingUpper, 120);
const rightWingLower = mirrorX(leftWingLower, 120);

// 4. Center Torso, Proud S-Curved Raptor Neck & Fierce Hooked Phoenix Head
const bodyAndHead = buildCurvePoly([110, 156], [
  // Sculpted left chest curve
  { type: 'C', c1: [103, 134], c2: [104, 110], p: [111, 90], steps: 16 },
  // Muscular arched back of neck curving up to crown
  { type: 'C', c1: [114, 78], c2: [111, 66], p: [113, 56], steps: 14 },
  // Sleek raptor crown curving forward
  { type: 'C', c1: [116, 47], c2: [126, 45], p: [134, 51], steps: 12 },
  // Sharp hooked phoenix beak (curving slightly downward at fierce tip!)
  { type: 'C', c1: [142, 52], c2: [148, 56], p: [150, 63], steps: 10 },
  { type: 'C', c1: [144, 60], c2: [139, 60], p: [134, 64], steps: 10 },
  // Regal arched throat sweeping down into broad proud chest
  { type: 'C', c1: [128, 72], c2: [128, 82], p: [131, 94], steps: 14 },
  { type: 'C', c1: [137, 114], c2: [137, 136], p: [130, 156], steps: 16 },
  // Sharp V-keel at base of torso
  { type: 'L', p: [120, 168] },
  { type: 'L', p: [110, 156] }
]);

// 5. Three Graceful Swept-Back Flame Crest Plumes (flowing back & gently arched, NOT vertical horns!)
const crestMain = buildCurvePoly([119, 48], [
  { type: 'C', c1: [109, 41], c2: [96, 36], p: [82, 37], steps: 14 },
  { type: 'C', c1: [95, 42], c2: [106, 47], p: [114, 54], steps: 14 },
  { type: 'L', p: [119, 48] }
]);

const crestUpper = buildCurvePoly([123, 47], [
  { type: 'C', c1: [114, 37], c2: [104, 28], p: [90, 24], steps: 14 },
  { type: 'C', c1: [103, 32], c2: [112, 39], p: [118, 49], steps: 14 },
  { type: 'L', p: [123, 47] }
]);

const crestLower = buildCurvePoly([114, 57], [
  { type: 'C', c1: [105, 53], c2: [95, 51], p: [85, 53], steps: 12 },
  { type: 'C', c1: [96, 56], c2: [105, 59], p: [113, 63], steps: 12 },
  { type: 'L', p: [114, 57] }
]);

// 6. Flowing Flame Tail (3 sinuous tapered feathers: central flame spear + sweeping left/right ribbons)
const tailCenter = buildCurvePoly([114, 164], [
  { type: 'C', c1: [111, 182], c2: [114, 202], p: [120, 224], steps: 18 },
  { type: 'C', c1: [126, 202], c2: [129, 182], p: [126, 164], steps: 18 },
  { type: 'L', p: [114, 164] }
]);

const tailLeft = buildCurvePoly([108, 158], [
  { type: 'C', c1: [96, 174], c2: [84, 192], p: [70, 210], steps: 18 },
  { type: 'C', c1: [87, 203], c2: [100, 188], p: [110, 170], steps: 18 },
  { type: 'L', p: [108, 158] }
]);

const tailRight = mirrorX(tailLeft, 120);

const allPolygons = [
  { part: 'wing-l-upper', poly: leftWingUpper },
  { part: 'wing-l-lower', poly: leftWingLower },
  { part: 'wing-r-upper', poly: rightWingUpper },
  { part: 'wing-r-lower', poly: rightWingLower },
  { part: 'crest-upper', poly: crestUpper },
  { part: 'crest-main', poly: crestMain },
  { part: 'crest-lower', poly: crestLower },
  { part: 'body-head', poly: bodyAndHead },
  { part: 'tail-l', poly: tailLeft },
  { part: 'tail-c', poly: tailCenter },
  { part: 'tail-r', poly: tailRight }
];

// Authentic EAN / Code-128 rhythmic vertical barcode grid centered at x = 120
// Every vertical bar & gutter aligns on ONE master grid (including the subtle barcode base bars!)
const halfPattern = [
  [2.2, 2.2], [4.8, 2.1], [2.3, 2.3], [5.4, 2.1], [2.1, 2.2],
  [3.8, 2.3], [2.2, 2.0], [5.0, 2.3], [2.6, 2.2], [4.2, 2.2],
  [2.2, 2.3], [5.5, 2.2], [2.4, 2.1], [3.9, 2.2], [2.1, 2.2],
  [4.8, 2.1], [2.5, 2.2], [3.6, 2.2], [2.4, 2.0]
];

const bars = [];
const spineHalf = 2.4;
bars.push([120 - spineHalf, 120 + spineHalf]);

let cursorR = 120 + spineHalf + 2.1;
let cursorL = 120 - spineHalf - 2.1;
for (const [w, gap] of halfPattern) {
  if (cursorR + w <= 232) bars.push([cursorR, cursorR + w]);
  if (cursorL - w >= 8) bars.unshift([cursorL - w, cursorL]);
  cursorR += w + gap;
  cursorL -= w + gap;
}

const slicedShapes = [];
for (let bi = 0; bi < bars.length; bi++) {
  const [x0, x1] = bars[bi];
  for (const item of allPolygons) {
    const clipped = clipToVerticalStrip(item.poly, x0, x1);
    if (clipped.length >= 3) {
      slicedShapes.push({
        barIndex: bi,
        part: item.part,
        pts: clipped
      });
    }
  }
}

// Grid-locked subtle barcode footer guard ticks using the EXACT same `bars` x-coordinates!
// Pick 5 bars on left (around x=34..64) and 5 mirror bars on right (around x=176..206)
const guardTicks = [];
for (let bi = 0; bi < bars.length; bi++) {
  const [x0, x1] = bars[bi];
  const cx = (x0 + x1) * 0.5;
  const dist = Math.abs(cx - 120);
  if (dist >= 58 && dist <= 88) {
    const isOuterGuard = dist >= 78;
    const yTop = isOuterGuard ? 208 : 213;
    const yBot = 224;
    guardTicks.push({
      part: 'guard',
      pts: [
        [Number(x0.toFixed(2)), yTop],
        [Number(x1.toFixed(2)), yTop],
        [Number(x1.toFixed(2)), yBot],
        [Number(x0.toFixed(2)), yBot]
      ]
    });
  }
}

// Piercing fierce angled raptor eye cutout inside the head bar around x=126..131, y=54
const eyeCutout = [[124.8, 55.2], [128.4, 53.0], [131.6, 55.4], [127.8, 56.9]];

function shapesToPathD(shapes) {
  return shapes.map(s => {
    const p = s.pts;
    return 'M' + p[0][0] + ' ' + p[0][1] +
      p.slice(1).map(pt => 'L' + pt[0] + ' ' + pt[1]).join('') + 'Z';
  }).join('');
}

const mainPathD = shapesToPathD(slicedShapes);
const guardPathD = shapesToPathD(guardTicks);
const eyeD = 'M' + eyeCutout[0][0] + ' ' + eyeCutout[0][1] + eyeCutout.slice(1).map(p => 'L' + p[0] + ' ' + p[1]).join('') + 'Z';

function buildColorSVG() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="512" height="512">
  <defs>
    <linearGradient id="phoenixFire" x1="50%" y1="100%" x2="50%" y2="0%">
      <stop offset="0%" stop-color="#C81912"/>
      <stop offset="32%" stop-color="#F24405"/>
      <stop offset="68%" stop-color="#FF8C00"/>
      <stop offset="100%" stop-color="#FFD84D"/>
    </linearGradient>
    <linearGradient id="phoenixGuard" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#C81912"/>
      <stop offset="100%" stop-color="#FF6A00"/>
    </linearGradient>
  </defs>
  <g id="phoenix-barcode-emblem">
    <path d="${mainPathD} ${eyeD}" fill="url(#phoenixFire)" fill-rule="evenodd"/>
    <path d="${guardPathD}" fill="url(#phoenixGuard)" opacity="0.88"/>
  </g>
</svg>
`;
}

function buildMonoSVG(color = '#000000', bg = '') {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="512" height="512">
  ${bg ? `<rect width="240" height="240" fill="${bg}"/>` : ''}
  <g id="phoenix-barcode-emblem-mono">
    <path d="${mainPathD} ${eyeD}" fill="${color}" fill-rule="evenodd"/>
    <path d="${guardPathD}" fill="${color}"/>
  </g>
</svg>
`;
}

function buildBadgeSVG() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 330" width="760" height="660">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#15151A"/>
      <stop offset="100%" stop-color="#0A0A0D"/>
    </linearGradient>
    <radialGradient id="emberGlow" cx="50%" cy="42%" r="42%">
      <stop offset="0%" stop-color="#FF5E00" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#FF5E00" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="phoenixFire" x1="50%" y1="100%" x2="50%" y2="0%">
      <stop offset="0%" stop-color="#C81912"/>
      <stop offset="32%" stop-color="#F24405"/>
      <stop offset="68%" stop-color="#FF8C00"/>
      <stop offset="100%" stop-color="#FFD84D"/>
    </linearGradient>
    <linearGradient id="textFire" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="62%" stop-color="#FFEAD0"/>
      <stop offset="100%" stop-color="#FF9B26"/>
    </linearGradient>
  </defs>
  <rect width="380" height="330" rx="24" fill="url(#bgGrad)"/>
  <rect width="380" height="330" rx="24" fill="url(#emberGlow)"/>
  <rect x="8" y="8" width="364" height="314" rx="18" fill="none" stroke="#FF6B00" stroke-opacity="0.22" stroke-width="1.2"/>
  <g transform="translate(70, 14)">
    <path d="${mainPathD} ${eyeD}" fill="url(#phoenixFire)" fill-rule="evenodd"/>
    <path d="${guardPathD}" fill="url(#phoenixFire)" opacity="0.86"/>
  </g>
  <text x="190" y="280" text-anchor="middle" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-weight="800" font-size="29" letter-spacing="6.5" fill="url(#textFire)">PHOENIX CODE</text>
  <text x="190" y="303" text-anchor="middle" font-family="'Courier New', monospace" font-weight="600" font-size="10.5" letter-spacing="3.5" fill="#9A9AA8">VECTOR BARCODE &amp; QR STUDIO</text>
</svg>
`;
}

// Compact icon SVG for 23x23 / 46x46 Adobe Illustrator CEP panel tab icons (fewer thicker bars so crisp at tiny sizes!)
function buildMiniIconSVG(colorMode) {
  // Use slightly wider bars so at 23x23px it stays ultra sharp!
  const miniBars = [];
  const wPattern = [4.5, 8.5, 5.0, 9.5, 4.5, 8.5, 5.5, 8.5, 5.0];
  const gap = 3.8;
  miniBars.push([120 - 4.2, 120 + 4.2]);
  let r = 120 + 4.2 + gap;
  let l = 120 - 4.2 - gap;
  for (const w of wPattern) {
    if (r + w <= 232) miniBars.push([r, r + w]);
    if (l - w >= 8) miniBars.unshift([l - w, l]);
    r += w + gap;
    l -= w + gap;
  }
  const miniPolys = [];
  for (const [x0, x1] of miniBars) {
    for (const item of allPolygons) {
      const c = clipToVerticalStrip(item.poly, x0, x1);
      if (c.length >= 3) miniPolys.push({ pts: c });
    }
  }
  const d = shapesToPathD(miniPolys);
  let fill = '#F0F0F2';
  let defs = '';
  if (colorMode === 'fire') {
    defs = `<defs><linearGradient id="g" x1="50%" y1="100%" x2="50%" y2="0%"><stop offset="0%" stop-color="#E0280A"/><stop offset="55%" stop-color="#FF7A00"/><stop offset="100%" stop-color="#FFD84D"/></linearGradient></defs>`;
    fill = 'url(#g)';
  } else if (colorMode === 'dark') {
    fill = '#2B2B2F';
  } else if (colorMode === 'light') {
    fill = '#E6E6EA';
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 14 228 216" width="46" height="46">
  ${defs}
  <path d="${d}" fill="${fill}" fill-rule="evenodd"/>
</svg>`;
}

const root = path.resolve(__dirname, '..');
fs.writeFileSync(path.join(root, 'assets/phoenix-code-logo-color.svg'), buildColorSVG(), 'utf8');
fs.writeFileSync(path.join(root, 'assets/phoenix-code-logo-mono.svg'), buildMonoSVG('#000000'), 'utf8');
fs.writeFileSync(path.join(root, 'assets/phoenix-code-logo-badge.svg'), buildBadgeSVG(), 'utf8');
fs.writeFileSync(path.join(root, 'com.phoenixcode.barcode/client/assets/phoenix-logo.svg'), buildColorSVG(), 'utf8');
fs.writeFileSync(path.join(root, 'com.phoenixcode.barcode/client/assets/phoenix-logo-mono.svg'), buildMonoSVG('#000000'), 'utf8');

// Temporary mini icon SVGs for crisp PNG rasterization
fs.writeFileSync('/tmp/phx_icon_normal.svg', buildMiniIconSVG('dark'), 'utf8');
fs.writeFileSync('/tmp/phx_icon_rollover.svg', buildMiniIconSVG('fire'), 'utf8');
fs.writeFileSync('/tmp/phx_icon_dark_normal.svg', buildMiniIconSVG('light'), 'utf8');
fs.writeFileSync('/tmp/phx_icon_dark_rollover.svg', buildMiniIconSVG('fire'), 'utf8');
fs.writeFileSync('/tmp/phx_mono_preview.svg', buildMonoSVG('#111114', '#FFFFFF'), 'utf8');

const jsOut = `/* Phoenix Code — Master Vector Barcode Phoenix Logo Geometry (100% Pure Vector) */
(function (global) {
  'use strict';

  var SHAPES = ${JSON.stringify(slicedShapes.map(s => s.pts))};
  var GUARDS = ${JSON.stringify(guardTicks.map(s => s.pts))};
  var EYE = ${JSON.stringify(eyeCutout)};

  function polyToPath(pts) {
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      d += 'L' + pts[i][0] + ' ' + pts[i][1];
    }
    return d + 'Z';
  }

  function getFullPathD(includeGuards) {
    var parts = [];
    for (var i = 0; i < SHAPES.length; i++) parts.push(polyToPath(SHAPES[i]));
    parts.push(polyToPath(EYE));
    if (includeGuards !== false) {
      for (var j = 0; j < GUARDS.length; j++) parts.push(polyToPath(GUARDS[j]));
    }
    return parts.join('');
  }

  function buildSVG(options) {
    options = options || {};
    var mode = options.mode || 'color'; // 'color' | 'mono' | 'white'
    var size = options.size || 240;
    var includeGuards = options.includeGuards !== false;
    var idSuffix = options.idSuffix || 'phx';
    var mainD = [];
    for (var i = 0; i < SHAPES.length; i++) mainD.push(polyToPath(SHAPES[i]));
    mainD.push(polyToPath(EYE));
    var guardD = [];
    if (includeGuards) {
      for (var j = 0; j < GUARDS.length; j++) guardD.push(polyToPath(GUARDS[j]));
    }

    if (mode === 'color') {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="' + size + '" height="' + size + '">' +
        '<defs>' +
          '<linearGradient id="phxFire_' + idSuffix + '" x1="50%" y1="100%" x2="50%" y2="0%">' +
            '<stop offset="0%" stop-color="#C81912"/>' +
            '<stop offset="32%" stop-color="#F24405"/>' +
            '<stop offset="68%" stop-color="#FF8C00"/>' +
            '<stop offset="100%" stop-color="#FFD84D"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<path d="' + mainD.join('') + '" fill="url(#phxFire_' + idSuffix + ')" fill-rule="evenodd"/>' +
        (guardD.length ? '<path d="' + guardD.join('') + '" fill="url(#phxFire_' + idSuffix + ')" opacity="0.86"/>' : '') +
      '</svg>';
    }
    var fill = mode === 'white' ? '#FFFFFF' : (options.color || '#000000');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="' + size + '" height="' + size + '">' +
      '<path d="' + mainD.join('') + '" fill="' + fill + '" fill-rule="evenodd"/>' +
      (guardD.length ? '<path d="' + guardD.join('') + '" fill="' + fill + '"/>' : '') +
    '</svg>';
  }

  // Native Adobe Illustrator Vector Payload (all polygons + fiery vertical gradient stops)
  function buildIllustratorVectorPayload(options) {
    options = options || {};
    var widthMm = options.widthMm || 60;
    var colorMode = options.colorMode || 'fire'; // 'fire' | 'black' | 'custom'
    var scale = (widthMm * 2.834645669) / 240;
    var polygons = [];
    for (var i = 0; i < SHAPES.length; i++) {
      polygons.push(SHAPES[i]);
    }
    if (options.includeGuards !== false) {
      for (var j = 0; j < GUARDS.length; j++) {
        polygons.push(GUARDS[j]);
      }
    }
    return {
      kind: 'phoenix-logo',
      name: 'PhoenixCode_Logo',
      width: 240,
      height: 240,
      targetWidthPt: widthMm * 2.834645669,
      scalePt: scale,
      colorMode: colorMode,
      customColor: options.customColor || null,
      polygons: polygons,
      eyeCutout: EYE
    };
  }

  global.PhoenixLogo = {
    SHAPES: SHAPES,
    GUARDS: GUARDS,
    EYE: EYE,
    getFullPathD: getFullPathD,
    buildSVG: buildSVG,
    buildIllustratorVectorPayload: buildIllustratorVectorPayload
  };
})(typeof window !== 'undefined' ? window : globalThis);
`;

fs.writeFileSync(path.join(root, 'com.phoenixcode.barcode/client/js/phoenix-logo.js'), jsOut, 'utf8');
console.log('Generated refined Phoenix Barcode Vector Logo:', slicedShapes.length, 'bar polygons +', guardTicks.length, 'grid-locked guard ticks.');
