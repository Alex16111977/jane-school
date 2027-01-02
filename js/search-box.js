/* Поиск в словарях: крестик «стереть» и подсказки слов во время набора.
   Берёт W и TR из самой страницы словаря. */
(function(){
  var q=document.getElementById('q');if(!q||typeof W==='undefined')return;
  var st=document.createElement('style');
  st.textContent='.sbx{position:relative;flex:1;display:flex}.sbx input{width:100%;min-width:0;box-sizing:border-box;padding-right:3rem!important}.sbx input::-webkit-search-cancel-button{-webkit-appearance:none}'
   +'.sbx-x{position:absolute;right:.5rem;top:0;bottom:0;margin:auto;width:2.1rem;height:2.1rem;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:1.3rem;line-height:1;cursor:pointer}.sbx-x[hidden],.sbx-l[hidden]{display:none}'
   +'.sbx-l{position:absolute;left:0;right:0;top:100%;z-index:50;margin-top:.3rem;background:#161628;border:1px solid rgba(121,184,255,.35);border-radius:14px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.5)}'
   +'.sbx-o{display:block;width:100%;text-align:left;border:0;background:none;color:#fff;font:inherit;padding:.55rem 1rem;cursor:pointer}.sbx-o span{color:rgba(226,232,240,.55);margin-left:.6rem;font-size:.9em}.sbx-o.on,.sbx-o:hover,.sbx-r.on{background:rgba(121,184,255,.18)}'
   +'.sbx-r{display:flex;align-items:center}.sbx-r .sbx-o{flex:1;min-width:0}.sbx-d{flex:none;width:2.6rem;align-self:stretch;border:0;background:none;color:rgba(226,232,240,.55);font-size:1.25rem;cursor:pointer}.sbx-d:hover{color:#fff;background:rgba(255,255,255,.12)}';
  document.head.appendChild(st);

  var box=document.createElement('div');box.className='sbx';q.parentNode.insertBefore(box,q);box.appendChild(q);
  var x=document.createElement('button');x.type='button';x.className='sbx-x';x.textContent='×';x.title='Стереть (Esc)';x.setAttribute('aria-label','Стереть');box.appendChild(x);
  var list=document.createElement('div');list.className='sbx-l';list.hidden=true;box.appendChild(list);
  q.setAttribute('autocomplete','off');

  var en=!!window.EW,IDX,sel=-1,opts=[],silent=false;
  function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[’ʼ]/g,"'")}
  function word(w){return (en?w.en:w.de)||''}
  function bare(s){return norm(s).replace(/\([^)]*\)/g,'').replace(/^(to|a|an|the|der|die|das|ein|eine|sich) /,'').trim()}
  function index(){return IDX||(IDX=W.map(function(w){return {w:w,h:bare(word(w)),t:norm([w.ru,w.uk,w.eng,w.rus,en?w.de:w.en].filter(Boolean).join('; '))}}))}
  /* сначала слова, начинающиеся с набранного, потом по переводу; короткие выше */
  function suggest(v){var a=[],b=[],c=[];
    index().forEach(function(o){
      if(o.h.indexOf(v)===0)a.push(o);
      else if((' '+o.h).indexOf(' '+v)>0)c.push(o);
      else if(o.t.split(/\s*[;,\/]\s*/).some(function(p){return p.indexOf(v)===0}))b.push(o)});
    var base=window.baseForms?window.baseForms(v):{};
    function lead(o){var h=o.h.split(',')[0];return h===v||base[h]||o.h.split(' / ').indexOf(v)>=0?0:1}
    index().forEach(function(o){if((base[o.h.split(',')[0]]||o.h.split(' / ').indexOf(v)>0)&&a.indexOf(o)<0){a.push(o);var i=c.indexOf(o);if(i>=0)c.splice(i,1)}});
    function short(m,n){return lead(m)-lead(n)||(Object.keys(base).length?/^(der|die|das) /.test(word(m.w))-/^(der|die|das) /.test(word(n.w)):0)||m.h.length-n.h.length||m.h.localeCompare(n.h)}
    var seen={};return a.sort(short).concat(Object.keys(base).length?[]:b.sort(short),c.sort(short)).filter(function(o){if(seen[o.h])return false;return seen[o.h]=1}).slice(0,8)}
  function close(){list.hidden=true;sel=-1}
  /* недавние запросы: показываются по клику в пустую строку */
  var KEY=(window.DICT_LANG||(en?'en':'de'))+'_recent';
  function recent(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}}
  function remember(v){v=v.trim();if(v.length<(window.DICT_LANG==='ko'?1:2))return;var a=recent().filter(function(x){return x.toLowerCase()!==v.toLowerCase()});a.unshift(v);
    try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,10)))}catch(e){}}
  function history(){var a=recent();if(!a.length)return close();opts=a.map(function(v){return {v:v}});sel=-1;list.textContent='';
    opts.forEach(function(o){var r=document.createElement('div');r.className='sbx-r';
      var b=document.createElement('button');b.type='button';b.className='sbx-o';b.textContent='🕘 '+o.v;
      b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){pick(o)};
      var d=document.createElement('button');d.type='button';d.className='sbx-d';d.textContent='×';d.title='Убрать из недавних';d.setAttribute('aria-label','Убрать из недавних: '+o.v);
      d.onmousedown=function(e){e.preventDefault()};d.onclick=function(){forget(o.v)};
      r.appendChild(b);r.appendChild(d);list.appendChild(r)});
    list.hidden=false}
  function forget(v){try{localStorage.setItem(KEY,JSON.stringify(recent().filter(function(x){return x!==v})))}catch(e){}history()}
  function show(){var v=bare(q.value);x.hidden=!q.value;if(!q.value)return history();if(v.length<(window.DICT_LANG==='ko'?1:2))return close();
    opts=suggest(v);if(!opts.length)return close();sel=-1;list.textContent='';
    opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.className='sbx-o';b.textContent=word(o.w);
      var s=document.createElement('span');s.textContent=(typeof TR==='function'?TR(o.w):o.w.ru)||'';b.appendChild(s);
      b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){pick(o)};list.appendChild(b)});
    list.hidden=false}
  function run(){q.dispatchEvent(new Event('input',{bubbles:true}))}
  function pick(o){q.value=o.v||word(o.w).replace(/\([^)]*\)/g,'').replace(/^(der|die|das) /,'').trim();remember(q.value);silent=true;run();silent=false;x.hidden=false;close();q.blur()}
  function clear(){q.value='';run();q.focus()}
  x.onclick=clear;
  q.addEventListener('input',function(){if(!silent)show()});
  q.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();if(!list.hidden)close();else clear();return}
    if(e.key==='Enter'){if(sel>=0&&!list.hidden)pick(opts[sel]);else{remember(q.value);close()}return}
    if(list.hidden||(e.key!=='ArrowDown'&&e.key!=='ArrowUp'))return;
    e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:sel<0?0:-1)+opts.length)%opts.length;
    [].forEach.call(list.children,function(c,i){c.classList.toggle('on',i===sel)})});
  /* клик в поле выделяет старое слово: новое можно печатать сразу поверх */
  q.addEventListener('focus',function(){setTimeout(function(){q.select();if(!q.value)history()},0)});
  q.addEventListener('click',function(){if(!q.value)history()});
  q.addEventListener('change',function(){remember(q.value)});
  q.addEventListener('blur',close);
  x.hidden=!q.value;
})();
