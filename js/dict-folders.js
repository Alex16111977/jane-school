/* Свои папки слов и упражнение «Вставь слово». Берёт W, word(), TR, list, cnt, LV из страницы словаря. */
(function(){
  var tabs=document.getElementById('tabs'),row=document.querySelectorAll('.dx')[1];if(!row||typeof W==='undefined')return;
  var en=!!window.EW,ko=window.DICT_LANG==='ko',lang=ko?'ko':en?'en':'de',KEY=lang+'_folders';
  function id(w){return en?w.en:w.de}
  function tr(w){return (typeof TR==='function'?TR(w):w.ru)||''}
  var BY=new Map();W.forEach(function(w){if(!BY.has(id(w)))BY.set(id(w),w)});
  var F;try{F=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!F)F={'для школы':[],'из песен':[],'для разговора':[]};
  var X;try{X=JSON.parse(localStorage.getItem(KEY+'_x'))}catch(e){}X=X||{};
  function save(){try{localStorage.setItem(KEY,JSON.stringify(F));localStorage.setItem(KEY+'_x',JSON.stringify(X))}catch(e){}}
  function extra(k){var x=X[k];if(!x)return null;var w={ru:x.tr,uk:x.tr,ex:x.ex,extra:1};w[lang]=k;if(en)w.de=x.other;return w}
  function get(k){return BY.get(k)||extra(k)}
  function plain(n){var c=n.cloneNode(true);[].forEach.call(c.querySelectorAll('button,input'),function(x){x.remove()});return c.textContent.replace(/\s+/g,' ').trim()}
  function own(n){var c=n&&[].filter.call(n.childNodes,function(x){return x.nodeType===3})[0];return c?c.textContent.trim():''}

  var st=document.createElement('style');
  st.textContent='.gp-i{display:block;width:100%;box-sizing:border-box;margin:.6rem 0;padding:.8rem 1rem;font:inherit;font-size:1.1rem;text-align:center;color:#fff;background:rgba(15,15,30,.8);border:2px solid rgba(121,184,255,.45);border-radius:14px}.gp-i.ok{border-color:#4ade80}.gp-i.no{border-color:#f87171}'
   +'.gp-d{font-size:1.5rem;margin:.4rem 0;color:#fff}.gp-d .bad{color:#f87171;text-decoration:underline}.gp-m{margin-bottom:.5rem}.dx-b.cur{background:rgba(94,234,212,.22);border-color:#5eead4}'
   +'.fl{margin:.6rem 0;counter-reset:fl}.fl .wd{display:grid;grid-template-columns:1fr 1fr 2rem;gap:.15rem 1rem;align-items:start;padding:.75rem .9rem;margin:.45rem 0;border:1px solid rgba(255,255,255,.1);border-left:3px solid #79b8ff;border-radius:12px;background:rgba(255,255,255,.04)}'
   +'.fl .wd>div>b::before{counter-increment:fl;content:counter(fl)". ";color:rgba(226,232,240,.4);font-weight:400}.fl .wd small{display:block;font-size:.82rem}.fl .wd>.ex{grid-column:1/-1;border-top:1px solid rgba(255,255,255,.08);padding-top:.4rem;margin-top:.3rem}'
   +'.fl-x{grid-column:3;grid-row:1;border:0;background:none;color:rgba(226,232,240,.4);font-size:1rem;cursor:pointer;padding:.1rem}.fl-x:hover{color:#f87171}@media(max-width:600px){.fl .wd{grid-template-columns:1fr 2rem}.fl .wd>div:nth-child(2){grid-column:1;grid-row:2}}'
   +'.fd{display:inline-flex;vertical-align:middle;margin-left:.3rem;padding:.2rem;background:none;border:0;cursor:pointer;font-size:.85rem;opacity:.45;filter:grayscale(1)}.fd.in,.fd:hover{opacity:1;filter:none}'
   +'.fd-pop{position:absolute;z-index:70;min-width:14rem;background:#161628;border:1px solid rgba(121,184,255,.45);border-radius:14px;padding:.6rem .8rem;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.55)}.fd-pop label{display:flex;gap:.5rem;align-items:center;padding:.3rem 0;cursor:pointer}'
   +'.gp{text-align:center;padding:1.2rem}.gp-s{font-size:1.3rem;color:#fff;margin:.8rem 0;line-height:1.5}.gp-o{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}.gp-o button{margin:0}.gp-o button.ok{background:rgba(74,222,128,.28);border-color:#4ade80}.gp-o button.no{background:rgba(248,113,113,.25);border-color:#f87171}';
  document.head.appendChild(st);
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;if(tag==='button')e.type='button';return e}
  function btn(label,fn,parent,cls){var b=el('button',cls||'dx-b',label);b.onclick=fn;parent.appendChild(b);return b}

  /* ── значок 📂 у слова ── */
  function keyOf(head){var c=head.cloneNode(true);[].forEach.call(c.querySelectorAll('button,input'),function(x){x.remove()});
    var t=c.textContent.trim();return BY.has(t)?t:t.replace(/^\S+\s+/,'')}
  function inAny(k){return Object.keys(F).some(function(n){return F[n].indexOf(k)>=0})}
  function add(r){
    var word_=r.classList.contains('wd'),h=r.querySelector(word_?':scope>div>b':':scope>div[lang]')||(r.matches('.lr:not(.lh)')?r.children[0]:null);if(!h||h.querySelector('.fd'))return;
    var k=word_?keyOf(h):h.hasAttribute('lang')?own(h):plain(h);if(!k||(word_&&!get(k)))return;
    var b=el('button','fd'+(inAny(k)?' in':''),'📂');b.title='В папку';b.setAttribute('aria-label','В папку');b.dataset.k=k;h.appendChild(b)}
  var ROWS='.wd,.lr,.sr';
  function scan(n){if(n.matches&&n.matches(ROWS))add(n);if(n.querySelectorAll)[].forEach.call(n.querySelectorAll(ROWS),add)}
  new MutationObserver(function(m){m.forEach(function(x){[].forEach.call(x.addedNodes,scan)})}).observe(list,{childList:true,subtree:true});scan(list);
  function remember(b,k){if(BY.has(k))return;var r=b.closest('.lr,.sr');if(!r)return;
    if(!r.querySelector(':scope>div[lang]')){X[k]={tr:[].slice.call(r.children,1).map(plain).filter(Boolean).join(' · '),ex:'',other:''};return}
    var tr_=r.classList.contains('sr')?r.querySelector('.m').textContent:own(r.children[1]),x=r.querySelector(':scope>.ex'),o=r.querySelector('.g');
    X[k]={tr:tr_,ex:x?x.textContent:'',other:o?o.textContent.replace('🇩🇪','').trim():''}}
  function marks(){[].forEach.call(document.querySelectorAll('.fd'),function(x){x.classList.toggle('in',inAny(x.dataset.k))})}

  var pop,keep=false;
  function closePop(){if(pop){pop.remove();pop=null}}
  /* anchor — кнопка, у которой открыть окошко; keys — одно слово или целый список */
  function openPop(anchor,keys){closePop();pop=el('div','fd-pop');
    function has(n){return keys.every(function(k){return F[n].indexOf(k)>=0})}
    function put(n){keys.forEach(function(k){if(F[n].indexOf(k)<0)F[n].push(k)})}
    function draw_(){pop.textContent='';
      if(keys.length>1)pop.appendChild(el('div','m','Слов: '+keys.length));
      var card=anchor.closest&&anchor.closest('.wd'),learn=keys.length===1&&card&&card.querySelector('[data-rv]');
      if(learn){var ll=el('label'),lc=el('input');lc.type='checkbox';lc.checked=learn.classList.contains('on');
        lc.onchange=function(){keep=true;learn.click();keep=false;lc.checked=learn.classList.contains('on')};
        ll.appendChild(lc);ll.appendChild(document.createTextNode('🔁 Учить по расписанию'));pop.appendChild(ll)}
      Object.keys(F).forEach(function(n){var l=el('label'),c=el('input');c.type='checkbox';c.checked=has(n);
        c.onchange=function(){if(c.checked)put(n);else F[n]=F[n].filter(function(x){return keys.indexOf(x)<0});save();marks()};
        l.appendChild(c);l.appendChild(document.createTextNode(n));pop.appendChild(l)});
      btn('+ Новая папка',function(){var n=(prompt('Название папки')||'').trim();if(!n)return;if(!F[n])F[n]=[];put(n);save();marks();draw_()},pop)}
    draw_();document.body.appendChild(pop);
    var r=anchor.getBoundingClientRect(),H=pop.offsetHeight,low=window.innerWidth<700?90:8;
    pop.style.left=Math.max(8,Math.min(r.left+window.scrollX,window.innerWidth-pop.offsetWidth-8))+'px';
    pop.style.maxHeight='55vh';pop.style.overflow='auto';
    var up=r.bottom+4+H>window.innerHeight-low,y=up?Math.max(8,r.top-4-Math.min(H,window.innerHeight*.55)):r.bottom+4;
    /* в карточке перевода, прикреплённой к экрану, окошко тоже прикреплено и не уезжает при прокрутке */
    if(anchor.closest&&anchor.closest('.rd-card')){pop.style.position='fixed';pop.style.left=Math.max(8,Math.min(r.left,window.innerWidth-pop.offsetWidth-8))+'px';pop.style.top=y+'px'}
    else pop.style.top=(y+window.scrollY)+'px'}
  var SET=[];
  window.FOLDERS={pick:openPop,train:function(keys){AFTER=null;SET=keys;quiz('x')},others:function(w){return others(w)}};
  document.addEventListener('rv-good',function(e){var E='❗ Мои ошибки',k=e.detail;if(F[E]&&F[E].indexOf(k)>=0){F[E]=F[E].filter(function(x){return x!==k});save();marks()}});
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.fd');
    if(b){e.preventDefault();e.stopPropagation();remember(b,b.dataset.k);openPop(b,[b.dataset.k]);return}
    if(pop&&!keep&&!e.composedPath().includes(pop))closePop()},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closePop()});

  function words(n){return (F[n]||[]).map(get).filter(Boolean)}

  /* ── страница папок ── */
  /* компактная строка: слово | перевод, под ними пример. Та же разметка .wd, чтобы работали копирование и 📂 */
  function line(o,remove){
    var r=el('div','wd'),a=el('div'),t=el('div'),h=el('b','',id(o)),emo=(window.EMO||{})[id(o)];
    if(emo)h.textContent=emo+' '+id(o);h.lang=lang;a.appendChild(h);
    if(o.tr&&o.tr!=='—')a.appendChild(el('small','m','['+String(o.tr).replace(/^\[|\]$/g,'')+']'));
    t.appendChild(document.createTextNode(tr(o)));var other=en?o.de:o.en;if(other&&other!=='—')t.appendChild(el('div','m',other));
    r.appendChild(a);r.appendChild(t);
    var x=btn('✕',function(){remove(r)},r,'fl-x');x.title='Убрать из папки';x.setAttribute('aria-label','Убрать из папки');
    if(o.ex&&o.ex!=='—')r.appendChild(el('div','ex',o.ex));
    return r}
  function folders(open){list.textContent='';cnt.textContent='Мои папки. Чтобы положить слово, нажми 📂 рядом с ним.';
    Object.keys(F).forEach(function(n){var d=el('details','st-c glass-card'),sum=el('summary'),body=el('div'),filled=false;
      function title(){var w_=words(n),k_=w_.filter(function(o){return RV.known(id(o))}).length;sum.textContent='📂 '+n+' · '+(w_.length?'знаешь '+k_+' из '+w_.length:'пусто')}
      title();d.style.padding='.3rem 1.1rem';body.appendChild(document.createComment(''));d.appendChild(sum);d.appendChild(body);list.appendChild(d);
      function fill(){if(filled)return;filled=true;var w=words(n);
        if(w.length)btn('📖 Сначала выучить',function(){learn(n)},body);
        if(w.length)btn('🧩 Тренировать',function(){quiz('f:'+n)},body);
        btn('🃏 Учить по расписанию',function(){RV.add(F[n]);anki()},body);
        btn('✏️ Переименовать',function(){var m=(prompt('Новое название',n)||'').trim();if(!m||m===n)return;
          if(F[m]){alert('Такая папка уже есть.');return}
          var G={};Object.keys(F).forEach(function(k){G[k===n?m:k]=F[k]});F=G;save();folders(m)},body);
        btn('🗑 Удалить папку',function(){if(confirm('Удалить папку «'+n+'»? Сами слова в словаре останутся.')){var old_=F[n];delete F[n];save();folders();if(window.toast)window.toast('Папка «'+n+'» удалена',function(){F[n]=old_;save();folders(n)})}},body);
        body.lastChild.style.marginLeft='2.5rem'; /* удаление отодвинуто от остальных */
        if(!w.length){body.appendChild(el('p','m','Пока пусто.'));return}
        var ul=el('div','fl');body.appendChild(ul);
        w.forEach(function(o){ul.appendChild(line(o,function(c){F[n]=F[n].filter(function(k){return k!==id(o)});save();c.remove();title();marks()}))})}
      d.addEventListener('toggle',function(){if(d.open)fill()});
      if(n===open){d.open=true;fill()}});
    btn('+ Новая папка',function(){var n=(prompt('Название папки')||'').trim();if(n&&!F[n]){F[n]=[];save();folders()}},list);}

  /* ── сначала выучить, потом тесты: порция из 5 слов ── */
  var STEP=5,AFTER=null;
  /* сколько раз слово уже показывали: следующая порция берёт самые «невиданные», выученные идут последними */
  var SEEN;try{SEEN=JSON.parse(localStorage.getItem(lang+'_seen'))}catch(e){}SEEN=SEEN||{};
  function nextPart(all){function rank(o){return (RV.known(id(o))?1e6:0)+(SEEN[id(o)]||0)}
    return all.map(function(o,k){return [o,k]}).sort(function(a,b){return rank(a[0])-rank(b[0])||a[1]-b[1]}).slice(0,STEP).map(function(x){return x[0]})}
  function learn(n,keys){clearTimeout(timer);AFTER=null;list.textContent='';
    var all=words(n);if(!all.length)return folders(n);
    var part=keys?all.filter(function(o){return keys.indexOf(id(o))>=0}):[],counted={};
    if(!part.length)part=nextPart(all);
    var i=0,box=el('div','gp glass-card');list.appendChild(box);
    function head(){var left=all.filter(function(o){return !SEEN[id(o)]}).length;cnt.textContent='📂 '+n+' · '+part.length+' слов из '+all.length+(left?' · ещё не смотрела: '+left:' · все уже смотрела')}
    function tests(){SET=part.map(id);AFTER={n:n,keys:SET,more:all.length>part.length};quiz('x')}
    function card(){box.textContent='';var w=part[i],other=en?w.de:w.en;
      if(!counted[id(w)]){counted[id(w)]=1;SEEN[id(w)]=(SEEN[id(w)]||0)+1;try{localStorage.setItem(lang+'_seen',JSON.stringify(SEEN))}catch(e){}}
      head();
      box.appendChild(el('div','gp-t','Шаг 1: прочитай вслух и запомни · '+(i+1)+' из '+part.length));
      var h=el('div','gp-s',id(w));h.lang=lang;box.appendChild(h);
      box.appendChild(el('div','gp-s',tr(w)));
      if(other&&other!=='—')box.appendChild(el('div','m gp-t',other));
      var def=en?w.def:(window.DEFS||{})[id(w)];
      if(def&&def!=='—'){var dp=el('p','','💬 '+def);dp.lang=lang;box.appendChild(dp)}
      if(w.ex&&w.ex!=='—')box.appendChild(el('p','gp-t','Пример: '+w.ex));
      if(window.KOG)window.KOG.button(box,w);
      var gr=!ko&&window.GRAMMAR_VIEW;
      if(gr)box.appendChild(window.GRAMMAR_VIEW(w));
      var a=el('div','gp-a');box.appendChild(a);
      if(i)btn('← Назад',function(){i--;card()},a);
      btn('Дальше →',function(){i++;if(i<part.length)card();else recall()},a,'dx-b go').focus()}
    /* шаг 2: видно только перевод, слово вспомнить самой и открыть */
    function recall(){box.textContent='';
      box.appendChild(el('div','gp-t','Шаг 2: вспомни слово по переводу, потом нажми и проверь себя'));
      shuffle(part.slice()).forEach(function(w){var shown=false,b=btn(tr(w),function(){shown=!shown;b.textContent=shown?tr(w)+' → '+id(w):tr(w)},box,'gp-p');b.style.width='100%';b.style.margin='.3rem 0'});
      var a=el('div','gp-a');box.appendChild(a);
      btn('🔁 Ещё раз карточки',function(){i=0;card()},a);
      btn('Шаг 3: тесты →',tests,a,'dx-b go')}
    card();list.scrollIntoView({block:'nearest'})}

  /* ── вставь слово ── */
  function bare(s){return s.toLowerCase().replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/\b(sth|sb|smth|smb|something|somebody|someone|etw|jdn|jdm|jd)\b\.?/g,' ').replace(/[^\p{L}' -]/gu,' ').replace(/\s+/g,' ').trim().replace(/^(to|a|an|the|der|die|das|sich) /,'')}
  /* пример с пропуском на месте слова; null, если слова в примере не видно */
  function phrase(w){var x=id(w);return !/[.!?,;…\/]/.test(x)&&bare(x).split(' ').length<4}
  function gap(w){var ex=w.ex,k=bare(id(w));if(!ex||ex==='—'||!k||!phrase(w))return null;
    var parts=k.split(' '),got={},hit=0;
    if((ex.match(/\p{L}+/gu)||[]).length<parts.length+(ko?1:2))return null;
    var s=ex.replace(/\p{L}+(?:['’-]\p{L}+)*/gu,function(t){var low=t.toLowerCase().replace('’',"'"),f=null;
      for(var i=0;i<parts.length;i++){if(got[i])continue;
        if(low!==parts[i]){f=f||window.SF_LEMMAS(low,lang);if(!f.has(parts[i]))continue}
        got[i]=1;hit++;return ko&&!/다$/.test(parts[i])&&low.indexOf(parts[i])===0?'_____'+t.slice(parts[i].length):'_____'}
      return t});
    return hit===parts.length?s:null}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
  /* тип слова: артикль (род) / to / глагол, выражение */
  var SMALL=/^(statt|anstatt|seit|während|wegen|trotz|ab|an|auf|aus|außer|bei|bis|durch|für|gegen|gegenüber|hinter|in|mit|nach|neben|ohne|über|um|unter|von|vor|zu|zwischen|weil|denn|da|obwohl|wenn|als|bevor|nachdem|sobald|solange|damit|dass|ob|falls|indem|sondern|aber|oder|doch|jedoch|deshalb|trotzdem|außerdem|sonst|also|dann|daher|zwar)$/;
  function kind(w){var s=id(w),m=s.match(/^(to|der|die|das|sich) /);if(ko)return (/다$/.test(s)?'V':'N')+(bare(s).indexOf(' ')>0?'+':'');if(!en&&SMALL.test(s))return 'P';if(!en){var h=s.split(',')[0];if(/^(sich )?[a-zäöü]+(en|ern|eln|tun)$/.test(h))return 'V'} /* к глаголу — только глаголы */
    return (m?m[1]:/^[A-ZÄÖÜ]/.test(s)?'N':'x')+(bare(s).indexOf(' ')>0?'+':'')}
  /* похожие варианты: тот же тип и тема, близкие по длине и буквам; синонимы не берём */
  function meanings(w){return tr(w).toLowerCase().split(/\s*[,;\/()]\s*/).filter(Boolean)}
  function bigrams(s){var o={};for(var i=0;i<s.length-1;i++)o[s.slice(i,i+2)]=1;return o}
  function others(w){var k=kind(w),b=bare(id(w)),m=meanings(w),B=bigrams(b);
    function fits(o){return phrase(o)&&kind(o)===k&&bare(id(o))!==b&&!meanings(o).some(function(x){return m.indexOf(x)>=0})}
    var a=W.filter(function(o){return (k==='P'||o.g===w.g)&&fits(o)});
    if(a.length<8)a=W.filter(fits);
    if(a.length<3)a=W.filter(function(o){return bare(id(o))!==b});
    var near=a.map(function(o){var x=bare(id(o)),n=0;for(var g in bigrams(x))if(B[g])n++;
        return [o,n+(x[0]===b[0]?2:0)+(x.slice(-3)===b.slice(-3)?3:0)-Math.abs(x.length-b.length)*.4+Math.random()]})
      .sort(function(p,q){return q[1]-p[1]});
    var out=[],seen={};shuffle(near.slice(0,10)).concat(near.slice(10)).some(function(p){var x=bare(id(p[0]));if(!seen[x]){seen[x]=1;out.push(p[0])}return out.length===3});return out}

  /* ── проверка написанного ── */
  function typed(s){return String(s).toLowerCase().replace(/[’ʼ]/g,"'").replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/\b(sth|sb|smth|smb|something|somebody|someone|etw|jdn|jdm|jd)\b\.?/g,' ').replace(/[.!?,;:«»"]/g,' ').replace(/\s+/g,' ').trim()}
  function umlaut(s){return s.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')}
  /* правильный ответ, где буквы, которых не было в твоём, выделены красным (по общей подпоследовательности) */
  function diff(mine,good){var a=mine.toLowerCase(),b=good.toLowerCase(),n=a.length,m=b.length,T=[],i,j;
    for(i=n;i>=0;i--){T[i]=[];for(j=m;j>=0;j--)T[i][j]=(i===n||j===m)?0:a[i]===b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1])}
    var d=el('div','gp-d');i=0;j=0;
    if(T[0][0]<m/2){d.textContent=good;return d}
    while(j<m){if(i<n&&a[i]===b[j]){d.appendChild(el('span','',good[j]));i++;j++}else if(i<n&&T[i+1][j]>=T[i][j+1])i++;else{d.appendChild(el('span','bad',good[j]));j++}}
    return d}
  function check(w,gapped,value){
    var v=typed(value),full=typed(id(w)).replace(/^to /,''),mine=v.replace(/^to /,'');
    var good=[full.replace(/^sich /,''),full];
    /* форма, которая стоит в самом предложении, тоже верна */
    if(gapped&&w.ex){var p=gapped.split('_____'),rest=w.ex,miss=[];
      for(var i=0;i<p.length-1;i++){rest=rest.slice(p[i].length);var end=p[i+1]?rest.indexOf(p[i+1]):rest.length;miss.push(rest.slice(0,end));rest=rest.slice(end)}
      good.push(typed(miss.join(' ')))}
    /* «gehen, ging, ist gegangen» и «die Hose, -n»: начальной формы достаточно, остальное напоминаем */
    var c=id(w).indexOf(', ');
    if(!en&&c>0){var head=typed(id(w).slice(0,c)),bare_=head.replace(/^sich /,'');
      if(umlaut(mine)===umlaut(head)||umlaut(mine)===umlaut(bare_))return {ok:true,note:'Верно! Ещё запомни: '+id(w)}}
    if(good.indexOf(mine)>=0)return {ok:true};
    if(good.map(umlaut).indexOf(umlaut(mine))>=0)return {ok:true,note:'Верно. С умлаутами пишется так: '+id(w)};
    var art=full.match(/^(der|die|das) (.+)$/);
    if(art&&umlaut(mine.replace(/^(der|die|das|ein|eine) /,''))===umlaut(art[2]))return {ok:false,note:'Слово верное, но нужен артикль '+art[1]+'.'};
    return {ok:false}}

  /* оформление тренировки и меню «Ещё»: мягкие полупрозрачные тона на тёмной теме */
  var look=document.createElement('style');
  look.textContent='.dx-menu:not([hidden]){display:grid;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));gap:.5rem;padding:.7rem;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}.dx-menu .rvb{padding:.7rem .8rem;border-radius:12px;font-size:.9rem;text-align:left}'
   +'.gp-top{max-width:640px;margin:1rem auto .6rem;display:flex;flex-direction:column;gap:.55rem}'
   +'.gp-top select{width:100%;margin:0;padding:.75rem 1rem;border-radius:14px;background:rgba(22,22,40,.9);border:1px solid rgba(255,255,255,.14);color:#fff;font:inherit}'
   +'.gp-seg{display:grid;grid-template-columns:repeat(2,1fr);gap:.25rem;padding:.25rem;border-radius:14px;background:rgba(255,255,255,.06)}'
   +'.gp-seg button{margin:0;border:0;border-radius:11px;background:none;color:rgba(226,232,240,.65);padding:.6rem}.gp-seg button.cur{background:rgba(121,184,255,.22);color:#fff;font-weight:700}'
   +'.gp{max-width:640px;margin:0 auto;padding:1.6rem 1.4rem;border-radius:22px;background:linear-gradient(160deg,rgba(60,66,110,.55),rgba(24,24,44,.85));border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 40px rgba(0,0,0,.35)}'
   +'.gp-bar{height:6px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;margin-bottom:1.2rem}.gp-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#5eead4,#79b8ff);transition:width .4s}'
   +'.gp-s{font-size:1.45rem;font-weight:600;margin:.4rem 0 1rem;line-height:1.6}'
   +'.gp-b{display:inline-block;min-width:5.5rem;height:1.15em;vertical-align:-.15em;margin:0 .15rem;border-radius:8px;background:rgba(121,184,255,.16);border-bottom:3px solid #79b8ff}'
   +'.gp-m{display:table;margin:0 auto 1rem;padding:.3rem .9rem;border-radius:999px;background:rgba(196,181,253,.14);color:#ddd6fe}'
   +'.gp-o{gap:.65rem;margin-top:.4rem}.gp-o button{min-height:3.6rem;border-radius:14px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.12);transition:background .15s,border-color .15s,transform .15s}'
   +'.gp-o button:hover{background:rgba(121,184,255,.16);border-color:rgba(121,184,255,.6);transform:translateY(-2px)}.gp-o button.ok,.gp-o button.ok:hover{background:rgba(74,222,128,.2);border-color:rgba(74,222,128,.75);transform:none}.gp-o button.no,.gp-o button.no:hover{background:rgba(248,113,113,.18);border-color:rgba(248,113,113,.75);transform:none}'
   +'.gp-h{display:block;margin:0 auto .8rem;border:0;background:none;color:rgba(226,232,240,.6);font:inherit;font-size:.92rem;cursor:pointer}.gp-h:hover{color:#fff}'
   +'.gp-a{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:1rem}.gp-a button{margin:0;border-radius:12px;padding:.65rem 1.3rem}.gp-a button.go{background:linear-gradient(90deg,rgba(94,234,212,.3),rgba(121,184,255,.35));border-color:rgba(121,184,255,.7);font-weight:700}'
   +'.gp-t{color:rgba(226,232,240,.65);margin-bottom:.6rem}.gp-line,.gp-bank{display:flex;flex-wrap:wrap;gap:.45rem;justify-content:center;align-content:flex-start;min-height:3.2rem}.gp-line{padding:.7rem;border-radius:14px;border:2px dashed rgba(121,184,255,.35);margin-bottom:.9rem}.gp-line.ok{border-color:#4ade80}.gp-line.no{border-color:#f87171}'
   +'.gp-w{margin:0;padding:.55rem .9rem;border-radius:12px;font:inherit;color:#fff;background:rgba(121,184,255,.16);border:1.5px solid rgba(121,184,255,.45);cursor:pointer}.gp-w:disabled{cursor:default}'
   +'.gp-pairs{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}.gp-pairs>div{display:flex;flex-direction:column;gap:.5rem}.gp-p{flex:1;min-height:3.2rem;margin:0;padding:.55rem .7rem;border-radius:12px;font:inherit;color:#fff;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.12);cursor:pointer;overflow-wrap:anywhere}.gp-p.cur{background:rgba(121,184,255,.24);border-color:#79b8ff}.gp-p.ok{background:rgba(74,222,128,.16);border-color:rgba(74,222,128,.6);opacity:.55;cursor:default}.gp-p.no{background:rgba(248,113,113,.2);border-color:rgba(248,113,113,.75)}'
   +'@media(max-width:520px){.gp-seg{grid-template-columns:1fr}.gp{padding:1.2rem .9rem}.gp-s{font-size:1.2rem}.gp-o{grid-template-columns:1fr}}';
  document.head.appendChild(look);
  row.classList.add('dx-menu');
  /* пропуски рисуем полоской, а не подчёркиваниями */
  function sentence(node,text){node.textContent='';text.split('_____').forEach(function(p,i){if(i)node.appendChild(el('span','gp-b'));node.appendChild(document.createTextNode(p))})}

  /* ── собери предложение: пример из словаря, слова перемешаны ── */
  var LOW={};(en?'the a an he she it we they you this that these those my your his her our their there please can do does did let what when where why how don\'t is are'
    :'der die das den dem ein eine einen er sie es wir ihr du ich mein meine dein deine sein seine unser dieser diese dieses bitte heute gestern morgen nach bei mit von vor in im am an auf für zu zum zur wenn weil aber und oder was wie wo wann warum kann man hier dort jetzt').split(' ').forEach(function(x){LOW[x]=1});
  function parts(w){var ex=w.ex;if(!ex||ex==='—'||/\/|[.!?…]["»“]?\s+\S/.test(ex.trim()))return null; /* только одно предложение */
    var end=(ex.trim().match(/[.!?…]+["»“]?$/)||[''])[0],a=ex.trim().slice(0,ex.trim().length-end.length).split(/\s+/);
    if(a.length<(ko?3:4)||a.length>11)return null;
    if(LOW[a[0].toLowerCase()])a[0]=a[0].toLowerCase(); /* большая буква не выдаёт начало */
    return {words:a,end:end}}

  var timer,MODE='choose';try{MODE=localStorage.getItem('quiz_mode')||'choose'}catch(e){}
  function quiz(src){clearTimeout(timer);list.textContent='';src=src||'';
    var box=el('div','gp glass-card'),pick=el('select','dx-b');
    function opt(parent,value,label){var x=el('option','',label);x.value=value;x.style.color='#000';parent.appendChild(x)}
    function group(label){var g=el('optgroup');g.label=label;g.style.color='#000';pick.appendChild(g);return g}
    var LW=LV.words(),themes=window.themeTree(LW,en?window.EW_GROUPS:window.DW_GROUPS);
    opt(pick,'','Все слова (выбранный уровень)');
    if(src==='x')opt(pick,'x','📋 Слова из списка · '+SET.length);
    var gf=group('Мои папки');Object.keys(F).forEach(function(n){opt(gf,'f:'+n,'📂 '+n+' · '+words(n).length)});
    themes.forEach(function(t,i){var g=group(t[0]+' · '+t[2]);if(t[1].length>1)opt(g,'t:'+i,'Вся тема «'+t[0]+'»');
      t[1].forEach(function(x,j){opt(g,'s:'+i+':'+j,x[0]+' · '+x[1].length)})});
    pick.value=src;pick.onchange=function(){quiz(pick.value)};
    function source(){var p=src.split(':');
      if(p[0]==='x')return SET.map(get).filter(Boolean);
      if(p[0]==='f')return words(src.slice(2));
      if(p[0]==='t'&&themes[p[1]])return [].concat.apply([],themes[p[1]][1].map(function(x){return x[1]}));
      if(p[0]==='s'&&themes[p[1]])return themes[p[1]][1][p[2]][1];
      return LW}
    var folder=src==='x'||src.indexOf('f:')===0;
    var top=el('div','gp-top'),seg=el('div','gp-seg');top.appendChild(pick);top.appendChild(seg);list.appendChild(top);
    [['choose','🔘 Выбрать из 4'],['write','✍️ Написать самой'],['build','🧱 Собрать предложение'],['match','🔗 Найти пары']].forEach(function(m){
      btn(m[1],function(){MODE=m[0];try{localStorage.setItem('quiz_mode',MODE)}catch(e){}quiz(src)},seg,'dx-b'+(MODE===m[0]?' cur':''))});
    list.appendChild(box);
    var pool=shuffle(source().slice()),i=0,ok=0,all=0,failed={};
    var mine={};Object.keys(F).forEach(function(n){F[n].forEach(function(k){mine[k]=1})});
    try{Object.keys(JSON.parse(localStorage.getItem('review_'+lang))||{}).forEach(function(k){mine[k]=1})}catch(e){}
    /* слова из папок и повторения тренируются только из своей папки, в общей тренировке их нет */
    if(!folder)pool=pool.filter(function(w){return !mine[id(w)]});
    var bar;function score(){cnt.textContent=(MODE==='match'?'Найди пары':MODE==='build'?'Собери предложение':'Вставь слово')+' · верно '+ok+' из '+all;if(bar)bar.style.width=(all?ok/all*100:0)+'%'}
    function record(w,right){all++;var k=id(w),E='❗ Мои ошибки';if(right)ok++;score();
      if(!right){if(MODE==='match')pool.push(w);else pool.splice(Math.min(i+3,pool.length),0,w);failed[k]=1;if(!F[E]){F[E]=[];opt(gf,'f:'+E,'📂 '+E)}if(F[E].indexOf(k)<0)F[E].push(k);save();marks()}
      /* из ошибок слово уходит, когда в новой тренировке отвечено верно с первого раза */
      else if(!failed[k]&&F[E]&&F[E].indexOf(k)>=0){F[E]=F[E].filter(function(x){return x!==k});save();marks()}}
    function finished(){box.appendChild(el('p','',all?'Слова закончились 🎉 Верно '+ok+' из '+all+'.':'Здесь пока нет слов с подходящими примерами. Выбери другую тему или добавь слова в папку.'));
      if(all)btn('🔁 Ещё раз',function(){quiz(src)},box);
      var A=src==='x'&&AFTER;
      if(A){btn('📖 Карточки этих слов',function(){learn(A.n,A.keys)},box);
        if(A.more)btn('Следующие '+STEP+' слов →',function(){learn(A.n)},box,'dx-b go')}}
    /* ── найди пары: 6 слов слева, переводы справа вперемешку ── */
    function match(){var round=[],later=[],used={},w;
      var lead=pool[i],sort_=function(x){return x.g+(bare(id(x)).indexOf(' ')>0?'+':'')};
      if(lead){var key=sort_(lead),rest=pool.slice(i),same=rest.filter(function(x){return sort_(x)===key});
        if(same.length>=4)pool.splice.apply(pool,[i,rest.length].concat(same,rest.filter(function(x){return sort_(x)!==key})))}
      while(i<pool.length&&round.length<6){if(round.length>=4&&sort_(pool[i])!==sort_(round[0]))break;w=pool[i++];var t=tr(w),k='w'+id(w),m='t'+t.toLowerCase();
        if(!t||t==='—')continue;if(used[k]||used[m]){later.push(w);continue}used[k]=used[m]=1;round.push(w)}
      [].push.apply(pool,later);
      if(!round.length)return finished();
      var pb=el('div','gp-bar');bar=el('i');pb.appendChild(bar);box.appendChild(pb);score();
      box.appendChild(el('div','gp-t','Нажми слово, потом его перевод'));
      var g=el('div','gp-pairs'),L=el('div'),R=el('div'),sel=null,left=round.length,missed=new Set(),acts=el('div','gp-a');g.appendChild(L);g.appendChild(R);box.appendChild(g);
      function cell(col,o,text,side){var b=btn(text,function(){
          if(!sel||sel.side===side){if(sel)sel.b.classList.remove('cur');sel={b:b,o:o,side:side};b.classList.add('cur');return}
          var first=sel;sel=null;first.b.classList.remove('cur');
          var word_=side==='r'?first.o:o,mean=side==='r'?o:first.o;
          if(word_===mean){[b,first.b].forEach(function(x){x.classList.add('ok');x.disabled=true});
            if(!missed.has(word_))record(word_,true);
            if(!--left){btn('Дальше →',next,acts,'dx-b go').focus();if(!missed.size)timer=setTimeout(function(){if(box.isConnected)next()},2500)}}
          else{if(!missed.has(word_)){missed.add(word_);record(word_,false)}
            [b,first.b].forEach(function(x){x.classList.add('no');setTimeout(function(){x.classList.remove('no')},800)})}},col,'gp-p')}
      shuffle(round.slice()).forEach(function(o){cell(L,o,id(o),'l')});
      shuffle(round.slice()).forEach(function(o){cell(R,o,tr(o),'r')});
      box.appendChild(acts)}
    var part={},n_=0;
    function portion(){box.appendChild(el('p','gp-t','Готово! Порция из '+n_+' слов пройдена 🎉'));
      var ws=Object.keys(part),bad=ws.filter(function(x){return failed[x]}),good=ws.filter(function(x){return !failed[x]});
      if(good.length)box.appendChild(el('p','','✅ Сразу верно: '+good.join(', ')));
      if(bad.length)box.appendChild(el('p','','🔁 Были ошибки (повтори завтра): '+bad.join(', ')));
      btn('Следующая порция →',function(){part={};n_=0;next()},box,'dx-b go').focus()}
    function next(){clearTimeout(timer);box.textContent='';var w,s,g;
      if(MODE==='match')return match();
      if(n_>=7&&i<pool.length&&!part[id(pool[i])])return portion();
      /* в папке тренируются все слова: без пропуска в примере спрашиваем по переводу */
      while(i<pool.length){w=pool[i++];if(MODE==='build'){g=null;s=parts(w)}else g=s=gap(w);if(!s&&folder&&MODE!=='build'&&tr(w))s='Как это сказать: «'+tr(w)+'»?';if(s)break}
      if(!s)return finished();
      if(!part[id(w)]){part[id(w)]=1;n_++}
      var pb=el('div','gp-bar');bar=el('i');pb.appendChild(bar);pb.title='Доля верных ответов';box.appendChild(pb);
      var q=el('div','gp-s');if(MODE!=='build')sentence(q,s);box.appendChild(q);
      var hint,done=false,acts=el('div','gp-a');
      function answered(right,note){done=true;record(w,right);
        q.textContent=w.ex&&w.ex!=='—'?w.ex:id(w)+' — '+tr(w);
        hint.textContent=id(w)+' — '+tr(w);
        if(note)box.appendChild(el('div','m',note));
        /* корейский: разбор фразы; пока его читают, автопереход не срабатывает */
        if(window.KOG){var kg=el('div');kg.addEventListener('click',function(){clearTimeout(timer)},true);box.insertBefore(kg,acts.parentNode===box?acts:null);window.KOG.button(kg,w)}
        /* верный ответ: 4 секунды прочитать (или «Дальше» раньше); ошибка ждёт без таймера */
        if(right)timer=setTimeout(function(){if(box.isConnected)next()},4000);
        if(acts.parentNode!==box)box.appendChild(acts);acts.textContent='';
        var put=btn('📂 В папку',function(){clearTimeout(timer);window.FOLDERS.pick(put,[k])},acts);
        btn('Дальше →',next,acts,'dx-b go').focus()}
      if(MODE==='build'){
        q.textContent='Расставь слова по порядку';q.className='gp-t';
        box.appendChild(el('div','m gp-m','Слово: '+id(w)+' — '+tr(w)));
        var line_=el('div','gp-line'),bank=el('div','gp-bank'),placed=[];
        hint=btn('💡 Подсказка',function(){hint.textContent=id(w)+' — '+tr(w)+' · начинается с «'+s.words[0]+'»'},box,'gp-h');
        var tb=btn('🌐 Перевод фразы',function(){if(ko&&w.exr){tb.textContent=w.exr;return}var to=ko?'uk':'ru';
          function google(){tb.textContent='Открыть перевод в Google';tb.onclick=function(){window.open('https://translate.google.com/?sl='+lang+'&tl='+to+'&op=translate&text='+encodeURIComponent(w.ex),'_blank','noopener')}}
          if(!('Translator' in window))return google();tb.textContent='Перевожу…';
          setTimeout(function(){if(tb.textContent==='Перевожу…')google()},6000); /* переводчик ещё скачивается или не отвечает */
          window.Translator.create({sourceLanguage:lang,targetLanguage:to}).then(function(t){return t.translate(w.ex)}).then(function(x){tb.textContent=x}).catch(google)},box,'gp-h');
        box.appendChild(line_);box.appendChild(bank);
        var mix=shuffle(s.words.slice());if(mix.join(' ')===s.words.join(' '))mix.reverse();
        function finish(right){[].forEach.call(box.querySelectorAll('.gp-w'),function(x){x.disabled=true});acts.textContent='';
          line_.classList.add(right?'ok':'no');answered(right,right?'':'В примере порядок такой (бывают и другие правильные):');
          q.textContent=w.ex;q.className='gp-s'}
        mix.forEach(function(t){var b=btn(t,function(){if(done)return;
            if(b.parentNode===bank){line_.appendChild(b);placed.push(b)}else{bank.appendChild(b);placed.splice(placed.indexOf(b),1)}
            if(placed.length===s.words.length)finish(placed.map(function(x){return x.textContent}).join(' ')===s.words.join(' '))},bank,'gp-w')});
        if(s.end)box.appendChild(el('div','m','В конце: '+s.end));
        box.appendChild(acts);btn('Не знаю',function(){if(!done)finish(false)},acts)
      }else if(MODE==='write'){
        if(g)box.appendChild(el('div','m gp-m',tr(w)));
        hint=btn('💡 Подсказка',function(){var a=id(w).split(', ')[0].replace(/^(to|der|die|das) /,'');
          if(g&&w.ex){var p=g.split('_____'),rest=w.ex,m=[];for(var j=0;j<p.length-1;j++){rest=rest.slice(p[j].length);var end=p[j+1]?rest.indexOf(p[j+1]):rest.length;m.push(rest.slice(0,end));rest=rest.slice(end)}if(m.join(' '))a=m.join(' ')}
          hint.textContent='Начинается на «'+a[0]+'», букв: '+a.length},box,'gp-h');
        var inp=el('input','gp-i');inp.lang=lang;inp.autocomplete='off';inp.spellcheck=false;inp.autocapitalize='off';
        inp.placeholder=ko?'Напиши по-корейски':en?'Напиши по-английски':'Напиши по-немецки (существительные с артиклем)';box.appendChild(inp);
        box.appendChild(acts);
        var go=btn('Проверить',submit,acts,'dx-b go');
        var idk=btn('Не знаю',function(){if(done)return;inp.disabled=true;answered(false)},acts);
        function submit(){if(done||!inp.value.trim())return;var r=check(w,g,inp.value);inp.disabled=true;
          inp.classList.add(r.ok?'ok':'no');if(!r.ok)box.appendChild(diff(inp.value.trim(),id(w)));answered(r.ok,r.note)}
        inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();submit()}};
        inp.focus({preventScroll:true})
      }else{
        if(g)box.appendChild(el('div','m gp-m',tr(w)));
        hint=btn('💡 Подсказка',function(){hint.textContent=id(w).split(', ')[0]+' — начинается на «'+id(w).replace(/^(to|der|die|das|sich) /,'')[0]+'»'},box,'gp-h');
        var o=el('div','gp-o');box.appendChild(o);
        shuffle([w].concat(others(w))).forEach(function(c){var b=btn(id(c),function(){if(done)return;var right=c===w;
            b.classList.add(right?'ok':'no');[].forEach.call(o.children,function(x){if(x.dataset.r)x.classList.add('ok')});answered(right,right?'':'Ты выбрала «'+id(c)+'» — это «'+tr(c)+'». А «'+id(w)+'» — это «'+tr(w)+'».')},o);
          if(c===w)b.dataset.r=1})}}
    score();next()}

  try{if(!localStorage.getItem('err_out_'+lang)){var R_=JSON.parse(localStorage.getItem('review_'+lang)||'{}');
    (F['❗ Мои ошибки']||[]).forEach(function(k){if(R_[k]&&!(R_[k].l>0))delete R_[k]});
    localStorage.setItem('review_'+lang,JSON.stringify(R_));localStorage.setItem('err_out_'+lang,'1');if((F['❗ Мои ошибки']||[]).length)location.reload()}}catch(e){}
  function anki(){var t=tabs.querySelector('[data-t="p"]');if(t){t.click();list.scrollIntoView()}}
  btn('🔁 Повторить сегодня',anki,row,'rvb').setAttribute('data-anki','');
  /* отдельная вкладка «Повторить» не нужна: это те же карточки, что и Anki */
  var old=tabs.querySelector('[data-t="p"]');if(old)old.style.display='none';
  /* ошибки живут только в своей папке и в повторение сами не подмешиваются */
  RV.badge();
  btn('📂 Мои папки',function(){folders()},row,'rvb');
  btn('🧱 Собери предложение',function(){MODE='build';quiz('')},row,'rvb');
  btn('🔗 Найди пары',function(){MODE='match';quiz('')},row,'rvb');
  btn('🧩 Вставь слово',function(){if(MODE==='build'||MODE==='match')MODE='choose';quiz('')},row,'rvb');
})();
