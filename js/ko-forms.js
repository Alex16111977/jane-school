/* Корейские формы: 갔어요 → 가다, 학교에서 → 학교. Даёт SF_LEMMAS и SF для корейского словаря (у немецкого и английского это search-forms.js).
   Подключать после search-forms.js и ko-words.js. */
(function(){
  var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',
    JONG=['','ㄱ','ㄲ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','O','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  function jamo(s){var r='';for(var i=0;i<s.length;i++){var c=s.charCodeAt(i)-44032;r+=c<0||c>11171?s[i]:CHO[c/588|0]+JUNG[(c%588)/28|0]+JONG[c%28]}return r}
  var PART=/^(이|인걸|씩은|씩|쯤일까|이겠지만|처럼|든|이든|이라지만|이라는데|일까|이기에|들과의|이래|였네|이네|이라|이라며|이었지|에게만|에게는|인가요|이야|라면|이라면|짜리|가|은|는|을|를|에|엔|에는|에도|에서|에서는|에선|에서도|에게|에겐|에게서|한테|한테서|께|께서|의|도|만|와|과|로|으로|로는|으로는|로도|으로도|랑|이랑|부터|까지|까지는|까지만|만으로|만으로도|까지도|마다|보다|보단|보다는|보다도|처럼|같이|하고|나|이나|들|들이|들은|들을|들의|들에게|들과|들도|이에요|예요|이예요|입니다|입니까|이었어요|였어요|이다|이고|인|이라서|라서|이라도|라도|이어도|여도|이라고|라고|이라는|라는|이지만|지만|요|이요|밖에|조차|이지|이죠|인지|인데|인데도|인가|이어야|여야|이어야만|여야만|와의|과의|이면|뿐|뿐인|뿐이에요|뿐이야|였던|이었던|였잖아|이었잖아|잖아|이잖아|대로|만큼|이란|란|님|씨|야|이야|없이|없인|없는|쯤|쯤에|쯤에는|쯤엔)$/;
  var SHORT={'그대여':'그대','폭풍속으로':'폭풍','니가':'너','니':'너','맘속의':'마음속','지켜만봤죠':'지켜보다','미완한':'미완','경망스런':'경망스럽다','헤매이던':'헤매다','뭐더라':'뭐','놔':'놓다','뭘':'뭐','뭐람':'뭐','뭔지':'뭐','뭔':'뭐','무얼':'무엇','건':'것','걸':'것','게':'것','거야':'거','없인':'없이','내가':'나','제가':'저','네가':'너','뭐라':'뭐','뭔데':'뭐','애매모호':'애매모호하다','맘속':'마음속','맘속에':'마음속','둠칫냐옹':'둠칫','꿍실냐옹':'야옹','냐옹':'야옹','뭐지':'뭐','뭐야':'뭐','누구지':'누구','네게':'너','내게':'나','제게':'저','첫번째':'첫째','답답넙치':'답답하다','어디서':'어디','여기서':'여기','거기서':'거기','저기서':'저기','팡팡팡':'팡팡','쳐다':'쳐다보다','억지스런':'억지스럽다','때면':'때','땜에':'때문','누군지':'누구','누군':'누구','뻔하디':'뻔하다','소리질러와':'소리지르다','테니까':'터','테니':'터','텐데':'터','맘대로':'마음대로','애':'아이','껴들':'껴들다'};
  /* что может идти после основы и после формы на -아/-어 */
  var BASE=/^(ㄱㅗ|ㅈㅣ|ㄴ|ㄹ|ㅇㅡ|ㅂㄴㅣ|ㅂㅅㅣ|ㅅㅡㅂ|ㅅㅡㄴ|ㄱㅔ|ㄷㅏ|ㄷㅓ|ㄷㅗ|ㄷㅡ|ㄱㅣ|ㅅㅣ|ㅅㅕ|ㅅㅔ|ㅁ$|ㅁㅕ$|ㅁㅕㄴ|ㅈㅏ|ㅈㅛ|ㄱㅓ|ㄱㄴ|ㅇㅗ$)/,
    INF=/^($|ㅇㅛ|ㅆ|ㅅㅓ|ㄷㅗ|ㅇㅑ|ㄹㅏ|ㅂㅗ|ㅂㅘ|ㅈㅜ|ㅈㅝ|ㅈㅣ|ㅈㅕ|ㅇㅣㅆ|ㅂㅓㄹㅣ|ㅂㅓㄹㅕ|ㄴㅘ|ㄴㅗㅎ|ㄴㅡㄴ$)/;
  function variants(stem){ /* stem без -다 → [начало в буквах, что дальше] */
    var s=jamo(stem),t=s.slice(0,-1),e=s.slice(-1),out=[[s,BASE]],v=function(x){out.push([x,INF])},b=function(x){out.push([x,BASE])};
    if(stem.slice(-1)==='하'){v(t+'ㅐ');v(s+'ㅇㅕ')}
    else if('ㅏㅓㅐㅔㅕㅖ'.indexOf(e)>=0){v(s);if(e==='ㅐ'||e==='ㅔ')v(s+'ㅇㅓ')}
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
    return function f(t){if(CACHE.has(t))return CACHE.get(t);var out=[],i,st=t.match(/^(?:([가-힣])-)+(\1.+)$/);
      if(!st)st=t.match(/^(([가-힣]+?))(?:-[아어오우으이에애야예])+$/); /* 왜-에-에 */
      if(st)return f(st[2]); /* распев: 마-마-마지막 */
      if(!ALL.has(t)&&!SHORT[t]&&/^(맘|애)./.test(t)){var full=f(t.replace(/^맘/,'마음').replace(/^애/,'아이'));if(full.length&&PART.test(t.slice(1)))return full}
      if(ALL.has(t))out.push(t);
      for(i=t.length-1;i>0;i--)if(ALL.has(t.slice(0,i))&&PART.test(t.slice(i)))out.push(t.slice(0,i));
      var j=jamo(t),vb=[];for(i=j.length;i>1;i--)(VB.get(j.slice(0,i))||[]).forEach(function(c){if(c[1].test(j.slice(i))&&vb.indexOf(c[0])<0)vb.push(c[0])});
      /* «가는»: форма глагола вероятнее, чем односложное слово с частицей */
      if(vb.length&&out.length&&out[0]!==t&&out[0].length<2)out=vb.concat(out);else out=out.concat(vb);
      /* разговорные сокращения: 속엔 = 속에는, 뭘 = 뭐를, 상처투성인 = 상처투성이인 */
      if(SHORT[t])out=[SHORT[t]].concat(out);
      else if(!vb.length&&(!out.length||out[0]===t)){var c=(t.charCodeAt(t.length-1)-44032)%28;
        if(c===4||c===8){var cut=t.slice(0,-1)+String.fromCharCode(t.charCodeAt(t.length-1)-c);if(ALL.has(cut))out.push(cut)}}
      CACHE.set(t,out);return out}}
  window.KO_FORMS=make;window.KO_JAMO=jamo;window.KO_VARIANTS=variants;
  if(!window.EW||window.DICT_LANG!=='ko')return;
  var L;function lem(t){L=L||make(window.EW.map(function(w){return w.en}));return L(t)}
  window.SF_LEMMAS=function(t){return new Set(lem(String(t)))};
  var other=window.SF;
  window.SF=function(q,lang){q=String(q).toLowerCase().trim();if(!/[가-힣]/.test(q))return other(q,'en');
    var toks=q.split(/\s+/).map(function(t){return [t].concat(lem(t).filter(function(x){return x.length>1}).slice(0,3))});
    return function(text){text=String(text).toLowerCase();return text.indexOf(q)>=0||toks.every(function(a){return a.some(function(x){return (' '+text).indexOf(' '+x)>=0})})}};
})();
