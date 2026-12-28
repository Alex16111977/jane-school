/* числа на кнопках словаря, чтобы было видно, что это подборки, а что весь словарь */
(function(){
var de=!!window.DW,W=window.W; /* английская страница объединяет повторы, считаем то, что она показывает */
var F=window.FREQ||{},M=window.MEDIA||{},key=de?'de':'en';
function num(t,n){var b=document.querySelector('#tabs [data-t="'+t+'"]');if(b)b.textContent=b.textContent.replace(/ · \d+$/,'')+' · '+n}
function label(t,s){var b=document.querySelector('#tabs [data-t="'+t+'"]');if(b)b.textContent=s}
label('f','🔥 Частые на сайте');label('m','🧩 Синонимы');label('w','📚 Все по темам');
num('all',W.length);num('w',W.length);
num('f',W.filter(function(w){return F[w[key]]}).length);
num('v',W.filter(function(w){return M[w[key]]}).length);
})();
