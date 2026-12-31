/* Стартовый экран («Начало»): слово дня, что повторить, урок и тренажёр der · die · das. */
(function(){
  var list=document.getElementById('list'),tabs=document.getElementById('tabs'),q=document.getElementById('q'),W=window.DW||window.EW,en=!window.DW,lang=en?'en':'de';
  function id(w){return en?w.en:w.de}
  if(!list||!tabs||!q||!W)return;
  var L=window.LEVELS||{},F=window.FREQ||{},D=window.DEFS||{},E=window.EMO||{};
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
  function press(text){var b=[].filter.call(document.querySelectorAll('button'),function(x){return x.textContent.indexOf(text)>=0&&!x.closest('#home')})[0];if(b)b.click()}
  var st=el('style');st.textContent='#home{max-width:640px;margin:0 auto;display:grid;gap:.7rem}#home .glass-card{padding:1rem 1.2rem;text-align:center}#home .big{font-size:1.5rem;font-weight:700}#home button{padding:.65rem 1.1rem;margin:.25rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:rgba(121,184,255,.16);color:#fff;font:inherit;cursor:pointer}#home button.ok{background:rgba(74,222,128,.3);border-color:#4ade80}#home button.no{background:rgba(248,113,113,.3);border-color:#f87171}';
  document.head.appendChild(st);
  var AK=/^(der|die|das) ([^ ,()\/]+)/,NOUNS;
  function nouns(){if(NOUNS)return NOUNS;var mine=read('review_de'),f=read('de_folders');Object.keys(f).forEach(function(n){f[n].forEach(function(k){mine[k]=1})});
    var own=W.filter(function(w){return mine[w.de]&&AK.test(w.de)});
    var common=W.filter(function(w){return AK.test(w.de)&&/^(A1|A2|B1)$/.test(L[w.de]||'')}).sort(function(a,b){return (F[b.de]||0)-(F[a.de]||0)}).slice(0,600);
    return NOUNS=own.length>=10?own:own.concat(common)}
  function artikel(box){var ok=0,all=0;
    function next(){box.textContent='';var a=nouns(),w=a[Math.random()*a.length|0],m=w.de.match(AK);
      box.appendChild(el('div','m','🎯 der · die · das'+(all?' · верно '+ok+' из '+all:'')));
      box.appendChild(el('div','big','___ '+m[2]));box.appendChild(el('div','m',w.ru));
      var done=false,row=el('div');['der','die','das'].forEach(function(x){var b=el('button','dx-b',x);b.onclick=function(){if(done)return;done=true;all++;
        var right=x===m[1];b.classList.add(right?'ok':'no');if(right){ok++;setTimeout(next,700);return}
        [].forEach.call(row.children,function(c){if(c.textContent===m[1])c.classList.add('ok')});
        box.appendChild(el('div','',w.de));if(w.ex&&w.ex!=='—')box.appendChild(el('div','m',w.ex));
        var n=el('button','dx-b','Дальше');n.onclick=next;box.appendChild(n);n.focus()};row.appendChild(b)});
      box.appendChild(row)}
    next()}
  function draw(){
    var on=tabs.querySelector('button.on');if(!on||on.dataset.t!=='all'||q.value||list.childElementCount)return;
    var home=el('div');home.id='home';
    var pool=W.filter(function(w){return L[id(w)]==='B1'&&D[id(w)]&&w.ex&&w.ex!=='—'});
    if(pool.length){var w=pool[Math.floor(Date.now()/864e5)*7919%pool.length],c=el('div','glass-card');
      c.appendChild(el('div','m','Слово дня'));c.appendChild(el('div','big',(E[id(w)]?E[id(w)]+' ':'')+id(w)));c.appendChild(el('div','',w.ru));
      c.appendChild(el('div','m',w.ex));home.appendChild(c)}
    var r=read('review_'+lang),due=Object.keys(r).filter(function(k){return r[k].d<=Date.now()}).length,go=el('div','glass-card');
    var rep=el('button','dx-b',due?'🔁 Повторить сегодня · '+due:'🔁 Повторять пока нечего');
    rep.onclick=function(){if(due)press('Повторить сегодня');else if(window.toast)window.toast('Положи слово в папку 📂 и нажми там «Учить по расписанию»')};
    var les=el('button','dx-b','⏱ Урок на 5 минут');les.onclick=function(){press('Урок на 5')};
    go.appendChild(rep);if(!en)go.appendChild(les);home.appendChild(go);
    if(!en){var art=el('div','glass-card');var s=el('button','dx-b','🎯 Тренировать der · die · das');s.onclick=function(){artikel(art)};art.appendChild(s);home.appendChild(art)}
    list.appendChild(home)}
  new MutationObserver(function(){var h=document.getElementById('home');if(h&&list.childElementCount>1)h.remove();else if(!list.childElementCount)setTimeout(draw,60)}).observe(list,{childList:true});
  setTimeout(draw,300);
})();
