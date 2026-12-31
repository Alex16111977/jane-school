/* Дубли в английском: «artificial intelligence (AI)» и «artificial intelligence» с тем же переводом — одна карточка.
   Разные значения («face» — лицо, «to face a challenge» — столкнуться) остаются отдельно. Данные в файлах не меняются. */
(function(){
  var W=window.EW;if(!W)return;
  function key(s){return s.toLowerCase().replace(/\([^)]*\)/g,'').replace(/^(to|a|an|the) /,'').replace(/[.!?,]/g,'').replace(/\s+/g,' ').trim()}
  function meanings(w){return String(w.ru||'').toLowerCase().replace(/\([^)]*\)/g,'').replace(/ё/g,'е').split(/\s*[,;\/!?]\s*|\.\s*/).map(function(x){return x.trim()}).filter(Boolean)}
  function rank(w){return (/\(\S+ed|\([a-z]+, [a-z]+\)/.test(w.en)?0:/\(/.test(w.en)?2:1)*1000+w.en.length} /* с формами «(wove, woven)» — главная */
  var g={},moved={};W.forEach(function(w){var k=key(w.en);if(k)(g[k]=g[k]||[]).push(w)});
  Object.keys(g).forEach(function(k){var a=g[k];if(a.length<2)return;a.sort(function(x,y){return rank(x)-rank(y)});
    var kept=[];a.forEach(function(w){var m=meanings(w),t=kept.filter(function(x){return meanings(x).some(function(y){return m.indexOf(y)>=0})})[0];
      if(!t)return kept.push(w);if(t.en!==w.en)moved[w.en]=t.en;else moved['\u0000'+W.indexOf(w)]=1;w.__dup=1})});
  var rest=W.filter(function(w){return !w.__dup});W.length=0;Array.prototype.push.apply(W,rest);
  function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  var f=read('en_folders'),ch=false;
  if(f){Object.keys(f).forEach(function(n){var seen={};f[n]=f[n].map(function(k){if(moved[k]){ch=true;return moved[k]}return k}).filter(function(k){return seen[k]?false:seen[k]=1})});if(ch)write('en_folders',f)}
  var r=read('review_en');ch=false;
  if(r){Object.keys(r).forEach(function(k){var t=moved[k];if(!t)return;if(!r[t]||r[k].l>r[t].l)r[t]=r[k];delete r[k];ch=true});if(ch)write('review_en',r)}
})();
