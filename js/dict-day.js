/* «Занятие на сегодня»: долги → 5 новых → применить → диалог → итог.
   Верно с первого раза: слово вернётся через 1, 3, 7, 14, 30 дней. Ошибка: ещё раз через 3 слова и завтра. */
(function(){
  var en=!!window.EW,ko=window.DICT_LANG==='ko',lang=ko?'ko':en?'en':'de',W=window.EW||window.DW;
  var train=document.querySelectorAll('.ui-pane')[1],list=document.getElementById('list'),cnt=document.getElementById('cnt');
  if(!W||!train||!list)return;
  var KG=ko&&window.KOG;
  var K=lang+'_day',GAPS=[1,3,7,14,30],MAXDEBT=15,N=5;
  function today(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
  function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
  var S=read(K);
  function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
  function id(w){return en?w.en:w.de}
  var BY=new Map();W.forEach(function(w){if(!BY.has(id(w)))BY.set(id(w),w)});
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
  function head(w){return id(w).split(', ')[0].replace(/\([^)]*\)/g,'').replace(/^(to|der|die|das|sich) /,'').trim()}
  /* пример с пропуском на месте слова; нет слова в примере — null */
  function gap(w){var ex=w.ex,h=head(w).toLowerCase();if(!ex||ex==='—'||h.indexOf(' ')>0)return null;
    var tokens=ex.match(/\p{L}+/gu)||[],stem=h.length>5?h.slice(0,h.length-2):h;
    var hit=tokens.filter(function(t){var l=t.toLowerCase();return l===h||(stem.length>3&&l.indexOf(stem)===0&&l.length<=h.length+3)})[0]
      ||tokens.filter(function(t){return window.SF_LEMMAS&&Array.from(window.SF_LEMMAS(t.toLowerCase(),lang)).indexOf(h)>=0})[0];
    if(ko&&hit&&!/다$/.test(h)&&hit.indexOf(h)===0)return {text:ex.replace(h,'_____'),answer:h};
    return hit?{text:ex.replace(hit,'_____'),answer:hit}:null}
  function norm(s){return String(s).toLowerCase().replace(/[’`]/g,"'").replace(/[.!?,]/g,'').replace(/\s+/g,' ').trim()}
  function answers(w){var a=id(w).split(' / ').map(function(x){return norm(x.split(', ')[0].replace(/\([^)]*\)/g,''))});
    if(en)a=a.concat(a.map(function(x){return x.replace(/^to /,'')}));return a}

  function debts(){var t=today();return Object.keys(S).filter(function(k){return S[k].d<=t&&BY.has(k)}).sort(function(a,b){return S[a].d-S[b].d})}
  /* новые слова: сначала из своих папок и повторения, иначе 5 слов одной темы выбранного уровня */
  function fresh(){var keys={},f=read(lang+'_folders');Object.keys(f).forEach(function(n){f[n].forEach(function(k){keys[k]=1})});
    Object.keys(read('review_'+lang)).forEach(function(k){keys[k]=1});
    function fit(w){return !S[id(w)]&&w.ru&&gap(w)}
    var mine=Object.keys(keys).map(function(k){return BY.get(k)}).filter(function(w){return w&&fit(w)});
    if(mine.length)return {words:shuffle(mine).slice(0,N),from:'из твоих папок и повторения'};
    var pool=shuffle((window.LV?window.LV.words():W).slice()),first=null,out=[];
    /* немецкий: сначала ядро выбранного уровня (без выбора — B1), самые частые впереди */
    if(window.CORE){var lvl='';try{lvl=localStorage.getItem('dict_level_de')}catch(e){}var Z=window.ZIPF||{};
      var core=W.filter(function(w){return window.CORE[w.de]&&(window.LEVELS||{})[w.de]===(lvl||'B1')&&(Z[w.de]||0)<580&&fit(w)}).sort(function(a,b){return (Z[b.de]||0)-(Z[a.de]||0)});
      if(core.length){var top=core.slice(0,30),g0=top[Math.random()*top.length|0].g,same=core.filter(function(w){return w.g===g0}).slice(0,N);
        if(same.length<N)same=same.concat(core.filter(function(w){return w.g!==g0}).slice(0,N-same.length));
        return {words:same,from:'ядро '+(lvl||'B1')}}}
    for(var i=0;i<pool.length&&out.length<N;i++){var w=pool[i];if((first&&w.g!==first)||!fit(w))continue;first=w.g;out.push(w)}
    var g=(en?window.EW_GROUPS:window.DW_GROUPS)||{};g=g[first];
    return {words:out,from:'набор одной темы'+(typeof g==='string'?': '+g:'')}}

  var st=el('style');st.textContent='.dd{max-width:640px;margin:0 auto;padding:1.4rem 1.2rem;text-align:center;border-radius:22px;background:rgba(40,44,80,.6);border:1px solid rgba(255,255,255,.1)}.dd .e{font-size:2.6rem}.dd .b{font-size:1.45rem;font-weight:700}.dd .x{font-size:1.15rem;margin-top:.8rem}.dd .u{opacity:.65;margin-top:.3rem}.dd button{margin:.7rem .25rem 0;padding:.55rem 1rem}'
    +'.dd input{width:100%;box-sizing:border-box;margin-top:.9rem;padding:.7rem;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.25);color:#fff;font:inherit;text-align:center}.dd .ok{background:rgba(74,222,128,.22)}.dd .no{background:rgba(248,113,113,.22)}.dd .line{min-height:2.6rem;margin-top:.8rem;border-bottom:1px dashed rgba(255,255,255,.35)}.dd .ln{text-align:left;margin-top:.8rem}';
  document.head.appendChild(st);

  function start(){
    list.textContent='';var box=el('div','dd glass-card');list.appendChild(box);
    var all=debts(),due=all.slice(0,MAXDEBT).map(function(k){return BY.get(k)});
    var add=all.length>MAXDEBT?{words:[],from:''}:fresh(),news=add.words,result={};
    function line(c,t,l){var e=el('div',c,t);if(l)e.lang=l;box.appendChild(e);return e}
    function button(label,fn,parent){var b=el('button','dx-b',label);b.onclick=fn;(parent||box).appendChild(b);return b}
    function screen(step,title){box.textContent='';cnt.textContent='Занятие на сегодня · шаг '+step+' из '+(KG?6:5);line('u','Шаг '+step+'. '+title)}
    /* корейский: разбор фразы под примером и шаг «Конструкция дня» перед диалогом */
    function split(w){if(KG)KG.button(box,w)}
    function grammar(){if(!KG)return step4();
      KG.step({box:box,line:line,button:button,screen:function(t){screen(4,t)}},news.length?news:due,step4)}
    function mark(w,right){var k=id(w),s=S[k]||{l:0};
      if(result[k]===false)return; /* уже была ошибка: слово вернётся завтра */
      result[k]=right;
      if(right&&s.due){s.l=Math.min(s.l+1,GAPS.length-1);s.d=today()+GAPS[s.l]}else if(!right){s.l=0;s.d=today()+1}
      delete s.due;S[k]=s;save()}
    function explain(w,given){line('x',(given?'Ты ответила: «'+given+'». ':'')+'Правильно: '+id(w)+' — '+w.ru);
      var f=!en&&window.DF&&window.DF[id(w)];if(f)line('u',f);if(w.ex&&w.ex!=='—')line('u',w.ex)}

    /* 1. долги: сначала написать самой, варианты только по кнопке */
    function step1(){var q=due.slice(),i=0,again={};due.forEach(function(w){S[id(w)].due=1});
      (function next(){
        if(i>=q.length)return step2();
        var w=q[i];screen(1,'Долги · '+(i+1)+' из '+q.length+(all.length>MAXDEBT?' (всего накопилось '+all.length+', остальные потом)':''));
        line('b',w.ru);line('u',ko?'Напиши по-корейски':en?'Напиши по-английски':'Напиши по-немецки');
        var inp=el('input');inp.lang=lang;inp.autocomplete='off';inp.spellcheck=false;inp.autocapitalize='off';box.appendChild(inp);
        var done=false,acts=el('div');box.appendChild(acts);
        function finish(right,given){if(done)return;done=true;acts.textContent='';inp.disabled=true;mark(w,right);
          if(right){line('x','✅ '+id(w))}else{explain(w,given);if(!again[id(w)]){again[id(w)]=1;q.splice(Math.min(i+4,q.length),0,w)}}
          button('Дальше →',function(){i++;next()}).focus()}
        function check(){var v=norm(inp.value);if(v)finish(answers(w).indexOf(v)>=0,inp.value.trim())}
        inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();check()}};
        button('Проверить',check,acts);
        var more=button('Показать варианты',function(){more.remove();
          var o=(window.FOLDERS&&window.FOLDERS.others)?window.FOLDERS.others(w):shuffle(W.slice()).slice(0,3);
          shuffle([w].concat(o)).forEach(function(c){button(id(c),function(){finish(c===w,id(c))},acts)})},acts);
        inp.focus()})()}

    /* 2. новые: по одной карточке */
    function step2(){var i=0;
      (function next(){
        if(!news.length)return step3();
        if(i>=news.length){news.forEach(function(w){S[id(w)]={l:0,d:today()+1}});save();return step3()}
        var w=news[i];screen(2,'Новые · '+(i+1)+' из '+news.length+' · '+add.from);
        line('e',(window.EMO||{})[id(w)]||'📌');line('b',id(w),lang);line('u',w.ru);
        var f=!en&&window.DF&&window.DF[id(w)];if(f)line('x',f,lang);
        line('x',w.ex,lang);if(KG&&w.exr)line('u',w.exr);split(w);line('u','Прочитай пример вслух и представь эту картинку.');
        button('Дальше →',function(){i++;next()})})()}

    /* 3. применить: собрать фразу с каждым словом */
    function step3(){var q=(news.length?news:due.slice(0,N)).filter(function(w){return w.ex&&w.ex!=='—'}),i=0,again={};
      (function next(){
        if(i>=q.length)return grammar();
        var w=q[i],words=w.ex.trim().split(/\s+/),g=gap(w);screen(3,'Применить · '+(i+1)+' из '+q.length);
        line('b',id(w),lang);line('u',w.ru);
        function after(right){mark(w,right);line('x',w.ex,lang);split(w);
          if(!right){line('u','Это слово вернётся завтра.');if(!again[id(w)]){again[id(w)]=1;q.splice(Math.min(i+4,q.length),0,w)}}
          button('Дальше →',function(){i++;next()}).focus()}
        if(words.length>=3&&words.length<=10){
          line('u','Собери фразу по порядку');var made=line('line',''),bank=el('div'),n=0,done=false;box.appendChild(bank);
          var mix=shuffle(words.slice());if(mix.join(' ')===words.join(' '))mix.reverse();
          mix.forEach(function(t){var b=button(t,function(){if(done)return;
            if(b.parentNode===bank){made.appendChild(b);n++}else{bank.appendChild(b);n--}
            if(n===words.length){done=true;var right=[].map.call(made.children,function(x){return x.textContent}).join(' ')===words.join(' ');
              made.classList.add(right?'ok':'no');after(right)}},bank)})}
        else if(g){line('x',g.text,lang);var inp=el('input');inp.autocomplete='off';box.appendChild(inp);
          var ok=button('Проверить',function(){if(!inp.value.trim())return;ok.remove();inp.disabled=true;after(norm(inp.value)===norm(g.answer))});
          inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();if(ok.isConnected)ok.click()}};inp.focus()}
        else{i++;next()}})()}

    /* 4. диалог: реплики с пропусками, слова из сегодняшней пятёрки */
    function step4(){var q=(news.length?news:shuffle(due.slice())).filter(gap).slice(0,N);
      if(q.length<2)return step5();
      screen(KG?5:4,ko?'Вставь пропущенное':'Диалог · вставь пропущенное');
      var ASK=en?['So, what’s new?','Oh, really? Go on.','And what do you think?','Anything else?','Is that all?']
        :['Na, was gibt’s Neues?','Ach, wirklich? Erzähl weiter.','Und was meinst du dazu?','Noch etwas?','War das alles?'];
      var gaps=q.map(gap),slot=0,left=q.length,slots=[];
      q.forEach(function(w,i){if(!ko)line('ln u','A: '+ASK[i],lang);var d=line('ln x','',lang),p=gaps[i].text.split('_____');
        d.append((ko?'':'B: ')+p[0]);var s=el('b','','_____');s.dataset.i=i;d.appendChild(s);d.append(p.slice(1).join('_____'));slots.push(s);
        s.onclick=function(){if(s.textContent==='_____'||!s.classList.contains('cur'))pick(i)}});
      function pick(i){slot=i;slots.forEach(function(s,j){s.style.background=j===i&&!s.done?'rgba(253,224,138,.28)':''})}
      var bank=el('div');box.appendChild(bank);
      shuffle(gaps.map(function(g,i){return {a:g.answer,i:i}})).forEach(function(o){var b=button(o.a,function(){
        var s=slots[slot],need=gaps[slot].answer;
        if(o.a===need){s.textContent=o.a;s.done=true;s.style.background='';b.remove();mark(q[slot],true);
          if(!--left){button('Итог →',step5).focus()}else pick(slots.findIndex(function(x){return !x.done}))}
        else{mark(q[slot],false);b.classList.add('no');setTimeout(function(){b.classList.remove('no')},800)}},bank)});
      pick(0)}

    /* 5. итог */
    function step5(){screen(KG?6:5,'Итог');var ks=Object.keys(result).concat(news.map(id).filter(function(k){return !(k in result)}));
      var good=ks.filter(function(k){return result[k]!==false}),bad=ks.filter(function(k){return result[k]===false});
      line('b','🎉 Занятие пройдено');
      if(good.length)line('x','✅ Без ошибок: '+good.join(', '));
      if(bad.length)line('x','🔁 Вернётся завтра: '+bad.join(', '));
      var t=today(),tm=Object.keys(S).filter(function(k){return S[k].d===t+1}).length;
      line('u','Завтра к повторению: '+tm+' сл.');
      if(KG)line('u','🧩 Знайомих конструкцій: '+KG.known()+' із '+KG.G.length);
      cnt.textContent='Занятие на сегодня';button('Ещё одно занятие',start)}

    if(!due.length&&!news.length){line('b','На сегодня всё 🎉');return}
    screen(1,'План на '+(KG?12:10)+' минут');
    line('x','Долги: '+due.length+' · новых слов: '+news.length);
    if(all.length>MAXDEBT)line('u','Долгов накопилось '+all.length+': сегодня без новых слов.');
    button('Начать →',step1).focus()}

  var b=el('button','rvb bt-main','📅 Занятие на сегодня');b.setAttribute('data-d',ko?'Долги, 5 новых слов, фразы, конструкция дня, итог · 12 минут':'Долги, 5 новых слов, фразы, диалог, итог · 10 минут');
  b.onclick=start;train.insertBefore(b,train.firstChild);
  window.DAY={start:start};
})();
