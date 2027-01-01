/* Меньше кнопок и понятнее подписи. Только переставляет и переименовывает готовые кнопки. Подключать после dict-ui.js и dict-assoc.js. */
(function(){
  var panes=document.querySelectorAll('.ui-pane'),navs=document.querySelectorAll('.ui-nav button'),tabs=document.getElementById('tabs'),cnt=document.getElementById('cnt');
  if(panes.length<3||!tabs)return;
  var words=panes[0],train=panes[1],my=panes[2];
  function find(box,re){return [].filter.call(box.children,function(b){return re.test(b.textContent)})[0]}
  var st=document.createElement('style');
  st.textContent='.ui-pane.bt-col:not([hidden]){display:grid;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));gap:.5rem;overflow:visible}.bt-col>.rvb{text-align:left;border-radius:14px;padding:.7rem .9rem;font-size:.95rem;white-space:normal}.bt-col>.rvb::after{content:attr(data-d);display:block;font-size:.76rem;opacity:.6;margin-top:.15rem}'
   +'.bt-off{display:none!important}#list .wd>div:has(>[data-rv]){display:none!important}#list .wd:has([data-rv].on) .fd{opacity:1;filter:none}';
  document.head.appendChild(st);

  /* 1–2. тренировка: одна кнопка на все режимы и пояснения под каждой */
  var gap=find(train,/Вставь слово/),build=find(train,/Собери/),match=find(train,/Найди пары/);
  if(gap){var all=document.createElement('button');all.type='button';all.className='rvb';all.textContent='🧩 Тренировать слова';
    all.onclick=function(){var m;try{m=localStorage.getItem('quiz_mode')}catch(e){}(m==='build'&&build||m==='match'&&match||gap).click()};
    train.insertBefore(all,train.firstChild);[gap,build,match].forEach(function(b){if(b)b.classList.add('bt-off')})}
  var D=[[/Тренировать/,'выбрать, написать, собрать или найти пары'],[/Повторить сегодня/,'слова, которые пора вспомнить'],[/глагол/,'eine Entscheidung → treffen'],[/История/,'рассказ из твоих слов'],[/Ассоциации/,'зацепка, чтобы запомнить']];
  if(window.EW)D[2][1]=window.DICT_LANG==='ko'?'사진을 → 찍다':'make a mistake, do homework';
  [].forEach.call(train.children,function(b){D.forEach(function(d){if(d[0].test(b.textContent))b.setAttribute('data-d',d[1])})});
  train.classList.add('bt-col');

  /* 3. инструменты списка — рядом со списком */
  [find(my,/перевод/),find(my,/Выбрать/)].forEach(function(b){if(b)words.appendChild(b)});

  /* 4. «Моё» сразу показывает папки */
  var folders=find(my,/папки/);
  if(folders){folders.classList.add('bt-off');my.style.margin='0';if(navs[2])navs[2].addEventListener('click',function(){folders.click()})}
  /* при переходе в «Слова» убираем прошлое упражнение */
  if(navs[0])navs[0].addEventListener('click',function(){if(/^Мои папки/.test(cnt.textContent)||document.querySelector('#list :is(.gp,.hs,.rv)')){var a=tabs.querySelector('button.on');if(a&&a.dataset.t==='p')a=null;(a||tabs.querySelector('[data-t="all"]')).click()}});

  /* 6. короткие подписи вкладок */
  var SHORT=[[/Частые на сайте/,'Частые'],[/Видео и песни/,'Из видео'],[/Все по темам/,'Темы'],[/Живая речь/,'Разговорный'],[/^Всё/,'🏠 Начало']];
  [].forEach.call(tabs.querySelectorAll('button'),function(b){if(b.dataset.t==='p')return;var t=b.textContent.replace(/\s*·\s*\d+\s*$/,'');SHORT.forEach(function(s){t=t.replace(s[0],s[1])});b.textContent=t});

  /* ── мелкие удобства ── */
  var list=document.getElementById('list');
  var st2=document.createElement('style');
  st2.textContent='.ui-f{width:auto!important;min-width:3.1rem;padding:0 .7rem}.ui-f.lv{border-color:#fcd34d!important;color:#fde68a!important;font-size:1rem!important;font-weight:700}'
   +'.bt-bar{display:flex;gap:.4rem;justify-content:flex-end;align-items:center;margin:0 0 .4rem}.bt-bar .bt-back{margin-right:auto;display:none}.bt-bar:has(+#list :is(.gp,.hs,.rv)) .bt-back{display:inline-block}'
   +'.bt-bar>.bt-ic{display:none;width:2.4rem;height:2.4rem;padding:0;margin:0;font-size:0}.bt-bar:has(+#list :is(.wd,.lr,.sr))>.bt-ic,.bt-bar>.bt-ic.on{display:inline-block}.bt-ic::before{font-size:1.05rem}.bt-hide::before{content:"🙈"}.bt-hide.on::before{content:"👀"}.bt-sel::before{content:"📑"}.bt-bar>.bt-hide.on{width:auto;padding:0 .8rem;font-size:.82rem}.bt-bar>.bt-hide.on::before{content:none}'
   +'.bt-main{background:linear-gradient(90deg,rgba(94,234,212,.3),rgba(121,184,255,.35))!important;border-color:rgba(121,184,255,.8)!important;font-weight:700}.ui-pane #tabs~.bt-main{background:none!important;border-style:dashed!important}.wd [data-k].fd,.wd button{font-size:1.05rem}.bt-dim{opacity:.45}';
  document.head.appendChild(st2);

  /* 1. выбранный уровень виден на кнопке фильтра */
  var fb=document.querySelector('.ui-f');
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-l]');if(!b||!fb)return;var l=b.getAttribute('data-l');fb.textContent=l?'⚙ '+l:'⚙';fb.classList.toggle('lv',!!l)},true);

  /* 2 и 4. полоска над списком: «Назад» из упражнения и два значка для списка слов */
  var bar=document.createElement('div');bar.className='bt-bar';list.parentNode.insertBefore(bar,list);
  var back=document.createElement('button');back.type='button';back.className='rvb bt-back';back.textContent='← Назад';bar.appendChild(back);
  back.onclick=function(){var all=tabs.querySelector('[data-t="all"]');if(all)all.click();if(navs[1])navs[1].click();window.scrollTo(0,0)};
  [[/перевод/,'bt-hide','Скрыть или показать перевод'],[/Выбрать/,'bt-sel','Выбрать несколько слов']].forEach(function(x){var b=find(words,x[0]);if(!b)return;
    b.classList.add('bt-ic',x[1]);b.title=x[2];b.setAttribute('aria-label',x[2]);bar.appendChild(b)});

  /* 3. «Разобрать текст» — действие, а не вкладка */
  var an=find(words,/Разобрать/);if(an)an.classList.add('bt-main');

  /* 5. повторять нечего — кнопка приглушена */
  var rep=find(train,/Повторить сегодня/);
  if(rep){var dim=function(){rep.classList.toggle('bt-dim',rep.textContent.indexOf('·')<0)};new MutationObserver(dim).observe(rep,{childList:true,characterData:true,subtree:true});dim()}

  /* 1. любой список слов можно сразу тренировать */
  var tr=document.createElement('button');tr.type='button';tr.className='rvb bt-main bt-train';bar.insertBefore(tr,back.nextSibling);
  var st3=document.createElement('style');st3.textContent='.bt-bar>.bt-train{display:none;margin-right:auto}.bt-bar:has(+#list .wd):not(:has(+#list :is(.gp,.hs,.rv,.fl,.dx-t)))>.bt-train{display:inline-block}';document.head.appendChild(st3);
  tr.textContent='🧩 Тренировать эти слова';
  tr.onclick=function(){var on=tabs.querySelector('button.on'),t=on&&on.dataset.t,q=document.getElementById('q').value.trim(),set;
    /* «Частые» и «Из видео» берём целиком, а не только первую сотню на экране */
    var id=function(w){return window.EW?w.en:w.de};
    if(!q&&t==='f')set=window.freqWords(LV.words()).map(id);
    else if(!q&&t==='v')set=LV.words().filter(function(w){return (window.MEDIA||{})[id(w)]}).map(id);
    else set=[].map.call(document.querySelectorAll('#list .wd .fd'),function(x){return x.dataset.k});
    if(navs[1])navs[1].click();window.FOLDERS.train(set);window.scrollTo(0,0)};
  function count(){var n=document.querySelectorAll('#list .wd .fd').length,t=(tabs.querySelector('button.on')||{}).dataset;t=t&&t.t;
    var label='🧩 Тренировать эти слова'+(n&&t!=='f'&&t!=='v'?' · '+n:'');if(tr.textContent!==label)tr.textContent=label}
  new MutationObserver(count).observe(list,{childList:true,subtree:true});count();
  /* 3. в «Случайных» нет слов из папок и повторения: их учат в «Моё» */
  var pickNew=window.pickNew,L=window.DICT_LANG||(window.EW?'en':'de');
  function mineKeys(){var mine={};
    try{Object.keys(JSON.parse(localStorage.getItem('review_'+L))||{}).forEach(function(k){mine[k]=1});
      var f=JSON.parse(localStorage.getItem(L+'_folders'))||{};Object.keys(f).forEach(function(x){f[x].forEach(function(k){mine[k]=1})})}catch(e){}
    /* «apprentice / trainee» тоже считается твоим, если в папке есть trainee */
    var parts={};Object.keys(mine).forEach(function(k){variants(k).forEach(function(v){parts[v]=1})});
    return function(k){return mine[k]||variants(k).some(function(v){return parts[v]})}}
  function variants(k){return String(k).toLowerCase().split(' / ').map(function(v){return v.trim()})}
  window.notMine=function(words){var has=mineKeys();return words.filter(function(w){return !has(window.EW?w.en:w.de)})};
  window.pickNew=function(pool,n,lang,key){var has=mineKeys();return pickNew(pool.filter(function(w){return !has(key(w))}),n,lang,key)};
  /* сохранила слово в папку → его карточка сразу уходит из «Случайных», «Тем» и «Из видео» */
  function stamp(){var has=mineKeys();[].forEach.call(list.querySelectorAll('.wd .fd'),function(x){if(!x.dataset.was)x.dataset.was=has(x.dataset.k)?'1':'0'})}
  new MutationObserver(stamp).observe(list,{childList:true,subtree:true});
  function sweep(){var t=(tabs.querySelector('button.on')||{}).dataset,box=document.querySelector('input[type=search]');
    if(!t||!/^[rwv]$/.test(t.t)||(box&&box.value.trim()))return;
    var has=mineKeys();[].forEach.call(list.querySelectorAll('.wd .fd'),function(x){if(x.dataset.was==='0'&&has(x.dataset.k))x.closest('.wd').remove()})}
  ['click','change'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(sweep,60)},true)});
  if((tabs.querySelector('button.on')||{}).dataset&&tabs.querySelector('button.on').dataset.t==='r')window.draw();
})();
