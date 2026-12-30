/* Перенос своих слов на другое устройство: скопировать «код» (папки, повторение, ассоциации обоих словарей)
   и вставить его там. Вставка добавляет к тому, что уже есть, ничего не удаляет. */
(function(){
  var my=document.querySelectorAll('.ui-pane')[2],list=document.getElementById('list'),cnt=document.getElementById('cnt');
  if(!my||!list)return;
  var KEYS=['de_folders','en_folders','review_de','review_en','de_assoc','en_assoc','de_lesson'],MARK='NEOSTUDY1:';
  function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function code(){var d={};KEYS.forEach(function(k){var v=read(k);if(v)d[k]=v});return MARK+JSON.stringify(d)}
  function count(d){var s={};['de','en'].forEach(function(l){var f=d[l+'_folders']||{};Object.keys(f).forEach(function(n){f[n].forEach(function(w){s[l+w]=1})});Object.keys(d['review_'+l]||{}).forEach(function(w){s[l+w]=1})});return Object.keys(s).length}
  function obj(v){return v&&typeof v==='object'&&!Array.isArray(v)}
  function merge(text){
    var i=text.indexOf(MARK);if(i<0)throw 0;
    var d=JSON.parse(text.slice(i+MARK.length).trim());if(!obj(d))throw 0;
    KEYS.forEach(function(k){var add=d[k];if(!obj(add))return;var cur=read(k)||{};
      Object.keys(add).forEach(function(n){var a=add[n],b=cur[n];
        if(/_folders$/.test(k)){if(!Array.isArray(a))return;var u=(b||[]).slice();a.forEach(function(w){if(typeof w==='string'&&u.indexOf(w)<0)u.push(w)});cur[n]=u}
        else if(b===undefined)cur[n]=a;
        else if(a&&b&&a.l>b.l)cur[n]=a}); /* где выучено лучше, то и остаётся */
      localStorage.setItem(k,JSON.stringify(cur))});
    return count(d)}
  var st=el('style');st.textContent='.sy{max-width:640px;margin:0 auto;padding:1.1rem 1.2rem}.sy textarea{width:100%;box-sizing:border-box;height:6rem;margin:.5rem 0;padding:.7rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:rgba(15,15,30,.8);color:#fff;font:inherit;font-size:.8rem}.sy button{padding:.65rem 1.1rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:rgba(121,184,255,.16);color:#fff;font:inherit;cursor:pointer}';
  document.head.appendChild(st);
  function screen(){
    list.textContent='';cnt.textContent='Перенести мои слова на другое устройство';
    var card=el('div','sy glass-card');list.appendChild(card);
    var n=count(JSON.parse(code().slice(MARK.length)));
    card.appendChild(el('b','','1. На этом устройстве: забери свои слова'));
    card.appendChild(el('p','m','Слов в папках и на повторении: '+n+'. Скопируй и отправь себе (в заметки или мессенджер).'));
    var out=el('textarea');out.readOnly=true;out.value=code();out.onclick=function(){out.select()};
    var c=el('button','dx-b','📋 Скопировать мои слова');c.onclick=function(){window.CP.copy(out.value,function(){c.textContent='✓ Скопировано'})};
    card.appendChild(c);card.appendChild(out);
    card.appendChild(el('b','','2. На другом устройстве: вставь сюда'));
    var inp=el('textarea');inp.placeholder='Вставь сюда то, что скопировала…';
    var add=el('button','dx-b','📥 Добавить слова'),msg=el('p','m','Слова добавятся к тем, что уже есть. Ничего не удалится.');
    add.onclick=function(){try{var k=merge(inp.value);msg.textContent='✅ Добавлено слов: '+k+'. Обновляю страницу…';setTimeout(function(){location.reload()},1500)}
      catch(e){msg.textContent='❌ Это не похоже на скопированные слова. Скопируй ещё раз целиком: начинается с NEOSTUDY1.'}};
    card.appendChild(inp);card.appendChild(add);card.appendChild(msg)}
  var b=el('button','rvb','🔄 Перенести на другое устройство');b.onclick=screen;my.appendChild(b);
})();
