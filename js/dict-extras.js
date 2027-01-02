/* Удобства словарей: разбор вставленного текста, скрытие перевода, копирование нескольких слов, кнопка «наверх».
   Берёт W, word(), list, cnt из самой страницы словаря. */
(function(){
  var tabs=document.getElementById('tabs');if(!tabs||typeof W==='undefined')return;
  var en=!!window.EW,ko=window.DICT_LANG==='ko',lang=ko?'ko':en?'en':'de';
  var st=document.createElement('style');
  st.textContent='.dx[hidden],.dx-b[hidden]{display:none}.dx{display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0}'
   +'body.hidetr #list .wd>div:nth-child(2):not(.shown),body.hidetr #list .lr>div[lang]+div:not(.shown),body.hidetr #list .sr>.m:not(.shown),body.hidew #list .wd>div:first-child:not(.shown),body.hidew #list .lr>div[lang]:not(.shown),body.hidew #list .sr>div[lang]:not(.shown){filter:blur(7px);cursor:pointer;user-select:none}'
   +'body.hidew #list .wd:not(.open)>.ex{display:none!important}'
   +'.dx-t{width:100%;box-sizing:border-box;min-height:9rem;padding:.8rem 1rem;border-radius:14px;border:1px solid rgba(121,184,255,.35);background:rgba(15,15,30,.8);color:#fff;font:inherit;margin:.4rem 0}'
   +'.dx-miss span{display:inline-block;margin:.2rem;padding:.15rem .6rem;border-radius:999px;border:1px solid rgba(252,211,77,.35);background:rgba(252,211,77,.1);color:#fde68a}'
   +'.dx-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:.8rem;z-index:60;display:flex;gap:.4rem;align-items:center;white-space:nowrap;background:#161628;border:1px solid rgba(121,184,255,.4);border-radius:999px;padding:.4rem .8rem;color:#fff}'
   +'.dx-b{display:inline-block;margin:.3rem .2rem;padding:.45rem 1rem;border-radius:999px;border:1px solid rgba(121,184,255,.45);background:rgba(121,184,255,.15);color:#fff;font:inherit;cursor:pointer}'
   +'#list{padding-bottom:5rem}.dx-up{position:fixed;right:1rem;bottom:4.5rem;z-index:60;width:3rem;height:3rem;border-radius:50%;border:1px solid rgba(121,184,255,.4);background:#161628;color:#fff;font-size:1.4rem;cursor:pointer}.dx-bar[hidden],.dx-up[hidden]{display:none}';
  st.textContent+='.rd{padding:1.1rem 1.2rem;margin:.5rem 0 1rem;white-space:pre-wrap;line-height:2;font-size:1.12rem;color:#fff}.rd-w{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border-radius:6px;padding:.05rem .1rem}.rd-w:hover{background:rgba(121,184,255,.2)}.rd-w.cur{background:rgba(94,234,212,.3)}'
   +'.rd-card{position:fixed;left:50%;transform:translateX(-50%);bottom:.8rem;z-index:65;width:min(34rem,calc(100% - 1.2rem));max-height:40vh;overflow:auto;box-sizing:border-box;background:#161628;border:1px solid rgba(121,184,255,.45);border-radius:18px;padding:.8rem 1rem;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.55)}.rd-card[hidden]{display:none}.rd-e{margin-bottom:.5rem;padding-right:2rem}.rd-x{position:absolute;right:.6rem;top:.6rem;border:0;background:none;color:rgba(226,232,240,.6);font-size:1.1rem;cursor:pointer}';
  st.textContent+='.dx-b.dx-s{padding:.2rem .6rem;font-size:.8rem;margin:.25rem .15rem 0}';
  document.head.appendChild(st);
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;if(tag==='button')e.type='button';return e}
  function btn(label,fn,parent){var b=el('button',list.contains(parent)||parent===list||parent.className==='dx-miss'?'dx-b':'rvb',label);b.onclick=fn;parent.appendChild(b);return b}

  var row=el('div','dx'),top=el('div','dx');tabs.parentNode.insertBefore(top,tabs.nextSibling);tabs.parentNode.insertBefore(row,top.nextSibling);
  row.hidden=true;
  var more=btn('⚙️ Ещё',function(){row.hidden=!row.hidden;more.textContent=row.hidden?'⚙️ Ещё':'⚙️ Свернуть';
    more.classList.toggle('on',!row.hidden||/hidetr|hidew|selmode/.test(document.body.className))},top);

  /* ── разбор текста ── */
  var saved='';
  /* разбор не пропадает: помним, что он был открыт, где она остановилась и какое слово нажала */
  var ST;try{ST=JSON.parse(localStorage.getItem(lang+'_read_st'))}catch(e){}ST=ST||{};
  function keepST(){try{localStorage.setItem(lang+'_read_st',JSON.stringify(ST))}catch(e){}}
  var mark=null,away=false;
  document.addEventListener('pointerdown',function(e){away=!(list.contains(e.target)||e.target.closest('.rd-card,.dx-up'))},true);
  ['wheel','touchmove'].forEach(function(n){list.addEventListener(n,function(){away=false},{passive:true})});
  var wait;window.addEventListener('scroll',function(){if(!mark||!mark.isConnected||away)return;clearTimeout(wait);
    wait=setTimeout(function(){if(mark.isConnected&&!away){ST.y=Math.round(window.scrollY);keepST()}},150)},{passive:true});
  btn('📋 Разобрать текст',function(){
    list.textContent='';cnt.textContent='';
    var t=el('textarea','dx-t');t.placeholder=ko?'Вставь текст: корейский, украинский или русский…':en?'Вставь текст: английский, украинский или русский…':'Вставь текст: немецкий или украинский…';try{t.value=saved||localStorage.getItem(lang+'_read')||''}catch(e){t.value=saved}list.appendChild(t);
    var out=el('div'),text_=el('div');
    var run=btn('🔍 Разобрать',function(){saved=t.value;if(t.value.trim()){fold(true);if(ST.text!==t.value)ST={text:t.value};ST.ran=1;keepST();mark=text_;away=false}try{localStorage.setItem(lang+'_read',t.value)}catch(e){}if(window.REVERSE&&window.REVERSE.is(t.value)){close();text_.textContent='';window.REVERSE.run(t.value,out,cnt);return}readable(t.value,text_);analyse(t.value,out)},list);
    /* после разбора поле прячется, чтобы текст не стоял на странице дважды */
    var edit=btn('✏️ Изменить текст',function(){ST.ran=0;keepST();mark=null;fold(false);text_.textContent='';out.textContent='';cnt.textContent='';close();t.focus()},list);
    btn('✖ Очистить',function(){t.value=saved='';ST={};keepST();mark=null;try{localStorage.removeItem(lang+'_read')}catch(e){}fold(false);text_.textContent='';out.textContent='';res.textContent='';cnt.textContent='';close();t.focus()},list);
    function fold(on){t.hidden=run.hidden=on;edit.hidden=!on}fold(false);
    var res=el('div');
    btn('🌐 Перевести на русский',function(){saved=t.value;translate(t.value,'ru',res)},list);
    btn('🌐 Українською',function(){saved=t.value;translate(t.value,'uk',res)},list);
    list.appendChild(res);list.appendChild(text_);list.appendChild(out);
    if(!ST.ran||ST.text!==t.value){t.focus();return}
    var y=ST.y||0,at=ST.w;run.onclick();
    var w=at!=null&&text_.querySelectorAll('.rd-w')[at];if(w)w.classList.add('cur');
    [60,350].forEach(function(ms){setTimeout(function(){if(mark===text_&&text_.isConnected&&!away)window.scrollTo(0,y)},ms)})},row);
  var STOP={};(ko?'':en?'a an the i you he she it we they me him her us them my your his its our their is am are was were be been do does did to of in on at for and or but not no so if as this that these those there here with from by s t re ve ll m d don'
    :'der die das den dem des ein eine einen einem einer eines ich du er sie es wir ihr mich dich sich uns euch mir dir ihm ihn ihnen mein dein sein unser und oder aber nicht kein zu in im an am auf für von vom zum zur mit bei aus als wie so ist sind war waren hat habe hast haben hatte hatten').split(' ').forEach(function(x){STOP[x]=1});
  function norm(s){var one=String(s||'').toLowerCase().trim();if(/^(something|somebody|someone)$/.test(one))return one;return String(s||'').toLowerCase().replace(/[’ʼ]/g,"'").replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/\b(sth|sb|smth|smb|something|somebody|someone|etw|jdn|jdm|jd)\b\.?/g,' ').replace(/[^\p{L}' -]/gu,' ').replace(/\s+/g,' ').trim().replace(/^(to|a|an|the|der|die|das) /,'')}
  var MAP;
  function map(){if(MAP)return MAP;MAP={one:new Map(),many:new Map()};
    W.forEach(function(w){var k=norm(en?w.en:w.de);if(en)k=k.replace(/-$/,'');if(!k)return;
      var p=k.split(' ');
      /* слово без уточнения в скобках важнее, чем «to take (a bus)» */
      if(p.length<2){var o=MAP.one.get(k);if(!o||(/\(/.test(en?o.en:o.de)&&!/\(/.test(en?w.en:w.de)))MAP.one.set(k,w)}
      else{if(!MAP.many.has(p[0]))MAP.many.set(p[0],[]);MAP.many.get(p[0]).push([p,w])}});
    if(!en)W.forEach(function(w){var k=norm(w.de).replace(/^sich( \([ad]\))? /,'').replace(/ (mit|an|auf|über|von|für|um|zu|bei|nach|vor)$/,'');
      if(k&&k.indexOf(' ')<0&&!MAP.one.has(k))MAP.one.set(k,w)});
    /* «das Wort, ¨er / -e», «gut, besser, best-»: само слово — это часть до запятой */
    if(!en)W.forEach(function(w){if(w.de.indexOf(', ')<0)return;var k=norm(w.de.split(', ')[0]).replace(/^sich /,'');if(k&&k.indexOf(' ')<0&&!MAP.one.has(k))MAP.one.set(k,w)});
    return MAP}
  /* немецкая форма → возможные начальные: окончания, степени сравнения, спряжение, причастия, умлаут */
  var IRR={wiedergibt:'wiedergeben',plausible:'plausibel',unterwasserbasen:'unterwasserbasis',erschmolzen:'erschmelzen',teure:'teuer',hereingebrochen:'hereinbrechen','entstünde':'entstehen','zentimeter-haubitzen':'haubitze',beimisst:'beimessen',getan:'tun',teurer:'teuer',vluftflotten:'luftflotte',weisesten:'weise',demselben:'derselbe',aufnimmt:'aufnehmen',verwandle:'verwandeln',sterilisiertem:'sterilisieren',edle:'edel',annimmt:'annehmen',zusammenzusetzen:'zusammensetzen',hinzukam:'hinzukommen',hinauslief:'hinauslaufen',teuren:'teuer',hindurchfuhr:'hindurchfahren',zuwandten:'zuwenden',verdarb:'verderben',fertigwurde:'fertigwerden',anriefe:'anrufen',unterbrich:'unterbrechen',mitbekam:'mitbekommen',ausgeschüttet:'ausschütten',marshmellows:'marshmallow',marshmellow:'marshmallow',herwanderte:'herwandern',nu:'nu',entgegengeschleudert:'entgegenschleudern',vergiss:'vergessen',"geht's":'gehen',"hab's":'haben',bestürzten:'bestürzt',gekleidet:'kleiden',schüttete:'schütten',ungeheures:'ungeheuer',umgib:'umgeben',vornimmst:'vornehmen',vornimmt:'vornehmen',nimmst:'nehmen',nimmt:'nehmen',denselben:'derselbe',dasselbe:'derselbe',dieselbe:'derselbe',gefolgsleute:'gefolgsmann',gefolgsleuten:'gefolgsmann',shetlands:'shetlandinseln',orkneys:'orkneyinseln'};
  /* прошедшее время сильных глаголов: с приставкой или без (zusammenbrach → zusammenbrechen, verlor → verlieren) */
  var STRONG={};('ging gehen,kam kommen,nahm nehmen,gab geben,sah sehen,stand stehen,fand finden,rief rufen,lief laufen,fiel fallen,hielt halten,ließ lassen,zog ziehen,trug tragen,fuhr fahren,schlug schlagen,sprach sprechen,brach brechen,traf treffen,warf werfen,half helfen,starb sterben,trat treten,schrieb schreiben,blieb bleiben,stieg steigen,schwieg schweigen,trieb treiben,rieb reiben,griff greifen,riss reißen,biss beißen,schnitt schneiden,ritt reiten,schloss schließen,schoss schießen,goss gießen,floss fließen,flog fliegen,floh fliehen,bot bieten,lor lieren,saß sitzen,lag liegen,bat bitten,aß essen,las lesen,vergaß vergessen,sang singen,sank sinken,sprang springen,trank trinken,schwand schwinden,zwang zwingen,klang klingen,gann ginnen,schwamm schwimmen,dachte denken,brachte bringen,kannte kennen,nannte nennen,rannte rennen,sandte senden,wandte wenden,wusste wissen,tat tun,schuf schaffen,wuchs wachsen,wusch waschen,hieb hauen,hing hängen,fing fangen,schien scheinen,mied meiden,lieh leihen,pfiff pfeifen,glitt gleiten,litt leiden,strich streichen,wich weichen,glich gleichen,schlich schleichen').split(',').forEach(function(x){var f=x.split(' ');STRONG[f[0]]=f[1]});
  var PREFIX=/^(zusammen|auseinander|entgegen|herunter|hinunter|zurück|weiter|vorbei|wieder|durch|statt|unter|über|fort|heim|nach|teil|fest|auf|aus|bei|ein|emp|ent|her|hin|los|mit|vor|weg|zer|ver|be|er|ge|um|an|ab|zu|da)?(.+)$/;
  function strong(t){var m=t.match(PREFIX);if(!m)return;var M=map().one;
    var tries=[[m[1]||'',m[2]],['',t]];
    for(var i=0;i<tries.length;i++){var pre=tries[i][0],r=tries[i][1];
      var ends=[r,r.replace(/(en|st|t|e)$/,'')];
      for(var j=0;j<ends.length;j++){var inf=STRONG[ends[j]];if(inf&&M.has(pre+inf))return M.get(pre+inf)}}}
  function guess(t){var out=[],M=map().one;if(IRR[t])out.push(IRR[t]);
    function plain(x){return x.replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u')}
    function add(x){if(x.length>1){out.push(x);if(/[äöü]/.test(x)){out.push(x.replace(/[äöü](?=[^äöü]*$)/,plain));out.push(plain(x))}}}
    if(/^eur/.test(t))out.push('euer');
    ['n','s','e','en','er','es','em','ns','ens'].forEach(function(e){if(t.slice(-e.length)!==e)return;var st=t.slice(0,-e.length);
      add(st);add(st+'e');add(st+'er');add(st+'en');
      var c=st.match(/^(.+?)(er|st|est)$/);if(c)add(c[1])});
    var c=t.match(/^(.+?)(er|st|est)$/);if(c)add(c[1]);
    ['e','st','t','est','et','te','ten','test','tet'].forEach(function(e){if(t.slice(-e.length)!==e)return;var st=t.slice(0,-e.length);
      add(st+'en');add(st+'n');add(st.replace(/ie/,'e').replace(/i/,'e')+'en')});
    var p=t.match(/^(.*?)ge(.+?)(t|en)(e|en|er|es|em)?$/);if(p){add(p[1]+p[2]+'en');add(p[1]+p[2]+'n')}
    var v=t.match(/^(ver|be|er|ent|zer)(.+?)(t|te|ten|ten)(e|en|er|es|em)?$/);if(v){add(v[1]+v[2]+'en');add(v[1]+v[2]+'n')}
    if(/zu/.test(t))add(t.replace('zu',''));
    for(var i=0;i<out.length;i++)if(M.has(out[i]))return M.get(out[i])}
  /* формы глаголов из словаря: ging, ist gegangen, fängt an → сам глагол. Они важнее похожего существительного */
  var VF;
  function verbForms(){if(VF)return VF;VF=new Map();if(en)return VF;var M=map().one,D=window.DF||{};
    'bin bist seid war warst waren wart gewesen'.split(' ').forEach(function(f){var w=W.filter(function(x){return x.de==='sein, war, ist gewesen'})[0];if(w)VF.set(f,w)});
    Object.keys(D).forEach(function(k){if(D[k].indexOf('·')<0)return;var w=M.get(norm(k));if(!w||!/^[a-zäöü]/.test(w.de))return;
      D[k].split('·').forEach(function(x){x=x.trim().toLowerCase().replace(/^(er|sie|es) /,'').replace(/^(ist|hat) /,'');if(x&&x.indexOf(' ')<0&&!VF.has(x))VF.set(x,w)})});
    return VF}
  /* причастие → глагол: «gehört» это и форма gehören, и причастие от hören */
  var PT;
  function participle(t){if(!PT){PT=new Map();var M=map().one,D=window.DF||{};
      Object.keys(D).forEach(function(k){var m=D[k].match(/(?:ist|hat) (\S+)$/),w=m&&M.get(norm(k));if(w&&/^[a-zäöü]/.test(w.de)&&!PT.has(m[1]))PT.set(m[1],w)});
      /* у кого форм нет в списке: ge- + -t от инфинитива из словаря */
    }
    /* сначала простой глагол (ge + hör + t → hören): у gehören причастие выглядит так же */
    var x=t.match(/^ge(\p{Ll}+?)e?t$/u),simple=x&&map().one.get(x[1]+'en');return simple||PT.get(t)}
  /* опечатки: сначала известные, потом одна-две типичные замены (двойная буква, d/t, h, ie, ß, умлаут) */
  var TYPO={eigendlich:'eigentlich',garnicht:'gar nicht',jamals:'jemals',meind:'meint',befohr:'bevor',augefallen:'aufgefallen',aufeinmal:'auf einmal',
    endchuldigt:'entschuldigt',entspand:'entspannt',vertig:'fertig',singel:'single',wehsen:'wesen',wixer:'wichser',wixern:'wichser',geschokt:'geschockt',feinfülieger:'feinfühlig',kurtz:'kurz',tema:'thema',gefahern:'gefahren',bettrift:'betrifft',beileufig:'beiläufig'};
  function exact(t){var M=map(),w=M.one.get(t)||verbForms().get(t)||(!en&&strong(t));
    if(!w)Array.from(window.SF_LEMMAS(t,lang)).sort(function(a,b){return ko?0:a.length-b.length}).some(function(l){return w=M.one.get(l)});return w}
  var RULES=[[/(\p{L})\1/u,'$1'],[/([bdfgklmnprst])/,'$1$1'],[/d/,'t'],[/t$/,'d'],[/ie/,'i'],[/i/,'ie'],[/([aeouäöü])h/,'$1'],[/([aeouäöü])/,'$1h'],[/ss/,'ß'],[/ß/,'ss'],[/a/,'ä'],[/o/,'ö'],[/u/,'ü'],[/tz/,'z'],[/ck/,'k'],[/k/,'ck'],[/v/,'f'],[/f/,'v'],[/eu/,'äu']];
  function variants(t){var out=[];RULES.forEach(function(r){var g=new RegExp(r[0].source,r[0].flags+'g'),m;
      while((m=g.exec(t))){var v=t.slice(0,m.index)+m[0].replace(r[0],r[1])+t.slice(m.index+m[0].length);if(v!==t&&out.indexOf(v)<0)out.push(v);if(/\$$/.test(r[0].source))break}});return out}
  /* множественное с умлаутом: «Wörter» → das Wort, «Häusern» → das Haus, «Söhne» → der Sohn */
  function umlautPlural(t){var m=t.match(/^(.*?)(äu|ä|ö|ü)([^äöü]*?)(ern|er|en|e|n)?$/);if(!m)return;
    var x=m[1]+{'äu':'au','ä':'a','ö':'o','ü':'u'}[m[2]]+m[3],w=map().one.get(x);return w&&/^(der|die|das) /.test(w.de)?w:undefined}
  /* вернёт {word, as} или undefined */
  function typo(t){if(en||t.length<3)return;
    if(TYPO[t]){var c=TYPO[t],w=exact(c)||W.filter(function(x){return String(x.de).toLowerCase().indexOf(c)===0})[0]||exact(c.split(' ').pop());if(w)return {w:w,as:c}}
    if(t.length<4)return;var x,one=t.replace(/(\p{L})\1\1+/gu,'$1');if(one!==t){x=exact(one);if(x)return {w:x,as:one}}
    var v=variants(t),i;
    for(i=0;i<v.length;i++){x=map().one.get(v[i])||verbForms().get(v[i]);if(x)return {w:x,as:v[i]}}
    for(i=0;i<v.length;i++){x=exact(v[i]);if(x)return {w:x,as:v[i]}}
    for(i=0;i<v.length&&t.length>5;i++){var two=variants(v[i]);for(var j=0;j<two.length;j++){x=map().one.get(two[j])||verbForms().get(two[j]);if(x)return {w:x,as:two[j]}}}}
  /* отделяемая приставка стоит в конце части предложения: «fängt die Förderung an» → anfangen */
  var SEP=/^(ab|an|auf|aus|bei|ein|mit|nach|vor|zu|zurück|weg|los|hin|her|fest|teil|statt|weiter|raus|rein|runter|rüber|um|durch|über|unter|wieder|zusammen|kennen|dar|fort|heim|entgegen|hinzu|nieder|vorbei|wahr|hinaus|hinein|heraus|herein|zurecht|fern)$/;
  function phrasal(text){var res={at:{},skip:{}},i=0,M=map().many;
    text.replace(/[’ʼ]/g,"'").split(/[.,;:!?…\n()"“”]/).forEach(function(part){
      var t=(part.toLowerCase().match(/\p{L}+(?:['-]\p{L}+)*/gu)||[]),start=i;i+=t.length;
      for(var j=0;j<t.length-2;j++){
        if(!/^(it|them|me|you|him|her|us|this|that|these|those|the|my|your|his|our|their|a|an)$/.test(t[j+1]))continue;
        var forms=window.SF_LEMMAS(t[j],lang);forms.add(t[j]);
        for(var k=j+2;k<Math.min(t.length,j+5);k++){var p=t[k];if(!/^(up|off|on|out|down|away|back|over)$/.test(p))continue;
          /* «on the table» — это предлог: после частицы не должно идти «the …» */
          if(/^(the|a|an|my|your|his|her|their|our)$/.test(t[k+1]||''))continue;
          var w=null;Array.from(forms).some(function(v){return (M.get(v)||[]).some(function(c){if(c[0].length===2&&c[0][1]===p){w=c[1];return true}return false})});
          if(w){res.at[start+j]=w;res.skip[start+k]=1;break}}}});
    return res}
  function separable(text){var res={at:{},skip:{}},i=0;if(en)return phrasal(text);
    text.replace(/[’ʼ]/g,"'").split(/[.,;:!?…\n()"„“]|(?=\s(?:und|aber|oder|denn)\s)|(?<=\s(?:an|auf|aus|ab|ein|vor|mit|um|zu))(?=\s(?:zu|als|wie)\s)/).forEach(function(part){
      var t=part.match(/\p{L}+(?:['-]\p{L}+)*/gu)||[],start=i;i+=t.length;
      var p=t.length>1&&t[t.length-1].toLowerCase();if(!p||!SEP.test(p))return;
      for(var j=0;j<t.length-1;j++){
        if(j&&/^\p{Lu}/u.test(t[j]))continue; /* существительное глаголом не бывает */
        var f=t[j].toLowerCase();if(/^(ich|du|er|sie|es|wir|ihr|der|die|das|den|dem|ein|eine|einen|von|zu|in|an|mit)$/.test(f))continue;
        var M=map().one,c=[],v=verbForms().get(f);
        if(v)c.push(norm(v.de.split(',')[0]));
        c=c.concat(Array.from(window.SF_LEMMAS(f,lang)),[f]);
        var st=f.replace(/(test|tet|ten|te|st|t|e)$/,'');[st,st.replace(/ä/,'a').replace(/ö/,'o'),st.replace(/ie/,'e').replace(/i/,'e')].forEach(function(x){c.push(x+'en',x+'n')});
        var w=null;c.some(function(x){var y=M.get(p+x);if(y&&/n$/.test(x)&&/^(sich )?([a-zäöü]+n\b|jemanden |etwas )/.test(y.de))return w=y});
        if(w){res.at[start+j]=w;res.skip[start+t.length-1]=1;break}}});
    return res}
  function analyse(text,out){
    var M=map(),tokens=(text.toLowerCase().replace(/[’ʼ]/g,"'").match(/\p{L}+(?:['-]\p{L}+)*/gu)||[]);
    var found=new Set(),miss=[],seen={},fixed=[],latin=0;
    /* выражения ищем и по начальным формам: «given up» → give up */
    var forms=tokens.map(function(t){var f=window.SF_LEMMAS(t,lang);f.add(t);return f}),ph=new Set();
    forms.forEach(function(f,i){f.forEach(function(first){(M.many.get(first)||[]).forEach(function(c){
      if(c[0].every(function(part,j){return forms[i+j]&&forms[i+j].has(part)}))ph.add(c[1])})})});
    var phrases=Array.from(ph),sp=separable(text),VFm=verbForms(),raw=(text.match(/\p{L}+(?:['-]\p{L}+)*/gu)||[]);
    tokens.forEach(function(tok,ti){if(sp.at[ti]){found.add(sp.at[ti]);return}
      if(sp.skip[ti]||seen[tok]||(STOP[tok]&&!VFm.has(tok))||tok.length<(ko?1:2))return;seen[tok]=1;
      var w=M.one.get(tok)||VFm.get(tok)||(!en&&tok.indexOf('ss')>=0&&M.one.get(tok.replace(/ss/g,'ß')));
      if(!w){var base=en?tok.replace(/'(s|re|ve|ll|d|m)$/,''):tok;w=M.one.get(base);
        /* из начальных форм берём самую короткую: gingen → gehen, а не ausgehen */
        if(!w)Array.from(window.SF_LEMMAS(base,lang)).sort(function(a,b){return ko?0:a.length-b.length}).some(function(l){return w=M.one.get(l)});
        if(!w&&STOP[base])return;
        if(!w&&!en)w=strong(base);
        if(!w)w=hyphen(base);
        if(!w&&en)w=colloquial(base);
        if(!w&&!en)w=umlautPlural(base);
        if(!w&&!en){var tp=typo(base);if(tp){w=tp.w;fixed.push(tok+' → '+tp.as)}}
        if(!w&&!en)w=guess(base)}
      /* слово только с маленькой буквы — не существительное: «sein» это не «das Sein» */
      if(w&&!en&&/^(der|die|das) /.test(w.de)&&raw.indexOf(tok.charAt(0).toUpperCase()+tok.slice(1))<0&&raw.indexOf(tok)>=0){var v_=VFm.get(tok);w=v_||null;if(!w)return}
      if(!en&&/ge/.test(tok)){var p_=participle(tok);if(p_&&p_!==w)found.add(p_)}
      if(w)found.add(w);else if(ko&&(/[a-z]/.test(tok)||!/[가-힣]/.test(tok)))latin++;else if(ko&&/^([뚜두따라나빰둠붐]{2,}|[뚜두따라나빰둠붐](-[뚜두따라나빰둠붐])+|투모로우바이투게더|블랙핑크|뚜루룹바우)$/.test(tok))return;else miss.push(tok)});
    var words=Array.from(found),old=words.filter(function(w){return window.RV&&window.RV.known(en?w.en:w.de)});
    words=words.filter(function(w){return old.indexOf(w)<0});
    function pl(n,a,b,c){var m=n%100,d=n%10;return n+' '+(m>10&&m<15?c:d===1?a:d>1&&d<5?b:c)}
    cnt.textContent='Нашла в словаре: '+pl(words.length,'слово','слова','слов')+', '+pl(phrases.length,'выражение','выражения','выражений')+' · не нашла: '+miss.length;
    var h='';
    if(phrases.length)h+='<div class="sh">Выражения · '+phrases.length+'</div><div class="glass-card" style="padding:.4rem 1.1rem">'+phrases.map(word).join('')+'</div>';
    if(words.length)h+='<div class="sh">Слова из текста · '+words.length+'</div><div class="glass-card" style="padding:.4rem 1.1rem">'+words.map(word).join('')+'</div>';
    out.innerHTML=h;
    if(latin)out.insertBefore(el('p','m','Слова не на корейском пропущены: '+latin+'. Их можно разобрать в английском словаре.'),out.firstChild);
    if(fixed.length){var fx=el('p','m','✏️ Исправила написание: '+fixed.join(', '));out.insertBefore(fx,out.firstChild)}
    if(old.length){var more_=btn('👀 Показать знакомые слова ('+old.length+')',function(e){e.stopPropagation();more_.insertAdjacentHTML('afterend','<div class="glass-card" style="padding:.4rem 1.1rem">'+old.map(word).join('')+'</div>');more_.remove()},list);out.appendChild(more_)}
    var keys=phrases.concat(words).map(function(w){return en?w.en:w.de});
    if(keys.length){var all_=btn('📂 Всё в папку ('+keys.length+')',function(e){e.stopPropagation();window.FOLDERS.pick(all_,keys)},list);out.insertBefore(all_,out.firstChild)}
    if(miss.length){var t=el('div','sh','Нет в словаре (или это имя) · '+miss.length),m=el('div','dx-miss');
      miss.forEach(function(x){m.appendChild(el('span','',x))});
      var c=btn('Скопировать этот список',function(){CP.copy(miss.join(', '),function(){c.textContent='✓ Скопировано'})},m);
      out.insertBefore(m,out.firstChild);out.insertBefore(t,m)}}

  /* ── читаю и тыкаю: текст, где любое слово нажимается и сразу показывает перевод ── */
  var card=el('div','rd-card');card.hidden=true;document.body.appendChild(card);
  /* arm-chair → armchair, flower-beds → flower bed */
  function hyphen(t){if(!en||t.indexOf('-')<0)return;var M=map(),w;
    [t.replace(/-/g,''),t.replace(/-/g,' ')].some(function(x){return [x,x.replace(/s$/,'')].some(function(y){return w=M.one.get(y)||(M.many.get(y.split(' ')[0])||[]).filter(function(c){return c[0].join(' ')===y}).map(function(c){return c[1]})[0]})});return w}
  /* разговорное: slippin → slipping → slip, til → till */
  function colloquial(t){var x=t==='til'?'till':/..in$/.test(t)?t+'g':t==='darlin'?'darling':'',M=map(),w=x&&M.one.get(x);
    if(x&&!w)Array.from(window.SF_LEMMAS(x,lang)).sort(function(a,b){return a.length-b.length}).some(function(l){return w=M.one.get(l)});return w}
  function lookup(tok){var h=hyphen(tok);if(h&&!map().one.get(tok))return h;var M=map(),base=en?tok.replace(/'(s|re|ve|ll|d|m)$/,''):tok,w=M.one.get(tok)||M.one.get(base)||verbForms().get(tok)||(!en&&(M.one.get(tok.replace(/ss/g,'ß'))||strong(tok)));
    if(!w)Array.from(window.SF_LEMMAS(base,lang)).sort(function(a,b){return ko?0:a.length-b.length}).some(function(l){return w=M.one.get(l)});
    if(!w&&en)w=colloquial(base);
    if(!w&&!en)w=umlautPlural(base)||(typo(base)||{}).w;
    if(!w&&!en)w=guess(base);
    return w}
  /* для строки поиска: любая форма → слово словаря */
  window.LOOKUP=function(t){var x=!en&&IRR[t]&&map().one.get(IRR[t]);return x||lookup(t)};
  function meaning(w){return (typeof TR==='function'?TR(w):w.ru)||''}
  function close(){card.hidden=true;var c=document.querySelector('.rd-w.cur');if(c)c.classList.remove('cur')}
  function show(span,tok,phrases,verb){close();span.classList.add('cur');card.textContent='';card.hidden=false;
    var x=el('button','rd-x','✕');x.title='Закрыть';x.setAttribute('aria-label','Закрыть');x.onclick=close;card.appendChild(x);
    var found=phrases.slice(),w=verb||lookup(tok);
    /* «habe» с маленькой буквы — это глагол haben, а не имущество die Habe */
    var aux={habe:'haben',hast:'haben',habt:'haben'}[tok];if(!en&&!verb&&aux&&span.textContent===tok)w=W.filter(function(x){return x.de.indexOf('haben,')===0||x.de==='haben'})[0]||w;if(w&&found.indexOf(w)<0)found.push(w);
    var p_=!en&&!verb&&/ge/.test(tok)&&participle(tok);if(p_&&found.indexOf(p_)<0)found.push(p_);
    if(found.length)found.forEach(function(o){pick(en?o.en:o.de,meaning(o))});else pick(span.textContent,'');
    found.forEach(function(o){var k=en?o.en:o.de,row_=el('div','rd-e'),h=el('div');h.appendChild(el('b','',k));h.appendChild(document.createTextNode(' — '+meaning(o)));row_.appendChild(h);
      if(o.ex&&o.ex!=='—')row_.appendChild(el('div','m',o.ex));
      var put=el('button','dx-b','📂 В папку');put.onclick=function(e){e.stopPropagation();window.FOLDERS.pick(put,[k])};row_.appendChild(put);
      var cp=el('button','dx-b dx-s','📋');cp.title='Копировать';cp.setAttribute('aria-label','Копировать');cp.onclick=function(e){e.stopPropagation();CP.copy(k+' — '+meaning(o),function(){cp.textContent='✓'})};row_.appendChild(cp);card.appendChild(row_)});
    if(!found.length){card.appendChild(el('div','rd-e','«'+tok+'» нет в словаре (или это имя).'));
      var a=el('a','dx-b','Посмотреть в Google Переводчике');a.href='https://translate.google.com/?sl='+lang+'&tl=uk&op=translate&text='+encodeURIComponent(tok);a.target='_blank';a.rel='noopener noreferrer';card.appendChild(a)}
    if(window.speechSynthesis){var say=el('button','dx-b','🔊 '+span.textContent);say.onclick=function(){speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(span.textContent);u.lang=ko?'ko-KR':en?'en-GB':'de-DE';u.rate=.9;speechSynthesis.speak(u)};card.appendChild(say)}}
  /* нажатые слова: копятся списком под текстом, чтобы всё скопировать разом */
  var pbox=el('div');
  function line(p){return p.m?p.k+' — '+p.m:p.k}
  function picks(){pbox.textContent='';var a=ST.picked||[];if(!a.length)return;
    pbox.appendChild(el('div','sh','Ты нажимала · '+a.length));
    var g=el('div','glass-card');g.style.cssText='padding:.7rem 1.1rem;margin:.4rem 0 1rem;line-height:1.7';
    a.forEach(function(p){g.appendChild(el('div','',line(p)))});pbox.appendChild(g);
    function copier(label,text){var b=el('button','dx-b dx-s',label);b.onclick=function(){CP.copy(text(),function(){b.textContent='✓ Скопировано';setTimeout(function(){b.textContent=label},1500)})};g.appendChild(b)}
    copier('📋 Скопировать с переводом',function(){return (ST.picked||[]).map(line).join('\n')});
    copier('📋 Только слова',function(){return (ST.picked||[]).map(function(p){return p.k}).join(', ')});
    var c=el('button','dx-b dx-s','✖ Очистить список');c.onclick=function(){ST.picked=[];keepST();picks()};g.appendChild(c)}
  function pick(k,m){ST.picked=ST.picked||[];if(!ST.picked.some(function(p){return p.k===k})){ST.picked.push({k:k,m:m});keepST();picks()}}
  /* текст, где любое слово нажимается и сразу показывает перевод */
  function readable(text,out){close();out.textContent='';if(!text.trim())return;
      var page=el('div','glass-card rd'),parts=text.split(/(\p{L}+(?:['’-]\p{L}+)*)/u),spans=[],toks=[];
      parts.forEach(function(p,i){if(i%2){var sp=el('span','rd-w',p);page.appendChild(sp);spans.push(sp);toks.push(p.toLowerCase().replace(/’/g,"'"))}else if(p)page.appendChild(document.createTextNode(p))});
      /* выражения, в которые входит слово: «given up» → give up */
      var M=map(),forms=toks.map(function(x){var f=window.SF_LEMMAS(x,lang);f.add(x);return f}),ph=toks.map(function(){return []});
      forms.forEach(function(f,i){f.forEach(function(first){(M.many.get(first)||[]).forEach(function(c){
        if(c[0].every(function(part,j){return forms[i+j]&&forms[i+j].has(part)}))c[0].forEach(function(_,j){if(ph[i+j].indexOf(c[1])<0)ph[i+j].push(c[1])})})})});
      var cut=separable(text);
      spans.forEach(function(sp,i){sp.onclick=function(){ST.w=i;ST.y=Math.round(window.scrollY);keepST();show(sp,toks[i],ph[i].slice(0,3),cut.at[i])}});
      out.appendChild(el('div','sh','Нажми на любое слово'));out.appendChild(page);out.appendChild(pbox);picks()}
  /* те же нажимаемые слова вне разбора (аргументы по темам) */
  window.RD={show:function(sp,tok,w){show(sp,tok,[],w)},list:function(){picks();return pbox}};
  new MutationObserver(function(){if(!card.hidden&&!document.querySelector('.rd-w.cur'))card.hidden=true}).observe(list,{childList:true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});

  /* ── перевод всего текста ── */
  /* Сначала встроенный переводчик браузера (Chrome): он работает на самом компьютере. Если его нет — ссылка на Google Переводчик. */
  function translate(text,to,box){
    box.textContent='';if(!text.trim()){box.appendChild(el('p','m','Сначала вставь текст.'));return}
    var card=el('div','glass-card');card.style.cssText='padding:.8rem 1.1rem;margin:.6rem 0;white-space:pre-wrap;line-height:1.6';box.appendChild(card);
    function google(why){card.textContent=why+' ';
      var long=text.length>4500,a=el('a','dx-b',long?'Скопировать текст и открыть Google Переводчик':'Открыть перевод в Google Переводчике');
      a.href='https://translate.google.com/?sl='+lang+'&tl='+to+'&op=translate'+(long?'':'&text='+encodeURIComponent(text));a.target='_blank';a.rel='noopener noreferrer';
      if(long)a.onclick=function(){CP.copy(text,function(){})};
      card.appendChild(a);card.appendChild(el('div','m','Текст уйдёт в Google.'+(long?' Он длинный: вставь его там (Cmd+V), возможно по частям.':'')))}
    if(!('Translator' in window))return google('В этом браузере нет встроенного переводчика.');
    card.textContent='Перевожу…';
    window.Translator.create({sourceLanguage:lang,targetLanguage:to,monitor:function(m){m.addEventListener('downloadprogress',function(e){card.textContent='Браузер скачивает переводчик: '+Math.round(e.loaded*100)+'%'})}})
      .then(function(tr){var lines=text.split('\n'),done=[];
        return lines.reduce(function(p,line){return p.then(function(){return line.trim()?tr.translate(line):''}).then(function(x){done.push(x);card.textContent=done.join('\n')})},Promise.resolve())
          .then(function(){var full=done.join('\n');card.textContent=full+'\n';
            var c=btn('Скопировать перевод',function(){CP.copy(full,function(){c.textContent='✓ Скопировано'})},card,'dx-b')})})
      .catch(function(){google('Встроенный переводчик не сработал.')})}

  /* ── скрыть перевод ── */
  var hide=0,HL=['🙈 Скрыть перевод','👀 Скрыт перевод · ещё раз: слово','👀 Скрыто слово · показать всё'];
  var hb=btn(HL[0],function(){hide=(hide+1)%3;var c=document.body.classList;c.toggle('hidetr',hide===1);c.toggle('hidew',hide===2);
    hb.classList.toggle('on',!!hide);hb.textContent=HL[hide];hb.title=HL[hide];
    [].forEach.call(list.querySelectorAll('.shown'),function(x){x.classList.remove('shown')})},row);
  list.addEventListener('click',function(e){if(!hide||e.target.closest('button,input,summary,a'))return;
    var c=e.target.closest(hide===1?'.wd>div:nth-child(2),.lr>div[lang]+div,.sr>.m':'.wd>div:first-child,.lr>div[lang],.sr>div[lang]');if(c)c.classList.toggle('shown')});

  /* ── несколько слов сразу ── */
  var bar=el('div','dx-bar'),num=el('span');bar.hidden=true;bar.appendChild(num);document.body.appendChild(bar);
  var cb=btn('Скопировать',function(){if(!CP.size()){cb.textContent='Сначала поставь галочки ☑';setTimeout(function(){cb.textContent='Скопировать'},2000);return}CP.copy(CP.all(),function(){cb.textContent='✓ Скопировано';setTimeout(function(){cb.textContent='Скопировать'},1500)})},bar);
  var fold=btn('📂 В папку',function(){var k=[].map.call(list.querySelectorAll('.wd'),function(c){var b=c.querySelector('.cp-sel:checked'),f=c.querySelector('.fd');return b&&f?f.dataset.k:null}).filter(Boolean);
    if(!k.length){fold.textContent='Сначала поставь галочки ☑';setTimeout(function(){fold.textContent='📂 В папку'},2000);return}window.FOLDERS.pick(fold,k)},bar);
  btn('🧩 Тренировать',function(){var k=[].map.call(list.querySelectorAll('.wd'),function(c){var b=c.querySelector('.cp-sel:checked'),f=c.querySelector('.fd');return b&&f?f.dataset.k:null}).filter(Boolean);if(k.length)window.FOLDERS.train(k)},bar);
  btn('Очистить',function(){CP.clear()},bar);
  var sb=btn('📑 Выбрать несколько',function(){var on=document.body.classList.toggle('selmode');sb.classList.toggle('on',on);bar.hidden=!on;if(!on){CP.clear();return}
    /* на пустой странице выбирать нечего — показываем случайные слова */
    if(!list.querySelector('.wd,.lr,.sr')){var r=tabs.querySelector('[data-t="r"]');if(r)r.click()}},row);
  function count(){num.textContent='Выбрано: '+CP.size()}
  document.addEventListener('cp-pick',count);count();

  /* ── наверх ── */
  var up=el('button','dx-up','↑');up.title='Наверх, к поиску';up.setAttribute('aria-label','Наверх');up.hidden=true;document.body.appendChild(up);
  up.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
  window.addEventListener('scroll',function(){up.hidden=window.scrollY<600},{passive:true});
})();
