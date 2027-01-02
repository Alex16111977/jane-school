/* Оформление словарей: три раздела, фильтр у поиска, липкий поиск, компактные карточки, панель на телефоне, размер шрифта.
   Только переставляет готовые кнопки — их обработчики остаются в своих файлах. Подключать последним. */
(function(){
  var tabs=document.getElementById('tabs'),list=document.getElementById('list'),q=document.getElementById('q'),menu=document.querySelector('.dx-menu');
  if(!tabs||!list||!q||!menu)return;
  var bar=document.querySelector('.st-bar'),topRow=menu.previousElementSibling,K=window.DICT_LANG||(window.EW?'en':'de');
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}

  var st=el('style');
  st.textContent=
   'html,body{overflow-x:clip!important;overflow-y:visible!important}'
  +'#list .wd:not(.open)>div:has(>[data-rv]:not(.on)){display:none}#list.ui-all .wd>div:has(>[data-rv]){display:block}'
  +'body.page-bg-image>div:first-child>div{background:rgba(10,10,20,.93)!important}'
  +'.st-bar{position:sticky;z-index:45;gap:.5rem;padding:.45rem 0;background:linear-gradient(rgba(12,12,24,.97) 75%,rgba(12,12,24,0))}'
  +'.ui-f{flex:none;align-self:center;width:3.1rem;height:3.1rem;border-radius:.8rem;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font-size:1.2rem;cursor:pointer}.ui-f.on{background:rgba(121,184,255,.22);border-color:#79b8ff}'
  +'.ui-pop{position:absolute;right:0;top:100%;z-index:55;width:min(22rem,100%);box-sizing:border-box;padding:.7rem .9rem;border-radius:16px;background:#161628;border:1px solid rgba(121,184,255,.35);box-shadow:0 14px 34px rgba(0,0,0,.55)}.ui-pop[hidden]{display:none}.ui-pop .ui-h{font-size:.78rem;color:rgba(226,232,240,.55);margin:.3rem 0}.ui-row{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center}'
  +'.ui-nav{display:grid;grid-template-columns:repeat(3,1fr);gap:.3rem;padding:.3rem;margin:.3rem 0 .6rem;border-radius:16px;background:rgba(255,255,255,.06)}.ui-nav button{border:0;border-radius:12px;background:none;color:rgba(226,232,240,.65);font:inherit;padding:.65rem .3rem;cursor:pointer}.ui-nav button.on{background:rgba(121,184,255,.24);color:#fff;font-weight:700}'
  +'.ui-pane{display:flex;gap:.45rem;flex-wrap:wrap;margin:0 0 .8rem}.ui-pane[hidden]{display:none}.ui-pane #tabs{margin:0}.ui-pane>.rvb{margin:0}'
  +'#list .wd{cursor:pointer}#list .wd>.ex{display:none}#list .wd.open>.ex,#list .fl .wd>.ex,#list.ui-all .wd>.ex{display:block}'
  +'#list .wd>div:first-child>b::after{content:" ▾";font-size:.75rem;color:rgba(226,232,240,.35)}#list .wd.open>div:first-child>b::after{content:" ▴"}#list .fl .wd>div:first-child>b::after,#list.ui-all .wd>div:first-child>b::after{content:""}'
  +'.ui-dock{display:none}'
  +'@media(max-width:700px){.ui-dock{display:grid;grid-template-columns:repeat(3,1fr);position:fixed;left:0;right:0;bottom:0;z-index:58;background:#12121f;border-top:1px solid rgba(121,184,255,.3);padding:.3rem .3rem calc(.3rem + env(safe-area-inset-bottom))}'
  +'.ui-dock button{border:0;background:none;color:#fff;font:inherit;font-size:.8rem;padding:.35rem;cursor:pointer}.ui-dock button span{display:block;font-size:1.25rem}'
  +'.dx-bar,.rd-card{bottom:4.6rem!important}.dx-up{bottom:8.6rem!important}#list{padding-bottom:9rem}}';
  document.head.appendChild(st);

  /* ── фильтр: уровень, язык перевода, шрифт, примеры ── */
  var pop=el('div','ui-pop'),fb=el('button','ui-f','⚙');pop.hidden=true;fb.title=K==='ko'?'Уровень, шрифт':K==='en'?'Уровень, перевод, шрифт':'Уровень, шрифт, примеры';fb.setAttribute('aria-label',fb.title);
  bar.appendChild(fb);bar.appendChild(pop);
  function group(title,node){if(!node)return;pop.appendChild(el('div','ui-h',title));node.classList.add('ui-row');node.style.margin='0';pop.appendChild(node)}
  var lv=document.querySelector('[data-l]'),lang=document.querySelector('[data-g]');
  group('Уровень',lv&&lv.parentNode);
  if(lang){var box=lang.parentNode;[].forEach.call(box.querySelectorAll('.m'),function(x){x.remove()});group('Перевод',box)}
  var size=el('div'),zoom=+get('dict_zoom')||1;
  function apply(z){zoom=Math.min(1.5,Math.max(.85,Math.round(z*100)/100));list.style.zoom=zoom;set('dict_zoom',zoom)}
  [['А−',-.1],['А+',.1]].forEach(function(p){var b=el('button','rvb',p[0]);b.onclick=function(){apply(zoom+p[1])};size.appendChild(b)});
  group('Шрифт',size);apply(zoom);
  var ex=el('div'),eb=el('button','rvb');
  function examples(on){list.classList.toggle('ui-all',on);eb.classList.toggle('on',on);eb.textContent=on?'✓ Примеры всегда открыты':'Открывать все примеры';set('dict_examples',on?'1':'0')}
  eb.onclick=function(){examples(!list.classList.contains('ui-all'))};ex.appendChild(eb);group('Карточки',ex);examples(get('dict_examples')==='1');
  fb.onclick=function(){pop.hidden=!pop.hidden;fb.classList.toggle('on',!pop.hidden)};
  document.addEventListener('click',function(e){var p=e.composedPath();if(!pop.hidden&&!p.includes(pop)&&!p.includes(fb)){pop.hidden=true;fb.classList.remove('on')}});

  /* ── три раздела ── */
  var nav=el('div','ui-nav'),panes={},btns={};
  [['words','📖 Слова'],['train','🧩 Тренировка'],['my','📁 Моё']].forEach(function(s){
    var b=el('button','',s[1]);b.onclick=function(){section(s[0])};nav.appendChild(b);btns[s[0]]=b;panes[s[0]]=el('div','ui-pane')});
  bar.parentNode.insertBefore(nav,bar.nextSibling);
  var after=nav;['words','train','my'].forEach(function(k){after.parentNode.insertBefore(panes[k],after.nextSibling);after=panes[k]});
  function section(k){for(var n in panes){panes[n].hidden=n!==k;btns[n].classList.toggle('on',n===k)}}
  panes.words.appendChild(tabs);
  [].slice.call(menu.children).forEach(function(b){var t=b.textContent;
    panes[/Разобрать|Аргументы/.test(t)?'words':/Вставь|Собери|Найди|глагол|Повторить сегодня/.test(t)?'train':'my'].appendChild(b)});
  menu.style.display='none';if(topRow)topRow.style.display='none';
  section('words');
  q.addEventListener('input',function(){section('words')});

  /* ── карточка слова: пример и пояснения открываются по нажатию ── */
  list.addEventListener('click',function(e){var c=e.target.closest('.wd');
    if(!c||c.closest('.fl')||e.target.closest('button,input,a,summary,label')||String(window.getSelection()))return;
    if(document.body.classList.contains('hidetr')&&e.target.closest('.wd>div:nth-child(2)'))return;
    if(document.body.classList.contains('hidew')&&e.target.closest('.wd>div:first-child'))return;
    c.classList.toggle('open')});

  /* ── панель под большим пальцем (телефон) ── */
  var dock=el('div','ui-dock');
  function item(icon,label,fn){var b=el('button','',label);b.insertBefore(el('span','',icon),b.firstChild);b.onclick=fn;dock.appendChild(b)}
  function up(){window.scrollTo({top:0,behavior:'smooth'})}
  item('🔎','Поиск',function(){section('words');q.focus();up()});
  item('🧩','Тренировка',function(){section('train');up()});
  item('📁','Папки',function(){section('my');var b=[].filter.call(panes.my.children,function(x){return /папки/.test(x.textContent)})[0];if(b)b.click();up()});
  document.body.appendChild(dock);

  /* ── помнить, где была: раздел, вкладка или упражнение, строка поиска ── */
  var PK='dict_place_'+K,at;try{at=JSON.parse(get(PK))}catch(e){}at=at||{};
  function keep(){set(PK,JSON.stringify(at))}
  var ACT=/Разобрать текст|Аргументы по темам|Вставь слово|Собери предложение|Найди пары|С каким глаголом|Повторить сегодня|Мои папки/;
  var buttons=[].slice.call(document.querySelectorAll('.ui-pane>button'));
  nav.addEventListener('click',function(){for(var n in panes)if(!panes[n].hidden)at.s=n;keep()});
  buttons.forEach(function(b){var m=b.textContent.match(ACT);if(m)b.addEventListener('click',function(){at.act=m[0];at.s=b.parentNode===panes.train?'train':b.parentNode===panes.my?'my':'words';keep()})});
  /* упражнение могли переключить уже внутри тренировки */
  list.addEventListener('click',function(e){var b=e.target.closest('.gp-seg button');if(!b)return;
    at={s:'train',act:/Собрать/.test(b.textContent)?'Собери предложение':/пары/.test(b.textContent)?'Найди пары':'Вставь слово'};keep()},true);
  tabs.addEventListener('click',function(e){var t=e.target.dataset.t;if(!t||t==='p')return;at={s:'words',tab:t,q:q.value};keep()});
  q.addEventListener('input',function(){at={s:'words',q:q.value};keep()});
  function press(name){var b=buttons.filter(function(x){return x.textContent.indexOf(name)>=0})[0];if(b)b.click()}
  (function(){
    if(/[?&]q=/.test(location.search))return; /* пришли по ссылке с поиском — показываем его */
    var was={s:at.s,act:at.act,tab:at.tab,q:at.q};
    if(was.q){q.value=was.q;var x=document.querySelector('.sbx-x');if(x)x.hidden=false}
    var t=was.tab&&tabs.querySelector('[data-t="'+was.tab+'"]');
    if(t&&was.tab!=='all')t.click();else if(was.q)draw();
    if(was.act)press(was.act);
    if(panes[was.s]){section(was.s);at.s=was.s;keep()}
  })();

  /* поиск прилипает под шапкой, если шапка сама закреплена */
  function place(){var n=document.querySelector('.navbar'),p=n&&getComputedStyle(n).position;bar.style.top=(p==='fixed'||p==='sticky'?n.offsetHeight:0)+'px'}
  window.addEventListener('resize',place);place();
})();
