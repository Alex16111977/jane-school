/* грамматика на карточке немецкого слова (формы + порядок слов) и разбор примера по словам.
   GRAMMAR_DE(w) → {title, rows, order}; SATZ_HINTS(пример) → конструкции B2; GRAMMAR_VIEW(w) → готовый блок */
(function(){
  function set(s){var o={};s.split(' ').forEach(function(x){o[x]=1});return o}
  /* сильные и смешанные глаголы: инфинитив er Präteritum Partizip aux(s=sein) */
  var ST={};('backen bäckt backte gebacken,befehlen befiehlt befahl befohlen,beginnen beginnt begann begonnen,beißen beißt biss gebissen,bergen birgt barg geborgen,biegen biegt bog gebogen,bieten bietet bot geboten,binden bindet band gebunden,bitten bittet bat gebeten,blasen bläst blies geblasen,bleiben bleibt blieb geblieben s,braten brät briet gebraten,brechen bricht brach gebrochen,brennen brennt brannte gebrannt,bringen bringt brachte gebracht,denken denkt dachte gedacht,dringen dringt drang gedrungen s,dürfen darf durfte gedurft,empfehlen empfiehlt empfahl empfohlen,essen isst aß gegessen,fahren fährt fuhr gefahren s,fallen fällt fiel gefallen s,fangen fängt fing gefangen,finden findet fand gefunden,fliegen fliegt flog geflogen s,fliehen flieht floh geflohen s,fließen fließt floss geflossen s,fressen frisst fraß gefressen,frieren friert fror gefroren,geben gibt gab gegeben,gehen geht ging gegangen s,gelingen gelingt gelang gelungen s,gelten gilt galt gegolten,genießen genießt genoss genossen,geschehen geschieht geschah geschehen s,gewinnen gewinnt gewann gewonnen,gießen gießt goss gegossen,gleichen gleicht glich geglichen,gleiten gleitet glitt geglitten s,graben gräbt grub gegraben,greifen greift griff gegriffen,haben hat hatte gehabt,halten hält hielt gehalten,hängen hängt hing gehangen,heben hebt hob gehoben,heißen heißt hieß geheißen,helfen hilft half geholfen,kennen kennt kannte gekannt,klingen klingt klang geklungen,kommen kommt kam gekommen s,können kann konnte gekonnt,kriechen kriecht kroch gekrochen s,laden lädt lud geladen,lassen lässt ließ gelassen,laufen läuft lief gelaufen s,leiden leidet litt gelitten,leihen leiht lieh geliehen,lesen liest las gelesen,liegen liegt lag gelegen,lügen lügt log gelogen,messen misst maß gemessen,mögen mag mochte gemocht,müssen muss musste gemusst,nehmen nimmt nahm genommen,nennen nennt nannte genannt,pfeifen pfeift pfiff gepfiffen,raten rät riet geraten,reiben reibt rieb gerieben,reißen reißt riss gerissen,reiten reitet ritt geritten s,rennen rennt rannte gerannt s,riechen riecht roch gerochen,ringen ringt rang gerungen,rufen ruft rief gerufen,saufen säuft soff gesoffen,schaffen schafft schuf geschaffen,scheiden scheidet schied geschieden,scheinen scheint schien geschienen,schieben schiebt schob geschoben,schießen schießt schoss geschossen,schlafen schläft schlief geschlafen,schlagen schlägt schlug geschlagen,schleichen schleicht schlich geschlichen s,schließen schließt schloss geschlossen,schmeißen schmeißt schmiss geschmissen,schmelzen schmilzt schmolz geschmolzen s,schneiden schneidet schnitt geschnitten,schreiben schreibt schrieb geschrieben,schreien schreit schrie geschrien,schreiten schreitet schritt geschritten s,schweigen schweigt schwieg geschwiegen,schwimmen schwimmt schwamm geschwommen s,schwinden schwindet schwand geschwunden s,schwingen schwingt schwang geschwungen,schwören schwört schwor geschworen,sehen sieht sah gesehen,sein ist war gewesen s,senden sendet sandte gesandt,singen singt sang gesungen,sinken sinkt sank gesunken s,sitzen sitzt saß gesessen,sprechen spricht sprach gesprochen,springen springt sprang gesprungen s,stechen sticht stach gestochen,stehen steht stand gestanden,stehlen stiehlt stahl gestohlen,steigen steigt stieg gestiegen s,sterben stirbt starb gestorben s,stinken stinkt stank gestunken,stoßen stößt stieß gestoßen,streichen streicht strich gestrichen,streiten streitet stritt gestritten,tragen trägt trug getragen,treffen trifft traf getroffen,treiben treibt trieb getrieben,treten tritt trat getreten s,trinken trinkt trank getrunken,trügen trügt trog getrogen,tun tut tat getan,verderben verdirbt verdarb verdorben,vergessen vergisst vergaß vergessen,verlieren verliert verlor verloren,wachsen wächst wuchs gewachsen s,waschen wäscht wusch gewaschen,weichen weicht wich gewichen s,weisen weist wies gewiesen,wenden wendet wandte gewandt,werben wirbt warb geworben,werden wird wurde geworden s,werfen wirft warf geworfen,wiegen wiegt wog gewogen,winden windet wand gewunden,wissen weiß wusste gewusst,wollen will wollte gewollt,ziehen zieht zog gezogen,zwingen zwingt zwang gezwungen,sollen soll sollte gesollt').split(',').forEach(function(x){var f=x.split(' ');ST[f[0]]=f.slice(1)});
  var SEP=/^(voraus|voran|vorüber|vorweg|herum|herbei|hervor|hinzu|hinweg|empor|nieder|überein|davon|dazu|dabei|daran|zurecht|zuvor|bereit|fern|frei|hoch|tot|zurück|zusammen|auseinander|entgegen|herunter|hinunter|herauf|hinauf|heraus|hinaus|herein|hinein|vorbei|weiter|wieder|statt|teil|fest|fort|heim|nach|auf|aus|bei|ein|mit|vor|weg|los|her|hin|ab|an|zu|um)(.{3,})$/,
    INSEP=/^(be|emp|ent|er|ge|ver|zer|miss|über|unter|durch|hinter|wider)(.{3,})$/;
  var REFL={mich:1,dich:1,sich:1,uns:1,euch:1};

  function regular(v){var st=v.replace(/(en|n)$/,''),e=/([td]|[^aeiouäöülrh][mn])$/.test(st)?'e':'';
    return [st+(/[^e]$/.test(e)?'':e)+'t',st+e+'te',(/ieren$/.test(v)?'':'ge')+st+e+'t']}
  /* формы: {pre, er, prat, part, aux} */
  function forms(v){var sep='',base=v,m=v.match(SEP);
    if(m&&!ST[v]&&(ST[m[2]]||m[2].length>3)){sep=m[1];base=m[2]}
    var pre='',b=base,f=ST[base];
    if(!f){var i=base.match(INSEP);if(i&&ST[i[2]]){pre=i[1];b=i[2];f=ST[b]}}
    var r;if(f){r={er:pre+f[0],prat:pre+f[1],part:pre?pre+f[2].replace(/^ge/,''):f[2],aux:f[3]?'ist':'hat'}}
    else{var g=regular(base);if(INSEP.test(base))g[2]=g[2].replace(/^ge/,'');r={er:g[0],prat:g[1],part:g[2],aux:'hat'}}
    r.sep=sep;r.base=base;return r}

  function verb(w){var de=w.de.replace(/\s*\([^)]*\)/g,'').trim(),refl=/^sich /.test(de);de=de.replace(/^sich /,'');var pm=de.match(/([a-zäöüß]+)\|([a-zäöüß]+)$/);de=de.replace(/\|/g,'');
    var p=de.split(' '),v=p.pop(),obj=p.join(' ');
    if(!/^[a-zäöüß]+(en|ern|eln|tun|sein)$/.test(v))return null;
    var f=forms(v);if(pm&&SEP.test(v)){var bf=forms(pm[2]);bf.sep=pm[1];bf.base=pm[2];f=bf}var known=(window.DF||{})[w.de];
    var er=(f.er+(refl?' sich':'')+(obj?' '+obj:'')+(f.sep?' '+f.sep:'')),prat=(f.prat+(refl?' sich':'')+(obj?' '+obj:'')+(f.sep?' '+f.sep:'')),perf=f.aux+(refl?' sich':'')+(obj?' '+obj:'')+' '+f.sep+f.part;
    if(known&&known.indexOf('·')>0&&(!obj||known.indexOf(obj.split(' ').pop())>=0)){var k=known.split(/\s*·\s*/);if(k.length===3){er=k[0];prat=k[1];perf=k[2];var a=perf.match(/^(ist|hat)/);if(a)f.aux=a[1]}}
    var tl=er.split(' ').pop();if(!f.sep&&!obj&&tl!==er&&v.indexOf(tl)===0&&v.length>tl.length+2){f.sep=tl;f.base=v.slice(tl.length);f.er=er.replace(/^er /,'').split(' ')[0]}
    var e=er.replace(/^er /,''),first=e.split(' ')[0],tail=e.slice(first.length),part=perf.replace(/^(ist|hat)( sich)? /,''),s=refl?' sich':'';
    var rows=[['Infinitiv',w.de],['Präsens · er / sie / es','er '+e],['Präteritum · gestern (Erzählung)','er '+prat.replace(/^er /,'')],['Perfekt · gesprochen','er '+perf],['Futur · morgen','er wird'+s+(obj?' '+obj:'')+' '+v]];
    var Q=first.charAt(0).toUpperCase()+first.slice(1),mid=f.sep&&!obj?' … '+f.sep:tail+(obj?'':' …');
    var order=[['Aussage: Verb auf Platz 2'+(f.sep?', Vorsilbe am Ende':''),'Er '+first+(f.sep&&!obj?s+mid:mid)+'.'],['Ja/Nein-Frage: Verb auf Platz 1','' +Q+' er'+(f.sep&&!obj?s+mid:mid)+'?'],['Nebensatz: Verb am Ende','…, weil er'+s+' … '+(obj?obj+' ':'')+(f.sep||'')+(f.sep?f.er:first)+'.'],['Perfekt: Hilfsverb Platz 2, Partizip am Ende','Er '+f.aux+s+' … '+part+'.'],['Modalverb: Infinitiv am Ende','Er will'+s+' … '+(obj?obj+' ':'')+v+'.']];
    if(f.sep)order.push(['trennbar: „zu“ steht in der Mitte','…, um … '+f.sep+'zu'+f.base+'.']);
    return {title:'Verb'+(ST[f.base]||ST[f.base.replace(INSEP,'$2')]?' · unregelmäßig':'')+(f.sep?' · trennbar':'')+(refl?' · reflexiv':''),rows:rows,order:order}}

  var UM={a:'ä',o:'ö',u:'ü',A:'Ä',O:'Ö',U:'Ü'};
  function umlaut(s){var m=s.match(/^(.*)(au|Au|[aouAOU])([^aouAOU]*)$/);if(!m)return s;return m[1]+(m[2]==='au'?'äu':m[2]==='Au'?'Äu':UM[m[2]])+m[3]}
  function plural(n,suf){if(!suf)return null;suf=suf.split(/\s*[,\/;(]/)[0].trim();var m=suf.match(/^([-¨]+)(.*)$/);
    if(!m)return /^[A-ZÄÖÜ]\S+$/.test(suf)?suf:null;
    var um=m[1].indexOf('¨')>=0,e=m[2];
    if(/^(|e|n|en|s|er|nen|se|sse|ien|ta)$/.test(e))return (um?umlaut(n):n)+e;
    var h=umlaut('x'+e.charAt(0)).slice(1),low=n.toLowerCase(),key=e.charAt(0).toLowerCase().replace(/ä/,'a').replace(/ö/,'o').replace(/ü/,'u'),i=low.lastIndexOf(key);
    return i>0?n.slice(0,i)+(n.charAt(i)===n.charAt(i).toUpperCase()?e.charAt(0).toUpperCase()+e.slice(1):e):null}
  function noun(w){var m=w.de.match(/^(der|die|das) ([^,(]+)(?:, ([^(]+))?/);if(!m)return null;
    var art=m[1],n=m[2].trim(),pl=plural(n,m[3]);if(n.indexOf(' ')>=0&&!/^[a-zäöü]/.test(n))return null;
    if(art==='die'&&/(eltern|leute|ferien|geschwister|kosten|unkosten|lebensmittel|möbel|daten|finanzen|jeans)$/i.test(n)&&!m[3])
      return {title:'Substantiv · nur Plural',rows:[['Nominativ · Akkusativ','die '+n],['Dativ: + n','den '+n+(/(n|s)$/.test(n)?'':'n')],['Genitiv','der '+n]],order:[['Subjekt: Verb im Plural','Die '+n+' sind wichtig.'],['nach „mit“: Dativ','mit den '+n+(/(n|s)$/.test(n)?'':'n')]]};
    var nm=art==='der'&&/(e|ant|ent|ist|at|oge|graf|soph)$/.test(n)&&!/(Käse|See)$/.test(n),weak=nm?n+(/e$/.test(n)?'n':'en'):n,
      akk=art==='der'?'den':art,dat=art==='die'?'der':'dem',gen=art==='die'?'der':'des',
      gn=art==='die'?n:(nm?weak:n+(/(s|ß|x|z|sch)$/.test(n)?'es':'s'));
    var rows=[['Singular · Nominativ (wer? was?)',art+' '+n],['Akkusativ (wen? was?)',akk+' '+weak],['Dativ (wem?)',dat+' '+weak],['Genitiv (wessen?)',gen+' '+gn]];
    if(pl){rows.push(['Plural','die '+pl]);rows.push(['Plural · Dativ: + n','den '+pl+(/(n|s)$/.test(pl)?'':'n')])}
    var ein=art==='die'?'eine neue':art==='das'?'ein neues':'ein neuer',einA=art==='der'?'einen neuen':ein;
    return {title:'Substantiv · '+(art==='der'?'maskulin':art==='die'?'feminin':'neutral')+(nm?' · n-Deklination':''),rows:rows,
      order:[['am Anfang: Subjekt',art.charAt(0).toUpperCase()+art.slice(1)+' '+n+' ist wichtig.'],['nach dem Verb: Objekt (Akkusativ)','Ich sehe '+akk+' '+weak+'.'],['nach „mit“: immer Dativ','mit '+dat+' '+weak],['Adjektiv davor (mit ein)',ein+' '+n],['Adjektiv im Akkusativ','Ich habe '+einA+' '+weak+'.']]}}

  var UMADJ=set('alt arg arm dumm gesund grob groß hart jung kalt klug krank kurz lang nah oft rot scharf schwach schwarz stark warm'),
    IRRA={gut:['besser','am besten'],viel:['mehr','am meisten'],gern:['lieber','am liebsten'],hoch:['höher','am höchsten'],nah:['näher','am nächsten'],groß:['größer','am größten'],teuer:['teurer','am teuersten'],dunkel:['dunkler','am dunkelsten']};
  var NOGRAD=/^(einzig|tot|schwanger|ledig|maximal|minimal|optimal|absolut|total|strukturell|mündlich|schriftlich|täglich|wöchentlich|monatlich|jährlich|ehemalig|heutig|gestrig|hiesig|nord|süd|west|ost|südöstlich|nordöstlich|südwestlich|nordwestlich|nichterbracht|rechtlich|staatlich|steuerlich)$/;
  function adj(x){var c,s;if(IRRA[x]){c=IRRA[x][0];s=IRRA[x][1]}else{var b=UMADJ[x]?umlaut(x):x;c=(/el$/.test(b)?b.slice(0,-2)+'l':b)+'er';s='am '+b+(/([dtsßzx])$/.test(b)&&!/isch$/.test(b)&&!/end$/.test(b)?'esten':'sten')}
    var st=x==='hoch'?'hoh':/(el|euer)$/.test(x)?x.replace(/el$/,'l').replace(/euer$/,'eur'):/e$/.test(x)?x.slice(0,-1):x;
    return {title:'Adjektiv',rows:NOGRAD.test(x)?[['Grundform · wie?',x],['Steigerung','wird normalerweise nicht gesteigert']]:[['Grundform · wie?',x],['Komparativ · Vergleich',c+' als …'],['Superlativ · am meisten',s]],
      order:[['nach „sein“: ohne Endung','Es ist '+x+'.'],['vor dem Substantiv: der / die / das','der '+st+'e Weg, die '+st+'e Idee'],['nach ein: -er / -e / -es','ein '+st+'er Weg, eine '+st+'e Idee, ein '+st+'es Ding'],['Dativ: Endung -en','mit einem '+st+'en Weg'],['Verneinung','Es ist nicht '+x+'.']]}}

  var PREPS={Akkusativ:'durch für gegen ohne um bis entlang',Dativ:'aus bei mit nach seit von zu gegenüber außer',Wechsel:'an auf hinter in neben über unter vor zwischen',Genitiv:'während wegen trotz statt anstatt innerhalb außerhalb aufgrund'},
    SUBJ=set('weil dass ob wenn als obwohl damit bevor nachdem während seit seitdem sobald solange falls da indem bis sodass'),
    NULLK=set('und oder aber denn sondern'),ADVK=set('deshalb deswegen trotzdem dann außerdem jedoch also darum daher sonst danach allerdings folglich'),
    PRON=set('ich du er sie es wir ihr man jemand niemand etwas nichts alles');
  function prepCase(x){for(var k in PREPS)if((' '+PREPS[k]+' ').indexOf(' '+x+' ')>=0)return k}

  function other(w){var x=w.de.replace(/\|/g,'').replace(/^\((der|die|das)\) /,'').replace(/\s*\([^)]*\)/g,'').replace(/,.*-$/,'').trim(),low=x.toLowerCase(),uk=String(w.ru||'').split(/[,;\/(]/)[0].trim();
    if(/[.!?]/.test(x)||x.split(' ').length>3)return {title:'Feste Wendung',rows:[['als Ganzes lernen',x]],order:[['die Wortfolge bleibt fest',x]]};
    if(x.indexOf(' ')>=0)return {title:'Ausdruck',rows:[['als Ganzes lernen',x]],order:[['zusammen lassen',x]]};
    var c=prepCase(low);
    if(c)return {title:'Präposition · '+(c==='Wechsel'?'Akkusativ oder Dativ':c),rows:[[c==='Wechsel'?'wohin? → Akkusativ, wo? → Dativ':'danach immer '+c,low]],order:[['vor dem Substantiv',low+(c==='Dativ'?' dem Haus':c==='Akkusativ'?' den Park':c==='Genitiv'?' des Tages':' dem / das Haus')]]};
    if(NULLK[low])return {title:'Konjunktion · Position 0',rows:[['verbindet zwei Hauptsätze',low]],order:[['Wortfolge bleibt normal','…, '+low+' er kommt.']]};
    if(SUBJ[low])return {title:'Konjunktion · Nebensatz',rows:[['Komma davor, Verb am Ende',low]],order:[['Verb am Ende','…, '+low+' er morgen kommt.']]};
    if(ADVK[low])return {title:'Verbindungsadverb',rows:[['steht auf Platz 1',low]],order:[['danach sofort das Verb',x.charAt(0).toUpperCase()+x.slice(1)+' kommt er.']]};
    if(PRON[low])return {title:'Pronomen',rows:[['statt eines Namens',low]],order:[['als Subjekt neben dem Verb',x.charAt(0).toUpperCase()+x.slice(1)+' … .']]};
    if(/(ий|ій|їй|лиций)$/.test(uk)&&/^[a-zäöüß]+$/.test(x))return adj(x);
    if(/^[a-zäöüß]+$/.test(x))return {title:'Adverb / Partikel',rows:[['ändert die Form nicht',x]],order:[['oft nach dem Verb','Subjekt + Verb + '+x],['auch am Anfang: dann kommt sofort das Verb',x.charAt(0).toUpperCase()+x.slice(1)+' + Verb + Subjekt']]};
    if(/^[A-ZÄÖÜ]/.test(x))return {title:'Eigenname',rows:[['großgeschrieben, meist ohne Artikel',x]],order:[['nach einem Ort: in / nach','in '+x+', nach '+x]]};
    return {title:'Wort ohne Formen',rows:[['bleibt gleich',x]],order:[['Verb steht auf Platz 2','Subjekt → Verb → … → Verb-Rest']]}}

  window.GRAMMAR_DE=function(w){var isV=/^(sich )?(\([^)]*\) )?([a-zäöüßA-ZÄÖÜ+]+ )*[a-zäöüß]+(en|ern|eln|tun|sein)( \([^)]*\))?$/.test(w.de.replace(/\|/g,''))&&(/(ти|тися|тись)($|[^а-яіїє])/.test(String(w.ru||''))||(/·/.test((window.DF||{})[w.de]||'')&&!/(о|ий|ій|е)$/.test(String(w.ru||'').split(/[,;\/(]/)[0].trim())));
    return noun(w)||(isV&&verb(w))||other(w)};

  /* подсказка к примеру: только конструкции B2; нет таких — ничего не показываем */
  var HINTS=[
    [/(?<!\b[Dd](ie|er) )(^|\s)(wäre|Wäre|wären|Wären|hätte|Hätte|hätten|Hätten|würde|Würden|würden|könnte|Könnte|könnten|Könnten|müsste|müssten|dürfte|dürften)(\s|[.,!?]|$)/,'Konjunktiv II','Wunsch, Höflichkeit oder nur gedacht'],
    [/(^|\s)(wird|werden|wurde|wurden)\s.*\sge\w+(t|en)([.,!?]|\s+(werden|worden)|$)|\sworden(\s|[.,!?]|$)/i,'Passiv','werden + Partizip II: wichtig ist, was passiert'],
    [/(^|\s)(obwohl|damit,|sodass|indem|falls|sofern|bevor|nachdem|seitdem|solange)\s/i,'Nebensatz','Verb am Ende'],
    [/(^|\s)je\s.*\s(desto|umso)\s/i,'je … desto','je-Teil: Verb am Ende; desto-Teil: Verb direkt danach'],
    [/(^|\s)(trotz|wegen|während|statt|anstatt|aufgrund|innerhalb|außerhalb)\s+(des|eines|dieses|meines|seines|ihres)\s/i,'Genitiv','nach dieser Präposition'],
    [/(^|\s)(um|ohne|anstatt|statt)\s[^,.]*(\szu\s\w+n|\w+zu\w+n)([.,!?]|$)/i,'um / ohne / statt … zu','Infinitivsatz ohne eigenes Subjekt'],
    [/,\s*(\w+\s)?(deren|dessen|denen)\s/i,'Relativsatz','dessen / deren = wessen; denen = Dativ Plural'],
    [/(^|\s)lässt sich(\s|$)|(^|\s)lassen sich\s/i,'sich lassen','= kann gemacht werden'],
    [/(^|\s)(ist|sind|war|waren)\s[^,]*\szu\s\w+en([.,!?]|$)/i,'sein + zu + Infinitiv','= muss / kann gemacht werden']];
  window.SATZ_HINTS=function(s){return HINTS.filter(function(r){return r[0].test(s)}).map(function(r){return [r[1],r[2]]})};

  /* ── вид ── */
  function el(tag,css,text){var e=document.createElement(tag);e.style.cssText=css;if(text)e.textContent=text;return e}
  function satzView(sentence){var h=window.SATZ_HINTS(sentence),box=el('div','margin:.3rem 0;text-align:left');
    h.forEach(function(x){var d=el('div','border-left:3px solid #86efac;padding:.1rem .6rem;font-size:.85rem');d.appendChild(el('b','color:#86efac',x[0]));d.appendChild(el('span','',' — '+x[1]));box.appendChild(d)});
    return box}
  /* коротко: только то, что не очевидно само */
  function short(g,w){var r={},t=g.title;g.rows.forEach(function(x){r[x[0].split(' ')[0]]=x[1]});
    function v(i){return g.rows[i]&&g.rows[i][1]}
    if(/^Verb ·|^Verb$/.test(t)){var main=v(1)+' · '+v(2).replace(/^er /,'')+' · '+v(3).replace(/^er /,'');
      return [main,/trennbar/.test(t)?g.order[2][1]:'']}
    if(/nur Plural/.test(t))return ['die '+v(0).replace(/^die /,''),'nur Plural'];
    if(/^Substantiv/.test(t)){var pl=g.rows.filter(function(x){return x[0]==='Plural'})[0];
      return [v(0)+(pl?' · '+pl[1]:''),/n-Deklination/.test(t)?'n-Deklination: '+v(1)+', '+v(2):'']}
    if(t==='Adjektiv')return g.rows.length>2?[v(0)+' · '+v(1).replace(/ als …$/,'')+' · '+v(2),'']:null;
    if(/^Präposition/.test(t))return [g.rows[0][1]+' + '+t.split(' · ')[1],''];
    if(/Nebensatz/.test(t))return [g.rows[0][1],'Verb am Ende'];
    if(/Position 0/.test(t))return [g.rows[0][1],'Wortfolge bleibt normal'];
    if(t==='Verbindungsadverb')return [g.rows[0][1],'danach sofort das Verb'];
    return null}
  function view(w){var g=window.GRAMMAR_DE(w),root=el('div','margin:.3rem 0;text-align:left'),s=short(g,w);
    if(/^(Feste Wendung|Ausdruck)$/.test(g.title)){if(!/,.*\b(ist|hat) /.test(w.de))root.appendChild(satzView(w.de));if(w.ex&&w.ex!=='—'&&w.ex!==w.de)root.appendChild(satzView(w.ex));if(root.textContent.trim())return root}
    if(s){var line=el('div','border-left:3px solid #93c5fd;padding:.1rem .6rem');line.appendChild(el('div','font-weight:600;color:#eef2ff',s[0]));if(s[1])line.appendChild(el('div','font-size:.8rem;opacity:.7',s[1]));root.appendChild(line)}
    if(w.ex&&w.ex!=='—')root.appendChild(satzView(w.ex));
    if(!root.textContent.trim())(g.rows||[]).concat(g.order||[]).forEach(function(a){var d=document.createElement('div');d.style.cssText='border-left:3px solid #93c5fd;padding:.1rem .6rem;margin:.25rem 0';
      var k=document.createElement('div');k.style.cssText='font-size:.8rem;opacity:.7';k.textContent=a[0];var v=document.createElement('div');v.style.cssText='font-weight:600;color:#eef2ff';v.textContent=a[1];d.appendChild(k);d.appendChild(v);root.appendChild(d)});
    return root}
  window.GRAMMAR_VIEW=view;

  /* кнопка «📐 Grammatik» у слова в словаре */
  var MAP;
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gr-b');if(!b)return;e.preventDefault();e.stopPropagation();
    var box=b.nextElementSibling;if(!box.childNodes.length){if(!MAP){MAP={};(window.DW||[]).forEach(function(w){MAP[w.de]=w})}
      var w=MAP[b.getAttribute('data-w')];if(!w)return;box.appendChild(view(w));box.hidden=false}else box.hidden=!box.hidden},true);
})();
