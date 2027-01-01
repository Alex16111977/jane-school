/* Probeklausur IW (eigene Übungsarbeit, LS 2 + LS 3 eEPK) — Karte ka7 auf iw-egb.html.
   Firma, Personen und Abläufe sind frei erfunden. Punkte: Aufgabe 1 = 24, Aufgabe 2 = 36, zusammen 60.
   Nach „Aufgabe abgeben“: Auswahl und Zahlen werden geprüft, Texte bewertet man mit der Checkliste selbst,
   dazu eine Musterlösung. Eingaben bleiben in diesem Browser (localStorage).
   Braucht js/iw-epk.js. */
(function () {
    'use strict';

    var root = document.querySelector('.ik-root');
    if (!root) { return; }
    var K = window.IwEpk;

    var KEY = 'neostudy_iw_klausur';
    var NOTEN = [[98, '1+'], [93, '1'], [90, '1-'], [87, '2+'], [78, '2'], [75, '2-'], [72, '3+'], [63, '3'],
                 [60, '3-'], [57, '4+'], [48, '4'], [45, '4-'], [42, '5+'], [33, '5'], [29, '5-'], [0, '6']];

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
    function val(id) { return S.v[id] == null ? '' : S.v[id]; }

    /* ---------- Hilfen ---------- */
    function el(tag, attrs, kids) {
        var n = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) {
            if (k === 'html') { n.innerHTML = attrs[k]; } else if (k === 'text') { n.textContent = attrs[k]; } else if (k === 'cls') { n.className = attrs[k]; } else { n.setAttribute(k, attrs[k]); }
        });
        (kids || []).forEach(function (c) { if (c != null) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); } });
        return n;
    }
    function dp(x) { return String(x).replace('.', ','); }
    function halb(x) { return Math.floor(x * 2 + 1e-9) / 2; }

    var MARK = {};
    function mark(id, ok) { MARK[id] = ok; return ok; }

    function bind(node, id, ev) {
        node.id = 'ik_' + id;
        node.setAttribute('data-id', id);
        node.value = val(id);
        node.addEventListener(ev, function () { S.v[id] = node.value; save(); });
        return node;
    }
    function inNum(id, label) { return bind(el('input', { cls: 'ik-in', type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': label }), id, 'input'); }
    function inSel(id, label, options, ph) {
        var s = el('select', { cls: 'ik-sel', 'aria-label': label }, [el('option', { value: '', text: ph || '– wählen –' })]);
        options.forEach(function (o) { var pair = Array.isArray(o) ? o : [o, o]; s.appendChild(el('option', { value: pair[0], text: pair[1] })); });
        return bind(s, id, 'change');
    }
    function inTxt(id, label, rows) {
        return bind(el('textarea', { cls: 'ik-ta', rows: rows || 6, 'aria-label': label, placeholder: 'Schreiben Sie Ihre Antwort in ganzen Sätzen …' }), id, 'input');
    }
    function table(head, rows, cls) {
        var tb = el('tbody');
        rows.forEach(function (r) {
            var tr = el('tr');
            r.forEach(function (c) {
                var td = el('td');
                if (typeof c === 'string') { td.innerHTML = c; } else if (c) { td.appendChild(c); }
                tr.appendChild(td);
            });
            tb.appendChild(tr);
        });
        var t = el('table', { cls: 'ik-tbl ' + (cls || '') });
        if (head) { t.appendChild(el('thead', null, [el('tr', null, head.map(function (h) { return el('th', { html: h }); }))])); }
        t.appendChild(tb);
        return el('div', { cls: 'ik-wrap' }, [t]);
    }
    function mat(title, html) { return el('div', { cls: 'ik-mat' }, [el('b', { text: title }), el('div', { html: html })]); }
    function mt(head, rows) {
        return '<div class="ik-wrap"><table class="ik-tbl"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
            rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    /* Auswahl-Frage: [id, Text, Optionen, richtige Antwort, Punkte] → Bewertung */
    function gradeSel(items) {
        var got = 0, max = 0;
        items.forEach(function (q) { max += q[4]; if (mark(q[0], val(q[0]) === String(q[3]))) { got += q[4]; } });
        return { got: got, max: max };
    }
    function gradeNum(items) {
        var got = 0, max = 0;
        items.forEach(function (q) {
            max += q[4];
            var v = val(q[0]).trim().replace(',', '.');
            if (mark(q[0], v !== '' && Number(v) === q[3])) { got += q[4]; }
        });
        return { got: got, max: max };
    }
    function selTable(items, head) { return table(head, items.map(function (q) { return [q[1], inSel(q[0], q[1], q[2])]; }), 'ik-stack'); }

    /* ---------- Daten ---------- */
    var ORG = {
        stabs: ['Controlling', 'Assistenz'],
        depts: [
            { name: 'Einkauf', members: ['Einkauf 1', 'Einkauf 2'] },
            { name: 'Fertigung', teams: [{ no: 1, label: 'Möbel', members: ['Möbel 1', 'Möbel 2', 'Möbel 3'] }, { no: 2, label: 'Küchen', members: ['Küchen 1', 'Küchen 2', 'Küchen 3'] }] },
            { name: 'Vertrieb', members: ['Vertrieb 1', 'Vertrieb 2', 'Vertrieb 3'] }
        ]
    };
    var ORG_LS = ['Einliniensystem', 'Stabliniensystem', 'Mehrliniensystem', 'Matrixorganisation'];
    var STELLEN = ['Instanz', 'Stabsstelle', 'ausführende Stelle', 'Abteilung'];
    var AA = ['Aufbauorganisation', 'Ablauforganisation'];
    var LEVEL = ['Hauptaufgabe', 'Teilaufgabe', 'Handlung', 'Handlungselement'];

    var N14 = [['n1', 'Leitungsspanne der Geschäftsführung (Stabsstellen nicht mitzählen)', null, 3, 1],
               ['n2', 'Leitungsspanne der Leitung Fertigung', null, 2, 1],
               ['n3', 'Instanzentiefe (Ebenen von der Geschäftsführung bis ganz unten)', null, 4, 1],
               ['n4', 'Instanzenbreite auf der Ebene der Bereichsleitungen', null, 3, 1]];
    var ST = [['s1', 'Assistenz der Geschäftsführung', STELLEN, 'Stabsstelle', 1],
              ['s2', 'Leitung Vertrieb', STELLEN, 'Instanz', 1],
              ['s3', 'Küchen 2 (Tischlerin im Team Küchen)', STELLEN, 'ausführende Stelle', 1],
              ['s4', 'Leitung Einkauf mit Einkauf 1 und Einkauf 2 zusammen', STELLEN, 'Abteilung', 1]];
    var AAQ = [['a1', 'Wer ist für die Reklamationen zuständig?', AA, 'Aufbauorganisation', 0.5],
               ['a2', 'Was passiert zuerst, wenn eine Bestellung eingeht?', AA, 'Ablauforganisation', 0.5],
               ['a3', 'In welcher Reihenfolge wird ein Schrank montiert?', AA, 'Ablauforganisation', 0.5],
               ['a4', 'Wem ist das Team Küchen unterstellt?', AA, 'Aufbauorganisation', 0.5]];
    var LV = [['l1', 'Kundenaufträge abwickeln', LEVEL, 'Hauptaufgabe', 0.5],
              ['l2', 'Angebot erstellen', LEVEL, 'Teilaufgabe', 0.5],
              ['l3', 'Preis kalkulieren (Schritt beim Angebot)', LEVEL, 'Handlung', 0.5],
              ['l4', 'Holzpreis im ERP-System nachschlagen (Griff beim Kalkulieren)', LEVEL, 'Handlungselement', 0.5]];

    var SYM = ['Ereignis', 'Funktion', 'Organisationseinheit', 'System / Datei', 'Dokument', 'Prozesswegweiser'];
    var SYMQ = [['y1', 'Lieferschein', SYM, 'Dokument', 1],
                ['y2', 'Kunde ist informiert', SYM, 'Ereignis', 1],
                ['y3', 'Werkstatt', SYM, 'Organisationseinheit', 1],
                ['y4', 'ERP-System', SYM, 'System / Datei', 1],
                ['y5', 'Auftrag erfassen', SYM, 'Funktion', 1]];
    var CON = ['UND', 'ODER', 'XOR'];
    var CONQ = [['k1', 'Ein Möbelstück wird entweder abgeholt oder geliefert.', CON, 'XOR', 1],
                ['k2', 'Vor der Montage werden sowohl das Holz als auch die Beschläge bereitgelegt.', CON, 'UND', 1],
                ['k3', 'Je nach Kundenwunsch wird geölt, lackiert oder beides.', CON, 'ODER', 1],
                ['k4', 'Ist die Rechnung bezahlt, wird die Zahlung gebucht; sonst wird gemahnt.', CON, 'XOR', 1]];

    function detModels() {
        var E = K.E, F = K.F, X = K.X;
        return [
            [E('Anfrage ist eingegangen'), X('XOR', [[F('Termin vorschlagen'), E('Termin ist vorge|schlagen')], [F('Anfrage ablehnen'), E('Anfrage ist abgelehnt')]])],
            [E('Holz ist geliefert'), F('Holz prüfen', 'Fertigung'), F('Holz einlagern', 'Fertigung'), E('Holz ist eingelagert')],
            [E('Auftrag ist erteilt'), F('Material prüfen', 'Einkauf'), X('XOR', [[E('Material ist da'), F('Fertigung starten')], [E('Material fehlt'), F('Material bestellen')]], 'UND'), E('Auftrag ist in Arbeit')]
        ];
    }
    var RULES = ['nach einem Ereignis folgt XOR oder ODER', 'Ereignis und Funktion wechseln sich nicht ab', 'ein anderer Konnektor beim Zusammenführen', 'Organisationseinheit an einem Ereignis', 'der Prozess beginnt mit einer Funktion'];
    var FIXES = ['eine Funktion, die entscheidet, vor den Konnektor setzen', 'ein Ereignis zwischen die beiden Funktionen setzen', 'mit demselben Konnektor zusammenführen', 'die Organisationseinheit an die Funktion hängen', 'das Anfangsereignis ergänzen', 'den Pfeil umdrehen'];
    var DETQ = [
        ['d1r', 'd1f', 'nach einem Ereignis folgt XOR oder ODER', 'eine Funktion, die entscheidet, vor den Konnektor setzen'],
        ['d2r', 'd2f', 'Ereignis und Funktion wechseln sich nicht ab', 'ein Ereignis zwischen die beiden Funktionen setzen'],
        ['d3r', 'd3f', 'ein anderer Konnektor beim Zusammenführen', 'mit demselben Konnektor zusammenführen']
    ];

    /* Aufgabe 2.5: Schema bauen */
    var EV = ['Anfrage ist eingegangen', 'Holz ist vorrätig', 'Holz ist nicht vorrätig', 'Angebot ist versendet', 'Holz ist bestellt', 'Lagerbestand ist geprüft'];
    var FU = ['Lagerbestand prüfen', 'Angebot erstellen und versenden', 'Holz bestellen', 'Rechnung schreiben', 'Anfrage beantworten'];
    var ALL_EF = EV.map(function (x) { return ['E:' + x, 'Ereignis: ' + x]; }).concat(FU.map(function (x) { return ['F:' + x, 'Funktion: ' + x]; }));
    var ORGS = ['Vertrieb', 'Einkauf', 'Fertigung', 'Kunde', 'Buchhaltung'];
    var OBJ = ['ERP-System', 'Angebot', 'Bestellung', 'Kundenanfrage', 'Lieferschein'];
    var DIR = [['r', 'lesen (Pfeil zur Funktion)'], ['w', 'schreiben (Pfeil zum Objekt)'], ['rw', 'lesen und ändern']];
    var CONB = ['UND', 'ODER', 'XOR'];
    var BR = [
        { ev: 'E:Holz ist vorrätig', fn: 'F:Angebot erstellen und versenden', org: 'Vertrieb', obj: 'Angebot', dir: 'w', end: 'E:Angebot ist versendet' },
        { ev: 'E:Holz ist nicht vorrätig', fn: 'F:Holz bestellen', org: 'Einkauf', obj: 'Bestellung', dir: 'w', end: 'E:Holz ist bestellt' }
    ];
    var HEAD = { s: 'E:Anfrage ist eingegangen', f: 'F:Lagerbestand prüfen', org: 'Vertrieb', obj: 'ERP-System', dir: 'r', con: 'XOR' };

    function nodeFrom(v, orgName, obj, dir) {
        if (!v) { return K.E('?'); }
        var t = v.charAt(0), name = v.slice(2);
        if (t === 'E') { return K.E(name); }
        var io = obj ? [K.I(obj, obj === 'ERP-System' ? 'sys' : 'doc', dir || 'r')] : [];
        return K.F(name, orgName || null, io);
    }
    function buildModel() {
        var m = [nodeFrom(val('b_s')), nodeFrom(val('b_f'), val('b_org'), val('b_obj'), val('b_dir'))];
        var br = ['A', 'B'].map(function (b) {
            return [nodeFrom(val('b' + b + '_ev')), nodeFrom(val('b' + b + '_fn'), val('b' + b + '_org'), val('b' + b + '_obj'), val('b' + b + '_dir')), nodeFrom(val('b' + b + '_end'))];
        });
        m.push(K.X(val('b_con') || '?', br, null));
        return m;
    }
    /* beide Zweig-Reihenfolgen zulassen; die bessere zählt */
    function scoreBuild(swap) {
        var got = 0, marks = {};
        function m(id, ok, pts) { marks[id] = ok; if (ok) { got += pts; } }
        m('b_s', val('b_s') === HEAD.s, 1);
        m('b_f', val('b_f') === HEAD.f, 1);
        m('b_org', val('b_org') === HEAD.org, 0.5);
        var erpOk = val('b_obj') === HEAD.obj && val('b_dir') === HEAD.dir;
        marks.b_obj = val('b_obj') === HEAD.obj; marks.b_dir = val('b_dir') === HEAD.dir; if (erpOk) { got += 0.5; }
        m('b_con', val('b_con') === HEAD.con, 1);
        ['A', 'B'].forEach(function (side, i) {
            var x = BR[swap ? 1 - i : i], p = 'b' + side;
            m(p + '_ev', val(p + '_ev') === x.ev, 1);
            m(p + '_fn', val(p + '_fn') === x.fn, 1);
            m(p + '_org', val(p + '_org') === x.org, 0.5);
            marks[p + '_obj'] = val(p + '_obj') === x.obj; marks[p + '_dir'] = val(p + '_dir') === x.dir;
            if (marks[p + '_obj'] && marks[p + '_dir']) { got += 0.5; }
            m(p + '_end', val(p + '_end') === x.end, 1);
        });
        return { got: got, marks: marks };
    }

    function errModel() {
        var E = K.E, F = K.F, X = K.X;
        return [E('Reklamation ist eingegangen', { org: 'Service', mark: '1' }), F('Reklamation erfassen', 'Service'), F('Schaden prüfen', 'Service', [], { mark: '2' }), E('Schaden ist geprüft'),
            X('XOR', [[F('Möbelstück reparieren', 'Fertigung')], [F('Geld erstatten', 'Buchhaltung')]], 'UND', { mark: '3', jmark: '4' }), E('Reklamation ist bearbeitet')];
    }
    var ERR_WHAT = ['Organisationseinheit an einem Ereignis', 'zwei Funktionen folgen direkt aufeinander', 'XOR direkt nach einem Ereignis', 'anderer Konnektor beim Zusammenführen', 'der Prozess beginnt mit einer Funktion', 'die Funktion hat keinen Organisationsnamen'];
    var ERR_FIX = ['die Organisationseinheit an die Funktion hängen (hier: „Reklamation erfassen“)', 'ein Ereignis „Reklamation ist erfasst“ dazwischen setzen', 'vor den XOR eine Funktion setzen, die entscheidet („Lösung festlegen“), und die Zweige mit Ereignissen beginnen', 'mit XOR zusammenführen', 'mit ODER zusammenführen', 'das letzte Ereignis löschen'];
    var ERRQ = [['e1', 0, 0], ['e2', 1, 1], ['e3', 2, 2], ['e4', 3, 3]];

    /* =============================================================
       Aufgaben
       ============================================================= */
    var TEILE = [
        { nr: '1.1', a: 1, max: 4, link: 'org1', kann: 'Kennzahlen im Organigramm',
          ru: 'Посчитайте по схеме: Leitungsspanne директора и Leitung Fertigung, Instanzentiefe, Instanzenbreite на уровне Bereichsleitungen.',
          q: '<b>1.1</b> (4 P.) Bestimmen Sie die folgenden Kennzahlen aus dem Organigramm (M1).',
          build: function (box) { box.appendChild(table(['Kennzahl', 'Zahl'], N14.map(function (q) { return [q[1], inNum(q[0], q[1])]; }), 'ik-stack')); },
          auto: function () { var g = gradeNum(N14); return [{ text: 'Kennzahlen (je 1 P.)', got: g.got, max: g.max }]; },
          muster: mt(['Kennzahl', 'Wert', 'Erklärung'], [['Leitungsspanne GF', '3', 'Einkauf, Fertigung, Vertrieb; die Stabsstellen werden gesondert genannt'],
              ['Leitungsspanne Leitung Fertigung', '2', 'Teamleitung Möbel und Teamleitung Küchen'], ['Instanzentiefe', '4', 'GF → Bereichsleitung → Teamleitung → Mitarbeitende'], ['Instanzenbreite (Bereichsleitungen)', '3', 'drei Leitungsstellen auf einer Ebene']]) },

        { nr: '1.2', a: 1, max: 4, link: 'org1', kann: 'Stellenarten erkennen',
          ru: 'Что это: Instanz, Stabsstelle, ausführende Stelle или Abteilung?',
          q: '<b>1.2</b> (4 P.) Ordnen Sie zu.',
          build: function (box) { box.appendChild(selTable(ST, ['Im Organigramm', 'Stellenart'])); },
          auto: function () { var g = gradeSel(ST); return [{ text: 'Stellenarten (je 1 P.)', got: g.got, max: g.max }]; },
          muster: '<p>Assistenz = <b>Stabsstelle</b> (berät, keine Weisungen) · Leitung Vertrieb = <b>Instanz</b> (darf Weisungen erteilen) · Küchen 2 = <b>ausführende Stelle</b> · Leitung Einkauf mit ihren beiden Stellen = <b>Abteilung</b>.</p>' },

        { nr: '1.3', a: 1, max: 3, link: 'org1', kann: 'Liniensystem erkennen und begründen',
          ru: 'Назовите Liniensystem и обоснуйте (2 балла за обоснование — по чек-листу).',
          q: '<b>1.3</b> (3 P.) Welches Liniensystem hat die Tischlerei Nordholz? Begründen Sie.',
          build: function (box) {
              box.appendChild(inSel('lsys', 'Liniensystem', ORG_LS));
              box.appendChild(inTxt('lsysw', 'Begründung', 4));
          },
          auto: function () { return [{ text: 'Liniensystem (1 P.)', got: mark('lsys', val('lsys') === 'Stabliniensystem') ? 1 : 0, max: 1 }]; },
          self: [['Jede Stelle hat genau einen Vorgesetzten (Linien laufen nur nach oben zu einer Instanz)', 1], ['Zusätzlich gibt es Stabsstellen, die beraten und keine Weisungen erteilen', 1]],
          muster: '<p>Die Tischlerei Nordholz hat ein <b>Stabliniensystem</b>: Jede Stelle hat genau einen direkten Vorgesetzten, und Controlling und Assistenz sind Stabsstellen, die die Geschäftsführung beraten, aber keine Weisungen erteilen.</p>' },

        { nr: '1.4', a: 1, max: 2, link: 'org1', kann: 'Aufbau und Ablauf unterscheiden',
          ru: 'К чему относится каждый вопрос: Aufbau или Ablauf?',
          q: '<b>1.4</b> (2 P.) Aufbau- oder Ablauforganisation?',
          build: function (box) { box.appendChild(selTable(AAQ, ['Frage', 'Organisation'])); },
          auto: function () { var g = gradeSel(AAQ); return [{ text: 'Zuordnung (je 0,5 P.)', got: g.got, max: g.max }]; },
          muster: '<p>Zuständigkeit und Unterstellung → <b>Aufbauorganisation</b>; Reihenfolge der Schritte → <b>Ablauforganisation</b>.</p>' },

        { nr: '1.5', a: 1, max: 2, link: 'org1', kann: 'Dienstweg lesen',
          ru: 'Сколько станций проходит вопрос по официальному пути; назовите недостаток и как его смягчить.',
          q: '<b>1.5</b> (2 P.) Einkauf 1 braucht eine Auskunft von Küchen 2. Wie viele <b>Stationen</b> hat der Dienstweg (Start und Ziel mitgezählt)? Nennen Sie einen Nachteil und einen Weg, ihn zu verringern.',
          build: function (box) {
              box.appendChild(table(['Frage', 'Antwort'], [['Stationen', inNum('weg', 'Stationen')]], 'ik-stack'));
              box.appendChild(inTxt('wegw', 'Nachteil und Abhilfe', 3));
          },
          auto: function () { return [{ text: 'Stationen (1 P.)', got: mark('weg', val('weg').trim() === '6') ? 1 : 0, max: 1 }]; },
          self: [['Nachteil genannt (z. B. langer Weg, Zeitverlust, Rückfragen) und eine Abhilfe (z. B. direkter Austausch per Vollmacht, gemeinsames Produktteam)', 1]],
          muster: '<p><b>6 Stationen:</b> Einkauf 1 → Leitung Einkauf → Geschäftsführung → Leitung Fertigung → Teamleitung Küchen → Küchen 2. Nachteil: Der Weg ist lang und kostet Zeit. Abhilfe: Für klar geregelte Fragen darf direkt zwischen den Stellen gefragt werden (die Vorgesetzten werden informiert) oder man bildet ein gemeinsames Team.</p>' },

        { nr: '1.6', a: 1, max: 3, link: 'org2', kann: 'Aufgabenanalyse und -synthese',
          ru: 'Разложите 4 дела по уровням анализа и объясните Aufgabensynthese на примере.',
          q: '<b>1.6</b> (3 P.) Ordnen Sie die Aufgaben der richtigen Ebene der Aufgabenanalyse zu und erklären Sie mit einem Beispiel der Tischlerei, was eine <b>Aufgabensynthese</b> ist.',
          build: function (box) {
              box.appendChild(selTable(LV, ['Aufgabe', 'Ebene']));
              box.appendChild(inTxt('synth', 'Aufgabensynthese', 3));
          },
          auto: function () { var g = gradeSel(LV); return [{ text: 'Ebenen (je 0,5 P.)', got: g.got, max: g.max }]; },
          self: [['Synthese erklärt (Teilaufgaben zu einer Stelle zusammenfassen) mit Beispiel', 1]],
          muster: '<p>Kundenaufträge abwickeln = Hauptaufgabe · Angebot erstellen = Teilaufgabe · Preis kalkulieren = Handlung · Holzpreis nachschlagen = Handlungselement. <b>Aufgabensynthese:</b> Teilaufgaben werden zu Stellen zusammengefasst, zum Beispiel „Angebote erstellen“ und „Kundschaft beraten“ zur Stelle „Vertrieb 1“.</p>' },

        { nr: '1.7', a: 1, max: 6, link: 'org3', kann: 'Funktion oder Sparte beurteilen',
          ru: 'Директор хочет делить фирму на Sparten «Möbel» и «Küchen». Сравните по 4 критериям и дайте рекомендацию с обоснованием.',
          q: '<b>1.7</b> (6 P.) Die Geschäftsführung überlegt, die Tischlerei nach den Sparten <b>Möbel</b> und <b>Küchen</b> zu gliedern. Vergleichen Sie beide Formen anhand der Kriterien <b>Kommunikation, Entscheidung, Verantwortung, Flexibilität</b> und geben Sie eine begründete Empfehlung.',
          build: function (box) { box.appendChild(inTxt('sp', 'Vergleich und Empfehlung', 10)); },
          auto: function () { return []; },
          self: [['Kommunikation: in der Sparte direkt im Team; in der Funktion über Abteilungsgrenzen', 1], ['Entscheidung: in der Sparte näher am Produkt und schneller; in der Funktion zentral und einheitlich', 1],
              ['Verantwortung: Sparte verantwortet das Produkt vom Auftrag bis zur Lieferung; in der Funktion ist sie aufgeteilt', 1], ['Flexibilität: Sparte reagiert schneller auf Wünsche; Funktion nutzt Spezialwissen und Maschinen gemeinsam', 1],
              ['Nachteil der Sparten genannt (Doppelarbeit, Kosten der Umstellung, weniger Fachspezialisierung)', 1], ['Klare Empfehlung mit Begründung, passend zur Größe der Firma', 1]],
          muster: '<p><b>Sparten:</b> Jede Sparte (Möbel, Küchen) hat eigene Beschäftigte für die wichtigsten Aufgaben. Die <b>Kommunikation</b> läuft direkt im Team, <b>Entscheidungen</b> fallen näher am Produkt und schneller, eine Sparte trägt die <b>Verantwortung</b> für den ganzen Auftrag, und sie kann <b>flexibler</b> auf Kundenwünsche reagieren.</p><p><b>Funktionen:</b> Fachwissen und Maschinen werden gemeinsam genutzt, Entscheidungen sind einheitlich. Dafür sind die Wege länger und die Verantwortung verteilt.</p><p><b>Empfehlung (eine Möglichkeit):</b> Bei nur wenigen Beschäftigten würde ich zunächst bei der funktionalen Gliederung bleiben, weil eine Umstellung Kosten verursacht und Maschinen doppelt nötig wären. Wenn Küchen stark wachsen, lohnt sich eine eigene Sparte.</p>' },

        { nr: '2.1', a: 2, max: 3, link: 'ka2', kann: 'Warum Abläufe grafisch darstellen',
          ru: 'Назовите три причины, зачем Nordholz рисует процессы.',
          q: '<b>2.1</b> (3 P.) Nennen Sie drei Gründe, warum die Tischlerei ihre Abläufe als eEPK darstellen sollte.',
          build: function (box) { box.appendChild(inTxt('why', 'Gründe', 5)); },
          auto: function () { return []; },
          self: [['Grund 1: Reihenfolge und Zuständigkeiten sind auf einen Blick erkennbar', 1], ['Grund 2: Entscheidungen, Schnittstellen und Schwachstellen werden sichtbar', 1], ['Grund 3: Einarbeitung / gleiche Symbole für alle Abteilungen', 1]],
          muster: '<ol><li>Reihenfolge und Zuständigkeiten sind auf einen Blick erkennbar.</li><li>Entscheidungen, Übergaben und Schwachstellen werden sichtbar.</li><li>Neue Mitarbeitende arbeiten sich schneller ein, und alle benutzen dieselben Symbole.</li></ol>' },

        { nr: '2.2', a: 2, max: 5, link: 'ka2', kann: 'Symbole erkennen',
          ru: 'Какой символ изображает каждый элемент?',
          q: '<b>2.2</b> (5 P.) Welches Symbol verwendet man in einer eEPK?',
          build: function (box) { box.appendChild(selTable(SYMQ, ['Element', 'Symbol'])); },
          auto: function () { var g = gradeSel(SYMQ); return [{ text: 'Symbole (je 1 P.)', got: g.got, max: g.max }]; },
          muster: '<p>Lieferschein = Dokument · Kunde ist informiert = Ereignis · Werkstatt = Organisationseinheit · ERP-System = System/Datei · Auftrag erfassen = Funktion.</p>' },

        { nr: '2.3', a: 2, max: 4, link: 'ka3', kann: 'UND, ODER, XOR unterscheiden',
          ru: 'Какой коннектор?',
          q: '<b>2.3</b> (4 P.) Welcher Konnektor passt?',
          build: function (box) { box.appendChild(selTable(CONQ, ['Satz', 'Konnektor'])); },
          auto: function () { var g = gradeSel(CONQ); return [{ text: 'Konnektoren (je 1 P.)', got: g.got, max: g.max }]; },
          muster: '<p>Satz 1: <b>XOR</b> (entweder … oder) · Satz 2: <b>UND</b> (sowohl … als auch) · Satz 3: <b>ODER</b> (beides möglich) · Satz 4: <b>XOR</b> (wenn nicht …).</p>' },

        { nr: '2.4', a: 2, max: 6, link: 'ka3', kann: 'Regeln anwenden, unzulässige Verbindungen',
          ru: 'В каждой из трёх маленьких схем одна ошибка: назовите правило и как исправить.',
          q: '<b>2.4</b> (6 P.) Jeder Ausschnitt enthält <b>einen</b> Regelverstoß. Welcher ist es, und wie korrigieren Sie ihn?',
          build: function (box) {
              detModels().forEach(function (m, i) {
                  var d = DETQ[i];
                  box.appendChild(el('p', { cls: 'ik-sub', text: 'Ausschnitt ' + (i + 1) }));
                  box.appendChild(el('div', { html: K.html(m, { label: 'Ausschnitt ' + (i + 1) }) }));
                  box.appendChild(table(null, [['Verstoß', inSel(d[0], 'Verstoß ' + (i + 1), RULES)], ['Korrektur', inSel(d[1], 'Korrektur ' + (i + 1), FIXES)]], 'ik-stack'));
              });
          },
          auto: function () {
              var a = 0, b = 0;
              DETQ.forEach(function (d) { if (mark(d[0], val(d[0]) === d[2])) { a += 1; } if (mark(d[1], val(d[1]) === d[3])) { b += 1; } });
              return [{ text: 'Verstoß erkannt (je 1 P.)', got: a, max: 3 }, { text: 'Korrektur (je 1 P.)', got: b, max: 3 }];
          },
          muster: '<p><b>1:</b> XOR direkt nach einem Ereignis → eine Funktion, die entscheidet, davor setzen. <b>2:</b> zwei Funktionen hintereinander → ein Ereignis „Holz ist geprüft“ dazwischen. <b>3:</b> mit XOR eröffnet, mit UND zusammengeführt → mit XOR zusammenführen.</p>' },

        { nr: '2.5', a: 2, max: 12, link: 'ka4', kann: 'Ablauf aus einer Beschreibung als eEPK',
          ru: 'Прочитай описание и соберите eEPK: выберите каждый элемент, рисунок строится сам. Потом нарисуй схему на бумаге по памяти.',
          q: '<b>2.5</b> (12 P.) Stellen Sie den Ablauf aus M2 als eEPK dar (hier per Auswahl; zeichnen Sie ihn danach auch auf Papier).',
          build: function (box) {
              box.appendChild(mat('M2: Anfrage bei der Tischlerei Nordholz', '<p>Eine Anfrage für ein Regal ist eingegangen. Der Vertrieb prüft im ERP-System, ob das passende Holz auf Lager ist. Ist das Holz vorrätig, erstellt der Vertrieb ein Angebot und verschickt es. Ist es nicht vorrätig, bestellt der Einkauf zuerst das Holz beim Lieferanten; dafür schreibt er eine Bestellung.</p>'));
              var prev = el('div', { cls: 'ik-prev' });
              function draw() { prev.innerHTML = K.html(buildModel(), { label: 'Ihre eEPK' }); }
              function row(label, node) { var r = el('div', { cls: 'ik-brow' }, [el('span', { cls: 'ik-brow-n', text: label }), node]); return r; }
              function group(t) { return el('div', { cls: 'ik-brow' }, [el('div', { cls: 'ik-brow-g', text: t })]); }
              var list = el('div', { cls: 'ik-build' }, [
                  group('Start und erste Funktion'),
                  row('1', inSel('b_s', 'Startelement', ALL_EF, 'Was steht am Anfang?')),
                  row('2', inSel('b_f', 'Erste Funktion', ALL_EF, 'Was folgt?')),
                  row('', inSel('b_org', 'Organisationseinheit der ersten Funktion', ORGS, 'Wer macht das?')),
                  row('', inSel('b_obj', 'Informationsobjekt der ersten Funktion', OBJ, 'Womit?')),
                  row('', inSel('b_dir', 'Pfeilrichtung der ersten Funktion', DIR, 'Pfeilrichtung')),
                  row('3', inSel('b_con', 'Konnektor', CONB, 'Welcher Konnektor?'))
              ]);
              ['A', 'B'].forEach(function (s) {
                  list.appendChild(group('Zweig ' + s));
                  list.appendChild(row('1', inSel('b' + s + '_ev', 'Zweig ' + s + ' erstes Element', ALL_EF, 'erstes Element')));
                  list.appendChild(row('2', inSel('b' + s + '_fn', 'Zweig ' + s + ' zweites Element', ALL_EF, 'zweites Element')));
                  list.appendChild(row('', inSel('b' + s + '_org', 'Zweig ' + s + ' Organisationseinheit', ORGS, 'Wer macht das?')));
                  list.appendChild(row('', inSel('b' + s + '_obj', 'Zweig ' + s + ' Informationsobjekt', OBJ, 'Welches Objekt?')));
                  list.appendChild(row('', inSel('b' + s + '_dir', 'Zweig ' + s + ' Pfeilrichtung', DIR, 'Pfeilrichtung')));
                  list.appendChild(row('3', inSel('b' + s + '_end', 'Zweig ' + s + ' Ende', ALL_EF, 'Ende des Zweigs')));
              });
              list.addEventListener('change', draw);
              box.appendChild(list);
              box.appendChild(el('p', { cls: 'ik-sub', text: 'Ihre eEPK (entsteht beim Auswählen):' }));
              box.appendChild(prev);
              draw();
          },
          auto: function () {
              var a = scoreBuild(false), b = scoreBuild(true), best = b.got > a.got ? b : a;
              Object.keys(best.marks).forEach(function (id) { mark(id, best.marks[id]); });
              return [{ text: 'eEPK: Ereignisse, Funktionen, Konnektor je 1 P., Wer und Informationsobjekt je 0,5 P.', got: best.got, max: 12 }];
          },
          muster: function () {
              var E = K.E, F = K.F, X = K.X, I = K.I;
              return K.html([E('Anfrage ist eingegangen'), F('Lagerbestand prüfen', 'Vertrieb', [I('ERP-System', 'sys', 'r')]), X('XOR', [
                  [E('Holz ist vorrätig'), F('Angebot erstellen und versenden', 'Vertrieb', [I('Angebot', 'doc', 'w')]), E('Angebot ist versendet')],
                  [E('Holz ist nicht vorrätig'), F('Holz bestellen', 'Einkauf', [I('Bestellung', 'doc', 'w')]), E('Holz ist bestellt')]])], { label: 'Musterlösung' }) +
                  '<p>Die beiden Zweige dürfen auch in umgekehrter Reihenfolge stehen. Sie müssen nicht zusammengeführt werden, weil jeder mit einem eigenen Ereignis endet.</p>';
          } },

        { nr: '2.6', a: 2, max: 6, link: 'ka3', kann: 'Fehler finden und korrigieren',
          ru: 'В схеме четыре помеченных места с ошибками. Для каждого выберите, что не так, и как исправить.',
          q: '<b>2.6</b> (6 P.) In der eEPK zur Reklamation (M3) sind vier Stellen markiert. Beschreiben Sie den Fehler und seine Korrektur.',
          build: function (box) {
              box.appendChild(el('p', { cls: 'ik-sub', text: 'M3: Bearbeitung einer Reklamation (mit vier Fehlern)' }));
              box.appendChild(el('div', { html: K.html(errModel(), { label: 'Fehlerhafte eEPK' }) }));
              ERRQ.forEach(function (q, i) {
                  box.appendChild(table(null, [['Stelle ' + (i + 1) + ': Fehler', inSel(q[0] + 'w', 'Fehler ' + (i + 1), ERR_WHAT)], ['Korrektur', inSel(q[0] + 'f', 'Korrektur ' + (i + 1), ERR_FIX)]], 'ik-stack'));
              });
          },
          auto: function () {
              var a = 0, b = 0;
              ERRQ.forEach(function (q) { if (mark(q[0] + 'w', val(q[0] + 'w') === ERR_WHAT[q[1]])) { a += 1; } if (mark(q[0] + 'f', val(q[0] + 'f') === ERR_FIX[q[2]])) { b += 0.5; } });
              return [{ text: 'Fehler erkannt (je 1 P.)', got: a, max: 4 }, { text: 'Korrektur (je 0,5 P.)', got: b, max: 2 }];
          },
          muster: mt(['Stelle', 'Fehler', 'Korrektur'], [['1', 'Organisationseinheit am Ereignis', '„Service“ gehört an die Funktion „Reklamation erfassen“'],
              ['2', 'zwei Funktionen hintereinander', 'Ereignis „Reklamation ist erfasst“ dazwischen'], ['3', 'XOR direkt nach einem Ereignis', 'erst eine Funktion „Lösung festlegen“, dann XOR; die Zweige beginnen mit Ereignissen'],
              ['4', 'mit XOR eröffnet, mit UND zusammengeführt', 'mit XOR zusammenführen']]) }
    ];

    /* ---------- Aufbau ---------- */
    var inputs = function (box) { return box.querySelectorAll('input, select, textarea'); };

    root.innerHTML = '';
    root.appendChild(el('div', { cls: 'ik-intro', html: '<b>Probeklausur Informationswirtschaft (eigene Übungsarbeit)</b><br>Firma: <b>Tischlerei Nordholz GmbH</b> (frei erfunden). Zeit: <b>60 Minuten</b>. Punkte: <b>60</b> (Aufgabe 1: 24, Aufgabe 2: 36). Hilfsmittel: keine. Schreiben Sie Texte in ganzen Sätzen.' }));

    var cur = 0, blocks = [];
    TEILE.forEach(function (T) {
        if (T.a !== cur) {
            cur = T.a;
            var sec = el('div', { cls: 'ik-section' }, [el('h3', { text: cur === 1 ? 'Aufgabe 1 · Aufbauorganisation (LS 2, 24 P.)' : 'Aufgabe 2 · Geschäftsprozesse und eEPK (LS 3, 36 P.)' })]);
            if (cur === 1) { sec.appendChild(el('p', { cls: 'ik-sub', text: 'M1: Organigramm der Tischlerei Nordholz GmbH' })); sec.appendChild(el('div', { html: K.orgChart(ORG) })); }
            root.appendChild(sec);
        }
        var box = el('div', { cls: 'ik-teil' });
        box.appendChild(el('div', { cls: 'ik-q', html: T.q }));
        box.appendChild(el('details', { cls: 'ik-ru' }, [el('summary', { text: '🇷🇺 Перевод задания' }), el('p', { text: T.ru })]));
        var body = el('div');
        T.build(body);
        box.appendChild(body);
        var btn = el('button', { cls: 'ik-submit', type: 'button', text: 'Aufgabe ' + T.nr + ' abgeben' });
        var res = el('div', { cls: 'ik-res' });
        res.style.display = 'none';
        box.appendChild(btn); box.appendChild(res);
        root.appendChild(box);
        var B = { T: T, box: box, body: body, btn: btn, res: res, got: 0 };
        blocks.push(B);
        btn.addEventListener('click', function () { submit(B); });
        if (S.sub[T.nr]) { submit(B, true); }
    });

    var result = el('div', { cls: 'ik-result' });
    root.appendChild(result);
    renderResult();

    var reset = el('button', { cls: 'ik-again', type: 'button', text: '↺ Probeklausur neu beginnen (alles leeren)' });
    var armed = false;
    reset.addEventListener('click', function () {
        if (!armed) { armed = true; reset.textContent = 'Wirklich alles löschen? Noch einmal klicken.'; return; }
        S = { v: {}, sub: {}, self: {} }; save();
        location.reload();
    });
    root.appendChild(reset);

    function submit(B, restored) {
        var T = B.T;
        MARK = {};
        var rows = T.auto();
        var self = T.self || [];
        S.sub[T.nr] = true; if (!restored) { save(); }
        Array.prototype.forEach.call(inputs(B.body), function (n) {
            n.disabled = true;
            var id = n.getAttribute('data-id');
            n.classList.remove('ik-ok', 'ik-bad');
            if (MARK.hasOwnProperty(id)) { n.classList.add(MARK[id] ? 'ik-ok' : 'ik-bad'); }
        });
        B.btn.style.display = 'none';
        B.res.style.display = '';
        B.res.innerHTML = '';
        var autoGot = rows.reduce(function (a, r) { return a + r.got; }, 0);
        var head = el('div', { cls: 'ik-res-h' });
        B.res.appendChild(head);
        if (rows.length) {
            B.res.appendChild(el('ul', { cls: 'ik-res-list', html: rows.map(function (r) {
                return '<li class="' + (r.got >= r.max ? 'ok' : r.got > 0 ? 'part' : '') + '">' + r.text + ': ' + dp(r.got) + ' / ' + dp(r.max) + '</li>';
            }).join('') }));
        }
        var checked = S.self[T.nr] || {};
        function total() {
            var s = self.reduce(function (a, x, i) { return a + (checked[i] ? x[1] : 0); }, 0);
            B.got = halb(autoGot + s);
            head.innerHTML = 'Punkte für ' + T.nr + ': <b>' + dp(B.got) + '</b> / ' + T.max + (self.length ? ' (inkl. Selbstbewertung)' : '');
            renderResult();
        }
        B.res.appendChild(el('div', { cls: 'ik-muster', html: '<span class="ik-muster-h">💡 Musterlösung (моя, не учителя)</span>' + (typeof T.muster === 'function' ? T.muster() : T.muster) }));
        if (self.length) {
            var sbox = el('div', { cls: 'ik-self' }, [el('div', { html: '<b>Selbstbewertung:</b> что из этого есть в твоём тексте? Поставь галочки честно.' })]);
            self.forEach(function (x, i) {
                var cb = el('input', { type: 'checkbox' });
                cb.checked = !!checked[i];
                cb.addEventListener('change', function () { checked[i] = cb.checked; S.self[T.nr] = checked; save(); total(); });
                sbox.appendChild(el('label', null, [cb, el('span', { html: x[0] + ' <i>(' + dp(x[1]) + ' P.)</i>' })]));
            });
            B.res.appendChild(sbox);
        }
        var again = el('button', { cls: 'ik-again', type: 'button', text: '✎ ' + T.nr + ' noch einmal bearbeiten' });
        var sure = false;
        again.addEventListener('click', function () {
            if (!sure) { sure = true; again.textContent = 'Lösung ausblenden und neu bearbeiten? Noch einmal klicken.'; return; }
            delete S.sub[T.nr]; delete S.self[T.nr]; save();
            B.res.style.display = 'none'; B.res.innerHTML = ''; B.btn.style.display = '';
            Array.prototype.forEach.call(inputs(B.body), function (n) { n.disabled = false; n.classList.remove('ik-ok', 'ik-bad'); });
            B.got = 0;
            renderResult();
        });
        B.res.appendChild(again);
        total();
    }

    function renderResult() {
        if (!result) { return; }
        var done = blocks.filter(function (b) { return S.sub[b.T.nr]; });
        var max = TEILE.reduce(function (a, t) { return a + t.max; }, 0);
        var got = done.reduce(function (a, b) { return a + b.got; }, 0);
        var pct = got / max * 100;
        var note = NOTEN.filter(function (n) { return pct >= n[0] - 1e-9; })[0][1];
        var html = '<h3>Ergebnis</h3>';
        if (!done.length) { html += '<p class="ik-weak">Noch nichts abgegeben. Gib die Aufgaben einzeln ab — dann erscheint hier die Note.</p>'; }
        else {
            html += '<p class="ik-big"><b>' + dp(got) + '</b> / ' + max + ' Punkte · ' + pct.toFixed(1).replace('.', ',') + ' % → Note <span class="ik-note">' + note + '</span></p>';
            html += '<p class="ik-weak">Abgegeben: ' + done.length + ' von ' + TEILE.length + ' Aufgaben. Noten-Schlüssel — ориентировочный (не учителя).</p>';
            var weak = done.filter(function (b) { return b.got / b.T.max < 0.75; });
            if (weak.length) {
                html += '<p class="ik-weak"><b>Повторить:</b> ' + weak.map(function (b) { return '<a href="#' + b.T.link + '">' + b.T.nr + ' ' + b.T.kann + '</a>'; }).join(' · ') + '</p>';
            } else if (done.length === TEILE.length) {
                html += '<p class="ik-weak">Alle Aufgaben mindestens zu 75 %. Через день реши ещё раз без подсказок.</p>';
            }
        }
        result.innerHTML = html;
    }
}());
