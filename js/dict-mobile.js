/* Телефон (узкий экран): компактный верх, одна строка вкладок, значки справа, фильтр снизу, крупные ответы, свайпы.
   Подключать после dict-ui.js. */
(function(){
  var list=document.getElementById('list'),dock=document.querySelector('.ui-dock');if(!list||!dock)return;
  var narrow=window.matchMedia('(max-width:700px)');
  var st=document.createElement('style');
  st.textContent='.sw-t{position:fixed;left:50%;transform:translateX(-50%);bottom:5rem;z-index:75;background:#161628;border:1px solid rgba(121,184,255,.45);border-radius:999px;padding:.5rem 1.1rem;color:#fff;white-space:nowrap}.sw-t[hidden]{display:none}'
  +'@media(max-width:700px){'
  /* 1. верх в одну строку: меню сайта и большой заголовок убраны, крошки ведут назад */
  +'.navbar{display:none!important}.page-content{padding-top:.4rem!important}.page-content .breadcrumbs{margin:0 0 .2rem;padding:.2rem 0;font-size:.8rem}'
  +'.page-content .page-header{padding-top:0!important;margin:0!important}.page-content .page-header h1{font-size:1.15rem;margin:0}.page-content .page-header p{font-size:.78rem;margin:.1rem 0 0}'
  /* 2. разделы только снизу */
  +'.ui-nav{display:none}.ui-dock button{border-radius:12px}.ui-dock button.on{background:rgba(121,184,255,.24);font-weight:700}'
  /* 3. вкладки одной строкой, листаются пальцем */
  +'.ui-pane,.ui-pane #tabs{flex-wrap:nowrap}.ui-pane{overflow-x:auto;scrollbar-width:none;margin-bottom:.5rem}.ui-pane::-webkit-scrollbar{display:none}.ui-pane>*,.ui-pane #tabs>*{flex:none;white-space:nowrap}'
  /* 4. значки в правый угол карточки */
  +'#list .wd{position:relative;touch-action:pan-y;padding-right:2.6rem}#list .wd .cp,#list .wd .fd{position:absolute;right:.1rem;margin:0;padding:.35rem}#list .wd .cp{top:.3rem}#list .wd .fd{top:2.3rem}#list .fl .wd .cp,#list .fl .wd .fd{position:static}'
  /* 5. фильтр выезжает снизу */
  +'.ui-pop{position:fixed;left:0;right:0;top:auto;bottom:4.2rem;width:auto;max-height:70vh;overflow:auto;border-radius:20px 20px 0 0;padding:1rem}.ui-pop .rvb{padding:.6rem 1rem}'
  /* 6. крупные ответы внизу */
  +'.gp-top{margin-top:.3rem}.gp-seg{grid-template-columns:1fr 1fr!important}.gp-seg button{padding:.45rem;font-size:.82rem}'
  +'.gp{display:flex;flex-direction:column;min-height:calc(100vh - 20rem);padding:1rem .8rem}.gp .gp-o{grid-template-columns:1fr 1fr}.gp-top{scroll-margin-top:4.5rem}.gp>*{flex:none}.gp>.gp-o,.gp>.gp-pairs,.gp>.gp-bank{margin-top:auto}.gp-bank{min-height:0}.gp>.gp-pairs~.gp-a,.gp>.gp-o~*{margin-bottom:0}'
  +'.gp-o button{min-height:4.2rem;font-size:1.05rem;overflow-wrap:anywhere;padding:.4rem}.gp-p{min-height:3.8rem}.gp-w{padding:.75rem 1.1rem;font-size:1.05rem}.gp-a button{min-height:3rem}'
  +'}';
  document.head.appendChild(st);

  /* разделы внизу: вместо «Поиск / Тренировка / Папки» — те же три, что сверху, с подсветкой */
  var navs=document.querySelectorAll('.ui-nav button'),items=dock.children;
  items[0].lastChild.textContent='Слова';items[0].firstChild.textContent='📖';items[2].lastChild.textContent='Моё';
  function mark(){[].forEach.call(items,function(b,i){b.classList.toggle('on',!!navs[i]&&navs[i].classList.contains('on'))})}
  [].forEach.call(navs,function(n){new MutationObserver(mark).observe(n,{attributes:true})});mark();

  /* начали упражнение — сразу прокручиваем к нему */
  [].forEach.call(document.querySelectorAll('.ui-pane>button'),function(b){b.addEventListener('click',function(){
    if(!narrow.matches)return;setTimeout(function(){var g=list.querySelector('.gp-top,.gp');if(g)g.scrollIntoView({block:'start'})},50)})});

  /* 7. свайп по слову: вправо — в папку, влево — в «Учить» */
  var toast=document.createElement('div'),tt;toast.className='sw-t';toast.hidden=true;toast.setAttribute('role','status');document.body.appendChild(toast);
  function say(x){toast.textContent=x;toast.hidden=false;clearTimeout(tt);tt=setTimeout(function(){toast.hidden=true},1600)}
  var card,x0,y0,dx,drag;
  function reset(){if(card){card.style.transform='';card.style.transition='transform .2s'}card=null}
  list.addEventListener('touchstart',function(e){reset();var c=e.target.closest('.wd');
    if(!c||c.closest('.fl')||e.touches.length!==1||e.target.closest('button,input,a,summary'))return;
    card=c;x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;drag=false;c.style.transition='none'},{passive:true});
  list.addEventListener('touchmove',function(e){if(!card)return;var x=e.touches[0].clientX-x0,y=e.touches[0].clientY-y0;
    if(!drag){if(Math.abs(y)>12&&Math.abs(y)>Math.abs(x))return reset();if(Math.abs(x)<14||Math.abs(x)<2*Math.abs(y))return;drag=true}
    dx=Math.max(-110,Math.min(110,x));card.style.transform='translateX('+dx+'px)'},{passive:true});
  list.addEventListener('touchend',function(e){var c=card,d=dx,was=drag;reset();if(!c||!was||Math.abs(d)<70)return;e.preventDefault();
    if(d>0){var f=c.querySelector('.fd');if(f)setTimeout(function(){f.click()},0)}
    else{var l=c.querySelector('[data-rv]');if(l){l.click();say(l.classList.contains('on')?'✓ Добавлено в «Учить»':'Убрано из «Учить»')}}});
  list.addEventListener('touchcancel',reset);
})();

