/* Словари (немецкий, английский, корейский), кнопка «Аргументы по темам»: темы, вопросы, аргументы в 4 шага. {слово|перевод} — новое слово из словаря.
   Аргумент: [сторона, 4 раза [фраза, перевод на русский]] */
(function(){
var T=window.ARG||[];
var L=window.DICT_LANG==='ko'?'ko':window.EW?'en':'de';
var CFG={
de:{k:['Behauptung','Grund','Beispiel','Folge'],
 f:[['Meinung','Meiner Meinung nach … · Ich finde, dass … · Ich bin davon überzeugt, dass …'],['Begründen','…, weil … · Denn … · Das liegt daran, dass …'],['Beispiel','Zum Beispiel … · Nehmen wir an, … · Bei mir war es so: …'],['Widersprechen','Das sehe ich anders. · Einerseits …, andererseits … · Da hast du recht, aber …'],['Schluss','Deshalb … · Alles in allem … · Für mich steht fest: …']],
 g:['arbeit komm_team','alltag','geld wirt','natur','gesund','medien auto','ausb denken_wiss','gefuehl_char gefuehl_fam gefuehl_aeus','reisen','polit recht']},
en:{k:['Opinion','Reason','Example','Result'],
 f:[['Opinion','In my opinion … · I think that … · I’m convinced that …'],['Reason','… because … · That’s why … · The reason is that …'],['Example','For example … · Let’s say … · In my case …'],['Disagreeing','I see it differently. · On the one hand …, on the other hand … · You’re right, but …'],['Conclusion','So … · All in all … · For me it’s clear that …']],
 g:['jobs ben komm','alltag_haus','fin eco','natur','gesund','medien tech','ausb','gefuehl','reisen','recht_staat recht_gesetz recht_soz']},
ko:{k:['주장','이유','예','결과'],
 f:[['Мнение','제 생각에는 … · 저는 …고 생각해요 · 저는 …다고 확신해요'],['Причина','왜냐하면 …기 때문이에요 · …(으)니까요 · 그 이유는 …'],['Пример','예를 들어 … · …다고 해 봐요 · 제 경우에는 …'],['Возражение','저는 다르게 생각해요 · 한편으로는 …, 다른 한편으로는 … · 맞아요, 하지만 …'],['Вывод','그래서 … · 결국 … · 제가 보기에는 …']],
 g:['office professions','house bathroom city','money','animals seasons space','health body symptoms sports','phone communication','school','emotions personality people_types romance marriage','travel transport places','']}
}[L];
/* слова словаря по теме */
var WORDS=window.DW||window.EW||[];
function head(w){return String(w.de||w.en).split(/,|\(/)[0].trim().replace(/^(der|die|das|sich|to) /,'')}
function ru(w){return w.rus||w.ru}
var IDX;
function find(x){if(!IDX){IDX={};WORDS.forEach(function(w){var k=head(w).toLowerCase();if(!IDX[k])IDX[k]=w})}return IDX[x.toLowerCase()]}
function bank(i){var pre=CFG.g[i]?CFG.g[i].split(' '):[],d=el('details','arg-bank'),all=WORDS.filter(function(w){return pre.some(function(p){return String(w.g||'').indexOf(p)===0})});if(!all.length)return document.createTextNode('');
  d.appendChild(el('summary',null,'📚 Слова по теме из словаря · '+all.length));
  var body=el('div'),more=el('button','arg-btn','🎲 Другие 30');more.type='button';
  function fill(){body.textContent='';var a=all.slice();for(var i=0;i<30&&a.length;i++){var w=a.splice(Math.floor(Math.random()*a.length),1)[0],r=el('div','arg-f');var h=el('b','rd-w arg-w',w.de||w.en);h.onclick=function(){if(window.RD)window.RD.show(h,head(w).toLowerCase(),w)};r.appendChild(h);r.appendChild(document.createTextNode(' — '+ru(w)));if(w.ex)r.appendChild(tap(el('div','arg-m'),w.ex));body.appendChild(r)}}
  more.onclick=fill;d.appendChild(body);d.appendChild(more);d.addEventListener('toggle',function(){if(d.open&&!body.firstChild)fill()});return d}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function tap(parent,text,cls,w){text.split(/(\p{L}+(?:['’-]\p{L}+)*)/u).forEach(function(part,i){if(!part)return;
  if(!(i%2)){parent.appendChild(document.createTextNode(part));return}
  var sp=el('span','rd-w'+(cls?' '+cls:''),part);sp.onclick=function(e){e.preventDefault();e.stopPropagation();if(window.RD)window.RD.show(sp,part.toLowerCase(),w)};parent.appendChild(sp)});return parent}
var list=document.getElementById('list');if(!list)return;
var open=[].filter.call(document.querySelectorAll('button'),function(b){return b.textContent.indexOf('Разобрать текст')>=0})[0];if(!open)return;
var btn=document.createElement('button');btn.type='button';btn.className=open.className;btn.textContent='🧠 Аргументы по темам';open.parentNode.insertBefore(btn,open.nextSibling);
function show(){list.textContent='';var c=document.getElementById('cnt');if(c)c.textContent='';var box=el('div');box.id='arg-box';box.style.textAlign='left';list.appendChild(box);
function rich(s,words){var p=el('span');s.split(/(\{[^}]+\})/).forEach(function(part){var m=part.match(/^\{([^|}]+)(?:\|([^}]+))?\}$/);if(m){var w=find(m[1]),tr=m[2]||(w&&ru(w));tap(p,m[1],'arg-w',w);if(tr)words.push(m[1]+' — '+tr)}else if(part)tap(p,part)});return p}
var st=el('style');st.textContent='#arg-box details{border:1px solid rgba(163,113,247,.3);border-radius:14px;padding:.6rem .9rem;margin:.6rem 0}#arg-box summary{cursor:pointer;font-weight:700}.arg-q{margin:1rem 0 .4rem;color:#c8a5ff;font-size:1.05rem}.arg-a{border-left:3px solid #86efac;padding:.4rem .7rem;margin:.5rem 0;background:rgba(255,255,255,.03);border-radius:0 10px 10px 0;line-height:1.55}.arg-a.contra{border-left-color:#fca5a5}.arg-s{display:block;margin:.2rem 0}.arg-k{display:inline-block;min-width:5.6rem;font-size:.75rem;opacity:.6}.arg-w{color:#fde68a}.arg-t{margin:0 0 .35rem 5.6rem}.arg-m{font-size:.82rem;opacity:.7;margin-top:.3rem}.arg-btn{margin-top:.4rem;border:1px solid rgba(255,255,255,.2);background:none;color:inherit;border-radius:20px;padding:.15rem .7rem;font-size:.8rem;cursor:pointer}.arg-f{font-size:.9rem;margin:.25rem 0}';
box.appendChild(st);
box.appendChild(el('p','arg-m','Выбери тему. Прочитай аргумент, потом закрой и скажи то же самое своими словами: '+CFG.k.join(' → ')+'. Нажми на любое слово — покажу перевод. Жёлтые слова — из словаря.'));
var bk=el('details');bk.appendChild(el('summary',null,'🧰 Фразы, чтобы перефразировать'));CFG.f.forEach(function(f){var d=el('div','arg-f');d.appendChild(el('b',null,f[0]+': '));d.appendChild(document.createTextNode(f[1]));bk.appendChild(d)});box.appendChild(bk);
T.forEach(function(t,ti){var d=el('details');d.appendChild(el('summary',null,t[0]+' · '+t[1].length));d.appendChild(bank(ti));t[1].forEach(function(q){var qh=el('div','arg-q','❓ ');tap(qh,q[0][0]);d.appendChild(qh);d.appendChild(el('div','arg-m',q[0][1]));
  q[1].slice().sort(function(x,y){return y[0]-x[0]}).forEach(function(a){
  var c=el('div','arg-a '+(a[0]?'pro':'contra')),words=[],trs=[];c.appendChild(el('b',null,a[0]?'👍 Pro':'👎 Contra'));
  CFG.k.forEach(function(k,i){var s=el('span','arg-s');s.appendChild(el('span','arg-k',k));s.appendChild(rich(a[i+1][0],words));c.appendChild(s);
    var t=el('div','arg-m arg-t',a[i+1][1]);t.hidden=true;trs.push(t);c.appendChild(t)});
  if(words.length)c.appendChild(el('div','arg-m',words.join(' · ')));
  var b=el('button','arg-btn','Перевод');b.type='button';b.onclick=function(){trs.forEach(function(t){t.hidden=!t.hidden})};c.appendChild(b);d.appendChild(c)})});box.appendChild(d)});
if(window.RD)box.appendChild(window.RD.list());
}
btn.onclick=show;
})();
