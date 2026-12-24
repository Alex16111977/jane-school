/* «Учить / Повторить»: свои слова с интервальным повторением, хранится в браузере */
window.Review=function(o){
  var LS='review_'+o.lang,S={},DAY=864e5,STEPS=[3,7,30,90],cur=null,open=false,rev=false,IDX=null;
  try{S=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}
  try{rev=localStorage.getItem(LS+'_dir')==='1'}catch(e){}
  function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
  function esc(s){return String(s==null?'':s).replace(/&(?!#?\w+;)/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  function word(k){if(!IDX){IDX={};o.words().forEach(function(w){var x=o.key(w);if(!(x in IDX))IDX[x]=w})}return IDX[k]}
  function keys(){return Object.keys(S).filter(word)}
  function due(){var n=Date.now();return keys().filter(function(k){return S[k].d<=n}).sort(function(a,b){return S[a].d-S[b].d})}
  var st=document.createElement('style');
  st.textContent='.rvb{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.18);color:inherit;border-radius:999px;padding:.25rem .8rem;font:inherit;font-size:.8rem;cursor:pointer}.rvb.on{background:rgba(94,234,212,.16);border-color:rgba(94,234,212,.6)}.rv{text-align:center;padding:1.6rem 1rem}.rv .big{font-size:1.7rem;font-weight:700;margin:.4rem 0}.rv .em{font-size:2.6rem}.rv .rvb{font-size:.95rem;padding:.6rem 1.2rem;margin:.3rem}.rv .ans{margin-top:1rem;line-height:1.6}';
  document.head.appendChild(st);
  function badge(){var t=document.querySelector('[data-t="p"]');if(t){var n=due().length;t.textContent='🔁 Повторить'+(n?' · '+n:'')}}
  /* файл читается глазами: слово — перевод (повторить дата) */
  function day(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function toText(){return 'Мои слова ('+(o.lang==='de'?'немецкий':'английский')+')\r\n\r\n'+keys().map(function(k){var v=o.view(word(k));
    return k+' — '+String(v.tr).replace(/&#?\w+;/g,' ')+'   (повторить '+day(S[k].d)+', ступень '+(S[k].l||0)+')'}).join('\r\n')+'\r\n'}
  function fromText(t){t=t.replace(/^\ufeff/,'');if(t.charAt(0)==='{')return JSON.parse(t); /* старый файл */
    var words={},n=0;t.split(/\r?\n/).forEach(function(line){var m=line.match(/^(.+?) — .*\(повторить (\d{4}-\d\d-\d\d), ступень (\d+)\)\s*$/);
      if(m){words[m[1]]={d:new Date(m[2]+'T00:00:00').getTime(),l:+m[3]};n++}});
    var lang=/^Мои слова \(немецкий\)/.test(t)?'de':/^Мои слова \(английский\)/.test(t)?'en':'';return {lang:lang,words:n?words:null}}
  function btn(k){return '<button type="button" class="rvb'+(S[k]?' on':'')+'" data-rv="'+esc(k)+'">'+(S[k]?'✓ Учу':'➕ Учить')+'</button>'}
  function screen(cnt){
    var q=due(),all=keys().length;
    cnt.textContent='Моих слов: '+all+' · повторить сейчас: '+q.length;
    var dir='<button type="button" class="rvb" data-a="dir">⇄ '+(rev?'Перевод → слово':'Слово → перевод')+'</button>';
    var file='<div style="margin-top:1.2rem"><button type="button" class="rvb" data-a="save">💾 Сохранить мои слова</button> <button type="button" class="rvb" data-a="load">📂 Загрузить из файла</button></div>';
    if(!all)return '<div class="glass-card rv">Пока пусто. Найдите слово и нажмите «➕ Учить».'+file+'</div>';
    if(!q.length){var next=Math.min.apply(null,keys().map(function(k){return S[k].d}));
      return '<div class="glass-card rv">'+dir+'<div class="big">🎉 На сейчас всё</div><div class="m">Следующее слово: '+new Date(next).toLocaleDateString('ru-RU')+'</div>'+file+'</div>'}
    if(q.indexOf(cur)<0){cur=q[0];open=false}
    var w=word(cur),v=o.view(w),def=(window.DEFS||{})[cur]||'',emo=(window.EMO||{})[cur]||'';
    var ask=rev?'<div class="big">'+esc(v.tr)+'</div>':'<div class="big">'+esc(v.word)+'</div>';
    var h='<div class="glass-card rv">'+dir+'<div class="em">'+emo+'</div>'+ask+'<div class="m">🗣 Сначала скажите вслух предложение с этим словом</div>';
    if(!open)return h+'<div class="ans"><button type="button" class="rvb" data-a="show">Показать ответ</button></div>'+file+'</div>';
    return h+'<div class="ans"><div class="big">'+esc(rev?v.word:v.tr)+'</div>'+(v.more?'<div class="m">'+esc(v.more)+'</div>':'')+(def?'<div style="color:#b8c7ff">📖 '+esc(def)+'</div>':'')+(v.ex?'<div class="m">'+esc(v.ex)+'</div>':'')+
      '<div><button type="button" class="rvb" data-a="0">😵 Не помню</button><button type="button" class="rvb" data-a="1">🤔 С трудом</button><button type="button" class="rvb" data-a="2">😎 Знаю</button></div>'+
      '<div><button type="button" class="rvb" data-a="del">Убрать из списка</button></div></div>'+file+'</div>'}
  o.list.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.rvb');if(!b)return;
    var k=b.getAttribute('data-rv');
    if(k!==null){if(S[k])delete S[k];else S[k]={l:0,d:Date.now()};save();badge();
      b.classList.toggle('on',!!S[k]);b.textContent=S[k]?'✓ Учу':'➕ Учить';return}
    var a=b.getAttribute('data-a'),now=Date.now();
    if(a==='save'){var l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['\ufeff'+toText()],{type:'text/plain;charset=utf-8'}));
      l.download='moi-slova-'+o.lang+'-'+day(Date.now())+'.txt';l.click();return}
    if(a==='load'){var inp=document.createElement('input');inp.type='file';inp.accept='.txt,.json';
      inp.onchange=function(){var r=new FileReader();r.onload=function(){
        try{var d=fromText(r.result);if(d.lang!==o.lang||!d.words)throw 0;
          /* слова добавляются к тем, что уже есть: прогресс в браузере не затирается */
          var n=0;for(var k in d.words){var v=d.words[k];if(!S[k]&&v&&typeof v.d==='number'){S[k]={l:+v.l||0,d:v.d};n++}}
          save();badge();o.redraw();alert('Добавлено слов: '+n)}catch(x){alert('Этот файл не подходит для этого словаря.')}};
        r.readAsText(inp.files[0])};
      inp.click();return}
    if(a==='dir'){rev=!rev;open=false;try{localStorage.setItem(LS+'_dir',rev?'1':'0')}catch(x){}}
    else if(a==='show')open=true;
    else if(S[cur]){
      if(a==='del')delete S[cur];
      else if(a==='0')S[cur]={l:0,d:now}; /* вернётся в этой же тренировке */
      else if(a==='1')S[cur]={l:0,d:now+DAY};
      else{var l=S[cur].l||0;S[cur]={l:l+1,d:now+STEPS[Math.min(l,STEPS.length-1)]*DAY}}
      save();cur=null;open=false;badge()}
    o.redraw()});
  return {btn:btn,screen:screen,badge:badge}
};
