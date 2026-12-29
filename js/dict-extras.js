/* Удобства словарей: разбор вставленного текста, скрытие перевода, копирование нескольких слов, кнопка «наверх».
   Берёт W, word(), list, cnt из самой страницы словаря. */
(function(){
  var tabs=document.getElementById('tabs');if(!tabs||typeof W==='undefined')return;
  var en=!!window.EW,lang=en?'en':'de';
  var st=document.createElement('style');
  st.textContent='.dx[hidden]{display:none}.dx{display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0}'
   +'body.hidetr #list .wd>div:nth-child(2):not(.shown),body.hidetr #list .lr>div[lang]+div:not(.shown),body.hidetr #list .sr>.m:not(.shown){filter:blur(7px);cursor:pointer;user-select:none}'
   +'.dx-t{width:100%;box-sizing:border-box;min-height:9rem;padding:.8rem 1rem;border-radius:14px;border:1px solid rgba(121,184,255,.35);background:rgba(15,15,30,.8);color:#fff;font:inherit;margin:.4rem 0}'
   +'.dx-miss span{display:inline-block;margin:.2rem;padding:.15rem .6rem;border-radius:999px;border:1px solid rgba(252,211,77,.35);background:rgba(252,211,77,.1);color:#fde68a}'
   +'.dx-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:.8rem;z-index:60;display:flex;gap:.4rem;align-items:center;white-space:nowrap;background:#161628;border:1px solid rgba(121,184,255,.4);border-radius:999px;padding:.4rem .8rem;color:#fff}'
   +'.dx-b{display:inline-block;margin:.3rem .2rem;padding:.45rem 1rem;border-radius:999px;border:1px solid rgba(121,184,255,.45);background:rgba(121,184,255,.15);color:#fff;font:inherit;cursor:pointer}'
   +'#list{padding-bottom:5rem}.dx-up{position:fixed;right:1rem;bottom:4.5rem;z-index:60;width:3rem;height:3rem;border-radius:50%;border:1px solid rgba(121,184,255,.4);background:#161628;color:#fff;font-size:1.4rem;cursor:pointer}.dx-bar[hidden],.dx-up[hidden]{display:none}';
  document.head.appendChild(st);
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;if(tag==='button')e.type='button';return e}
  function btn(label,fn,parent){var b=el('button',list.contains(parent)||parent===list||parent.className==='dx-miss'?'dx-b':'rvb',label);b.onclick=fn;parent.appendChild(b);return b}

  var row=el('div','dx'),top=el('div','dx');tabs.parentNode.insertBefore(top,tabs.nextSibling);tabs.parentNode.insertBefore(row,top.nextSibling);
  row.hidden=true;
  var more=btn('⚙️ Ещё',function(){row.hidden=!row.hidden;more.textContent=row.hidden?'⚙️ Ещё':'⚙️ Свернуть';
    more.classList.toggle('on',!row.hidden||/hidetr|selmode/.test(document.body.className))},top);

  /* ── разбор текста ── */
  var saved='';
  btn('📋 Разобрать текст',function(){
    list.textContent='';cnt.textContent='';
    var t=el('textarea','dx-t');t.placeholder='Вставь сюда текст песни, статьи или сообщения…';t.value=saved;list.appendChild(t);
    var out=el('div');btn('🔍 Разобрать',function(){saved=t.value;analyse(t.value,out)},list);
    var res=el('div');
    btn('🌐 Перевести на русский',function(){saved=t.value;translate(t.value,'ru',res)},list);
    btn('🌐 Українською',function(){saved=t.value;translate(t.value,'uk',res)},list);
    list.appendChild(res);list.appendChild(out);t.focus()},row);
  var STOP={};(en?'a an the i you he she it we they me him her us them my your his its our their is am are was were be been do does did to of in on at for and or but not no so if as this that these those there here with from by s t re ve ll m d don'
    :'der die das den dem des ein eine einen einem einer eines ich du er sie es wir ihr mich dich sich uns euch mir dir ihm ihn ihnen mein dein sein unser und oder aber nicht kein zu in im an am auf für von vom zum zur mit bei aus als wie so ist sind war waren hat habe hast haben hatte hatten').split(' ').forEach(function(x){STOP[x]=1});
  function norm(s){return String(s||'').toLowerCase().replace(/[’ʼ]/g,"'").replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/\b(sth|sb|smth|smb|something|somebody|someone|etw|jdn|jdm|jd)\b\.?/g,' ').replace(/[^\p{L}' -]/gu,' ').replace(/\s+/g,' ').trim().replace(/^(to|a|an|the|der|die|das) /,'')}
  var MAP;
  function map(){if(MAP)return MAP;MAP={one:new Map(),many:new Map()};
    W.forEach(function(w){var k=norm(en?w.en:w.de);if(!k)return;
      var p=k.split(' ');
      /* слово без уточнения в скобках важнее, чем «to take (a bus)» */
      if(p.length<2){var o=MAP.one.get(k);if(!o||(/\(/.test(en?o.en:o.de)&&!/\(/.test(en?w.en:w.de)))MAP.one.set(k,w)}
      else{if(!MAP.many.has(p[0]))MAP.many.set(p[0],[]);MAP.many.get(p[0]).push([p,w])}});
    return MAP}
  function analyse(text,out){
    var M=map(),tokens=(text.toLowerCase().replace(/[’ʼ]/g,"'").match(/\p{L}+(?:['-]\p{L}+)*/gu)||[]);
    var found=new Set(),miss=[],seen={};
    /* выражения ищем и по начальным формам: «given up» → give up */
    var forms=tokens.map(function(t){var f=window.SF_LEMMAS(t,lang);f.add(t);return f}),ph=new Set();
    forms.forEach(function(f,i){f.forEach(function(first){(M.many.get(first)||[]).forEach(function(c){
      if(c[0].every(function(part,j){return forms[i+j]&&forms[i+j].has(part)}))ph.add(c[1])})})});
    var phrases=Array.from(ph);
    tokens.forEach(function(tok){if(seen[tok]||STOP[tok]||tok.length<2)return;seen[tok]=1;
      var w=M.one.get(tok);
      if(!w){var base=en?tok.replace(/'(s|re|ve|ll|d|m)$/,''):tok;w=M.one.get(base);
        /* из начальных форм берём самую короткую: gingen → gehen, а не ausgehen */
        if(!w)Array.from(window.SF_LEMMAS(base,lang)).sort(function(a,b){return a.length-b.length}).some(function(l){return w=M.one.get(l)});
        if(!w&&STOP[base])return}
      if(w)found.add(w);else miss.push(tok)});
    var words=Array.from(found);
    cnt.textContent='Нашла в словаре: '+words.length+' слов, '+phrases.length+' выражений · не нашла: '+miss.length;
    var h='';
    if(phrases.length)h+='<div class="sh">Выражения · '+phrases.length+'</div><div class="glass-card" style="padding:.4rem 1.1rem">'+phrases.map(word).join('')+'</div>';
    if(words.length)h+='<div class="sh">Слова из текста · '+words.length+'</div><div class="glass-card" style="padding:.4rem 1.1rem">'+words.map(word).join('')+'</div>';
    out.innerHTML=h;
    var keys=phrases.concat(words).map(function(w){return en?w.en:w.de});
    if(keys.length){var all_=btn('📂 Всё в папку ('+keys.length+')',function(e){e.stopPropagation();window.FOLDERS.pick(all_,keys)},list);out.insertBefore(all_,out.firstChild)}
    if(miss.length){var t=el('div','sh','Нет в словаре (или это имя) · '+miss.length),m=el('div','dx-miss');
      miss.forEach(function(x){m.appendChild(el('span','',x))});
      var c=btn('Скопировать этот список',function(){CP.copy(miss.join(', '),function(){c.textContent='✓ Скопировано'})},m);
      out.insertBefore(m,out.firstChild);out.insertBefore(t,m)}}

  /* ── перевод всего текста ── */
  /* Сначала встроенный переводчик браузера (Chrome): он работает на самом компьютере. Если его нет — ссылка на Google Переводчик. */
  function translate(text,to,box){
    box.textContent='';if(!text.trim()){box.appendChild(el('p','m','Сначала вставь текст.'));return}
    var card=el('div','glass-card');card.style.cssText='padding:.8rem 1.1rem;margin:.6rem 0;white-space:pre-wrap;line-height:1.6';box.appendChild(card);
    function google(why){card.textContent=why+' ';
      var long=text.length>4500,a=el('a','dx-b',long?'Скопировать текст и открыть Google Переводчик':'Открыть перевод в Google Переводчике');
      a.href='https://translate.google.com/?sl='+lang+'&tl='+to+'&op=translate'+(long?'':'&text='+encodeURIComponent(text));a.target='_blank';a.rel='noopener noreferrer';
      if(long)a.onclick=function(){CP.copy(text,function(){})};
      card.appendChild(a);card.appendChild(el('div','m','Текст уйдёт в Google.'+(long?' Он длинный: вставь его там (Cmd+V), возможно по частям.':'')))}
    if(!('Translator' in window))return google('В этом браузере нет встроенного переводчика.');
    card.textContent='Перевожу…';
    window.Translator.create({sourceLanguage:lang,targetLanguage:to,monitor:function(m){m.addEventListener('downloadprogress',function(e){card.textContent='Браузер скачивает переводчик: '+Math.round(e.loaded*100)+'%'})}})
      .then(function(tr){var lines=text.split('\n'),done=[];
        return lines.reduce(function(p,line){return p.then(function(){return line.trim()?tr.translate(line):''}).then(function(x){done.push(x);card.textContent=done.join('\n')})},Promise.resolve())
          .then(function(){var full=done.join('\n');card.textContent=full+'\n';
            var c=btn('Скопировать перевод',function(){CP.copy(full,function(){c.textContent='✓ Скопировано'})},card,'dx-b')})})
      .catch(function(){google('Встроенный переводчик не сработал.')})}

  /* ── скрыть перевод ── */
  var hb=btn('🙈 Скрыть перевод',function(){var on=document.body.classList.toggle('hidetr');hb.classList.toggle('on',on);hb.textContent=on?'👀 Показать перевод':'🙈 Скрыть перевод';
    [].forEach.call(list.querySelectorAll('.shown'),function(x){x.classList.remove('shown')})},row);
  list.addEventListener('click',function(e){if(!document.body.classList.contains('hidetr')||e.target.closest('button,input,summary,a'))return;
    var c=e.target.closest('.wd>div:nth-child(2),.lr>div[lang]+div,.sr>.m');if(c)c.classList.toggle('shown')});

  /* ── несколько слов сразу ── */
  var bar=el('div','dx-bar'),num=el('span');bar.hidden=true;bar.appendChild(num);document.body.appendChild(bar);
  var cb=btn('Скопировать',function(){if(!CP.size()){cb.textContent='Сначала поставь галочки ☑';setTimeout(function(){cb.textContent='Скопировать'},2000);return}CP.copy(CP.all(),function(){cb.textContent='✓ Скопировано';setTimeout(function(){cb.textContent='Скопировать'},1500)})},bar);
  btn('Очистить',function(){CP.clear()},bar);
  var sb=btn('📑 Выбрать несколько',function(){var on=document.body.classList.toggle('selmode');sb.classList.toggle('on',on);bar.hidden=!on;if(!on){CP.clear();return}
    /* на пустой странице выбирать нечего — показываем случайные слова */
    if(!list.querySelector('.wd,.lr,.sr')){var r=tabs.querySelector('[data-t="r"]');if(r)r.click()}},row);
  function count(){num.textContent='Выбрано: '+CP.size()}
  document.addEventListener('cp-pick',count);count();

  /* ── наверх ── */
  var up=el('button','dx-up','↑');up.title='Наверх, к поиску';up.setAttribute('aria-label','Наверх');up.hidden=true;document.body.appendChild(up);
  up.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
  window.addEventListener('scroll',function(){up.hidden=window.scrollY<600},{passive:true});
})();
