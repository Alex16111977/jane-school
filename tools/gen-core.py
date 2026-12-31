# Уровни базовых слов, отметка «ядро» и частотность → js/de-core.js. Запуск: python tools/gen-core.py (нужен wordfreq).
# ⚠️ Списки A1/A2 составлены вручную, это НЕ официальные списки Goethe-Institut.
import json,re,subprocess
from wordfreq import zipf_frequency as z

A1='''ich du er sie es wir ihr Sie mein dein sein unser euer kein ein der die das dieser welcher alle viele etwas nichts man jemand niemand
und oder aber denn nicht ja nein doch auch nur noch schon sehr so zu gern lieber immer oft manchmal nie heute morgen gestern jetzt dann später früh spät bald zuerst zusammen allein vielleicht leider natürlich bitte danke hier da dort links rechts geradeaus oben unten
wer was wo wann wie warum woher wohin wie viel
in an auf aus bei mit nach von vor seit für um unter über zwischen neben hinter durch ohne gegen bis ab als
sein haben werden können müssen wollen sollen dürfen mögen möchten
heißen kommen wohnen leben lernen arbeiten sprechen sagen fragen antworten machen gehen fahren fliegen laufen sehen hören lesen schreiben verstehen wissen kennen finden suchen brauchen nehmen geben bringen holen kaufen verkaufen bezahlen kosten essen trinken kochen schlafen aufstehen anfangen beginnen aufhören öffnen schließen anrufen telefonieren treffen besuchen einladen helfen warten spielen tanzen singen schwimmen reisen ankommen abfahren einsteigen aussteigen umsteigen einkaufen fernsehen arbeiten studieren unterschreiben ausfüllen mieten bleiben stehen liegen sitzen legen stellen setzen lieben gefallen glauben denken zeigen erklären wiederholen buchstabieren duschen anziehen
Name Vorname Familienname Adresse Straße Hausnummer Postleitzahl Stadt Dorf Land Alter Geburtstag Geburtsort Telefon Handy Nummer Formular Ausweis Pass Unterschrift
Familie Eltern Mutter Vater Kind Baby Sohn Tochter Bruder Schwester Geschwister Oma Opa Großeltern Mann Frau Junge Mädchen Freund Freundin Leute Mensch Kollege Nachbar Herr Dame
Haus Wohnung Zimmer Küche Bad Balkon Garten Tür Fenster Tisch Stuhl Bett Schrank Sofa Lampe Kühlschrank Herd Miete Möbel Toilette Schlüssel
Essen Trinken Frühstück Mittagessen Abendessen Brot Brötchen Butter Käse Wurst Fleisch Fisch Ei Milch Wasser Saft Kaffee Tee Bier Wein Obst Gemüse Apfel Banane Orange Kartoffel Tomate Salat Suppe Reis Nudel Kuchen Zucker Salz Flasche Glas Tasse Teller Restaurant Speisekarte Rechnung
Geld Euro Preis Geschäft Supermarkt Bäckerei Markt Kasse Angebot Bank Konto Post Brief Briefmarke Paket
Bahnhof Flughafen Zug Bus Bahn U-Bahn Auto Fahrrad Taxi Flugzeug Haltestelle Gleis Fahrkarte Ticket Reise Urlaub Koffer Gepäck Hotel Plan Weg Platz Kreuzung Ampel
Schule Universität Kurs Klasse Lehrer Lehrerin Schüler Student Unterricht Aufgabe Prüfung Test Frage Antwort Wort Satz Text Buch Heft Stift Papier Computer Sprache Deutsch Beispiel Fehler Pause
Arbeit Beruf Job Firma Büro Chef Praktikum Ausbildung Termin
Arzt Ärztin Apotheke Krankenhaus Kopf Auge Ohr Nase Mund Zahn Hals Arm Hand Finger Bein Fuß Bauch Rücken Schmerzen Fieber Husten Medikament
Zeit Uhr Stunde Minute Sekunde Tag Woche Wochenende Monat Jahr Morgen Vormittag Mittag Nachmittag Abend Nacht Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag Januar Februar März April Mai Juni Juli August September Oktober November Dezember Frühling Sommer Herbst Winter Datum
Wetter Sonne Regen Schnee Wind Wolke Himmel Baum Blume Tier Hund Katze Vogel Pferd
Kleidung Hose Hemd Bluse Rock Kleid Jacke Mantel Schuh Pullover Mütze Tasche Brille
Sport Musik Film Kino Party Hobby Spiel Foto Internet E-Mail Zeitung Radio Fernseher
gut schlecht groß klein neu alt jung schön hässlich lang kurz hoch tief warm kalt heiß teuer billig schnell langsam leicht schwer richtig falsch wichtig interessant langweilig einfach schwierig viel wenig voll leer offen geschlossen krank gesund müde hungrig durstig froh traurig nett freundlich glücklich ledig verheiratet geschieden frei besetzt kaputt fertig
rot blau grün gelb schwarz weiß grau braun
eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf zwanzig hundert tausend'''.split()

