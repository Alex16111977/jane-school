/* Тренажёр KA Nr. 2 (BWR) — карточка ci19 на bwr-egb.html.
   Разметка: <div class="bwr-tr" data-mode="buchung|ust|inventar|bilanz|guv"></div>
   Правило сайта: после НЕверного ответа ничего само не листается — есть кнопка «Weiter» (и Enter);
   после верного ответа следующая задача открывается сама.
   Колода CI_DECKS.bwrka (карточки-шпаргалка) тоже здесь: скрипт должен идти ДО js/portions.js. */
(function () {
    'use strict';

    window.CI_DECKS = window.CI_DECKS || {};
    window.CI_DECKS.bwrka = [
        { q: 'Vorsteuer — что это и какой счёт?', a: 'USt, которую заплатили <b>мы</b> → <b>Forderung</b> → aktives Bestandskonto.', w: 'Finanzamt вернёт.' },
        { q: 'Umsatzsteuer — что это и какой счёт?', a: 'USt, которую платит <b>клиент</b> нам → <b>Verbindlichkeit</b> → passives Bestandskonto.', w: 'Отдаём в Finanzamt.' },
        { q: 'Zahllast = ?', a: '<b>USt − VSt</b> (если USt больше).', w: 'Überweisung: USt an BA.' },
        { q: 'Что такое Vorsteuerüberhang?', a: 'VSt больше USt → Finanzamt <b>возвращает</b> разницу: <b>BA an VSt</b>.', w: 'Это не убыток.' },
        { q: 'Как закрыть VSt и USt?', a: 'Меньшую сумму: <b>USt an VSt</b>.', w: 'Остаток — Zahllast или Überhang.' },
        { q: 'Buchung: Rohstoffe auf Ziel', a: '<b>AfR, VSt an VB</b>', w: 'Netto в AfR, налог отдельно.' },
        { q: 'Buchung: Verkauf auf Ziel', a: '<b>FO an UE, USt</b>', w: 'Выручка — только netto.' },
        { q: 'Buchung: Kunde zahlt per Bank', a: '<b>BA an FO</b>', w: 'Налог уже записан.' },
        { q: 'Buchung: Wir bezahlen den Lieferanten', a: '<b>VB an BA</b>', w: 'Тоже без налога.' },
        { q: 'Aufwandskonto растёт где?', a: 'В <b>Soll</b> — расход уменьшает EK.', w: 'EK растёт в Haben, уменьшается в Soll.' },
        { q: 'Ertragskonto растёт где?', a: 'В <b>Haben</b> — доход увеличивает EK.', w: '' },
        { q: 'Закрытие Löhne?', a: '<b>GuV an LÖ</b>', w: 'Расход — в Soll GuV.' },
        { q: 'Закрытие Umsatzerlöse?', a: '<b>UE an GuV</b>', w: 'Доход — в Haben GuV.' },
        { q: 'Gewinn: как переносим в EK?', a: '<b>GuV an EK</b>', w: 'Verlust — наоборот: EK an GuV.' },
        { q: 'Порядок закрытий в конце года?', a: 'Erfolgskonten → <b>GuV</b> → <b>EK</b> → <b>SBK</b> → Schlussbilanz.', w: 'Через SBK Erfolgskonten не закрывают.' },
        { q: '4 Bilanzveränderungen?', a: 'Aktivtausch, Passivtausch (Summe gleich); Aktiv-Passiv-<b>Mehrung</b> (steigt), -<b>Minderung</b> (sinkt).', w: '' },
        { q: '4 Vorüberlegungen?', a: '1 Welche Konten? 2 Aktiv/Passiv (Aufwand/Ertrag)? 3 Mehrung/Minderung? 4 Soll/Haben?', w: '' },
        { q: 'Brutto → Netto (19 %)?', a: '<b>Brutto : 1,19</b>', w: 'Не 19 % от brutto!' },
        { q: 'Где USt 7 %?', a: 'Книги, газеты, многие продукты.', w: '' },
        { q: 'Почему USt — durchlaufender Posten?', a: 'Деньги проходят через фирму: от клиента в Finanzamt. Не расход, не в GuV.', w: 'Платит Endverbraucher.' },
        { q: 'Что в Inventar не входит?', a: 'То, чего на 31.12. ещё <b>нет</b> (например, запланированная покупка).', w: '' },
        { q: '«Offene Rechnung an …» — это?', a: '<b>Forderung</b>: нам должны.', w: '«Wir schulden …» — Verbindlichkeit.' }
    ];

    var KEY = 'neostudy_bwr_trainer';
    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    var stats = load();

    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (html != null) { e.innerHTML = html; } return e; }
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pick(list) { return list[rnd(0, list.length - 1)]; }
    function r2(n) { return Math.round(n * 100) / 100; }
    function fmt(n) { return n.toLocaleString('de-DE', { minimumFractionDigits: (Math.round(n * 100) % 100 ? 2 : 0), maximumFractionDigits: 2 }); }
    function parseNum(s) {
        s = String(s).replace(/[€\s]/g, '');
        if (!s) { return NaN; }
        if (s.indexOf(',') > -1) { s = s.replace(/\./g, '').replace(',', '.'); } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) { s = s.replace(/\./g, ''); }
        var v = Number(s);
        return isFinite(v) ? v : NaN;
    }
    function same(a, b) { return Math.abs(a - b) < 0.005; }
    function shuffleBag(list) {                     // jede Aufgabe einmal, dann neu mischen
        var bag = [];
        return function () {
            if (!bag.length) { bag = list.slice(); for (var i = bag.length - 1; i > 0; i--) { var j = rnd(0, i), t = bag[i]; bag[i] = bag[j]; bag[j] = t; } }
            return bag.pop();
        };
    }

    var ACC = [['AfR', 'Aufwendungen Rohstoffe'], ['AfB', 'Aufwendungen Büromaterial'], ['LÖ', 'Löhne'], ['MA', 'Mietaufwendungen'],
               ['BA', 'Bank'], ['KA', 'Kasse'], ['FO', 'Forderungen a. L. L.'], ['VB', 'Verbindlichkeiten a. L. L.'], ['VSt', 'Vorsteuer'], ['USt', 'Umsatzsteuer'],
               ['BGA', 'Betriebs- und Geschäftsausstattung'], ['FP', 'Fuhrpark'], ['DA', 'Darlehen'], ['EK', 'Eigenkapital'], ['UE', 'Umsatzerlöse'], ['ZE', 'Zinserträge'], ['SBK', 'Schlussbilanzkonto'], ['GuV', 'Gewinn- und Verlustkonto']];

    var SUPPLIERS = ['Alu-Tec Profile', 'Reifenwerk Peters', 'Sattelmacher Voss', 'Pedalwerk Jansen', 'Lenker & Co.'];
    var CUSTOMERS = ['Radhaus Lindner', 'Zweirad Hoffmann', 'Velo-Haus Krämer', 'Radladen Sommer', 'Fahrrad Becker'];
    function net(min, max, step) { return rnd(min, max) * step; }
    function vat(n) { return r2(n * 0.19); }

    /* ---------- Buchungssätze ---------- */
    var BUCH = [
        function () { var n = net(8, 80, 100), v = vat(n); return { t: 'Eingangsrechnung: <b>' + pick(SUPPLIERS) + '</b> liefert Rohstoffe auf Ziel, netto ' + fmt(n) + ' € + 19 % USt.', s: [['AfR', n], ['VSt', v]], h: [['VB', r2(n + v)]], why: 'Материал сразу в расход (AfR), налог покупки — VSt, долг поставщику — VB (brutto).' }; },
        function () { var n = net(6, 60, 100), v = vat(n); return { t: 'Ausgangsrechnung: FBW verkauft Fahrräder an <b>' + pick(CUSTOMERS) + '</b> auf Ziel, netto ' + fmt(n) + ' € + 19 % USt.', s: [['FO', r2(n + v)]], h: [['UE', n], ['USt', v]], why: 'Клиент должен brutto (FO), выручка netto (UE), долг перед Finanzamt (USt).' }; },
        function () { var n = net(2, 20, 50), v = vat(n); return { t: 'Barverkauf im Werksverkauf: netto ' + fmt(n) + ' € + 19 % USt.', s: [['KA', r2(n + v)]], h: [['UE', n], ['USt', v]], why: 'Деньги в кассу brutto, выручка netto, USt отдельно.' }; },
        function () { var n = net(4, 30, 50), v = vat(n); return { t: 'Kauf eines Regals für die Werkstatt per Banküberweisung: netto ' + fmt(n) + ' € + 19 % USt.', s: [['BGA', n], ['VSt', v]], h: [['BA', r2(n + v)]], why: 'Стеллаж остаётся в фирме (BGA), налог покупки — VSt, платим brutto из банка.' }; },
        function () { var n = net(1, 12, 10), v = vat(n); return { t: 'Kassenbon: Büromaterial bar gekauft, netto ' + fmt(n) + ' € + 19 % USt.', s: [['AfB', n], ['VSt', v]], h: [['KA', r2(n + v)]], why: 'Канцелярия — расход (AfB), налог — VSt, из кассы brutto.' }; },
        function () { var n = net(20, 60, 500), v = vat(n); return { t: 'Kauf eines Transporters auf Ziel: netto ' + fmt(n) + ' € + 19 % USt.', s: [['FP', n], ['VSt', v]], h: [['VB', r2(n + v)]], why: 'Транспортёр — имущество (FP), долг поставщику — brutto.' }; },
        function () { var b = net(5, 90, 119); return { t: 'Kontoauszug: <b>' + pick(CUSTOMERS) + '</b> überweist ' + fmt(b) + ' € (unsere Rechnung).', s: [['BA', b]], h: [['FO', b]], why: 'Долг клиента превращается в деньги на банке; налог уже записан.' }; },
        function () { var b = net(5, 90, 119); return { t: 'Kontoauszug: Wir überweisen ' + fmt(b) + ' € an <b>' + pick(SUPPLIERS) + '</b> (alte Rechnung).', s: [['VB', b]], h: [['BA', b]], why: 'Гасим долг поставщику; налог уже записан при получении счёта.' }; },
        function () { var n = net(20, 180, 100); return { t: 'Banküberweisung der Löhne: ' + fmt(n) + ' €.', s: [['LÖ', n]], h: [['BA', n]], why: 'Зарплата — расход (LÖ), деньги уходят из банка; на зарплату USt нет.' }; },
        function () { var n = net(8, 40, 100); return { t: 'Banküberweisung der Miete (umsatzsteuerfrei): ' + fmt(n) + ' €.', s: [['MA', n]], h: [['BA', n]], why: 'Аренда — расход (MA), без USt по условию.' }; },
        function () { var n = net(2, 40, 10); return { t: 'Die Bank schreibt Zinsen gut: ' + fmt(n) + ' €.', s: [['BA', n]], h: [['ZE', n]], why: 'Деньги пришли, это доход (ZE).' }; },
        function () { var n = net(10, 60, 100); return { t: 'Tilgung eines Darlehensteils per Bank: ' + fmt(n) + ' €.', s: [['DA', n]], h: [['BA', n]], why: 'Долг банку уменьшается (DA), деньги уходят (BA).' }; },
        function () { var n = net(20, 90, 100); return { t: 'Eine Verbindlichkeit von ' + fmt(n) + ' € wird in ein Darlehen umgewandelt.', s: [['VB', n]], h: [['DA', n]], why: 'Passivtausch: долг поставщику превращается в долг банку.' }; },
        function () { var n = net(2, 20, 100); return { t: 'Bargeld aus der Kasse auf das Bankkonto eingezahlt: ' + fmt(n) + ' €.', s: [['BA', n]], h: [['KA', n]], why: 'Деньги переезжают из кассы на банк (Aktivtausch).' }; },
        function () { var v = net(20, 80, 100), u = v + net(5, 40, 100); return { t: 'Abschluss: VSt-Saldo ' + fmt(v) + ' €, USt-Saldo ' + fmt(u) + ' €. Buche die Verrechnung.', s: [['USt', v]], h: [['VSt', v]], why: 'Переносим меньшую сумму (VSt) на USt: USt an VSt.' }; },
        function () { var z = net(5, 90, 100); return { t: 'Überweisung der Zahllast an das Finanzamt: ' + fmt(z) + ' €.', s: [['USt', z]], h: [['BA', z]], why: 'Долг перед Finanzamt гасится: USt an BA.' }; },
        function () { var z = net(5, 60, 100); return { t: 'Das Finanzamt erstattet den Vorsteuerüberhang: ' + fmt(z) + ' €.', s: [['BA', z]], h: [['VSt', z]], why: 'Деньги пришли, требование к Finanzamt погашено: BA an VSt.' }; },
        function () { var n = net(100, 600, 100); return { t: 'Jahresende: Das Konto <b>Löhne</b> (Saldo ' + fmt(n) + ' €) abschließen.', s: [['GuV', n]], h: [['LÖ', n]], why: 'Расход переносим в GuV: GuV an LÖ.' }; },
        function () { var n = net(300, 900, 100); return { t: 'Jahresende: Das Konto <b>Umsatzerlöse</b> (Saldo ' + fmt(n) + ' €) abschließen.', s: [['UE', n]], h: [['GuV', n]], why: 'Доход переносим в GuV: UE an GuV.' }; },
        function () { var n = net(10, 90, 100); return { t: 'Das GuV-Konto zeigt einen <b>Gewinn</b> von ' + fmt(n) + ' €. Abschlussbuchung?', s: [['GuV', n]], h: [['EK', n]], why: 'Прибыль увеличивает EK: GuV an EK.' }; },
        function () { var n = net(10, 90, 100); return { t: 'Das GuV-Konto zeigt einen <b>Verlust</b> von ' + fmt(n) + ' €. Abschlussbuchung?', s: [['EK', n]], h: [['GuV', n]], why: 'Убыток уменьшает EK: EK an GuV.' }; }
    ];

    function rowsText(list) { return list.map(function (x) { return x[0] + ' ' + fmt(x[1]); }).join(', '); }
    function solText(task) { return rowsText(task.s) + ' an ' + rowsText(task.h); }
    function setOk(user, exp) {
        if (user.length !== exp.length) { return false; }
        var used = [];
        return exp.every(function (e) {
            for (var i = 0; i < user.length; i++) {
                if (!used[i] && user[i][0] === e[0] && same(user[i][1], e[1])) { used[i] = true; return true; }
            }
            return false;
        });
    }
    function sum(list) { return list.reduce(function (a, x) { return a + x[1]; }, 0); }
    function names(list) { return list.map(function (x) { return x[0]; }); }
    function diagnose(us, uh, task) {
        if (!us.length || !uh.length) { return 'Заполни хотя бы по одной строке в Soll и в Haben.'; }
        if (setOk(us, task.h) && setOk(uh, task.s)) { return 'Стороны перепутаны: Soll и Haben нужно поменять местами.'; }
        if (!same(sum(us), sum(uh))) { return 'Суммы Soll (' + fmt(sum(us)) + ') и Haben (' + fmt(sum(uh)) + ') не равны, а в проводке они всегда равны.'; }
        var need = names(task.s).concat(names(task.h)), got = names(us).concat(names(uh));
        var needV = need.indexOf('VSt') > -1, needU = need.indexOf('USt') > -1, gotV = got.indexOf('VSt') > -1, gotU = got.indexOf('USt') > -1;
        if (needV && !needU && gotU && !gotV) { return 'Здесь Vorsteuer (мы покупаем или нам возвращают), а не Umsatzsteuer.'; }
        if (needU && !needV && gotV && !gotU) { return 'Здесь Umsatzsteuer (продажа или долг Finanzamt), а не Vorsteuer.'; }
        if (!needV && !needU && (gotV || gotU)) { return 'Здесь налога нет: при оплате или переводе VSt/USt уже записаны раньше.'; }
        if ((needV || needU) && !gotV && !gotU) { return 'Пропущен налог: нужна отдельная строка VSt или USt, а на основной счёт идёт только netto.'; }
        var miss = need.filter(function (k) { return got.indexOf(k) === -1; });
        if (miss.length) { return 'Проверь счета: должен участвовать ' + miss.join(' и ') + '.'; }
        var swapped = names(task.s).filter(function (k) { return names(uh).indexOf(k) > -1; });
        if (swapped.length) { return 'Счёт ' + swapped.join(', ') + ' должен быть в Soll, а не в Haben.'; }
        return 'Счета верные, но проверь суммы: netto, налог и brutto.';
    }

    /* ---------- Gemeinsamer Rahmen ---------- */
    function frame(box, mode) {
        box.innerHTML = '';
        stats[mode] = stats[mode] || { ok: 0, n: 0 };
        var top = el('div', 'bwr-top'), score = el('span', ''), reset = el('button', 'bwr-reset', '↺ счёт заново');
        reset.type = 'button';
        var task = el('div', 'bwr-task'), area = el('div', 'bwr-area'), fb = el('div', 'bwr-fb'), nav = el('div', 'bwr-nav');
        top.appendChild(score); top.appendChild(reset);
        [top, task, area, fb, nav].forEach(function (n) { box.appendChild(n); });
        var timer = null;
        var api = {
            task: task, area: area, fb: fb, nav: nav,
            answered: false,
            show: function () { var s = stats[mode]; score.innerHTML = 'верно: <b>' + s.ok + '</b> из ' + s.n; },
            clear: function () {
                if (timer) { clearTimeout(timer); timer = null; }
                api.answered = false; area.innerHTML = ''; fb.className = 'bwr-fb'; fb.innerHTML = ''; nav.innerHTML = '';
            },
            done: function (ok, message, next) {
                if (api.answered) { return; }
                api.answered = true;
                var s = stats[mode]; s.n++; if (ok) { s.ok++; } save(stats); api.show();
                fb.className = 'bwr-fb ' + (ok ? 'ok' : 'bad');
                fb.innerHTML = message;
                var w = el('button', 'bwr-next', 'Weiter ➡'); w.type = 'button';
                w.addEventListener('click', next);
                nav.appendChild(w);
                if (ok) { timer = setTimeout(next, 1700); }
                else { w.focus({ preventScroll: true }); }
            }
        };
        reset.addEventListener('click', function () { stats[mode] = { ok: 0, n: 0 }; save(stats); api.show(); });
        api.show();
        return api;
    }
    function inputNum(ph) { var i = el('input', 'bwr-in'); i.type = 'text'; i.inputMode = 'decimal'; i.placeholder = ph || '€'; i.autocomplete = 'off'; return i; }
    function select(opts, ph) {
        var s = el('select', 'bwr-sel');
        var o0 = el('option', '', ph || '– Konto –'); o0.value = ''; s.appendChild(o0);
        opts.forEach(function (o) { var x = el('option', '', o[1]); x.value = o[0]; s.appendChild(x); });
        return s;
    }
    function button(text, cls) { var b = el('button', cls || 'bwr-check', text); b.type = 'button'; return b; }
    function onEnter(node, fn) { node.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fn(); } }); }

    /* ---------- Modus: Buchungssatz ---------- */
    function modeBuchung(box) {
        var api = frame(box, 'buchung'), next = shuffleBag(BUCH);
        var konten = ACC.map(function (a) { return [a[0], a[0] + ' – ' + a[1]]; });
        function render() {
            api.clear();
            var t = next()();
            api.task.innerHTML = t.t;
            var rows = { s: [], h: [] };
            ['s', 'h'].forEach(function (side) {
                var wrap = el('div', 'bwr-side');
                wrap.appendChild(el('div', 'bwr-side-h', side === 's' ? 'Soll (левая)' : 'Haben (правая)'));
                for (var i = 0; i < 2; i++) {
                    var row = el('div', 'bwr-row'), sel = select(konten), inp = inputNum('€');
                    sel.setAttribute('aria-label', (side === 's' ? 'Soll' : 'Haben') + ' Konto ' + (i + 1));
                    inp.setAttribute('aria-label', (side === 's' ? 'Soll' : 'Haben') + ' Betrag ' + (i + 1));
                    row.appendChild(sel); row.appendChild(inp); wrap.appendChild(row); rows[side].push([sel, inp]);
                    onEnter(inp, check);
                }
                api.area.appendChild(wrap);
            });
            var b = button('✓ Prüfen');
            b.addEventListener('click', check);
            api.area.appendChild(b);
            function read(list) {
                return list.filter(function (r) { return r[0].value && r[1].value.trim(); })
                           .map(function (r) { return [r[0].value, parseNum(r[1].value)]; })
                           .filter(function (x) { return !isNaN(x[1]); });
            }
            function check() {
                if (api.answered) { render(); return; }
                var us = read(rows.s), uh = read(rows.h);
                if (!us.length && !uh.length) { api.fb.className = 'bwr-fb'; api.fb.textContent = 'Выбери счета и впиши суммы.'; return; }
                var ok = setOk(us, t.s) && setOk(uh, t.h);
                api.done(ok, ok ? '✓ richtig — ' + t.why
                    : '✗ ' + diagnose(us, uh, t) + '<br><b>Правильно:</b> ' + solText(t) + '<br>' + t.why, render);
            }
        }
        render();
    }

    /* ---------- Modus: USt rechnen ---------- */
    function modeUst(box) {
        var api = frame(box, 'ust');
        var kinds = shuffleBag(['n2b', 'b2n', 'z', 'n2b', 'b2n', 'z', 'buch']);
        function numberTask(text, fields, why) {
            api.task.innerHTML = text;
            var inputs = fields.map(function (f) {
                var row = el('div', 'bwr-row');
                row.appendChild(el('span', 'bwr-lab', f[0]));
                var i = inputNum('€'); i.setAttribute('aria-label', f[0]); row.appendChild(i);
                onEnter(i, check);
                api.area.appendChild(row);
                return i;
            });
            var b = button('✓ Prüfen'); b.addEventListener('click', check); api.area.appendChild(b);
            function check() {
                if (api.answered) { render(); return; }
                var vals = inputs.map(function (i) { return parseNum(i.value); });
                if (vals.some(isNaN)) { api.fb.className = 'bwr-fb'; api.fb.textContent = 'Заполни все поля числами.'; return; }
                var ok = fields.every(function (f, k) { return same(vals[k], f[1]); });
                var sol = fields.map(function (f) { return f[0] + ' = ' + fmt(f[1]) + ' €'; }).join(' · ');
                api.done(ok, (ok ? '✓ richtig — ' : '✗ <b>Правильно:</b> ' + sol + '. ') + why, render);
            }
        }
        function render() {
            api.clear();
            var k = kinds();
            if (k === 'n2b') {
                var n = net(3, 400, 10), v = vat(n);
                numberTask('Netto <b>' + fmt(n) + ' €</b>, Steuersatz 19 %. Чему равны USt и Brutto?', [['USt', v], ['Brutto', r2(n + v)]], 'USt = Netto × 0,19; Brutto = Netto + USt.');
            } else if (k === 'b2n') {
                var m = net(3, 400, 10), w = vat(m), br = r2(m + w);
                numberTask('Brutto <b>' + fmt(br) + ' €</b> (19 %). Чему равны Netto и USt?', [['Netto', m], ['USt', w]], 'Netto = Brutto : 1,19, потом USt = Brutto − Netto.');
            } else if (k === 'buch') {
                var bn = net(2, 40, 10), bv = r2(bn * 0.07);
                numberTask('Это книга: <b>' + fmt(bn) + ' €</b> netto. Вспомни ставку для книг: чему равны USt и Brutto?', [['USt', bv], ['Brutto', r2(bn + bv)]], 'Для книг 7 %: USt = Netto × 0,07.');
            } else {
                var u = net(10, 90, 100), vs = net(10, 90, 100);
                if (u === vs) { vs += 300; }
                var isZ = u > vs;
                api.task.innerHTML = 'За месяц: Umsatzsteuer <b>' + fmt(u) + ' €</b>, Vorsteuer <b>' + fmt(vs) + ' €</b>. Что получилось и на какую сумму?';
                var sel = select([['z', 'Zahllast'], ['u', 'Vorsteuerüberhang']], '– выбери –'); sel.setAttribute('aria-label', 'Zahllast oder Überhang');
                var inp = inputNum('€'); inp.setAttribute('aria-label', 'Betrag');
                var row = el('div', 'bwr-row'); row.appendChild(sel); row.appendChild(inp); api.area.appendChild(row);
                var b = button('✓ Prüfen'); api.area.appendChild(b);
                var check = function () {
                    if (api.answered) { render(); return; }
                    var a = parseNum(inp.value);
                    if (!sel.value || isNaN(a)) { api.fb.className = 'bwr-fb'; api.fb.textContent = 'Выбери вариант и впиши сумму.'; return; }
                    var ok = (sel.value === (isZ ? 'z' : 'u')) && same(a, Math.abs(u - vs));
                    api.done(ok, (ok ? '✓ richtig — ' : '✗ <b>Правильно:</b> ' + (isZ ? 'Zahllast' : 'Vorsteuerüberhang') + ' ' + fmt(Math.abs(u - vs)) + ' €. ') +
                        (isZ ? 'USt больше VSt: мы должны Finanzamt (USt an BA).' : 'VSt больше USt: Finanzamt вернёт разницу (BA an VSt).'), render);
                };
                b.addEventListener('click', check); onEnter(inp, check);
            }
        }
        render();
    }

    /* ---------- Modus: Auswahl (Inventar / Bilanz) ---------- */
    function modeChoice(box, mode, choices, items, question) {
        var api = frame(box, mode), next = shuffleBag(items);
        function render() {
            api.clear();
            var it = next();
            api.task.innerHTML = question + '<br><b>' + it[0] + '</b>';
            var wrap = el('div', 'bwr-choices');
            var btns = choices.map(function (c) {
                var b = button(c[1], 'bwr-choice');
                b.addEventListener('click', function () {
                    if (api.answered) { return; }
                    var ok = c[0] === it[1];
                    b.classList.add(ok ? 'ok' : 'bad');
                    btns.forEach(function (x, i) { if (choices[i][0] === it[1]) { x.classList.add('ok'); } });
                    var right = choices.filter(function (x) { return x[0] === it[1]; })[0];
                    api.done(ok, ok ? '✓ richtig — ' + it[2]
                        : '✗ ' + c[2] + '<br><b>Правильно:</b> ' + right[1] + '. ' + it[2], render);
                });
                wrap.appendChild(b);
                return b;
            });
            api.area.appendChild(wrap);
        }
        render();
    }

    var INV_CH = [
        ['av', 'Anlagevermögen', 'Anlagevermögen служит фирме долго: здания, машины, транспорт, оборудование.'],
        ['uv', 'Umlaufvermögen', 'Umlaufvermögen крутится в бизнесе: сырьё, требования, касса, банк.'],
        ['lf', 'Langfristige Schulden', 'Долгосрочные долги — это кредит (Darlehen) на годы.'],
        ['kf', 'Kurzfristige Schulden', 'Краткосрочные долги — неоплаченные счета поставщиков (Verbindlichkeiten a. L. L.).'],
        ['no', 'gehört nicht ins Inventar', 'В инвентарь не идёт только то, чего на 31.12. ещё нет или что не принадлежит фирме.']
    ];
    var INV_IT = [
        ['Grundstück mit Werkhalle', 'av', 'Здание служит годами.'],
        ['Rahmenschweißanlage', 'av', 'Это машина — Anlagevermögen (Maschinen).'],
        ['Transporter der Firma', 'av', 'Транспорт — Fuhrpark.'],
        ['Büroausstattung (Schreibtische, PCs)', 'av', 'Это BGA.'],
        ['Aluminiumrohre im Lager', 'uv', 'Сырьё идёт в производство — Rohstoffe.'],
        ['Sättel im Lager', 'uv', 'Сырьё и детали на складе.'],
        ['«Offene Rechnung an Bike-Center Ost KG» (unsere Ausgangsrechnung)', 'uv', 'Счёт выставили мы — нам должны: Forderung.'],
        ['Bargeld in der Kasse', 'uv', 'Kasse.'],
        ['Guthaben bei der Volksbank', 'uv', 'Банковский счёт — Bank.'],
        ['Forderung an einen Kunden', 'uv', 'Клиент ещё не заплатил.'],
        ['Darlehen der Sparkasse, Restlaufzeit 8 Jahre', 'lf', 'Кредит на годы.'],
        ['Hypothek, Restlaufzeit 12 Jahre', 'lf', 'Долгосрочный кредит.'],
        ['«Wir schulden der Alu-Tec Profile GmbH …»', 'kf', 'Неоплаченный счёт поставщика: Verbindlichkeit.'],
        ['Offene Rechnung eines Lieferanten, Zahlungsziel 30 Tage', 'kf', 'Долг с коротким сроком.'],
        ['Geplante neue Lackieranlage (Kauf erst im Februar)', 'no', 'Машины ещё нет — ни имущества, ни долга.'],
        ['Eine neue Maschine, die erst nächstes Jahr bestellt werden soll', 'no', 'Только план: на 31.12. ничего не существует.']
    ];
    var BIL_CH = [
        ['at', 'Aktivtausch', 'Aktivtausch — меняются две строки Aktiva, Bilanzsumme не меняется.'],
        ['pt', 'Passivtausch', 'Passivtausch — меняются две строки Passiva, Bilanzsumme не меняется.'],
        ['me', 'Aktiv-Passiv-Mehrung', 'Mehrung — обе стороны растут, Bilanzsumme растёт.'],
        ['mi', 'Aktiv-Passiv-Minderung', 'Minderung — обе стороны падают, Bilanzsumme падает.']
    ];
    var BIL_IT = [
        ['Wir kaufen einen Laptop und überweisen sofort.', 'at', 'BGA ↑, Bank ↓ — обе слева.'],
        ['Ein Kunde bezahlt seine Rechnung per Bank.', 'at', 'Forderungen ↓, Bank ↑.'],
        ['Wir heben Geld von der Bank in die Kasse ab.', 'at', 'Bank ↓, Kasse ↑.'],
        ['Wir verkaufen eine alte Maschine gegen Bargeld (zum Buchwert).', 'at', 'Maschinen ↓, Kasse ↑.'],
        ['Eine Verbindlichkeit wird in ein Darlehen umgewandelt.', 'pt', 'VB ↓, Darlehen ↑ — обе справа.'],
        ['Ein kurzfristiges Darlehen wird in ein langfristiges umgeschuldet.', 'pt', 'Оба долга справа, сумма не меняется.'],
        ['Wir kaufen eine Verpackungsmaschine auf Ziel.', 'me', 'Maschinen ↑ и VB ↑.'],
        ['Die Bank gewährt ein Darlehen und schreibt es gut.', 'me', 'Bank ↑ и Darlehen ↑.'],
        ['Wir kaufen einen Transporter auf Ziel.', 'me', 'Fuhrpark ↑ и VB ↑.'],
        ['Wir bezahlen eine Lieferantenrechnung per Bank.', 'mi', 'VB ↓ и Bank ↓.'],
        ['Wir tilgen einen Teil des Darlehens per Bank.', 'mi', 'Darlehen ↓ и Bank ↓.'],
        ['Wir zahlen eine Verbindlichkeit bar aus der Kasse.', 'mi', 'VB ↓ и Kasse ↓.']
    ];

    /* ---------- Modus: Gewinn oder Verlust ---------- */
    function modeGuv(box) {
        var api = frame(box, 'guv');
        function render() {
            api.clear();
            var afr = net(10, 60, 1000), lo = net(8, 40, 1000), ma = net(1, 9, 1000), ue = net(30, 90, 1000), ze = net(0, 9, 100);
            var aufw = afr + lo + ma, ertr = ue + ze;
            if (aufw === ertr) { ue += 1000; ertr += 1000; }
            var ek = net(40, 200, 1000), diff = ertr - aufw, ekEnd = ek + diff;
            api.task.innerHTML = 'Salden: AfR <b>' + fmt(afr) + '</b> · LÖ <b>' + fmt(lo) + '</b> · MA <b>' + fmt(ma) + '</b> · UE <b>' + fmt(ue) + '</b> · ZE <b>' + fmt(ze) +
                '</b>. EK am 01.01.: <b>' + fmt(ek) + '</b>. Что получилось и какой EK на 31.12.?';
            var row1 = el('div', 'bwr-row'), sel = select([['g', 'Gewinn'], ['v', 'Verlust']], '– выбери –'), inp = inputNum('€ (без минуса)');
            sel.setAttribute('aria-label', 'Gewinn oder Verlust'); inp.setAttribute('aria-label', 'Gewinn oder Verlust Betrag');
            row1.appendChild(sel); row1.appendChild(inp); api.area.appendChild(row1);
            var row2 = el('div', 'bwr-row'), inp2 = inputNum('€'); inp2.setAttribute('aria-label', 'Eigenkapital am 31.12.');
            row2.appendChild(el('span', 'bwr-lab', 'EK am 31.12.')); row2.appendChild(inp2); api.area.appendChild(row2);
            var b = button('✓ Prüfen'); api.area.appendChild(b);
            function check() {
                if (api.answered) { render(); return; }
                var a = parseNum(inp.value), c = parseNum(inp2.value);
                if (!sel.value || isNaN(a) || isNaN(c)) { api.fb.className = 'bwr-fb'; api.fb.textContent = 'Заполни оба поля и выбери вариант.'; return; }
                var ok = sel.value === (diff > 0 ? 'g' : 'v') && same(a, Math.abs(diff)) && same(c, ekEnd);
                var sol = (diff > 0 ? 'Gewinn' : 'Verlust') + ' ' + fmt(Math.abs(diff)) + ' €, EK ' + fmt(ekEnd) + ' €';
                api.done(ok, (ok ? '✓ richtig — ' : '✗ <b>Правильно:</b> ' + sol + '. ') +
                    'Aufwendungen ' + fmt(aufw) + ', Erträge ' + fmt(ertr) + '; ' + (diff > 0 ? 'прибыль увеличивает EK (GuV an EK).' : 'убыток уменьшает EK (EK an GuV).'), render);
            }
            b.addEventListener('click', check); onEnter(inp, check); onEnter(inp2, check);
        }
        render();
    }

    function init() {
        Array.prototype.forEach.call(document.querySelectorAll('.bwr-tr'), function (box) {
            var mode = box.getAttribute('data-mode');
            if (mode === 'buchung') { modeBuchung(box); }
            else if (mode === 'ust') { modeUst(box); }
            else if (mode === 'inventar') { modeChoice(box, 'inventar', INV_CH, INV_IT, 'Куда это в Inventar?'); }
            else if (mode === 'bilanz') { modeChoice(box, 'bilanz', BIL_CH, BIL_IT, 'Какое это изменение баланса?'); }
            else if (mode === 'guv') { modeGuv(box); }
        });
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
