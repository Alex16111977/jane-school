/* «📁 Моё → 🎧 Озвучить мои слова»: слова из папки звучат по кругу 5–60 минут (слово, перевод, пример).
   Записи заранее сделаны на Mac (tools/gen-word-audio.mjs), браузер склеивает их сам. */
(function(){
  var my=document.querySelectorAll('.ui-pane')[2],list=document.getElementById('list'),cnt=document.getElementById('cnt');
  if(!my||!list||typeof W==='undefined')return;
  var en=!!window.EW,L=window.DICT_LANG||(en?'en':'de'),ready=false;
  /* записи лежат в отдельной папке рядом с сайтом (отдельный репозиторий) */
  var BASE='../jane-school-audio/';
  var st=document.createElement('style');st.textContent='.vo{max-width:640px;margin:0 auto;padding:1.1rem 1.2rem}.vo select,.vo button,.vo a.dl{display:inline-block;margin:.3rem .3rem .3rem 0;padding:.6rem 1rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:#1d1d33;color:#fff;font:inherit;cursor:pointer;text-decoration:none}.vo button.cur{background:rgba(121,184,255,.4)}.vo .words{max-height:15rem;overflow:auto;margin:.3rem 0}.vo .words label{display:block;padding:.25rem 0}'
   +'.vo-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:.8rem;z-index:70;width:min(34rem,calc(100% - 1rem));box-sizing:border-box;padding:.6rem .8rem;border-radius:18px;background:#161628;border:1px solid rgba(121,184,255,.5);color:#fff}.vo-dock audio{width:100%;margin-top:.4rem}.vo-dock .x{float:right;border:0;background:none;color:#fff;font-size:1.2rem;cursor:pointer}';
  document.head.appendChild(st);
  function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function pick(key,opts,def){var s=el('select');opts.forEach(function(o){var e=el('option','',o[1]);e.value=o[0];s.appendChild(e)});if(key){s.value=localStorage.getItem(key)||def;s.onchange=function(){localStorage.setItem(key,s.value)}}return s}
  /* каталог готовых записей (его создаёт tools/gen-word-audio.mjs) */
  function catalogue(done){if(ready)return done();var sc=document.createElement('script');sc.src=BASE+'voice-words-'+L+'.js?t='+Date.now();sc.onload=sc.onerror=function(){ready=true;done()};document.head.appendChild(sc)}
  function sources(){var f=read(L+'_folders'),r=[];Object.keys(f).forEach(function(n){if(f[n].length)r.push(['📂 '+n,f[n]])});
    var rv=Object.keys(read('review_'+L));if(rv.length)r.push(['🔁 На повторении',rv]);
    if(r.length>1){var all={};r.forEach(function(x){x[1].forEach(function(k){all[k]=1})});r.unshift(['⭐ Все мои слова',Object.keys(all)])}
    var done=Object.keys(window.VOICE_WORDS||{});if(done.length)r.push(['🎙 Уже озвученные слова',done]);
    return r}

  var dock,urls=[],job=0;
  function stop(){job++;if(dock)dock.remove();dock=null;urls.forEach(URL.revokeObjectURL);urls=[]}
  function get(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){return new Uint8Array(b)})}
  /* файлы с постоянным битрейтом без заголовков склеиваются просто подряд */
  function start(keys,minutes,pause,title,note){stop();var mine=job,V=window.VOICE_WORDS||{},bps=window.VOICE_BPS,total=minutes*60;
    var have=keys.filter(function(k){return V[k]}),miss=keys.filter(function(k){return !V[k]});
    note.textContent='';if(miss.length){var d=el('details');d.open=miss.length<=12;d.appendChild(el('summary','','Ещё не озвучено, пропущены: '+miss.length));d.appendChild(el('p','m',miss.join(', ')));note.appendChild(d)}
    if(!have.length){note.insertBefore(el('p','','Для этих слов пока нет записей.'),note.firstChild);return}
    have.sort(function(){return Math.random()-.5});
    var use=[],sec=0;for(var i=0;i<have.length&&sec<total;i++){use.push(have[i]);sec+=(V[have[i]][1]+V[have[i]][2])/bps+3*pause}
    dock=el('div','vo-dock');var x=el('button','x','✕');x.title='Закрыть';x.onclick=stop;var info=el('div','','Скачиваю…');dock.appendChild(x);dock.appendChild(info);document.body.appendChild(dock);
    var clips=[],n=0;
    function load(){if(n>=use.length)return Promise.resolve();var part=use.slice(n,n+6),at=n;n+=6;
      return Promise.all(part.map(function(k,i){return get(BASE+L+'/'+V[k][0]+'.mp3').then(function(b){clips[at+i]=b})})).then(function(){if(mine===job)info.textContent='Скачиваю… '+Math.min(n,use.length)+' из '+use.length;return load()})}
    get(BASE+'silence.mp3').then(function(silence){return load().then(function(){if(mine!==job)return;
      var parts=[],t=0,step=silence.length/bps;
      function add(b){parts.push(b);t+=b.length/bps}
      function quiet(sec){for(var j=Math.round(sec/step);j>0;j--)add(silence)}
      /* слово → пауза → перевод → пауза → ещё раз слово */
      for(var i=0;t<total;i++){var c=clips[i%clips.length],cut=V[use[i%clips.length]][1],de=c.subarray(0,cut);add(de);quiet(pause);add(c.subarray(cut));quiet(pause);add(de);quiet(pause)}
      var url=URL.createObjectURL(new Blob(parts,{type:'audio/mpeg'}));urls.push(url);
      var m=Math.round(t/60);info.textContent=title+' · '+m+' мин · слов: '+use.length;
      var a=el('audio');a.controls=true;a.src=url;dock.appendChild(a);
      var dl=el('a','dl','⬇️ Скачать mp3');dl.href=url;dl.download='moi-slova-'+m+'min.mp3';dock.appendChild(dl);
      if(navigator.mediaSession&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:title,artist:'Мои слова'});
      a.play().catch(function(){info.textContent+=' · нажми ▶'})})})
    .catch(function(){if(mine===job)info.textContent=location.protocol==='file:'?'Открой сайт по интернет-адресу: из файла на компьютере браузер не даёт склеивать звук.':'Не получилось скачать записи. Проверь интернет.'})}

  function screen(){list.textContent='';cnt.textContent='Озвучить мои слова';
    var card=el('div','vo glass-card');list.appendChild(card);card.appendChild(el('p','m','Загружаю список записей…'));
    catalogue(function(){card.textContent='';var src=sources();
      if(!src.length){card.appendChild(el('p','m','Пока нет слов в папках и нет записей.'));return}
      card.appendChild(el('b','','1. Что слушать'));
      var sel=pick(null,src.map(function(s,i){return [i,s[0]+' · '+s[1].length]}));
      var one=el('details');one.appendChild(el('summary','','Выбрать отдельные слова'));var box=el('div','words');one.appendChild(box);
      /* в большом списке показываем первые 200 слов, остальные находит поиск; отмеченные не теряются */
      var chosen={},q=el('input');q.type='search';q.placeholder='Найти слово в списке';one.insertBefore(q,box);
      function fill(){box.textContent='';var t=q.value.trim().toLowerCase();
        src[sel.value][1].filter(function(k){return !t||k.toLowerCase().indexOf(t)>=0}).slice(0,200).forEach(function(k){var l=el('label'),c=el('input');c.type='checkbox';c.value=k;c.checked=!!chosen[k];c.onchange=function(){if(c.checked)chosen[k]=1;else delete chosen[k]};l.appendChild(c);l.appendChild(document.createTextNode(' '+k));if(!(window.VOICE_WORDS||{})[k])l.appendChild(el('small','m',' · ещё не озвучено'));box.appendChild(l)})}
      q.oninput=fill;sel.onchange=function(){chosen={};q.value='';fill()};fill();var p=el('p');p.appendChild(sel);card.appendChild(p);card.appendChild(one);
      card.appendChild(el('b','','2. Сколько минут'));var row=el('p');card.appendChild(row);var min=5;
      [5,15,30,60].forEach(function(m){var b=el('button',m===5?'cur':'',m+' мин');b.onclick=function(){min=m;[].forEach.call(row.children,function(x){x.classList.toggle('cur',x===b)})};row.appendChild(b)});
      var pa=pick('voice_pause',[['1','Паузы: короткие'],['2','Паузы: побольше'],['3.5','Паузы: длинные, чтобы повторить']],'2');card.appendChild(pa);
      var go=el('button','','🎧 Слушать'),note=el('div');card.appendChild(go);card.appendChild(note);
      go.onclick=function(){var own=Object.keys(chosen);
        start(own.length?own:src[sel.value][1],min,+pa.value,own.length?'Выбранные слова':src[sel.value][0],note)}})}
  var b=el('button','rvb','🎧 Озвучить мои слова');b.onclick=screen;my.appendChild(b);
})();
