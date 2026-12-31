/* Выражения из «Разговорного» (de-lebendig.js) попадают и в общий словарь: поиск, тренировка, папки.
   Сам раздел не меняется. Переводы там по-русски. */
(function(){
  if(!window.LEB||!window.DW)return;
  var DE=/^(Выражение|Слово|Фраза|Что говорит|Пишут)$/,MEAN=/^(Значение|Перевод|Значит|Что это значит|По-нашему)/;
  function clean(s){return String(s||'').split('▸')[0].replace(/\[[^\]]*\]/g,' ').replace(/\s+/g,' ').trim()}
  function key(s){return String(s).toLowerCase().replace(/\([^)]*\)/g,'').split(', ')[0].replace(/^(der\/die|der|die|das) /,'').replace(/[.!?…„“"«»]/g,'').trim()}
  var have={};window.DW.forEach(function(w){have[key(w.de)]=1});
  /* тема по названию раздела; что не подошло — в «Общение» */
  var TOPIC=[[/чувствую|эмоции|Характер|Комплимент|Флирт|Симпатия|Поддерж|Подбодрить|неудачи|Свидание|Ссора|Люди|Отношения|пристают|подкатывает|раздраж|всё равно|рад|Наезды/i,'gefuehl_sonst'],
    [/Вещи|Одежда|Внешность|Еда|Тусовки|Квартира|Готовка|Парикмахер|Рождество|магазине/i,'alltag'],
    [/Работа|Подработка|собеседование/i,'arbeit'],[/Школа|универе|учителю|Учёба|эссе/i,'ausb'],[/врача|Спортзал/i,'gesund'],[/Amt|бюрократи/i,'recht'],
    [/Концерт|Гейминг|TikTok|комментар|мемы|Мемы|Реклама|чат|Голосовые|снапы/i,'medien'],[/Автошкола|транспорт|Экстренные/i,'auto'],
    [/глагол/i,'verb_sonst'],[/Частицы|Усилители|паразиты|Союзы|Предлог|числа/i,'link'],[/Идиомы/i,'idiom']];
  function topic(t){var m=TOPIC.filter(function(x){return x[0].test(t)})[0];return m?m[1]:'komm_sonst'}
  var last='';
  window.LEB.forEach(function(sec){
    /* «Фразы», «Мини-диалог» и т.п. относятся к ситуации, названной выше */
    if(!/^(Фразы|Ловушки|Мини-диалог)$|^Ещё: /.test(sec.t))last=sec.t;
    var name=/^(Фразы|Ловушки|Мини-диалог)$/.test(sec.t)?last:sec.t,g=topic(name);
    sec.b.forEach(function(b){
    if(!b.r||!DE.test(b.head[0])||!MEAN.test(b.head[1]||''))return;
    var exCol=b.head.findIndex(function(h){return /^Пример/.test(h)});
    b.r.forEach(function(r){
      var de=clean(r[0]).replace(/ (англ\.|нем\.)$/,''),ru=clean(r[1]),k=key(de);
      if(!k||have[k]||de.length>70||!/[a-zäöü]/i.test(de)||/[а-яё✗✓]/i.test(de)||!/[а-яё]/i.test(ru))return;
      have[k]=1;
      var ex=exCol>0?clean(r[exCol]):'';
      window.DW.push({de:de,ru:ru,en:'',ex:ex||(/\s/.test(de)?de:'—'),g:g,f:''})})})});
})();
