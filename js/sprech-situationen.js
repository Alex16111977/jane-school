/* Разговорные ситуации: вопрос -> отвечаешь вслух -> сверяешься */
(function(){
var box=document.getElementById('sit-box'); if(!box) return;
var S=[
{n:'🩺 Врач',who:'Ärztin / Arzt',f:[['Ich habe seit drei Tagen Halsschmerzen.','У меня три дня болит горло.'],['Mir ist schwindlig.','У меня кружится голова.'],['Können Sie mir eine Krankschreibung geben?','Можете выписать мне больничный?']],
q:[['Guten Tag! Was führt Sie zu mir?','Что вас привело?','Скажи, что болит горло и есть кашель.','Guten Tag! Ich habe Halsschmerzen und Husten.'],
['Seit wann haben Sie die Beschwerden?','С каких пор жалобы?','Уже три дня.','Seit drei Tagen.'],
['Haben Sie Fieber?','Есть температура?','Да, вчера было 38,5.','Ja, gestern hatte ich 38,5 Grad.'],
['Nehmen Sie irgendwelche Medikamente?','Принимаете лекарства?','Нет, только пьёшь чай.','Nein, ich trinke nur Tee.'],
['Sind Sie gegen etwas allergisch?','Есть аллергия?','Да, на пенициллин.','Ja, ich bin gegen Penicillin allergisch.'],
['Ich schreibe Ihnen ein Rezept. Haben Sie noch Fragen?','Выпишу рецепт. Есть вопросы?','Спроси, как часто принимать лекарство.','Ja, wie oft soll ich das Medikament nehmen?']]},
{n:'🏫 Школа',who:'Lehrerin / Lehrer',f:[['Könnten Sie das bitte noch einmal erklären?','Объясните, пожалуйста, ещё раз.'],['Ich habe das nicht ganz verstanden.','Я не совсем это поняла.'],['Bis wann müssen wir das abgeben?','До какого числа это сдать?']],
q:[['Warum waren Sie gestern nicht da?','Почему вас вчера не было?','Ты болела и принесёшь справку.','Ich war krank. Ich bringe die Entschuldigung morgen mit.'],
['Haben Sie die Hausaufgaben gemacht?','Сделали домашнее задание?','Не всё: не поняла задание 3.','Nicht alles. Ich habe Aufgabe 3 nicht verstanden.'],
['Was genau ist unklar?','Что именно непонятно?','Попроси показать на примере.','Könnten Sie das bitte an einem Beispiel zeigen?'],
['Wer möchte das Ergebnis vorstellen?','Кто представит результат?','Вызовись, но предупреди, что волнуешься.','Ich kann das machen, aber ich bin ein bisschen nervös.'],
['Wie sehen Sie das?','Как вы это видите?','Скажи, что согласна, и объясни почему.','Ich stimme zu, weil das viele Vorteile hat.'],
['Haben Sie noch Fragen zur Klassenarbeit?','Есть вопросы по контрольной?','Спроси, какие темы будут.','Ja, welche Themen kommen dran?']]},
{n:'💼 Работа',who:'Chefin / Chef',f:[['Kann ich Sie kurz sprechen?','Можно вас на минутку?'],['Ich kümmere mich darum.','Я этим займусь.'],['Das schaffe ich leider nicht bis heute.','К сегодняшнему дню не успею.']],
q:[['Erzählen Sie kurz etwas über sich.','Коротко о себе.','Как тебя зовут и где ты учишься.','Ich heiße … und besuche die Höhere Handelsschule.'],
['Warum möchten Sie bei uns arbeiten?','Почему хотите к нам?','Интересно и хочется получить опыт.','Ich finde die Arbeit interessant und möchte Erfahrung sammeln.'],
['Was sind Ihre Stärken?','Ваши сильные стороны?','Надёжная, быстро учишься.','Ich bin zuverlässig und lerne schnell.'],
['Wann können Sie anfangen?','Когда можете начать?','Со следующего месяца.','Ab nächstem Monat.'],
['Können Sie heute eine Stunde länger bleiben?','Останетесь на час дольше?','Сегодня нет, а завтра да.','Heute geht es leider nicht, aber morgen gern.'],
['Ist alles klar mit der Aufgabe?','С заданием всё понятно?','Спроси, что сделать сначала.','Fast. Was soll ich zuerst machen?']]},
{n:'📞 Звонок',who:'am Telefon',f:[['Ich rufe an, weil …','Я звоню, потому что…'],['Können Sie das bitte wiederholen?','Повторите, пожалуйста.'],['Auf Wiederhören!','До свидания (по телефону).']],
q:[['Praxis Dr. Weber, guten Morgen!','Кабинет доктора Вебера.','Поздоровайся, назовись, скажи, что хочешь записаться на приём.','Guten Morgen, hier ist … . Ich hätte gern einen Termin.'],
['Worum geht es denn?','А по какому поводу?','Болит спина.','Ich habe Rückenschmerzen.'],
['Passt Ihnen Dienstag um neun?','Вторник в девять подойдёт?','Не подходит: ты в школе. Попроси после обеда.','Leider nicht, da bin ich in der Schule. Geht es auch nachmittags?'],
['Donnerstag um 15 Uhr wäre noch frei.','Есть четверг в 15:00.','Согласись.','Ja, das passt mir gut.'],
['Wie ist Ihr Nachname? Bitte buchstabieren Sie.','Фамилия? Продиктуйте по буквам.','Произнеси свою фамилию по буквам по-немецки.','Mein Nachname ist … , ich buchstabiere: …'],
['Gut, dann bis Donnerstag!','До четверга!','Поблагодари и попрощайся.','Vielen Dank, auf Wiederhören!']]}
];
var s=0,i=0,open=false;
var st=document.createElement('style');
st.textContent='.sit-b{font:inherit;cursor:pointer;border:1px solid rgba(148,163,184,.4);background:rgba(148,163,184,.1);color:inherit;border-radius:10px;padding:9px 14px;margin:0 8px 8px 0}.sit-b.on{background:rgba(99,102,241,.28);border-color:#818cf8}.sit-c{border:1px solid rgba(148,163,184,.3);border-radius:14px;padding:18px;margin:10px 0}.sit-q{font-size:1.3rem;font-weight:700;margin:6px 0}.sit-m{opacity:.7;font-size:.9rem}.sit-t{border-left:4px solid #818cf8;background:rgba(99,102,241,.14);padding:10px 14px;border-radius:8px;margin:12px 0}.sit-a{border-left:4px solid #34d399;background:rgba(52,211,153,.14);padding:10px 14px;border-radius:8px;margin:12px 0;font-size:1.1rem}';
document.head.appendChild(st);
function el(tag,cls,text,parent){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;(parent||box).appendChild(e);return e}
function btn(text,fn,parent,on){var b=el('button','sit-b'+(on?' on':''),text,parent);b.type='button';b.onclick=fn;return b}
function draw(){
 box.textContent='';var c=S[s];
 el('p','sit-m','1) Прочитай вопрос. 2) Ответь ВСЛУХ. 3) Открой ответ и повтори его 2 раза. Свой ответ тоже годится, если смысл тот же.');
 var tabs=el('div');S.forEach(function(x,k){btn(x.n,function(){s=k;i=0;open=false;draw()},tabs,k===s)});
 var d=el('details','sit-c');el('summary','','🧰 3 фразы-спасателя',d);c.f.forEach(function(p){var r=el('div','sit-t','',d);el('b','',p[0],r);el('div','sit-m',p[1],r)});
 var card=el('div','sit-c');
 if(i>=c.q.length){el('div','sit-q','✅ Ситуация пройдена!',card);el('p','','Теперь пройди её ещё раз, не открывая ответы.',card);btn('↺ Сначала',function(){i=0;open=false;draw()},card);return}
 var q=c.q[i];
 el('div','sit-m',(i+1)+' / '+c.q.length+' · '+c.who+' спрашивает:',card);
 el('div','sit-q',q[0],card);
 var tr=el('details','',"",card);el('summary','sit-m','перевод вопроса',tr);el('div','sit-m',q[1],tr);
 el('div','sit-t','🎤 Твой ответ: '+q[2],card);
 if(open){el('div','sit-a',q[3],card)}
 else btn('Показать ответ',function(){open=true;draw()},card);
 btn('Дальше →',function(){i++;open=false;draw()},card);
}
draw();
})();
