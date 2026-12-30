/* История дня: берёт слова, которые сейчас учатся, составляет просьбу для ИИ-чата, а готовый рассказ открывает в «Разобрать текст».
   Подключать после dict-ui.js. */
(function(){
  var list=document.getElementById('list'),cnt=document.getElementById('cnt'),pane=document.querySelectorAll('.ui-pane')[1];if(!list||!pane)return;
  var en=!!window.EW,lang=en?'en':'de';
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function btn(label,fn,parent,cls){var b=el('button',cls||'dx-b',label);b.onclick=fn;parent.appendChild(b);return b}
  function load(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
  var st=document.createElement('style');
  st.textContent='.hs select{width:100%;padding:.7rem 1rem;border-radius:12px;background:#16162a;border:1px solid rgba(255,255,255,.18);color:#fff;font:inherit}.hs .dx-miss{margin:.6rem 0}.rd-w.mine{background:rgba(252,211,77,.18);box-shadow:inset 0 -2px rgba(252,211,77,.7)}';
  document.head.appendChild(st);

  function sources(){var a=[],F=load(lang+'_folders'),learn=Object.keys(load('review_'+lang));
    if(learn.length)a.push(['➕ Из «Учить»',learn]);
    Object.keys(F).forEach(function(n){if(F[n].length)a.push([(n.indexOf('❗')===0?'':'📂 ')+n,F[n]])});
    return a}
  /* слово без артикля, to и уточнений в скобках — для подсветки в рассказе */
  function bare(s){return s.toLowerCase().replace(/\([^)]*\)/g,'').replace(/^(to|a|an|the|der|die|das|sich) /,'').trim()}
  function mark(words){var want=new Set();words.forEach(function(w){bare(w).split(' ').forEach(function(p){if(p.length>2)want.add(p)})});
    [].forEach.call(list.querySelectorAll('.rd-w'),function(s){var t=s.textContent.toLowerCase(),f=window.SF_LEMMAS(t,lang);f.add(t);
      s.classList.toggle('mine',Array.from(f).some(function(x){return want.has(x)}))})}
  function read(text,words){
    var nav=document.querySelector('.ui-nav button');if(nav)nav.click();
    var open=[].filter.call(document.querySelectorAll('.ui-pane>button'),function(b){return /Разобрать текст/.test(b.textContent)})[0];if(!open)return;open.click();
    var t=list.querySelector('.dx-t');t.value=text.replace(/\*\*|__|^#+ /gm,'');
    [].filter.call(list.querySelectorAll('.dx-b'),function(b){return /🔍 Разобрать/.test(b.textContent)})[0].click();
    mark(words);window.scrollTo(0,0)}

  function screen(){
    list.textContent='';cnt.textContent='История дня';
    var card=el('div','glass-card hs');card.style.padding='1rem 1.2rem';list.appendChild(card);
    var src=sources();
    if(!src.length){card.appendChild(el('p','','Пока не из чего составить историю. Нажми у слова «➕ Учить» или положи его в папку 📂.'));return}
    var pick=el('select');src.forEach(function(s,i){var o=el('option','',s[0]+' · '+s[1].length);o.value=i;pick.appendChild(o)});card.appendChild(pick);
    var body=el('div');card.appendChild(body);
    function make(){body.textContent='';var words=shuffle(src[pick.value][1].slice()).slice(0,10);
      var chips=el('div','dx-miss');words.forEach(function(w){chips.appendChild(el('span','',w))});body.appendChild(chips);
      var ask='Напиши короткий интересный рассказ на '+(en?'английском':'немецком')+' языке (уровень B1, 120–160 слов, простые предложения). Обязательно используй все эти слова и выражения: '+words.join('; ')+'. Пришли только сам рассказ, без перевода и пояснений.';
      body.appendChild(el('div','sh','1. Скопируй просьбу и отправь в чат с ИИ'));
      var c=btn('📋 Скопировать просьбу',function(){window.CP.copy(ask,function(){c.textContent='✓ Скопировано'})},body);
      btn('🔁 Другие слова',make,body);
      body.appendChild(el('div','sh','2. Вставь сюда рассказ, который получишь'));
      var t=el('textarea','dx-t');t.placeholder='Вставь рассказ…';body.appendChild(t);
      btn('📖 Читать рассказ',function(){if(t.value.trim())read(t.value,words);else t.focus()},body)}
    pick.onchange=make;make()}
  btn('📚 История дня',screen,pane,'rvb');
})();
