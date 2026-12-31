/* вкладка «По темам»: большие темы по-русски, внутри подтемы */
window.themeTree=function(words,groups){
  var T=[ // [начало названия группы, тема]
    ['Alltag','🏠 Дом, еда и быт'],['Gefühle','❤️ Чувства, люди, семья'],['Gesundheit','🩺 Здоровье и тело'],
    ['Schule','🎓 Школа и учёба'],['Ausbildung','🎓 Школа и учёба'],['Arbeit','💼 Работа и профессия'],['Berufe','💼 Работа и профессия'],
    ['Stellenanzeige','💼 Работа и профессия'],['Vertrag','💼 Работа и профессия'],['Interview','💼 Работа и профессия'],['Bewerbung','💼 Работа и профессия'],
    ['Unternehmen','💼 Работа и профессия'],['Zukunft','💼 Работа и профессия'],['Work-life','💼 Работа и профессия'],['Eigenschaften','🧑 Качества человека'],
    ['Reisen','✈️ Путешествия и транспорт'],['Natur','🌿 Природа, погода, животные'],['Medien','🎬 Медиа, культура, спорт'],
    ['Technik','💻 Техника и компьютер'],['Auto','💻 Техника и компьютер'],['Wirtschaft','💰 Экономика и деньги'],['Geld','💰 Экономика и деньги'],['Handel','💰 Экономика и деньги'],
    ['Recht','⚖️ Право, политика, общество'],['Politik','⚖️ Право, политика, общество'],['Denken','🧠 Мышление и мнение'],['Kommunikation','💬 Общение'],
    ['Zeit','⏰ Время и планы'],['Bilder','🖼️ Описание картинок'],['Rollenspiel','💬 Общение'],['Aufgabentexte','🎓 Школа и учёба'],
    ['Verben','🏃 Глаголы'],['Adjektive','🎨 Прилагательные'],['Verbinder','🔗 Связки и маленькие слова'],
    ['Literarische','📖 Язык книг'],['Idioms','🗣️ Идиомы и выражения'],['Redewendungen','🗣️ Идиомы и выражения'],['Nomen-Verb','🗣️ Идиомы и выражения'],
    ['Phrasal','🗣️ Идиомы и выражения'],['Stammformen','🏃 Глаголы']];
  var rest='📦 Разное',G={},tree={},order=T.map(function(t){return t[1]}).filter(function(x,i,a){return a.indexOf(x)===i}).concat(rest);
  words.forEach(function(w){(G[w.g]=G[w.g]||[]).push(w)});
  Object.keys(G).forEach(function(g){var name=(groups||{})[g]||g,m=T.filter(function(t){return name.indexOf(t[0])===0})[0];
    var top=m?m[1]:rest,sub=name.indexOf(': ')>0?name.slice(name.indexOf(': ')+2):name;
    (tree[top]=tree[top]||[]).push([sub,G[g]])});
  return order.filter(function(t){return tree[t]}).map(function(t){var s=tree[t].sort(function(a,b){return b[1].length-a[1].length});
    return [t,s,s.reduce(function(n,x){return n+x[1].length},0)]});
};
/* кнопки тем для «10 случайных слов» */
window.RT='';
window.randomByTheme=function(words,groups){
  var tree=window.themeTree(words,groups),pool=words,name=window.RT;
  var t=tree.filter(function(x){return x[0]===name})[0];
  if(t)pool=t[1].reduce(function(a,x){return a.concat(x[1])},[]); else name='';
  var chips=[['','⭐ Все темы']].concat(tree.map(function(x){return [x[0],x[0]]})).map(function(c){
    return '<button type="button" class="more rvb'+(c[0]===name?' on':'')+'" data-r="1" data-th="'+c[0]+'" style="margin:0">'+c[1]+'</button>'}).join('');
  return {pool:pool,name:name,chips:'<details style="margin:.4rem 0"><summary class="dx-b" style="display:inline-block;cursor:pointer">Тема: '+(name||'все')+' ▾</summary><div style="display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0">'+chips+'</div></details>'};
};
/* 10 случайных без повторов: показанное запоминается, пока не пройден весь набор */
window.pickNew=function(pool,n,lang,key){
  var LS='seen_'+lang,seen={},list=[];
  try{list=JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){}
  list.forEach(function(k){seen[k]=1});
  var free=pool.filter(function(w){return !seen[key(w)]});
  if(free.length<Math.min(n,pool.length)){ /* набор пройден: начинаем его заново */
    var mine={};pool.forEach(function(w){mine[key(w)]=1});
    list=list.filter(function(k){return !mine[k]});free=pool.slice()}
  var out=[];while(free.length&&out.length<n){var i=Math.random()*free.length|0;out.push(free[i]);list.push(key(free[i]));free[i]=free[free.length-1];free.pop()}
  try{localStorage.setItem(LS,JSON.stringify(list))}catch(e){}
  return out;
};
