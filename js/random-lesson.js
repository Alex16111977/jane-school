/* «Случайный урок»: берёт урок из window.LESSONS, пока все не выпадут — без повторов */
(function(){
  var box=document.getElementById('random-lesson');if(!box||!window.LESSONS)return;
  var LS='random_lesson_'+box.getAttribute('data-lang'),seen=[],cur='';
  try{seen=JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){}
  box.innerHTML='<button type="button" style="font:inherit;font-weight:700;font-size:1rem;cursor:pointer;color:inherit;padding:.7rem 1.4rem;border-radius:999px;border:1px solid rgba(196,181,253,.7);background:rgba(196,181,253,.14)">🎲 Случайный урок</button><div class="rl-out" style="margin-top:.8rem"></div>';
  var out=box.querySelector('.rl-out');
  box.querySelector('button').addEventListener('click',function(){
    var free=LESSONS.filter(function(l){return seen.indexOf(l[0])<0&&l[0]!==cur});
    if(!free.length){seen=[];free=LESSONS.filter(function(l){return l[0]!==cur})}
    var l=free[Math.floor(Math.random()*free.length)];cur=l[0];seen.push(cur);
    try{localStorage.setItem(LS,JSON.stringify(seen))}catch(e){}
    out.innerHTML='';var a=document.createElement('a');a.href=l[0];a.textContent=l[1]+' →';a.className='glass-card';
    a.style.cssText='display:inline-block;padding:.9rem 1.3rem;font-size:1.15rem;font-weight:700;color:inherit;text-decoration:none';out.appendChild(a)});
})();
