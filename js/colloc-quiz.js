/* Упражнение «С каким глаголом»: eine Entscheidung ___ → treffen. Данные: window.COLLOC (de-colloc.js / en-colloc.js). */
(function(){
  var row=document.querySelector('.dx-menu');if(!row||!window.COLLOC)return;
  var en=!!window.EW,timer;
  var VERBS=(en?'make do take have give pay keep break catch get set tell':'treffen machen nehmen stellen geben bringen halten leisten finden kommen setzen ziehen führen üben').split(' ');
  /* все глаголы, которые бывают с этим началом, — чтобы не предложить верный вариант как неверный */
  var OK={};function head(c){return en?c[4]:c[0].replace(/^(sich |jdm\. |jdn\. |etw\. )+/,'')}
  window.COLLOC.forEach(function(c){var k=head(c);OK[k]=(OK[k]||[]).concat(c[1])});
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function btn(label,fn,parent,cls){var b=el('button',cls||'dx-b',label);b.onclick=fn;parent.appendChild(b);return b}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
  function start(){clearTimeout(timer);list.textContent='';
    var box=el('div','gp glass-card'),pool=shuffle(window.COLLOC.slice()),i=0,ok=0,all=0;list.appendChild(box);
    function score(){cnt.textContent='С каким глаголом · верно '+ok+' из '+all}
    var seen=0;
    function next(){clearTimeout(timer);box.textContent='';
      if(seen===7){box.appendChild(el('p','gp-t','Готово! Серия из 7 пройдена 🎉 Верно '+ok+' из '+all+'.'));btn('Следующая серия →',function(){seen=0;ok=0;all=0;score();next()},box,'dx-b go').focus();return}
      var c=pool[i++];if(c)seen++;
      if(!c){box.appendChild(el('p','','Сочетания закончились 🎉 Верно '+ok+' из '+all+'.'));btn('🔁 Ещё раз',start,box);return}
      var q=el('div','gp-s'),gapEl=el('span','gp-b');
      if(en){q.appendChild(gapEl);q.appendChild(document.createTextNode(' '+c[4]))}
      else{q.appendChild(document.createTextNode(c[0]+' '));q.appendChild(gapEl)}
      box.appendChild(q);box.appendChild(el('div','m gp-m',c[2]));
      var o=el('div','gp-o');box.appendChild(o);
      var right=c[1][0],bad=OK[head(c)],done=false;
      shuffle([right].concat(shuffle(VERBS.filter(function(v){return bad.indexOf(v)<0})).slice(0,3))).forEach(function(v){
        var b=btn(v,function(){if(done)return;done=true;all++;var good=v===right;if(good)ok++;else pool.push(c);score();
          b.classList.add(good?'ok':'no');[].forEach.call(o.children,function(x){if(x.textContent===right)x.classList.add('ok')});
          gapEl.replaceWith(el('b','',c[1].join(' / ')));
          if(c[3])box.appendChild(el('div','m',c[3]));
          var a=el('div','gp-a');box.appendChild(a);
          var phrase_=(en?c[1][0]+' '+c[4]:c[0]+' '+c[1][0]).toLowerCase(),hit=(window.DW||window.EW||[]).filter(function(w){return String(en?w.en:w.de).toLowerCase()===phrase_})[0];
          if(hit&&window.FOLDERS){var put=btn('📂 В папку',function(){clearTimeout(timer);window.FOLDERS.pick(put,[en?hit.en:hit.de])},a)}
          btn('Дальше →',next,a,'dx-b go').focus();
          if(good)timer=setTimeout(function(){if(box.isConnected)next()},4000)},o)})}
    score();next()}
  btn('🧲 С каким глаголом',start,row,'rvb');
})();
