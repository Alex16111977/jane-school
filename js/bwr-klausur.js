/* Probeklausur B (eigene Übungsarbeit, Format wie die Probeklausur KA Nr. 2) — Karte ci18 auf bwr-egb.html.
   Firma, Zahlen und Personen sind frei erfunden. Punktverteilung: 21 + 31 + 14 = 66.
   Nach „Aufgabe abgeben“: automatische Prüfung (Zahlen, Konten), Musterlösung, Selbstbewertung der Texte, Note.
   Eingaben werden in diesem Browser gespeichert (localStorage). */
(function () {
    'use strict';

    var KEY = 'neostudy_bwr_klausur_b';
    var NOTEN = [[98, '1+'], [93, '1'], [90, '1-'], [87, '2+'], [78, '2'], [75, '2-'], [72, '3+'], [63, '3'],
                 [60, '3-'], [57, '4+'], [48, '4'], [45, '4-'], [42, '5+'], [33, '5'], [29, '5-'], [0, '6']];
    var KONTEN = [['BA', 'Bank'], ['KA', 'Kasse'], ['FO', 'Forderungen a. L. L.'], ['VSt', 'Vorsteuer'], ['BGA', 'Betriebs- und Geschäftsausstattung'], ['FP', 'Fuhrpark'],
                  ['VB', 'Verbindlichkeiten a. L. L.'], ['SBK', 'Schlussbilanzkonto'], ['GuV', 'Gewinn- und Verlustkonto'], ['USt', 'Umsatzsteuer'], ['DA', 'Darlehen'], ['EK', 'Eigenkapital'],
                  ['AfR', 'Aufwendungen für Rohstoffe'], ['AfB', 'Aufwendungen für Büromaterial'], ['LÖ', 'Löhne'], ['MA', 'Mietaufwendungen'], ['UE', 'Umsatzerlöse'], ['ZE', 'Zinserträge']];
    var AKTIV = ['BA', 'KA', 'FO', 'VSt', 'BGA', 'FP'], PASSIV = ['VB', 'DA', 'EK', 'USt'];

    /* ---------- Speicher ---------- */
    function load() {
        var x = null;
        try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { x = null; }
        x = x || {};
        x.v = x.v || {}; x.sub = x.sub || {}; x.self = x.self || {};
        return x;
    }
    var S = load();
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

    /* ---------- Hilfen ---------- */
    function el(tag, attrs, kids) {
        var n = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) {
            if (k === 'html') { n.innerHTML = attrs[k]; } else if (k === 'text') { n.textContent = attrs[k]; } else if (k === 'cls') { n.className = attrs[k]; } else { n.setAttribute(k, attrs[k]); }
        });
        (kids || []).forEach(function (c) { if (c != null) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); } });
        return n;
    }
    function de(x, dec) {
        var d = dec != null ? dec : (Math.round(x * 100) % 100 ? 2 : 0);
        return x.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
    }
    function dp(x) { return String(x).replace('.', ','); }
    function pn(s) {
        s = String(s == null ? '' : s).replace(/[\s€]/g, '');
        if (!s) { return NaN; }
        if (s.indexOf(',') > -1) { s = s.replace(/\./g, '').replace(',', '.'); } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) { s = s.replace(/\./g, ''); }
        var v = Number(s);
        return isFinite(v) ? v : NaN;
    }
    function eq(a, b) { return isFinite(a) && isFinite(b) && Math.abs(a - b) < 0.005; }
    function halb(x) { return Math.floor(x * 2 + 1e-9) / 2; }
    function val(id) { return S.v[id] == null ? '' : S.v[id]; }
    function num(id) { return pn(val(id)); }

    var MARK = {};
    function mark(id, ok, soll) { MARK[id] = { ok: ok, soll: soll }; return ok; }

    /* ---------- Eingabefelder ---------- */
    function bind(node, id, ev) {
        node.id = 'bk_' + id;
        node.setAttribute('data-id', id);
        node.value = val(id);
        node.addEventListener(ev, function () { S.v[id] = node.value; save(); });
        return node;
    }
    function inNum(id, label, ph) {
        var attrs = { cls: 'bk-in', type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': label };
        if (ph) { attrs.placeholder = ph; }
        return bind(el('input', attrs), id, 'input');
    }
    function inSel(id, label, options, ph) {
        var s = el('select', { cls: 'bk-sel', 'aria-label': label }, [el('option', { value: '', text: ph || '–' })]);
        options.forEach(function (o) { s.appendChild(el('option', { value: o[0], text: o[1] })); });
        return bind(s, id, 'change');
    }
    function inTxt(id, label, rows) {
        return bind(el('textarea', { cls: 'bk-ta', rows: rows || 7, 'aria-label': label, placeholder: 'Schreiben Sie Ihre Antwort in ganzen Sätzen …' }), id, 'input');
    }
    var K_LONG = KONTEN.map(function (k) { return [k[0], k[0] + ' – ' + k[1]]; });
    var K_SHORT = KONTEN.map(function (k) { return [k[0], k[0]]; });
    var K_AB = [['AB', 'AB']].concat(K_SHORT);

    function table(head, rows, cls) {
        var tb = el('tbody');
        rows.forEach(function (r) {
            var tr = el('tr', r.cls ? { cls: r.cls } : null);
            (r.cells || r).forEach(function (c) {
                var td = el('td', c && c.span ? { colspan: c.span } : null);
                var x = c && c.node !== undefined ? c.node : c;
                if (typeof x === 'string') { td.innerHTML = x; } else if (x) { td.appendChild(x); }
                if (c && c.cls) { td.className = c.cls; }
                if (c && c.l) { td.setAttribute('data-l', c.l); }
                tr.appendChild(td);
            });
            tb.appendChild(tr);
        });
        var t = el('table', { cls: 'bk-tbl ' + (cls || '') });
        if (head) { t.appendChild(el('thead', null, [el('tr', null, head.map(function (h) { return el('th', { html: h }); }))])); }
        t.appendChild(tb);
        return el('div', { cls: 'bk-wrap' }, [t]);
    }
    function mat(title, html) { return el('div', { cls: 'bk-mat' }, [el('b', { text: title }), el('div', { html: html })]); }

    /* Grundbuch-Zeilen: je Zeile Soll-Konto, Betrag, Haben-Konto, Betrag */
    function gbTable(pre, labels) {
        var rows = labels.map(function (lab, i) {
            return [lab,
                    inSel(pre + 's' + i, 'Soll-Konto Zeile ' + (i + 1), K_SHORT, 'Soll'), inNum(pre + 'sb' + i, 'Soll-Betrag Zeile ' + (i + 1)),
                    inSel(pre + 'h' + i, 'Haben-Konto Zeile ' + (i + 1), K_SHORT, 'an Haben'), inNum(pre + 'hb' + i, 'Haben-Betrag Zeile ' + (i + 1))];
        });
        return table(['Nr.', 'Soll', '€', 'Haben', '€'], rows, 'bk-gb');
    }
    function gbBlock(pre, von, bis, soll, haben) {
        var s = [], h = [], i;
        for (i = von; i <= bis; i++) {
            if (val(pre + 's' + i) || val(pre + 'sb' + i) !== '') { s.push({ k: val(pre + 's' + i), b: num(pre + 'sb' + i), n: i }); }
            if (val(pre + 'h' + i) || val(pre + 'hb' + i) !== '') { h.push({ k: val(pre + 'h' + i), b: num(pre + 'hb' + i), n: i }); }
        }
        function check(ist, sollL, side) {
            var rest = sollL.slice(), all = ist.length === sollL.length;
            ist.forEach(function (e) {
                var j, kOk = -1, vOk = -1;
                for (j = 0; j < rest.length; j++) { if (rest[j][0] === e.k) { kOk = j; if (eq(rest[j][1], e.b)) { vOk = j; break; } } }
                mark(pre + side + e.n, kOk > -1, null);
                mark(pre + side + 'b' + e.n, vOk > -1, kOk > -1 ? rest[kOk][1] : null);
                if (vOk > -1) { rest.splice(vOk, 1); } else if (kOk > -1) { rest.splice(kOk, 1); }
            });
            return all;
        }
        function same(ist, sollL, withAmount) {
            if (ist.length !== sollL.length) { return false; }
            var rest = sollL.slice();
            return ist.every(function (e) {
                for (var j = 0; j < rest.length; j++) { if (rest[j][0] === e.k && (!withAmount || eq(rest[j][1], e.b))) { rest.splice(j, 1); return true; } }
                return false;
            });
        }
        check(s, soll, 's'); check(h, haben, 'h');
        if (same(s, soll, true) && same(h, haben, true)) { return 1; }
        if (same(s, soll, false) && same(h, haben, false)) { return 0.5; }
        return 0;
    }

    /* T-Konto als Eingabetabelle; pre + 's'/'h' + i + 'k'/'b'; fix = vorgegebene Zeilen */
    function tkInput(title, pre, nS, nH, opt, fixS, fixH, sums) {
        fixS = fixS || []; fixH = fixH || [];
        var n = Math.max(fixS.length + nS, fixH.length + nH), rows = [], i;
        function side(list, fix, cnt, s, idx) {
            if (idx < fix.length) { return [fix[idx][0], { node: de(fix[idx][1]), cls: 'r' }]; }
            var k = idx - fix.length;
            if (k < cnt) { return [inSel(pre + s + k + 'k', title + ' ' + s + ' Konto ' + (k + 1), opt), inNum(pre + s + k + 'b', title + ' ' + s + ' Betrag ' + (k + 1))]; }
            return ['', ''];
        }
        for (i = 0; i < n; i++) { rows.push(side(null, fixS, nS, 's', i).concat(side(null, fixH, nH, 'h', i))); }
        if (sums) {
            rows.push({ cls: 'bk-sum', cells: ['Summe', inNum(pre + 'ssum', title + ' Summe Soll'), 'Summe', inNum(pre + 'hsum', title + ' Summe Haben')] });
        }
        return el('div', { cls: 'bk-tk' }, [el('div', { cls: 'bk-tk-h', text: title }), table(['Soll', '€', 'Haben', '€'], rows, 'bk-tk-t')]);
    }
    function entries(pre, n) {
        var out = [];
        for (var i = 0; i < n; i++) { var k = val(pre + i + 'k'), b = val(pre + i + 'b'); if (k || b !== '') { out.push({ k: k, b: pn(b), i: i, used: false }); } }
        return out;
    }
    function find(list, konten, betrag, pre) {
        for (var i = 0; i < list.length; i++) {
            var e = list[i];
            if (!e.used && konten.indexOf(e.k) > -1 && eq(e.b, betrag)) { e.used = true; mark(pre + e.i + 'k', true); mark(pre + e.i + 'b', true); return true; }
        }
        return false;
    }
    function markRest(list, pre) {
        list.forEach(function (e) { if (!e.used) { mark(pre + e.i + 'k', false); mark(pre + e.i + 'b', false); } });
    }
    function sumField(id, expected) { return mark(id, eq(num(id), expected), expected); }

    /* =============================================================
       Aufgabe 1
       ============================================================= */
    var POSTEN = {
        GG: ['Grundstück mit Werkhalle', 520000], M1: ['Maschinen: Montageanlage', 88000], M2: ['Maschinen: Lackierkabine', 64000],
        F1: ['Fuhrpark: Lieferwagen', 27500], F2: ['Fuhrpark: Firmen-Pkw', 18500], BG: ['Betriebs- und Geschäftsausstattung', 41000],
        R1: ['Rohstoffe: Rahmenrohre', 36000], R2: ['Rohstoffe: Akkus', 54000], R3: ['Rohstoffe: Reifen', 12000],
        O1: ['Forderungen a. L. L.: Radsport Kaya', 9800], O2: ['Forderungen a. L. L.: Zweirad Lenz', 6200], KS: ['Kasse', 1850],
        B1: ['Bank: Sparkasse KölnBonn', 22400], B2: ['Bank: Postbank', 7600], DL: ['Darlehen Commerzbank', 280000],
        V1: ['Verbindlichkeiten: Stahlrohr Wagner', 19300], V2: ['Verbindlichkeiten: Akku Weber', 14700], PL: ['Neues CNC-Gerät (bestellt)', 45000]
    };
    var POSTEN_OPT = Object.keys(POSTEN).map(function (k) { return [k, POSTEN[k][0]]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'de'); });
    var GROUPS = {
        AV: [{ k: ['GG'], t: 520000 }, { k: ['M1', 'M2'], t: 152000 }, { k: ['F1', 'F2'], t: 46000 }, { k: ['BG'], t: 41000 }],
        UV: [{ k: ['R1', 'R2', 'R3'], t: 102000 }, { k: ['O1', 'O2'], t: 16000 }, { k: ['KS'], t: 1850 }, { k: ['B1', 'B2'], t: 30000 }],
        LF: [{ k: ['DL'], t: 280000 }],
        KF: [{ k: ['V1', 'V2'], t: 34000 }]
    };
    var INV_ROWS = [
        { h: 'A. Vermögen' }, { h: 'I. Anlagevermögen' },
        { id: 'a1', blk: 'AV' }, { id: 'a2', blk: 'AV' }, { id: 'a3', blk: 'AV' }, { id: 'a4', blk: 'AV' }, { id: 'a5', blk: 'AV' }, { id: 'a6', blk: 'AV' },
        { h: 'II. Umlaufvermögen' },
        { id: 'u1', blk: 'UV' }, { id: 'u2', blk: 'UV' }, { id: 'u3', blk: 'UV' }, { id: 'u4', blk: 'UV' }, { id: 'u5', blk: 'UV' }, { id: 'u6', blk: 'UV' }, { id: 'u7', blk: 'UV' }, { id: 'u8', blk: 'UV' },
        { sum: 'sv', label: 'Summe des Vermögens' },
        { h: 'B. Schulden' }, { h: 'I. Langfristige Schulden' }, { id: 'l1', blk: 'LF' },
        { h: 'II. Kurzfristige Schulden' }, { id: 'k1', blk: 'KF' }, { id: 'k2', blk: 'KF' },
        { sum: 'ss', label: 'Summe der Schulden' },
        { h: 'C. Ermittlung des Eigenkapitals' }, { sum: 'cv', label: 'Summe des Vermögens' }, { sum: 'cs', label: '− Summe der Schulden' }, { sum: 'ek', label: '= Eigenkapital (Reinvermögen)' }
    ];
    function invRows(blk) { return INV_ROWS.filter(function (r) { return r.blk === blk; }); }
    function gradeBlock(blk) {
        var groups = GROUPS[blk], seen = {}, okI = 0, nI = 0, okT = 0, nT = 0, order = [];
        groups.forEach(function (g) { nI += g.k.length; if (g.k.length > 1) { nT++; } });
        invRows(blk).forEach(function (r) {
            var pre = 'inv_' + r.id, p = val(pre + 'p'), gi = -1;
            groups.forEach(function (g, j) { if (g.k.indexOf(p) > -1) { gi = j; } });
            var valid = gi > -1 && !seen[p];
            if (p) { mark(pre + 'p', valid); }
            if (!valid) {
                if (val(pre + 'e') !== '') { mark(pre + 'e', false); }
                if (val(pre + 't') !== '') { mark(pre + 't', false); }
                return;
            }
            seen[p] = 1; order.push(gi);
            var g = groups[gi], v = POSTEN[p][1], e = num(pre + 'e'), t = num(pre + 't'), ok;
            if (g.k.length > 1) {
                ok = mark(pre + 'e', eq(e, v), v);
                if (val(pre + 't') !== '') { mark(pre + 't', eq(t, g.t), g.t); }
            } else {
                ok = mark(pre + 't', eq(t, v), v) && (val(pre + 'e') === '' || eq(e, v));
                if (val(pre + 'e') !== '') { mark(pre + 'e', eq(e, v), v); }
            }
            if (ok) { okI++; }
        });
        groups.forEach(function (g) {
            if (g.k.length > 1 && invRows(blk).some(function (r) { return eq(num('inv_' + r.id + 't'), g.t); })) { okT++; }
        });
        var sorted = order.every(function (x, i) { return i === 0 || order[i - 1] <= x; });
        return { share: (okI + okT) / (nI + nT), ok: okI + okT, n: nI + nT, sorted: sorted };
    }
    function userTotal(blk, gi) {
        var g = GROUPS[blk][gi], found = NaN;
        invRows(blk).forEach(function (r) {
            var pre = 'inv_' + r.id;
            if (g.k.indexOf(val(pre + 'p')) > -1 && isFinite(num(pre + 't'))) { found = num(pre + 't'); }
        });
        return found;
    }

    /* Bilanz */
    var BIL_OPT = [['GG', 'Grundstücke und Gebäude'], ['MA', 'Maschinen'], ['FP', 'Fuhrpark'], ['BGA', 'BGA'], ['RO', 'Rohstoffe'], ['FO', 'Forderungen a. L. L.'],
                   ['KA', 'Kasse'], ['BA', 'Bank'], ['EK', 'Eigenkapital'], ['DA', 'Darlehen'], ['VB', 'Verbindlichkeiten a. L. L.']]
        .slice().sort(function (a, b) { return a[1].localeCompare(b[1], 'de'); });
    var BIL = {
        AV: [['GG', 520000, 'AV', 0], ['MA', 152000, 'AV', 1], ['FP', 46000, 'AV', 2], ['BGA', 41000, 'AV', 3]],
        UV: [['RO', 102000, 'UV', 0], ['FO', 16000, 'UV', 1], ['KA', 1850, 'UV', 2], ['BA', 30000, 'UV', 3]],
        EK: [['EK', 594850]],
        FK: [['DA', 280000, 'LF', 0], ['VB', 34000, 'KF', 0]]
    };
    function bilExpected(entry) {
        var out = [entry[1]];
        if (entry[0] === 'EK') { out.push(num('inv_ek'), num('inv_cv') - num('inv_cs')); } else { out.push(userTotal(entry[2], entry[3])); }
        return out;
    }
    function gradeSide(prefix, list) {
        var used = {}, order = [], pts = 0;
        list.forEach(function (e, i) {
            var p = val(prefix + i + 'p'), hit = null;
            list.forEach(function (x, j) { if (x[0] === p) { hit = { x: x, j: j }; } });
            var nameOk = !!hit && !used[p];
            if (p) { mark(prefix + i + 'p', nameOk); }
            if (nameOk) { used[p] = 1; order.push(hit.j); }
            var vOk = nameOk && bilExpected(hit.x).some(function (v) { return eq(num(prefix + i + 'v'), v); });
            if (val(prefix + i + 'v') !== '') { mark(prefix + i + 'v', vOk, nameOk ? hit.x[1] : null); }
            pts += nameOk ? 0.5 + (vOk ? 0.5 : 0) : 0;
        });
        var sorted = order.every(function (x, i) { return i === 0 || order[i - 1] <= x; });
        return { share: pts / list.length, sorted: sorted };
    }

    var BV_ART = [['AT', 'Aktivtausch'], ['PT', 'Passivtausch'], ['APM', 'Aktiv-Passiv-Mehrung'], ['APMi', 'Aktiv-Passiv-Minderung']];
    var BV_SUM = [['G', 'bleibt gleich'], ['S', 'steigt'], ['F', 'sinkt']];
    var BV = [['a) Die Bank gewährt uns ein Darlehen und schreibt 30.000,00 € auf unserem Konto gut.', 'APM', 'S'],
              ['b) Kauf einer Werkbank per Banküberweisung, 2.400,00 €.', 'AT', 'G'],
              ['c) Eine Verbindlichkeit gegenüber der Stahlrohr Wagner KG wird in ein Darlehen umgewandelt, 19.300,00 €.', 'PT', 'G'],
              ['d) Banküberweisung an die Akku Weber GmbH, Ausgleich einer Rechnung, 14.700,00 €.', 'APMi', 'F']];

    var KETTE = [
        ['Akku Weber → Rheinrad (19 %)', 300, [['k1u', 57], ['k1b', 357], null, ['k1z', 57]], '0'],
        ['Rheinrad → Radsport Kaya (19 %)', 1150, [['k2u', 218.5], ['k2b', 1368.5], ['k2v', 57], ['k2z', 161.5]]],
        ['Radsport Kaya → Privatkunde (19 %)', 1450, [['k3u', 275.5], ['k3b', 1725.5], ['k3v', 218.5], ['k3z', 57]]],
        ['Buch „E-Bike-Ratgeber“ an den Privatkunden (7 %)', 30, [['k4u', 2.1], ['k4b', 32.1], null, null]]
    ];

    function ul(items) { return '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'; }
    function mt(head, rows) {
        return '<div class="bk-wrap"><table class="bk-tbl bk-static"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
            rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }

    /* =============================================================
       Teilaufgaben
       ============================================================= */
    var TEILE = [
        { nr: '1.1', a: 1, max: 3, link: 'ci13', kann: 'Unternehmensmodell',
          ru: 'Объясните Бену по двум письмам, где фирма стоит в модели предприятия. Используйте термины Beschaffungsmarkt, Lieferant, Absatzmarkt, Kunde.',
          q: '<b>1.1</b> (3 P.) Ihr Praktikant Ben fragt, warum die Rheinrad GmbH mit so verschiedenen Unternehmen zu tun hat. Erläutern Sie ihm an den beiden E-Mails die Stellung der Rheinrad GmbH im Unternehmensmodell. Verwenden Sie die Fachbegriffe Beschaffungsmarkt, Lieferant, Absatzmarkt und Kunde.',
          build: function (box) {
              box.appendChild(mat('M1: Zwei E-Mails', '<b>Stahlrohr Wagner KG, Siegen:</b> „Wir liefern Ihnen die bestellten 300 Rahmenrohre am 10.01.“<br><b>Radsport Kaya e. K., Düsseldorf:</b> „Unsere Kunden fragen nach Ihrem E-Bike „City E“. Bitte liefern Sie uns 20 Stück.“'));
              box.appendChild(inTxt('t11', 'Antwort 1.1', 6));
          },
          auto: function () { return []; },
          self: [['Stahlrohr Wagner als Lieferant auf dem Beschaffungsmarkt erklärt', 1], ['Radsport Kaya als Kunde auf dem Absatzmarkt erklärt', 1], ['Stellung dazwischen erklärt: Güterstrom und Geldstrom', 1]],
          muster: '<p>Die Rheinrad GmbH steht zwischen zwei Märkten. Auf dem <b>Beschaffungsmarkt</b> ist die Stahlrohr Wagner KG ihr <b>Lieferant</b>: Sie liefert Rahmenrohre, und die Rheinrad GmbH bezahlt sie. In der Produktion werden daraus Fahrräder. Auf dem <b>Absatzmarkt</b> ist das Radsport Kaya ihr <b>Kunde</b>: Er erhält die E-Bikes und bezahlt sie. Güter fließen also vom Lieferanten über die Rheinrad GmbH zum Kunden, Geld fließt in die Gegenrichtung.</p>' },

        { nr: '1.2', a: 1, max: 9, link: 'ci17', kann: 'Inventar aufstellen, Eigenkapital berechnen',
          ru: 'Составьте Inventar на 31.12.2026 по записке. Выбирайте позицию в каждой строке, вписывайте Einzelwert (если позиций несколько) и Gesamtwert, в части C посчитайте EK.',
          q: '<b>1.2</b> (9 P.) Stellen Sie aus M2 das Inventar der Rheinrad GmbH zum 31.12.2026 auf. Trennen Sie Einzel- und Gesamtwerte; in Teil C ermitteln Sie das Eigenkapital.',
          build: function (box) {
              box.appendChild(mat('M2: Notizzettel zur Inventur am 31.12.2026', ul([
                  'Guthaben Postbank: 7.600,00 €', 'Offene Rechnung an Zweirad Lenz OHG: 6.200,00 €', 'Lackierkabine: 64.000,00 €',
                  'Wir schulden der Akku Weber GmbH noch 14.700,00 € (Rechnung vom 12.12.)', 'Firmen-Pkw: 18.500,00 €', 'Lager: Rahmenrohre 36.000,00 €, Akkus 54.000,00 €, Reifen 12.000,00 €',
                  'Darlehen Commerzbank, Restlaufzeit 6 Jahre: 280.000,00 €', 'Bargeld in der Kasse: 1.850,00 €', 'Montageanlage: 88.000,00 €', 'Offene Rechnung an Radsport Kaya e. K.: 9.800,00 €',
                  'Büro- und Werkstattausstattung laut Anlagenverzeichnis: 41.000,00 €', 'Bestellt: neues CNC-Gerät, Lieferung im März 2027, 45.000,00 €', 'Grundstück mit Werkhalle, Rheinstraße 40: 520.000,00 €',
                  'Kontostand Sparkasse KölnBonn: 22.400,00 €', 'Lieferwagen: 27.500,00 €', 'Wir schulden der Stahlrohr Wagner KG noch 19.300,00 € (Rechnung vom 21.12.)'])));
              var rows = INV_ROWS.map(function (r) {
                  if (r.h) { return { cls: 'bk-h', cells: [{ node: r.h, span: 3 }] }; }
                  if (r.sum) { return { cls: 'bk-sum', cells: [r.label, '', inNum('inv_' + r.sum, r.label)] }; }
                  return [inSel('inv_' + r.id + 'p', 'Posten', POSTEN_OPT, 'Posten …'), inNum('inv_' + r.id + 'e', 'Einzelwert', 'Einzelwert'), inNum('inv_' + r.id + 't', 'Gesamtwert', 'Gesamtwert')];
              });
              box.appendChild(table(['Posten', 'Einzelwert €', 'Gesamtwert €'], rows, 'bk-inv'));
          },
          auto: function () {
              var av = gradeBlock('AV'), uv = gradeBlock('UV'), lf = gradeBlock('LF'), kf = gradeBlock('KF');
              var pAv = Math.max(0, halb(2.5 * av.share) - (av.sorted ? 0 : 0.5)), pUv = Math.max(0, halb(2.5 * uv.share) - (uv.sorted ? 0 : 0.5));
              var sch = halb(1.5 * (lf.ok + kf.ok) / (lf.n + kf.n));
              var sv = sumField('inv_sv', 908850), ss = sumField('inv_ss', 314000);
              var cv = mark('inv_cv', eq(num('inv_cv'), 908850) || eq(num('inv_cv'), num('inv_sv')), 908850);
              var cs = mark('inv_cs', eq(num('inv_cs'), 314000) || eq(num('inv_cs'), num('inv_ss')), 314000);
              var ek = mark('inv_ek', eq(num('inv_ek'), num('inv_cv') - num('inv_cs')), 594850);
              return [
                  { text: 'Anlagevermögen (Posten, Werte' + (av.sorted ? '' : ', <b>Reihenfolge falsch</b>') + ')', got: pAv, max: 2.5 },
                  { text: 'Umlaufvermögen (Posten, Werte' + (uv.sorted ? '' : ', <b>Reihenfolge falsch</b>') + ')', got: pUv, max: 2.5 },
                  { text: 'Summe des Vermögens', got: sv ? 0.5 : 0, max: 0.5 },
                  { text: 'Schulden: lang- und kurzfristig', got: sch, max: 1.5 },
                  { text: 'Summe der Schulden', got: ss ? 0.5 : 0, max: 0.5 },
                  { text: 'Teil C: Eigenkapital', got: (cv ? 0.5 : 0) + (cs ? 0.5 : 0) + (ek ? 0.5 : 0), max: 1.5 }];
          },
          muster: mt(['Posten', 'Einzelwert €', 'Gesamtwert €'], [
              ['<b>A. Vermögen · I. Anlagevermögen</b>', '', ''], ['Grundstück mit Werkhalle', '', '520.000'],
              ['Montageanlage / Lackierkabine', '88.000 / 64.000', '152.000'], ['Lieferwagen / Firmen-Pkw', '27.500 / 18.500', '46.000'], ['Betriebs- und Geschäftsausstattung', '', '41.000'],
              ['<b>II. Umlaufvermögen</b>', '', ''], ['Rahmenrohre / Akkus / Reifen', '36.000 / 54.000 / 12.000', '102.000'], ['Forderungen: Radsport Kaya / Zweirad Lenz', '9.800 / 6.200', '16.000'],
              ['Kasse', '', '1.850'], ['Bank: Sparkasse / Postbank', '22.400 / 7.600', '30.000'], ['<b>Summe des Vermögens</b>', '', '<b>908.850</b>'],
              ['<b>B. Schulden · I. Langfristig</b>', '', ''], ['Darlehen Commerzbank', '', '280.000'], ['<b>II. Kurzfristig</b>', '', ''], ['Stahlrohr Wagner / Akku Weber', '19.300 / 14.700', '34.000'],
              ['<b>Summe der Schulden</b>', '', '<b>314.000</b>'], ['<b>C. Eigenkapital</b>: 908.850 − 314.000', '', '<b>594.850</b>']]) +
              '<p>Das bestellte CNC-Gerät gehört <b>nicht</b> ins Inventar: Am 31.12.2026 ist es noch nicht da.</p>' },

        { nr: '1.3', a: 1, max: 5, link: 'ci4', kann: 'Bilanz aus dem Inventar ableiten',
          ru: 'Составьте баланс по вашему инвентарю: слева имущество, справа капитал и долги. Только суммы групп.',
          q: '<b>1.3</b> (5 P.) Stellen Sie die Bilanz der Rheinrad GmbH zum 31.12.2026 auf (auf Grundlage Ihres Inventars).',
          build: function (box) {
              var L = function (blk, i) { return [inSel('bil_' + blk + i + 'p', 'Posten ' + blk, BIL_OPT, 'Posten …'), inNum('bil_' + blk + i + 'v', 'Betrag ' + blk)]; };
              var head = function (t) { return { cls: 'bk-h', cells: [{ node: t, span: 2 }] }; };
              var aktiva = [head('I. Anlagevermögen')].concat([0, 1, 2, 3].map(function (i) { return L('AV', i); }),
                  [head('II. Umlaufvermögen')], [0, 1, 2, 3].map(function (i) { return L('UV', i); }),
                  [{ cls: 'bk-sum', cells: ['Summe Aktiva', inNum('bil_sa', 'Summe Aktiva')] }]);
              var passiva = [head('I. Eigenkapital'), L('EK', 0), head('II. Fremdkapital'), L('FK', 0), L('FK', 1),
                  { cls: 'bk-sum', cells: ['Summe Passiva', inNum('bil_sp', 'Summe Passiva')] }];
              box.appendChild(el('div', { cls: 'bk-tkrow bk-bil' }, [table(['Aktiva', '€'], aktiva), table(['Passiva', '€'], passiva)]));
          },
          auto: function () {
              var av = gradeSide('bil_AV', BIL.AV), uv = gradeSide('bil_UV', BIL.UV), ek = gradeSide('bil_EK', BIL.EK), fk = gradeSide('bil_FK', BIL.FK);
              var sumA = 0, sumP = 0;
              ['bil_AV', 'bil_UV'].forEach(function (p) { [0, 1, 2, 3].forEach(function (i) { sumA += num(p + i + 'v') || 0; }); });
              ['bil_EK0v', 'bil_FK0v', 'bil_FK1v'].forEach(function (id) { sumP += num(id) || 0; });
              var sa = mark('bil_sa', eq(num('bil_sa'), 908850) || (sumA > 0 && eq(num('bil_sa'), sumA)), 908850);
              var sp = mark('bil_sp', eq(num('bil_sp'), 908850) || (sumP > 0 && eq(num('bil_sp'), sumP)), 908850);
              return [
                  { text: 'Anlagevermögen' + (av.sorted ? '' : ' (<b>Reihenfolge falsch</b>)'), got: Math.max(0, halb(av.share) - (av.sorted ? 0 : 0.5)), max: 1 },
                  { text: 'Umlaufvermögen' + (uv.sorted ? '' : ' (<b>Reihenfolge falsch</b>)'), got: Math.max(0, halb(uv.share) - (uv.sorted ? 0 : 0.5)), max: 1 },
                  { text: 'Eigenkapital', got: halb(ek.share), max: 1 },
                  { text: 'Fremdkapital: Darlehen vor Verbindlichkeiten' + (fk.sorted ? '' : ' (<b>Reihenfolge falsch</b>)'), got: Math.max(0, halb(fk.share) - (fk.sorted ? 0 : 0.5)), max: 1 },
                  { text: 'beide Bilanzsummen', got: (sa ? 0.5 : 0) + (sp ? 0.5 : 0), max: 1 }];
          },
          muster: mt(['Aktiva', '€', 'Passiva', '€'], [
              ['Grundstücke und Gebäude', '520.000', 'Eigenkapital', '594.850'], ['Maschinen', '152.000', '<b>Fremdkapital</b>', ''], ['Fuhrpark', '46.000', 'Darlehen', '280.000'],
              ['BGA', '41.000', 'Verbindlichkeiten a. L. L.', '34.000'], ['Rohstoffe', '102.000', '', ''], ['Forderungen a. L. L.', '16.000', '', ''], ['Kasse', '1.850', '', ''], ['Bank', '30.000', '', ''],
              ['<b>Summe</b>', '<b>908.850</b>', '<b>Summe</b>', '<b>908.850</b>']]) },

        { nr: '1.4', a: 1, max: 4, link: 'ci9', kann: 'vier Arten der Bilanzveränderung',
          ru: 'Для четырёх операций (без налога) выберите вид изменения баланса и что будет с Bilanzsumme.',
          q: '<b>1.4</b> (4 P.) Vervollständigen Sie die Tabelle (Geschäftsfälle ohne Umsatzsteuer).',
          build: function (box) {
              box.appendChild(table(['Geschäftsfall', 'Art der Bilanzveränderung', 'Bilanzsumme'], BV.map(function (b, i) {
                  return [b[0], inSel('bv' + i + 'a', 'Art ' + (i + 1), BV_ART, 'Art …'), inSel('bv' + i + 's', 'Bilanzsumme ' + (i + 1), BV_SUM, 'Bilanzsumme …')];
              }), 'bk-bv'));
          },
          auto: function () {
              var art = 0, sum = 0;
              BV.forEach(function (b, i) {
                  if (mark('bv' + i + 'a', val('bv' + i + 'a') === b[1], BV_ART.filter(function (x) { return x[0] === b[1]; })[0][1])) { art += 0.5; }
                  if (mark('bv' + i + 's', val('bv' + i + 's') === b[2], BV_SUM.filter(function (x) { return x[0] === b[2]; })[0][1])) { sum += 0.5; }
              });
              return [{ text: 'Art der Bilanzveränderung (je 0,5)', got: art, max: 2 }, { text: 'Wirkung auf die Bilanzsumme (je 0,5)', got: sum, max: 2 }];
          },
          muster: mt(['Fall', 'Art', 'Bilanzsumme', 'Begründung'], [['a', 'Aktiv-Passiv-Mehrung', 'steigt', 'Bank ↑, Darlehen ↑'], ['b', 'Aktivtausch', 'bleibt gleich', 'BGA ↑, Bank ↓'], ['c', 'Passivtausch', 'bleibt gleich', 'VB ↓, Darlehen ↑'], ['d', 'Aktiv-Passiv-Minderung', 'sinkt', 'VB ↓, Bank ↓']]) },

        { nr: '2.1', a: 2, max: 4, link: 'ci16', kann: 'Bestandskonten, vier Vorüberlegungen',
          ru: 'Напишите 4 вопроса перед проводкой и по два счёта: два активных и два пассивных.',
          q: '<b>2.1</b> (4 P.) Nennen Sie die vier Vorüberlegungen, die vor einem Buchungssatz stehen, sowie je zwei aktive und zwei passive Bestandskonten.',
          build: function (box) {
              box.appendChild(inTxt('t21', 'Vorüberlegungen', 5));
              box.appendChild(table(['Aktive Bestandskonten', 'Passive Bestandskonten'], [0, 1].map(function (i) {
                  return [inSel('akt' + i, 'aktives Konto ' + (i + 1), K_LONG), inSel('pas' + i, 'passives Konto ' + (i + 1), K_LONG)];
              }), 'bk-ex'));
          },
          auto: function () {
              var a = 0, p = 0;
              [0, 1].forEach(function (i) {
                  if (mark('akt' + i, AKTIV.indexOf(val('akt' + i)) > -1 && (i === 0 || val('akt1') !== val('akt0')), 'z. B. BA, KA, FO, BGA, FP, VSt')) { a += 0.5; }
                  if (mark('pas' + i, PASSIV.indexOf(val('pas' + i)) > -1 && (i === 0 || val('pas1') !== val('pas0')), 'z. B. EK, DA, VB, USt')) { p += 0.5; }
              });
              return [{ text: 'zwei aktive Bestandskonten', got: a, max: 1 }, { text: 'zwei passive Bestandskonten', got: p, max: 1 }];
          },
          self: [['Vorüberlegung 1: Welche Konten werden angesprochen?', 0.5], ['Vorüberlegung 2: Aktives/passives Bestandskonto (bzw. Aufwand/Ertrag)?', 0.5], ['Vorüberlegung 3: Mehrung oder Minderung?', 0.5], ['Vorüberlegung 4: Soll oder Haben?', 0.5]],
          muster: '<ol><li>Welche Konten werden angesprochen?</li><li>Aktive oder passive Bestandskonten (bzw. Aufwands-/Ertragskonten)?</li><li>Mehrung oder Minderung?</li><li>Soll oder Haben?</li></ol><p>Aktiv z. B. Bank, Kasse, Forderungen, BGA, Fuhrpark, Vorsteuer. Passiv z. B. Eigenkapital, Darlehen, Verbindlichkeiten, Umsatzsteuer.</p>' },

        { nr: '2.2', a: 2, max: 6, link: 'ci16', kann: 'Belege lesen und mit VSt/USt buchen',
          ru: 'Проведите в журнале все операции по четырём документам.',
          q: '<b>2.2</b> (6 P.) Buchen Sie die Geschäftsfälle der Belege aus M3 im Grundbuch.',
          build: function (box) {
              box.appendChild(mat('M3: Belege der ersten Januarwoche 2027', [
                  mt(['Beleg 1: Eingangsrechnung Stahlrohr Wagner KG, Nr. 28-044 (04.01.2027)', 'Betrag €'], [['300 Rahmenrohre, je 18,50 €', '5.550,00'], ['+ 19 % Umsatzsteuer', '1.054,50'], ['Rechnungsbetrag', '6.604,50']]),
                  mt(['Beleg 2: Ausgangsrechnung an Radsport Kaya e. K., Nr. AR-28-003 (05.01.2027)', 'Betrag €'], [['8 E-Bikes „City E“, je 1.150,00 €', '9.200,00'], ['+ 19 % Umsatzsteuer', '1.748,00'], ['Rechnungsbetrag', '10.948,00']]),
                  mt(['Beleg 3: Kontoauszug Sparkasse KölnBonn', 'Betrag €'], [['3a) 06.01. Gutschrift Zweirad Lenz OHG (unsere Rechnung vom 03.12.)', '+ 6.200,00'], ['3b) 07.01. Überweisung an Akku Weber GmbH (Rechnung vom 12.12.)', '− 14.700,00']]),
                  mt(['Beleg 4: Kassenbon Bürofachmarkt, bar bezahlt (07.01.2027)', 'Betrag €'], [['Toner', '60,00'], ['+ 19 % Umsatzsteuer', '11,40'], ['Summe bar', '71,40']])
              ].join('')));
              box.appendChild(gbTable('g22_', ['1', '', '2', '', '3a', '3b', '4', '']));
          },
          auto: function () {
              var p = 'g22_';
              return [
                  { text: 'Beleg 1: AfR und VSt an VB', got: halb(1.5 * gbBlock(p, 0, 1, [['AfR', 5550], ['VSt', 1054.5]], [['VB', 6604.5]])), max: 1.5 },
                  { text: 'Beleg 2: FO an UE und USt', got: halb(1.5 * gbBlock(p, 2, 3, [['FO', 10948]], [['UE', 9200], ['USt', 1748]])), max: 1.5 },
                  { text: 'Beleg 3a: BA an FO', got: halb(gbBlock(p, 4, 4, [['BA', 6200]], [['FO', 6200]])), max: 1 },
                  { text: 'Beleg 3b: VB an BA', got: halb(gbBlock(p, 5, 5, [['VB', 14700]], [['BA', 14700]])), max: 1 },
                  { text: 'Beleg 4: AfB und VSt an KA', got: halb(gbBlock(p, 6, 7, [['AfB', 60], ['VSt', 11.4]], [['KA', 71.4]])), max: 1 }];
          },
          muster: mt(['Beleg', 'Soll', '€', 'an Haben', '€'], [['1', 'AfR / VSt', '5.550 / 1.054,50', 'VB', '6.604,50'], ['2', 'FO', '10.948', 'UE / USt', '9.200 / 1.748'], ['3a', 'BA', '6.200', 'FO', '6.200'], ['3b', 'VB', '14.700', 'BA', '14.700'], ['4', 'AfB / VSt', '60 / 11,40', 'KA', '71,40']]) },

        { nr: '2.3', a: 2, max: 6, link: 'ci16', kann: 'Konten einrichten, buchen, abschließen',
          ru: 'Откройте счета Bank и VB с остатками из вашего баланса, впишите проводки из 2.2 и закройте счета (в журнале две проводки).',
          q: '<b>2.3</b> (6 P.) Vervollständigen Sie die Konten Bank und Verbindlichkeiten mit den Anfangsbeständen aus Ihrer Bilanz (1.3), den Buchungen aus 2.2 und dem Kontenabschluss sowie das Grundbuch mit den zwei Abschlussbuchungen. Falls Sie bei 1.3 kein Ergebnis haben: Bank 32.000,00 €, Verbindlichkeiten 33.000,00 €.',
          build: function (box) {
              box.appendChild(el('div', { cls: 'bk-tkrow' }, [
                  tkInput('Bank (BA)', 't3B', 4, 4, K_AB, [], [], true),
                  tkInput('Verbindlichkeiten (VB)', 't3V', 4, 4, K_AB, [], [], true)]));
              box.appendChild(el('p', { cls: 'bk-sub', text: 'Grundbuch – Abschlussbuchungen' }));
              box.appendChild(gbTable('g23_', ['A1', 'A2']));
          },
          auto: function () {
              var bs = entries('t3Bs', 4), bh = entries('t3Bh', 4), vs = entries('t3Vs', 4), vh = entries('t3Vh', 4);
              function ab(list, allowed, pre) {
                  var hit = null;
                  list.forEach(function (e) { if (!hit && e.k === 'AB') { hit = e; } });
                  if (!hit) { return NaN; }
                  hit.used = true;
                  var ok = allowed.some(function (x) { return eq(hit.b, x); });
                  mark(pre + hit.i + 'k', true); mark(pre + hit.i + 'b', ok);
                  return ok ? hit.b : NaN;
              }
              var own = function (id) { var v = num(id); return isFinite(v) ? v : NaN; };
              var bankOwn = NaN, vbOwn = NaN;
              [0, 1, 2, 3].forEach(function (i) { if (val('bil_UV' + i + 'p') === 'BA') { bankOwn = own('bil_UV' + i + 'v'); } });
              [0, 1].forEach(function (i) { if (val('bil_FK' + i + 'p') === 'VB') { vbOwn = own('bil_FK' + i + 'v'); } });
              var abB = ab(bs, [30000, bankOwn, 32000], 't3Bs'), abV = ab(vh, [34000, vbOwn, 33000], 't3Vh');
              var AB_B = isFinite(abB) ? abB : 30000, AB_V = isFinite(abV) ? abV : 34000;
              var sbB = AB_B + 6200 - 14700, sbV = AB_V + 6604.5 - 14700;
              var bFo = find(bs, ['FO'], 6200, 't3Bs'), bVb = find(bh, ['VB'], 14700, 't3Bh');
              var vBa = find(vs, ['BA'], 14700, 't3Vs');
              var vZu = find(vh, ['AfR', 'VSt'], 6604.5, 't3Vh');
              if (!vZu) { var x1 = find(vh, ['AfR'], 5550, 't3Vh'), x2 = find(vh, ['VSt'], 1054.5, 't3Vh'); vZu = x1 && x2; }
              var sB = find(bh, ['SBK'], sbB, 't3Bh'), sV = find(vs, ['SBK'], sbV, 't3Vs');
              [bs, bh, vs, vh].forEach(function (list, k) { markRest(list, ['t3Bs', 't3Bh', 't3Vs', 't3Vh'][k]); });
              var suB = [sumField('t3Bssum', AB_B + 6200), sumField('t3Bhsum', AB_B + 6200)].every(Boolean);
              var suV = [sumField('t3Vssum', AB_V + 6604.5), sumField('t3Vhsum', AB_V + 6604.5)].every(Boolean);
              var g = halb(0.5 * gbBlock('g23_', 0, 0, [['SBK', sbB]], [['BA', sbB]]) + 0.5 * gbBlock('g23_', 1, 1, [['VB', sbV]], [['SBK', sbV]]));
              return [
                  { text: 'Anfangsbestände auf der richtigen Seite', got: (isFinite(abB) ? 0.5 : 0) + (isFinite(abV) ? 0.5 : 0), max: 1 },
                  { text: 'Buchungen im Konto Bank', got: (bFo ? 0.5 : 0) + (bVb ? 0.5 : 0), max: 1 },
                  { text: 'Buchungen im Konto Verbindlichkeiten', got: (vBa ? 0.5 : 0) + (vZu ? 0.5 : 0), max: 1 },
                  { text: 'Schlussbestand und Summen Bank (SB ' + de(sbB) + ')', got: (sB ? 0.5 : 0) + (suB ? 0.5 : 0), max: 1 },
                  { text: 'Schlussbestand und Summen VB (SB ' + de(sbV) + ')', got: (sV ? 0.5 : 0) + (suV ? 0.5 : 0), max: 1 },
                  { text: 'Abschlussbuchungssätze', got: g, max: 1 }];
          },
          muster: mt(['Konto', 'Soll', 'Haben'], [['Bank (BA)', 'AB 30.000 · FO 6.200 · Summe 36.200', 'VB 14.700 · SBK 21.500 · Summe 36.200'], ['Verbindlichkeiten (VB)', 'BA 14.700 · SBK 25.904,50 · Summe 40.604,50', 'AB 34.000 · AfR/VSt 6.604,50 · Summe 40.604,50']]) + '<p>Grundbuch: <b>SBK an BA 21.500,00</b> · <b>VB an SBK 25.904,50</b>.</p>' },

        { nr: '2.4', a: 2, max: 5, link: 'ci16', kann: 'VSt und USt abschließen, Zahllast oder Überhang',
          ru: 'Конец января. Закройте счета Vorsteuer и Umsatzsteuer (в счетах и в журнале), включая расчёт с Finanzamt 10.02.2027, и напишите, что получилось.',
          q: '<b>2.4</b> (5 P.) Ende Januar zeigen die Konten die vorgegebenen Beträge („Div.“ = weitere Buchungen). Schließen Sie die Konten Vorsteuer und Umsatzsteuer ab (Hauptbuch und Grundbuch) einschließlich des Ausgleichs mit dem Finanzamt am 10.02.2027 und nennen Sie das Ergebnis.',
          build: function (box) {
              box.appendChild(el('div', { cls: 'bk-tkrow' }, [
                  tkInput('Vorsteuer (VSt)', 't4V', 0, 2, K_SHORT, [['VB', 1054.5], ['KA', 11.4], ['Div.', 5934.1]], [], true),
                  tkInput('Umsatzsteuer (USt)', 't4U', 2, 0, K_SHORT, [], [['FO', 1748], ['Div.', 3552]], true)]));
              box.appendChild(el('p', { cls: 'bk-sub', text: 'Grundbuch' }));
              box.appendChild(gbTable('g24_', ['1', '2']));
              box.appendChild(el('div', { cls: 'bk-line' }, ['Es liegt ', inSel('e24a', 'Ergebnis', [['ZL', 'eine Zahllast'], ['UEB', 'ein Vorsteuerüberhang']]), ' in Höhe von ', inNum('e24b', 'Höhe'), ' € vor.']));
          },
          auto: function () {
              var vh = entries('t4Vh', 2), us = entries('t4Us', 2);
              var a = find(vh, ['USt'], 5300, 't4Vh'), b = find(us, ['VSt'], 5300, 't4Us');
              var rest = find(vh, ['BA'], 1700, 't4Vh');
              markRest(vh, 't4Vh'); markRest(us, 't4Us');
              var g1 = halb(gbBlock('g24_', 0, 0, [['USt', 5300]], [['VSt', 5300]])), g2 = halb(gbBlock('g24_', 1, 1, [['BA', 1700]], [['VSt', 1700]]));
              var z1 = mark('e24a', val('e24a') === 'UEB', 'ein Vorsteuerüberhang'), z2 = mark('e24b', eq(num('e24b'), 1700), 1700);
              var sums = [['t4Vssum', 7000], ['t4Vhsum', 7000], ['t4Ussum', 5300], ['t4Uhsum', 5300]].map(function (x) { return sumField(x[0], x[1]); }).every(Boolean);
              return [
                  { text: 'Verrechnung in beiden Konten (USt an VSt)', got: (a ? 0.5 : 0) + (b ? 0.5 : 0), max: 1 },
                  { text: 'Buchungssatz USt an VSt 5.300', got: g1, max: 1 },
                  { text: 'Vorsteuerüberhang erkannt, Betrag 1.700', got: (z1 ? 0.5 : 0) + (z2 ? 0.5 : 0), max: 1 },
                  { text: 'Buchungssatz BA an VSt 1.700', got: g2, max: 1 },
                  { text: 'Rest im Konto VSt und alle Summen', got: (rest ? 0.5 : 0) + (sums ? 0.5 : 0), max: 1 }];
          },
          muster: mt(['Konto', 'Soll', 'Haben'], [['Vorsteuer', 'VB 1.054,50 · KA 11,40 · Div. 5.934,10 · Summe 7.000', 'USt 5.300 · BA 1.700 · Summe 7.000'], ['Umsatzsteuer', 'VSt 5.300 · Summe 5.300', 'FO 1.748 · Div. 3.552 · Summe 5.300']]) +
              '<p>Grundbuch: <b>USt an VSt 5.300</b> · <b>BA an VSt 1.700</b>. Ergebnis: Vorsteuerüberhang von 1.700,00 €.</p>' },

        { nr: '2.5', a: 2, max: 5, link: 'ci15', kann: 'System der Umsatzsteuer (19 % und 7 %)',
          ru: 'Заполните таблицу: сколько USt, Brutto, Vorsteuer и Zahllast на каждом этапе для одного E-Bike и для книги.',
          q: '<b>2.5</b> (5 P.) Vervollständigen Sie die Tabelle für ein E-Bike „City E“ und für das Buch, das der Privatkunde zusätzlich kauft.',
          build: function (box) {
              var names = ['USt', 'Brutto', 'Vorsteuer', 'Zahllast'];
              var rows = KETTE.map(function (k) {
                  var cells = [k[0], { node: de(k[1]), cls: 'r', l: 'Netto €' }];
                  k[2].forEach(function (f, j) {
                      cells.push({ node: f ? inNum(f[0], k[0] + ': ' + names[j]) : (j === 2 && k[3] !== undefined ? k[3] : '–'), l: names[j] + ' €' });
                  });
                  return cells;
              });
              box.appendChild(table(['Stufe', 'Netto €', 'USt €', 'Brutto €', 'Vorsteuer €', 'Zahllast €'], rows, 'bk-kette'));
              box.appendChild(el('p', { cls: 'bk-sub', text: 'Vereinfachung: Die Akku Weber GmbH hat selbst keine Vorsteuer.' }));
          },
          auto: function () {
              var maxes = [1, 1.5, 1.5, 1];
              return KETTE.map(function (k, i) {
                  var f = k[2].filter(Boolean), ok = 0;
                  f.forEach(function (x) { if (sumField(x[0], x[1])) { ok++; } });
                  return { text: 'Zeile: ' + k[0], got: halb(maxes[i] * ok / f.length), max: maxes[i] };
              });
          },
          muster: mt(['Stufe', 'Netto', 'USt', 'Brutto', 'VSt', 'Zahllast'], [['Akku Weber → Rheinrad', '300', '57', '357', '0', '57'], ['Rheinrad → Radsport Kaya', '1.150', '218,50', '1.368,50', '57', '161,50'], ['Radsport Kaya → Privatkunde', '1.450', '275,50', '1.725,50', '218,50', '57'], ['Buch (7 %)', '30', '2,10', '32,10', '–', '–']]) + '<p>Summe aller Zahllasten: 57 + 161,50 + 57 = 275,50 € = USt, die der Privatkunde für das E-Bike bezahlt.</p>' },

        { nr: '2.6', a: 2, max: 5, link: 'ci15', kann: 'durchlaufender Posten, Zahllast / Überhang',
          ru: 'Ответьте директору: проверьте обе фразы, используя числа из 2.5.',
          q: '<b>2.6</b> (5 P.) Herr Vogt schreibt: „(1) Wenn wir beim Verkauf Umsatzsteuer kassieren, verdienen wir mehr – die gehört doch zu unserem Erlös. (2) Die Vorsteuer, die wir an Lieferanten zahlen, ist ein Aufwand und senkt unseren Gewinn.“ Prüfen Sie beide Aussagen fachlich. Beziehen Sie Zahlen aus 2.5 ein.',
          build: function (box) { box.appendChild(inTxt('t26', 'Antwort 2.6', 9)); },
          auto: function () { return []; },
          self: [['Aussage 1 als falsch beurteilt', 0.5], ['Durchlaufender Posten mit Zahlen: 218,50 € eingenommen − 57 € Vorsteuer = 161,50 € abgeführt', 1.5], ['Erlös ist nur der Nettobetrag (Umsatzerlöse)', 0.5], ['Aussage 2 als falsch beurteilt', 0.5], ['Vorsteuer ist Forderung / aktives Bestandskonto, wird verrechnet oder erstattet', 1], ['Vorsteuer steht nicht im GuV-Konto: kein Aufwand, Gewinn unverändert', 1]],
          muster: '<p><b>Zu 1:</b> Falsch. Die Umsatzsteuer ist ein <b>durchlaufender Posten</b>. Beim E-Bike kassieren wir 218,50 €, ziehen die an Akku Weber gezahlte Vorsteuer von 57 € ab und führen 161,50 € an das Finanzamt ab. Dieses Geld gehört uns nicht. Unser Erlös ist nur der Nettobetrag von 1.150 € (Konto Umsatzerlöse).</p><p><b>Zu 2:</b> Falsch. Die Vorsteuer ist eine <b>Forderung</b> gegen das Finanzamt (aktives Bestandskonto): Wir verrechnen sie mit der Umsatzsteuer oder bekommen sie erstattet. Sie steht nicht im GuV-Konto, ist also <b>kein Aufwand</b> und senkt den Gewinn nicht.</p>' },

        { nr: '3.1', a: 3, max: 4, link: 'ci14', kann: 'Aufwände und Erträge buchen',
          ru: 'Проведите в журнале четыре декабрьские операции.',
          q: '<b>3.1</b> (4 P.) Buchen Sie die Geschäftsfälle aus M5 im Grundbuch.',
          build: function (box) {
              box.appendChild(mat('M5: Geschäftsfälle Dezember 2026', ul(['a) Wir kaufen Rohstoffe auf Ziel: 3.000,00 € netto zuzüglich 19 % Umsatzsteuer.', 'b) Banküberweisung der Miete für die Lagerhalle (umsatzsteuerfrei): 2.000,00 €.', 'c) Die Sparkasse schreibt Zinsen für das Festgeldkonto gut: 85,00 €.', 'd) Wir verkaufen ein Vorführrad auf Ziel: 800,00 € netto zuzüglich 19 % Umsatzsteuer.'])));
              box.appendChild(gbTable('g31_', ['a', '', 'b', 'c', 'd', '']));
          },
          auto: function () {
              var p = 'g31_';
              return [{ text: 'a) AfR und VSt an VB', got: gbBlock(p, 0, 1, [['AfR', 3000], ['VSt', 570]], [['VB', 3570]]), max: 1 },
                      { text: 'b) MA an BA', got: gbBlock(p, 2, 2, [['MA', 2000]], [['BA', 2000]]), max: 1 },
                      { text: 'c) BA an ZE', got: gbBlock(p, 3, 3, [['BA', 85]], [['ZE', 85]]), max: 1 },
                      { text: 'd) FO an UE und USt', got: gbBlock(p, 4, 5, [['FO', 952]], [['UE', 800], ['USt', 152]]), max: 1 }];
          },
          muster: mt(['Nr.', 'Soll', '€', 'an Haben', '€'], [['a', 'AfR / VSt', '3.000 / 570', 'VB', '3.570'], ['b', 'MA', '2.000', 'BA', '2.000'], ['c', 'BA', '85', 'ZE', '85'], ['d', 'FO', '952', 'UE / USt', '800 / 152']]) },

        { nr: '3.2', a: 3, max: 6, link: 'ci14', kann: 'Erfolgskonten über GuV und GuV über EK abschließen',
          ru: 'Заполните счета GuV и Eigenkapital и проведите три закрывающие проводки: Löhne, Umsatzerlöse и GuV.',
          q: '<b>3.2</b> (6 P.) Vervollständigen Sie das GuV-Konto und das Eigenkapitalkonto zum 31.12.2026 und buchen Sie im Grundbuch die Abschlussbuchungen für die Konten Löhne und Umsatzerlöse sowie für das GuV-Konto.',
          build: function (box) {
              box.appendChild(mat('M6: Salden der Erfolgskonten zum 31.12.2026 (alle Buchungen erfasst)', mt(['Konto', 'Saldo €'], [['Aufwendungen für Rohstoffe', '398.000'], ['Löhne', '264.000'], ['Mietaufwendungen', '24.000'], ['Aufwendungen für Büromaterial', '3.150'], ['Umsatzerlöse', '681.800'], ['Zinserträge', '1.200']]) + '<p>Anfangsbestand des Eigenkapitals am 01.01.2026: <b>601.000,00 €</b>.</p>'));
              box.appendChild(el('div', { cls: 'bk-tkrow' }, [
                  tkInput('GuV', 't6G', 6, 3, K_SHORT, [], [], true),
                  tkInput('Eigenkapital (EK)', 't6E', 2, 3, K_AB, [], [], true)]));
              box.appendChild(el('p', { cls: 'bk-sub', text: 'Grundbuch' }));
              box.appendChild(gbTable('g32_', ['1', '2', '3']));
          },
          auto: function () {
              var gs = entries('t6Gs', 6), gh = entries('t6Gh', 3), es = entries('t6Es', 2), eh = entries('t6Eh', 3);
              var aw = [['AfR', 398000], ['LÖ', 264000], ['MA', 24000], ['AfB', 3150]].filter(function (x) { return find(gs, [x[0]], x[1], 't6Gs'); }).length;
              var er = [['UE', 681800], ['ZE', 1200]].filter(function (x) { return find(gh, [x[0]], x[1], 't6Gh'); }).length;
              var vl = find(gh, ['EK'], 6150, 't6Gh');
              var su = [sumField('t6Gssum', 689150), sumField('t6Ghsum', 689150)].every(Boolean);
              var k = 0;
              if (find(eh, ['AB'], 601000, 't6Eh')) { k++; }
              if (find(es, ['GuV'], 6150, 't6Es')) { k++; }
              if (find(es, ['SBK'], 594850, 't6Es')) { k++; }
              if ([sumField('t6Essum', 601000), sumField('t6Ehsum', 601000)].every(Boolean)) { k++; }
              [gs, gh, es, eh].forEach(function (list, i) { markRest(list, ['t6Gs', 't6Gh', 't6Es', 't6Eh'][i]); });
              var g1 = 0.5 * gbBlock('g32_', 0, 0, [['GuV', 264000]], [['LÖ', 264000]]) + 0.5 * gbBlock('g32_', 1, 1, [['UE', 681800]], [['GuV', 681800]]);
              return [
                  { text: 'Aufwendungen im Soll des GuV-Kontos', got: halb(aw / 4), max: 1 },
                  { text: 'Erträge im Haben des GuV-Kontos', got: halb(er / 2), max: 1 },
                  { text: 'Verlust (6.150) im Haben, Summen', got: (vl ? 0.5 : 0) + (su ? 0.5 : 0), max: 1 },
                  { text: 'Eigenkapitalkonto: AB, Verlust, SBK, Summen', got: halb(k / 4), max: 1 },
                  { text: 'GuV an LÖ und UE an GuV', got: halb(g1), max: 1 },
                  { text: 'EK an GuV (Verlust)', got: halb(gbBlock('g32_', 2, 2, [['EK', 6150]], [['GuV', 6150]])), max: 1 }];
          },
          muster: mt(['Konto', 'Soll', 'Haben'], [['GuV', 'AfR 398.000 · LÖ 264.000 · MA 24.000 · AfB 3.150 · Summe 689.150', 'UE 681.800 · ZE 1.200 · EK (Verlust) 6.150 · Summe 689.150'], ['Eigenkapital', 'GuV 6.150 · SBK 594.850 · Summe 601.000', 'AB 601.000 · Summe 601.000']]) +
              '<p>Grundbuch: <b>GuV an LÖ 264.000</b> · <b>UE an GuV 681.800</b> · <b>EK an GuV 6.150</b>. Das Eigenkapital von 594.850 € stimmt mit dem Inventar aus 1.2 überein.</p>' },

        { nr: '3.3', a: 3, max: 4, link: 'ci14', kann: 'Weg vom Geschäftsfall über GuV zum Eigenkapital',
          ru: 'Проверьте ответ ИИ: у каждой неверной фразы напишите исправленный вариант и покажите путь с числами из 3.2.',
          q: '<b>3.3</b> (4 P.) Prüfen Sie die Antwort des KI-Assistenten (M7). Zu jedem fehlerhaften Satz gehört eine korrigierte Fassung. Beziehen Sie Ihre Ergebnisse aus 3.2 ein.',
          build: function (box) {
              box.appendChild(mat('M7: Antwort des KI-Assistenten', '① Erfolgskonten sind Unterkonten des Eigenkapitalkontos.<br>② Erträge werden im Soll gebucht, weil sie das Eigenkapital erhöhen.<br>③ Aufwendungen werden im Soll gebucht.<br>④ Das GuV-Konto wird über das Schlussbilanzkonto abgeschlossen.<br>⑤ Sind die Aufwendungen größer als die Erträge, entsteht ein Gewinn.<br>⑥ Die Bestandskonten werden am Jahresende über das Schlussbilanzkonto abgeschlossen.'));
              box.appendChild(inTxt('t33', 'Antwort 3.3', 9));
          },
          auto: function () { return []; },
          self: [['Satz ② als falsch erkannt und korrigiert (Erträge im Haben)', 1], ['Satz ④ als falsch erkannt und korrigiert (GuV über das Eigenkapitalkonto)', 1], ['Satz ⑤ als falsch erkannt und korrigiert (Verlust, mindert das EK)', 1], ['Weg mit Zahlen: Aufwand 689.150 > Ertrag 683.000 → Verlust 6.150 → EK 601.000 → 594.850', 1]],
          muster: '<p><b>② ist falsch:</b> Erträge werden im <b>Haben</b> gebucht, weil sie das Eigenkapital erhöhen.<br><b>④ ist falsch:</b> Das GuV-Konto wird über das <b>Eigenkapitalkonto</b> abgeschlossen.<br><b>⑤ ist falsch:</b> Sind die Aufwendungen größer, entsteht ein <b>Verlust</b>, der das Eigenkapital mindert.<br><b>Zahlen:</b> Aufwendungen 689.150 € sind größer als Erträge 683.000 €. Der Verlust von 6.150 € mindert das Eigenkapital von 601.000 € auf 594.850 €.</p>' }
    ];

    /* =============================================================
       Aufbau, Abgabe, Ergebnis
       ============================================================= */
    var root, resultBox, NODES = {};

    function applyMarks(scope) {
        Array.prototype.forEach.call(scope.querySelectorAll('[data-id]'), function (n) {
            var m = MARK[n.getAttribute('data-id')];
            n.classList.remove('bk-ok', 'bk-bad');
            if (!m) { return; }
            n.classList.add(m.ok ? 'bk-ok' : 'bk-bad');
            if (!m.ok && m.soll != null && m.soll !== '') { n.title = 'erwartet: ' + (typeof m.soll === 'number' ? de(m.soll) : m.soll); } else { n.removeAttribute('title'); }
        });
    }
    function points(t) {
        var parts = t._parts || [], auto = parts.reduce(function (a, p) { return a + p.got; }, 0);
        var picked = S.self[t.nr] || {}, self = (t.self || []).reduce(function (a, s, i) { return a + (picked[i] ? s[1] : 0); }, 0);
        return auto + self;
    }
    function gradeTeil(t) {
        var n = NODES[t.nr];
        t._parts = t.auto();
        applyMarks(n.box);
        var res = n.res;
        res.innerHTML = '';
        var head = el('div', { cls: 'bk-res-h' });
        res.appendChild(head);
        if (t._parts.length) {
            res.appendChild(el('ul', { cls: 'bk-res-list' }, t._parts.map(function (p) {
                return el('li', { cls: p.got >= p.max ? 'ok' : (p.got ? 'part' : 'bad'), html: p.text + ' — <b>' + dp(p.got) + '</b> / ' + dp(p.max) });
            })));
        }
        res.appendChild(el('div', { cls: 'bk-muster', html: '<b class="bk-muster-h">💡 Musterlösung (моя, не учителя)</b>' + t.muster }));
        if (t.self) {
            var box = el('div', { cls: 'bk-self' }, [el('b', { text: '✍️ Сравни свой ответ с образцом и отметь, что в нём есть (Erwartungshorizont):' })]);
            t.self.forEach(function (s, i) {
                var cb = el('input', { type: 'checkbox' });
                cb.checked = !!(S.self[t.nr] || {})[i];
                cb.addEventListener('change', function () {
                    S.self[t.nr] = S.self[t.nr] || {};
                    if (cb.checked) { S.self[t.nr][i] = true; } else { delete S.self[t.nr][i]; }
                    save(); head.innerHTML = scoreLine(t); renderResult();
                });
                box.appendChild(el('label', null, [cb, el('span', { html: s[0] + ' <i>(' + dp(s[1]) + ' P.)</i>' })]));
            });
            res.appendChild(box);
        }
        head.innerHTML = scoreLine(t);
        res.hidden = false;
    }
    function scoreLine(t) { return '📊 Teilaufgabe ' + t.nr + ': <b>' + dp(points(t)) + '</b> von ' + dp(t.max) + ' Punkten'; }
    function lockAufgabe(a, locked) {
        TEILE.filter(function (t) { return t.a === a; }).forEach(function (t) {
            Array.prototype.forEach.call(NODES[t.nr].box.querySelectorAll('[data-id]'), function (n) { n.disabled = locked; });
        });
    }
    function submit(a) {
        S.sub[a] = true; save();
        MARK = {};
        TEILE.filter(function (t) { return t.a === a; }).forEach(gradeTeil);
        lockAufgabe(a, true);
        renderButtons();
        renderResult();
    }
    function fieldsOf(box) { return Array.prototype.map.call(box.querySelectorAll('[data-id]'), function (n) { return n.getAttribute('data-id'); }); }
    function reopen(a) {
        TEILE.filter(function (t) { return t.a === a; }).forEach(function (t) {
            var n = NODES[t.nr];
            fieldsOf(n.box).forEach(function (id) { delete S.v[id]; });
            Array.prototype.forEach.call(n.box.querySelectorAll('[data-id]'), function (f) { f.value = ''; f.disabled = false; f.classList.remove('bk-ok', 'bk-bad'); f.removeAttribute('title'); });
            delete S.self[t.nr]; t._parts = null; n.res.hidden = true; n.res.innerHTML = '';
        });
        delete S.sub[a]; save();
        renderButtons(); renderResult();
    }
    var BUTTONS = {};
    function renderButtons() {
        [1, 2, 3].forEach(function (a) {
            var b = BUTTONS[a];
            b.submit.hidden = !!S.sub[a];
            b.again.hidden = !S.sub[a];
        });
    }
    function renderResult() {
        var done = [1, 2, 3].filter(function (a) { return S.sub[a]; });
        resultBox.innerHTML = '';
        resultBox.appendChild(el('h3', { text: '📊 Ergebnis' }));
        if (!done.length) { resultBox.appendChild(el('p', { text: 'Сдай хотя бы одно задание («Aufgabe … abgeben») — здесь появятся баллы.' })); return; }
        var rows = [], sum = 0, max = 0, weak = [];
        TEILE.forEach(function (t) {
            if (!S.sub[t.a]) { return; }
            var got = points(t);
            sum += got; max += t.max;
            rows.push([t.nr, dp(got), dp(t.max)]);
            if (got < 0.75 * t.max) { weak.push('<li><a href="#' + t.link + '">' + t.nr + ' — ' + t.kann + '</a></li>'); }
        });
        var pct = sum / max * 100, note = '6', i;
        for (i = 0; i < NOTEN.length; i++) { if (pct + 1e-9 >= NOTEN[i][0]) { note = NOTEN[i][1]; break; } }
        resultBox.appendChild(el('div', { cls: 'bk-wrap', html: '<table class="bk-tbl bk-static"><thead><tr><th>Teilaufgabe</th><th>Punkte</th><th>max.</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + r.join('</td><td>') + '</td></tr>'; }).join('') + '</tbody></table>' }));
        var full = done.length === 3;
        resultBox.appendChild(el('p', { cls: 'bk-big', html: '<b>' + dp(sum) + ' / ' + max + ' Punkte</b> · ' + pct.toFixed(1).replace('.', ',') + ' %' + (full ? ' → Note <span class="bk-note">' + note + '</span>' : ' (по сданным заданиям)') }));
        if (full) { resultBox.appendChild(el('p', { cls: 'bk-sub', text: 'Оценка ориентировочная: тексты оценены по твоей самопроверке.' })); }
        resultBox.appendChild(el('div', { cls: 'bk-weak', html: '<b>🔁 Повторить (меньше 75 %):</b>' + (weak.length ? '<ul>' + weak.join('') + '</ul>' : '<p>всё набрано — отлично!</p>') }));
    }

    function buildSection(a, title) {
        var sec = el('div', { cls: 'bk-section', id: 'bk_sec' + a });
        sec.appendChild(el('h3', { text: title }));
        sec.appendChild(el('details', { cls: 'bk-konten' }, [
            el('summary', { text: '📒 Kontenliste' }),
            el('div', { html: mt(['Kürzel', 'Konto'], KONTEN) + '<p class="bk-sub">Umsatzsteuer 19 %, Bücher 7 %. Eingekaufte Rohstoffe bucht die Rheinrad GmbH direkt als Aufwand (AfR).</p>' })
        ]));
        TEILE.filter(function (t) { return t.a === a; }).forEach(function (t) {
            var box = el('div', { cls: 'bk-teil', 'data-teil': t.nr });
            box.appendChild(el('div', { cls: 'bk-q', html: t.q }));
            box.appendChild(el('details', { cls: 'bk-ru' }, [el('summary', { text: '🇷🇺 Перевод задания' }), el('p', { text: t.ru })]));
            t.build(box);
            var res = el('div', { cls: 'bk-res' }); res.hidden = true;
            box.appendChild(res);
            NODES[t.nr] = { box: box, res: res };
            sec.appendChild(box);
        });
        var submitB = el('button', { cls: 'bk-submit', type: 'button', text: '✅ Aufgabe ' + a + ' abgeben' });
        var againB = el('button', { cls: 'bk-again', type: 'button', text: '↩️ Aufgabe ' + a + ' neu bearbeiten' });
        var armed = null;
        submitB.addEventListener('click', function () { submit(a); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        againB.addEventListener('click', function () {
            if (armed) { clearTimeout(armed); armed = null; againB.textContent = '↩️ Aufgabe ' + a + ' neu bearbeiten'; reopen(a); return; }
            againB.textContent = '⚠️ Точно стереть ответы? Нажми ещё раз';
            armed = setTimeout(function () { armed = null; againB.textContent = '↩️ Aufgabe ' + a + ' neu bearbeiten'; }, 4000);
        });
        BUTTONS[a] = { submit: submitB, again: againB };
        sec.appendChild(submitB); sec.appendChild(againB);
        return sec;
    }

    function init() {
        root = document.querySelector('.bk-root');
        if (!root) { return; }
        root.appendChild(el('div', { cls: 'bk-intro', html: '<b>Ausgangssituation.</b> Sie sind Auszubildende/r zur Kauffrau/zum Kaufmann für Büromanagement bei der <b>Rheinrad GmbH</b> in Bonn (Fahrräder und E-Bikes). Zwischen den Jahren und in der ersten Januarwoche 2027 unterstützen Sie Frau Özkan im Rechnungswesen: Inventur zum 31.12.2026, Jahresabschluss und die ersten Buchungen 2027. Außerdem betreuen Sie den Praktikanten Ben.' }));
        root.appendChild(buildSection(1, 'Aufgabe 1 · Inventur, Inventar und Bilanz (21 P.)'));
        root.appendChild(buildSection(2, 'Aufgabe 2 · Bestandskonten, Belege und Umsatzsteuer (31 P.)'));
        root.appendChild(buildSection(3, 'Aufgabe 3 · Erfolgskonten und GuV (14 P.)'));
        resultBox = el('div', { cls: 'bk-result' });
        root.appendChild(resultBox);
        MARK = {};
        [1, 2, 3].forEach(function (a) {
            if (S.sub[a]) { TEILE.filter(function (t) { return t.a === a; }).forEach(gradeTeil); lockAufgabe(a, true); }
        });
        renderButtons();
        renderResult();
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }

    /* für die Prüfung der Daten (z. B. in Tests) */
    if (typeof window !== 'undefined') { window.__bkTeile = TEILE; }
})();
