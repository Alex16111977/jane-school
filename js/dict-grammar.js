/* грамматика прямо на карточке английского слова: формы глагола, множественное число, степени сравнения.
   GRAMMAR(w) → {title, rows:[[пояснение, английский]]} или null, если уверенно сказать нечего */
(function(){
  /* неправильные глаголы: основа прошедшее причастие */
  var IRR={};('arise arose arisen,awake awoke awoken,bear bore borne,beat beat beaten,become became become,begin began begun,bend bent bent,bet bet bet,bind bound bound,bite bit bitten,bleed bled bled,blow blew blown,break broke broken,breed bred bred,bring brought brought,build built built,burst burst burst,buy bought bought,cast cast cast,catch caught caught,choose chose chosen,cling clung clung,come came come,cost cost cost,creep crept crept,cut cut cut,deal dealt dealt,dig dug dug,do did done,draw drew drawn,drink drank drunk,drive drove driven,eat ate eaten,fall fell fallen,feed fed fed,feel felt felt,fight fought fought,find found found,flee fled fled,fling flung flung,fly flew flown,forbid forbade forbidden,forget forgot forgotten,forgive forgave forgiven,freeze froze frozen,get got got,give gave given,go went gone,grind ground ground,grow grew grown,hang hung hung,have had had,hear heard heard,hide hid hidden,hit hit hit,hold held held,hurt hurt hurt,keep kept kept,kneel knelt knelt,know knew known,lay laid laid,lead led led,leave left left,lend lent lent,let let let,lie lay lain,light lit lit,lose lost lost,make made made,mean meant meant,meet met met,pay paid paid,put put put,quit quit quit,read read read,ride rode ridden,ring rang rung,rise rose risen,run ran run,say said said,see saw seen,seek sought sought,sell sold sold,send sent sent,set set set,sew sewed sewn,shake shook shaken,shed shed shed,shine shone shone,shoot shot shot,show showed shown,shrink shrank shrunk,shut shut shut,sing sang sung,sink sank sunk,sit sat sat,sleep slept slept,slide slid slid,sling slung slung,speak spoke spoken,speed sped sped,spend spent spent,spin spun spun,spit spat spat,split split split,spread spread spread,spring sprang sprung,stand stood stood,steal stole stolen,stick stuck stuck,sting stung stung,stink stank stunk,stride strode stridden,strike struck struck,string strung strung,strive strove striven,swear swore sworn,sweep swept swept,swell swelled swollen,swim swam swum,swing swung swung,take took taken,teach taught taught,tear tore torn,tell told told,think thought thought,throw threw thrown,thrust thrust thrust,tread trod trodden,wake woke woken,wear wore worn,weave wove woven,weep wept wept,win won won,wind wound wound,wring wrung wrung,write wrote written').split(',').forEach(function(x){var f=x.split(' ');IRR[f[0]]=f.slice(1)});
  var PRE=/^(over|under|out|up|with|mis|re|un|for|fore|off|be)(.{3,})$/;
  var DOUBLE=/^(prefer|refer|defer|confer|transfer|infer|occur|incur|recur|concur|deter|admit|commit|omit|permit|submit|emit|transmit|remit|regret|begin|forget|upset|control|patrol|expel|compel|propel|repel|excel|rebel|equip|travel|cancel)$/;
  function short(v){return /^[^aeiou]*(qu)?[aeiou][^aeiouwxy]$/.test(v)}
  function stem(v){return DOUBLE.test(v)||short(v)?v+v.slice(-1):v}
  function past(v){var i=IRR[v];if(i)return i.slice();var m=v.match(PRE);if(m&&IRR[m[2]])return IRR[m[2]].map(function(x){return m[1]+x});
    var p=/e$/.test(v)?v+'d':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ied':/ic$/.test(v)?v+'ked':stem(v)+'ed';return [p,p]}
  function ing(v){if(v==='be')return 'being';if(/ie$/.test(v))return v.slice(0,-2)+'ying';if(/[^eoy]e$/.test(v))return v.slice(0,-1)+'ing';if(/ic$/.test(v))return v+'king';return stem(v)+'ing'}
  function s(v){if(v==='have')return 'has';if(v==='be')return 'is';return /(s|sh|ch|x|z|o)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s'}

  function verb(base){var p=base.split(' '),v=p[0],rest=p.slice(1).join(' '),r=rest?' '+rest:'';
    if(!/^[a-z-]+$/.test(v)||/^(can|could|must|may|might|shall|should|will|would|cannot)$/.test(v))return null;
    var f=past(v),known=window.EF&&EF.v[base];
    if(known){var k=known.split(/\s*–\s*/);if(k.length===3&&k[1].indexOf('/')<0&&k[2].indexOf('/')<0)f=[k[1].split(' ')[0],k[2].split(' ')[0]]}
    return {title:'Verb'+(f[0]!==v+'ed'&&IRR[v]?' · unregelmäßig':''),rows:[
      ['Präsens · immer (he/she + s)','he '+s(v)+r],
      ['jetzt gerade (Verlaufsform)','he is '+ing(v)+r],
      ['Präteritum · gestern','he '+f[0]+r],
      ['Perfekt · schon passiert','he has '+f[1]+r],
      ['Futur · morgen','he will '+v+r]]}}

  function noun(x){var n=window.EF&&EF.n[x];if(!n)return null;
    if(/uncountable/.test(n))return {title:'Substantiv · nicht zählbar',rows:[['ohne a / an',x],['viel','much '+x]]};
    if(/plural only/.test(n))return {title:'Substantiv · nur Plural',rows:[['immer mit are',x+' are']]};
    n=n.split(/\s*[\/,(]/)[0].trim();if(!n)return null;
    var an=/^(hour|honest|honou?r|heir)/.test(x)||(/^[aeio]/.test(x)&&!/^(one|eu)/.test(x))||(/^u/.test(x)&&!/^(uni[^mn]|us|ut|ur)/.test(x));
    return {title:'Substantiv',rows:[['Singular · eins',(an?'an ':'a ')+x],['bestimmt · genau das','the '+x],['viel',n]]}}

  function adj(x){if(!/^[a-z-]+$/.test(x))return null;
    if(/^(lesser|dead|only|main|unique|perfect|continual|entire|whole|final|impossible|unable)$/.test(x))return {title:'Adjektiv',rows:[['Grundform · wie?',x]]};
    if(x==='good')return {title:'Adjektiv',rows:[['Komparativ · Vergleich','better'],['Superlativ · am meisten','the best']]};
    if(x==='bad')return {title:'Adjektiv',rows:[['Komparativ · Vergleich','worse'],['Superlativ · am meisten','the worst']]};
    var syl=(x.replace(/e$/,'').match(/[aeiouy]+/g)||[]).length,one=syl<=1&&x.indexOf('-')<0&&!/ed$/.test(x),y=syl===2&&/[^aeiou]y$/.test(x);
    var base=y?x.slice(0,-1)+'i':one?stem(x):'',er=base?(/e$/.test(base)?base+'r':base+'er'):'more '+x,est=base?(/e$/.test(base)?base+'st':base+'est'):'most '+x;
    return {title:'Adjektiv',rows:[['Grundform · wie?',x],['Komparativ · Vergleich',er+' than …'],['Superlativ · am meisten','the '+est]]}}

  function core(w){var x=String(w.en||'').trim(),de=String(w.de||''),to=/^to /.test(x);
    x=x.replace(/^to /,'').replace(/\s*\([^)]*\)/g,'').trim();
    if(!x||x.split(' ').length>3||/[.!?,;]/.test(x))return null;
    /* часть речи надёжнее всего видна по украинскому переводу: «зупиняти» — глагол, «щасливий» — прилагательное */
    var uk=String(w.uk||'').split(/[,;\/(]/)[0].trim(),isNoun=/^(der|die|das) /.test(de);
    var isVerb=to||(!isNoun&&/(ти|тися|тись)$/.test(uk.split(' ')[0]));
    var isAdj=!isNoun&&!isVerb&&/(ий|ій|їй|лиций)$/.test(uk);
    /* lie «брехати» — правильный глагол, lie «лежать» — нет */
    if(isVerb&&x==='lie'&&/^брех/.test(uk))return {title:'Verb',rows:[['Präsens · immer (he/she + s)','he lies'],['jetzt gerade (Verlaufsform)','he is lying'],['Präteritum · gestern','he lied'],['Perfekt · schon passiert','he has lied'],['Futur · morgen','he will lie']]};
    if(isVerb)return verb(x);
    if(isNoun&&/(ий|ій)$/.test(uk)&&/(ive|al|ous|ful|able|ible|ic|less)$/.test(x))return adj(x);
    /* форма множественного числа: bushes */
    if(isNoun&&window.EF&&!EF.n[x]&&(EF.n[x.replace(/es$/,'')]===x||EF.n[x.replace(/s$/,'')]===x))return {title:'Substantiv · nur Plural',rows:[['immer mit are',x+' are']]};
    if(isNoun)return noun(x.replace(/^(a|an|the) /i,''));
    if(x.indexOf(' ')>=0||!/^[a-z-]+$/.test(x))return null;
    if(isAdj){if(/(er|est)$/.test(x)&&/(іш|^най|^більш)/.test(uk))return null;return adj(x)}
    if(/ly$/.test(x)&&/(о|е|ськи|цьки)$/.test(uk))return {title:'Adverb · Wie?',rows:[['nach dem Verb','he did it '+x]]};
    return null}

  /* чтобы блок был у каждого слова: всё, что не разобрано выше */
  var WORDS={Pronomen:'i you he she it we they me him her us them my your his its our their mine yours hers ours theirs this that these those who whom whose which what myself yourself himself herself itself ourselves themselves someone somebody something anyone anybody anything everyone everybody everything nobody nothing',
    Präposition:'in on at to of for with from by about into onto over under above below between among through during before after until since without within against toward towards upon off out up down near behind beside beyond across along around past per via except',
    Konjunktion:'and or but so because if unless although though while whereas whether nor yet as than when whenever where wherever',
    Zahlwort:'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion'},
    HINT={Pronomen:'steht für eine Person oder Sache',Präposition:'steht vor dem Substantiv',Konjunktion:'verbindet zwei Satzteile',Zahlwort:'danach Plural (außer one)'};
  function other(w){var x=String(w.en||'').trim(),y=x.replace(/^to /,'').replace(/\s*\([^)]*\)/g,'').trim(),low=y.toLowerCase(),de=String(w.de||''),uk=String(w.uk||'').toLowerCase();
    for(var k in WORDS)if((' '+WORDS[k]+' ').indexOf(' '+low+' ')>=0)return {title:k,rows:[[HINT[k],y]]};
    if(/^(can|could|must|may|might|shall|should|will|would|cannot)$/.test(low))return {title:'Modalverb',rows:[['danach Verb ohne to, kein -s','he '+low+(low==='cannot'?' go':' go')]]};
    if(/[.!?]/.test(x)||y.split(' ').length>3)return {title:'Feste Wendung',rows:[['als Ganzes sprechen, Wortfolge nicht ändern',x]]};
    if(/^(der|die|das) /.test(de)){var p=y.replace(/^(a|an|the) /i,''),last=p.split(' ').pop();
      if(/(ness|hood|ism|ology|ics|ance|ence)$/.test(last)||/^(water|milk|money|advice|furniture|luggage|weather|music|bread|rice|news|homework|knowledge|research|equipment|traffic|progress)$/.test(last))
        return {title:'Substantiv · meist nicht zählbar',rows:[['ohne a / an',p],['bestimmt · genau das','the '+p]]};
      return {title:'Substantiv',rows:[['Singular · eins',(/^[aeio]/.test(p)?'an ':'a ')+p],['bestimmt · genau das','the '+p],['viel',/s$/.test(last)&&!/ss$/.test(last)?p:s(p)]]}}
    if(y.indexOf(' ')>=0)return {title:'Ausdruck',rows:[['als Ganzes lernen',y]]};
    if(/ly$/.test(low))return {title:'Adverb · Wie?',rows:[['nach dem Verb','he did it '+y]]};
    if(/(er)$/.test(low)&&/(іш|^більш)/.test(uk))return {title:'Komparativ',rows:[['Vergleich mit than',y+' than …']]};
    if(/(est)$/.test(low)&&/(^най)/.test(uk))return {title:'Superlativ',rows:[['immer mit the','the '+y]]};
    if(/(ed|ful|ous|ive|able|ible|al|ic|less|ish)$/.test(low))return {title:'Adjektiv',rows:[['vor dem Substantiv oder nach is',y]]};
    return {title:'Wort ohne Formen',rows:[['bleibt gleich',y]]}}

  /* куда слово встаёт в предложении: [схема, пример] */
  function order(g,w){var t=g.title,x=String(w.en||'').trim().replace(/^to /,'').replace(/\s*\([^)]*\)/g,'').trim(),v=g.rows[0][1];
    if(/Verb/.test(t)&&!/Модальный| und Verb/.test(t)||/ und Verb/.test(t)){var h=x==='be',obj=/\b(sth|sb)\b/.test(x)?'':' …';
      return [['Aussage: Subjekt + Verb + Objekt',h?'He is … .':'He will '+x+obj+'.'],
        ['Verneinung: Subjekt + does not + Verb',h?'He is not … .':'He does not '+x+obj+'.'],
        ['Frage: Does + Subjekt + Verb',h?'Is he … ?':'Does he '+x+obj+'?'],
        ['Frage Vergangenheit: Did + Subjekt + Verb',h?'Was he … ?':'Did he '+x+obj+'?'],
        ['often / always: vor dem Verb',h?'He is often … .':'He often '+s(x.split(' ')[0])+x.slice(x.split(' ')[0].length)+obj+'.']]}
    if(t==='Modalverb')return [['Aussage','He '+x+(x==='cannot'?' go.':' go.')],['Frage: Wort steht vorne',x==='cannot'?'Can’t he go?':x.charAt(0).toUpperCase()+x.slice(1)+' he go?']];
    if(/^Substantiv/.test(t)){var pl=/nur Plural/.test(t),many=/nicht zählbar/.test(t),the='the '+x.replace(/^(a|an|the) /i,''),one=pl||many?x:v;
      return [['am Anfang: Subjekt',the.charAt(0).toUpperCase()+the.slice(1)+(pl?' are':' is')+' here.'],
        ['nach dem Verb','I can see '+one+'.'],
        ['nach der Präposition','It is about '+the+'.'],
        ['Adjektiv steht davor',(pl||many?'':'a ')+'new '+x.replace(/^(a|an|the) /i,'')],
        ['Frage',(pl?'Are ':'Is ')+the+' here?']]}
    if(t==='Adjektiv'||t==='Komparativ'){var w_=t==='Komparativ'?x+' than that':x;
      return [['nach be (is / are / was)','It is '+w_+'.'],['Verneinung','It is not '+w_+'.'],['Frage: Is steht vorne','Is it '+w_+'?']].concat(t==='Adjektiv'?[['vor dem Substantiv','the '+x+' one'],['very steht davor','very '+x]]:[])}
    if(t==='Superlativ')return [['vor dem Substantiv','the '+x+' one'],['nach be','It is the '+x+'.']];
    if(/^Adverb/.test(t))return [['am Ende: Subjekt + Verb + Objekt + Wie','He did it '+x+'.'],['Verneinung','He did not do it '+x+'.'],['Frage','Did he do it '+x+'?']];
    if(t==='Präposition')return [['Verb + Präposition + Objekt','look '+x+' the house'],['mit Substantiv',x+' the door']];
    if(t==='Konjunktion')return [['zwischen zwei Satzteilen','I stayed '+x+' he left.']];
    if(t==='Pronomen')return [['siehe Beispiel oben','dort, wo sonst der Name steht']];
    if(t==='Zahlwort')return [['vor dem Substantiv',x+(x==='one'?' day':' days')]];
    if(/Wendung|Ausdruck/.test(t))return [['die Reihenfolge bleibt fest',x]];
    return [['normale Folge','Subjekt → Verb → was → wo → wann']]}

  window.GRAMMAR=function(w){var g=core(w)||other(w),x=String(w.en||'').trim();
    /* «дослідження, вчити»: и существительное, und Verb — показываем оба */
    if(window.EF&&EF.v[x]&&!/Verb/.test(g.title)&&/(ти|тися)($|[,;])/.test(String(w.uk||''))){var v=verb(x);if(v)g={title:g.title+' und Verb',rows:g.rows.concat(v.rows)}}
    var base=x.replace(/^to /,'').replace(/\s*\([^)]*\)/g,'').trim();
    if(/Verb/.test(g.title)&&/^[a-z-]+$/.test(base)){var pp=past(base);g.forms=[s(base),ing(base),pp[0],pp[1]]}
    g.order=order(g,w);return g};

  /* красивый вид: две цветные карточки, нужное слово подсвечено в примерах */
  function view(w){if(window.SATZ_VIEW&&/^(Feste Wendung|Ausdruck)$/.test(window.GRAMMAR(w).title)){var box=document.createElement('div');box.appendChild(window.SATZ_VIEW(w.en));if(w.ex&&w.ex!=='—'&&w.ex!==w.en)box.appendChild(window.SATZ_VIEW(w.ex));return box}
    var g=window.GRAMMAR(w),x=String(w.en||'').trim().replace(/^to /,'').replace(/\s*\([^)]*\)/g,'').trim(),h=x.split(' ')[0],p=past(h),
    forms=[x,h,s(h),ing(h),p[0],p[1],s(x)].concat(g.rows.map(function(r){return r[1]}).filter(function(v){return v.indexOf(' ')<0&&v!=='…'})),
    re=new RegExp('(^|[^A-Za-z-])('+forms.filter(Boolean).sort(function(a,b){return b.length-a.length}).map(function(f){return f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')(?![A-Za-z-])','gi');
    function el(tag,css,text){var e=document.createElement(tag);e.style.cssText=css;if(text)e.textContent=text;return e}
    function mark(line,color){var e=el('div','font-size:1.05rem;font-weight:600;color:#eef2ff;line-height:1.4'),i=0,m;re.lastIndex=0;
      while((m=re.exec(line))){var at=m.index+m[1].length;e.appendChild(document.createTextNode(line.slice(i,at)));e.appendChild(el('span','color:'+color+';background:'+color+'22;border-radius:.3rem;padding:0 .2rem',m[2]));i=at+m[2].length}
      e.appendChild(document.createTextNode(line.slice(i)));return e}
    var root=el('div','margin:.5rem 0;display:grid;gap:.6rem;text-align:left');
    [['📐 '+g.title,g.rows,'#93c5fd'],['🧱 Satzbau · Wortstellung',g.order,'#86efac']].forEach(function(part){var color=part[2],
      card=el('div','border-left:4px solid '+color+';background:'+color+'14;border-radius:.7rem;padding:.55rem .8rem');
      card.appendChild(el('div','color:'+color+';font-weight:700;margin-bottom:.25rem',part[0]));
      part[1].forEach(function(r,n){var row=el('div','padding:.3rem 0'+(n?';border-top:1px solid #ffffff14':''));row.appendChild(el('div','font-size:.74rem;opacity:.65;letter-spacing:.02em',r[0]));row.appendChild(mark(r[1],color));card.appendChild(row)});
      root.appendChild(card)});
    if(window.SATZ_VIEW&&w.ex&&w.ex!=='—')root.appendChild(window.SATZ_VIEW(w.ex));
    return root}
  window.GRAMMAR_VIEW=view;
  window.EN_FORMS=function(v){var p=past(v);return [s(v),ing(v),p[0],p[1]]};

  /* кнопка «📐 Grammatik» у слова в самом словаре */
  var MAP;
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gr-b');if(!b)return;e.preventDefault();e.stopPropagation();
    var box=b.nextElementSibling;if(!box.childNodes.length){if(!MAP){MAP={};(window.EW||[]).forEach(function(w){MAP[w.en]=w})}
      var w=MAP[b.getAttribute('data-w')];if(!w)return;box.appendChild(view(w));box.hidden=false}else box.hidden=!box.hidden},true);
})();
