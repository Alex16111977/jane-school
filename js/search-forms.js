/* Поиск по любой форме слова: SF(запрос,'de'|'en') → test(текст).
   Обычное совпадение по подстроке остаётся; дополнительно ищутся другие формы того же слова. */
(function(){
  var IDX={}, CACHE={};
  var SKIP={};'er sie es ist hat sind haben sich die der das den dem kein plural nur am an auf ab aus ein mit nach vor zu her hin weg los um zurück mir mich dir the to a of'.split(' ').forEach(function(x){SKIP[x]=1});
  function plain(s){return s.toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[^\p{L}' -]/gu,' ').replace(/\s+/g,' ').trim()}
  function uml(s){return s.replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u')}
  function index(lang){
    if(IDX[lang])return IDX[lang];
    var fwd=new Map(), rev=new Map();
    function add(l,f){if(!f||f.length<2||SKIP[f])return;
      if(!fwd.has(l))fwd.set(l,new Set([l]));fwd.get(l).add(f);
      if(!rev.has(f))rev.set(f,new Set());rev.get(f).add(l)}
    function words(s){return plain(s).split(' ').filter(function(w){return !SKIP[w]})}
    if(lang==='de'){var D=window.DF||{};for(var k in D){
      var w=words(k.split(/\s*[\/;,]\s*/)[0]);if(w.length!==1)continue;var l=w[0];add(l,l);
      var verb=!/^(der|die|das) /.test(k)&&/(en|ern|eln)$/.test(l);
      D[k].split('·').forEach(function(part){var t=words(part);if(t.length!==1)return;var f=t[0];add(l,f);
        if(verb){if(/te$/.test(f))['n','st','t'].forEach(function(e){add(l,f+e)});
          else if(!/^ge|t$|en$/.test(f))['st','en','t','est'].forEach(function(e){add(l,f+e)});
          if(/t$/.test(f)&&!/^ge/.test(f))add(l,f.slice(0,-1)+'st')}})}
      ('sein bin bist ist sind seid war warst waren wart gewesen wäre wärst wären sei seien,haben habe hast hat habt hatte hattest hatten gehabt hätte hättest hätten,werden werde wirst wird werdet wurde wurdest wurden geworden worden würde würdest würden,'+
       'können kann kannst könnt konnte konnten gekonnt könnte könnten,müssen muss musst müsst musste mussten gemusst müsste müssten,wollen will willst wollt wollte wollten gewollt,dürfen darf darfst dürft durfte durften gedurft dürfte dürften,sollen soll sollst sollt sollte sollten gesollt,'+
       'mögen mag magst mögt mochte mochten gemocht möchte möchtest möchten,wissen weiß weißt wisst wusste wussten gewusst wüsste,essen iss isst aß aßen gegessen,lesen lies liest las gelesen,nehmen nimm nimmst nimmt nahm genommen nähme,geben gib gibst gibt gab gegeben gäbe,sehen sieh siehst sieht sah gesehen,gehen ging gingen ginge gegangen,kommen kam kamen käme gekommen,'+
       'gut besser besseren besten beste bestes bester,viel mehr meisten meiste,groß größer größten größte größeren,hoch hohe hohen hoher hohes höher höheren höchsten höchste,nah näher nächsten nächste,gern lieber liebsten').split(',').forEach(function(g){var f=g.split(' ');f.forEach(function(x){add(f[0],x)})})}
    else{var E=window.EF||{v:{},n:{}};
      ('be am is are was were been,have has had,do does did done,go goes went gone,take took taken,give gave given,get got gotten,make made,come came,see saw seen,know knew known,think thought,find found,tell told,say said,leave left,feel felt,bring brought,begin began begun,keep kept,hold held,write wrote written,stand stood,hear heard,mean meant,meet met,run ran,pay paid,sit sat,speak spoke spoken,lead led,grow grew grown,lose lost,fall fell fallen,send sent,build built,understand understood,draw drew drawn,break broke broken,spend spent,rise rose risen,drive drove driven,buy bought,wear wore worn,choose chose chosen,seek sought,throw threw thrown,catch caught,deal dealt,win won,forget forgot forgotten,sell sold,fight fought,teach taught,eat ate eaten,sing sang sung,fly flew flown,drink drank drunk,swim swam swum,sleep slept,ride rode ridden,wake woke woken,hide hid hidden,bite bit bitten,shake shook shaken,steal stole stolen,freeze froze frozen,shrink shrank shrunk,man men,woman women,child children,person people,foot feet,tooth teeth,mouse mice,good better best,bad worse worst,lie lying lay lain,die dying,tie tying,big bigger biggest,happy happier happiest,easy easier easiest,quick quickly,easy easily,happy happily,do doesn\'t don\'t didn\'t,be isn\'t aren\'t wasn\'t,can can\'t could couldn\'t,will won\'t would,life lives,knife knives,wife wives,half halves,leaf leaves').split(',').forEach(function(g){var f=g.split(' ');f.forEach(function(x){add(f[0],x)})});
      for(var v in E.v){var b=plain(v);if(b.indexOf(' ')>=0)continue;add(b,b);E.v[v].split(/[–\/,]/).forEach(function(f){add(b,plain(f))})}
      for(var n in E.n){var s=plain(n),p=plain(E.n[n]);if(s.indexOf(' ')<0&&p.indexOf(' ')<0&&!/uncountable|only/.test(E.n[n])){add(s,s);add(s,p)}}}
    return IDX[lang]={fwd:fwd,rev:rev};
  }
  /* начальные формы, из которых мог получиться набранный вариант */
  function lemmas(t,lang,I){
    var out=new Set(I.rev.get(t)||[]), c=[t];
    if(lang==='de'){
      var cut=t.replace(/(test|ten|tet|te|st|en|em|er|es|et|e|n|s|t)$/,''), g=t.match(/^(.*?)ge(.{2,}?)(t|en)$/);
      [t,cut].forEach(function(x){if(x.length>2)c.push(x,uml(x),x+'en',x+'n',x+'e',uml(x)+'en',uml(x))});
      if(g)c.push(g[1]+g[2]+'en',g[1]+g[2]+'n');
      var z=t.match(/^(.+?)zu(.{3,}(en|n))$/);if(z)c.push(z[1]+z[2]);
      var p=t.match(/^(.{2,}(?:en|eln|ern))d(e|en|er|es|em)?$/);if(p){out.add(p[1]);c.push(p[1])}
      var adj=t.match(/^(.{4,}?)(e|en|er|es|em)$/);if(adj)out.add(adj[1]); /* zerfahrenes → zerfahren */
      c.forEach(function(x){if(I.fwd.has(x))out.add(x);(I.rev.get(x)||[]).forEach(function(l){out.add(l)})});
    }else{
      [[/ies$/,'y'],[/ied$/,'y'],[/es$/,''],[/s$/,''],[/ed$/,''],[/ed$/,'e'],[/d$/,''],[/ing$/,''],[/ing$/,'e'],[/(.)\1(ing|ed)$/,'$1'],[/er$/,''],[/est$/,'']].forEach(function(r){
        if(r[0].test(t)){var x=t.replace(r[0],r[1]);if(x.length>1){c.push(x);(I.rev.get(x)||[]).forEach(function(l){out.add(l)})}}});
      c.forEach(function(x){out.add(x)});
    }
    out.add(t);return out;
  }
  window.SF_LEMMAS=function(t,lang){return lemmas(t,lang,index(lang))};
  function variants(t,lang){
    var I=index(lang), set=new Set([t]);
    if(lang==='de'&&!I.fwd.has(t)&&!I.rev.has(t)){
      var alt=[t];[['ss','ß'],['ae','ä'],['oe','ö'],['ue','ü'],['a','ä'],['o','ö'],['u','ü']].forEach(function(p){
        alt.slice().forEach(function(x){var i=x.indexOf(p[0]);if(i>=0)alt.push(x.slice(0,i)+p[1]+x.slice(i+p[0].length))})});
      var known=alt.filter(function(x){return x!==t&&(I.fwd.has(x)||I.rev.has(x))});
      if(!known.length)known=alt.filter(function(x){return x!==t&&lemmas(x,lang,I).size>1});
      known.slice(0,3).forEach(function(k){set.add(k);lemmas(k,lang,I).forEach(function(l){(I.fwd.get(l)||[l]).forEach(function(f){set.add(f)})})});
      var d=t.match(/^(.{2,}?)(chen|lein)$/);if(d){[d[1],d[1].replace(/äu/,'au').replace(/ä/,'a').replace(/ö/,'o').replace(/ü/,'u')].forEach(function(x){set.add(x);set.add(x+'e')})}
    }
    lemmas(t,lang,I).forEach(function(l){
      set.add(l);(I.fwd.get(l)||[]).forEach(function(f){set.add(f)});
      if(!I.fwd.has(l)&&l!==t)return;
      if(lang==='de'){
        if(/(en|eln|ern)$/.test(l))['','e','en','er','es','em'].forEach(function(e){set.add(l+'d'+e)});
        var st=l.replace(/(en|n)$/,'');
        ['e','n','en','er','es','em','s'].forEach(function(e){set.add(l+e)});
        if(st!==l&&st.length>2)['e','st','t','te','ten','test','et'].forEach(function(e){set.add(st+e)});
      }else{
        ['s','es','d','ed','ing'].forEach(function(e){set.add(l+e)});
        if(/e$/.test(l))set.add(l.slice(0,-1)+'ing');
        if(/[^aeiou]y$/.test(l)){set.add(l.slice(0,-1)+'ies');set.add(l.slice(0,-1)+'ied')}
      }});
    return set;
  }
  function word(t,lang){
    var re;
    if(/[а-яёіїєґ]/.test(t)){
      var END='ати|яти|ити|іти|уть|ють|ала|али|ав|яв|ив|ою|ею|єю|ові|еві|ться|тися|ами|ями|ого|его|ому|ему|ыми|ими|ешь|ишь|ете|ите|ала|али|ила|или|ать|ять|ить|еть|ути|ій|ий|ый|ой|ая|яя|ое|ее|ые|ие|ую|юю|ом|ем|ам|ям|ах|ях|ов|ев|ть|ти|ет|ит|ут|ют|ат|ят|ла|ло|ли|ся|сь|а|я|о|е|є|у|ю|ы|и|і|ь|й|л';
      var s=t.replace(/(ся|сь)$/,'').replace(new RegExp('('+END+')$'),'');
      if(s.length<3||s===t)return null;
      re=new RegExp('(?<!\\p{L})'+s+'(?:'+END+'|ю|ешь|ем|ите|аю|яю|аешь|ает|аем|ают|ую|уешь|ует)?(?:ся|сь)?(?!\\p{L})','iu');
    }else{
      if(t.length<2)return null;
      var v=Array.from(variants(t,lang)).filter(function(x){return x.length>1}).map(function(x){return x.replace(/[^\p{L}' -]/gu,'')});
      re=new RegExp('(?<!\\p{L})('+v.join('|')+')(?!\\p{L})','iu');
    }
    return re;
  }
  window.SF=function(q,lang){
    q=String(q).toLowerCase().trim();lang=lang||'de';
    var key=lang+'|'+q;if(CACHE[key])return CACHE[key];
    var toks=plain(q).split(' ').filter(function(x){return x&&!SKIP[x]});
    if(!toks.length)toks=plain(q)?[plain(q)]:[];
    var res=toks.map(function(t){return word(t,lang)});
    var I=index(lang), head=null;
    if(toks.length===1&&I.rev.has(q)&&!I.fwd.has(q))head=new RegExp('(?<!\\p{L})'+q.replace(/[^\p{L}' -]/gu,''),'iu');
    return CACHE[key]=function(text){
      text=String(text).toLowerCase();
      if(head?head.test(text):text.indexOf(q)>=0)return true;
      if(!res.length||(res.length===1&&!res[0]))return false;
      return res.every(function(r,i){return r?r.test(text):text.indexOf(toks[i])>=0});
    };
  };
})();
