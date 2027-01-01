/* разбор примера по словам: что за слово, почему стоит здесь и почему в такой форме.
   SATZ_EN(предложение) → [{w, art, warum, uk}]; SATZ_VIEW(предложение) → готовый блок */
(function(){
  function set(s){var o={};s.split(' ').forEach(function(x){o[x]=1});return o}
  var SUB=set('i you he she it we they'),OBJ=set('me him her us them'),POSS=set('my your his her its our their'),
    DEM=set('this that these those'),QU=set('what who where when why how which whose'),
    MODAL=set('can could must may might shall should will would cannot'),BE=set('am is are was were be been being'),
    HAVE=set('have has had'),DO=set('do does did'),
    PREP=set('in on at of for with from by about into onto over under between among through during before after until since without within against toward towards upon off out up down near behind beside beyond across along around past per via except like than'),
    KON=set('and or but so because if unless although though while whereas whether nor'),
    DET=set('a an the some any no every each all both few many much more most several another other such one two three four five six seven eight nine ten'),
    ADV=set('very too also always often never sometimes usually just still already yet only really quite here there now then today yesterday tomorrow again soon even almost together away back well');
  var INDEF=set('everyone everybody everything someone somebody something anyone anybody anything nothing nobody none others'),SELF=set('myself yourself himself herself itself ourselves themselves yourselves'),
    NUM=set('zero twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion eleven twelve fifteen once twice'),
    ADV2=set('tonight outside inside online abroad ahead alone apart ago ever enough else far pretty rather somewhere anywhere everywhere nowhere till least');
  var CONTR={"don't":['do','not'],"doesn't":['does','not'],"didn't":['did','not'],"isn't":['is','not'],"aren't":['are','not'],"wasn't":['was','not'],"weren't":['were','not'],"can't":['can','not'],"won't":['will','not'],"couldn't":['could','not'],"shouldn't":['should','not'],"wouldn't":['would','not'],"haven't":['have','not'],"hasn't":['has','not'],
    "i'm":['i','am'],"you're":['you','are'],"we're":['we','are'],"they're":['they','are'],"he's":['he','is'],"she's":['she','is'],"it's":['it','is'],"that's":['that','is'],"there's":['there','is'],"i've":['i','have'],"we've":['we','have'],"i'll":['i','will'],"you'll":['you','will'],"we'll":['we','will'],"let's":['let','us'],"i'd":['i','would'],"it'll":['it','will'],"you've":['you','have'],"they've":['they','have'],"what's":['what','is'],"who's":['who','is'],"where's":['where','is'],"here's":['here','is'],"you'd":['you','would'],"he'll":['he','will'],"she'll":['she','will'],"they'll":['they','will']};

  var IDX;
  function idx(){if(IDX)return IDX;IDX={n:{},v:{},a:{},d:{},uk:{},past:{},part:{},ing:{},s:{},pl:{}};
    (window.EW||[]).forEach(function(w){var x=String(w.en||'').toLowerCase().replace(/^to /,'').replace(/\s*\([^)]*\)/g,'').trim();if(!x||x.indexOf(' ')>=0)return;
      if(!IDX.uk[x])IDX.uk[x]=w.uk||'';
      if(/^(der|die|das) /.test(w.de||''))IDX.n[x]=1;
      var g=window.GRAMMAR(w),t=g.title;
      if(/Substantiv/.test(t)){IDX.n[x]=1;var pl=(window.EF&&EF.n[x]||'').split(/\s*[\/,(]/)[0].trim();if(pl&&!/ /.test(pl))IDX.pl[pl]=x}
      if(/Verb/.test(t)&&g.forms){IDX.v[x]=1;IDX.s[g.forms[0]]=x;IDX.ing[g.forms[1]]=x;IDX.past[g.forms[2]]=x;IDX.part[g.forms[3]]=x}
      if(/Adjektiv|Komparativ|Superlativ/.test(t))IDX.a[x]=1;
      if(/^Adverb/.test(t))IDX.d[x]=1});
    /* самые частые глаголы — даже если их нет отдельной статьёй */
    'be have do go say get make know think take see come want look use find give tell work call try ask need feel become leave put mean keep let begin seem help talk turn start show hear play run move like live believe hold bring happen write sit stand lose pay meet include continue learn change lead understand watch follow stop speak read spend grow open walk win offer remember love consider appear buy wait serve send expect build stay fall cut reach remain eat drink sleep visit'.split(' ').forEach(function(v){var f=window.EN_FORMS(v);IDX.v[v]=1;IDX.s[f[0]]=v;IDX.ing[f[1]]=v;IDX.past[f[2]]=v;IDX.part[f[3]]=v});
    return IDX}

  window.SATZ_EN=function(sentence){var I=idx(),raw=String(sentence).split(/\s+/).filter(Boolean),toks=[];
    raw.forEach(function(r){var w=r.replace(/[’ʼ]/g,"'").replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g,'');if(!w)return;
      var end=/[.!?…]["”»]?$/.test(r),c=CONTR[w.toLowerCase()];
      if(c)c.forEach(function(p,i){toks.push({w:p==='i'?'I':p,from:w,end:end&&i===1})});else toks.push({w:w,end:end})});
    var out=[],verbSeen=false,start=true,prev=null,question=/\?/.test(sentence);
    toks.forEach(function(t,i){var w=t.w,x=w.toLowerCase(),nx=(toks[i+1]&&toks[i+1].w||'').toLowerCase(),p=prev?prev.x:'',pr=prev?prev.k:'',art,why,k;
      function r(a,b,c){art=a;why=b;k=c}
      var afterSubject=pr==='subj'||pr==='modal'||pr==='aux'||pr==='to'||pr==='neg',afterDet=pr==='det'||pr==='adj'||pr==='poss';
      var isVerbForm=I.v[x]||I.s[x]||I.past[x]||I.part[x]||I.ing[x];
      /* следующее смысловое слово: «have already finished», «is not going» */
      var j=i+1;while(toks[j]&&(ADV[toks[j].w.toLowerCase()]||toks[j].w.toLowerCase()==='not'||SUB[toks[j].w.toLowerCase()]&&question))j++;
      var far=(toks[j]&&toks[j].w||'').toLowerCase();
      if(i>0&&/^[A-Z]/.test(w)&&/^(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/.test(x))r('Name · Monat / Tag','Monate und Wochentage schreibt man groß.','noun');
      else if(x==='please')r('Höflichkeitswort','„bitte“ — steht am Anfang oder Ende der Bitte, ändert die Form nicht.','adv');
      else if(x==='not')r('Verneinung','„not“ steht direkt nach dem Hilfsverb.','neg');
      else if(x==='to'){if(I.v[nx])r('„to“ vor dem Infinitiv','Nach „to“ steht das Verb in der Grundform.','to');else r('Präposition','„to“ zeigt die Richtung: wohin? zu wem?','prep')}
      else if(INDEF[x])r('unbestimmtes Pronomen',(x==='others'?'andere (Mehrzahl).':'Steht für eine unbestimmte Person oder Sache; das Verb danach bekommt -s (everyone is).'),verbSeen?'obj':'subj');
      else if(SELF[x])r('Reflexivpronomen','„selbst / sich“: bezieht sich auf das Subjekt.','obj');
      else if(/^[0-9]/.test(x)||NUM[x])r('Zahl','Wie viel? wie alt? wann? Zahlen ändern ihre Form nicht.','det');
      else if(QU[x]&&!(start&&question))r(start?'Fragewort / Bindewort':'Bindewort (Nebensatz)','Leitet einen Teil des Satzes ein; danach normale Wortfolge: Subjekt + Verb.','qu');
      else if(x==='as')r('„as“ · wie / als','Verbindet oder vergleicht: „as … as“ = so … wie; sonst „als / weil“.','kon');
      else if(ADV2[x]&&!afterDet)r('Adverb','Sagt, wann / wo / wie oft / wie sehr.','adv');
      else if(QU[x]&&start&&question)r('Fragewort','Die Frage beginnt mit dem Fragewort.','qu');
      else if(DO[x]&&(I.v[nx]||nx==='not'||SUB[nx]))r('Hilfsverb „do“',(x==='did'?'Vergangenheit: „did“ trägt die Zeit, das Hauptverb bleibt in der Grundform.':(x==='does'?'Bei he / she / it: „does“ bekommt das -s, das Hauptverb nicht.':'Hilfsverb für Frage oder Verneinung.'))+(start&&question?' In der Frage steht es vorne.':''),'aux');
      else if(MODAL[x]){r(x==='will'||x==='would'?'Hilfsverb (Zukunft / würde)':'Modalverb','Danach kommt das Verb in der Grundform, ohne „to“ und ohne -s.'+(start&&question?' In der Frage steht es vorne.':''),'modal')}
      else if(BE[x]){var vform=I.ing[far]?'Mit dem Verb auf -ing: die Handlung läuft gerade.':(I.part[far]?'Mit dem Partizip: Passiv — mit dem Subjekt wird etwas gemacht.':'Verbindet das Subjekt mit seiner Eigenschaft.');
        var f={am:'„am“ nur mit I.',is:'„is“ bei he / she / it (Einzahl).',are:'„are“ bei you / we / they (Mehrzahl).',was:'Vergangenheit, Einzahl.',were:'Vergangenheit, Mehrzahl oder you.',be:'Grundform.',been:'Partizip nach have / has / had.',being:'-ing-Form von be.'}[x];
        r('Verb „be“',f+' '+vform+(start&&question?' In der Frage steht es vor dem Subjekt.':''),'aux');verbSeen=true}
      else if(HAVE[x]&&(I.part[far]||far==='been')){r('Hilfsverb „have“',(x==='had'?'Vorvergangenheit: „had“ + Partizip.':'Perfekt: „'+x+'“ + Partizip — Ergebnis ist jetzt wichtig.')+(x==='has'?' „has“ bei he / she / it.':''),'aux');verbSeen=true}
      else if((SUB[x]&&!(x==='it'&&verbSeen&&pr!=='kon'))||(x==='you'&&!verbSeen))
        r('Pronomen · Subjekt',(question&&prev&&(pr==='aux'||pr==='modal')?'In der Frage steht das Subjekt nach dem Hilfsverb.':'Das Subjekt (wer?) steht vor dem Verb.'),'subj');
      else if(OBJ[x]&&!(x==='her'&&(I.n[nx]||I.a[nx])))r('Pronomen · Objekt','Wen? wem? Form für das Objekt, steht nach Verb oder Präposition.','obj');
      else if(x==='it'||x==='you')r('Pronomen · Objekt','Steht nach dem Verb: was? wen?','obj');
      else if(POSS[x]&&(I.n[nx]||I.a[nx]||nx))r('Possessivartikel','Wessen? Steht vor dem Substantiv.','poss');
      else if(x==='a'||x==='an')r('unbestimmter Artikel',(x==='an'?'„an“, weil das nächste Wort mit einem Vokallaut beginnt.':'„a“ vor einem Konsonantlaut.')+' Eins von vielen, zum ersten Mal genannt.','det');
      else if(x==='the')r('bestimmter Artikel','Man weiß, welches gemeint ist.','det');
      else if(DEM[x]&&I.n[nx])r('Demonstrativwort',(x==='these'||x==='those'?'Mehrzahl':'Einzahl')+', steht vor dem Substantiv.','det');
      else if(x==='that'&&verbSeen)r('Konjunktion „that“','Leitet den Nebensatz ein (dass).','kon');
      else if(DEM[x])r('Pronomen','Zeigt auf etwas: dies / das.','subj');
      else if(DET[x])r('Mengenwort / Zahl','Wie viel? Steht vor dem Substantiv.','det');
      else if(KON[x])r('Konjunktion','Verbindet zwei Teile; danach wieder: Subjekt + Verb.','kon');
      else if(PREP[x]&&!(pr==='verb'&&/^(up|out|off|down|back)$/.test(x)))r('Präposition','Steht vor dem Substantiv oder Pronomen und verbindet es mit dem Satz.','prep');
      else if(/^(up|out|off|down|back)$/.test(x)&&pr==='verb')r('Teil des Verbs (phrasal verb)','Gehört zum Verb davor und ändert seine Bedeutung.','verb');
      else if(ADV[x])r('Adverb',/^(always|often|never|sometimes|usually|just|already|still)$/.test(x)?'Steht vor dem Hauptverb (nach „be“).':(/^(very|too|quite|really)$/.test(x)?'Verstärkt das Wort dahinter.':'Sagt, wann / wo / wie.'),'adv');
      else if(isVerbForm&&!afterDet&&(!verbSeen||pr==='to'||pr==='modal'||pr==='aux'||pr==='kon'||pr==='adv'||pr==='neg'||!(I.n[x]||I.a[x]||I.pl[x]))){
        verbSeen=true;
        if(pr==='to')r('Verb · Infinitiv','Grundform nach „to“.','verb');
        else if(pr==='modal'||(pr==='neg'&&!I.ing[x]&&!I.part[x])||(pr==='aux'&&DO[p])||(pr==='subj'&&toks.slice(0,i).some(function(a){return DO[a.w.toLowerCase()]||MODAL[a.w.toLowerCase()]})))r('Verb · Grundform','Nach Hilfs- oder Modalverb bleibt das Verb unverändert.','verb');
        else if(I.ing[x])r('Verb · -ing-Form',(pr==='aux'||BE[p])?'Nach „be“: die Handlung läuft gerade.':'-ing: Handlung als Vorgang.','verb');
        else if((pr==='aux'&&(HAVE[p]||BE[p]))||HAVE[p]||(pr==='adv'&&out.some(function(a){return HAVE[a.x]&&a.k==='aux'})&&I.part[x]))r('Verb · Partizip II','3. Form: nach have (Perfekt) oder be (Passiv).','verb');
        else if(I.past[x]&&!I.v[x])r('Verb · Präteritum','Vergangenheit („'+I.past[x]+'“ → „'+x+'“): es ist vorbei. Steht nach dem Subjekt.','verb');
        else if(I.s[x]&&!I.v[x])r('Verb · Präsens mit -s','he / she / it → das Verb bekommt -s. Grundform: „'+I.s[x]+'“.','verb');
        else if(start||p==='please')r('Verb · Imperativ','Aufforderung: der Satz beginnt direkt mit dem Verb, ohne Subjekt.','verb');
        else r('Verb',pr==='subj'||pr==='noun'?'Steht direkt nach dem Subjekt (Präsens oder Grundform).':'Handlung im Satz.','verb')}
      else if(I.a[x]&&(I.n[nx]||I.pl[nx]||I.a[nx]))r('Adjektiv','Welcher? Steht vor dem Substantiv und ändert seine Form nicht.','adj');
      else if(I.a[x]&&(pr==='aux'||pr==='adv'||pr==='neg'))r('Adjektiv','Nach „be“: beschreibt das Subjekt.','adj');
      else if((/ly$/.test(x)||I.d[x])&&!I.n[x])r('Adverb','Wie? Beschreibt das Verb oder das Adjektiv; auf -ly.','adv');
      else if(I.a[x]&&!I.n[x]&&!I.pl[x])r('Adjektiv','Beschreibt ein Substantiv: wie ist es?','adj');
      else if(I.pl[x]||(/s$/.test(x)&&I.n[x.replace(/e?s$/,'')]))r('Substantiv · Plural','Mehrzahl (viele), deshalb -s oder eigene Form.'+(verbSeen?' Nach dem Verb: Objekt.':' Vor dem Verb: Subjekt.'),'noun');
      else if(/^[A-Z]/.test(w)&&!start&&w!=='I')r('Name','Eigennamen schreibt man groß.','noun');
      else if(I.n[x]||afterDet){var role=pr==='prep'||(out.length>1&&out[out.length-2].k==='prep')?'Nach der Präposition.':(verbSeen?'Nach dem Verb: Objekt (was? wen?).':'Vor dem Verb: Subjekt (wer? was?).');r('Substantiv',role,'noun')}
      else if(/^[A-Z]/.test(w)&&w!=='I')r('Name / Substantiv','Steht hier als Subjekt.','noun');
      else if(I.past[x]||I.ing[x])r(I.ing[x]?'Verb · -ing-Form':'Verb · Präteritum / Partizip',I.ing[x]?'-ing: Handlung als Vorgang.':'2. oder 3. Form: etwas ist schon passiert.','verb');
      else if(isVerbForm)r('Verb','Handlung im Satz.','verb');
      else if(/ed$/.test(x)||/^(flew|blew)$/.test(x))r('Verb · Präteritum / Partizip','Vergangenheit: etwas ist schon passiert.','verb');
      else if(/ing$/.test(x)&&x.length>4)r('Verb · -ing-Form','-ing: Handlung als Vorgang.','verb');
      else if(/er$/.test(x)&&(I.a[x.slice(0,-2)]||I.a[x.slice(0,-1)]))r('Komparativ','Vergleich: „-er“ = mehr (oft mit „than“).','adj');
      else if(/^(okay|yes|no|sorry|hello|thanks)$/.test(x))r('Ausruf / Antwort','Steht allein oder am Satzanfang.','adv');
      else if(/^(despite|above|instead)$/.test(x))r('Präposition','Steht vor dem Substantiv.','prep');
      else if(/s$/.test(x)&&x.length>3)r('Substantiv · Plural','Mehrzahl, deshalb -s.','noun');
      else r('Substantiv',verbSeen?'Nach dem Verb: Objekt oder Ergänzung.':'Vor dem Verb: Subjekt.','noun');
      if(t.from)why='Kurzform „'+t.from+'“. '+why;
      if(start&&k!=='qu'&&k!=='aux'&&k!=='modal')why+=' Satzanfang: großgeschrieben.';
      var o={w:w,x:x,k:k,art:art,warum:why,uk:(I.uk[x]||I.uk[I.past[x]]||I.uk[I.s[x]]||I.uk[I.ing[x]]||I.uk[I.part[x]]||I.uk[I.pl[x]]||'')};
      out.push(o);prev=o;start=!!t.end;if(t.end){verbSeen=false;prev=null}});
    return out};

  var FARBE={subj:'#93c5fd',obj:'#93c5fd',noun:'#fcd34d',verb:'#86efac',aux:'#5eead4',modal:'#5eead4',adj:'#f9a8d4',adv:'#fdba74',prep:'#c4b5fd',det:'#cbd5e1',poss:'#cbd5e1',kon:'#c4b5fd',neg:'#fca5a5',to:'#c4b5fd',qu:'#fca5a5',x:'#cbd5e1'};
  window.SATZ_VIEW=function(sentence){
    /* немецкий пример разбирать английскими правилами нельзя */
    if(/(^|\s)(ist|der|die|das|und|ich|nicht|eine|sind)(\s|[.,!?]|$)/i.test(sentence)&&/[äöüß]|(^|\s)(ist|und|ich|nicht|sind)(\s|$)/i.test(sentence))return document.createTextNode('');
    function el(tag,css,text){var e=document.createElement(tag);e.style.cssText=css;if(text)e.textContent=text;return e}
    var box=el('div','margin:.4rem 0;text-align:left'),b=el('button','margin:.2rem 0;padding:.2rem .7rem;font-size:.8rem','🔍 Satz Wort für Wort'),body=el('div','display:none;gap:.35rem;margin-top:.4rem');
    b.type='button';b.className='dx-b';
    b.onclick=function(e){e.preventDefault();e.stopPropagation();
      if(!body.childNodes.length){body.appendChild(el('div','font-size:1.05rem;font-weight:700;color:#eef2ff',sentence));
        window.SATZ_EN(sentence).forEach(function(o,n){var c=FARBE[o.k]||'#cbd5e1',row=el('div','border-left:4px solid '+c+';background:'+c+'14;border-radius:.6rem;padding:.35rem .7rem'),top=el('div','');
          top.appendChild(el('b','font-size:1.05rem;color:'+c,(n+1)+'. '+o.w));top.appendChild(el('span','font-size:.78rem;margin-left:.5rem;color:#eef2ff',o.art));
          if(o.uk)top.appendChild(el('span','font-size:.78rem;margin-left:.5rem;opacity:.6',o.uk.split(/[;(]/)[0].trim()));
          row.appendChild(top);row.appendChild(el('div','font-size:.82rem;opacity:.85',o.warum));body.appendChild(row)});
        body.appendChild(el('div','font-size:.72rem;opacity:.55','Automatische Analyse — bei schwierigen Sätzen kann sie sich irren.'))}
      body.style.display=body.style.display==='none'?'grid':'none'};
    box.appendChild(b);box.appendChild(body);return box};
})();
