/* фильтр словаря по уровню A1–C2 (window.LEVELS={слово:уровень}) */
window.freqWords=function(a){var F=window.FREQ||{};return a.filter(function(w){return F[w.en&&window.EW?w.en:w.de]}).sort(function(x,y){var i=window.EW?'en':'de';return F[y[i]]-F[x[i]]})};
window.Level=function(o){
  var cur='',L=window.LEVELS||{},all=o.words,cache={'':all};
  var box=document.createElement('div');box.style.cssText='display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0';
  box.innerHTML=['','A1','A2','B1','B2','C1','C2'].map(function(l){return '<button type="button" class="rvb'+(l?'':' on')+'" data-l="'+l+'">'+((window.LEVEL_NAMES||{})[l]||l||'⭐ Все уровни')+'</button>'}).join('');
  o.after.parentNode.insertBefore(box,o.after.nextSibling);
  box.onclick=function(e){var b=e.target.closest('[data-l]');if(!b)return;cur=b.getAttribute('data-l');
    [].forEach.call(box.children,function(x){x.classList.toggle('on',x===b)});o.change()};
  var LK='dict_level_'+(window.DICT_LANG||(window.EW?'en':'de'));
  box.addEventListener('click',function(){try{localStorage.setItem(LK,cur)}catch(e){}});
  setTimeout(function(){var v;try{v=localStorage.getItem(LK)}catch(e){}var b=v&&box.querySelector('[data-l="'+v+'"]');if(b)b.click()},0);
  return {cur:function(){return cur},
    words:function(){if(cache[cur])return cache[cur];var C=window.CORE||{},Z=window.ZIPF,a=all.filter(function(w){return L[o.key(w)]===cur});
      if(Z)a.sort(function(x,y){var i=o.key(x),j=o.key(y);return (C[j]||0)-(C[i]||0)||(Z[j]||0)-(Z[i]||0)});return cache[cur]=a},
    badge:function(k){var F=(window.FREQ||{})[k];return ((window.CORE||{})[k]?' <span title="ядро: базовое частое слово" style="font-size:.7rem;opacity:.7;border:1px solid currentColor;border-radius:6px;padding:0 .3em">ядро</span>':'')+(F?' <span title="часто повторяется" style="font-size:.8rem">🔥'+F+'</span>':'')+((window.MEDIA||{})[k]?' <span title="из видео или песни" style="font-size:.8rem">🎬</span>':'')+(L[k]?' <span class="m" style="font-size:.7rem;border:1px solid rgba(255,255,255,.2);border-radius:6px;padding:0 .3rem">'+L[k]+'</span>':'')}}
};
