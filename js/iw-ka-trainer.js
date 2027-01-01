/* Тренажёр к Klassenarbeit IW (LS 2 + LS 3 eEPK) — карточка ka6 на iw-egb.html.
   Разметка: <div class="ka-tr" data-mode="symbol|konnektor|regel|bau|orga"></div>
   Правило сайта: после НЕверного ответа ничего само не листается — есть кнопка «Weiter» (и Enter);
   после верного ответа следующая задача открывается сама.
   Колода CI_DECKS.iwka_say (устные ответы) тоже здесь: скрипт должен идти ДО js/portions.js.
   Все ситуации и схемы придуманы для тренировки (мои), не из материалов учителя. */
(function () {
    'use strict';

    window.CI_DECKS = window.CI_DECKS || {};
    window.CI_DECKS.iwka_say = [
        { q: 'Was ist ein Geschäftsprozess?', a: 'Eine Folge zusammenhängender Tätigkeiten mit einem Auslöser und einem Ergebnis.', w: 'Цепочка связанных дел: есть запуск и результат.' },
        { q: 'Welche Bestandteile hat ein Geschäftsprozess?', a: 'Auslöser, Tätigkeiten in einer Reihenfolge, Beteiligte, Informationen und Dokumente, Ergebnis.', w: 'Запуск, шаги по порядку, участники, информация, результат.' },
        { q: 'Warum stellt man Abläufe grafisch dar?', a: 'Man erkennt Reihenfolge, Zuständigkeiten und Entscheidungen schnell; alle benutzen dieselben Symbole.', w: 'Порядок, исполнители и решения видны сразу, значки общие.' },
        { q: 'Was bedeutet eEPK?', a: 'Erweiterte ereignisgesteuerte Prozesskette.', w: 'Расширенная событийная цепочка процесса.' },
        { q: 'Was ist ein Ereignis? Beispiel?', a: 'Ein eingetretener Zustand, z. B. „Rechnung ist eingegangen“.', w: 'Уже наступившее состояние (шестиугольник).' },
        { q: 'Was ist eine Funktion? Beispiel?', a: 'Eine Tätigkeit, z. B. „Rechnung prüfen“.', w: 'Действие «что + глагол» (скруглённый прямоугольник).' },
        { q: 'Was zeigt eine Organisationseinheit?', a: 'Wer die Funktion ausführt. Sie steht links, mit einer Linie ohne Pfeil.', w: 'Кто делает: слева, линия без стрелки.' },
        { q: 'Was zeigt ein Pfeil zum Informationsobjekt?', a: 'Die Richtung: zur Funktion = lesen, zum Objekt = schreiben, beide Richtungen = lesen und ändern.', w: 'Куда «течёт» информация.' },
        { q: 'Wozu dient ein Prozesswegweiser?', a: 'Er verweist auf einen eigenen Prozess, der hier nicht dargestellt wird.', w: 'Ссылка на отдельный процесс.' },
        { q: 'Worin unterscheiden sich UND, ODER und XOR?', a: 'UND: alle Wege. ODER: mindestens ein Weg. XOR: genau ein Weg.', w: 'Все / хотя бы один / ровно один.' },
        { q: 'Was darf nach einem Ereignis nicht folgen?', a: 'Eine Verzweigung mit ODER oder XOR, denn ein Ereignis entscheidet nichts.', w: 'Событие не принимает решений.' },
        { q: 'Wie wird eine Verzweigung zusammengeführt?', a: 'Mit demselben Konnektor, mit dem sie eröffnet wurde.', w: 'Открыли XOR — закрываем XOR.' },
        { q: 'Womit beginnt und endet eine eEPK?', a: 'Mit einem Ereignis (ein Zweig kann auch mit einem Prozesswegweiser enden).', w: 'Начало и конец — события.' },
        { q: 'Aufbau- oder Ablauforganisation?', a: 'Die Aufbauorganisation regelt, wer wofür zuständig ist; die Ablauforganisation, in welcher Reihenfolge etwas getan wird.', w: '«Кто» против «что за чем».' },
        { q: 'Was ist eine Instanz?', a: 'Eine Leitungsstelle, die Weisungen erteilen darf.', w: 'Начальник с правом приказывать.' },
        { q: 'Was ist eine Stabsstelle?', a: 'Sie berät eine Instanz, darf aber keine Weisungen erteilen.', w: 'Советует, не приказывает.' },
        { q: 'Was ist die Leitungsspanne?', a: 'Die Anzahl der Stellen, die einer Instanz direkt unterstellt sind.', w: 'Прямые подчинённые.' },
        { q: 'Was ist die Instanzentiefe?', a: 'Die Anzahl der Hierarchieebenen von der Geschäftsführung bis zur untersten Ebene.', w: 'Сколько «этажей».' },
        { q: 'Was ist die Instanzenbreite?', a: 'Die Anzahl gleichrangiger Leitungsstellen.', w: 'Сколько руководителей на одном уровне.' },
        { q: 'Nennen Sie drei Liniensysteme.', a: 'Einlinien-, Stablinien- und Mehrliniensystem.', w: 'Один начальник / плюс советники / несколько начальников.' },
        { q: 'Aufgabenanalyse und Aufgabensynthese?', a: 'Analyse: die Gesamtaufgabe in Teilaufgaben zerlegen. Synthese: Teilaufgaben zu Stellen zusammenfassen.', w: 'Разобрать сверху вниз / собрать в должности.' },
        { q: 'Funktions- oder Spartenorganisation?', a: 'Funktionen: gliedert nach Tätigkeiten. Sparten: gliedert nach Objekten wie Produkt, Kunde oder Region.', w: 'По виду работы / по объекту.' }
    ];

    var KEY = 'neostudy_iw_ka_trainer';
    var K = window.IwEpk;

    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    var stats = load();
    function save() { try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (e) {} }

    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (html != null) { e.innerHTML = html; } return e; }
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pick(list) { return list[rnd(0, list.length - 1)]; }
    function shuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
    }
    function bag(list) {                       // jede Aufgabe einmal, dann neu mischen
        var rest = [];
        return function () { if (!rest.length) { rest = shuffle(list); } return rest.pop(); };
    }

    /* ---------- gemeinsamer Rahmen ---------- */
    function frame(box, mode) {
        box.innerHTML = '';
        stats[mode] = stats[mode] || { ok: 0, n: 0 };
        var top = el('div', 'kt-top'), score = el('span'), reset = el('button', 'kt-reset', '↺ счёт заново');
        reset.type = 'button';
        var task = el('div', 'kt-task'), area = el('div'), fb = el('div', 'kt-fb'), nav = el('div', 'kt-nav');
        top.appendChild(score); top.appendChild(reset);
        [top, task, area, fb, nav].forEach(function (n) { box.appendChild(n); });
        var timer = null, api;
        function show() { score.innerHTML = 'верно: <b>' + stats[mode].ok + '</b> из ' + stats[mode].n; }
        function stop() { if (timer) { clearTimeout(timer); timer = null; } }
        api = {
            task: task, area: area, fb: fb, nav: nav,
            clear: function () { stop(); task.innerHTML = ''; area.innerHTML = ''; fb.innerHTML = ''; fb.className = 'kt-fb'; nav.innerHTML = ''; },
            /* ok: richtig? msg: HTML; next: Funktion für die nächste Aufgabe */
            done: function (ok, msg, next) {
                stats[mode].n++; if (ok) { stats[mode].ok++; } save(); show();
                fb.className = 'kt-fb ' + (ok ? 'ok' : 'bad');
                fb.innerHTML = msg;
                var b = el('button', 'kt-next', 'Weiter →'); b.type = 'button';
                b.addEventListener('click', function () { stop(); next(); });
                nav.innerHTML = ''; nav.appendChild(b);
                if (ok) {
                    var ms = Math.min(4200, 1100 + 22 * fb.textContent.length);
                    timer = setTimeout(function () { timer = null; next(); }, ms);
                } else {
                    b.focus({ preventScroll: true });
                }
            }
        };
        reset.addEventListener('click', function () { stats[mode] = { ok: 0, n: 0 }; save(); show(); });
        show();
        return api;
    }

    /* Antwortknöpfe: opts = [[wert, label]] ; cb(wert, button, alle) */
    function choices(opts, cb) {
        var wrap = el('div', 'kt-choices'), all = [];
        opts.forEach(function (o) {
            var b = el('button', 'kt-choice', o[1]); b.type = 'button';
            b.addEventListener('click', function () { all.forEach(function (x) { x.disabled = true; }); cb(o[0], b, all); });
            all.push(b); wrap.appendChild(b);
        });
        wrap.mark = function (right, chosen) {
            opts.forEach(function (o, i) { if (o[0] === right) { all[i].classList.add('ok'); } else if (o[0] === chosen) { all[i].classList.add('bad'); } });
        };
        return wrap;
    }

    /* =============================================================
       1. Welches Symbol?
       ============================================================= */
    var CAT = { E: 'Ereignis', F: 'Funktion', O: 'Organisationseinheit', S: 'System / Datei', D: 'Dokument' };
    var CAT_NOT = {
        E: 'Ereignis — это состояние, которое уже наступило («… ist / sind», «liegt vor»).',
        F: 'Funktion — это действие «что + глагол», то, что ещё нужно сделать.',
        O: 'Organisationseinheit — это «кто»: отдел, должность или человек.',
        S: 'System / Datei — программа или база, из которой берут данные и куда их пишут.',
        D: 'Dokument — бумага или её файл: письмо, счёт, договор, чек.'
    };
    var CAT_WHY = {
        E: 'это уже наступившее состояние.', F: 'это действие: «что + глагол».', O: 'это тот, кто выполняет работу.',
        S: 'это программа или файл-база.', D: 'это документ.'
    };
    var SYMBOLS = [
        ['Reklamation ist eingegangen', 'E'], ['Urlaubsantrag ist genehmigt', 'E'], ['Zahlung ist überfällig', 'E'], ['Bewerbungsfrist ist abgelaufen', 'E'],
        ['Angebot liegt vor', 'E'], ['Termin ist vereinbart', 'E'], ['Ware ist verpackt', 'E'], ['Vertrag ist unterschrieben', 'E'],
        ['Reklamation prüfen', 'F'], ['Urlaubsantrag genehmigen', 'F'], ['Mahnung schreiben', 'F'], ['Bewerbungen sortieren', 'F'],
        ['Termin vereinbaren', 'F'], ['Rechnung buchen', 'F'], ['Kundin anrufen', 'F'], ['Ware verpacken', 'F'],
        ['Personalabteilung', 'O'], ['Versand', 'O'], ['Auszubildende', 'O'], ['Geschäftsführung', 'O'], ['Kundenservice', 'O'], ['Lagerleitung', 'O'],
        ['ERP-System', 'S'], ['Kundendatenbank', 'S'], ['Warenwirtschaftssystem', 'S'], ['Online-Banking', 'S'], ['Artikeldatei', 'S'],
        ['Mahnung', 'D'], ['Arbeitsvertrag', 'D'], ['Kassenbon', 'D'], ['Urlaubsantrag', 'D'], ['Gutschrift', 'D'], ['Packliste', 'D']
    ];
    var nextSymbol = bag(SYMBOLS);
    function symbolTask(api) {
        var it = nextSymbol();
        api.clear();
        api.task.innerHTML = 'Какая это фигура? <b>' + it[0] + '</b>';
        var c = choices(Object.keys(CAT).map(function (k) { return [k, CAT[k]]; }), function (v) {
            var ok = v === it[1];
            c.mark(it[1], v);
            api.done(ok, ok ? '✓ <b>' + CAT[it[1]] + '</b>: ' + CAT_WHY[it[1]]
                : '✗ Не ' + CAT[v] + '. ' + CAT_NOT[v] + ' «' + it[0] + '» — <b>' + CAT[it[1]] + '</b>: ' + CAT_WHY[it[1]], function () { symbolTask(api); });
        });
        api.area.appendChild(c);
    }

    /* =============================================================
       2. UND / ODER / XOR
       ============================================================= */
    var WRONG_CON = {
        'UND>XOR': 'UND пустит все ветки сразу, а по тексту возможна только одна.',
        'ODER>XOR': 'ODER разрешает обе вместе, а здесь они исключают друг друга.',
        'XOR>UND': 'XOR выбирает только одну ветку, а здесь всегда делают обе.',
        'ODER>UND': 'ODER позволяет одну ветку пропустить, а здесь всегда нужны обе.',
        'UND>ODER': 'UND требует обе ветки всегда, а здесь можно и одну.',
        'XOR>ODER': 'XOR разрешает только одну, а здесь можно и обе.'
    };
    var KONN = [
        ['Die Kundschaft bezahlt entweder bar oder mit Karte.', 'Платят либо наличными, либо картой.', 'XOR'],
        ['Vor dem ersten Arbeitstag werden sowohl der Laptop als auch der Zugang eingerichtet.', 'До первого дня настраивают и ноутбук, и доступ.', 'UND'],
        ['Je nach Wunsch kommt die Rechnung per Post, per E-Mail oder auf beiden Wegen.', 'По желанию: почтой, письмом или обоими способами.', 'ODER'],
        ['Ist der Artikel vorrätig, wird er verschickt, sonst wird er nachbestellt.', 'Есть на складе — отправляют, иначе дозаказывают.', 'XOR'],
        ['Die Ware wird gleichzeitig gezählt und auf Schäden kontrolliert.', 'Товар одновременно считают и проверяют на повреждения.', 'UND'],
        ['Bei einem Fehler bekommt der Kunde Ersatz, einen Preisnachlass oder beides.', 'При ошибке: замена, скидка или и то и другое.', 'ODER'],
        ['Der Antrag wird genehmigt oder abgelehnt.', 'Заявление одобряют или отклоняют.', 'XOR'],
        ['Erst wenn die Rechnung geprüft und das Geld freigegeben ist, wird bezahlt.', 'Платят, только когда проверен счёт и разрешены деньги.', 'UND'],
        ['Je nach Stelle gibt es ein Telefoninterview, einen Test oder beides.', 'В зависимости от вакансии: звонок, тест или оба.', 'ODER'],
        ['Die Lieferung ist vollständig oder unvollständig.', 'Поставка полная или неполная.', 'XOR'],
        ['Für die Messe werden immer Flyer gedruckt und ein Stand gebucht.', 'К выставке всегда печатают листовки и бронируют стенд.', 'UND'],
        ['Bei Bedarf wird der Lieferant angerufen, ihm geschrieben oder beides.', 'При необходимости звонят, пишут или и то и другое.', 'ODER'],
        ['Das Angebot wird angenommen. Wenn nicht, wird neu verhandelt.', 'Предложение принимают, если нет — торгуются заново.', 'XOR'],
        ['Zur Kündigung gehören immer ein Gespräch und ein schriftliches Dokument.', 'К увольнению всегда нужны и разговор, и документ.', 'UND']
    ];
    var nextKonn = bag(KONN);
    var CON_WHY = { UND: 'обе (все) ветки идут всегда.', ODER: 'хотя бы одна ветка, можно и обе.', XOR: 'ровно одна ветка.' };
    function konnTask(api) {
        var it = nextKonn();
        api.clear();
        api.task.innerHTML = '<b>„' + it[0] + '“</b><span class="ru">' + it[1] + '</span>';
        var c = choices([['UND', 'UND'], ['ODER', 'ODER'], ['XOR', 'XOR']], function (v) {
            var ok = v === it[2];
            c.mark(it[2], v);
            api.done(ok, ok ? '✓ <b>' + it[2] + '</b>: ' + CON_WHY[it[2]]
                : '✗ ' + WRONG_CON[v + '>' + it[2]] + ' Нужен <b>' + it[2] + '</b>: ' + CON_WHY[it[2]], function () { konnTask(api); });
        });
        api.area.appendChild(c);
    }

    /* =============================================================
       3. Welche Regel ist verletzt?
       ============================================================= */
    var RULE = {
        r1: '1: начало и конец — события', r2: '2: события и функции чередуются', r3: '3: развилка только через коннектор',
        r4: '4: после события нет ODER/XOR', r5: '5: сводим тем же коннектором', r6: '6: кто и что — только у функций', ok: 'ошибок нет'
    };
    var RULE_OK = {
        r1: 'Правило 1 здесь соблюдено: схема начинается и кончается событиями.', r2: 'Правило 2 здесь соблюдено: события и функции чередуются.',
        r3: 'Правило 3 здесь соблюдено: развилки идут через коннектор.', r4: 'Правило 4 здесь соблюдено: после события нет ODER или XOR.',
        r5: 'Правило 5 здесь соблюдено: развилки сведены тем же коннектором (или ветки кончаются сами).',
        r6: 'Правило 6 здесь соблюдено: исполнители и документы только у функций.', ok: 'Ошибка всё-таки есть.'
    };
    function regelItems() {
        var E = K.E, F = K.F, X = K.X, I = K.I;
        return [
            { a: 'r1', why: 'схема начинается с функции «ausfüllen» — не хватает стартового события.', m: [F('Urlaubs|antrag ausfüllen', 'Azubi'), E('Antrag ist ausgefüllt'), F('Antrag einreichen'), E('Antrag ist eingereicht')] },
            { a: 'r1', why: 'схема кончается функцией «Ware verkaufen» — не хватает конечного события.', m: [E('Kundin ist im Laden'), F('Kundin beraten', 'Verkauf'), E('Kundin ist beraten'), F('Ware verkaufen', 'Verkauf')] },
            { a: 'r2', why: 'две функции подряд: «öffnen» и «kontrollieren», между ними нужно событие.', m: [E('Paket ist angekommen'), F('Paket öffnen'), F('Inhalt kontrollieren', 'Lager'), E('Inhalt ist kontrolliert')] },
            { a: 'r2', why: 'два события подряд, между ними нужна функция.', m: [E('Termin ist vereinbart'), E('Kunde ist erschienen'), F('Fahrrad annehmen', 'Werkstatt'), E('Fahrrad ist angenommen')] },
            { a: 'r3', why: 'из функции выходят две линии без кружка: непонятно, идут обе ветки или одна.', m: [E('Bewerbung ist eingegangen'), F('Bewerbung prüfen', 'Personal'), X('', [[E('Bewerbung ist passend'), F('Einladung senden'), E('Einladung ist versendet')], [E('Bewerbung ist unpassend'), F('Absage senden'), E('Absage ist versendet')]])] },
            { a: 'r4', why: 'XOR стоит сразу после события: нужна функция, которая принимает решение.', m: [E('Mahnfrist ist abgelaufen'), X('XOR', [[F('Mahnung senden'), E('Mahnung ist versendet')], [F('Inkasso beauftragen'), E('Inkasso ist beauftragt')]])] },
            { a: 'r4', why: 'ODER стоит сразу после события: событие ничего не решает.', m: [E('Anfrage ist eingegangen'), X('ODER', [[F('Katalog schicken')], [F('Muster schicken')]], 'ODER'), E('Anfrage ist beantwortet')] },
            { a: 'r5', why: 'открыли UND, а свели ODER — нужен UND.', m: [E('Azubi ist eingestellt'), F('Start vorbereiten', 'Personal'), X('UND', [[E('Laptop ist nötig'), F('Laptop bestellen', 'IT')], [E('Ausweis ist nötig'), F('Ausweis drucken')]], 'ODER'), E('Start ist vorbereitet')] },
            { a: 'r5', why: 'открыли XOR, а свели UND: UND ждал бы обе ветки, а пройдёт только одна.', m: [E('Bestellung ist eingegangen'), F('Lagerbestand prüfen', 'Lager'), X('XOR', [[E('Ware ist da'), F('Ware versenden')], [E('Ware fehlt'), F('Ware nachbestellen')]], 'UND'), E('Bestellung ist bearbeitet')] },
            { a: 'r6', why: 'эллипс «Lager» прицеплен к событию — исполнитель бывает только у функции.', m: [E('Inventur ist fällig', { org: 'Lager' }), F('Bestände zählen', 'Lager'), E('Bestände sind gezählt')] },
            { a: 'r6', why: 'документ прицеплен к событию — объекты только у функций.', m: [E('Vertrag ist unter|schrieben'), F('Vertrag ablegen', 'Personal'), E('Vertrag ist abgelegt', { io: [I('Akte', 'doc', 'w')] })] },
            { a: 'ok', why: 'XOR стоит после функции, каждая ветка начинается событием и кончается своим событием — так можно.', m: [E('Angebot ist eingegangen'), F('Angebot prüfen', 'Einkauf'), X('XOR', [[E('Angebot ist passend'), F('Ware bestellen', 'Einkauf'), E('Ware ist bestellt')], [E('Angebot ist unpassend'), F('Angebot ablehnen', 'Einkauf'), E('Angebot ist abgelehnt')]])] },
            { a: 'ok', why: 'UND после события разрешён, и закрыт тоже UND.', m: [E('Rechnung ist eingegangen'), X('UND', [[F('Rechnung scannen', 'Büro')], [F('Rechnung stempeln', 'Büro')]], 'UND'), E('Rechnung ist erfasst'), F('Rechnung ablegen', 'Büro'), E('Rechnung ist abgelegt')] }
        ];
    }
    var nextRegel = null;
    function regelTask(api) {
        if (!nextRegel) { nextRegel = bag(regelItems()); }
        var it = nextRegel();
        api.clear();
        api.task.innerHTML = 'Какое правило нарушено в этой схеме?';
        api.area.appendChild(el('div', null, K.html(it.m, { label: 'Ausschnitt' })));
        var others = shuffle(Object.keys(RULE).filter(function (k) { return k !== it.a; })).slice(0, 3);
        var c = choices(shuffle([it.a].concat(others)).map(function (k) { return [k, RULE[k]]; }), function (v) {
            var ok = v === it.a;
            c.mark(it.a, v);
            var right = it.a === 'ok' ? 'Ошибок нет: ' + it.why : 'Нарушено правило <b>' + RULE[it.a] + '</b>: ' + it.why;
            api.done(ok, ok ? '✓ ' + right : '✗ ' + RULE_OK[v] + ' ' + right, function () { regelTask(api); });
        });
        api.area.appendChild(c);
    }

    /* =============================================================
       4. Schema bauen
       ============================================================= */
    function bauScenarios() {
        var E = K.E, F = K.F, X = K.X, I = K.I;
        var DOTS = E('…'), FDOTS = F('…');
        var e1 = E('E-Bike ist abgegeben'), f1 = F('Garantie prüfen'), f1o = F('Garantie prüfen', 'Werkstatt');
        var g1 = E('Garantie ist gültig'), g2 = E('Garantie ist abge|laufen');
        var r1 = F('E-Bike kostenlos reparieren', 'Werkstatt'), r1e = E('E-Bike ist repariert');
        var k1 = F('Kosten|voranschlag erstellen', 'Werkstatt', [I('Kosten|voranschlag', 'doc', 'w')]), k1e = E('Kosten|voranschlag ist erstellt');
        var az = E('Azubi ist eingestellt'), lap = F('Laptop einrichten', 'IT'), aus = F('Ausweis drucken', 'Personal', [I('Ausweis', 'doc', 'w')]);
        var ab = E('Arbeitsmittel sind bereit'), bg = F('Azubi begrüßen', 'Aus|bildungs|leitung'), bge = E('Azubi ist begrüßt');
        var me = E('Messe ist beendet'), kw = F('Kontakte auswerten', 'Vertrieb'), m1 = E('Katalog ist gewünscht'), m2 = E('Rückruf ist gewünscht');
        var kat = F('Katalog schicken', 'Vertrieb', [I('Katalog', 'doc', 'w')]), anr = F('Kunden anrufen', 'Vertrieb'), done = E('Kontakte sind bearbeitet');
        return [
            {
                de: 'Ein Kunde bringt sein E-Bike in die Werkstatt. Die Werkstatt prüft, ob die Garantie noch gilt. Gilt sie, repariert die Werkstatt kostenlos. Ist sie abgelaufen, schreibt die Werkstatt einen Kostenvoranschlag.',
                ru: 'Клиент сдаёт велосипед, мастерская проверяет гарантию: есть — ремонт бесплатно, нет — смета.',
                steps: [
                    { q: 'Что стоит первым?', o: ['Ereignis „E-Bike ist abgegeben“', 'Funktion „E-Bike abgeben“', 'Organisationseinheit „Werkstatt“'], why: 'Начинаем с события — того, что запускает процесс.', w: ['', 'Схема начинается событием, а не действием.', 'Исполнитель — не начало процесса, он стоит сбоку у функции.'], m: [e1] },
                    { q: 'Что дальше?', o: ['Funktion „Garantie prüfen“', 'Ereignis „Garantie ist geprüft“', 'XOR-Konnektor'], why: 'После события идёт функция: кто-то должен проверить.', w: ['', 'Два события подряд нельзя.', 'XOR сразу после события нельзя: решает функция.'], m: [e1, f1] },
                    { q: 'Кто это делает и где его нарисовать?', o: ['„Werkstatt“ слева у функции', '„Werkstatt“ у события', '„Kunde“ слева у функции'], why: 'Кто делает — эллипс слева, только у функции.', w: ['', 'У события не бывает исполнителя.', 'Проверяет мастерская, клиент только принёс велосипед.'], m: [e1, f1o] },
                    { q: 'Гарантия есть или нет. Какой коннектор?', o: ['XOR', 'UND', 'ODER'], why: 'Либо есть, либо нет — ровно одна ветка.', w: ['', 'UND пустил бы обе ветки: и бесплатный ремонт, и смету.', 'ODER разрешает обе вместе, а это невозможно.'], m: [e1, f1o, X('XOR', [[DOTS], [DOTS]])] },
                    { q: 'Чем начинается каждая ветка?', o: ['Событиями „Garantie ist gültig“ / „… ist abgelaufen“', 'Функциями „reparieren“ / „Voranschlag erstellen“', 'Ещё одним коннектором'], why: 'После функции идёт событие: оно называет результат проверки.', w: ['', 'После функции «prüfen» нужно событие, иначе две функции подряд.', 'Новая развилка здесь не нужна — сначала результат.'], m: [e1, f1o, X('XOR', [[g1], [g2]])] },
                    { q: 'Ветка „Garantie ist gültig“: что дальше?', o: ['Funktion „E-Bike kostenlos reparieren“', 'Ereignis „E-Bike ist repariert“', 'Funktion „Kostenvoranschlag erstellen“'], why: 'После события — функция; по тексту ремонт бесплатный.', w: ['', 'Два события подряд нельзя: сначала действие.', 'Смета нужна, только когда гарантия истекла.'], m: [e1, f1o, X('XOR', [[g1, r1], [g2]])] },
                    { q: 'Чем кончается эта ветка?', o: ['Ereignis „E-Bike ist repariert“', 'Ничем: функция может быть последней', 'Ещё одной функцией „reparieren“'], why: 'Каждый путь кончается событием.', w: ['', 'Конец всегда событие.', 'Две функции подряд нельзя.'], m: [e1, f1o, X('XOR', [[g1, r1, r1e], [g2]])] },
                    { q: 'Ветка „abgelaufen“: что дальше?', o: ['Funktion „Kostenvoranschlag erstellen“ + Dokument (schreiben)', 'Ereignis „Kostenvoranschlag erstellen“', 'Funktion „Kostenvoranschlag“'], why: 'Действие = «что + глагол»; документ создают, значит стрелка к документу.', w: ['', 'Событие — это состояние, а «erstellen» — действие.', 'Без глагола это не функция, а документ.'], m: [e1, f1o, X('XOR', [[g1, r1, r1e], [g2, k1]])] },
                    { q: 'Чем кончается вторая ветка?', o: ['Ereignis „Kostenvoranschlag ist erstellt“', 'UND-Konnektor, чтобы свести ветки', 'Funktion „Kostenvoranschlag erstellt“'], why: 'Ветка кончается своим событием; сводить не обязательно. А UND после XOR — ошибка.', w: ['', 'UND после XOR застрял бы: вторая ветка никогда не придёт.', 'Функция не пишется в прошедшем времени и не кончает процесс.'], m: [e1, f1o, X('XOR', [[g1, r1, r1e], [g2, k1, k1e]])] }
                ]
            },
            {
                de: 'Ein neuer Azubi ist eingestellt. Vor dem ersten Tag richtet die IT den Laptop ein, und gleichzeitig druckt die Personalabteilung den Ausweis. Erst wenn beides fertig ist, begrüßt die Ausbildungsleitung den Azubi.',
                ru: 'Новый ученик: ноутбук и пропуск готовят одновременно; приветствуют только когда готово всё.',
                steps: [
                    { q: 'Что стоит первым?', o: ['Ereignis „Azubi ist eingestellt“', 'Funktion „Azubi einstellen“', 'Dokument „Ausweis“'], why: 'Процесс начинается событием.', w: ['', 'Азуби уже принят — это свершившееся состояние, не действие.', 'Документ не начинает процесс: он стоит справа у функции.'], m: [az] },
                    { q: 'Два дела всегда и одновременно. Что ставим?', o: ['UND-Konnektor', 'XOR-Konnektor', 'ODER-Konnektor'], why: 'Оба дела всегда → UND (после события разрешён только он).', w: ['', 'XOR выбрал бы только одно дело.', 'ODER позволил бы пропустить одно, да и после события он запрещён.'], m: [az, X('UND', [[FDOTS], [FDOTS]])] },
                    { q: 'Первая ветка:', o: ['Funktion „Laptop einrichten“ (IT)', 'Ereignis „Laptop ist da“', 'Funktion „Laptop“ (IT)'], why: 'Действие «что + глагол», исполнитель IT.', w: ['', 'После события «eingestellt» и UND сразу действие; событие было бы вторым событием подряд.', 'В функции нужен глагол.'], m: [az, X('UND', [[lap], [FDOTS]])] },
                    { q: 'Вторая ветка:', o: ['Funktion „Ausweis drucken“ + Dokument (schreiben)', 'Funktion „Ausweis lesen“ + Dokument (lesen)', 'Ereignis „Ausweis ist gedruckt“'], why: 'Пропуск создают: стрелка из функции к документу.', w: ['', 'Пропуск не читают, а печатают.', 'В этой ветке сначала нужно действие.'], m: [az, X('UND', [[lap], [aus]])] },
                    { q: 'Чем сводим ветки?', o: ['UND', 'XOR', 'ODER'], why: 'Открыли UND — закрываем UND: «erst wenn beides fertig ist».', w: ['', 'XOR ждал бы только одну ветку.', 'ODER не требует обоих дел.'], m: [az, X('UND', [[lap], [aus]], 'UND')] },
                    { q: 'Ветки кончились функциями. Что идёт после слияния?', o: ['Ereignis „Arbeitsmittel sind bereit“', 'Funktion „Azubi begrüßen“', 'Ещё один UND'], why: 'После функций (через коннектор) должно идти событие.', w: ['', 'Функция после функций нарушает чередование.', 'Повторный коннектор ничего не добавляет.'], m: [az, X('UND', [[lap], [aus]], 'UND'), ab] },
                    { q: 'Следующий шаг:', o: ['Funktion „Azubi begrüßen“ (Ausbildungsleitung)', 'Ereignis „Azubi ist begrüßt“', 'Funktion „Azubi einstellen“'], why: 'После события — функция.', w: ['', 'Два события подряд нельзя.', 'Азуби уже принят в самом начале.'], m: [az, X('UND', [[lap], [aus]], 'UND'), ab, bg] },
                    { q: 'Конец:', o: ['Ereignis „Azubi ist begrüßt“', 'Функция „begrüßen“ может быть последней', 'Organisationseinheit „Ausbildungsleitung“'], why: 'Процесс кончается событием.', w: ['', 'Конец всегда событие.', 'Исполнитель не может быть концом процесса.'], m: [az, X('UND', [[lap], [aus]], 'UND'), ab, bg, bge] }
                ]
            },
            {
                de: 'Die Messe ist beendet. Der Vertrieb wertet die Kontakte aus. Je nach Kunde schickt er einen Katalog, ruft an oder beides. Dann sind die Kontakte bearbeitet.',
                ru: 'После выставки отдел продаж разбирает контакты: каталог, звонок или и то и другое.',
                steps: [
                    { q: 'Что стоит первым?', o: ['Ereignis „Messe ist beendet“', 'Funktion „Messe besuchen“', 'Organisationseinheit „Vertrieb“'], why: 'Начинаем с события.', w: ['', 'По тексту выставка уже закончилась — это состояние.', 'Исполнитель стоит слева у функции.'], m: [me] },
                    { q: 'Что дальше?', o: ['Funktion „Kontakte auswerten“ (Vertrieb)', 'Ereignis „Kontakte sind bearbeitet“', 'ODER-Konnektor'], why: 'После события — функция.', w: ['', 'Это конец, до него ещё шаги.', 'ODER сразу после события нельзя.'], m: [me, kw] },
                    { q: 'Каталог, звонок или оба. Какой коннектор?', o: ['ODER', 'XOR', 'UND'], why: 'Хотя бы один путь, можно и оба.', w: ['', 'XOR запрещает «и то и другое».', 'UND значил бы «всегда оба».'], m: [me, kw, X('ODER', [[DOTS], [DOTS]])] },
                    { q: 'Чем начинаются ветки?', o: ['Событиями „Katalog ist gewünscht“ / „Rückruf ist gewünscht“', 'Функциями „schicken“ / „anrufen“', 'Двумя коннекторами'], why: 'После функции — события с результатом.', w: ['', 'Две функции подряд («auswerten», затем действие) нельзя.', 'Ещё развилки не нужны.'], m: [me, kw, X('ODER', [[m1], [m2]])] },
                    { q: 'Ветка „Katalog ist gewünscht“:', o: ['Funktion „Katalog schicken“', 'Ereignis „Katalog ist verschickt“', 'Funktion „Kunden anrufen“'], why: 'После события — действие.', w: ['', 'Два события подряд.', 'Звонок — это другая ветка.'], m: [me, kw, X('ODER', [[m1, kat], [m2]])] },
                    { q: 'Ветка „Rückruf ist gewünscht“:', o: ['Funktion „Kunden anrufen“', 'Funktion „Katalog schicken“', 'Ereignis „Kunde ist informiert“'], why: 'Действие «что + глагол».', w: ['', 'Каталог — первая ветка.', 'Два события подряд.'], m: [me, kw, X('ODER', [[m1, kat], [m2, anr]])] },
                    { q: 'Чем сводим?', o: ['ODER', 'XOR', 'UND'], why: 'Открыли ODER — закрываем ODER.', w: ['', 'Открыт был ODER, а не XOR.', 'UND ждал бы обе ветки, даже если нужна одна.'], m: [me, kw, X('ODER', [[m1, kat], [m2, anr]], 'ODER')] },
                    { q: 'Конец:', o: ['Ereignis „Kontakte sind bearbeitet“', 'Функция „anrufen“ уже конец', 'Документ „Katalog“'], why: 'Процесс кончается событием.', w: ['', 'Конец всегда событие.', 'Документ не может быть концом.'], m: [me, kw, X('ODER', [[m1, kat], [m2, anr]], 'ODER'), done] }
                ]
            }
        ];
    }
    var SC = null, scNo = 0;
    function bauTask(api, sNo, step, model) {
        var sc = SC[sNo];
        api.clear();
        var tabs = el('div', 'kt-tabs');
        SC.forEach(function (x, i) {
            var b = el('button', 'kt-tab' + (i === sNo ? ' on' : ''), 'Процесс ' + (i + 1)); b.type = 'button';
            b.addEventListener('click', function () { scNo = i; bauTask(api, i, 0, null); });
            tabs.appendChild(b);
        });
        api.area.appendChild(tabs);
        api.task.innerHTML = '<b>„' + sc.de + '“</b><span class="ru">' + sc.ru + '</span>';
        var prev = el('div');
        if (model) { prev.innerHTML = K.html(model, { label: 'Bisherige Kette' }); } else { prev.innerHTML = '<div class="kt-fb">Схема пока пустая.</div>'; }
        api.area.appendChild(prev);
        if (step >= sc.steps.length) {
            api.fb.className = 'kt-fb ok';
            api.fb.innerHTML = '🎉 Схема готова. Нарисуй её ещё раз на бумаге без подсказок.';
            var again = el('button', 'kt-next', 'Следующий процесс →'); again.type = 'button';
            again.addEventListener('click', function () { scNo = (sNo + 1) % SC.length; bauTask(api, scNo, 0, null); });
            api.nav.appendChild(again);
            return;
        }
        var s = sc.steps[step];
        api.area.appendChild(el('div', 'kt-task', 'Шаг ' + (step + 1) + ' из ' + sc.steps.length + ': ' + s.q));
        var order = shuffle([0, 1, 2]);
        var c = choices(order.map(function (i) { return [i, s.o[i]]; }), function (v) {
            var ok = v === 0;
            c.mark(0, v);
            prev.innerHTML = K.html(s.m, { label: 'Bisherige Kette' });
            api.done(ok, ok ? '✓ ' + s.why : '✗ ' + s.w[v] + ' Правильно: <b>' + s.o[0] + '</b>. ' + s.why, function () { bauTask(api, sNo, step + 1, s.m); });
        });
        api.area.appendChild(c);
    }

    /* =============================================================
       5. Organigramm
       ============================================================= */
    var DEPTS = ['Einkauf', 'Produktion', 'Vertrieb', 'Verwaltung', 'Lager', 'Marketing', 'Service', 'Personal'];
    var STABS = ['Controlling', 'Assistenz', 'Rechtsberatung', 'IT-Beratung', 'Datenschutz'];
    function makeOrg() {
        var deep = Math.random() < 0.3;
        var k = deep ? 2 : rnd(2, 4);
        var names = shuffle(DEPTS).slice(0, k), stabs = shuffle(STABS).slice(0, rnd(0, 2));
        var n = 0;
        var depts = names.map(function (name) {
            if (deep) {
                return { name: name, teams: [0, 1].map(function () { var t = [++n, ++n]; return t; }) };
            }
            var m = rnd(2, 4), list = [];
            for (var i = 0; i < m; i++) { list.push(++n); }
            return { name: name, members: list };
        });
        var tl = 0;
        depts.forEach(function (d) { if (d.teams) { d.teams = d.teams.map(function (t) { return { no: ++tl, members: t }; }); } });
        return { deep: deep, depts: depts, stabs: stabs };
    }
    function whereIs(org, ma) {
        var res = null;
        org.depts.forEach(function (d) {
            if (d.teams) { d.teams.forEach(function (t) { if (t.members.indexOf(ma) > -1) { res = { d: d, t: t }; } }); }
            else if (d.members.indexOf(ma) > -1) { res = { d: d }; }
        });
        return res;
    }
    function path(org, a, b) {
        var A = whereIs(org, a), B = whereIs(org, b), up = ['MA ' + a], down = ['MA ' + b];
        if (org.deep) {
            if (A.t === B.t) { return up.concat(['Teamleitung ' + A.t.no], down); }
            up.push('Teamleitung ' + A.t.no); down.unshift('Teamleitung ' + B.t.no);
        }
        if (A.d === B.d) { return up.concat(['Leitung ' + A.d.name], down); }
        return up.concat(['Leitung ' + A.d.name, 'Geschäftsführung', 'Leitung ' + B.d.name], down);
    }
    function orgQuestion(org) {
        var k = org.depts.length, s = org.stabs.length, members = [];
        org.depts.forEach(function (d) { (d.teams ? d.teams : [d]).forEach(function (t) { members = members.concat(t.members); }); });
        var types = ['spanne_gf', 'spanne_x', 'tiefe', 'breite', 'weg', 'weg'];
        if (s) { types.push('stab'); }
        var type = pick(types);
        if (type === 'spanne_gf') {
            return { q: 'Wie groß ist die <b>Leitungsspanne der Geschäftsführung</b>? (Stabsstellen nennen wir getrennt.)', a: k,
                why: 'прямо под директором ' + k + ' руководителя(ей) Bereiche.',
                hint: function (v) { return v === k + s && s ? 'Похоже, посчитаны и Stabsstellen — их называют отдельно.' : v === members.length ? 'Leitungsspanne — только прямые подчинённые, а не все люди внизу.' : 'Считай линии вниз прямо от Geschäftsführung.'; } };
        }
        if (type === 'spanne_x') {
            var d = pick(org.depts), m = d.teams ? d.teams.length : d.members.length;
            return { q: 'Wie groß ist die <b>Leitungsspanne der Leitung ' + d.name + '</b>?', a: m, why: 'прямых подчинённых у Leitung ' + d.name + ': ' + m + '.',
                hint: function (v) { return d.teams && v === d.teams.length * 2 ? 'Прямые подчинённые — только Teamleitungen, а не все МА под ними.' : 'Считай только тех, кто висит на линии прямо под этой Leitung.'; } };
        }
        if (type === 'tiefe') {
            var t = org.deep ? 4 : 3;
            return { q: 'Wie groß ist die <b>Instanzentiefe</b> (Anzahl der Ebenen von der Geschäftsführung bis ganz unten)?', a: t,
                why: org.deep ? 'GF → Bereichsleitung → Teamleitung → MA = 4 уровня.' : 'GF → Bereichsleitung → MA = 3 уровня.',
                hint: function (v) { return v === t - 1 ? 'Уровни считаются вместе с Geschäftsführung (верхний этаж).' : 'Посчитай «этажи» сверху донизу.'; } };
        }
        if (type === 'breite') {
            return { q: 'Wie groß ist die <b>Instanzenbreite</b> auf der Ebene der Bereichsleitungen?', a: k, why: 'на этом уровне ' + k + ' Leitungsstellen.',
                hint: function (v) { return s && v === k + s ? 'Stabsstellen — не Leitungsstellen.' : 'Посчитай руководителей на одном уровне.'; } };
        }
        if (type === 'stab') {
            return { q: 'Wie viele <b>Stabsstellen</b> hat die Firma?', a: s, why: 'сбоку на пунктирной линии: ' + org.stabs.join(', ') + '.',
                hint: function () { return 'Stabsstellen нарисованы сбоку, на пунктирной линии.'; } };
        }
        var from = pick(members), to = pick(members.filter(function (x) { return x !== from; }));
        var p = path(org, from, to);
        return { q: 'Dienstweg: MA ' + from + ' fragt etwas bei MA ' + to + ' nach. Wie viele <b>Stationen</b> hat der Weg (Start und Ziel mitgezählt)?', a: p.length,
            why: p.join(' → ') + '.',
            hint: function (v) { return v === p.length - 2 ? 'Считаются все станции, включая начало и конец.' : 'Иди вверх до общего начальника и потом вниз.'; } };
    }
    function orgaTask(api) {
        var org = makeOrg(), q = orgQuestion(org);
        api.clear();
        api.task.innerHTML = q.q;
        api.area.appendChild(el('div', null, K.orgChart(org)));
        var row = el('div', 'kt-row'), inp = el('input', 'kt-in'), btn = el('button', 'kt-check', 'Prüfen');
        inp.type = 'text'; inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('aria-label', 'Antwort als Zahl'); btn.type = 'button';
        row.appendChild(inp); row.appendChild(btn); api.area.appendChild(row);
        var answered = false;
        function check() {
            if (answered) { return; }
            var v = Number(inp.value.trim().replace(',', '.'));
            if (inp.value.trim() === '' || !isFinite(v)) { api.fb.className = 'kt-fb'; api.fb.textContent = 'Впиши число.'; return; }
            answered = true; inp.disabled = true; btn.disabled = true;
            var ok = v === q.a;
            inp.classList.add(ok ? 'ok' : 'bad');
            api.done(ok, ok ? '✓ ' + q.a + ': ' + q.why : '✗ ' + q.hint(v) + ' Правильно: <b>' + q.a + '</b> — ' + q.why, function () { orgaTask(api); });
        }
        btn.addEventListener('click', check);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    }

    /* ---------- Start ---------- */
    Array.prototype.forEach.call(document.querySelectorAll('.ka-tr'), function (box) {
        var mode = box.getAttribute('data-mode'), api = frame(box, mode);
        if (mode === 'symbol') { symbolTask(api); }
        else if (mode === 'konnektor') { konnTask(api); }
        else if (mode === 'regel') { regelTask(api); }
        else if (mode === 'bau') { SC = bauScenarios(); bauTask(api, 0, 0, null); }
        else if (mode === 'orga') { orgaTask(api); }
    });
}());
