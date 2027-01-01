/* грамматика на карточке немецкого слова (формы + порядок слов) и разбор примера по словам.
   GRAMMAR_DE(w) → {title, rows, order}; SATZ_DE(предложение) → [{w, art, warum}]; GRAMMAR_VIEW(w) → готовый блок */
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

  /* ── разбор предложения ── */
  var IDX;
  function idx(){if(IDX)return IDX;IDX={v:{},n:{},a:{},uk:{}};
    function addV(f,inf,art){if(f&&!IDX.v[f])IDX.v[f]=[inf,art]}
    (window.DW||[]).forEach(function(w){var m=w.de.match(/^(der|die|das) ([^, (]+)/);
      if(m){var n=m[2],pl=plural(n,(w.de.match(/, ([^(]+)/)||[])[1]);IDX.n[n]=IDX.n[n]||[m[1],0,w.ru];if(pl){IDX.n[pl]=IDX.n[pl]||[m[1],1,w.ru];IDX.n[pl+(/(n|s)$/.test(pl)?'':'n')]=IDX.n[pl+(/(n|s)$/.test(pl)?'':'n')]||[m[1],1,w.ru]}return}
      var x=w.de.replace(/^sich /,'').toLowerCase();if(x.indexOf(' ')>=0||!/^[a-zäöüß]+$/.test(x))return;
      IDX.uk[x]=IDX.uk[x]||w.ru;
      var g=window.GRAMMAR_DE(w);
      if(/^Verb/.test(g.title)){var f=forms(x),st=f.base.replace(/(en|n)$/,''),prst=f.prat,pres=f.er;
        IDX.v[x]=[x,'inf'];
        if(!f.sep){addV(pres,x,'pres3');
        [st+'e',st+'st',st+'t',st+'est',st+'et',pres.replace(/t$/,'st')].forEach(function(y){addV(y,x,'pres')});
        [prst,prst+'n',prst+'en',prst+'st',prst+'t'].forEach(function(y){addV(y,x,'prat')})}
        addV(f.sep+f.part,x,'part');addV(f.sep+'zu'+f.base,x,'zuinf');if(f.sep){addV(f.sep+pres,x,'neben');addV(f.sep+f.prat,x,'neben')}}
      else if(g.title==='Adjektiv')IDX.a[x]=1});
    [['sein','bin bist ist sind seid','war warst waren wart','gewesen'],['haben','habe hast hat habt','hatte hattest hatten hattet','gehabt'],['werden','werde wirst wird werdet','wurde wurdest wurden wurdet','geworden'],['können','kann kannst könnt','konnte konntest konnten','gekonnt'],['müssen','muss musst müsst','musste mussten','gemusst'],['wollen','will willst wollt','wollte wollten','gewollt'],['sollen','soll sollst sollt','sollte sollten','gesollt'],['dürfen','darf darfst dürft','durfte durften','gedurft'],['mögen','mag magst mögt möchte möchtest möchten','mochte mochten','gemocht'],['wissen','weiß weißt wisst','wusste wussten','gewusst']].forEach(function(r){
      r[1].split(' ').forEach(function(y){IDX.v[y]=[r[0],'pres']});r[2].split(' ').forEach(function(y){IDX.v[y]=[r[0],'prat']});IDX.v[r[0]]=[r[0],'inf'];IDX.v[r[3]]=[r[0],'part']});
    ['wäre wären wärst sein','hätte hätten hättest haben','würde würden würdest werden','könnte könnten könntest können','müsste müssten müssen'].forEach(function(s){var p=s.split(' '),inf=p.pop();p.forEach(function(y){IDX.v[y]=[inf,'konj']})});
    return IDX}
  var ADJE=/^(.+?)(e|en|er|es|em)$/;
  var DETS={der:1,die:1,das:1,den:1,dem:1,des:1},EIN=/^(ein|kein|mein|dein|sein|ihr|unser|euer|eur)(e|en|er|es|em)?$/,DIES=/^(?!alles$)(dies|jed|welch|jen|all|manch|solch)(e|en|er|es|em)$/;
  function caseOf(x,noun){var g=noun?noun[0]:'',pl=noun&&noun[1];
    if(x==='dem')return 'Dativ';if(x==='des')return 'Genitiv';
    if(x==='den')return pl?'Dativ Plural':'Akkusativ';
    if(x==='der')return pl?'Genitiv Plural':(g==='die'?'Dativ oder Genitiv':'Nominativ');
    if(x==='die')return pl?'Plural · Nominativ oder Akkusativ':'Nominativ oder Akkusativ';
    if(x==='das')return 'Nominativ oder Akkusativ';
    if(/em$/.test(x))return 'Dativ';if(/en$/.test(x))return pl?'Dativ Plural':'Akkusativ';if(/es$/.test(x))return g==='das'?'Nominativ oder Akkusativ':'Genitiv';
    if(/er$/.test(x)&&g==='die')return 'Dativ oder Genitiv';return 'Nominativ oder Akkusativ'}
  var CASEQ={Nominativ:'wer? was? (Subjekt)',Akkusativ:'wen? was?',Dativ:'wem?',Genitiv:'wessen?'};

  window.SATZ_DE=function(sentence){var I=idx(),toks=[];
    String(sentence).split(/\s+/).forEach(function(r){var w=r.replace(/^[^A-Za-zÄÖÜäöüß0-9]+|[^A-Za-zÄÖÜäöüß0-9]+$/g,'');if(w)toks.push({w:w,end:/[.!?…]["“”»«]?$/.test(r),comma:/[,;:–]$/.test(r)});else if(toks.length)toks[toks.length-1].comma=true});
    var out=[],q=/\?/.test(sentence),clause=0,sub=false,finite=false,prev=null,elements=0;
    toks.forEach(function(t,i){var w=t.w,x=w.toLowerCase(),cap=w.charAt(0)!==x.charAt(0),next=toks[i+1],last=!next||t.end||t.comma,art,why,k,first=clause===0;
      function r(a,b,c){art=a;why=b;k=c}
      var nounAhead=null;for(var j=i+1;j<toks.length&&j<i+4;j++){var n=I.n[toks[j].w];if(n){nounAhead=n;break}if(toks[j-1].comma)break}
      var v=I.v[x],isNoun=cap&&I.n[w]&&!(first&&(v||DETS[x]||PRON[x]||EIN.test(x)||prepCase(x)));
      if(cap&&i>0&&!first&&!isNoun&&!PRON[x])isNoun=!!I.n[w];
      var adjm=x.match(ADJE),isAdj=I.a[x]||(adjm&&(I.a[adjm[1]]||I.a[adjm[1]+'e']||/^(best|besser|größt|höchst|nächst|meist)$/.test(adjm[1])));
      if(DETS[x]&&prev&&prev.comma&&nounAhead===null)r('Relativpronomen','Bezieht sich auf das Wort davor; der Nebensatz beginnt, das Verb kommt ans Ende.','kon'),sub=true;
      else if((DETS[x]&&(nounAhead||next&&/^[A-ZÄÖÜ]/.test(next.w)))||((EIN.test(x)||DIES.test(x))&&(nounAhead||next&&/^[A-ZÄÖÜ]/.test(next.w))&&!(v&&!nounAhead))){var c=caseOf(x,nounAhead),kind=DETS[x]?'bestimmter Artikel':/^ein/.test(x)?'unbestimmter Artikel':/^kein/.test(x)?'Verneinungsartikel':/^(mein|dein|sein|ihr|unser|euer|eur)/.test(x)?'Possessivartikel':'Artikelwort';
        r(kind,(nounAhead?'Gehört zu einem Wort mit „'+nounAhead[0]+'“'+(nounAhead[1]?' (Plural)':'')+'. ':'')+'Fall: '+c+(CASEQ[c]?' — '+CASEQ[c]:'')+(prev&&prepCase(prev.x)?'. Die Präposition „'+prev.x+'“ bestimmt den Fall.':'.'),'det')}
      else if(DETS[x])r('Pronomen','Steht für ein Substantiv („der / die / das da“).','subj');
      else if(x==='bitte'&&i>0)r('Höflichkeitswort','„bitte“ macht die Bitte höflich; steht meist in der Mitte oder am Ende.','adv');
      else if(x==='nicht'||x==='nie'||x==='niemals')r('Verneinung',last?'Am Ende: verneint den ganzen Satz.':'Steht vor dem Wort, das verneint wird.','neg');
      else if(x==='zu'&&next&&next.w===next.w.toLowerCase()&&I.v[next.w])r('„zu“ + Infinitiv','„zu“ steht direkt vor dem Infinitiv am Ende.','kon');
      else if(SUBJ[x]&&(i===0||prev.comma||t.end===false&&prev&&prev.k==='kon')&&!(x==='bis'||x==='seit'||x==='während')){r('Subjunktion','Beginnt einen Nebensatz: das Verb steht ganz am Ende.','kon');sub=true}
      else if(NULLK[x])r('Konjunktion · Position 0','Verbindet; die Wortfolge danach bleibt normal.','kon');
      else if(ADVK[x])r('Verbindungsadverb','Auf Platz 1 → danach sofort das Verb.','adv');
      else if(prepCase(x)&&!(last&&prev&&finite)){var pc=prepCase(x);r('Präposition',pc==='Wechsel'?'Wechselpräposition: wo? → Dativ, wohin? → Akkusativ.':'Nach „'+x+'“ steht '+pc+'.','prep')}
      else if(/^(am|im|ins|ans|zum|zur|vom|beim)$/.test(x))r('Präposition + Artikel',{am:'an dem → Dativ',im:'in dem → Dativ',ins:'in das → Akkusativ',ans:'an das → Akkusativ',zum:'zu dem → Dativ',zur:'zu der → Dativ',vom:'von dem → Dativ',beim:'bei dem → Dativ'}[x]+'.','prep');
      else if(/^(mich|dich|ihn|uns|euch|sich)$/.test(x))r(x==='sich'?'Reflexivpronomen':'Pronomen · Akkusativ / Dativ',x==='sich'?'Gehört zum reflexiven Verb.':'Objekt: wen? wem?','obj');
      else if(/^(mir|dir|ihm|ihnen)$/.test(x))r('Pronomen · Dativ','wem? — Dativobjekt, steht meist vor dem Akkusativobjekt.','obj');
      else if(PRON[x]||(x==='sie'&&cap))r('Pronomen',x==='es'||x==='sie'||x==='etwas'?(finite?'Nach dem Verb: Subjekt (nach Platz 1) oder Objekt.':'Vor dem Verb: Subjekt.'):(x==='etwas'||x==='nichts'||x==='alles'?'Unbestimmtes Pronomen.':'Subjekt: wer?'),'subj');
      else if(/^(wer|was|wo|wann|warum|wie|wohin|woher|welche|wem|wen)$/.test(x))r(i===0&&q?'Fragewort':'Fragewort / Nebensatz',i===0&&q?'Die W-Frage beginnt damit; danach kommt sofort das Verb.':'Leitet einen Nebensatz ein: Verb am Ende.','qu'),sub=sub||!(i===0);
      else if(isNoun){r('Substantiv · '+I.n[w][0]+(I.n[w][1]?' · Plural':''),'Großgeschrieben. '+(prev&&prepCase(prev.x)?'Nach der Präposition „'+prev.x+'“.':(finite?'Nach dem Verb: Objekt oder Ergänzung.':'Vor dem Verb: meist Subjekt.')),'noun')}
      else if(v&&!(cap&&i>0&&!first)&&!(isAdj&&next&&/^[A-ZÄÖÜ]/.test(next.w))){var inf=v[0],typ=v[1],fin=!finite&&typ!=='part'&&typ!=='zuinf'&&!(typ==='inf'&&last&&i>0&&!sub);
        var tn={pres:'Präsens',pres3:'Präsens',prat:'Präteritum',konj:'Konjunktiv II',inf:fin?'Präsens (wir / sie)':'Infinitiv',part:'Partizip II',zuinf:'Infinitiv mit „zu“',neben:'Nebensatzform'}[typ];
        var pos=typ==='part'?'Partizip steht am Ende (Perfekt oder Passiv).':typ==='zuinf'?'Steht am Ende.':(typ==='inf'&&!fin)?'Infinitiv am Ende (nach Modalverb, „werden“ oder „zu“).':sub?'Nebensatz: das Verb steht am Ende.':(i===0?(q?'Frage: Verb auf Platz 1.':'Verb auf Platz 1: Aufforderung oder Frage.'):'Hauptsatz: das konjugierte Verb steht auf Platz 2.');
        r('Verb · '+tn,(inf!==x?'Von „'+inf+'“. ':'')+pos,'verb');if(typ!=='part'&&typ!=='zuinf')finite=true}
      else if(last&&finite&&/^(ab|an|auf|aus|bei|ein|mit|nach|vor|zu|zurück|weg|los|her|hin|um|fest|statt|teil|fort|weiter|zusammen)$/.test(x))r('trennbare Vorsilbe','Gehört zum Verb; im Hauptsatz steht sie am Ende.','verb');
      else if(isAdj&&next&&/^[A-ZÄÖÜ]/.test(next.w))r('Adjektiv','Vor dem Substantiv: bekommt eine Endung'+(adjm?' („-'+adjm[2]+'“)':'')+'.','adj');
      else if(isAdj&&!(cap&&i>0&&!first))r('Adjektiv / Adverb','Ohne Endung: nach „sein / werden“ oder beim Verb (wie?).','adj');
      else if(/^[0-9]/.test(x)||/^(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|zwanzig|hundert|tausend|viel|viele|vielen|wenig|wenige|einige|mehrere|beide)$/.test(x))r('Zahl / Mengenwort','Wie viel?','det');
      else if(cap&&i>0&&!first)r('Substantiv / Name','Großgeschrieben.','noun');
      else if(cap&&next&&I.v[next.w.toLowerCase()])r('Substantiv / Name','Steht vor dem Verb: Subjekt.','noun');
      else r('Adverb / Partikel','Sagt, wann / wo / wie; die Form ändert sich nicht.','adv');
      if(i===0&&!t.comma)why+=' Satzanfang: großgeschrieben.';
      var o={w:w,x:x,k:k,art:art,warum:why,comma:t.comma,uk:String(I.uk[x]||(v&&I.uk[v[0]])||(cap&&I.n[w]&&I.n[w][2])||'')};
      out.push(o);prev=o;clause++;if(t.end||t.comma){clause=0;finite=false;sub=false;if(t.end)prev=null}});
    return out};

  /* ── вид ── */
  var FARBE={subj:'#93c5fd',obj:'#93c5fd',noun:'#fcd34d',verb:'#86efac',adj:'#f9a8d4',adv:'#fdba74',prep:'#c4b5fd',det:'#cbd5e1',kon:'#c4b5fd',neg:'#fca5a5',qu:'#fca5a5'};
  function el(tag,css,text){var e=document.createElement(tag);e.style.cssText=css;if(text)e.textContent=text;return e}
  function satzView(sentence){var box=el('div','margin:.4rem 0;text-align:left'),b=el('button','margin:.2rem 0;padding:.2rem .7rem;font-size:.8rem','🔍 Satz Wort für Wort'),body=el('div','display:none;gap:.35rem;margin-top:.4rem');
    b.type='button';b.className='dx-b';
    b.onclick=function(e){e.preventDefault();e.stopPropagation();
      if(!body.childNodes.length){body.appendChild(el('div','font-size:1.05rem;font-weight:700;color:#eef2ff',sentence));
        window.SATZ_DE(sentence).forEach(function(o,n){var c=FARBE[o.k]||'#cbd5e1',row=el('div','border-left:4px solid '+c+';background:'+c+'14;border-radius:.6rem;padding:.35rem .7rem'),top=el('div','');
          top.appendChild(el('b','font-size:1.05rem;color:'+c,(n+1)+'. '+o.w));top.appendChild(el('span','font-size:.78rem;margin-left:.5rem;color:#eef2ff',o.art));
          if(o.uk&&(o.k==='noun'||o.k==='verb'||o.k==='adj'))top.appendChild(el('span','font-size:.78rem;margin-left:.5rem;opacity:.6',o.uk.split(/[;(]/)[0].trim()));
          row.appendChild(top);row.appendChild(el('div','font-size:.82rem;opacity:.85',o.warum));body.appendChild(row)});
        body.appendChild(el('div','font-size:.72rem;opacity:.55','Automatische Analyse — sie kann sich irren.'))}
      body.style.display=body.style.display==='none'?'grid':'none'};
    box.appendChild(b);box.appendChild(body);return box}
  function view(w){var g=window.GRAMMAR_DE(w),root=el('div','margin:.5rem 0;display:grid;gap:.6rem;text-align:left');
    if(/^(Feste Wendung|Ausdruck)$/.test(g.title)){var p=satzView(w.de);root.appendChild(p);if(w.ex&&w.ex!=='—'&&w.ex!==w.de)root.appendChild(satzView(w.ex));return root}
    [['📐 '+g.title,g.rows,'#93c5fd'],['🧱 Satzbau · Wortstellung',g.order,'#86efac']].forEach(function(part){var color=part[2],card=el('div','border-left:4px solid '+color+';background:'+color+'14;border-radius:.7rem;padding:.55rem .8rem');
      card.appendChild(el('div','color:'+color+';font-weight:700;margin-bottom:.25rem',part[0]));
      part[1].forEach(function(r,n){var row=el('div','padding:.3rem 0'+(n?';border-top:1px solid #ffffff14':''));row.appendChild(el('div','font-size:.74rem;opacity:.65',r[0]));row.appendChild(el('div','font-size:1.05rem;font-weight:600;color:#eef2ff;line-height:1.4',r[1]));card.appendChild(row)});
      root.appendChild(card)});
    if(w.ex&&w.ex!=='—')root.appendChild(satzView(w.ex));
    return root}
  window.GRAMMAR_VIEW=view;

  /* кнопка «📐 Grammatik» у слова в словаре */
  var MAP;
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gr-b');if(!b)return;e.preventDefault();e.stopPropagation();
    var box=b.nextElementSibling;if(!box.childNodes.length){if(!MAP){MAP={};(window.DW||[]).forEach(function(w){MAP[w.de]=w})}
      var w=MAP[b.getAttribute('data-w')];if(!w)return;box.appendChild(view(w));box.hidden=false}else box.hidden=!box.hidden},true);
})();
