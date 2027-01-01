/* Перенос своих слов на другое устройство: скопировать «код» (папки, повторение, ассоциации обоих словарей)
   и вставить его там. Вставка добавляет к тому, что уже есть, ничего не удаляет. */
(function(){
  var my=document.querySelectorAll('.ui-pane')[2],list=document.getElementById('list'),cnt=document.getElementById('cnt');
  if(!my||!list)return;
  var KEYS=['de_folders','en_folders','review_de','review_en','de_assoc','en_assoc','de_lesson','ko_folders','review_ko','ko_assoc','ko_grammar'],MARK='NEOSTUDY1:';
  function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function code(){var d={};KEYS.forEach(function(k){var v=read(k);if(v)d[k]=v});return MARK+JSON.stringify(d)}
  function count(d){var s={};['de','en','ko'].forEach(function(l){var f=d[l+'_folders']||{};Object.keys(f).forEach(function(n){f[n].forEach(function(w){s[l+w]=1})});Object.keys(d['review_'+l]||{}).forEach(function(w){s[l+w]=1})});return Object.keys(s).length}
  function obj(v){return v&&typeof v==='object'&&!Array.isArray(v)}
  function merge(text){
    var d,i=text.indexOf('{');
    if(i>=0){
      var body=text.slice(i,text.lastIndexOf('}')+1);
      try{d=JSON.parse(body)}catch(e){d=JSON.parse(body.replace(/[“”„«»″]/g,'"'))} /* телефон мог заменить кавычки */
      if(!obj(d)||!KEYS.some(function(k){return obj(d[k])}))throw 0}
    else{ /* вставлен обычный список слов: те, что есть в словаре, кладём в отдельную папку */
      var known={};(typeof W==='undefined'?[]:W).forEach(function(w){var k=window.EW?w.en:w.de;known[k.toLowerCase()]=k});
      /* сначала вся строка (в «sein, war, ist gewesen» есть запятые), иначе делим по запятым */
      var list_=[],find=function(x){return known[x.trim().toLowerCase()]};
      text.split(/[\n;]/).forEach(function(line){var one=find(line);(one?[one]:line.split(',').map(find).filter(Boolean)).forEach(function(k){if(list_.indexOf(k)<0)list_.push(k)})});
      if(!list_.length)throw 0;
      d={};d[(window.DICT_LANG||(window.EW?'en':'de'))+'_folders']={'перенесённые':list_}}
    KEYS.forEach(function(k){var add=d[k];if(!obj(add))return;var cur=read(k)||{};
      Object.keys(add).forEach(function(n){var a=add[n],b=cur[n];
        if(/_folders$/.test(k)){if(!Array.isArray(a))return;var u=(b||[]).slice();a.forEach(function(w){if(typeof w==='string'&&u.indexOf(w)<0)u.push(w)});cur[n]=u}
        else if(b===undefined)cur[n]=a;
        else if(a&&b&&a.l>b.l)cur[n]=a}); /* где выучено лучше, то и остаётся */
      localStorage.setItem(k,JSON.stringify(cur))});
    return count(d)}
  var st=el('style');st.textContent='.sy{max-width:640px;margin:0 auto;padding:1.1rem 1.2rem}.sy textarea{width:100%;box-sizing:border-box;height:6rem;margin:.5rem 0;padding:.7rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:rgba(15,15,30,.8);color:#fff;font:inherit;font-size:.8rem}.sy details{margin:.4rem 0;padding:.5rem .7rem;border-radius:12px;background:rgba(255,255,255,.05)}.sy summary{cursor:pointer}.sy-w{display:block;padding:.25rem 0 .25rem 1.4rem}.sy input[type=checkbox]{width:1.05rem;height:1.05rem;vertical-align:middle}.sy button:disabled{opacity:.45}.sy button{margin:.3rem .3rem .3rem 0;padding:.65rem 1.1rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:rgba(121,184,255,.16);color:#fff;font:inherit;cursor:pointer}';
  document.head.appendChild(st);
  /* что можно перенести: папки и повторение обоих словарей */
  function sources(){var r=[];[window.DICT_LANG||(window.EW?'en':'de')].forEach(function(l){var f=read(l+'_folders')||{};
      Object.keys(f).forEach(function(n){if(f[n].length)r.push({k:l+'_folders',name:n,title:'📂 '+n,words:f[n],lang:l})});
      var rv=Object.keys(read('review_'+l)||{});if(rv.length)r.push({k:'review_'+l,title:'🔁 На повторении',words:rv,lang:l})});
    return r}
  function screen(){
    list.textContent='';cnt.textContent='Перенести мои слова на другое устройство';
    var card=el('div','sy glass-card');list.appendChild(card);
    card.appendChild(el('b','','1. Отметь, что перенести'));
    var src=sources(),all=[],out=el('textarea'),info=el('p','m');
    if(!src.length)card.appendChild(el('p','m','Пока нет ни папок со словами, ни слов на повторении.'));
    src.forEach(function(g){var d=el('details'),sum=el('summary'),top=el('input');top.type='checkbox';g.boxes=[];
      sum.appendChild(top);sum.appendChild(document.createTextNode(' '+g.title+' · '+g.words.length));d.appendChild(sum);
      g.words.forEach(function(w){var lab=el('label','sy-w'),c=el('input');c.type='checkbox';c.value=w;c.onchange=function(){sync(g);update()};
        lab.appendChild(c);lab.appendChild(document.createTextNode(' '+w));d.appendChild(lab);g.boxes.push(c);all.push(c)});
      g.top=top;top.onclick=function(e){e.stopPropagation()};
      top.onchange=function(){g.boxes.forEach(function(c){c.checked=top.checked});top.indeterminate=false;update()};
      card.appendChild(d)});
    function sync(g){var n=g.boxes.filter(function(c){return c.checked}).length;g.top.checked=n===g.boxes.length;g.top.indeterminate=n>0&&n<g.boxes.length}
    function picked(){return src.map(function(g){return {g:g,w:g.boxes.filter(function(c){return c.checked}).map(function(c){return c.value})}}).filter(function(x){return x.w.length})}
    function code(){var d={};picked().forEach(function(x){var k=x.g.k,cur=d[k]=d[k]||{};
        if(x.g.name!==undefined)cur[x.g.name]=x.w;else{var rv=read(k)||{};x.w.forEach(function(w){cur[w]=rv[w]})}
        var ak=x.g.lang+'_assoc',as=read(ak)||{};x.w.forEach(function(w){if(as[w])(d[ak]=d[ak]||{})[w]=as[w]})});
      return MARK+JSON.stringify(d)}
    function words(){var seen={},r=[];picked().forEach(function(x){x.w.forEach(function(w){if(!seen[w]){seen[w]=1;r.push(w)}})});return r}
    function update(){var n=words().length;info.textContent='Выбрано слов: '+n;out.hidden=true;if(typeof shown!=='undefined'&&shown)shown.hidden=true;c1.textContent=T1;c2.textContent=T2;c1.disabled=c2.disabled=!n}
    var T1='📲 Скопировать для другого устройства',T2='📝 Скопировать только слова (списком)';
    var c1=el('button','dx-b',T1),c2=el('button','dx-b',T2);
    function copy(btn,text){out.value=text;out.hidden=shown.hidden=false;window.CP.copy(text,function(){btn.textContent='✓ Скопировано'})}
    c1.onclick=function(){copy(c1,code())};c2.onclick=function(){copy(c2,words().join('\n'))};
    var every=el('button','dx-b','☑️ Отметить всё');every.onclick=function(){var on=!all.every(function(c){return c.checked});all.forEach(function(c){c.checked=on});src.forEach(sync);update()};
    card.appendChild(every);card.appendChild(info);card.appendChild(c1);card.appendChild(c2);
    card.appendChild(el('p','m','Первая кнопка копирует служебный код: его вставляют в поле ниже на телефоне или другом компьютере. Вторая копирует обычный список слов: его тоже можно вставить ниже, слова попадут в папку «перенесённые».'));
    out.readOnly=true;out.hidden=true;var shown=el('p','m','Вот что должно было скопироваться. Если вставляется другое, нажми на это поле долго → «Выбрать всё» → «Копировать».');shown.hidden=true;card.appendChild(shown);card.appendChild(out);update();
    card.appendChild(el('b','','2. На другом устройстве: вставь код или список слов'));
    var inp=el('textarea');inp.placeholder='Вставь сюда код или список слов…';
    var add=el('button','dx-b','📥 Добавить слова'),msg=el('p','m','Слова добавятся к тем, что уже есть. Ничего не удалится.');
    add.onclick=function(){try{var k=merge(inp.value);msg.textContent='✅ Добавлено слов: '+k+'. Обновляю страницу…';setTimeout(function(){location.reload()},1500)}
      catch(e){msg.textContent='❌ Это не похоже на скопированный код. Скопируй первой кнопкой и вставь целиком, от NEOSTUDY1 до последней скобки }.'}};
    card.appendChild(inp);card.appendChild(add);card.appendChild(msg)}
  var b=el('button','rvb','🔄 Перенести на другое устройство');b.onclick=screen;my.appendChild(b);
})();
