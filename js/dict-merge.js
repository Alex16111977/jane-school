/* Дубли: «gehen» и «gehen, ging, ist gegangen», «die Hose» и «die Hose, -n» показываем одной карточкой.
   Данные в файлах не меняются; папки и повторение переносятся на оставшееся слово.
   Подключать после de-words-all.js, de-levels.js, de-forms.js и до скрипта страницы. */
(function(){
  var W=window.DW;if(!W)return;
  var by={},moved={},L=window.LEVELS||{},F=window.DF=window.DF||{},ORDER={A1:1,A2:2,B1:3,B2:4,C1:5,C2:6};
  W.forEach(function(w){if(w.de.indexOf(',')<0)by[w.de]=w});
  function join(a,b){var seen={},out=[];[a,b].forEach(function(s){String(s||'').split(/\s*[,;]\s*/).forEach(function(x){var k=x.toLowerCase();if(x&&!seen[k]){seen[k]=1;out.push(x)}})});return out.join(', ')}
  var keep=W.filter(function(w){
    var m=w.de.match(/^([^,]+), (.+)$/);if(!m)return true;
    var base=m[1],tail=m[2],t=by[base];if(!t)return true;
    /* только список форм: окончание множественного числа или прошедшее время с причастием */
    var noun=/^(der|die|das) /.test(base)&&/^[-¨⸚–]\S*$/.test(tail),
        verb=/^(sich )?[a-zäöü]+n$/.test(base)&&/^[^,]+, (ist |hat )?\S*(ge\S+|\S+(t|en))$/.test(tail);
    if(!noun&&!verb)return true;
    if(t.ru!==w.ru){t.ru=join(t.ru,w.ru)}
    if(w.en&&t.en!==w.en)t.en=join(t.en,w.en);
    if((!t.ex||t.ex==='—')&&w.ex)t.ex=w.ex;
    if(verb&&!F[base])F[base]=tail.replace(', ',' · ');
    var a=L[w.de],b=L[base];if(a&&(!b||ORDER[a]<ORDER[b]))L[base]=a;
    moved[w.de]=base;return false});
  W.length=0;Array.prototype.push.apply(W,keep);
  function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  var f=read('de_folders'),changed=false;
  if(f){Object.keys(f).forEach(function(n){var seen={};var a=f[n].map(function(k){if(moved[k]){changed=true;return moved[k]}return k}).filter(function(k){return seen[k]?false:seen[k]=1});f[n]=a});if(changed)write('de_folders',f)}
  var r=read('review_de');changed=false;
  if(r){Object.keys(r).forEach(function(k){var t=moved[k];if(!t)return;if(!r[t]||r[k].l>r[t].l)r[t]=r[k];delete r[k];changed=true});if(changed)write('review_de',r)}
  window.DMERGED=moved;
})();
