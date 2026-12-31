/* Phoenix Code — Pure Vector Barcode & Designer QR Engine (111+ Symbologies -> SVG, EPS & Adobe Illustrator IR) */
(function (global) {
  'use strict';

  var MM_TO_PT = 72 / 25.4; // 2.834645669291339
  var KAPPA = 0.5522847498; // Cubic Bezier constant for exact 90-degree circular arcs

  function toPoints(value, unit) {
    var v = parseFloat(value) || 0;
    switch (unit) {
      case 'mm': return v * MM_TO_PT;
      case 'cm': return v * 10 * MM_TO_PT;
      case 'in': return v * 72;
      case 'pt': return v;
      default:   return v * MM_TO_PT;
    }
  }

  function hexToRgb(hex) {
    var h = String(hex || '#000000').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) h = '000000';
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      hex: '#' + h.toUpperCase()
    };
  }

  function rgbToCmyk(r, g, b) {
    var rn = r / 255, gn = g / 255, bn = b / 255;
    var k = 1 - Math.max(rn, gn, bn);
    if (k >= 0.9999) return { c: 0, m: 0, y: 0, k: 100 };
    var c = ((1 - rn - k) / (1 - k)) * 100;
    var m = ((1 - gn - k) / (1 - k)) * 100;
    var y = ((1 - bn - k) / (1 - k)) * 100;
    return {
      c: Math.round(c),
      m: Math.round(m),
      y: Math.round(y),
      k: Math.round(k * 100)
    };
  }

  function cmykToHex(c, m, y, k) {
    var cn = (c || 0) / 100, mn = (m || 0) / 100, yn = (y || 0) / 100, kn = (k || 0) / 100;
    var r = Math.round(255 * (1 - cn) * (1 - kn));
    var g = Math.round(255 * (1 - mn) * (1 - kn));
    var b = Math.round(255 * (1 - yn) * (1 - kn));
    function h2(n) { return ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2); }
    return '#' + (h2(r) + h2(g) + h2(b)).toUpperCase();
  }

  function normalizeColorSpec(spec) {
    spec = spec || { mode: 'k100' };
    if (spec.mode === 'k100') {
      return { mode: 'cmyk', c: 0, m: 0, y: 0, k: 100, r: 0, g: 0, b: 0, hex: '#000000' };
    }
    if (spec.mode === 'registration') {
      return { mode: 'registration', c: 100, m: 100, y: 100, k: 100, r: 0, g: 0, b: 0, hex: '#000000' };
    }
    if (spec.mode === 'cmyk') {
      var c = Math.max(0, Math.min(100, Number(spec.c) || 0));
      var m = Math.max(0, Math.min(100, Number(spec.m) || 0));
      var y = Math.max(0, Math.min(100, Number(spec.y) || 0));
      var k = Math.max(0, Math.min(100, Number(spec.k) || 0));
      var hex = cmykToHex(c, m, y, k);
      var rgb = hexToRgb(hex);
      return { mode: 'cmyk', c: c, m: m, y: y, k: k, r: rgb.r, g: rgb.g, b: rgb.b, hex: hex };
    }
    if (spec.mode === 'spot') {
      var sRgb = hexToRgb(spec.hex || '#000000');
      var sCmyk = rgbToCmyk(sRgb.r, sRgb.g, sRgb.b);
      return {
        mode: 'spot',
        spotName: spec.spotName || 'Phoenix Spot Color',
        c: sCmyk.c, m: sCmyk.m, y: sCmyk.y, k: sCmyk.k,
        r: sRgb.r, g: sRgb.g, b: sRgb.b, hex: sRgb.hex
      };
    }
    var rgb2 = hexToRgb(spec.hex || '#000000');
    var cmyk2 = rgbToCmyk(rgb2.r, rgb2.g, rgb2.b);
    return {
      mode: 'rgb',
      c: cmyk2.c, m: cmyk2.m, y: cmyk2.y, k: cmyk2.k,
      r: rgb2.r, g: rgb2.g, b: rgb2.b, hex: rgb2.hex
    };
  }

  function r2(n) {
    return Math.round(n * 1000) / 1000;
  }

  // Convert a single rounded rectangle (with optional per-corner radii [tl, tr, br, bl]) into a closed Cubic Bezier subpath
  function roundedRectSubpath(x, y, w, h, radii) {
    var tl, tr, br, bl;
    if (typeof radii === 'number') {
      tl = tr = br = bl = Math.min(radii, w / 2, h / 2);
    } else {
      tl = Math.min(radii[0] || 0, w / 2, h / 2);
      tr = Math.min(radii[1] || 0, w / 2, h / 2);
      br = Math.min(radii[2] || 0, w / 2, h / 2);
      bl = Math.min(radii[3] || 0, w / 2, h / 2);
    }
    var cmds = [];
    cmds.push(['M', r2(x + tl), r2(y)]);
    cmds.push(['L', r2(x + w - tr), r2(y)]);
    if (tr > 0) {
      cmds.push(['C', r2(x + w - tr + tr * KAPPA), r2(y), r2(x + w), r2(y + tr - tr * KAPPA), r2(x + w), r2(y + tr)]);
    }
    cmds.push(['L', r2(x + w), r2(y + h - br)]);
    if (br > 0) {
      cmds.push(['C', r2(x + w), r2(y + h - br + br * KAPPA), r2(x + w - br + br * KAPPA), r2(y + h), r2(x + w - br), r2(y + h)]);
    }
    cmds.push(['L', r2(x + bl), r2(y + h)]);
    if (bl > 0) {
      cmds.push(['C', r2(x + bl - bl * KAPPA), r2(y + h), r2(x), r2(y + h - bl + bl * KAPPA), r2(x), r2(y + h - bl)]);
    }
    cmds.push(['L', r2(x), r2(y + tl)]);
    if (tl > 0) {
      cmds.push(['C', r2(x), r2(y + tl - tl * KAPPA), r2(x + tl - tl * KAPPA), r2(y), r2(x + tl), r2(y)]);
    }
    cmds.push(['Z']);
    return cmds;
  }

  function ellipseSubpath(cx, cy, rx, ry) {
    var dx = rx * KAPPA;
    var dy = ry * KAPPA;
    return [
      ['M', r2(cx - rx), r2(cy)],
      ['C', r2(cx - rx), r2(cy - dy), r2(cx - dx), r2(cy - ry), r2(cx), r2(cy - ry)],
      ['C', r2(cx + dx), r2(cy - ry), r2(cx + rx), r2(cy - dy), r2(cx + rx), r2(cy)],
      ['C', r2(cx + rx), r2(cy + dy), r2(cx + dx), r2(cy + ry), r2(cx), r2(cy + ry)],
      ['C', r2(cx - dx), r2(cy + ry), r2(cx - rx), r2(cy + dy), r2(cx - rx), r2(cy)],
      ['Z']
    ];
  }

  // Rotate a point (x, y) around (ox, oy) counter-clockwise by deg degrees (matching BWIPP PostScript text rotate)
  function rotatePointCCW(x, y, ox, oy, deg) {
    if (!deg) return [r2(x), r2(y)];
    var rad = (-deg * Math.PI) / 180; // SVG/screen Y-down: PostScript CCW = -deg in screen coords
    var cos = Math.cos(rad), sin = Math.sin(rad);
    var dx = x - ox, dy = y - oy;
    return [r2(ox + dx * cos - dy * sin), r2(oy + dx * sin + dy * cos)];
  }

  // --- CUSTOM BWIP-JS PURE VECTOR DRAWING CONTEXT ---
  function createVectorDrawing(bwipjs, customConfig) {
    var FontLib = bwipjs.FontLib;
    var tx0 = 0, tx1 = 0, tx2 = 0, tx3 = 0;
    var ty0 = 0, ty1 = 0, ty2 = 0, ty3 = 0;
    var opts;
    var scalex = 1, scaley = 1;
    var gs_width = 0, gs_height = 0;
    var gs_dx = 0, gs_dy = 0;

    var rects = [];
    var compoundPolys = [];
    var compoundEllipses = [];
    var textOutlines = [];
    var liveTexts = [];

    var pendingPolys = [];
    var pendingEllipses = [];
    var activeClip = null;

    function xform(x, y) {
      x += gs_dx;
      y += gs_dy;
      var tx = tx0 * x + tx1 * y + tx2 * (gs_width - 1) + tx3 * (gs_height - 1);
      var ty = ty0 * x + ty1 * y + ty2 * (gs_width - 1) + ty3 * (gs_height - 1);
      return [r2(tx), r2(ty)];
    }

    return {
      setopts: function (options) {
        opts = options;
      },
      scale: function (sx, sy) {
        scalex = sx;
        scaley = sy;
      },
      measure: function (str, font, fwidth, fheight) {
        fwidth = fwidth | 0;
        fheight = fheight | 0;
        var fontid = FontLib.lookup(font);
        var width = 0, ascent = 0, descent = 0;
        for (var i = 0, l = str.length; i < l; i++) {
          var glyph = FontLib.getglyph(fontid, str.charCodeAt(i), fwidth, fheight);
          if (!glyph) continue;
          ascent = Math.max(ascent, glyph.top);
          descent = Math.max(descent, glyph.height - glyph.top);
          width += (i === l - 1) ? (glyph.left + glyph.width) : glyph.advance;
        }
        return { width: width, ascent: ascent, descent: descent };
      },
      init: function (width, height) {
        var padl = opts.paddingleft || 0;
        var padr = opts.paddingright || 0;
        var padt = opts.paddingtop || 0;
        var padb = opts.paddingbottom || 0;
        var rot = opts.rotate || 'N';

        width += padl + padr;
        height += padt + padb;

        switch (rot) {
          case 'R': tx1 = -1; tx2 = 1; ty0 = 1; break;
          case 'I': tx0 = -1; tx2 = 1; ty1 = -1; ty3 = 1; break;
          case 'L': tx1 = 1; ty0 = -1; ty3 = 1; break;
          default:  tx0 = ty1 = 1; break;
        }
        var swap = rot === 'L' || rot === 'R';
        gs_width = swap ? height : width;
        gs_height = swap ? width : height;
        gs_dx = padl;
        gs_dy = padt;
      },
      line: function (x0, y0, x1, y1, lw, rgb) {
        x0 = x0 | 0; y0 = y0 | 0;
        x1 = x1 | 0; y1 = y1 | 0;
        lw = Math.round(lw) || 1;

        if (lw & 1) {
          if (x0 === x1) {
            var dx = (scalex & 1) ? -0.5 : 0.5;
            x0 += dx; x1 += dx;
          }
          if (y0 === y1) {
            var dy = (scaley & 1) ? -0.5 : 0.5;
            y0 += dy; y1 += dy;
          }
        }

        // Convert stroked orthogonal line strictly into a filled closed rectangle!
        var minX, minY, maxX, maxY;
        if (x0 === x1) {
          minX = x0 - lw / 2;
          maxX = x0 + lw / 2;
          minY = Math.min(y0, y1);
          maxY = Math.max(y0, y1);
        } else if (y0 === y1) {
          minX = Math.min(x0, x1);
          maxX = Math.max(x0, x1);
          minY = y0 - lw / 2;
          maxY = y0 + lw / 2;
        } else {
          minX = Math.min(x0, x1) - lw / 2;
          maxX = Math.max(x0, x1) + lw / 2;
          minY = Math.min(y0, y1) - lw / 2;
          maxY = Math.max(y0, y1) + lw / 2;
        }

        // Transform the two corners under rotation
        var pA = xform(minX, minY);
        var pB = xform(maxX, maxY);
        var rx = Math.min(pA[0], pB[0]);
        var ry = Math.min(pA[1], pB[1]);
        var rw = Math.abs(pB[0] - pA[0]);
        var rh = Math.abs(pB[1] - pA[1]);
        if (rw > 0.001 && rh > 0.001) {
          rects.push([r2(rx), r2(ry), r2(rw), r2(rh), rgb ? ('#' + rgb.toUpperCase()) : null]);
        }
      },
      polygon: function (pts) {
        if (!pts || pts.length < 3) return;
        var out = [];
        for (var i = 0; i < pts.length; i++) {
          out.push(xform(pts[i][0], pts[i][1]));
        }
        pendingPolys.push(out);
      },
      hexagon: function (pts) {
        this.polygon(pts);
      },
      ellipse: function (x, y, rx, ry) {
        var c = xform(x, y);
        var rot = opts.rotate || 'N';
        var swap = rot === 'L' || rot === 'R';
        pendingEllipses.push([c[0], c[1], r2(swap ? ry : rx), r2(swap ? rx : ry)]);
      },
      clip: function (polys) {
        activeClip = [];
        for (var j = 0; j < polys.length; j++) {
          var pts = polys[j];
          var out = [];
          for (var i = 0; i < pts.length; i++) {
            out.push(xform(pts[i][0], pts[i][1]));
          }
          activeClip.push(out);
        }
      },
      unclip: function () {
        activeClip = null;
      },
      fill: function (rgb) {
        var colorHex = rgb ? ('#' + rgb.toUpperCase()) : null;
        if (pendingPolys.length) {
          compoundPolys.push({
            paths: pendingPolys,
            color: colorHex,
            clip: activeClip ? activeClip.slice() : null
          });
          pendingPolys = [];
        }
        if (pendingEllipses.length) {
          compoundEllipses.push({
            items: pendingEllipses,
            color: colorHex,
            clip: activeClip ? activeClip.slice() : null
          });
          pendingEllipses = [];
        }
      },
      text: function (x, y, str, rgb, font) {
        x = x | 0;
        y = y | 0;
        var x0 = x, y0 = y;
        var fontid = FontLib.lookup(font.name);
        var fwidth = font.width | 0;
        var fheight = font.height | 0;
        var dx = font.dx | 0;
        var frot = font.rotate || 0;
        var colorHex = rgb ? ('#' + rgb.toUpperCase()) : null;

        // Capture Live Text metadata (for optional editable PointText in Illustrator)
        var originPt = xform(x0, y0);
        var rotDeg = frot;
        if (opts.rotate === 'R') rotDeg -= 90;
        else if (opts.rotate === 'L') rotDeg += 90;
        else if (opts.rotate === 'I') rotDeg += 180;

        liveTexts.push({
          x: originPt[0],
          y: originPt[1],
          str: str,
          fontName: font.name || 'OCR-B',
          fontSize: fheight,
          rotate: rotDeg,
          color: colorHex
        });

        // Capture 100% Pure Vector Outlined Glyphs (Cubic Beziers!)
        var anchorRot = xform(x0, y0);
        for (var k = 0; k < str.length; k++) {
          var ch = str.charCodeAt(k);
          var glyph = FontLib.getpaths(fontid, ch, fwidth, fheight);
          if (!glyph) continue;

          if (glyph.length) {
            var subpaths = [];
            var curSub = null;
            var curX = 0, curY = 0;

            for (var i = 0; i < glyph.length; i++) {
              var seg = glyph[i];
              if (seg.type === 'M') {
                if (curSub && curSub.length > 1) {
                  curSub.push(['Z']);
                  subpaths.push(curSub);
                }
                var mp = xform(seg.x + x, y - seg.y);
                if (frot) mp = rotatePointCCW(mp[0], mp[1], anchorRot[0], anchorRot[1], frot);
                curSub = [['M', mp[0], mp[1]]];
                curX = seg.x + x;
                curY = y - seg.y;
              } else if (seg.type === 'L') {
                if (!curSub) continue;
                var lp = xform(seg.x + x, y - seg.y);
                if (frot) lp = rotatePointCCW(lp[0], lp[1], anchorRot[0], anchorRot[1], frot);
                curSub.push(['L', lp[0], lp[1]]);
                curX = seg.x + x;
                curY = y - seg.y;
              } else if (seg.type === 'Q') {
                if (!curSub) continue;
                // Exact analytical promotion: Quadratic (P0, Q, P2) -> Cubic (P0, C1, C2, P2)
                var qx = seg.cx + x, qy = y - seg.cy;
                var ex = seg.x + x,  ey = y - seg.y;
                var c1x = curX + (2 / 3) * (qx - curX);
                var c1y = curY + (2 / 3) * (qy - curY);
                var c2x = ex + (2 / 3) * (qx - ex);
                var c2y = ey + (2 / 3) * (qy - ey);

                var pC1 = xform(c1x, c1y);
                var pC2 = xform(c2x, c2y);
                var pE  = xform(ex, ey);
                if (frot) {
                  pC1 = rotatePointCCW(pC1[0], pC1[1], anchorRot[0], anchorRot[1], frot);
                  pC2 = rotatePointCCW(pC2[0], pC2[1], anchorRot[0], anchorRot[1], frot);
                  pE  = rotatePointCCW(pE[0],  pE[1],  anchorRot[0], anchorRot[1], frot);
                }
                curSub.push(['C', pC1[0], pC1[1], pC2[0], pC2[1], pE[0], pE[1]]);
                curX = ex;
                curY = ey;
              } else if (seg.type === 'C') {
                if (!curSub) continue;
                var b1 = xform(seg.cx1 + x, y - seg.cy1);
                var b2 = xform(seg.cx2 + x, y - seg.cy2);
                var bE = xform(seg.x + x, y - seg.y);
                if (frot) {
                  b1 = rotatePointCCW(b1[0], b1[1], anchorRot[0], anchorRot[1], frot);
                  b2 = rotatePointCCW(b2[0], b2[1], anchorRot[0], anchorRot[1], frot);
                  bE = rotatePointCCW(bE[0], bE[1], anchorRot[0], anchorRot[1], frot);
                }
                curSub.push(['C', b1[0], b1[1], b2[0], b2[1], bE[0], bE[1]]);
                curX = seg.x + x;
                curY = y - seg.y;
              }
            }
            if (curSub && curSub.length > 1) {
              curSub.push(['Z']);
              subpaths.push(curSub);
            }
            if (subpaths.length) {
              textOutlines.push({
                subpaths: subpaths,
                color: colorHex
              });
            }
          }

          var gMetric = FontLib.getglyph(fontid, ch, fwidth, fheight);
          x += (gMetric ? gMetric.advance : 0) + dx;
        }
      },
      end: function () {
        return {
          width: gs_width,
          height: gs_height,
          rects: rects,
          compoundPolys: compoundPolys,
          compoundEllipses: compoundEllipses,
          bezierGroups: [],
          textOutlines: textOutlines,
          liveTexts: liveTexts,
          logoOverlay: null
        };
      }
    };
  }

  // --- DESIGNER STYLIZED QR CODE PURE VECTOR ENGINE ---
  function isFinderModule(r, c, size) {
    if (r < 7 && c < 7) return true;
    if (r < 7 && c >= size - 7) return true;
    if (r >= size - 7 && c < 7) return true;
    return false;
  }

  function generateDesignerQR(bwipjs, config) {
    var ec = config.eclevel || 'M';
    var customShapes = config.qrCustomShapes && config.qrCustomShapes.length ? config.qrCustomShapes : [];
    var hasLogo = (config.qrLogo && config.qrLogo !== 'none') || customShapes.length > 0;
    if (hasLogo && (ec === 'L' || ec === 'M')) {
      ec = 'H'; // Guarantee 30% error correction when center logo is active!
    }

    var rawArr = bwipjs.raw('qrcode', config.text, { eclevel: ec });
    if (!rawArr || !rawArr.length) throw new Error('Impossible de générer la matrice QR.');
    var mat = rawArr[0];
    var N = mat.pixx;
    var pixs = mat.pixs;

    var qz = (config.quietZone !== undefined && config.quietZone !== null) ? Number(config.quietZone) : 4;
    var cell = 10; // Clean 10-unit module grid
    var total = (N + 2 * qz) * cell;
    var dotStyle = config.qrDotStyle || 'square';   // square | rounded | dots | diamond | vertical
    var eyeStyle = config.qrEyeStyle || 'square';   // square | rounded | circle | leaf

    var rects = [];
    var compoundPolys = [];
    var compoundEllipses = [];
    var bezierGroups = [];
    var logoOverlay = null;

    // Safe center cutout window for Phoenix Logo (centered on integer modules)
    var cutoutMin = -1, cutoutMax = -1;
    if (hasLogo) {
      var cutModules = Math.max(5, Math.floor(N * 0.24));
      if ((N - cutModules) % 2 !== 0) cutModules++;
      cutoutMin = Math.floor((N - cutModules) / 2);
      cutoutMax = cutoutMin + cutModules - 1;
    }

    function isCutout(r, c) {
      return hasLogo && r >= cutoutMin && r <= cutoutMax && c >= cutoutMin && c <= cutoutMax;
    }

    function isDark(r, c) {
      if (r < 0 || r >= N || c < 0 || c >= N) return false;
      if (isFinderModule(r, c, N)) return false;
      if (isCutout(r, c)) return false;
      return pixs[r * N + c] === 1;
    }

    // 1. Draw the 3 Finder Patterns (outer 7x7 hollow ring + inner 3x3 solid core) as exact compound vector paths!
    var eyeColorRole = config.useEyeColor ? 'eye' : 'bar';
    var eyeOrigins = [
      { r: 0, c: 0, corner: 'tl' },
      { r: 0, c: N - 7, corner: 'tr' },
      { r: N - 7, c: 0, corner: 'bl' }
    ];

    for (var ei = 0; ei < eyeOrigins.length; ei++) {
      var eo = eyeOrigins[ei];
      var ex = (qz + eo.c) * cell;
      var ey = (qz + eo.r) * cell;
      var oSize = 7 * cell;
      var mSize = 5 * cell;
      var iSize = 3 * cell;
      var whiteRole = '#FFFFFF';

      // IMPORTANT: Illustrator compound paths do not reliably preserve SVG's
      // even-odd fill rule. Build each finder ring as three independent fills:
      // dark outer shape, explicit white knockout, dark 3x3 core.
      if (eyeStyle === 'square') {
        rects.push([ex, ey, oSize, oSize, eyeColorRole]);
        rects.push([ex + cell, ey + cell, mSize, mSize, whiteRole]);
        rects.push([ex + 2 * cell, ey + 2 * cell, iSize, iSize, eyeColorRole]);
      } else if (eyeStyle === 'rounded') {
        bezierGroups.push({
          role: eyeColorRole,
          compound: false,
          subpaths: [roundedRectSubpath(ex, ey, oSize, oSize, 1.8 * cell)]
        });
        bezierGroups.push({
          role: whiteRole,
          compound: false,
          subpaths: [roundedRectSubpath(ex + cell, ey + cell, mSize, mSize, 1.1 * cell)]
        });
        bezierGroups.push({
          role: eyeColorRole,
          compound: false,
          subpaths: [roundedRectSubpath(ex + 2 * cell, ey + 2 * cell, iSize, iSize, 0.9 * cell)]
        });
      } else if (eyeStyle === 'circle') {
        var cx = ex + 3.5 * cell;
        var cy = ey + 3.5 * cell;
        compoundEllipses.push({ role: eyeColorRole, items: [[cx, cy, 3.5 * cell, 3.5 * cell]] });
        compoundEllipses.push({ role: whiteRole, items: [[cx, cy, 2.5 * cell, 2.5 * cell]] });
        compoundEllipses.push({ role: eyeColorRole, items: [[cx, cy, 1.5 * cell, 1.5 * cell]] });
      } else if (eyeStyle === 'leaf') {
        // Asymmetric Phoenix leaf eyes use the same explicit knockout strategy.
        var outerR = eo.corner === 'tl' ? [2.2 * cell, 2.2 * cell, 0.3 * cell, 2.2 * cell] :
                     eo.corner === 'tr' ? [2.2 * cell, 2.2 * cell, 2.2 * cell, 0.3 * cell] :
                                          [2.2 * cell, 0.3 * cell, 2.2 * cell, 2.2 * cell];
        var innerR = eo.corner === 'tl' ? [1.3 * cell, 1.3 * cell, 0.15 * cell, 1.3 * cell] :
                     eo.corner === 'tr' ? [1.3 * cell, 1.3 * cell, 1.3 * cell, 0.15 * cell] :
                                          [1.3 * cell, 0.15 * cell, 1.3 * cell, 1.3 * cell];
        var coreR  = eo.corner === 'tl' ? [1.1 * cell, 1.1 * cell, 0.15 * cell, 1.1 * cell] :
                     eo.corner === 'tr' ? [1.1 * cell, 1.1 * cell, 1.1 * cell, 0.15 * cell] :
                                          [1.1 * cell, 0.15 * cell, 1.1 * cell, 1.1 * cell];
        bezierGroups.push({
          role: eyeColorRole,
          compound: false,
          subpaths: [roundedRectSubpath(ex, ey, oSize, oSize, outerR)]
        });
        bezierGroups.push({
          role: whiteRole,
          compound: false,
          subpaths: [roundedRectSubpath(ex + cell, ey + cell, mSize, mSize, innerR)]
        });
        bezierGroups.push({
          role: eyeColorRole,
          compound: false,
          subpaths: [roundedRectSubpath(ex + 2 * cell, ey + 2 * cell, iSize, iSize, coreR)]
        });
      }
    }

        // 2. Draw Data Modules in pure vector geometry
    if (dotStyle === 'square') {
      // Merge horizontal runs per row for super clean lightweight Illustrator paths!
      for (var r = 0; r < N; r++) {
        var c = 0;
        while (c < N) {
          if (!isDark(r, c)) { c++; continue; }
          var startC = c;
          while (c < N && isDark(r, c)) c++;
          rects.push([(qz + startC) * cell, (qz + r) * cell, (c - startC) * cell, cell, 'bar']);
        }
      }
    } else if (dotStyle === 'vertical') {
      // Signature Phoenix Barcode vertical pill bars! Merge vertically contiguous dark modules
      var barInset = cell * 0.1;
      for (var cv = 0; cv < N; cv++) {
        var rv = 0;
        while (rv < N) {
          if (!isDark(rv, cv)) { rv++; continue; }
          var startR = rv;
          while (rv < N && isDark(rv, cv)) rv++;
          var x = (qz + cv) * cell + barInset;
          var y = (qz + startR) * cell + barInset * 0.5;
          var w = cell - barInset * 2;
          var h = (rv - startR) * cell - barInset;
          bezierGroups.push({
            role: 'bar',
            compound: false,
            subpaths: [roundedRectSubpath(x, y, w, h, w * 0.45)]
          });
        }
      }
    } else if (dotStyle === 'rounded') {
      var pad = cell * 0.08;
      for (var rr = 0; rr < N; rr++) {
        for (var cr = 0; cr < N; cr++) {
          if (!isDark(rr, cr)) continue;
          // Smart neighbor-aware rounding for organic fluid look!
          var nTop = isDark(rr - 1, cr), nBot = isDark(rr + 1, cr);
          var nLeft = isDark(rr, cr - 1), nRight = isDark(rr, cr + 1);
          var rad = cell * 0.38;
          var tl = (!nTop && !nLeft) ? rad : 0;
          var tr = (!nTop && !nRight) ? rad : 0;
          var br = (!nBot && !nRight) ? rad : 0;
          var bl = (!nBot && !nLeft) ? rad : 0;
          bezierGroups.push({
            role: 'bar',
            compound: false,
            subpaths: [roundedRectSubpath((qz + cr) * cell + pad * 0.4, (qz + rr) * cell + pad * 0.4, cell - pad * 0.8, cell - pad * 0.8, [tl, tr, br, bl])]
          });
        }
      }
    } else if (dotStyle === 'dots') {
      var radDot = cell * 0.44;
      for (var rd = 0; rd < N; rd++) {
        for (var cd = 0; cd < N; cd++) {
          if (!isDark(rd, cd)) continue;
          compoundEllipses.push({
            role: 'bar',
            items: [[(qz + cd + 0.5) * cell, (qz + rd + 0.5) * cell, radDot, radDot]]
          });
        }
      }
    } else if (dotStyle === 'diamond') {
      var half = cell * 0.47;
      for (var rm = 0; rm < N; rm++) {
        for (var cm = 0; cm < N; cm++) {
          if (!isDark(rm, cm)) continue;
          var cxm = (qz + cm + 0.5) * cell;
          var cym = (qz + rm + 0.5) * cell;
          compoundPolys.push({
            role: 'bar',
            paths: [[[cxm, cym - half], [cxm + half, cym], [cxm, cym + half], [cxm - half, cym]]]
          });
        }
      }
    }

    // 3. Center Vector Phoenix Barcode Emblem!
    if (hasLogo && (global.PhoenixLogo || customShapes.length)) {
      var boxX = (qz + cutoutMin) * cell;
      var boxY = (qz + cutoutMin) * cell;
      var boxW = (cutoutMax - cutoutMin + 1) * cell;
      var inset = boxW * 0.1;
      var logoDrawSize = boxW - inset * 2;
      var s = logoDrawSize / 240;
      var ox = boxX + inset;
      var oy = boxY + inset;

      var logoShapes = [];
      if (customShapes.length) {
        for (var cli=0;cli<customShapes.length;cli++) {
          var customPoly=[];
          for(var cpi=0;cpi<customShapes[cli].length;cpi++) customPoly.push([r2(ox+customShapes[cli][cpi][0]/100*logoDrawSize),r2(oy+customShapes[cli][cpi][1]/100*logoDrawSize)]);
          if(customPoly.length>=3)logoShapes.push(customPoly);
        }
      } else {
        for (var li=0;li<global.PhoenixLogo.SHAPES.length;li++) {
          var sp=global.PhoenixLogo.SHAPES[li],mapped=[];
          for(var p=0;p<sp.length;p++)mapped.push([r2(ox+sp[p][0]*s),r2(oy+sp[p][1]*s)]);
          logoShapes.push(mapped);
        }
      }
      var eyeMapped=[];
      if(global.PhoenixLogo&&global.PhoenixLogo.EYE){for(var ep=0;ep<global.PhoenixLogo.EYE.length;ep++)eyeMapped.push([r2(ox+global.PhoenixLogo.EYE[ep][0]*s),r2(oy+global.PhoenixLogo.EYE[ep][1]*s)]);}
      else eyeMapped=[[ox,oy],[ox+logoDrawSize,oy],[ox+logoDrawSize,oy+logoDrawSize],[ox,oy+logoDrawSize]];
      logoOverlay = {
        mode: customShapes.length ? 'custom' : config.qrLogo, // built-in or imported SVG
        x: boxX, y: boxY, size: boxW,
        shapes: logoShapes,
        eyeCutout: eyeMapped
      };
    }

    return {
      width: total,
      height: total,
      rects: rects,
      compoundPolys: compoundPolys,
      compoundEllipses: compoundEllipses,
      bezierGroups: bezierGroups,
      textOutlines: [],
      liveTexts: [],
      logoOverlay: logoOverlay,
      qrMeta: { matrixSize: N, eclevel: ec }
    };
  }

  // --- MAIN UNIVERSAL VECTOR GENERATOR ---
  function generateVectorBarcode(config) {
    var bwipjs = global.bwipjs;
    if (!bwipjs) throw new Error('Moteur bwip-js non chargé.');

    var bcid = config.bcid || 'ean13';
    var text = String(config.text || '').trim();
    if (!text) throw new Error('Veuillez saisir des données à encoder.');

    var barColor = normalizeColorSpec(config.barColor || { mode: 'k100' });
    var textColor = normalizeColorSpec(config.textColor || config.barColor || { mode: 'k100' });
    var eyeColor = normalizeColorSpec(config.eyeColor || { mode: 'rgb', hex: '#F24405' });
    var bgColor = normalizeColorSpec(config.bgColor || { mode: 'rgb', hex: '#FFFFFF' });

    var unit = config.unit || 'mm';
    var mag = Math.max(25, Math.min(400, parseFloat(config.magnification) || 100)) / 100;
    var targetWidthPt = toPoints(config.widthValue || 40, unit) * mag;
    var isDesignerQR = (bcid === 'qrcode') && (config.designerQR !== false);

    var geom;
    if (isDesignerQR) {
      geom = generateDesignerQR(bwipjs, {
        text: text,
        eclevel: config.eclevel || 'M',
        quietZone: config.quietZone !== undefined ? Number(config.quietZone) : 4,
        qrDotStyle: config.qrDotStyle || 'square',
        qrEyeStyle: config.qrEyeStyle || 'square',
        useEyeColor: !!config.useEyeColor,
        qrLogo: config.qrLogo || 'none',
        qrCustomShapes: config.qrCustomShapes || []
      });
    } else {
      var isEanUpcFamily = /^(ean|upc|isbn|issn|ismn)/i.test(bcid);
      var opts = {
        bcid: bcid,
        text: text,
        scale: 3, // High internal vector precision
        includetext: !!config.includeText,
        barcolor: barColor.hex.replace('#', ''),
        textcolor: textColor.hex.replace('#', ''),
        rotate: config.rotate || 'N'
      };
      if (config.textAlign && config.textAlign !== 'auto') {
        if (!isEanUpcFamily || config.textAlign !== 'center') {
          opts.textxalign = config.textAlign;
        }
      } else if (!isEanUpcFamily) {
        opts.textxalign = 'center';
      }

      // Symbology-specific defaults (e.g. MaxiCode mode=2, parse)
      if (config.extraOpts) {
        for (var k in config.extraOpts) {
          if (Object.prototype.hasOwnProperty.call(config.extraOpts, k)) {
            opts[k] = config.extraOpts[k];
          }
        }
      }

      if (config.barHeightMm && !config.is2D) {
        opts.height = Math.max(4, Number(config.barHeightMm));
      }
      if (config.includeText) {
        if (config.textSizePt) opts.textsize = Math.max(5, Math.min(28, Number(config.textSizePt)));
        if (config.textFont) opts.textfont = config.textFont;
        if (config.altText && String(config.altText).trim()) opts.alttext = String(config.altText).trim();
        if (config.textYAlign && config.textYAlign !== 'below') opts.textyalign = config.textYAlign;
        if (config.textYOffset !== undefined && Number(config.textYOffset) !== 0) opts.textyoffset = Number(config.textYOffset);
        if (config.textGaps !== undefined && Number(config.textGaps) > 0) opts.textgaps = Number(config.textGaps);
      }
      if (config.showBorder) {
        opts.showborder = true;
        opts.borderwidth = Math.max(1, Number(config.borderWidth) || 2);
        opts.borderleft = Math.max(0, Number(config.borderPad) || 4);
        opts.borderright = Math.max(0, Number(config.borderPad) || 4);
        opts.bordertop = Math.max(0, Number(config.borderPad) || 4);
        opts.borderbottom = Math.max(0, Number(config.borderPad) || 4);
        if (config.borderColor) {
          var bc = normalizeColorSpec(config.borderColor);
          opts.bordercolor = bc.hex.replace('#', '');
        }
      }
      if (config.inkspread && Number(config.inkspread) > 0) {
        // Bar Width Reduction (BWR) in points (bwip-js uses inkspread in pts)
        opts.inkspread = Number(config.inkspread);
      }
      if (config.includeCheck) {
        opts.includecheck = true;
      }
      if (config.guardwhitespace && (bcid === 'ean13' || bcid === 'ean8' || bcid === 'upca' || bcid === 'upce' || bcid === 'isbn')) {
        opts.guardwhitespace = true;
      }
      if (config.paddingPt !== undefined && Number(config.paddingPt) > 0) {
        opts.padding = Number(config.paddingPt);
      }
      if (config.eclevel && /qr/i.test(bcid) && bcid !== 'swissqrcode' && bcid !== 'd3aqr') {
        var ec = config.eclevel;
        if (bcid === 'microqrcode' && ec === 'H') ec = 'M';
        if (bcid === 'rectangularmicroqrcode' && ec !== 'M' && ec !== 'H') ec = 'M';
        opts.eclevel = ec;
      }

      var drawing = createVectorDrawing(bwipjs, config);
      geom = bwipjs.render(opts, drawing);
    }

    var scalePt = geom.width > 0 ? (targetWidthPt / geom.width) : 1;
    var targetHeightPt = geom.height * scalePt;

    return {
      version: '1.1',
      bcid: bcid,
      symName: config.symName || bcid,
      text: text,
      is2D: !!config.is2D,
      width: geom.width,
      height: geom.height,
      targetWidthPt: r2(targetWidthPt),
      targetHeightPt: r2(targetHeightPt),
      targetWidthMm: r2(targetWidthPt / MM_TO_PT),
      targetHeightMm: r2(targetHeightPt / MM_TO_PT),
      scalePt: scalePt,
      textMode: config.textMode || 'outlines', // 'outlines' | 'live'
      mergeCompound: !!config.mergeCompound,
      overprintFill: !!config.overprintFill,
      createLayer: config.createLayer !== false,
      placement: config.placement || 'center', // 'center' | 'selection' | 'replace' | 'origin'
      background: {
        enabled: !!config.includeBackground,
        color: bgColor
      },
      barColor: barColor,
      textColor: textColor,
      eyeColor: eyeColor,
      rects: geom.rects,
      compoundPolys: geom.compoundPolys,
      compoundEllipses: geom.compoundEllipses,
      bezierGroups: geom.bezierGroups,
      textOutlines: geom.textOutlines,
      liveTexts: geom.liveTexts,
      logoOverlay: geom.logoOverlay,
      qrMeta: geom.qrMeta || null
    };
  }

  // --- HELPER: Convert Bezier command array to SVG `d` string ---
  function subpathToSvgD(sub) {
    var out = '';
    for (var i = 0; i < sub.length; i++) {
      var c = sub[i];
      if (c[0] === 'M' || c[0] === 'L') out += c[0] + c[1] + ' ' + c[2];
      else if (c[0] === 'C') out += 'C' + c[1] + ' ' + c[2] + ' ' + c[3] + ' ' + c[4] + ' ' + c[5] + ' ' + c[6];
      else if (c[0] === 'Z') out += 'Z';
    }
    return out;
  }

  function polyToSvgD(pts) {
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) d += 'L' + pts[i][0] + ' ' + pts[i][1];
    return d + 'Z';
  }

  function resolveHex(roleOrHex, ir) {
    if (!roleOrHex || roleOrHex === 'bar') return ir.barColor.hex;
    if (roleOrHex === 'eye') return ir.eyeColor.hex;
    if (roleOrHex === 'text') return ir.textColor.hex;
    if (roleOrHex[0] === '#') return roleOrHex;
    return ir.barColor.hex;
  }

  // --- EXPORT 100% VECTOR SVG ---
  function irToSVG(ir, opts) {
    opts = opts || {};
    var includePhysical = opts.physicalSize !== false;
    var wAttr = includePhysical ? (' width="' + ir.targetWidthMm + 'mm" height="' + ir.targetHeightMm + 'mm"') : '';
    var lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<svg xmlns="http://www.w3.org/2000/svg"' + wAttr + ' viewBox="0 0 ' + ir.width + ' ' + ir.height + '">');

    var defs = [];
    var clipCount = 0;

    // Fire gradient for Phoenix center logo if enabled
    if (ir.logoOverlay && ir.logoOverlay.mode === 'phoenix-fire') {
      defs.push(
        '<linearGradient id="phxQrFire" x1="50%" y1="100%" x2="50%" y2="0%">' +
        '<stop offset="0%" stop-color="#C81912"/>' +
        '<stop offset="35%" stop-color="#F24405"/>' +
        '<stop offset="70%" stop-color="#FF8C00"/>' +
        '<stop offset="100%" stop-color="#FFD84D"/>' +
        '</linearGradient>'
      );
    }

    var body = [];
    if (ir.background && ir.background.enabled) {
      body.push('  <rect x="0" y="0" width="' + ir.width + '" height="' + ir.height + '" fill="' + ir.background.color.hex + '"/>');
    }

    // Rectangles grouped by color for super-clean SVG
    var rectByColor = {};
    for (var i = 0; i < ir.rects.length; i++) {
      var rc = ir.rects[i];
      var col = resolveHex(rc[4], ir);
      if (!rectByColor[col]) rectByColor[col] = [];
      rectByColor[col].push(rc);
    }
    for (var rCol in rectByColor) {
      if (!Object.prototype.hasOwnProperty.call(rectByColor, rCol)) continue;
      var arr = rectByColor[rCol];
      body.push('  <g fill="' + rCol + '">');
      for (var ri = 0; ri < arr.length; ri++) {
        var r = arr[ri];
        body.push('    <rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '"/>');
      }
      body.push('  </g>');
    }

    // Compound Polygons (2D matrices, hexagons, finder rings)
    for (var ci = 0; ci < ir.compoundPolys.length; ci++) {
      var cp = ir.compoundPolys[ci];
      var cpCol = resolveHex(cp.role || cp.color, ir);
      var clipAttr = '';
      if (cp.clip && cp.clip.length) {
        var cid = 'phxClip' + (clipCount++);
        var cd = cp.clip.map(polyToSvgD).join('');
        defs.push('<clipPath id="' + cid + '"><path d="' + cd + '" clip-rule="nonzero"/></clipPath>');
        clipAttr = ' clip-path="url(#' + cid + ')"';
      }
      var dPoly = cp.paths.map(polyToSvgD).join('');
      body.push('  <path d="' + dPoly + '" fill="' + cpCol + '" fill-rule="evenodd"' + clipAttr + '/>');
    }

    // Compound Ellipses (DotCode, MaxiCode rings, QR circle dots/eyes)
    for (var ei = 0; ei < ir.compoundEllipses.length; ei++) {
      var ce = ir.compoundEllipses[ei];
      var ceCol = resolveHex(ce.role || ce.color, ir);
      var dEll = '';
      for (var k = 0; k < ce.items.length; k++) {
        var it = ce.items[k];
        dEll += subpathToSvgD(ellipseSubpath(it[0], it[1], it[2], it[3]));
      }
      body.push('  <path d="' + dEll + '" fill="' + ceCol + '" fill-rule="evenodd"/>');
    }

    // Bezier Groups (rounded QR modules, leaf eyes)
    for (var bi = 0; bi < ir.bezierGroups.length; bi++) {
      var bg = ir.bezierGroups[bi];
      var bgCol = resolveHex(bg.role || bg.color, ir);
      var dBez = bg.subpaths.map(subpathToSvgD).join('');
      body.push('  <path d="' + dBez + '" fill="' + bgCol + '" fill-rule="evenodd"/>');
    }

    // Vectorized Text Outlines OR Live SVG Text
    if (ir.textMode === 'live' && ir.liveTexts.length) {
      for (var ti = 0; ti < ir.liveTexts.length; ti++) {
        var lt = ir.liveTexts[ti];
        var tCol = resolveHex(lt.color || 'text', ir);
        var esc = lt.str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        var tf = lt.rotate ? (' transform="rotate(' + (-lt.rotate) + ' ' + lt.x + ' ' + lt.y + ')"') : '';
        body.push('  <text x="' + lt.x + '" y="' + lt.y + '" font-family="\'OCR-B\', \'Courier New\', monospace" font-size="' + lt.fontSize + '" fill="' + tCol + '"' + tf + '>' + esc + '</text>');
      }
    } else if (ir.textOutlines.length) {
      for (var oi = 0; oi < ir.textOutlines.length; oi++) {
        var to = ir.textOutlines[oi];
        var oCol = resolveHex(to.color || 'text', ir);
        var dTxt = to.subpaths.map(subpathToSvgD).join('');
        body.push('  <path d="' + dTxt + '" fill="' + oCol + '" fill-rule="evenodd"/>');
      }
    }

    // Center Phoenix Barcode Logo inside QR
    if (ir.logoOverlay) {
      var lo = ir.logoOverlay;
      var logoFill = lo.mode === 'phoenix-fire' ? 'url(#phxQrFire)' : ir.barColor.hex;
      var dLogo = lo.shapes.map(polyToSvgD).join('') + polyToSvgD(lo.eyeCutout);
      body.push('  <path id="phoenix-qr-emblem" d="' + dLogo + '" fill="' + logoFill + '" fill-rule="evenodd"/>');
    }

    if (defs.length) {
      lines.push('  <defs>' + defs.join('') + '</defs>');
    }
    lines = lines.concat(body);
    lines.push('</svg>');
    return lines.join('\n');
  }

  // --- EXPORT 100% VECTOR POSTSCRIPT EPS (CMYK / RGB) ---
  function psColorCmd(colorSpec, overrideHex) {
    if (overrideHex && overrideHex !== colorSpec.hex) {
      var rgb = hexToRgb(overrideHex);
      if (colorSpec.mode === 'cmyk' || colorSpec.mode === 'spot') {
        var cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
        return (cmyk.c / 100).toFixed(4) + ' ' + (cmyk.m / 100).toFixed(4) + ' ' + (cmyk.y / 100).toFixed(4) + ' ' + (cmyk.k / 100).toFixed(4) + ' setcmykcolor';
      }
      return (rgb.r / 255).toFixed(4) + ' ' + (rgb.g / 255).toFixed(4) + ' ' + (rgb.b / 255).toFixed(4) + ' setrgbcolor';
    }
    if (colorSpec.mode === 'cmyk' || colorSpec.mode === 'spot' || colorSpec.mode === 'registration') {
      return (colorSpec.c / 100).toFixed(4) + ' ' + (colorSpec.m / 100).toFixed(4) + ' ' + (colorSpec.y / 100).toFixed(4) + ' ' + (colorSpec.k / 100).toFixed(4) + ' setcmykcolor';
    }
    return (colorSpec.r / 255).toFixed(4) + ' ' + (colorSpec.g / 255).toFixed(4) + ' ' + (colorSpec.b / 255).toFixed(4) + ' setrgbcolor';
  }

  function irToEPS(ir) {
    var s = ir.scalePt;
    var W = ir.targetWidthPt;
    var H = ir.targetHeightPt;
    function px(x) { return (x * s).toFixed(3); }
    function py(y) { return (H - y * s).toFixed(3); } // PostScript Y-up!

    var out = [
      '%!PS-Adobe-3.0 EPSF-3.0',
      '%%Creator: Phoenix Code v1.2.2 by AMRANI Hani (@Karonxcx) — Vector Barcode & QR Studio',
      '%%Title: ' + ir.symName + ' - ' + ir.text.replace(/[\r\n]/g, ' ').slice(0, 60),
      '%%BoundingBox: 0 0 ' + Math.ceil(W) + ' ' + Math.ceil(H),
      '%%HiResBoundingBox: 0.000 0.000 ' + W.toFixed(3) + ' ' + H.toFixed(3),
      '%%LanguageLevel: 2',
      '%%EndComments',
      'gsave'
    ];

    function emitSubpath(sub) {
      for (var i = 0; i < sub.length; i++) {
        var c = sub[i];
        if (c[0] === 'M') out.push(px(c[1]) + ' ' + py(c[2]) + ' moveto');
        else if (c[0] === 'L') out.push(px(c[1]) + ' ' + py(c[2]) + ' lineto');
        else if (c[0] === 'C') out.push(px(c[1]) + ' ' + py(c[2]) + ' ' + px(c[3]) + ' ' + py(c[4]) + ' ' + px(c[5]) + ' ' + py(c[6]) + ' curveto');
        else if (c[0] === 'Z') out.push('closepath');
      }
    }

    function emitPoly(pts) {
      out.push(px(pts[0][0]) + ' ' + py(pts[0][1]) + ' moveto');
      for (var i = 1; i < pts.length; i++) {
        out.push(px(pts[i][0]) + ' ' + py(pts[i][1]) + ' lineto');
      }
      out.push('closepath');
    }

    if (ir.background && ir.background.enabled) {
      out.push(psColorCmd(ir.background.color));
      out.push('newpath 0 0 moveto ' + W.toFixed(3) + ' 0 lineto ' + W.toFixed(3) + ' ' + H.toFixed(3) + ' lineto 0 ' + H.toFixed(3) + ' lineto closepath fill');
    }

    // Rects
    for (var i = 0; i < ir.rects.length; i++) {
      var rc = ir.rects[i];
      var cSpec = rc[4] === 'eye' ? ir.eyeColor : ir.barColor;
      var ovHex = (rc[4] && rc[4][0] === '#') ? rc[4] : null;
      out.push(psColorCmd(cSpec, ovHex));
      out.push('newpath ' + px(rc[0]) + ' ' + py(rc[1]) + ' moveto ' + px(rc[0] + rc[2]) + ' ' + py(rc[1]) + ' lineto ' + px(rc[0] + rc[2]) + ' ' + py(rc[1] + rc[3]) + ' lineto ' + px(rc[0]) + ' ' + py(rc[1] + rc[3]) + ' lineto closepath fill');
    }

    // Compound Polys
    for (var ci = 0; ci < ir.compoundPolys.length; ci++) {
      var cp = ir.compoundPolys[ci];
      var cpSpec = cp.role === 'eye' ? ir.eyeColor : ir.barColor;
      out.push(psColorCmd(cpSpec, cp.color));
      out.push('newpath');
      for (var pi = 0; pi < cp.paths.length; pi++) emitPoly(cp.paths[pi]);
      out.push('eofill');
    }

    // Compound Ellipses
    for (var ei = 0; ei < ir.compoundEllipses.length; ei++) {
      var ce = ir.compoundEllipses[ei];
      var ceSpec = ce.role === 'eye' ? ir.eyeColor : ir.barColor;
      out.push(psColorCmd(ceSpec, ce.color));
      out.push('newpath');
      for (var k = 0; k < ce.items.length; k++) {
        var it = ce.items[k];
        emitSubpath(ellipseSubpath(it[0], it[1], it[2], it[3]));
      }
      out.push('eofill');
    }

    // Bezier Groups
    for (var bi = 0; bi < ir.bezierGroups.length; bi++) {
      var bg = ir.bezierGroups[bi];
      var bgSpec = bg.role === 'eye' ? ir.eyeColor : ir.barColor;
      out.push(psColorCmd(bgSpec, bg.color));
      out.push('newpath');
      for (var si = 0; si < bg.subpaths.length; si++) emitSubpath(bg.subpaths[si]);
      out.push('eofill');
    }

    // Outlined Text (always pure vector curves in EPS!)
    for (var oi = 0; oi < ir.textOutlines.length; oi++) {
      var to = ir.textOutlines[oi];
      out.push(psColorCmd(ir.textColor, to.color));
      out.push('newpath');
      for (var ts = 0; ts < to.subpaths.length; ts++) emitSubpath(to.subpaths[ts]);
      out.push('eofill');
    }

    // Center Phoenix Logo
    if (ir.logoOverlay) {
      var lo = ir.logoOverlay;
      out.push(lo.mode === 'phoenix-fire' ? '0.0000 0.7200 0.9800 0.0000 setcmykcolor' : psColorCmd(ir.barColor));
      out.push('newpath');
      for (var ls = 0; ls < lo.shapes.length; ls++) emitPoly(lo.shapes[ls]);
      emitPoly(lo.eyeCutout);
      out.push('eofill');
    }

    out.push('grestore');
    out.push('showpage');
    out.push('%%EOF');
    return out.join('\n');
  }

  function logoToEPS(payload) {
    var s = Number(payload.scalePt) || 1;
    var W = payload.width * s;
    var H = payload.height * s;
    function px(x) { return (x * s).toFixed(3); }
    function py(y) { return (H - y * s).toFixed(3); }

    var colorCmd = '0.0000 0.0000 0.0000 1.0000 setcmykcolor';
    if (payload.colorMode === 'fire') {
      colorCmd = '0.0000 0.7200 0.9800 0.0000 setcmykcolor';
    } else if (payload.colorMode === 'custom' && payload.customColor) {
      colorCmd = psColorCmd(normalizeColorSpec(payload.customColor));
    }

    var out = [
      '%!PS-Adobe-3.0 EPSF-3.0',
      '%%Creator: Phoenix Code — Master Vector Barcode Phoenix Logo',
      '%%Title: Phoenix Code Logo Vectoriel',
      '%%BoundingBox: 0 0 ' + Math.ceil(W) + ' ' + Math.ceil(H),
      '%%HiResBoundingBox: 0.000 0.000 ' + W.toFixed(3) + ' ' + H.toFixed(3),
      '%%LanguageLevel: 2',
      '%%EndComments',
      'gsave',
      colorCmd,
      'newpath'
    ];
    for (var i = 0; i < payload.polygons.length; i++) {
      var pts = payload.polygons[i];
      out.push(px(pts[0][0]) + ' ' + py(pts[0][1]) + ' moveto');
      for (var j = 1; j < pts.length; j++) out.push(px(pts[j][0]) + ' ' + py(pts[j][1]) + ' lineto');
      out.push('closepath');
    }
    if (payload.eyeCutout && payload.eyeCutout.length >= 3) {
      var e = payload.eyeCutout;
      out.push(px(e[0][0]) + ' ' + py(e[0][1]) + ' moveto');
      for (var k = 1; k < e.length; k++) out.push(px(e[k][0]) + ' ' + py(e[k][1]) + ' lineto');
      out.push('closepath');
    }
    out.push('eofill');
    out.push('grestore');
    out.push('showpage');
    out.push('%%EOF');
    return out.join('\n');
  }

  global.PhoenixVectorEngine = {
    MM_TO_PT: MM_TO_PT,
    toPoints: toPoints,
    hexToRgb: hexToRgb,
    rgbToCmyk: rgbToCmyk,
    cmykToHex: cmykToHex,
    normalizeColorSpec: normalizeColorSpec,
    generateVectorBarcode: generateVectorBarcode,
    irToSVG: irToSVG,
    irToEPS: irToEPS,
    logoToEPS: logoToEPS
  };
})(typeof window !== 'undefined' ? window : globalThis);