A2='''gehören passen schmecken passieren vergessen verlieren gewinnen versprechen entscheiden erinnern erzählen beschreiben berichten empfehlen erlauben verbieten hoffen wünschen freuen ärgern interessieren vorstellen kennenlernen mitbringen mitkommen mitnehmen abholen umziehen einziehen ausziehen aufräumen putzen waschen reparieren benutzen funktionieren anmachen ausmachen bestellen reservieren buchen packen übernachten besichtigen wandern fotografieren sammeln malen basteln feiern schenken gratulieren danken entschuldigen streiten lachen weinen küssen heiraten sterben wachsen ändern wechseln vergleichen wählen versuchen schaffen üben merken bedeuten meinen diskutieren informieren anmelden abmelden kündigen bewerben verdienen sparen ausgeben leihen überweisen abheben schicken drucken speichern löschen herunterladen anklicken tragen ziehen drücken werfen fallen steigen parken tanken überholen abbiegen verpassen erreichen erkälten verletzen untersuchen rauchen abnehmen zunehmen träumen fühlen
Gesundheit Grippe Erkältung Rezept Versicherung Unfall Polizei Feuerwehr Notfall Praxis Sprechstunde Krankenkasse Tablette Salbe Verband
Wohnung Vermieter Mieter Nebenkosten Stock Treppe Aufzug Keller Dach Heizung Strom Müll Waschmaschine Spülmaschine Geschirr Besteck Gabel Löffel Messer Topf Pfanne Teppich Vorhang Spiegel Regal
Amt Behörde Antrag Bescheinigung Vertrag Gebühr Anmeldung Öffnungszeiten Information Auskunft Schalter Nachricht Anruf Mailbox Passwort Bildschirm Drucker
Bewerbung Lebenslauf Stelle Gehalt Lohn Steuer Kantine Mitarbeiter Besprechung Zeugnis Abschluss Erfahrung Kenntnisse Ferien Semester
Natur Berg Tal See Meer Fluss Wald Wiese Insel Strand Küste Landschaft Umwelt Luft Erde Stein Feld Gewitter Nebel Grad Temperatur
Meinung Idee Problem Lösung Grund Ziel Glück Pech Angst Freude Spaß Lust Laune Ruhe Lärm Streit Geschenk Fest Hochzeit Einladung Gast Verein Mannschaft Konzert Theater Museum Ausstellung Führung Eintritt
ruhig laut sauber schmutzig nass trocken hell dunkel breit schmal dick dünn weich hart süß sauer bitter scharf frisch lecker praktisch bequem gemütlich modern berühmt beliebt pünktlich fleißig faul höflich lustig ernst nervös zufrieden aufgeregt überrascht wütend neugierig vorsichtig sicher gefährlich möglich unmöglich nötig kostenlos günstig öffentlich privat ähnlich verschieden gleich bekannt fremd
weil dass wenn ob obwohl deshalb trotzdem außerdem sondern bevor nachdem während damit eigentlich ungefähr genau fast ganz ziemlich besonders wirklich endlich plötzlich sofort gerade eben mindestens höchstens überall nirgends irgendwo draußen drinnen weg los entlang gegenüber wegen trotz statt'''.split()

