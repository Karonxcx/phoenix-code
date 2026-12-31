/* ============================================================================
 * Phoenix Code v1.2.0 — Adobe Illustrator ExtendScript Native Vector Engine (ES3)
 * Developed by AMRANI Hani (@Karonxcx) — https://github.com/Karonxcx/phoenix-code
 * Generates 100% pure editable Adobe Illustrator vector paths (PathItem,
 * CompoundPathItem, Bezier curves, CMYK/RGB/Spot/Gradient colors, Live Text).
 * Compatible with Adobe Illustrator CC 2019 – 2027+ (CEP 9–12).
 * ============================================================================ */

#target illustrator

$.global.PhoenixCodeHost = (function () {
    var MM_TO_PT = 72 / 25.4;
    var KAPPA = 0.5522847498;

    // --- Minimal safe ES3 JSON serializer & parser ---
    function escStr(s) {
        return '"' + String(s)
            .replace(/\\/g, '\\\\')
            .replace(/"/g, '\\"')
            .replace(/\r/g, '\\r')
            .replace(/\n/g, '\\n')
            .replace(/\t/g, '\\t') + '"';
    }

    function toJSON(val) {
        if (val === null || val === undefined) return 'null';
        var t = typeof val;
        if (t === 'number') return isFinite(val) ? String(val) : 'null';
        if (t === 'boolean') return val ? 'true' : 'false';
        if (t === 'string') return escStr(val);
        if (val instanceof Array) {
            var arr = [];
            for (var i = 0; i < val.length; i++) arr.push(toJSON(val[i]));
            return '[' + arr.join(',') + ']';
        }
        var pairs = [];
        for (var k in val) {
            if (val.hasOwnProperty(k)) {
                pairs.push(escStr(k) + ':' + toJSON(val[k]));
            }
        }
        return '{' + pairs.join(',') + '}';
    }

    function parseJSON(str) {
        if (str === null || str === undefined || typeof str !== 'string') return null;

        // Strict recursive-descent JSON parser (ExtendScript ES3 compatible).
        // Never evaluate payload text as JavaScript.
        var pos = 0;
        var len = str.length;

        function skipWhitespace() {
            while (pos < len) {
                var ch = str.charAt(pos);
                if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') pos++;
                else break;
            }
        }

        function parseString() {
            var out = '';
            if (str.charAt(pos) !== '"') throw new Error('Chaîne JSON attendue.');
            pos++;
            while (pos < len) {
                var ch = str.charAt(pos++);
                if (ch === '"') return out;
                if (ch === '\\') {
                    if (pos >= len) throw new Error('Échappement JSON incomplet.');
                    var esc = str.charAt(pos++);
                    if (esc === '"' || esc === '\\' || esc === '/') out += esc;
                    else if (esc === 'b') out += '\b';
                    else if (esc === 'f') out += '\f';
                    else if (esc === 'n') out += '\n';
                    else if (esc === 'r') out += '\r';
                    else if (esc === 't') out += '\t';
                    else if (esc === 'u') {
                        var hex = str.substr(pos, 4);
                        if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new Error('Séquence Unicode JSON invalide.');
                        out += String.fromCharCode(parseInt(hex, 16));
                        pos += 4;
                    } else throw new Error('Échappement JSON invalide.');
                } else {
                    if (ch.charCodeAt(0) < 32) throw new Error('Caractère de contrôle interdit dans une chaîne JSON.');
                    out += ch;
                }
            }
            throw new Error('Chaîne JSON non terminée.');
        }

        function parseNumber() {
            var rest = str.substring(pos);
            var match = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(rest);
            if (!match) throw new Error('Nombre JSON invalide.');
            pos += match[0].length;
            var value = Number(match[0]);
            if (!isFinite(value)) throw new Error('Nombre JSON hors limites.');
            return value;
        }

        function parseValue() {
            skipWhitespace();
            var ch = str.charAt(pos);
            if (ch === '"') return parseString();
            if (ch === '{') {
                pos++;
                var obj = {};
                skipWhitespace();
                if (str.charAt(pos) === '}') { pos++; return obj; }
                while (pos < len) {
                    skipWhitespace();
                    if (str.charAt(pos) !== '"') throw new Error('Clé JSON attendue.');
                    var key = parseString();
                    skipWhitespace();
                    if (str.charAt(pos++) !== ':') throw new Error('Deux-points JSON attendu.');
                    if (key === '__proto__') throw new Error('Clé JSON réservée.');
                    obj[key] = parseValue();
                    skipWhitespace();
                    var sep = str.charAt(pos++);
                    if (sep === '}') return obj;
                    if (sep !== ',') throw new Error('Séparateur JSON invalide.');
                }
                throw new Error('Objet JSON non terminé.');
            }
            if (ch === '[') {
                pos++;
                var arr = [];
                skipWhitespace();
                if (str.charAt(pos) === ']') { pos++; return arr; }
                while (pos < len) {
                    arr.push(parseValue());
                    skipWhitespace();
                    var arraySep = str.charAt(pos++);
                    if (arraySep === ']') return arr;
                    if (arraySep !== ',') throw new Error('Séparateur de tableau JSON invalide.');
                }
                throw new Error('Tableau JSON non terminé.');
            }
            if (str.substr(pos, 4) === 'true') { pos += 4; return true; }
            if (str.substr(pos, 5) === 'false') { pos += 5; return false; }
            if (str.substr(pos, 4) === 'null') { pos += 4; return null; }
            if (ch === '-' || (ch >= '0' && ch <= '9')) return parseNumber();
            throw new Error('Valeur JSON invalide à la position ' + pos + '.');
        }

        skipWhitespace();
        if (pos >= len) throw new Error('Payload JSON vide.');
        var result = parseValue();
        skipWhitespace();
        if (pos !== len) throw new Error('Données supplémentaires après le JSON.');
        return result;
    }

    function ok(data) {
        data = data || {};
        data.ok = true;
        return toJSON(data);
    }

    function fail(msg) {
        return toJSON({ ok: false, error: String(msg) });
    }

    // --- Ensure an active Illustrator document exists ---
    function ensureDocument(preferCMYK) {
        if (app.documents.length > 0) {
            return app.activeDocument;
        }
        var preset = new DocumentPreset();
        preset.units = RulerUnits.Millimeters;
        preset.width = 210 * MM_TO_PT;
        preset.height = 297 * MM_TO_PT;
        preset.colorMode = preferCMYK ? DocumentColorSpace.CMYK : DocumentColorSpace.RGB;
        return app.documents.addDocument('Print', preset);
    }

    function getTargetLayer(doc, createLayer, layerName) {
        if (!createLayer) {
            var act = doc.activeLayer;
            if (act && !act.locked && act.visible) return act;
        }
        var name = layerName || 'Phoenix Code';
        for (var i = 0; i < doc.layers.length; i++) {
            if (doc.layers[i].name === name) {
                var existing = doc.layers[i];
                existing.locked = false;
                existing.visible = true;
                return existing;
            }
        }
        var lyr = doc.layers.add();
        lyr.name = name;
        return lyr;
    }

    // --- Native Adobe Illustrator Color Factory ---
    function hexToRgbObj(hex) {
        var h = String(hex || '#000000').replace('#', '');
        if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
        var r = parseInt(h.substring(0, 2), 16);
        var g = parseInt(h.substring(2, 4), 16);
        var b = parseInt(h.substring(4, 6), 16);
        if (isNaN(r)) r = 0;
        if (isNaN(g)) g = 0;
        if (isNaN(b)) b = 0;
        return { r: r, g: g, b: b };
    }

    function makeAIColor(doc, spec, overrideHex) {
        spec = spec || { mode: 'cmyk', c: 0, m: 0, y: 0, k: 100 };

        // Override hex color (e.g. Ultracode multi-color or custom bar override)
        if (overrideHex && overrideHex.charAt(0) === '#' && overrideHex.toUpperCase() !== String(spec.hex || '').toUpperCase()) {
            var ov = hexToRgbObj(overrideHex);
            if (doc.documentColorSpace === DocumentColorSpace.CMYK) {
                var rn = ov.r / 255, gn = ov.g / 255, bn = ov.b / 255;
                var k = 1 - Math.max(rn, Math.max(gn, bn));
                var cm = new CMYKColor();
                if (k >= 0.999) {
                    cm.cyan = 0; cm.magenta = 0; cm.yellow = 0; cm.black = 100;
                } else {
                    cm.cyan = ((1 - rn - k) / (1 - k)) * 100;
                    cm.magenta = ((1 - gn - k) / (1 - k)) * 100;
                    cm.yellow = ((1 - bn - k) / (1 - k)) * 100;
                    cm.black = k * 100;
                }
                return cm;
            }
            var ro = new RGBColor();
            ro.red = ov.r; ro.green = ov.g; ro.blue = ov.b;
            return ro;
        }

        if (spec.mode === 'registration') {
            try {
                for (var s = 0; s < doc.swatches.length; s++) {
                    var sw = doc.swatches[s];
                    if (sw.color && sw.color.typename === 'SpotColor' && sw.color.spot.colorType === ColorModel.REGISTRATION) {
                        return sw.color;
                    }
                }
            } catch (eReg) {}
            var reg = new CMYKColor();
            reg.cyan = 100; reg.magenta = 100; reg.yellow = 100; reg.black = 100;
            return reg;
        }

        if (spec.mode === 'spot') {
            var spotName = spec.spotName || 'Phoenix Spot';
            var spotObj = null;
            try {
                spotObj = doc.spots.getByName(spotName);
            } catch (eSpot) {
                spotObj = doc.spots.add();
                spotObj.name = spotName;
                spotObj.colorType = ColorModel.SPOT;
                if (doc.documentColorSpace === DocumentColorSpace.CMYK) {
                    var sc = new CMYKColor();
                    sc.cyan = Number(spec.c) || 0;
                    sc.magenta = Number(spec.m) || 0;
                    sc.yellow = Number(spec.y) || 0;
                    sc.black = Number(spec.k) || 0;
                    spotObj.color = sc;
                } else {
                    var sr = new RGBColor();
                    sr.red = Number(spec.r) || 0;
                    sr.green = Number(spec.g) || 0;
                    sr.blue = Number(spec.b) || 0;
                    spotObj.color = sr;
                }
            }
            var spotColor = new SpotColor();
            spotColor.spot = spotObj;
            spotColor.tint = 100;
            return spotColor;
        }

        if (spec.mode === 'cmyk') {
            var cmyk = new CMYKColor();
            cmyk.cyan = Number(spec.c) || 0;
            cmyk.magenta = Number(spec.m) || 0;
            cmyk.yellow = Number(spec.y) || 0;
            cmyk.black = Number(spec.k) || 0;
            return cmyk;
        }

        var rgb = new RGBColor();
        rgb.red = Number(spec.r) || 0;
        rgb.green = Number(spec.g) || 0;
        rgb.blue = Number(spec.b) || 0;
        return rgb;
    }

    function makePhoenixFireGradient(doc) {
        var gradName = 'PhoenixCode_Fire_Gradient';
        var grad = null;
        try {
            grad = doc.gradients.getByName(gradName);
        } catch (e) {
            grad = doc.gradients.add();
            grad.name = gradName;
            grad.type = GradientType.LINEAR;

            // Add 2 extra stops so we have 4 total fiery stops (Crimson -> Orange -> Amber -> Solar Gold)
            while (grad.gradientStops.length < 4) {
                grad.gradientStops.add();
            }
            var stops = [
                { ramp: 0,   r: 200, g: 25,  b: 18,  c: 10, m: 96, y: 98, k: 8 },
                { ramp: 34,  r: 242, g: 68,  b: 5,   c: 0,  m: 82, y: 100, k: 0 },
                { ramp: 68,  r: 255, g: 140, b: 0,   c: 0,  m: 50, y: 100, k: 0 },
                { ramp: 100, r: 255, g: 216, b: 77,  c: 0,  m: 16, y: 78,  k: 0 }
            ];
            for (var i = 0; i < 4; i++) {
                var st = grad.gradientStops[i];
                st.rampPoint = stops[i].ramp;
                st.midPoint = 50;
                if (doc.documentColorSpace === DocumentColorSpace.CMYK) {
                    var cc = new CMYKColor();
                    cc.cyan = stops[i].c; cc.magenta = stops[i].m; cc.yellow = stops[i].y; cc.black = stops[i].k;
                    st.color = cc;
                } else {
                    var rc = new RGBColor();
                    rc.red = stops[i].r; rc.green = stops[i].g; rc.blue = stops[i].b;
                    st.color = rc;
                }
            }
        }
        var gc = new GradientColor();
        gc.gradient = grad;
        gc.angle = 90; // Bottom-to-top fire rise!
        return gc;
    }

    var currentOverprint = false;

    function applyFill(pathItem, aiColor, allowOverprint) {
        pathItem.stroked = false;
        pathItem.filled = true;
        pathItem.fillColor = aiColor;

        // White QR finder knockouts must always remove underlying ink.
        // Overprinting white would leave the dark finder frame visually solid
        // and can make the imported QR impossible to decode.
        var isPaperWhite = false;
        try {
            if (aiColor && aiColor.typename === 'CMYKColor') {
                isPaperWhite = Number(aiColor.cyan) === 0 &&
                    Number(aiColor.magenta) === 0 &&
                    Number(aiColor.yellow) === 0 &&
                    Number(aiColor.black) === 0;
            } else if (aiColor && aiColor.typename === 'RGBColor') {
                isPaperWhite = Number(aiColor.red) === 255 &&
                    Number(aiColor.green) === 255 &&
                    Number(aiColor.blue) === 255;
            }
        } catch (eWhite) {}

        if (isPaperWhite) {
            try { pathItem.fillOverprint = false; } catch (eNoOv) {}
        } else if (allowOverprint !== false && currentOverprint) {
            try { pathItem.fillOverprint = true; } catch (eOv) {}
        }
    }

    // --- Pure Vector Primitive Builders ---
    function drawPolygonPath(container, pts, ox, oy, scale, aiColor) {
        if (!pts || pts.length < 3) return null;
        var aiPts = [];
        for (var i = 0; i < pts.length; i++) {
            aiPts.push([ox + pts[i][0] * scale, oy - pts[i][1] * scale]);
        }
        var p = container.pathItems.add();
        p.setEntirePath(aiPts);
        p.closed = true;
        applyFill(p, aiColor);
        return p;
    }

    function drawEllipsePath(container, cx, cy, rx, ry, ox, oy, scale, aiColor) {
        var acx = ox + cx * scale;
        var acy = oy - cy * scale;
        var arx = rx * scale;
        var ary = ry * scale;
        var dx = arx * KAPPA;
        var dy = ary * KAPPA;

        var p = container.pathItems.add();
        p.closed = true;
        var anchors = [
            { a: [acx - arx, acy], l: [acx - arx, acy - dy], r: [acx - arx, acy + dy] },
            { a: [acx, acy + ary], l: [acx - dx, acy + ary], r: [acx + dx, acy + ary] },
            { a: [acx + arx, acy], l: [acx + arx, acy + dy], r: [acx + arx, acy - dy] },
            { a: [acx, acy - ary], l: [acx + dx, acy - ary], r: [acx - dx, acy - ary] }
        ];
        for (var i = 0; i < 4; i++) {
            var pt = p.pathPoints.add();
            pt.anchor = anchors[i].a;
            pt.leftDirection = anchors[i].l;
            pt.rightDirection = anchors[i].r;
            pt.pointType = PointType.SMOOTH;
        }
        applyFill(p, aiColor);
        return p;
    }

    // Build exact Cubic Bezier PathItem from subpath command array [['M',x,y], ['L',x,y], ['C',cx1,cy1,cx2,cy2,x,y], ['Z']]
    function drawBezierSubpath(container, sub, ox, oy, scale, aiColor) {
        if (!sub || sub.length < 2) return null;

        // First convert command list into an array of vertex nodes: { x, y, inX, inY, outX, outY }
        var nodes = [];
        var cur = null;

        for (var i = 0; i < sub.length; i++) {
            var cmd = sub[i];
            var op = cmd[0];
            if (op === 'M') {
                var mx = ox + cmd[1] * scale;
                var my = oy - cmd[2] * scale;
                cur = { x: mx, y: my, inX: mx, inY: my, outX: mx, outY: my };
                nodes.push(cur);
            } else if (op === 'L') {
                var lx = ox + cmd[1] * scale;
                var ly = oy - cmd[2] * scale;
                if (cur && Math.abs(lx - cur.x) < 1e-4 && Math.abs(ly - cur.y) < 1e-4) continue;
                cur = { x: lx, y: ly, inX: lx, inY: ly, outX: lx, outY: ly };
                nodes.push(cur);
            } else if (op === 'C') {
                if (!cur) continue;
                var c1x = ox + cmd[1] * scale, c1y = oy - cmd[2] * scale;
                var c2x = ox + cmd[3] * scale, c2y = oy - cmd[4] * scale;
                var ex  = ox + cmd[5] * scale, ey  = oy - cmd[6] * scale;
                cur.outX = c1x;
                cur.outY = c1y;
                cur = { x: ex, y: ey, inX: c2x, inY: c2y, outX: ex, outY: ey };
                nodes.push(cur);
            }
        }

        if (nodes.length < 2) return null;

        // If last node coincides with first node (closed loop), merge its incoming handle into node[0]
        if (nodes.length > 2) {
            var first = nodes[0];
            var last = nodes[nodes.length - 1];
            if (Math.abs(first.x - last.x) < 0.005 && Math.abs(first.y - last.y) < 0.005) {
                first.inX = last.inX;
                first.inY = last.inY;
                nodes.pop();
            }
        }

        if (nodes.length < 2) return null;

        var p = container.pathItems.add();
        p.closed = true;
        for (var j = 0; j < nodes.length; j++) {
            var n = nodes[j];
            var pp = p.pathPoints.add();
            pp.anchor = [n.x, n.y];
            pp.leftDirection = [n.inX, n.inY];
            pp.rightDirection = [n.outX, n.outY];
            pp.pointType = PointType.CORNER;
        }
        applyFill(p, aiColor);
        return p;
    }

    function findBestFont(preferred) {
        var candidates = [];
        if (preferred) candidates.push(preferred);
        candidates.push('OCRB', 'OCR-B', 'OCR-B10PitchBT', 'OCR-A', 'Courier', 'CourierNewPSMT', 'Consolas', 'Menlo-Regular', 'Helvetica', 'ArialMT');
        for (var i = 0; i < candidates.length; i++) {
            try {
                return app.textFonts.getByName(candidates[i]);
            } catch (e) {}
        }
        return app.textFonts.length > 0 ? app.textFonts[0] : null;
    }

    // --- Core Renderer for One Barcode Vector IR at (originX, originY) ---
    function renderBarcodeIR(doc, parentContainer, ir, originX, originY) {
        var s = Number(ir.scalePt) || 1;
        currentOverprint = !!ir.overprintFill;
        var rootGroup = parentContainer.groupItems.add();
        var cleanLabel = String(ir.text || '').replace(/[\r\n\t]+/g, ' ').substring(0, 28);
        rootGroup.name = 'PhoenixCode_' + ir.bcid + (cleanLabel ? ('_' + cleanLabel) : '');

        var barAI = makeAIColor(doc, ir.barColor);
        var txtAI = makeAIColor(doc, ir.textColor);
        var eyeAI = makeAIColor(doc, ir.eyeColor);

        function colorFor(roleOrHex, fallbackSpec, fallbackAI) {
            if (!roleOrHex || roleOrHex === 'bar') return barAI;
            if (roleOrHex === 'eye') return eyeAI;
            if (roleOrHex === 'text') return txtAI;
            if (roleOrHex.charAt(0) === '#') return makeAIColor(doc, fallbackSpec, roleOrHex);
            return fallbackAI;
        }

        // 1. Optional Background / Quiet Zone Box (never overprints!)
        if (ir.background && ir.background.enabled) {
            var bgAI = makeAIColor(doc, ir.background.color);
            var bgRect = rootGroup.pathItems.rectangle(originY, originX, ir.targetWidthPt, ir.targetHeightPt);
            bgRect.name = 'Background';
            applyFill(bgRect, bgAI, false);
        }

        // 2. Bars & Geometric Modules Sub-group (or single CompoundPathItem if mergeCompound is enabled)
        var barsGroup = rootGroup.groupItems.add();
        barsGroup.name = 'Vector_Bars';
        var mergedCompound = null;
        if (ir.mergeCompound && ir.rects && ir.rects.length > 1) {
            mergedCompound = barsGroup.compoundPathItems.add();
            mergedCompound.name = 'Merged_Bars';
        }

        // 2a. Rectangles (1D bars, square QR/DM modules)
        if (ir.rects && ir.rects.length) {
            for (var i = 0; i < ir.rects.length; i++) {
                var rc = ir.rects[i];
                var rCol = colorFor(rc[4], ir.barColor, barAI);
                var target = (mergedCompound && (!rc[4] || rc[4] === 'bar' || rc[4] === ir.barColor.hex)) ? mergedCompound : barsGroup;
                var rectItem = target.pathItems.rectangle(
                    originY - rc[1] * s,
                    originX + rc[0] * s,
                    rc[2] * s,
                    rc[3] * s
                );
                applyFill(rectItem, rCol);
            }
        }

        // 2b. Compound Polygons (2D barcodes, hexagons, QR finder rings, optional Swiss QR clip)
        if (ir.compoundPolys && ir.compoundPolys.length) {
            for (var ci = 0; ci < ir.compoundPolys.length; ci++) {
                var cp = ir.compoundPolys[ci];
                var cpCol = colorFor(cp.role || cp.color, ir.barColor, barAI);
                var host = barsGroup;

                // Handle Clipping Mask (e.g. Swiss QR Cross)
                if (cp.clip && cp.clip.length) {
                    var clipGroup = barsGroup.groupItems.add();
                    clipGroup.name = 'Clipped_Symbol';
                    var maskContainer = cp.clip.length > 1 ? clipGroup.compoundPathItems.add() : clipGroup;
                    for (var m = 0; m < cp.clip.length; m++) {
                        var mp = drawPolygonPath(maskContainer, cp.clip[m], originX, originY, s, cpCol);
                        if (mp) { mp.filled = false; mp.stroked = false; }
                    }
                    if (cp.paths.length > 1) {
                        var cPath = clipGroup.compoundPathItems.add();
                        for (var k1 = 0; k1 < cp.paths.length; k1++) {
                            drawPolygonPath(cPath, cp.paths[k1], originX, originY, s, cpCol);
                        }
                    } else if (cp.paths.length === 1) {
                        drawPolygonPath(clipGroup, cp.paths[0], originX, originY, s, cpCol);
                    }
                    // Bring mask to front and clip
                    maskContainer.zOrder(ZOrderMethod.BRINGTOFRONT);
                    clipGroup.clipped = true;
                    continue;
                }

                if (cp.paths.length > 1) {
                    var comp = host.compoundPathItems.add();
                    for (var pi = 0; pi < cp.paths.length; pi++) {
                        drawPolygonPath(comp, cp.paths[pi], originX, originY, s, cpCol);
                    }
                } else if (cp.paths.length === 1) {
                    drawPolygonPath(host, cp.paths[0], originX, originY, s, cpCol);
                }
            }
        }

        // 2c. Compound Ellipses (DotCode, MaxiCode rings, QR circle eyes & dots)
        if (ir.compoundEllipses && ir.compoundEllipses.length) {
            for (var ei = 0; ei < ir.compoundEllipses.length; ei++) {
                var ce = ir.compoundEllipses[ei];
                var ceCol = colorFor(ce.role || ce.color, ir.barColor, barAI);
                if (ce.items.length > 1) {
                    var eComp = barsGroup.compoundPathItems.add();
                    for (var ek = 0; ek < ce.items.length; ek++) {
                        var it = ce.items[ek];
                        drawEllipsePath(eComp, it[0], it[1], it[2], it[3], originX, originY, s, ceCol);
                    }
                } else if (ce.items.length === 1) {
                    var single = ce.items[0];
                    drawEllipsePath(barsGroup, single[0], single[1], single[2], single[3], originX, originY, s, ceCol);
                }
            }
        }

        // 2d. Bezier Groups (Designer QR rounded modules, leaf eyes, vertical pills)
        if (ir.bezierGroups && ir.bezierGroups.length) {
            for (var bi = 0; bi < ir.bezierGroups.length; bi++) {
                var bg = ir.bezierGroups[bi];
                var bgCol = colorFor(bg.role || bg.color, ir.barColor, barAI);
                if (bg.compound || bg.subpaths.length > 1) {
                    var bComp = barsGroup.compoundPathItems.add();
                    for (var bs = 0; bs < bg.subpaths.length; bs++) {
                        drawBezierSubpath(bComp, bg.subpaths[bs], originX, originY, s, bgCol);
                    }
                } else if (bg.subpaths.length === 1) {
                    drawBezierSubpath(barsGroup, bg.subpaths[0], originX, originY, s, bgCol);
                }
            }
        }

        // 3. Human-Readable Text (Outlined Pure Vector Curves OR Editable Live PointText)
        if (ir.textMode === 'live' && ir.liveTexts && ir.liveTexts.length) {
            var textGroup = rootGroup.groupItems.add();
            textGroup.name = 'Editable_Text';
            for (var ti = 0; ti < ir.liveTexts.length; ti++) {
                var lt = ir.liveTexts[ti];
                var tCol = colorFor(lt.color || 'text', ir.textColor, txtAI);
                var tf = textGroup.textFrames.pointText([originX + lt.x * s, originY - lt.y * s]);
                tf.contents = lt.str;
                var attr = tf.textRange.characterAttributes;
                attr.size = Math.max(2, lt.fontSize * s);
                attr.fillColor = tCol;
                var fObj = findBestFont(lt.fontName);
                if (fObj) attr.textFont = fObj;
                if (lt.rotate) {
                    tf.rotate(lt.rotate, true, false, false, false, Transformation.ORIGIN);
                }
            }
        } else if (ir.textOutlines && ir.textOutlines.length) {
            var outGroup = rootGroup.groupItems.add();
            outGroup.name = 'Vector_Text_Outlines';
            for (var oi = 0; oi < ir.textOutlines.length; oi++) {
                var glyph = ir.textOutlines[oi];
                var gCol = colorFor(glyph.color || 'text', ir.textColor, txtAI);
                if (glyph.subpaths.length > 1) {
                    var gComp = outGroup.compoundPathItems.add();
                    for (var gs = 0; gs < glyph.subpaths.length; gs++) {
                        drawBezierSubpath(gComp, glyph.subpaths[gs], originX, originY, s, gCol);
                    }
                } else if (glyph.subpaths.length === 1) {
                    drawBezierSubpath(outGroup, glyph.subpaths[0], originX, originY, s, gCol);
                }
            }
        }

        // 4. Optional Center Phoenix Barcode Vector Emblem inside QR Code!
        if (ir.logoOverlay && ir.logoOverlay.shapes && ir.logoOverlay.shapes.length) {
            var lo = ir.logoOverlay;
            var logoGroup = rootGroup.groupItems.add();
            logoGroup.name = 'Phoenix_Center_Emblem';
            var logoColor = (lo.mode === 'phoenix-fire') ? makePhoenixFireGradient(doc) : barAI;
            var logoComp = logoGroup.compoundPathItems.add();
            for (var li = 0; li < lo.shapes.length; li++) {
                drawPolygonPath(logoComp, lo.shapes[li], originX, originY, s, logoColor);
            }
            if (lo.eyeCutout && lo.eyeCutout.length >= 3) {
                drawPolygonPath(logoComp, lo.eyeCutout, originX, originY, s, logoColor);
            }
        }

        return rootGroup;
    }

    // --- Compute Placement Origin (top-left of object in Illustrator coords) ---
    function resolveOrigin(doc, placement, targetW, targetH) {
        if (placement === 'selection' && doc.selection && doc.selection.length > 0) {
            var minX = 1e9, maxY = -1e9, maxX = -1e9, minY = 1e9;
            for (var i = 0; i < doc.selection.length; i++) {
                var b = doc.selection[i].geometricBounds; // [L, T, R, B]
                if (b[0] < minX) minX = b[0];
                if (b[1] > maxY) maxY = b[1];
                if (b[2] > maxX) maxX = b[2];
                if (b[3] < minY) minY = b[3];
            }
            return {
                x: (minX + maxX - targetW) / 2,
                y: (maxY + minY + targetH) / 2
            };
        }
        var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect; // [L, T, R, B]
        if (placement === 'origin') {
            return { x: ab[0] + 10 * MM_TO_PT, y: ab[1] - 10 * MM_TO_PT };
        }
        return {
            x: (ab[0] + ab[2] - targetW) / 2,
            y: (ab[1] + ab[3] + targetH) / 2
        };
    }

    // =========================================================================
    // PUBLIC HOST API
    // =========================================================================

    function getHostInfo() {
        try {
            var hasDoc = app.documents.length > 0;
            var info = {
                appVersion: app.version,
                hasDocument: hasDoc,
                docName: '',
                colorSpace: 'CMYK',
                artboardWidthMm: 210,
                artboardHeightMm: 297,
                hasSelection: false
            };
            if (hasDoc) {
                var doc = app.activeDocument;
                info.docName = doc.name;
                info.colorSpace = (doc.documentColorSpace === DocumentColorSpace.CMYK) ? 'CMYK' : 'RGB';
                var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;
                info.artboardWidthMm = Math.round(((ab[2] - ab[0]) / MM_TO_PT) * 10) / 10;
                info.artboardHeightMm = Math.round(((ab[1] - ab[3]) / MM_TO_PT) * 10) / 10;
                info.hasSelection = !!(doc.selection && doc.selection.length > 0);
            }
            return ok(info);
        } catch (e) {
            return fail('getHostInfo: ' + e.message);
        }
    }

    function insertBarcode(jsonStr) {
        try {
            var ir = parseJSON(jsonStr);
            if (!ir) return fail('Aucune donnée vectorielle reçue.');

            var preferCMYK = !ir.barColor || ir.barColor.mode === 'cmyk' || ir.barColor.mode === 'spot';
            var doc = ensureDocument(preferCMYK);
            var layer = getTargetLayer(doc, ir.createLayer !== false, 'Phoenix Code');

            var placement = ir.placement || 'center';
            // Fit proportionally to current selection bounds when placement === 'fitSelection'
            if (placement === 'fitSelection' && doc.selection && doc.selection.length > 0 && ir.width > 0 && ir.height > 0) {
                var sMinX = 1e9, sMaxY = -1e9, sMaxX = -1e9, sMinY = 1e9;
                for (var si = 0; si < doc.selection.length; si++) {
                    var sb = doc.selection[si].geometricBounds;
                    if (sb[0] < sMinX) sMinX = sb[0];
                    if (sb[1] > sMaxY) sMaxY = sb[1];
                    if (sb[2] > sMaxX) sMaxX = sb[2];
                    if (sb[3] < sMinY) sMinY = sb[3];
                }
                var selW = sMaxX - sMinX;
                var selH = sMaxY - sMinY;
                if (selW > 2 && selH > 2) {
                    var fitScale = Math.min(selW / ir.width, selH / ir.height);
                    ir.scalePt = fitScale;
                    ir.targetWidthPt = ir.width * fitScale;
                    ir.targetHeightPt = ir.height * fitScale;
                    ir.targetWidthMm = Math.round((ir.targetWidthPt / MM_TO_PT) * 100) / 100;
                    ir.targetHeightMm = Math.round((ir.targetHeightPt / MM_TO_PT) * 100) / 100;
                }
                placement = 'selection';
            }

            var pos = resolveOrigin(doc, placement, ir.targetWidthPt, ir.targetHeightPt);
            var group = renderBarcodeIR(doc, layer, ir, pos.x, pos.y);
            currentOverprint = false;
            doc.selection = null;
            group.selected = true;
            app.redraw();

            return ok({
                name: group.name,
                widthMm: ir.targetWidthMm,
                heightMm: ir.targetHeightMm
            });
        } catch (e) {
            currentOverprint = false;
            return fail('Erreur Illustrator (ligne ' + e.line + ') : ' + e.message);
        }
    }

    function insertBatch(jsonStr) {
        try {
            var batch = parseJSON(jsonStr);
            if (!batch || !batch.items || !batch.items.length) {
                return fail('Liste de lot vide.');
            }
            var items = batch.items;
            var cols = Math.max(1, Number(batch.cols) || 3);
            var gapX = (Number(batch.gapXMm) || 10) * MM_TO_PT;
            var gapY = (Number(batch.gapYMm) || 10) * MM_TO_PT;

            var first = items[0];
            var preferCMYK = !first.barColor || first.barColor.mode === 'cmyk';
            var doc = ensureDocument(preferCMYK);
            var layer = getTargetLayer(doc, true, 'Phoenix Code — Lot');

            // Compute max cell width & height
            var cellW = 0, cellH = 0;
            for (var i = 0; i < items.length; i++) {
                if (items[i].targetWidthPt > cellW) cellW = items[i].targetWidthPt;
                if (items[i].targetHeightPt > cellH) cellH = items[i].targetHeightPt;
            }
            var rows = Math.ceil(items.length / cols);
            var totalW = cols * cellW + (cols - 1) * gapX;
            var totalH = rows * cellH + (rows - 1) * gapY;

            var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;
            var startX = (ab[0] + ab[2] - totalW) / 2;
            var startY = (ab[1] + ab[3] + totalH) / 2;

            var batchGroup = layer.groupItems.add();
            batchGroup.name = 'PhoenixCode_Batch_' + items.length;

            for (var idx = 0; idx < items.length; idx++) {
                var col = idx % cols;
                var row = Math.floor(idx / cols);
                var ox = startX + col * (cellW + gapX) + (cellW - items[idx].targetWidthPt) / 2;
                var oy = startY - row * (cellH + gapY) - (cellH - items[idx].targetHeightPt) / 2;
                renderBarcodeIR(doc, batchGroup, items[idx], ox, oy);
            }

            doc.selection = null;
            batchGroup.selected = true;
            app.redraw();

            return ok({ inserted: items.length, name: batchGroup.name });
        } catch (e) {
            return fail('Erreur lot Illustrator (ligne ' + e.line + ') : ' + e.message);
        }
    }

    function insertPhoenixLogo(jsonStr) {
        try {
            var payload = parseJSON(jsonStr);
            if (!payload || !payload.polygons) return fail('Géométrie du logo Phoenix manquante.');

            var doc = ensureDocument(payload.colorMode !== 'rgb');
            var layer = getTargetLayer(doc, true, 'Phoenix Code');
            var s = Number(payload.scalePt) || 1;
            var targetW = payload.width * s;
            var targetH = payload.height * s;
            var pos = resolveOrigin(doc, 'center', targetW, targetH);

            var group = layer.groupItems.add();
            group.name = 'PhoenixCode_Logo_Vectoriel';

            var fillColor;
            if (payload.colorMode === 'fire') {
                fillColor = makePhoenixFireGradient(doc);
            } else if (payload.colorMode === 'custom' && payload.customColor) {
                fillColor = makeAIColor(doc, payload.customColor);
            } else {
                var k100 = new CMYKColor();
                k100.cyan = 0; k100.magenta = 0; k100.yellow = 0; k100.black = 100;
                fillColor = k100;
            }

            var comp = group.compoundPathItems.add();
            comp.name = 'Phoenix_Barcode_Emblem';
            for (var i = 0; i < payload.polygons.length; i++) {
                drawPolygonPath(comp, payload.polygons[i], pos.x, pos.y, s, fillColor);
            }
            if (payload.eyeCutout && payload.eyeCutout.length >= 3) {
                drawPolygonPath(comp, payload.eyeCutout, pos.x, pos.y, s, fillColor);
            }

            doc.selection = null;
            group.selected = true;
            app.redraw();
            return ok({ name: group.name, shapes: payload.polygons.length });
        } catch (e) {
            return fail('Erreur insertion Logo Phoenix (ligne ' + e.line + ') : ' + e.message);
        }
    }

    function saveVectorFile(jsonStr) {
        try {
            var req = parseJSON(jsonStr);
            if (!req || !req.content) return fail('Contenu vide.');
            var defaultName = req.filename || 'phoenix-code.svg';
            var f = File.saveDialog('Enregistrer le fichier vectoriel — Phoenix Code', defaultName);
            if (!f) return ok({ cancelled: true });
            f.encoding = 'UTF-8';
            if (!f.open('w')) return fail('Impossible d’écrire dans le fichier : ' + f.fsName);
            f.write(req.content);
            f.close();
            return ok({ path: f.fsName });
        } catch (e) {
            return fail('Erreur sauvegarde : ' + e.message);
        }
    }

    return {
        getHostInfo: getHostInfo,
        insertBarcode: insertBarcode,
        insertBatch: insertBatch,
        insertPhoenixLogo: insertPhoenixLogo,
        saveVectorFile: saveVectorFile
    };
})();