/* телефон: фильтры в несколько строк, длинные слова не вылезают из кнопок, стрелка не закрывает список */
(function(){var st=document.createElement('style');st.textContent='@media(max-width:700px){.ui-pane:not(.bt-col){flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;max-width:100%;min-width:0;padding-bottom:.2rem;padding-right:2.5rem;-webkit-mask-image:linear-gradient(90deg,#000 82%,transparent);mask-image:linear-gradient(90deg,#000 82%,transparent)}.ui-pane:not(.bt-col) #tabs{display:contents!important}.ui-pane:not(.bt-col)>*,.ui-pane:not(.bt-col) #tabs>*{flex:0 0 auto!important;white-space:nowrap;touch-action:pan-x pan-y}.gp-pairs{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}.gp-p,.gp-o button{height:auto!important;overflow-wrap:anywhere;hyphens:auto}.dx-up{width:2.4rem!important;height:2.4rem!important;opacity:.75;right:.3rem!important}}';document.head.appendChild(st)})();
/* телефон: панель выбранных слов переносится на две строки, а не уезжает за края */
(function(){var st=document.createElement('style');st.textContent='@media(max-width:700px){.dx-bar{left:.5rem!important;right:.5rem!important;transform:none!important;width:auto!important;box-sizing:border-box;flex-wrap:wrap;justify-content:center;gap:.4rem}.dx-bar[hidden]{display:none!important}.dx-bar>span{width:100%;text-align:center}}';document.head.appendChild(st)})();
/* чтобы кнопки не лагали: в словаре без размытия под карточками и без вечных фоновых анимаций */
(function(){var st=document.createElement('style');st.textContent='*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;animation-iteration-count:1!important}button,summary{touch-action:manipulation;transition:background-color .1s,border-color .1s!important}';document.head.appendChild(st)})();
