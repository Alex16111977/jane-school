/* Значок «скопировать» у каждого слова: в буфер попадает чистый текст «смайлик слово — перевод» + пример. */
(function(){
  var ICON='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';
  var OK='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
  var st=document.createElement('style');
  st.textContent='.cp{display:inline-flex;vertical-align:middle;margin-left:.45rem;padding:.2rem;background:none;border:0;cursor:pointer;color:rgba(226,232,240,.4)}.cp:hover,.cp:focus-visible{color:#fff}.cp-sel{display:none;vertical-align:middle;margin-left:.45rem;width:1.15rem;height:1.15rem;cursor:pointer}body.selmode .cp-sel{display:inline-block}';
  document.head.appendChild(st);

  var ROWS='.wd,.ew-row,.sr,.lr';
  function clean(el){if(!el)return '';var c=el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('.cp,small,i.ew-f,button'),function(x){x.remove()});
    return c.textContent.replace(/\s+/g,' ').trim()}
  /* куда ставить значок: рядом с самим словом */
  function head(row){
    if(row.classList.contains('wd'))return row.querySelector(':scope>div>b');
    if(row.classList.contains('ew-row'))return row.querySelector(':scope>.en');
    return row.querySelector(':scope>div[lang]')||(row.matches('.lr:not(.lh)')?row.children[0]:null)} /* идиомы, предложения и строки таблиц */
  function text(row){
    if(row.matches('.lr')&&!row.querySelector(':scope>div[lang]'))return [].map.call(row.children,clean).filter(Boolean).join(' — ');
    var word=clean(head(row)),tr='',other='',ex='';
    if(row.classList.contains('wd')){
      var box=row.children[1],m=box.querySelector('.m');other=clean(m);
      tr=[].filter.call(box.childNodes,function(n){return n.nodeType===3}).map(function(n){return n.textContent}).join('').trim();
      var e=[].filter.call(row.querySelectorAll(':scope>.ex'),function(x){return !x.getAttribute('style')&&!x.querySelector('details')})[0];ex=clean(e)}
    else if(row.classList.contains('ew-row')){
      tr=clean(row.querySelector('.ru'));other=clean(row.querySelector('.de'));
      var x=[].filter.call(row.querySelectorAll(':scope>.ex'),function(x){return x.textContent.indexOf('📖')!==0&&x.style.color===''})[0];ex=clean(x)}
    else if(row.classList.contains('sr'))tr=clean(row.querySelector('.m'));
    else{var d=row.children[1];tr=[].filter.call(d.childNodes,function(n){return n.nodeType===3}).map(function(n){return n.textContent}).join('').trim();
      ex=clean(row.querySelector(':scope>.ex'))}
    var first=word+(tr?' — '+tr:'')+(other?' ('+other+')':'');
    return ex&&ex!=='—'?first+'\n'+ex:first}

  function add(row){var h=head(row);if(!h||h.querySelector('.cp'))return;
    var b=document.createElement('button');b.type='button';b.className='cp';b.title='Скопировать';b.setAttribute('aria-label','Скопировать');b.innerHTML=ICON;
    h.appendChild(b);
    var c=document.createElement('input');c.type='checkbox';c.className='cp-sel';c.setAttribute('aria-label','Выбрать');c.checked=PICK.has(text(row));h.appendChild(c)}
  /* выбор нескольких слов: копятся по тексту, поэтому переживают новый поиск */
  var PICK=new Set();
  function changed(){document.dispatchEvent(new CustomEvent('cp-pick',{detail:PICK.size}))}
  document.addEventListener('change',function(e){var c=e.target;if(!c.classList||!c.classList.contains('cp-sel'))return;
    var t=text(c.closest(ROWS));if(c.checked)PICK.add(t);else PICK.delete(t);changed()});
  window.CP={copy:copy,all:function(){return Array.from(PICK).join('\n\n')},size:function(){return PICK.size},
    clear:function(){PICK.clear();[].forEach.call(document.querySelectorAll('.cp-sel'),function(c){c.checked=false});changed()}};
  function scan(n){if(n.matches&&n.matches(ROWS))add(n);if(n.querySelectorAll)[].forEach.call(n.querySelectorAll(ROWS),add)}
  new MutationObserver(function(list){list.forEach(function(m){[].forEach.call(m.addedNodes,scan)})}).observe(document.body,{childList:true,subtree:true});
  scan(document.body);

  /* короткое сообщение внизу; с кнопкой «Вернуть», если действие можно отменить */
  var note,noteT;
  window.toast=function(text_,undo){if(note)note.remove();clearTimeout(noteT);
    note=document.createElement('div');note.setAttribute('role','status');
    note.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:5.5rem;z-index:70;display:flex;gap:.8rem;align-items:center;max-width:92vw;padding:.7rem 1.1rem;border-radius:14px;background:#1d1d33;border:1px solid rgba(121,184,255,.5);color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.5)';
    note.appendChild(document.createTextNode(text_));
    if(undo){var u=document.createElement('button');u.type='button';u.textContent='↩ Вернуть';u.style.cssText='border:0;background:none;color:#7dd3fc;font:inherit;font-weight:700;cursor:pointer';u.onclick=function(){note.remove();undo()};note.appendChild(u)}
    document.body.appendChild(note);var n=note;noteT=setTimeout(function(){n.remove()},undo?7000:1600)};
  function fallback(t){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();
    var ok=document.execCommand('copy');a.remove();return ok}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.cp');if(!b)return;
    e.preventDefault();e.stopPropagation();
    copy(text(b.closest(ROWS)),function(){window.toast('✓ Скопировано');b.innerHTML=OK;setTimeout(function(){b.innerHTML=ICON},1200)})},true);
  function copy(t,done){
    if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,function(){if(fallback(t))done()});
    else if(fallback(t))done()}
})();
