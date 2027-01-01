/* Ассоциации: готовая подсказка из словаря (w.mn) и своя. Показываются в открытой карточке и отдельным упражнением.
   Подключать после dict-story.js. */
(function(){
  var list=document.getElementById('list'),cnt=document.getElementById('cnt'),pane=document.querySelectorAll('.ui-pane')[1];if(!list||!pane||typeof W==='undefined')return;
  var en=!!window.EW,lang=window.DICT_LANG||(en?'en':'de'),KEY=lang+'_assoc';
  var A;try{A=JSON.parse(localStorage.getItem(KEY))}catch(e){}A=A||{};
  function save(k,v){v=v.trim();if(v)A[k]=v;else delete A[k];try{localStorage.setItem(KEY,JSON.stringify(A))}catch(e){}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function btn(label,fn,parent,cls){var b=el('button',cls||'dx-b',label);b.onclick=fn;parent.appendChild(b);return b}
  function load(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
  var BY=new Map();W.forEach(function(w){var k=en?w.en:w.de;if(!BY.has(k))BY.set(k,w)});
  function ready(k){var w=BY.get(k);return w&&w.mn&&w.mn!=='—'?w.mn:''}
  /* готовая подсказка — из наших данных (в ней есть разметка), своя — только текстом */
  function show(box,k){box.textContent='';var m=ready(k);
    if(m){var d=el('div');d.innerHTML='🧠 '+m;box.appendChild(d)}
    if(A[k])box.appendChild(el('div','','✏️ '+A[k]))}

  /* ── в карточке слова (видно, когда она открыта) ── */
  function add(c){if(c.closest('.fl')||c.querySelector(':scope>.as'))return;var f=c.querySelector('.fd');if(!f)return;var k=f.dataset.k;
    var box=el('div','ex as'),txt=el('div');box.style.gridColumn='1/-1';box.style.color='#f9d58b';box.appendChild(txt);show(txt,k);
    btn(A[k]?'✏️ Изменить свою':'✏️ Своя ассоциация',function(){var v=prompt('Ассоциация для «'+k+'»',A[k]||'');if(v===null)return;save(k,v);show(txt,k);this.textContent=A[k]?'✏️ Изменить свою':'✏️ Своя ассоциация'},box,'rvb');
    c.appendChild(box)}
  function scan(n){if(n.matches&&n.matches('.wd'))add(n);if(n.querySelectorAll)[].forEach.call(n.querySelectorAll('.wd'),add)}
  new MutationObserver(function(m){m.forEach(function(x){[].forEach.call(x.addedNodes,scan)})}).observe(list,{childList:true,subtree:true});scan(list);

  /* ── упражнение: пройти свои слова и придумать каждому зацепку ── */
  function screen(){list.textContent='';cnt.textContent='Ассоциации';
    var card=el('div','glass-card hs');card.style.padding='1rem 1.2rem';list.appendChild(card);
    var F=load(lang+'_folders'),src=[],learn=Object.keys(load('review_'+lang));
    if(F['❗ Мои ошибки']&&F['❗ Мои ошибки'].length)src.push(['❗ Мои ошибки',F['❗ Мои ошибки']]);
    if(learn.length)src.push(['➕ Из «Учить»',learn]);
    Object.keys(F).forEach(function(n){if(n.indexOf('❗')!==0&&F[n].length)src.push(['📂 '+n,F[n]])});
    if(!src.length){card.appendChild(el('p','','Пока нет слов. Нажми у слова «➕ Учить» или положи его в папку 📂.'));return}
    var pick=el('select');src.forEach(function(s,i){var o=el('option','',s[0]+' · '+s[1].length);o.value=i;pick.appendChild(o)});card.appendChild(pick);
    var body=el('div');card.appendChild(body);var words,i;
    function step(){body.textContent='';var k=words[i],w=BY.get(k)||{};
      body.appendChild(el('div','m',(i+1)+' из '+words.length));
      var h=el('div','',k);h.style.cssText='font-size:1.6rem;font-weight:700;margin:.4rem 0';body.appendChild(h);
      body.appendChild(el('div','',(typeof TR==='function'?TR(w):w.ru)||''));
      var hint=el('div');hint.style.cssText='color:#f9d58b;margin:.8rem 0';show(hint,k);body.appendChild(hint);
      var t=el('textarea','dx-t');t.style.minHeight='4.5rem';t.value=A[k]||'';t.placeholder='Своя ассоциация: на что похоже слово, какая картинка в голове…';body.appendChild(t);
      t.oninput=function(){save(k,t.value)};
      if(i)btn('← Назад',function(){i--;step()},body);
      if(i<words.length-1)btn('Дальше →',function(){i++;step()},body);
      var none=words.filter(function(x){return !ready(x)&&!A[x]}).slice(0,10);
      if(none.length){var c=btn('🤖 Попросить ИИ придумать ('+none.length+')',function(){
          window.CP.copy('Придумай для каждого '+(lang==='ko'?'корейского':en?'английского':'немецкого')+' слова короткую смешную ассоциацию '+(lang==='ko'?'на украинском':'на русском')+' (созвучие или картинка), чтобы легко запомнить значение. По одной строке на слово: '+none.join('; ')+'.',function(){c.textContent='✓ Просьба скопирована: вставь её в чат с ИИ'})},body)}}
    function start(){words=src[pick.value][1].slice();i=0;step()}
    pick.onchange=start;start()}
  btn('🧠 Ассоциации',screen,pane,'rvb');
})();
