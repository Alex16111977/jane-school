/* Упражнение «С каким глаголом»: eine Entscheidung ___ → treffen. Данные: window.COLLOC (de-colloc.js / en-colloc.js). */
(function(){
  var row=document.querySelector('.dx-menu');if(!row||!window.COLLOC)return;
  var en=!!window.EW,ko=window.DICT_LANG==='ko',timer;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function btn(label,fn,parent,cls){var b=el('button',cls||'dx-b',label);b.onclick=fn;parent.appendChild(b);return b}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
  /* сначала учим 7 выражений одного глагола, потом проверяем по ним же */
  function verb(c){return c[1][0]}
  function phrase(c){return en&&!ko?verb(c)+' '+c[4]:c[0]+' '+verb(c)}
  /* к списку добавляем устойчивые выражения из словаря (группа nv): «существительное + глагол» */
  if(!en&&window.DW){var have={};window.COLLOC.forEach(function(c){have[phrase(c).toLowerCase()]=1});
    window.DW.forEach(function(w){if(w.g!=='nv'||!w.ru||/[\/(,;…]/.test(w.de))return;
      var m=String(w.de).trim().match(/^(.+) ([a-zäöüß]+(?:en|ln|rn)|sein|tun)$/);if(!m||have[w.de.toLowerCase()])return;
      have[w.de.toLowerCase()]=1;window.COLLOC.push([m[1],[m[2]],w.ru,w.ex||''])})}
  var G={};window.COLLOC.forEach(function(c){(G[verb(c)]=G[verb(c)]||[]).push(c)});
  var VERBS=Object.keys(G).filter(function(v){return G[v].length>=4}).sort(function(a,b){return G[b].length-G[a].length});
  var KEY='colloc_'+(ko?'ko':en?'en':'de');
  function pos(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
  function fresh(){clearTimeout(timer);list.textContent='';var box=el('div','gp glass-card');list.appendChild(box);return box}
  function start(){var box=fresh();cnt.textContent='С каким глаголом';
    box.appendChild(el('p','gp-t','Выбери глагол. Сначала выучишь 7 выражений с ним, потом проверишь себя.'));
    VERBS.forEach(function(v){btn(v+' · '+G[v].length,function(){learn(v)},box)})}
  function put(c,parent){var t=phrase(c).toLowerCase(),hit=(window.DW||window.EW||[]).filter(function(w){return String(en?w.en:w.de).toLowerCase()===t})[0];
    if(hit&&window.FOLDERS){var b=btn('📂 В папку',function(){clearTimeout(timer);window.FOLDERS.pick(b,[en?hit.en:hit.de])},parent)}}
  function learn(v){var box=fresh(),all=G[v],from=pos()[v]||0;if(from>=all.length)from=0;
    var set=all.slice(from,from+7);cnt.textContent=v+' · выражения '+(from+1)+'–'+(from+set.length)+' из '+all.length;
    box.appendChild(el('p','gp-t','Прочитай вслух и запомни:'));
    set.forEach(function(c){box.appendChild(el('div','gp-s',phrase(c)));box.appendChild(el('div','m gp-m',c[2]));if(c[3])box.appendChild(el('div','m',c[3]));put(c,box)});
    var a=el('div','gp-a');box.appendChild(a);btn('Проверить себя →',function(){quiz(v,set,from)},a,'dx-b go');btn('Другой глагол',start,a)}
  function quiz(v,set,from){var queue=shuffle(set.slice()),again={},i=0,ok=0;
    (function next(){var box=fresh();
      if(i>=queue.length){var p=pos();p[v]=from+set.length;try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}
        cnt.textContent=v+' · готово';box.appendChild(el('p','gp-t','Готово! Верно с первого раза: '+ok+' из '+set.length));
        var a=el('div','gp-a');box.appendChild(a);
        if(from+set.length<G[v].length)btn('Следующие с «'+v+'» →',function(){learn(v)},a,'dx-b go');
        btn('🔁 Эти же ещё раз',function(){quiz(v,set,from)},a);btn('Другой глагол',start,a);return}
      var c=queue[i];cnt.textContent=v+' · вопрос '+(i+1)+' из '+queue.length;
      box.appendChild(el('div','gp-t','Как это сказать?'));box.appendChild(el('div','gp-s',c[2]));
      var o=el('div','gp-o'),done=false;box.appendChild(o);
      var others=shuffle(G[v].filter(function(x){return x!==c&&x[2]!==c[2]&&phrase(x)!==phrase(c)}).slice(0)).slice(0,3);
      shuffle([c].concat(others)).forEach(function(x){var b=btn(phrase(x),function(){if(done)return;done=true;var good=x===c;
          if(good){if(!again[phrase(c)])ok++}else if(!again[phrase(c)]){again[phrase(c)]=1;queue.splice(Math.min(i+3,queue.length),0,c)}
          b.classList.add(good?'ok':'no');[].forEach.call(o.children,function(y){if(y.textContent===phrase(c))y.classList.add('ok')});
          if(!good)box.appendChild(el('div','m','Ты выбрала «'+phrase(x)+'» — это «'+x[2]+'».'));
          if(c[3])box.appendChild(el('div','m',c[3]));
          var a=el('div','gp-a');box.appendChild(a);put(c,a);
          function go(){i++;next()}
          btn('Дальше →',go,a,'dx-b go').focus();
          if(good)timer=setTimeout(function(){if(box.isConnected)go()},3000)},o)})})()}
  btn('🧲 С каким глаголом',start,row,'rvb');
})();
