/* Schemata für die Klassenarbeits-Karten auf iw-egb.html (LS 3 eEPK), gezeichnet von js/iw-epk.js.
   Inhalt nach den Materialien aus HF_01.zip (Lernwebsite LS 3 Fly Bike Werke; Beschaffungsprozess RheinData),
   Beschriftungen übernommen, Zeichnungen neu erstellt. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) { module.exports = factory(require('./iw-epk.js')); } else { root.IW_EPK = factory(root.IwEpk); }
}(typeof self !== 'undefined' ? self : this, function (K) {
    'use strict';
    var E = K.E, F = K.F, P = K.P, X = K.X, I = K.I;

    var VT = 'Vertrieb', EK = 'Einkauf', LG = 'Lager', BH = 'Buchhaltung', AZ = 'Azubi Einkauf', SB = 'Sachbearbeitung Einkauf';

    return {
        /* ---------- Grundlagen ---------- */
        symbole: [E('Ware ist eingetroffen'), F('Ware prüfen', LG, [I('Liefer|schein', 'doc', 'r'), I('WWS', 'sys', 'w')]), E('Ware ist geprüft')],
        kette: [E('Eingangs|rechnung ist eingegangen'), F('Rechnung prüfen'), E('Rechnung ist geprüft'), F('Rechnung buchen'), E('Rechnung ist gebucht')],
        und: [E('Angebote sind eingegangen'), X('UND', [[F('Angebote rechnerisch vergleichen')], [F('Angebote qualitativ bewerten')]], 'UND'), E('Angebote sind verglichen')],
        oder: [E('Reklamation ist eingegangen'), F('Maßnahmen festlegen'), X('ODER', [[E('Ersatzteil ist zu liefern'), F('Ersatzteil verschicken')], [E('Gutschrift ist zu erstellen'), F('Gutschrift erstellen')]], 'ODER'), E('Reklamation ist erledigt')],
        xor: [E('Ware ist eingetroffen'), F('Ware prüfen'), X('XOR', [[E('Ware ist in Ordnung'), F('Ware erfassen und einlagern'), E('Ware ist eingelagert')], [E('Ware ist mangelhaft'), F('Mängelrüge erstellen und versenden'), E('Mängelrüge ist versendet')]])],

        /* ---------- Regel-Beispiele (meine, absichtlich fehlerhaft ausser r4ok) ---------- */
        r1bad: [F('Rechnung prüfen'), E('Rechnung ist geprüft'), F('Rechnung bezahlen'), E('Rechnung ist bezahlt')],
        r2bad: [E('Rechnung ist eingegangen'), F('Rechnung prüfen'), F('Rechnung bezahlen'), E('Rechnung ist bezahlt')],
        r3bad: [E('Rechnung ist eingegangen'), F('Rechnung prüfen'), X('', [
            [E('Rechnung ist richtig'), F('Rechnung bezahlen'), E('Rechnung ist bezahlt')],
            [E('Rechnung ist falsch'), F('Rechnung zurück|schicken'), E('Rechnung ist zurück|geschickt')]])],
        r4bad: [E('Ware ist eingetroffen'), X('XOR', [[F('Ware einlagern'), E('Ware ist eingelagert')], [F('Mängelrüge schreiben'), E('Mängelrüge ist geschrieben')]])],
        r4ok: [E('Ware ist eingetroffen'), F('Ware prüfen'), X('XOR', [
            [E('Ware ist in Ordnung'), F('Ware einlagern'), E('Ware ist eingelagert')],
            [E('Ware ist mangelhaft'), F('Mängelrüge schreiben'), E('Mängelrüge ist geschrieben')]])],
        r5bad: [E('Ware ist eingetroffen'), F('Ware prüfen'), X('XOR', [
            [E('Ware ist in Ordnung'), F('Ware einlagern')], [E('Ware ist mangelhaft'), F('Mängelrüge schreiben')]], 'UND'), E('Wareneingang ist bearbeitet')],
        r6bad: [E('Rechnung ist eingegangen', { org: 'Buch|haltung' }), F('Rechnung prüfen'), E('Rechnung ist geprüft')],

        d1: [E('Bewerber ist eingestellt'), E('Arbeits|vertrag liegt vor'), F('Arbeits|vertrag prüfen'), E('Arbeits|vertrag ist geprüft')],
        d2: [E('Bestellung ist eingegangen'), F('Ware verpacken', 'Versand'), E('Ware ist verpackt'), F('Paket versenden', 'Versand')],
        d3: [E('Arbeits|vertrag ist unter|schrieben'), X('UND', [[F('Laptop bestellen', 'IT')], [F('Ausweis erstellen', 'Personal')]], 'UND'), E('Arbeitsplatz ist vorbereitet')],
        d4: [E('Urlaubs|antrag ist eingegangen'), X('XOR', [[F('Urlaub genehmigen'), E('Urlaub ist genehmigt')], [F('Urlaub ablehnen'), E('Urlaub ist abgelehnt')]])],
        d5: [E('Reklamation ist eingegangen'), F('Reklamation prüfen', 'Service'), X('ODER', [
            [E('Ersatzteil ist nötig'), F('Ersatzteil senden')], [E('Gutschrift ist nötig'), F('Gutschrift erstellen')]], 'XOR'), E('Reklamation ist erledigt')],
        d6: [E('Bewerbung ist angenommen'), F('Vertrag erstellen', 'Personal'), E('Vertrag ist erstellt', { io: [I('Vertrag', 'doc', 'w')] })],

        /* ---------- Beispiele aus der Lernwebsite LS 3 ---------- */
        anfrage: [E('Anfrage ist eingegangen'), F('Lieferbarkeit prüfen'), X('XOR', [
            [E('Räder sind nicht lieferbar'), F('Absage schreiben und versenden'), E('Absage ist versendet')],
            [E('Räder sind lieferbar'), F('Angebot erstellen und versenden'), E('Angebot ist versendet')]])],
        bestellung: [E('Bestellung ist eingegangen'), F('Bestellung im WWS erfassen', VT, [I('WWS', 'sys', 'w')]), E('Bestellung ist erfasst'),
            F('Auftrags|bestätigung schreiben und versenden', VT, [I('Auftrags|bestätigung', 'doc', 'w')]), E('Auftrags|bestätigung ist versendet')],
        auftrag: [E('Kundenauftrag ist eingegangen'), F('Kundenauftrag prüfen', VT, [I('Kunden|auftrag', 'doc', 'r'), I('WWS', 'sys', 'r')]), X('XOR', [
            [E('Kunde ist nicht kredit|würdig'), F('Ablehnung schreiben und versenden', VT, [I('Ablehnung', 'doc', 'w')]), E('Ablehnung ist versendet')],
            [E('Kunde ist kredit|würdig'), F('Auftrag im WWS erfassen', VT, [I('WWS', 'sys', 'w')]), E('Auftrag ist erfasst')]])],
        a6: [E('Melde|bestand ist erreicht'), F('Bestand zählen und mit dem WWS vergleichen', LG, [I('WWS', 'sys', 'r')]), X('XOR', [
            [E('Bestand liegt über dem Melde|bestand'), P('Bestand im WWS korrigieren')],
            [E('Bestand liegt auf oder unter dem Melde|bestand'), F('Bestellmenge berechnen', LG, [I('WWS', 'sys', 'r')]), E('Bestellmenge ist berechnet'),
                F('Bedarfs|meldung erstellen', LG, [I('Bedarfs|meldung', 'doc', 'w')]), E('Bedarfs|meldung liegt vor'),
                F('Bezugsquellen ermitteln', EK, [I('Lieferanten|datei', 'sys', 'r')]), E('Bezugsquellen sind ermittelt'),
                F('Anfragen erstellen', EK, [I('Anfrage', 'doc', 'w')]), E('Anfragen sind erstellt'),
                F('Anfragen versenden', EK), E('Anfragen sind versandt')]])],
        a7: [E('Angebote sind eingegangen'), F('Angebote stempeln und abzeichnen', AZ), E('Angebote sind abgezeichnet'),
            F('Angebote auf Vollständig|keit prüfen', AZ, [I('Angebote', 'doc', 'r'), I('Anfrage', 'doc', 'r')]), X('XOR', [
            [E('Angaben fehlen'), P('Fehlende Angaben beim Lieferanten erfragen')],
            [E('Alle Angebote sind vollständig'), F('Angebote rechnerisch vergleichen', AZ, [I('Tabellen|kalkulation', 'sys', 'w')]), E('Günstigster Lieferant ist ermittelt'),
                F('Bestellung schreiben', AZ, [I('Bestellung', 'doc', 'w')]), E('Bestellung ist geschrieben'),
                F('Bestellung prüfen und unter|schreiben', SB, [I('Bestellung', 'doc', 'rw')]), E('Bestellung ist unter|schrieben'),
                F('Bestellung versenden', AZ), E('Bestellung ist versandt')]])],

        /* ---------- Beschaffungsprozess RheinData: 7 Teilprozesse (das Material schreibt AND/OR statt UND/ODER) ---------- */
        b1: [E('Bedarf ist gemeldet'), F('Bedarf prüfen', EK, [I('Bedarfs|meldung', 'doc', 'r')]), E('Bedarf ist geprüft'),
            F('Bedarfs|anforderung erstellen', EK, [I('Bedarfs|anforderung', 'doc', 'w')]), E('Bedarfs|anforderung ist erstellt')],
        b2: [E('Bedarfs|anforderung ist erstellt'), F('Bezugsquellen ermitteln', EK, [I('Lieferanten|datei', 'sys', 'r')]), X('OR', [
            [E('Stamm|lieferanten sind geeignet'), F('Stamm|lieferanten anfragen', EK, [I('Anfrage', 'doc', 'w')])],
            [E('Neue Lieferanten sind nötig'), F('Neue Lieferanten anfragen', EK, [I('Anfrage', 'doc', 'w')])]], 'OR'), E('Anfragen sind versendet')],
        b3: [E('Angebote sind eingegangen'), X('AND', [
            [F('Bezugspreise berechnen', EK, [I('Angebote', 'doc', 'r')]), E('Bezugspreise sind berechnet')],
            [F('Lieferanten bewerten', EK, [I('Nutzwert|analyse', 'doc', 'w')]), E('Lieferanten sind bewertet')]], 'AND'),
            F('Lieferanten auswählen', EK, [I('Nutzwert|analyse', 'doc', 'r'), I('Angebote', 'doc', 'r')]), E('Lieferant ist ausgewählt')],
        b4: [E('Lieferant ist ausgewählt'), F('Bestellung versenden', EK, [I('Bestellung', 'doc', 'w')]), E('Auftrags|bestätigung ist eingegangen'),
            F('Auftrags|bestätigung prüfen', EK, [I('Bestellung', 'doc', 'r')]), X('XOR', [
            [E('Auftrags|bestätigung ist korrekt'), F('Liefertermin vormerken', EK, [I('Termin|kalender', 'sys', 'w')])],
            [E('Auftrags|bestätigung ist abweichend'), F('Abweichung klären', EK, [I('E-Mail', 'doc', 'w')])]], 'XOR'), E('Bestellung ist bestätigt')],
        b5: [E('Lieferung ist eingetroffen'), F('Lieferung prüfen', LG, [I('Liefer|schein', 'doc', 'r')]), X('XOR', [
            [E('Lieferung ist einwandfrei'), F('Ware einlagern', LG, [I('Lager|bestand', 'sys', 'w')])],
            [E('Lieferung ist mangelhaft'), F('Mängelrüge erstellen', EK, [I('Mängelrüge', 'doc', 'w')])]], 'XOR'), E('Wareneingang ist bearbeitet')],
        b6: [E('Eingangs|rechnung ist eingegangen'), X('AND', [
            [F('Rechnung sachlich prüfen', EK, [I('Bestellung', 'doc', 'r')]), E('Rechnung ist sachlich geprüft')],
            [F('Rechnung rechnerisch prüfen', BH, [I('Rechnung', 'doc', 'r')]), E('Rechnung ist rechnerisch geprüft')]], 'AND'),
            F('Rechnung freigeben', BH, [I('Finanz|buch|haltung', 'sys', 'w')]), E('Rechnung ist freigegeben')],
        b7: [E('Rechnung ist freigegeben'), F('Zahlungs|bedingungen prüfen', BH, [I('Rechnung', 'doc', 'r')]), X('XOR', [
            [E('Skontofrist ist offen'), F('Rechnung mit Skonto bezahlen', BH, [I('Über|weisung', 'doc', 'w')])],
            [E('Skontofrist ist abgelaufen'), F('Rechnung zum Zahlungsziel bezahlen', BH, [I('Über|weisung', 'doc', 'w')])]], 'XOR'),
            E('Rechnung ist bezahlt'), F('Zahlung buchen', BH, [I('Finanz|buch|haltung', 'sys', 'w')]), E('Beschaffungs|vorgang ist abge|schlossen')]
    };
}));
