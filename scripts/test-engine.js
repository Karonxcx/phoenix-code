#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const extJsDir = path.join(root, 'com.phoenixcode.barcode/client/js');

// 1. Load offline extension scripts in browser-like global sandbox
const bwipjs = require('bwip-js');
global.bwipjs = bwipjs;
require(path.join(extJsDir, 'phoenix-logo.js'));
require(path.join(extJsDir, 'symbologies.js'));
require(path.join(extJsDir, 'vector-engine.js'));

const catalog = global.PhoenixSymbologies.buildCatalog();
console.log(`=== Testing all ${catalog.length} symbologies (Vector IR + SVG + EPS) ===`);

let passed = 0;
const failures = [];

for (const sym of catalog) {
  try {
    const ir = global.PhoenixVectorEngine.generateVectorBarcode({
      bcid: sym.bcid,
      symName: sym.name,
      is2D: sym.is2D,
      designerQR: !!sym.supportsDesignerQR,
      extraOpts: sym.extraOpts,
      text: sym.example,
      widthValue: sym.defaultWidthMm,
      unit: 'mm',
      barHeightMm: sym.defaultHeightMm,
      includeText: sym.hasText,
      textMode: 'outlines',
      barColor: { mode: 'k100' },
      qrDotStyle: 'rounded',
      qrEyeStyle: 'leaf',
      qrLogo: 'phoenix-fire',
      eclevel: 'H'
    });
    const svg = global.PhoenixVectorEngine.irToSVG(ir, { physicalSize: true });
    const eps = global.PhoenixVectorEngine.irToEPS(ir);

    const shapeTotal =
      ir.rects.length +
      ir.compoundPolys.length +
      ir.compoundEllipses.length +
      ir.bezierGroups.length;

    if (shapeTotal === 0) throw new Error('Zero vector primitives generated');
    if (!svg.includes('<svg') || !svg.includes('</svg>')) throw new Error('Invalid SVG');
    if (!eps.startsWith('%!PS-Adobe-3.0 EPSF-3.0') || !eps.includes('%%EOF')) throw new Error('Invalid EPS');
    passed++;
  } catch (err) {
    failures.push({ bcid: sym.bcid, error: err.message });
  }
}

console.log(`Symbologies passed: ${passed}/${catalog.length}`);
if (failures.length) {
  console.error('FAILURES:', failures);
  process.exit(1);
}

// 2. Test all Designer QR permutations + templates
const dotStyles = ['square', 'rounded', 'dots', 'diamond', 'vertical'];
const eyeStyles = ['square', 'rounded', 'circle', 'leaf'];
const logos = ['none', 'phoenix-fire', 'phoenix-mono'];
let qrCombos = 0;

for (const d of dotStyles) {
  for (const e of eyeStyles) {
    for (const l of logos) {
      const ir = global.PhoenixVectorEngine.generateVectorBarcode({
        bcid: 'qrcode',
        symName: 'QR Code',
        is2D: true,
        designerQR: true,
        text: 'https://phoenixcode.studio',
        widthValue: 40,
        unit: 'mm',
        qrDotStyle: d,
        qrEyeStyle: e,
        qrLogo: l,
        useEyeColor: true,
        eyeColor: { mode: 'rgb', hex: '#F24405' },
        barColor: { mode: 'k100' },
        includeBackground: true
      });
      // Illustrator uses nonzero winding for compound paths, unlike SVG's
      // explicit even-odd fill. Every finder eye must therefore contain a
      // separate white knockout shape in the exported vector IR.
      const whiteKnockouts = e === 'square'
        ? ir.rects.filter(x => x[4] === '#FFFFFF').length
        : e === 'circle'
          ? ir.compoundEllipses.filter(x => x.role === '#FFFFFF').length
          : ir.bezierGroups.filter(x => x.role === '#FFFFFF').length;
      if (whiteKnockouts !== 3) {
        throw new Error(`QR finder knockout regression: ${d}/${e}/${l} has ${whiteKnockouts}/3 white centers`);
      }

      const svg = global.PhoenixVectorEngine.irToSVG(ir);
      const eps = global.PhoenixVectorEngine.irToEPS(ir);
      if (!svg.includes('<svg') || !eps.includes('%%EOF')) {
        throw new Error(`QR combo failed: ${d}/${e}/${l}`);
      }
      qrCombos++;
    }
  }
}
console.log(`Designer QR permutations passed: ${qrCombos}/${dotStyles.length * eyeStyles.length * logos.length}`);

