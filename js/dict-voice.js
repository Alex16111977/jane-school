/* «📁 Моё → 🎧 Озвучить мои слова»: слова из папки звучат по кругу 5–60 минут (слово, перевод, пример).
   Озвучивает помощник на этом Mac (файл «Озвучка.command», tools/voice-server.py). */
(function(){
  var my=document.querySelectorAll('.ui-pane')[2],list=document.getElementById('list'),cnt=document.getElementById('cnt');
  if(!my||!list||typeof W==='undefined')return;
  var en=!!window.EW,L=en?'en':'de',API='http://127.0.0.1:8791';
  var VOICES=en?[['af_heart','женский (США)'],['bf_emma','женский (Британия)'],['am_michael','мужской (США)']]:[['victoria','женский'],['martin','мужской']];
  function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  var st=el('style');st.textContent='.vo{max-width:640px;margin:0 auto;padding:1.1rem 1.2rem}.vo select,.vo button{margin:.3rem .3rem .3rem 0;padding:.6rem 1rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:#1d1d33;color:#fff;font:inherit;cursor:pointer}.vo button.cur{background:rgba(121,184,255,.4)}'
   +'.vo-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:.8rem;z-index:70;width:min(34rem,calc(100% - 1rem));box-sizing:border-box;display:flex;gap:.5rem;align-items:center;padding:.6rem .8rem;border-radius:18px;background:#161628;border:1px solid rgba(121,184,255,.5);color:#fff}.vo-dock>div{flex:1;min-width:0;line-height:1.3}.vo-dock button{border:0;border-radius:50%;width:2.4rem;height:2.4rem;background:rgba(121,184,255,.2);color:#fff;font-size:1.1rem;cursor:pointer}';
  document.head.appendChild(st);

  var BY;function find(k){if(!BY){BY=new Map();W.forEach(function(w){BY.set(en?w.en:w.de,w)})}return BY.get(k)}
  var SHORT=[['Akk', 'Akkusativ'], ['Dat', 'Dativ'], ['Gen', 'Genitiv'], ['Nom', 'Nominativ'], ['Pl', 'Plural'], ['Sg', 'Singular'], ['Präp', 'Präposition'], ['Adj', 'Adjektiv'], ['Adv', 'Adverb'], ['ugs', 'umgangssprachlich'], ['usw', 'und so weiter'], ['bzw', 'beziehungsweise'], ['ggf', 'gegebenenfalls'], ['evtl', 'eventuell'], ['jmdn', 'jemanden'], ['jmdm', 'jemandem'], ['jmds', 'jemandes'], ['jmd', 'jemand'], ['jdn', 'jemanden'], ['jdm', 'jemandem'], ['jds', 'jemandes'], ['etw', 'etwas'], ['sth', 'something'], ['sb', 'somebody'], ['smb', 'somebody'], ['smth', 'something']];
  function say(s){s=String(s||'').replace(/z\. ?B\./g,'zum Beispiel').replace(/d\. ?h\./g,'das heißt').replace(/\+ ?A(?![\p{L}])/gu,' plus Akkusativ').replace(/\+ ?D(?![\p{L}])/gu,' plus Dativ').replace(/\+ ?G(?![\p{L}])/gu,' plus Genitiv');
    /* сокращения читаются целыми словами */
    SHORT.forEach(function(p){s=s.replace(new RegExp('(?<![\\p{L}])'+p[0]+(p[0].length<3&&p[0]!=='sb'?'\\.':'\\.?(?![\\p{L}])'),'gu'),p[1])});
    return s.replace(/ \+ /g,' plus ').replace(/<[^>]*>/g,' ').replace(/\[[^\]]*\]/g,' ').replace(/[()«»„“"]/g,' ').replace(/\s*[·\/|;]\s*/g,', ').replace(/→/g,', ').replace(/\s+/g,' ').replace(/ ,/g,',').trim()}
  /* «das Wort, ¨er / -e» → das Wort */
  function head(k){return say(en?k:String(k).split(/, (?=[-¨–])/)[0])}
  function sources(){var f=read(L+'_folders'),r=[];Object.keys(f).forEach(function(n){if(f[n].length)r.push(['📂 '+n,f[n]])});
    var rv=Object.keys(read('review_'+L));if(rv.length)r.push(['🔁 На повторении',rv]);
    if(r.length>1){var all={};r.forEach(function(x){x[1].forEach(function(k){all[k]=1})});r.unshift(['⭐ Все мои слова',Object.keys(all)])}
    return r}
  /* читается всё, что написано на карточке: слово, формы, переводы, сочетания, объяснение, пример, ещё раз слово */
  function parts(k,voice){var w=find(k),word={lang:L,voice:voice,text:head(k)},r=[word];
    function add(lang,v,text){text=say(text);if(!text||text==='—')return;
      if(lang!=='ua'&&/[а-яёіїє]/i.test(text))return; /* кириллицу немецким и английским голосом не читаем */
      r.push({lang:lang,voice:v,text:text})}
    if(w){var g=window;
      if(en){var key=String(w.en).trim().replace(/^to /,''),E=g.EF||{v:{},n:{}};add(L,voice,/^to /.test(w.en)?E.v[key]:E.n[key]);
        add('ua','holos-26',w.uk);add('de','victoria',w.de);add(L,voice,w.col);add(L,voice,w.def);add(L,voice,(g.DEFS||{})[w.en])}
      else{var n=(g.NOTES||{})[w.de]||[];add(L,voice,(g.DF||{})[w.de]);add('ua','holos-26',w.ru);add('en','af_heart',w.en);
        add(L,voice,n[0]);add(L,voice,(g.VERBS||{})[w.de]);add(L,voice,(g.DEFS||{})[w.de])}
      add(L,voice,w.ex);if(r.length>1)r.push(word)}
    return {items:r}}

  /* один сплошной файл: играет и с погасшим экраном, его можно скачать на телефон */
  var dock,info,audio,busy=0;
  function stop(){busy++;if(audio){audio.pause();audio=null}if(dock)dock.remove();dock=null}
  function start(keys,minutes,voice,title,speed,pause){stop();var mine=busy;
    dock=el('div','vo-dock');var box=el('div');info=el('div','','Озвучиваю '+minutes+' минут… новые слова готовятся несколько минут');box.appendChild(info);dock.appendChild(box);
    var x=el('button','','✕');x.title='Закрыть';x.onclick=stop;dock.appendChild(x);document.body.appendChild(dock);
    var words=keys.slice().sort(function(){return Math.random()-.5}).slice(0,600).map(function(k){return parts(k,voice).items});
    fetch(API+'/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({minutes:minutes,words:words,speed:speed,pause:pause})})
      .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){if(mine!==busy)return;var url=API+'/track/'+d.file;
        info.textContent=title+' · '+minutes+' мин ';var a=el('a','','⬇️ Скачать');a.href=url+'?dl=1';a.style.color='#7dd3fc';info.appendChild(a);
        audio=el('audio');audio.controls=true;audio.src=url;audio.style.cssText='width:100%;margin-top:.4rem';box.appendChild(audio);
        if(navigator.mediaSession&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:title,artist:'Мои слова'});
        audio.play().catch(function(){info.insertBefore(document.createTextNode('Нажми ▶ · '),info.firstChild)})})
      .catch(function(){if(mine===busy)info.textContent='Ошибка озвучки. Посмотри на окно помощника.'})}

  function screen(){list.textContent='';cnt.textContent='Озвучить мои слова';
    var card=el('div','vo glass-card');list.appendChild(card);var src=sources();
    if(!src.length){card.appendChild(el('p','m','Пока нет слов в папках. Добавь слова в папку и вернись сюда.'));return}
    card.appendChild(el('b','','1. Что слушать'));var sel=el('select');src.forEach(function(s,i){var o=el('option','',s[0]+' · '+s[1].length);o.value=i;sel.appendChild(o)});
    var vs=el('select');VOICES.forEach(function(v){var o=el('option','','Голос: '+v[1]);o.value=v[0];vs.appendChild(o)});
    function pick(key,opts,def){var s=el('select'),v=localStorage.getItem(key)||def;opts.forEach(function(o){var e=el('option','',o[1]);e.value=o[0];s.appendChild(e)});s.value=v;s.onchange=function(){localStorage.setItem(key,s.value)};return s}
    var sp=pick('voice_speed',[['1','Темп: обычный'],['0.85','Темп: медленнее'],['0.7','Темп: совсем медленно']],'0.85');
    var pa=pick('voice_pause',[['1','Паузы: короткие'],['2','Паузы: побольше'],['3.5','Паузы: длинные, чтобы повторить']],'2');
    var p=el('p');[sel,vs,sp,pa].forEach(function(x){p.appendChild(x)});card.appendChild(p);
    card.appendChild(el('b','','2. Сколько минут'));var row=el('p');card.appendChild(row);var min=5;
    [5,15,30,60].forEach(function(m){var b=el('button',m===5?'cur':'',m+' мин');b.onclick=function(){min=m;[].forEach.call(row.children,function(x){x.classList.toggle('cur',x===b)})};row.appendChild(b)});
    var go=el('button','','🎧 Озвучить'),msg=el('p','m','Читается всё с карточки: слово, формы, перевод по-украински и второй язык, сочетания, объяснение, пример, ещё раз слово.');
    go.onclick=function(){var keys=src[sel.value][1],title=src[sel.value][0];
      fetch(API+'/ping').then(function(r){if(!r.ok)throw 0;msg.textContent='Плеер внизу страницы. Можно листать дальше и гасить экран.';start(keys,min,vs.value,title,+sp.value,+pa.value)})
       .catch(function(){msg.textContent='❌ Помощник не запущен. Открой папку сайта (jane-school) и дважды щёлкни по файлу «Озвучка.command», потом нажми ещё раз. Работает только на твоём Mac.'})};
    card.appendChild(go);card.appendChild(msg)}
  var b=el('button','rvb','🎧 Озвучить мои слова');b.onclick=screen;my.appendChild(b);
})();
