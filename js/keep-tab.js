/* После обновления страницы остаёмся на той же вкладке и на том же месте. Подключается из nav-dropdown.js.
   Только при обновлении: если зайти на страницу заново, она открывается с начала. Словари помнят место сами (dict-ui.js). */
(function(){
  var KEY='keeptab:'+location.pathname,nav=(window.performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{};
  function read(){try{return JSON.parse(sessionStorage.getItem(KEY))||{t:[]}}catch(e){return{t:[]}}}
  var st=nav.type==='reload'?read():{t:[]};
  function save(){try{sessionStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
  function cls(e){return(e&&e.getAttribute&&e.getAttribute('class'))||''}
  /* вкладка — кнопка или блок, у которого в названии класса (своего или родителя) есть tab / seg / switch */
  function tabOf(el){
    var b=el&&el.closest&&el.closest('button,[onclick],[data-tab],[role="tab"],a[href^="#"]');if(!b)return null;
    var own=cls(b),up=cls(b.parentElement);
    if(b.hasAttribute('data-tab')||b.getAttribute('role')==='tab'||/(^|\s|-)(tab|lsw|seg)(-|\s|$)|(grp-chip|vt-chip|topic-pill)/i.test(own)||/(tabs|-seg|switch)(-|\s|$)/i.test(up))return b;
    return null}
  function path(n){var p=[];while(n&&n!==document.body){if(n.id){p.unshift('#'+CSS.escape(n.id));return p.join('>')}var i=1,s=n;while((s=s.previousElementSibling))i++;p.unshift(n.tagName.toLowerCase()+':nth-child('+i+')');n=n.parentElement}p.unshift('body');return p.join('>')}
  function name(n){return n.textContent.replace(/[\d\s]+/g,'').slice(0,40)}
  document.addEventListener('click',function(e){
    if(!e.isTrusted)return;var b=tabOf(e.target);if(!b)return;
    var g=path(b.parentElement),rec={g:g,p:path(b),n:name(b)};
    st.t=st.t.filter(function(x){return x.g!==g});st.t.push(rec);save()},true);
  window.addEventListener('pagehide',function(){st.y=window.scrollY;save()});
  save();
  function restore(){
    var y=st.y;
    st.t.forEach(function(r){var b;try{b=document.querySelector(r.p)}catch(e){}if(b&&name(b)===r.n)b.click()});
    if(y)setTimeout(function(){window.scrollTo(0,y)},150)}
  if(nav.type==='reload'){if(document.readyState==='complete')setTimeout(restore,0);else window.addEventListener('load',function(){setTimeout(restore,0)})}
})();
