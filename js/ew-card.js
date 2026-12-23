/* Карточки английских слов: повторы склеиваются, подробности — под кнопкой «Грамматика». */
(function(){
  var W=window.EW, KIDS={}, CHILD={}, first={}, base={};
  var st=document.createElement('style');
  st.textContent='.ew-row .gr{grid-column:1/-1;font-size:.84rem}.gr summary{cursor:pointer;color:rgba(226,232,240,.45)}.gr>div{display:grid;grid-template-columns:7.5rem 1fr;gap:0 .6rem;padding:.25rem 0}.gr>div>span{color:rgba(226,232,240,.45)}.gr em{grid-column:2;font-style:normal;color:rgba(226,232,240,.6)}';
  document.head.appendChild(st);
  function norm(s){return s.toLowerCase().replace(/[’ʼ]/g,"'").replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/\b(sth|sb|smth|smb|something|somebody|someone)\b\.?/g,' ').replace(/[.!?…,;:"«»]/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim().replace(/^(to|a|an|the) /,'')}
  function add(b,i,lab){(KIDS[b]=KIDS[b]||[]).push({i:i,lab:lab})}
  W.forEach(function(w,i){var k=norm(w.en);if(!k)return;
    if(k in first){CHILD[i]=1;add(first[k],i,'Ещё');return}
    first[k]=i;if(k.indexOf(' ')<0)base[k]=i});
  /* «depend on» показывается и под «depend», но остаётся отдельной карточкой (у фразовых глаголов свой смысл) */
  W.forEach(function(w,i){if(CHILD[i])return;
    var m=norm(w.en).match(/^(\S+) (on|for|to|of|with|in|at|about|from|by|up|out|off|into|over)$/);
    if(m&&base[m[1]]!==undefined)add(base[m[1]],i,'С предлогом')});
  function has(x){return x&&x!=='—'}
  window.ewMatch=function(i,g,fq,q){if(CHILD[i])return false;
    var all=[W[i]].concat((KIDS[i]||[]).map(function(c){return W[c.i]}));
    return all.some(function(v){return(!g||v.g===g)&&(!fq||v.f===fq)})&&(!q||all.some(function(v){var t=v.en+' '+v.de+' '+v.ru;return window.SF?SF(q,/[äöüß]/.test(q)?'de':'en')(t)||SF(q,'de')(t):t.toLowerCase().indexOf(q)>=0}))};
  function forms(w,esc){var F=window.EF;if(!F)return '';var k=w.en.trim().replace(/^to /,''),de=(w.de||'').trim();
    var verb=/^(sich )?[a-zäöü]+(en|ern|eln)\b/.test(de),f=verb?F.v[k]:/^(der|die|das) /.test(de)?F.n[k]:'';
    if(!f)return '';return '<small style="display:block;font-weight:400;color:#c4b5fd">'+(verb||f==='plural only'||f==='uncountable'?'':'pl. ')+esc(f)+'</small>'}
  window.ewCard=function(i,hid,esc){
    var w=W[i],kids=KIDS[i]||[],blur=hid?' style="filter:blur(7px)" onclick="this.style.filter=\'none\'"':'';
    function line(lab,html){return '<div><span>'+lab+'</span><b>'+html+'</b></div>'}
    var more='';
    if(has(w.def))more+=line('Значение',esc(w.def));
    if(has(w.col))more+=line('Сочетания',w.col);
    if(has(w.mn))more+=line('Подсказка',w.mn);
    kids.forEach(function(c){var v=W[c.i],t=[v.de,v.ru].filter(has).join(' · ');
      more+='<div><span>'+c.lab+'</span><b>'+esc(v.en)+'</b>'+(t?'<em>'+esc(t)+'</em>':'')+'</div>'});
    return '<div class="ew-row" style="grid-template-columns:1fr 1.4fr">'+((window.DEFS||{})[w.en]?'<div class="ex" style="grid-column:1/-1;order:5;color:#b8c7ff">📖 '+(window.DEFS||{})[w.en].replace(/</g,'&lt;')+'</div>':'')+'<div class="en" data-i="'+i+'"><i class="ew-f f'+w.f+'" title="'+['','häufig','mittel','selten'][w.f]+'"></i>'+((window.EMO||{})[w.en]||'')+' '+esc(w.en)+(has(w.tr)?' <small style="color:rgba(200,210,230,.5)">['+esc(w.tr.replace(/^\[|\]$/g,''))+']</small>':'')+forms(w,esc)+'</div>'
      +'<div>'+(has(w.de)?'<div class="de"'+blur+'>'+esc(w.de)+'</div>':'')+'<div class="ru"'+blur+'>'+esc(w.ru)+'</div></div>'
      +(has(w.ex)?'<div class="ex" style="grid-column:1/-1">'+esc(w.ex)+'</div>':'')
      +(more?'<details class="gr"><summary>Грамматика</summary>'+more+'</details>':'')+'</div>'};
})();