LV=['A1','A2','B1','B2','C1','C2']
def js(f,var):
    r=subprocess.run(['node','-e',f"global.window=global;require('./js/{f}');console.log(JSON.stringify(window.{var}))"],capture_output=True,text=True,check=True)
    return json.loads(r.stdout)
W=js('de-words-all.js','DW'); L=js('de-levels.js','LEVELS')
def bare(k):
    k=re.sub(r'\([^)]*\)','',k).split(', ')[0].strip()
    return re.sub(r'^(der/die|der|die|das|sich) ','',k).strip()
a1=set(A1); a2=set(A2)-a1
over={}; core={}; zipf={}
for w in W:
    k=w['de']; b=bare(k); single=' ' not in b
    zipf[k]=round(z(b,'de')*100)
    # «Internet: Chat, Blog, …» и «Aufgabe 1: Bild» — заголовки, а не слова
    if re.match(r'^(Aufgabe \d|[^:]+: [^ ]+, )',k): over[k]=''; continue
    want='A1' if b in a1 else 'A2' if b in a2 else None
    if want and (k==b or re.match(r'^(der|die|das) ',k) or k.split(', ')[0]=='sich '+b):
        core[k]=1
        if LV.index(L.get(k,'C2'))>LV.index(want): over[k]=want
# B1-ядро: самые частые одиночные слова уровня не выше B2, пока всё ядро не дойдёт до 2800
rest=sorted((w['de'] for w in W if w['de'] not in core and ' ' not in bare(w['de']) and L.get(w['de']) in ('A1','A2','B1','B2') and over.get(w['de'])!=''),key=lambda k:-zipf[k])
seen={bare(k).lower() for k in core}
for k in rest:
    if len(seen)>=2800: break
    b=bare(k).lower()
    if b in seen or len(b)<3: continue
    seen.add(b); core[k]=1
    if L[k]=='B2': over[k]='B1'
# фраза не проще своего самого сложного (и при этом нечастого) слова
lvl={}
for w in W:
    k=w['de']; l=over.get(k,L.get(k))
    if l and ' ' not in bare(k): lvl[bare(k)]=min(lvl.get(bare(k),5),LV.index(l))
for w in W:
    k=w['de']; l=over.get(k,L.get(k))
    if not l or ' ' not in bare(k): continue
    parts=[lvl[p] for p in re.findall(r'[\w-]+',bare(k)) if p in lvl and z(p,'de')<4.5]
    if parts and max(parts)>LV.index(l): over[k]=LV[max(parts)]
# проверенные поправки по спискам (tools/levels-fix.json) — главнее всего остального
FIX=json.load(open('tools/levels-fix.json'))
keys={w['de'] for w in W}
for k,v in FIX.items():
    if k not in keys and k not in L: print('нет такого слова:',k); continue
    over[k]=v
    if v in ('A1','A2','B1'): core[k]=1
# в ядре только A1–B1
core={k:1 for k in core if over.get(k,L.get(k)) in ('A1','A2','B1')}
dump=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open('js/de-core.js','w').write('/* собрано tools/gen-core.py: ядро A1–B1, частотность (zipf×100), поправки уровней */\n'
  f'window.CORE={dump(core)};\nwindow.ZIPF={dump({k:v for k,v in zipf.items() if v})};\n'
  f'(function(){{var o={dump(over)},L=window.LEVELS||{{}};for(var k in o){{if(o[k])L[k]=o[k];else delete L[k]}}}})();\n')
F={**L,**over}; from collections import Counter
print('ядро',len(core),Counter(F[k] for k in core if F.get(k)),'поправок',len(over))
for k in ['anrufen','brauchen','heute','das Formular','gehören','Internet: Chat, Blog, soziale Netzwerke']: print(k,'|',F.get(k),k in core)
