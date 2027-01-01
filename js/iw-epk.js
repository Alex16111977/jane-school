/* eEPK-Zeichner für die Klassenarbeit auf iw-egb.html (LS 3).
   Symbole und Farbcode wie in der Lernwebsite zu LS 3 (Ereignis rot, Funktion grün, Organisationseinheit gelb,
   Informationsobjekt blau), nur gedämpft für den dunklen Hintergrund.
   UMD: im Browser window.IwEpk, in Node require('./iw-epk.js') — erzeugt SVG als Text, so lässt es sich ohne Browser prüfen.

   Modell = Liste von Knoten, von oben nach unten:
     {t:'E', x:'Text'}                                  Ereignis
     {t:'F', x:'Text', org:'Lager', io:[{x:'WWS', k:'sys'|'doc', d:'r'|'w'|'rw'}]}
     {t:'P', x:'Text'}                                  Prozesswegweiser
     {t:'X', op:'XOR'|'UND'|'ODER', br:[[...],[...]], join:'XOR'|'UND'|'ODER'|null}
   op '' = Verzweigung OHNE Konnektor (nur für Fehlerbeispiele).
   "|" im Text = erlaubte Trennstelle. mark:'3' an einem Knoten (jmark am Zusammenführen) zeichnet eine Nummer. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) { module.exports = factory(); } else { root.IwEpk = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var D = { W: 146, H: 46, OW: 88, OH: 34, LO: 14, IW: 108, IH: 40, LI: 30, R: 18, GAP: 24, BG: 20, PAD: 12, FS: 12 };
    var COL = {
        e: ['rgba(248,113,113,.16)', '#e98b8b'], f: ['rgba(74,222,128,.14)', '#6cc98d'], o: ['rgba(250,204,21,.13)', '#d9bd55'],
        i: ['rgba(96,165,250,.15)', '#7aa9e8'], k: ['rgba(255,255,255,.07)', '#cbd5e1'], line: '#9fb0c9', text: '#eef1f7'
    };

    function assign(a, b) { Object.keys(b || {}).forEach(function (k) { a[k] = b[k]; }); return a; }
    function E(x, o) { return assign({ t: 'E', x: x }, o); }
    function F(x, org, io, o) { return assign({ t: 'F', x: x, org: org || null, io: io || [] }, o); }
    function P(x, o) { return assign({ t: 'P', x: x }, o); }
    function X(op, br, join, o) { return assign({ t: 'X', op: op, br: br, join: join || null }, o); }
    function I(x, k, d) { return { x: x, k: k, d: d }; }

    function plain(s) { return String(s).replace(/\|/g, ''); }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

    /* Zeilenumbruch nach geschätzter Zeichenbreite (ohne DOM, damit auch in Node prüfbar) */
    function wrap(text, width, fs) {
        var max = Math.max(4, Math.floor(width / (fs * 0.54)));
        var lines = [], cur = '';
        String(text).split(/\s+/).forEach(function (w) {
            var p = plain(w), add = cur ? cur + ' ' + p : p;
            if (add.length <= max) { cur = add; return; }
            if (p.length > max && w.indexOf('|') > -1) {
                if (cur) { lines.push(cur); }
                var head = '';
                w.split('|').forEach(function (part) {
                    if (head && (head + part).length + 1 > max) { lines.push(head + '-'); head = part; } else { head += part; }
                });
                cur = head;
                return;
            }
            if (cur) { lines.push(cur); }
            cur = p;
        });
        if (cur) { lines.push(cur); }
        return lines;
    }

    /* ---------- Maße ---------- */
    function sizeNode(n) {
        var lines = wrap(n.x, D.W - (n.t === 'E' ? 30 : 14), D.FS);
        var h = Math.max(D.H, lines.length * 14 + 16);
        var org = n.org ? wrap(n.org, D.OW - 12, 11) : null;
        var orgH = org ? Math.max(D.OH, org.length * 13 + 14) : 0;
        var ios = (n.io || []).map(function (o) {
            var l = wrap(o.x, D.IW - 14, 11);
            return { o: o, lines: l, h: Math.max(D.IH, l.length * 13 + 22) };
        });
        var ioH = ios.reduce(function (a, b) { return a + b.h; }, 0) + Math.max(0, ios.length - 1) * 8;
        var extra = n.mark ? 10 : 0;
        return { lines: lines, h: h, org: org, orgH: orgH, ios: ios, ioH: ioH, H: Math.max(h, orgH, ioH) + extra, extra: extra,
            l: D.W / 2 + (org ? D.LO + D.OW : 0) + (n.mark ? 10 : 0), r: D.W / 2 + (ios.length ? D.LI + D.IW : 0) + (n.t === 'P' ? 12 : 0) };
    }
    function measure(seq) {
        var l = D.W / 2, r = D.W / 2, h = 0, items = [];
        seq.forEach(function (n, i) {
            var m = n.t === 'X' ? measureSplit(n) : sizeNode(n);
            l = Math.max(l, m.l); r = Math.max(r, m.r);
            h += (i ? D.GAP : 0) + m.H;
            items.push({ n: n, m: m });
        });
        return { l: l, r: r, H: h, items: items };
    }
    function measureSplit(n) {
        var br = n.br.map(measure), xs = [], x = 0;
        br.forEach(function (b, i) { x += i ? br[i - 1].r + D.BG + b.l : 0; xs.push(x); });
        var mid = (xs[0] + xs[xs.length - 1]) / 2;
        var offs = xs.map(function (v) { return v - mid; });
        var l = Math.max.apply(null, br.map(function (b, i) { return b.l - offs[i]; }));
        var r = Math.max.apply(null, br.map(function (b, i) { return b.r + offs[i]; }));
        var inner = Math.max.apply(null, br.map(function (b) { return b.H; }));
        var H = D.R * 2 + D.GAP + inner + (n.join ? D.GAP + D.R * 2 : 0);
        return { br: br, offs: offs, l: Math.max(l, D.R + 12), r: Math.max(r, D.R + 12), H: H, inner: inner };
    }

    /* ---------- Zeichnen ---------- */
    function f1(v) { return Math.round(v * 10) / 10; }
    function textBlock(out, cx, cy, lines, fs, weight) {
        var lh = fs + 2, y0 = cy - (lines.length - 1) * lh / 2 + fs * 0.35;
        out.push('<text text-anchor="middle" font-size="' + fs + '" fill="' + COL.text + '"' + (weight ? ' font-weight="' + weight + '"' : '') + '>' +
            lines.map(function (ln, i) { return '<tspan x="' + f1(cx) + '" y="' + f1(y0 + i * lh) + '">' + esc(ln) + '</tspan>'; }).join('') + '</text>');
    }
    function line(out, d) { out.push('<path d="' + d + '" fill="none" stroke="' + COL.line + '" stroke-width="1.6"/>'); }
    function head(out, x, y, dir) {   /* Pfeilspitze am Punkt (x,y); dir: d,l,r */
        var s = 6, h = 3.8, p;
        if (dir === 'd') { p = [x, y, x - h, y - s, x + h, y - s]; }
        else if (dir === 'l') { p = [x, y, x + s, y - h, x + s, y + h]; }
        else { p = [x, y, x - s, y - h, x - s, y + h]; }
        out.push('<polygon points="' + p.map(f1).join(' ') + '" fill="' + COL.line + '"/>');
    }
    function shape(out, kind, x, y, w, h) {   /* x,y = links oben */
        var c = COL[kind] || COL.f, st = ' fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.6"';
        if (kind === 'e') {
            var a = 14;
            out.push('<polygon points="' + [x, y + h / 2, x + a, y, x + w - a, y, x + w, y + h / 2, x + w - a, y + h, x + a, y + h].map(f1).join(' ') + '"' + st + '/>');
        } else if (kind === 'f') {
            out.push('<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + w + '" height="' + f1(h) + '" rx="11"' + st + '/>');
        } else if (kind === 'o') {
            out.push('<ellipse cx="' + f1(x + w / 2) + '" cy="' + f1(y + h / 2) + '" rx="' + f1(w / 2) + '" ry="' + f1(h / 2) + '"' + st + '/>');
        } else if (kind === 'sys') {
            var e = 6, ci = COL.i, s2 = ' fill="' + ci[0] + '" stroke="' + ci[1] + '" stroke-width="1.6"';
            out.push('<path d="M' + f1(x) + ' ' + f1(y + e) + ' V' + f1(y + h - e) + ' A' + (w / 2) + ' ' + e + ' 0 0 0 ' + f1(x + w) + ' ' + f1(y + h - e) +
                ' V' + f1(y + e) + ' A' + (w / 2) + ' ' + e + ' 0 0 0 ' + f1(x) + ' ' + f1(y + e) + ' Z"' + s2 + '/>');
            out.push('<path d="M' + f1(x) + ' ' + f1(y + e) + ' A' + (w / 2) + ' ' + e + ' 0 0 0 ' + f1(x + w) + ' ' + f1(y + e) + '" fill="none" stroke="' + ci[1] + '" stroke-width="1.6"/>');
        } else if (kind === 'doc') {
            var cd = COL.i, b = y + h;
            out.push('<path d="M' + f1(x) + ' ' + f1(y) + ' H' + f1(x + w) + ' V' + f1(b - 7) + ' Q' + f1(x + w * 0.75) + ' ' + f1(b - 17) + ' ' + f1(x + w * 0.5) + ' ' + f1(b - 7) +
                ' Q' + f1(x + w * 0.25) + ' ' + f1(b + 3) + ' ' + f1(x) + ' ' + f1(b - 7) + ' Z" fill="' + cd[0] + '" stroke="' + cd[1] + '" stroke-width="1.6"/>');
        }
    }
    function badge(out, x, y, label) {
        out.push('<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="10" fill="#fbbf24"/><text x="' + f1(x) + '" y="' + f1(y + 4) +
            '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1f1500">' + esc(label) + '</text>');
    }
    function box(out, x0, y0, w, h, label) { out.boxes.push({ x0: x0, y0: y0, x1: x0 + w, y1: y0 + h, label: label }); }

    function conn(out, cx, cy, op, mark) {
        var c = COL.k;
        out.push('<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + D.R + '" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.6"/>');
        out.push('<text x="' + f1(cx) + '" y="' + f1(cy + 4) + '" text-anchor="middle" font-size="' + (op.length > 3 ? 10.5 : 11) + '" font-weight="800" fill="' + COL.text + '">' + esc(op) + '</text>');
        box(out, cx - D.R, cy - D.R, D.R * 2, D.R * 2, op);
        if (mark) { badge(out, cx + D.R + 6, cy - D.R + 2, mark); }
    }
    function drawNode(it, cx, y, out) {
        var n = it.n, m = it.m, top = y + m.extra + (m.H - m.extra - m.h) / 2, mid = top + m.h / 2, left = cx - D.W / 2;
        if (n.t === 'P') { shape(out, 'e', left + 12, top - 8, D.W, m.h); }
        shape(out, n.t === 'E' ? 'e' : 'f', left, top, D.W, m.h);
        textBlock(out, cx, mid, m.lines, D.FS);
        box(out, left, top, D.W, m.h, plain(n.x));
        if (m.org) {
            var ox = left - D.LO - D.OW, oh = m.orgH;
            line(out, 'M' + f1(left - D.LO) + ' ' + f1(mid) + ' H' + f1(left));
            shape(out, 'o', ox, mid - oh / 2, D.OW, oh);
            textBlock(out, ox + D.OW / 2, mid, m.org, 11);
            box(out, ox, mid - oh / 2, D.OW, oh, plain(n.org));
        }
        if (m.ios.length) {
            var ix = cx + D.W / 2 + D.LI, iy = y + m.extra + (m.H - m.extra - m.ioH) / 2, k = m.ios.length;
            m.ios.forEach(function (io, i) {
                var imid = iy + io.h / 2 - 2, from = mid + (i - (k - 1) / 2) * 12, x0 = cx + D.W / 2, bend = x0 + D.LI / 2;
                line(out, Math.abs(from - imid) < 0.6 ? 'M' + f1(x0) + ' ' + f1(from) + ' H' + f1(ix)
                    : 'M' + f1(x0) + ' ' + f1(from) + ' H' + f1(bend) + ' V' + f1(imid) + ' H' + f1(ix));
                if (io.o.d === 'r' || io.o.d === 'rw') { head(out, x0, from, 'l'); }
                if (io.o.d === 'w' || io.o.d === 'rw') { head(out, ix, imid, 'r'); }
                shape(out, io.o.k === 'sys' ? 'sys' : 'doc', ix, iy, D.IW, io.h);
                textBlock(out, ix + D.IW / 2, iy + io.h / 2 + (io.o.k === 'sys' ? 3 : -4), io.lines, 11);
                box(out, ix, iy, D.IW, io.h, plain(io.o.x));
                iy += io.h + 8;
            });
        }
        if (n.mark) { badge(out, left + 2, top - 1, n.mark); }
        return { top: top, bottom: top + m.h };
    }
    function topOf(m, y) {   /* Oberkante des ersten Elements einer Folge */
        var first = m.items[0];
        if (!first) { return y; }
        if (first.n.t === 'X') { return y; }
        return y + first.m.extra + (first.m.H - first.m.extra - first.m.h) / 2;
    }
    function drawSeq(m, cx, y, out) {
        var prevBottom = null;
        m.items.forEach(function (it) {
            var nextTop = topOf({ items: [it] }, y);
            if (prevBottom !== null) {
                line(out, 'M' + f1(cx) + ' ' + f1(prevBottom) + ' V' + f1(nextTop));
                if (!(it.n.t === 'X' && !it.n.op)) { head(out, cx, nextTop, 'd'); }
            }
            var r = it.n.t === 'X' ? drawSplit(it, cx, y, out) : drawNode(it, cx, y, out);
            prevBottom = r.bottom;
            y += it.m.H + D.GAP;
        });
        return { bottom: prevBottom };
    }
    function drawSplit(it, cx, y, out) {
        var n = it.n, m = it.m, R = D.R, cyOpen = y + R, yTop = y + 2 * R + D.GAP, bottoms = [];
        if (n.op) { conn(out, cx, cyOpen, n.op, n.mark); }
        else {
            line(out, 'M' + f1(cx) + ' ' + f1(y) + ' V' + f1(cyOpen));
            if (n.mark) { badge(out, cx + 14, cyOpen - 12, n.mark); }
        }
        m.br.forEach(function (b, i) {
            var x = cx + m.offs[i], t = topOf(b, yTop), r0 = n.op ? R : 0;
            if (Math.abs(x - cx) < 1) { line(out, 'M' + f1(cx) + ' ' + f1(cyOpen + r0) + ' V' + f1(t)); }
            else { line(out, 'M' + f1(cx + (x < cx ? -r0 : r0)) + ' ' + f1(cyOpen) + ' H' + f1(x) + ' V' + f1(t)); }
            head(out, x, t, 'd');
            bottoms.push(drawSeq(b, x, yTop, out).bottom);
        });
        if (!n.join) { return { top: y, bottom: Math.max.apply(null, bottoms) }; }
        var cyJoin = yTop + m.inner + D.GAP + R;
        m.br.forEach(function (b, i) {
            var x = cx + m.offs[i];
            if (Math.abs(x - cx) < 1) { line(out, 'M' + f1(x) + ' ' + f1(bottoms[i]) + ' V' + f1(cyJoin - R)); head(out, x, cyJoin - R, 'd'); }
            else { line(out, 'M' + f1(x) + ' ' + f1(bottoms[i]) + ' V' + f1(cyJoin) + ' H' + f1(cx + (x < cx ? -R : R))); head(out, cx + (x < cx ? -R : R), cyJoin, x < cx ? 'r' : 'l'); }
        });
        conn(out, cx, cyJoin, n.join, n.jmark);
        return { top: y, bottom: cyJoin + R };
    }

    /* ---------- Beschreibung für Screenreader ---------- */
    function describe(seq) {
        return seq.map(function (n) {
            if (n.t === 'X') {
                return (n.op ? n.op + '-Konnektor' : 'Verzweigung ohne Konnektor') + ': [' + n.br.map(describe).join(' | ') + ']' + (n.join ? ', zusammengeführt mit ' + n.join : '');
            }
            var s = (n.t === 'E' ? 'Ereignis ' : n.t === 'F' ? 'Funktion ' : 'Prozesswegweiser ') + '„' + plain(n.x) + '“';
            if (n.org) { s += ' (' + plain(n.org) + ')'; }
            (n.io || []).forEach(function (o) { s += ', ' + (o.d === 'r' ? 'liest ' : o.d === 'w' ? 'schreibt ' : 'liest und schreibt ') + plain(o.x); });
            return s;
        }).join(' → ');
    }

    function layout(model, opts) {
        opts = opts || {};
        var m = measure(model), out = [];
        out.boxes = [];
        var W = Math.ceil(m.l + m.r + 2 * D.PAD), H = Math.ceil(m.H + 2 * D.PAD);
        drawSeq(m, D.PAD + m.l, D.PAD, out);
        var label = (opts.label ? opts.label + ': ' : 'eEPK: ') + describe(model);
        var svg = '<svg class="epk-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) +
            '" data-ax="' + ((D.PAD + m.l) / W).toFixed(3) + '" style="--w:' + W + 'px;max-width:' + W + 'px">' + out.join('') + '</svg>';
        return { width: W, height: H, boxes: out.boxes, svg: svg };
    }
    function svg(model, opts) { return layout(model, opts).svg; }
    function html(model, opts) { return '<div class="epk-scroll">' + svg(model, opts) + '</div>'; }

    /* einzelnes Symbol als kleine Grafik (für Erklärungen und Trainer) */
    function icon(kind) {
        var out = [];
        if (kind === 'E') { shape(out, 'e', 3, 5, 96, 34); }
        if (kind === 'F') { shape(out, 'f', 3, 5, 96, 34); }
        if (kind === 'P') { shape(out, 'e', 12, 2, 90, 32); shape(out, 'f', 2, 9, 90, 32); }
        if (kind === 'O') { shape(out, 'o', 3, 5, 96, 34); }
        if (kind === 'S') { shape(out, 'sys', 22, 3, 60, 40); }
        if (kind === 'D') { shape(out, 'doc', 22, 3, 60, 40); }
        if (kind === 'UND' || kind === 'ODER' || kind === 'XOR') { out.boxes = []; conn(out, 51, 22, kind); }
        return '<svg class="epk-ico" viewBox="0 0 104 46" aria-hidden="true" focusable="false">' + out.join('') + '</svg>';
    }

    /* ---------- Organigramm: {stabs:[name], depts:[{name, members:[nr|text]} oder {name, teams:[{no,label,members}]}]} ---------- */
    function boxSvg(out, x, y, w, h, lines, kind) {
        var col = { gf: ['rgba(250,204,21,.16)', '#d9bd55'], ld: ['rgba(250,204,21,.09)', '#b59c44'], st: ['rgba(167,139,250,.12)', '#a78bfa'], ma: ['rgba(255,255,255,.05)', '#8f9bb3'] }[kind];
        out.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="' + col[0] + '" stroke="' + col[1] + '" stroke-width="1.4"/>');
        var lh = 13, y0 = y + h / 2 - (lines.length - 1) * lh / 2 + 4;
        out.push('<text text-anchor="middle" font-size="11" fill="#eef1f7">' + lines.map(function (l, i) { return '<tspan x="' + (x + w / 2) + '" y="' + (y0 + i * lh) + '">' + l + '</tspan>'; }).join('') + '</text>');
    }
    function lineSvg(out, d, dashed) { out.push('<path d="' + d + '" fill="none" stroke="#9fb0c9" stroke-width="1.4"' + (dashed ? ' stroke-dasharray="5 4"' : '') + '/>'); }
    function orgChart(org) {
        var out = [], colW = 112, cols = [];
        org.depts.forEach(function (d) {
            if (d.teams) { d.teams.forEach(function (t) { cols.push({ d: d, t: t }); }); } else { cols.push({ d: d }); }
        });
        var inner = cols.length * colW, W = Math.max(inner, 300), off = (W - inner) / 2, cx = W / 2;
        var gfH = 34, stabH = 26, ldH = 38, maH = 24;
        boxSvg(out, cx - 66, 4, 132, gfH, ['Geschäftsführung'], 'gf');
        var y = 4 + gfH + 10;
        org.stabs.forEach(function (s) {
            lineSvg(out, 'M' + cx + ' ' + (y + stabH / 2) + ' H' + (cx + 24), true);
            boxSvg(out, cx + 24, y, 112, stabH, [s], 'st');
            y += stabH + 8;
        });
        var busY = y + 6;
        lineSvg(out, 'M' + cx + ' ' + (4 + gfH) + ' V' + busY);
        var ldY = busY + 12, centers = [];
        var col = 0, bottom = ldY;
        org.depts.forEach(function (d) {
            var span = d.teams ? d.teams.length : 1;
            var x0 = off + col * colW, mid = x0 + span * colW / 2;
            centers.push(mid);
            lineSvg(out, 'M' + mid + ' ' + busY + ' V' + ldY);
            boxSvg(out, mid - 52, ldY, 104, ldH, ['Leitung', d.name], 'ld');
            if (d.teams) {
                var tbus = ldY + ldH + 10, tlY = tbus + 10;
                var tc = d.teams.map(function (t, i) { return x0 + i * colW + colW / 2; });
                lineSvg(out, 'M' + mid + ' ' + (ldY + ldH) + ' V' + tbus);
                lineSvg(out, 'M' + tc[0] + ' ' + tbus + ' H' + tc[tc.length - 1]);
                d.teams.forEach(function (t, i) {
                    var c = tc[i];
                    lineSvg(out, 'M' + c + ' ' + tbus + ' V' + tlY);
                    boxSvg(out, c - 50, tlY, 100, ldH, ['Teamleitung', String(t.label || t.no)], 'ld');
                    var yy = tlY + ldH + 8, trunk = c - 40;
                    t.members.forEach(function (m, j) {
                        boxSvg(out, trunk + 12, yy, 70, maH, [typeof m === 'number' ? 'MA ' + m : m], 'ma');
                        lineSvg(out, 'M' + trunk + ' ' + (j ? yy - 8 - maH / 2 : tlY + ldH) + ' V' + (yy + maH / 2) + ' H' + (trunk + 12));
                        yy += maH + 8;
                    });
                    bottom = Math.max(bottom, yy);
                });
                col += span;
            } else {
                var yy2 = ldY + ldH + 8, trunk2 = mid - 42;
                d.members.forEach(function (m, j) {
                    boxSvg(out, trunk2 + 12, yy2, 72, maH, [typeof m === 'number' ? 'MA ' + m : m], 'ma');
                    lineSvg(out, 'M' + trunk2 + ' ' + (j ? yy2 - 8 - maH / 2 : ldY + ldH) + ' V' + (yy2 + maH / 2) + ' H' + (trunk2 + 12));
                    yy2 += maH + 8;
                });
                bottom = Math.max(bottom, yy2);
                col += 1;
            }
        });
        lineSvg(out, 'M' + centers[0] + ' ' + busY + ' H' + centers[centers.length - 1]);
        var H = bottom + 4;
        var label = 'Organigramm: Geschäftsführung, ' + org.stabs.length + ' Stabsstellen, Bereiche ' + org.depts.map(function (d) { return d.name; }).join(', ');
        return '<div class="epk-scroll"><svg class="kt-org" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '" style="width:100%;max-width:' + W + 'px;min-width:' + Math.round(W * 0.8) + 'px">' + out.join('') + '</svg></div>';
    }
    /* füllt alle <div data-epk="name"> aus window.IW_EPK */
    function mount(scope) {
        var lib = (typeof window !== 'undefined' && window.IW_EPK) || {};
        Array.prototype.forEach.call((scope || document).querySelectorAll('[data-epk]'), function (el) {
            var m = lib[el.getAttribute('data-epk')];
            if (m) { el.innerHTML = html(m, { label: el.getAttribute('data-label') }); }
        });
        Array.prototype.forEach.call((scope || document).querySelectorAll('[data-ico]'), function (el) { el.innerHTML = icon(el.getAttribute('data-ico')); });
    }
    /* Handy: Diagramme, die breiter als ihr Kasten sind, bekommen die Klasse is-wide (CSS zeigt den Wisch-Hinweis). */
    function watchWide() {
        if (typeof ResizeObserver === 'undefined' || typeof MutationObserver === 'undefined') { return; }
        var ro = new ResizeObserver(function (list) {
            list.forEach(function (e) {
                var box = e.target, wide = box.scrollWidth > box.clientWidth + 6, pic = box.querySelector('svg');
                box.classList.toggle('is-wide', wide);
                if (wide && pic && !box.getAttribute('data-pos')) {   // einmal: Hauptachse (Startereignis) in die Mitte
                    box.scrollLeft = Math.max(0, pic.getBoundingClientRect().width * (parseFloat(pic.getAttribute('data-ax')) || 0.5) - box.clientWidth / 2);
                    box.setAttribute('data-pos', '1');
                }
            });
        });
        var watch = function (node) {
            if (node.classList && node.classList.contains('epk-scroll')) { ro.observe(node); }
            Array.prototype.forEach.call(node.querySelectorAll('.epk-scroll'), function (b) { ro.observe(b); });
        };
        watch(document.body);
        new MutationObserver(function (list) {
            list.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { watch(n); } }); });
        }).observe(document.body, { childList: true, subtree: true });
    }
    /* erst bei DOMContentLoaded: dann sind auch die per defer geladenen Datendateien (window.IW_EPK) da */
    if (typeof document !== 'undefined') {
        var start = function () { mount(); watchWide(); };
        if (document.readyState === 'complete') { start(); } else { document.addEventListener('DOMContentLoaded', start); }
    }

    return { E: E, F: F, P: P, X: X, I: I, layout: layout, svg: svg, html: html, icon: icon, mount: mount, describe: describe, wrap: wrap, orgChart: orgChart };
}));
