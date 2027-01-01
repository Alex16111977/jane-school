/* Корейские формы: 갔어요 → 가다, 학교에서 → 학교. Даёт SF_LEMMAS и SF для корейского словаря (у немецкого и английского это search-forms.js).
   Подключать после search-forms.js и ko-words.js. */
(function(){
  var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',
    JONG=['','ㄱ','ㄲ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','O','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  function jamo(s){var r='';for(var i=0;i<s.length;i++){var c=s.charCodeAt(i)-44032;r+=c<0||c>11171?s[i]:CHO[c/588|0]+JUNG[(c%588)/28|0]+JONG[c%28]}return r}
  var PART=/^(이|가|은|는|을|를|에|에는|에도|에서|에서는|에서도|에게|에게서|한테|한테서|께|께서|의|도|만|와|과|로|으로|로는|으로는|로도|으로도|랑|이랑|부터|까지|까지는|마다|보다|처럼|같이|하고|나|이나|들|들이|들은|들을|들의|들에게|들과|들도|이에요|예요|이예요|입니다|입니까|이었어요|였어요|이다|이고|인|이라서|라서|이라고|라고|이라는|라는|이지만|지만|요|이요|밖에|조차|뿐|대로|만큼|이란|란|님|씨)$/;
  /* что может идти после основы и после формы на -아/-어 */
  var BASE=/^(ㄱㅗ|ㅈㅣ|ㄴ|ㄹ|ㅇㅡ|ㅂㄴㅣ|ㅂㅅㅣ|ㅅㅡㅂ|ㅅㅡㄴ|ㄱㅔ|ㄷㅏ|ㄷㅓ|ㄷㅗ|ㄷㅡ|ㄱㅣ|ㅅㅣ|ㅅㅕ|ㅅㅔ|ㅁ$|ㅁㅕㄴ|ㅈㅏ|ㅈㅛ|ㄱㅓ|ㄱㄴ|ㅇㅗ$)/,
    INF=/^($|ㅇㅛ|ㅆ|ㅅㅓ|ㄷㅗ|ㅇㅑ|ㄹㅏ|ㅂㅗ|ㅂㅘ|ㅈㅜ|ㅈㅝ|ㅈㅣ|ㅈㅕ|ㅇㅣㅆ|ㄴㅡㄴ$)/;
  function variants(stem){ /* stem без -다 → [начало в буквах, что дальше] */
    var s=jamo(stem),t=s.slice(0,-1),e=s.slice(-1),out=[[s,BASE]],v=function(x){out.push([x,INF])},b=function(x){out.push([x,BASE])};
    if(stem.slice(-1)==='하'){v(t+'ㅐ');v(s+'ㅇㅕ')}
    else if('ㅏㅓㅐㅔㅕㅖ'.indexOf(e)>=0)v(s);
    else if(e==='ㅗ'){v(t+'ㅘ');v(s+'ㅇㅏ')}
    else if(e==='ㅜ'){v(t+'ㅝ');v(s+'ㅇㅓ')}
    else if(e==='ㅣ'){v(t+'ㅕ');v(s+'ㅇㅓ')}
    else if(e==='ㅚ'){v(t+'ㅙ');v(s+'ㅇㅓ')}
    else if(e==='ㅡ'){v(t+'ㅏ');v(t+'ㅓ');if(stem.slice(-1)==='르'){v(t+'ㄹㅏ');v(t+'ㄹㅓ')}}
    else{v(s+'ㅇㅏ');v(s+'ㅇㅓ');
      if(e==='ㅂ'){b(t+'ㅇㅜ');v(t+'ㅇㅝ');v(t+'ㅇㅘ')}
      if(e==='ㄷ'){b(t+'ㄹ');v(t+'ㄹㅇㅓ');v(t+'ㄹㅇㅏ')}
      if(e==='ㅅ'){b(t);v(t+'ㅇㅏ');v(t+'ㅇㅓ')}
      if(e==='ㄹ')b(t);
      if(e==='ㅎ'){b(t);v(t.slice(0,-1)+'ㅐ');v(t.slice(0,-1)+'ㅔ')}}
    return out}
  function make(words){
    var ALL=new Set(),VB=new Map(),CACHE=new Map();
    words.forEach(function(w){String(w).replace(/\([^)]*\)/g,' ').split(/[\s\/,·]+/).forEach(function(x){if(/^[가-힣]+$/.test(x))ALL.add(x)})});
    ALL.forEach(function(x){if(x.length<2||x.slice(-1)!=='다')return;variants(x.slice(0,-1)).forEach(function(p){if(!VB.has(p[0]))VB.set(p[0],[]);VB.get(p[0]).push([x,p[1]])})});
    /* самые вероятные — первыми: само слово, слово + частица, глагол с самой длинной основой */
    return function(t){if(CACHE.has(t))return CACHE.get(t);var out=[],i;
      if(ALL.has(t))out.push(t);
      for(i=t.length-1;i>0;i--)if(ALL.has(t.slice(0,i))&&PART.test(t.slice(i)))out.push(t.slice(0,i));
      var j=jamo(t),vb=[];for(i=j.length;i>1;i--)(VB.get(j.slice(0,i))||[]).forEach(function(c){if(c[1].test(j.slice(i))&&vb.indexOf(c[0])<0)vb.push(c[0])});
      /* «가는»: форма глагола вероятнее, чем односложное слово с частицей */
      if(vb.length&&out.length&&out[0]!==t&&out[0].length<2)out=vb.concat(out);else out=out.concat(vb);
      CACHE.set(t,out);return out}}
  window.KO_FORMS=make;
  if(!window.EW||window.DICT_LANG!=='ko')return;
  var L;function lem(t){L=L||make(window.EW.map(function(w){return w.en}));return L(t)}
  window.SF_LEMMAS=function(t){return new Set(lem(String(t)))};
  var other=window.SF;
  window.SF=function(q,lang){q=String(q).toLowerCase().trim();if(!/[가-힣]/.test(q))return other(q,'en');
    var toks=q.split(/\s+/).map(function(t){return [t].concat(lem(t).filter(function(x){return x.length>1}).slice(0,3))});
    return function(text){text=String(text).toLowerCase();return text.indexOf(q)>=0||toks.every(function(a){return a.some(function(x){return (' '+text).indexOf(' '+x)>=0})})}};
})();
