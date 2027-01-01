/* «Учить / Повторить»: свои слова с интервальным повторением, хранится в браузере */
window.Review=function(o){
  var mix=true,opts=null,note='',LS='review_'+o.lang,S={},DAY=864e5,STEPS=[3,7,30,90],cur=null,open=false,rev=false,IDX=null;
  try{S=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}
  try{rev=localStorage.getItem(LS+'_dir')==='1'}catch(e){}
  try{mix=localStorage.getItem(LS+'_mix')!=='0'}catch(e){}
  function clean(s){return String(s).toLowerCase().replace(/[’ʼ]/g,"'").replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/[.!?,]/g,' ').replace(/\s+/g,' ').trim().replace(/^(to|a|an|the|der|die|das|sich) /,'')}
  function judge(value,word_){
    if(o.lang!=='de'){var m_=clean(value);return {ok:[word_].concat(String(word_).split(' / ')).some(function(x){return clean(x)===m_})}}
    var norm=function(s){return String(s).toLowerCase().replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/[.!?]/g,' ').replace(/\s+/g,' ').trim().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/^sich /,'')};
    var art=/^(der\/die|der|die|das) /,full=norm(word_),head=norm(String(word_).split(', ')[0]),mine=norm(value);
    if(mine===full||mine===head)return {ok:true};
    var m=head.match(art);if(!m)return {ok:false};
    var bare=head.replace(art,''),got=(mine.match(art)||[])[1];
    if(mine.replace(art,'').split(', ')[0]!==bare)return {ok:false};
    if(got&&m[1].split('/').indexOf(got)>=0)return {ok:true};
    return {ok:false,why:'Слово верное, но нужен артикль '+m[1]+'.'}}
  function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
  function esc(s){return String(s==null?'':s).replace(/&(?!#?\w+;)/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  function word(k){if(!IDX){IDX={};o.words().forEach(function(w){var x=o.key(w);if(!(x in IDX))IDX[x]=w})}return IDX[k]}
  function keys(){return Object.keys(S).filter(word)}
  function due(){var n=Date.now();return keys().filter(function(k){return S[k].d<=n}).sort(function(a,b){return S[a].d-S[b].d})}
  var st=document.createElement('style');
  st.textContent='.rv-in{width:min(20rem,100%);box-sizing:border-box;margin:.5rem 0;padding:.7rem 1rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:rgba(15,15,30,.8);color:#fff;font:inherit;text-align:center}.rv-o{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}.rv-o .rvb{font-size:.95rem;padding:.7rem}.rv-note{margin:.5rem 0;color:#fde68a}.rvb{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.18);color:inherit;border-radius:999px;padding:.25rem .8rem;font:inherit;font-size:.8rem;cursor:pointer}.rvb.on{background:rgba(94,234,212,.16);border-color:rgba(94,234,212,.6)}.rv{text-align:center;padding:1.6rem 1rem}.rv .big{font-size:1.7rem;font-weight:700;margin:.4rem 0}.rv .em{font-size:2.6rem}.rv .rvb{font-size:.95rem;padding:.6rem 1.2rem;margin:.3rem}.rv .ans{margin-top:1rem;line-height:1.6}.rv .ak{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin-top:1rem}.rv .ak .rvb{margin:0;border-radius:14px;padding:.7rem .3rem;border-width:1.5px}.rv .ak small{display:block;font-size:.75rem;opacity:.65}.rv .ak0{background:rgba(248,113,113,.16);border-color:rgba(248,113,113,.6)}.rv .ak1{background:rgba(251,191,36,.14);border-color:rgba(251,191,36,.55)}.rv .ak2{background:rgba(74,222,128,.15);border-color:rgba(74,222,128,.6)}.rv .ak3{background:rgba(121,184,255,.17);border-color:rgba(121,184,255,.65)}.rv .ak-k{font-size:.75rem;margin-top:.4rem}@media(max-width:520px){.rv .ak{grid-template-columns:1fr 1fr}.ak-k{display:none}}';
  document.head.appendChild(st);
  function badge(){var t=document.querySelector('[data-t="p"]');var n=due().length,a=document.querySelector('[data-anki]');if(t)t.textContent='🔁 Повторить'+(n?' · '+n:'');
    if(a)a.textContent='🔁 Повторить сегодня'+(n?' · '+n:'')}
  /* файл читается глазами: слово — перевод (повторить дата) */
  function day(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function toText(){return 'Мои слова ('+({de:'немецкий',ko:'корейский'}[o.lang]||'английский')+')\r\n\r\n'+keys().map(function(k){var v=o.view(word(k));
    return k+' — '+String(v.tr).replace(/&#?\w+;/g,' ')+'   (повторить '+day(S[k].d)+', ступень '+(S[k].l||0)+')'}).join('\r\n')+'\r\n'}
  function fromText(t){t=t.replace(/^\ufeff/,'');if(t.charAt(0)==='{')return JSON.parse(t); /* старый файл */
    var words={},n=0;t.split(/\r?\n/).forEach(function(line){var m=line.match(/^(.+?) — .*\(повторить (\d{4}-\d\d-\d\d), ступень (\d+)\)\s*$/);
      if(m){words[m[1]]={d:new Date(m[2]+'T00:00:00').getTime(),l:+m[3]};n++}});
    var lang=/^Мои слова \(немецкий\)/.test(t)?'de':/^Мои слова \(английский\)/.test(t)?'en':/^Мои слова \(корейский\)/.test(t)?'ko':'';return {lang:lang,words:n?words:null}}
  function btn(k){return '<button type="button" class="rvb'+(S[k]?' on':'')+'" data-rv="'+esc(k)+'">'+(S[k]?'✓ Учу':'➕ Учить')+'</button>'}
  function step(up){return STEPS[Math.min((S[cur].l||0)+up,STEPS.length-1)]}
  function screen(cnt){
    var q=due(),all=keys().length;
    cnt.textContent='Моих слов: '+all+' · повторить сейчас: '+q.length;
    var dir='<button type="button" class="rvb" data-a="dir">⇄ Сейчас: '+(rev?'перевод → слово':'слово → перевод')+' · поменять</button>';
    var file='';
    if(!all)return '<div class="glass-card rv">Пока пусто. Положи слово в папку 📂 и нажми там «🃏 Учить по расписанию».'+file+'</div>';
    if(!q.length){var next=Math.min.apply(null,keys().map(function(k){return S[k].d}));
      return '<div class="glass-card rv">'+dir+'<div class="big">🎉 На сейчас всё</div><div class="m">Следующее слово: '+new Date(next).toLocaleDateString('ru-RU')+'</div>'+file+'</div>'}
    if(q.indexOf(cur)<0){cur=q[0];open=false;note=''}
    var w=word(cur),v=o.view(w),def=(window.DEFS||{})[cur]||'',emo=(window.EMO||{})[cur]||'';
    var ask=rev?'<div class="big">'+esc(v.tr)+'</div>':'<div class="big">'+esc(v.word)+'</div>';
    var kinds='<button type="button" class="rvb" data-a="mix">'+(mix?'🎲 Сейчас: разные вопросы · поменять':'👁 Сейчас: показать ответ · поменять')+'</button>';
    /* новое слово — выбрать из 4, знакомое — написать, выученное — просто вспомнить */
    var type=!mix?'show':(S[cur].l||0)===0?'choose':(S[cur].l||0)<3?'write':'show';
    if(type==='write')ask='<div class="big">'+esc(v.tr)+'</div>';
    var h='<div class="glass-card rv">'+dir+' '+kinds+'<div class="em">'+(type==='write'&&!open?'':emo)+'</div>'+ask+'';
    if(!open&&type==='write')return h+'<div class="ans"><input class="rv-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Напиши слово"><br><button type="button" class="rvb" data-a="check">Проверить</button> <button type="button" class="rvb" data-a="show">Не помню</button></div></div>';
    if(!open&&type==='choose'){if(!opts||opts.k!==cur){var side=function(x){var y=o.view(word(x));return rev?y.word:y.tr},right=side(cur),pool=o.words(),a_=[right];
        /* похожие: та же тема и тот же артикль / to, иначе ответ угадывается */
        var kind=function(x){var m=o.key(x).match(/^(to|der|die|das|sich) /);return (m?m[1]:'')+(o.key(x).replace(/^(to|der|die|das|sich) /,'').indexOf(' ')>0?'+':'')};
        var me=word(cur),near=pool.filter(function(x){return x.g===me.g&&kind(x)===kind(me)});if(near.length>20)pool=near;
        if(window.FOLDERS&&window.FOLDERS.others)window.FOLDERS.others(me).forEach(function(x){var t=side(o.key(x));if(t&&a_.indexOf(t)<0&&a_.length<4)a_.push(t)});
        for(var n=0;n<200&&a_.length<4;n++){var y=o.view(pool[Math.random()*pool.length|0]),t=rev?y.word:y.tr;if(t&&a_.indexOf(t)<0)a_.push(t)}
        a_.sort(function(){return Math.random()-.5});opts={k:cur,a:a_,right:right}}
      return h+'<div class="ans rv-o">'+opts.a.map(function(x){return '<button type="button" class="rvb" data-a="pick"'+(x===opts.right?' data-ok="1"':'')+'>'+esc(x)+'</button>'}).join('')+'</div></div>'}
    if(!open)return h+'<div class="ans"><button type="button" class="rvb" data-a="show">Показать ответ</button></div>'+file+'</div>';
    return h+(note?'<div class="rv-note">'+note+'</div>':'')+'<div class="ans"><div class="big">'+esc(type==='write'||rev?v.word:v.tr)+'</div>'+(v.more?'<div class="m">'+esc(v.more)+'</div>':'')+(def?'<div style="color:#b8c7ff">📖 '+esc(def)+'</div>':'')+(v.ex?'<div class="m">'+esc(v.ex)+'</div>':'')+
      '<div class="ak">'+[['Снова','сейчас'],['Трудно','1 дн.'],['Хорошо',step(0)+' дн.'],['Легко',step(1)+' дн.']].slice(0,/^(❌|🤷)/.test(note)?2:4).map(function(x,i){return '<button type="button" class="rvb ak'+i+'" data-a="'+i+'">'+x[0]+'<small>'+x[1]+'</small></button>'}).join('')+'</div>'+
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
    else if(a==='show'){open=true;if(b.textContent==='Не помню')note='🤷 Ничего, повторим ещё'}
    else if(a==='mix'){mix=!mix;open=false;note='';try{localStorage.setItem(LS+'_mix',mix?'1':'0')}catch(x){}}
    else if(a==='pick'){open=true;var w_=b.getAttribute('data-ok')?null:o.words().filter(function(x){var y=o.view(x);return (rev?y.word:y.tr)===b.textContent})[0];
      note=b.getAttribute('data-ok')?'✅ Верно':'❌ Неверно. Ты выбрала: '+esc(b.textContent)+(w_?' ('+esc(rev?o.view(w_).tr:o.view(w_).word)+')':'')}
    else if(a==='check'){var i_=o.list.querySelector('.rv-in'),mine=i_.value.trim();if(!mine)return;open=true;var r=judge(mine,o.view(word(cur)).word);note=r.ok?'✅ Верно':'❌ '+(r.why||'Неверно.')+' Ты написала: '+esc(mine)}
    else if(S[cur]){
      if(a==='del'){var was=cur,old_=S[cur];delete S[cur];if(window.toast)window.toast('Убрала из списка: '+was,function(){S[was]=old_;save();badge();o.redraw()})}
      else if(a==='0')S[cur]={l:0,d:now}; /* вернётся в этой же тренировке */
      else if(a==='1')S[cur]={l:Math.max(0,(S[cur].l||0)-(/^(❌|🤷)/.test(note)?1:0)),d:now+DAY}; /* вспомнила с трудом: ступень остаётся; после ошибки — на одну ниже */
      else{var up=a==='3'?1:0,l=(S[cur].l||0)+up;S[cur]={l:l+1,d:now+STEPS[Math.min(l,STEPS.length-1)]*DAY}} /* «Легко» перескакивает на ступень дальше */
      if(a==='2'||a==='3')document.dispatchEvent(new CustomEvent('rv-good',{detail:cur}));
      save();cur=null;open=false;note='';badge()}
    o.redraw()});
  /* пробел — показать ответ, 1–4 — оценка, как в Anki */
  document.addEventListener('keydown',function(e){
    if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||!o.list.querySelector('.rv'))return;
    var a=e.key===' '?'show':/^[1-4]$/.test(e.key)?String(e.key-1):null,b=a!==null&&o.list.querySelector('[data-a="'+a+'"]');
    if(b){e.preventDefault();b.click()}});
  /* добавить сразу много слов (вся папка); уже изучаемые не сбрасываются */
  function add(list){var n=0;list.forEach(function(k){if(!S[k]&&word(k)){S[k]={l:0,d:Date.now()};n++}});save();badge();return n}
  o.list.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.classList.contains('rv-in')){e.preventDefault();var c=o.list.querySelector('[data-a="check"]');if(c)c.click()}});
  /* 2. ошибка в тренировке → слово пора повторить прямо сейчас */
  function miss(k){if(word(k)){S[k]={l:0,d:Date.now()};save();badge()}}
  function known(k){return !!S[k]&&(S[k].l||0)>0}
  return {btn:btn,screen:screen,badge:badge,add:add,miss:miss,known:known}
};
