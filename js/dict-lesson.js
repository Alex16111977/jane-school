/* «Урок на 5 минут»: 5 глаголов с управлением → пример → ответить вслух → проверка.
   Слово возвращается через 1 день и через 7 дней. */
(function(){
  /* глагол | управление | картинка | по-украински | пример | перевод | вопрос тебе | твой ответ | перевод ответа */
  var D=`warten|auf + Akk|⏳|чекати на|Ich warte auf den Bus.|Я чекаю на автобус.|Worauf wartest du?|Ich warte auf eine Nachricht.|Я чекаю на повідомлення.
anrufen|+ Akk (jdn)|📞|телефонувати комусь|Ich rufe meine Oma an.|Я телефоную бабусі.|Wen rufst du heute an?|Ich rufe meine Freundin an.|Я зателефоную подрузі.
helfen|+ Dat|🤝|допомагати|Kannst du mir helfen?|Можеш мені допомогти?|Wem hilfst du oft?|Ich helfe oft meiner Mutter.|Я часто допомагаю мамі.
denken|an + Akk|💭|думати про|Ich denke an die Prüfung.|Я думаю про іспит.|Woran denkst du gerade?|Ich denke an das Wochenende.|Я думаю про вихідні.
sich freuen|auf + Akk|🎉|радіти тому, що буде|Ich freue mich auf die Ferien.|Я з радістю чекаю на канікули.|Worauf freust du dich?|Ich freue mich auf den Sommer.|Я чекаю на літо.
sich freuen|über + Akk|🎁|радіти тому, що вже є|Ich freue mich über das Geschenk.|Я радію подарунку.|Worüber hast du dich gefreut?|Ich habe mich über die gute Note gefreut.|Я зраділа гарній оцінці.
sich interessieren|für + Akk|🔍|цікавитися|Ich interessiere mich für Musik.|Я цікавлюся музикою.|Wofür interessierst du dich?|Ich interessiere mich für Sprachen.|Я цікавлюся мовами.
fragen|nach + Dat|❓|питати про|Er fragt nach dem Weg.|Він питає дорогу.|Wonach fragst du im Geschäft?|Ich frage nach dem Preis.|Я питаю ціну.
bitten|um + Akk|🙏|просити про|Ich bitte dich um Hilfe.|Я прошу тебе про допомогу.|Worum bittest du die Lehrerin?|Ich bitte sie um eine Erklärung.|Я прошу пояснення.
sich kümmern|um + Akk|🧸|піклуватися про|Sie kümmert sich um das Kind.|Вона піклується про дитину.|Um wen kümmerst du dich?|Ich kümmere mich um meinen Bruder.|Я піклуюся про брата.
Angst haben|vor + Dat|😨|боятися|Ich habe Angst vor Hunden.|Я боюся собак.|Wovor hast du Angst?|Ich habe Angst vor Spinnen.|Я боюся павуків.
teilnehmen|an + Dat|🙋|брати участь у|Ich nehme an dem Kurs teil.|Я беру участь у курсі.|Woran nimmst du teil?|Ich nehme an einem Projekt teil.|Я беру участь у проєкті.
sich erinnern|an + Akk|🧠|пам’ятати про|Ich erinnere mich an den Tag.|Я пам’ятаю той день.|Woran erinnerst du dich gern?|Ich erinnere mich gern an die Reise.|Я люблю згадувати ту подорож.
sich gewöhnen|an + Akk|🔄|звикати до|Ich gewöhne mich an die Schule.|Я звикаю до школи.|Woran musst du dich gewöhnen?|Ich muss mich an das frühe Aufstehen gewöhnen.|Мушу звикнути рано вставати.
träumen|von + Dat|🌙|мріяти про|Ich träume von einer Reise.|Я мрію про подорож.|Wovon träumst du?|Ich träume von einem eigenen Zimmer.|Я мрію про власну кімнату.
anfangen|mit + Dat|▶️|починати з|Wir fangen mit der Übung an.|Ми починаємо з вправи.|Womit fängst du deinen Tag an?|Ich fange den Tag mit Tee an.|Я починаю день із чаю.
aufhören|mit + Dat|⏹️|припиняти|Er hört mit dem Spielen auf.|Він припиняє грати.|Womit solltest du aufhören?|Ich sollte mit dem Grübeln aufhören.|Мені варто припинити накручувати себе.
sich bewerben|um + Akk|📨|подаватися на|Ich bewerbe mich um ein Praktikum.|Я подаюся на практику.|Worum bewirbst du dich?|Ich bewerbe mich um eine Stelle.|Я подаюся на посаду.
danken|+ Dat, für + Akk|💐|дякувати комусь за|Ich danke dir für die Hilfe.|Дякую тобі за допомогу.|Wofür dankst du deiner Familie?|Ich danke ihr für die Geduld.|Я дякую їй за терпіння.
gefallen|+ Dat|😍|подобатися комусь|Das Lied gefällt mir.|Ця пісня мені подобається.|Was gefällt dir hier?|Mir gefällt die ruhige Atmosphäre.|Мені подобається спокійна атмосфера.
gratulieren|+ Dat, zu + Dat|🥳|вітати з|Ich gratuliere dir zum Geburtstag.|Вітаю тебе з днем народження.|Wozu gratulierst du deiner Freundin?|Ich gratuliere ihr zum Führerschein.|Я вітаю її з правами.
antworten|+ Dat, auf + Akk|💬|відповідати комусь на|Er antwortet mir auf die Frage.|Він відповідає мені на запитання.|Antwortest du sofort auf Nachrichten?|Nein, ich antworte oft erst abends.|Ні, часто відповідаю лише ввечері.
sich entschuldigen|bei + Dat, für + Akk|🙇|перепрошувати в когось за|Ich entschuldige mich bei dir für den Fehler.|Перепрошую за помилку.|Wofür entschuldigst du dich?|Ich entschuldige mich für die Verspätung.|Перепрошую за запізнення.
sich ärgern|über + Akk|😤|злитися через|Ich ärgere mich über den Lärm.|Мене дратує шум.|Worüber ärgerst du dich?|Ich ärgere mich über meine Fehler.|Я злюся через свої помилки.
sich verlassen|auf + Akk|🔒|покладатися на|Du kannst dich auf mich verlassen.|Можеш на мене покластися.|Auf wen verlässt du dich?|Ich verlasse mich auf meine beste Freundin.|Я покладаюся на найкращу подругу.
rechnen|mit + Dat|📈|очікувати чогось|Ich rechne mit Regen.|Я очікую дощу.|Womit rechnest du morgen?|Ich rechne mit viel Arbeit.|Очікую багато роботи.
abhängen|von + Dat|⚖️|залежати від|Das hängt vom Wetter ab.|Це залежить від погоди.|Wovon hängt deine Laune ab?|Meine Laune hängt vom Schlaf ab.|Мій настрій залежить від сну.
sprechen|über + Akk|🗣️|говорити про|Wir sprechen über den Film.|Ми говоримо про фільм.|Worüber sprichst du gern?|Ich spreche gern über Reisen.|Люблю говорити про подорожі.
sich treffen|mit + Dat|☕|зустрічатися з|Ich treffe mich mit Freunden.|Я зустрічаюся з друзями.|Mit wem triffst du dich am Wochenende?|Ich treffe mich mit meiner Cousine.|Я зустрінуся з двоюрідною сестрою.
sich vorbereiten|auf + Akk|📚|готуватися до|Ich bereite mich auf den Test vor.|Я готуюся до тесту.|Worauf bereitest du dich vor?|Ich bereite mich auf die Klausur vor.|Я готуюся до контрольної.`
    .split('\n').map(function(r){var a=r.split('|');return {id:a[0]+' '+a[1],v:a[0],g:a[1],e:a[2],ua:a[3],ex:a[4],exu:a[5],q:a[6],a:a[7],au:a[8]}});
  var train=document.querySelectorAll('.ui-pane')[1],list=document.getElementById('list'),cnt=document.getElementById('cnt'),K='de_lesson';
  if(!train||!list)return;
  var S={};try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
  function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  var st=el('style');st.textContent='.ls{max-width:640px;margin:0 auto;padding:1.4rem 1.2rem;text-align:center;border-radius:22px;background:rgba(40,44,80,.6);border:1px solid rgba(255,255,255,.1)}.ls .e{font-size:2.8rem}.ls .b{font-size:1.5rem;font-weight:700}.ls .g{color:#fde68a;font-size:1.15rem}.ls .x{font-size:1.2rem;margin-top:.9rem}.ls .u{opacity:.6}.ls button{margin:.8rem .25rem 0;padding:.65rem 1.2rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:rgba(121,184,255,.16);color:#fff;font:inherit;cursor:pointer}.ls input{width:100%;box-sizing:border-box;margin-top:.8rem;padding:.7rem 1rem;border-radius:12px;border:1px solid rgba(121,184,255,.45);background:rgba(15,15,30,.8);color:#fff;font:inherit;text-align:center}';
  document.head.appendChild(st);
  /* свои слова из папок тоже идут в урок: до трёх из пяти */
  function own(){var f={},r=[];try{f=JSON.parse(localStorage.getItem('de_folders'))||{}}catch(e){}
    var keys={};Object.keys(f).forEach(function(n){f[n].forEach(function(k){keys[k]=1})});
    (window.DW||[]).forEach(function(w){if(keys[w.de]&&w.ru&&w.ex&&w.ex!=='—')r.push({id:'own '+w.de,own:1,v:w.de,g:'',e:(window.EMO||{})[w.de]||'📌',ua:w.ru,ex:w.ex,exu:''})});return r}
  function pick(){var n=Date.now(),fit=function(w){return !S[w.id]||S[w.id].d<=n};
    var mine=own().filter(fit).slice(0,3),due=D.filter(function(w){return S[w.id]&&S[w.id].d<=n}),fresh=D.filter(function(w){return !S[w.id]});
    var has={};mine.forEach(function(w){has[w.v]=1});
    return mine.concat(due.concat(fresh).filter(function(w){return !has[w.v]})).slice(0,5)}
  function mix(a){return a.slice().sort(function(){return Math.random()-.5})}
  function start(){
    var set=pick(),steps=[],wrong={};list.textContent='';
    var box=el('div','ls glass-card');list.appendChild(box);
    if(!set.length){var next=Math.min.apply(null,D.map(function(w){return S[w.id].d}));
      box.appendChild(el('div','b','🎉 На сегодня всё'));box.appendChild(el('div','u','Следующий урок: '+new Date(next).toLocaleDateString('ru-RU')));return}
    set.forEach(function(w){steps.push(['card',w],['talk',w])});mix(set).forEach(function(w){steps.push(['test',w])});
    var i=0;
    function line(c,t,lang){var e=el('div',c,t);if(lang)e.lang=lang;box.appendChild(e);return e}
    function next(label,fn){var b=el('button','dx-b',label);b.onclick=fn||function(){i++;show()};box.appendChild(b);return b}
    function show(){
      box.textContent='';
      if(i>=steps.length){var now=Date.now(),DAY=864e5,bad=0;
        set.forEach(function(w){var l=S[w.id]?S[w.id].l:0;if(wrong[w.id]){bad++;S[w.id]={l:0,d:now}}else S[w.id]={l:l+1,d:now+(l===0?1:l===1?7:30)*DAY}});save();
        cnt.textContent='Урок на 5 минут';line('b','✅ Урок пройден');line('x',(set.length-bad)+' из '+set.length+' без ошибок');
        line('u','Эти слова вернутся через день и через неделю. Ошибки можно повторить уже сейчас.');next('Ещё урок',start);return}
      var kind=steps[i][0],w=steps[i][1];cnt.textContent='Урок на 5 минут · шаг '+(i+1)+' из '+steps.length;
      if(kind==='card'){line('e',w.e);line('b',w.v,'de');line('g',w.g);line('u',w.ua);line('x',w.ex,'de');line('u',w.exu);line('u','Прочитай пример вслух два раза.');next('Сказала →')}
      else if(kind==='talk'&&w.own){line('u','Придумай и скажи вслух своё предложение про себя.');line('b',w.v,'de');line('u',w.ua);next('Сказала →')}
      else if(kind==='talk'){line('u','Ответь вслух про себя. Глагол: '+w.v+' '+w.g);line('x',w.q,'de');
        var open=next('Показать пример ответа',function(){open.remove();line('x',w.a,'de');line('u',w.au);line('u','Теперь скажи свой вариант.');next('Сказала →')})}
      else if(w.own){line('e',w.e);line('b',w.v,'de');line('x','Что это значит?');
        var ans=[w.ua];mix(window.DW).some(function(o){if(o.ru&&ans.indexOf(o.ru)<0&&/^(der|die|das) /.test(o.de)===/^(der|die|das) /.test(w.v))ans.push(o.ru);return ans.length===4});
        var was=false;mix(ans).forEach(function(o){var b=next(o,function(){if(was)return;was=true;
          if(o===w.ua){b.style.background='rgba(74,222,128,.22)';setTimeout(function(){i++;show()},700)}
          else{wrong[w.id]=1;b.style.background='rgba(248,113,113,.22)';line('g','Правильно: '+w.ua);line('x',w.ex,'de');next('Дальше →')}})})}
      else{line('e',w.e);line('b',w.v,'de');line('u',w.ua);line('x','Какое управление?');
        var opts=[w.g];mix(D).forEach(function(o){if(opts.length<4&&opts.indexOf(o.g)<0&&o.v!==w.v)opts.push(o.g)});
        var done=false;mix(opts).forEach(function(o){var b=next(o,function(){if(done)return;done=true;
          if(o===w.g){b.style.background='rgba(74,222,128,.22)';setTimeout(function(){i++;show()},700)}
          else{wrong[w.id]=1;b.style.background='rgba(248,113,113,.22)';line('g','Правильно: '+w.v+' '+w.g);line('x',w.ex,'de');next('Дальше →')}})})}}
    show()}
  var b=el('button','rvb bt-main','⏱ Урок на 5 минут');b.setAttribute('data-d','5 глаголов: пример, ответ вслух, проверка');
  b.onclick=start;train.insertBefore(b,train.firstChild);
})();