for (const tpl of global.PhoenixSymbologies.QR_TEMPLATES) {
  const defaults = {};
  for (const f of tpl.fields) defaults[f.id] = f.value;
  const payload = tpl.build(defaults);
  const ir = global.PhoenixVectorEngine.generateVectorBarcode({
    bcid: 'qrcode', designerQR: true, is2D: true, text: payload, widthValue: 35, unit: 'mm'
  });
  if (!ir.rects.length && !ir.compoundPolys.length) throw new Error(`Template failed: ${tpl.id}`);
}
console.log(`QR structured templates passed: ${global.PhoenixSymbologies.QR_TEMPLATES.length}/${global.PhoenixSymbologies.QR_TEMPLATES.length}`);

// 3. Test Adobe Illustrator ExtendScript ES3 purity & mock DOM execution!
const jsxPath = path.join(root, 'com.phoenixcode.barcode/host/index.jsx');
const jsxSrc = fs.readFileSync(jsxPath, 'utf8');

// Check for disallowed ES6+ constructs in ExtendScript ES3
const es6Violations = [];
const lines = jsxSrc.split('\n');
lines.forEach((line, idx) => {
  const stripped = line.replace(/\/\/.*$/, '').replace(/'[^']*'/g, '').replace(/"[^"]*"/g, '');
  if (/\b(const|let)\s+/.test(stripped)) es6Violations.push(`Line ${idx + 1}: const/let`);
  if (/=>/.test(stripped)) es6Violations.push(`Line ${idx + 1}: arrow function`);
  if (/`/.test(stripped)) es6Violations.push(`Line ${idx + 1}: template literal`);
});
if (es6Violations.length) {
  console.error('ES3 VIOLATIONS in host/index.jsx:', es6Violations);
  process.exit(1);
}
console.log('host/index.jsx ES3 syntax purity check: PASS');

// Mock Illustrator DOM to execute host/index.jsx end-to-end!
function createMockContainer() {
  const container = {
    name: '',
    clipped: false,
    selected: false,
    _items: [],
    zOrder: () => {},
    groupItems: {
      add: () => {
        const g = createMockContainer();
        container._items.push(g);
        return g;
      }
    },
    compoundPathItems: {
      add: () => {
        const cp = createMockContainer();
        container._items.push(cp);
        return cp;
      }
    },
    pathItems: {
      add: () => {
        const p = {
          closed: false, filled: false, stroked: false, fillColor: null,
          _pts: [],
          setEntirePath: (pts) => { p._pts = pts; },
          pathPoints: {
            add: () => {
              const pt = { anchor: null, leftDirection: null, rightDirection: null, pointType: null };
              p._pts.push(pt);
              return pt;
            }
          }
        };
        container._items.push(p);
        return p;
      },
      rectangle: (top, left, w, h) => {
        const p = { top, left, w, h, filled: false, stroked: false, fillColor: null };
        container._items.push(p);
        return p;
      }
    },
    textFrames: {
      pointText: (pos) => {
        const tf = {
          pos, contents: '',
          textRange: { characterAttributes: { size: 10, fillColor: null, textFont: null } },
          rotate: () => {}
        };
        container._items.push(tf);
        return tf;
      }
    }
  };
  return container;
}

const mockLayers = [];
const mockDoc = {
  name: 'TestDoc.ai',
  documentColorSpace: 'CMYK',
  selection: null,
  artboards: Object.assign([{ artboardRect: [0, 841.89, 595.28, 0] }], {
    getActiveArtboardIndex: () => 0
  }),
  layers: Object.assign(mockLayers, {
    add: () => {
      const l = createMockContainer();
      l.locked = false; l.visible = true;
      mockLayers.push(l);
      return l;
    }
  }),
  swatches: [],
  spots: {
    _map: {},
    getByName: (n) => { if (!mockDoc.spots._map[n]) throw new Error('missing'); return mockDoc.spots._map[n]; },
    add: () => { const s = { name: '', colorType: null, color: null }; return s; }
  },
  gradients: {
    _map: {},
    getByName: (n) => { if (!mockDoc.gradients._map[n]) throw new Error('missing'); return mockDoc.gradients._map[n]; },
    add: () => {
      const stops = [{}, {}];
      const g = {
        name: '', type: null,
        gradientStops: Object.assign(stops, { add: () => { const st = {}; stops.push(st); return st; } })
      };
      return g;
    }
  }
};

const sandbox = {
  $: { global: {} },
  app: {
    version: '29.2.0',
    documents: [mockDoc],
    activeDocument: mockDoc,
    textFonts: Object.assign([{ name: 'OCRB' }], { getByName: () => ({ name: 'OCRB' }) }),
    redraw: () => {}
  },
  DocumentColorSpace: { CMYK: 'CMYK', RGB: 'RGB' },
  ColorModel: { SPOT: 'SPOT', REGISTRATION: 'REGISTRATION' },
  GradientType: { LINEAR: 'LINEAR' },
  PointType: { SMOOTH: 'SMOOTH', CORNER: 'CORNER' },
  ZOrderMethod: { BRINGTOFRONT: 'BRINGTOFRONT' },
  Transformation: { ORIGIN: 'ORIGIN' },
  CMYKColor: function () { this.typename = 'CMYKColor'; },
  RGBColor: function () { this.typename = 'RGBColor'; },
  SpotColor: function () {},
  GradientColor: function () {},
  DocumentPreset: function () {},
  RulerUnits: { Millimeters: 'mm' }
};

// Strip #target directive for Node VM simulation
vm.runInNewContext(jsxSrc.replace(/^#target.*$/m, ''), sandbox);
const host = sandbox.$.global.PhoenixCodeHost;

const infoRes = JSON.parse(host.getHostInfo());
if (!infoRes.ok || infoRes.docName !== 'TestDoc.ai') throw new Error('getHostInfo failed');

// Insert EAN-13 (1D + outlined Bezier text + overprint + border), Designer QR, MaxiCode, Swiss QR, fitSelection, and Phoenix Logo!
const testCases = [
  { name: 'EAN-13 Outlined + Overprint', cfg: { bcid: 'ean13', symName: 'EAN-13', text: '3760123456784', widthValue: 37.29, unit: 'mm', magnification: 100, barHeightMm: 22, includeText: true, textMode: 'outlines', barColor: { mode: 'k100' }, mergeCompound: true, overprintFill: true } },
  { name: 'EAN-13 Live Text + Border + AltText', cfg: { bcid: 'ean13', symName: 'EAN-13', text: '3760123456784', widthValue: 37.29, unit: 'mm', barHeightMm: 22, includeText: true, textMode: 'live', showBorder: true, borderWidth: 3, barColor: { mode: 'spot', hex: '#1E3A8A', spotName: 'PANTONE 287 C' } } },
  { name: 'Code 128 AltText Above + FitSelection', cfg: { bcid: 'code128', symName: 'Code 128', text: 'PHOENIX-2026', altText: 'REF PHOENIX', textYAlign: 'above', widthValue: 50, unit: 'mm', barHeightMm: 16, includeText: true, placement: 'fitSelection', overprintFill: true } },
  { name: 'Designer QR + Phoenix Logo', cfg: { bcid: 'qrcode', symName: 'QR Code', is2D: true, designerQR: true, text: 'https://phoenixcode.studio', widthValue: 40, unit: 'mm', qrDotStyle: 'rounded', qrEyeStyle: 'leaf', qrLogo: 'phoenix-fire', useEyeColor: true, eyeColor: { mode: 'rgb', hex: '#F24405' }, includeBackground: true, overprintFill: true } },
  { name: 'MaxiCode (Hexagons + Rings)', cfg: { bcid: 'maxicode', symName: 'MaxiCode', is2D: true, text: catalog.find(s => s.bcid === 'maxicode').example, extraOpts: { mode: 2, parse: true }, widthValue: 28, unit: 'mm' } },
  { name: 'Swiss QR (Clipped Cross)', cfg: { bcid: 'swissqrcode', symName: 'Swiss QR', is2D: true, text: catalog.find(s => s.bcid === 'swissqrcode').example, widthValue: 46, unit: 'mm' } }
];

// Give mockDoc a selection box to exercise fitSelection
mockDoc.selection = [{ geometricBounds: [50, 500, 250, 420] }];

for (const tc of testCases) {
  const ir = global.PhoenixVectorEngine.generateVectorBarcode(tc.cfg);
  const res = JSON.parse(host.insertBarcode(JSON.stringify(ir)));
  if (!res.ok) throw new Error(`Host insertBarcode failed for ${tc.name}: ${res.error}`);
}

function collectIllustratorItems(container, out) {
  if (!container) return;
  if (container._items) {
    for (const item of container._items) {
      out.push(item);
      collectIllustratorItems(item, out);
    }
  }
}
const insertedItems = [];
collectIllustratorItems({ _items: mockLayers }, insertedItems);
const whiteOverprints = insertedItems.filter(item => {
  const c = item.fillColor;
  return item.fillOverprint === true && c && (
    (c.typename === 'CMYKColor' && Number(c.cyan) === 0 && Number(c.magenta) === 0 &&
      Number(c.yellow) === 0 && Number(c.black) === 0) ||
    (c.typename === 'RGBColor' && Number(c.red) === 255 && Number(c.green) === 255 && Number(c.blue) === 255)
  );
});
if (whiteOverprints.length) {
  throw new Error('White QR knockout paths must never use overprint.');
}

// Test all Packaging Presets
const presets = global.PhoenixSymbologies.PACKAGING_PRESETS;
for (const p of presets) {
  const sym = catalog.find(s => s.bcid === p.bcid);
  const ir = global.PhoenixVectorEngine.generateVectorBarcode({
    bcid: sym.bcid, symName: sym.name, is2D: sym.is2D, designerQR: !!sym.supportsDesignerQR,
    extraOpts: sym.extraOpts, text: sym.example, widthValue: p.width, unit: p.unit || 'mm',
    barHeightMm: p.barHeight || sym.defaultHeightMm, includeText: p.includeText,
    showBorder: p.showBorder, borderWidth: p.borderWidth, overprintFill: p.overprint,
    qrDotStyle: p.qrDotStyle, qrEyeStyle: p.qrEyeStyle, qrLogo: p.qrLogo, eclevel: p.eclevel
  });
  if (!ir || !ir.targetWidthMm) throw new Error(`Preset failed: ${p.id}`);
}
console.log(`Packaging & GS1 presets passed: ${presets.length}/${presets.length}`);

// Test Batch Grid
const batchItems = ['PHX-001', 'PHX-002', 'PHX-003', 'PHX-004'].map(code =>
  global.PhoenixVectorEngine.generateVectorBarcode({ bcid: 'code128', symName: 'Code 128', text: code, widthValue: 45, unit: 'mm', barHeightMm: 15, includeText: true })
);
const batchRes = JSON.parse(host.insertBatch(JSON.stringify({ items: batchItems, cols: 2, gapXMm: 8, gapYMm: 8 })));
if (!batchRes.ok || batchRes.inserted !== 4) throw new Error('insertBatch failed: ' + JSON.stringify(batchRes));

// Test Phoenix Logo native Illustrator vector insertion + EPS export
const logoPayload = global.PhoenixLogo.buildIllustratorVectorPayload({ widthMm: 60, colorMode: 'fire', includeGuards: true });
const logoRes = JSON.parse(host.insertPhoenixLogo(JSON.stringify(logoPayload)));
if (!logoRes.ok) throw new Error('insertPhoenixLogo failed: ' + JSON.stringify(logoRes));
const logoEps = global.PhoenixVectorEngine.logoToEPS(logoPayload);
if (!logoEps.startsWith('%!PS-Adobe-3.0 EPSF-3.0') || !logoEps.includes('eofill')) throw new Error('logoToEPS failed');

console.log('Illustrator ExtendScript mock DOM execution (all 6 barcode types + presets + batch + Phoenix logo + EPS): PASS');
console.log('=== ALL TESTS PASSED 100% ===');
