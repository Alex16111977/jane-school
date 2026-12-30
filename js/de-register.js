/* Стиль слова: разговорное, книжное или грубое. Без пометки — обычное, подходит везде. */
(function(){
  var R=window.REG={};
  function mark(label,list){list.split(' ').forEach(function(x){R[x.replace(/_/g,' ')]=label})}
  mark('разг.','latschen abhauen plumpsen hinkriegen kurbeln zumachen aufmachen quatschen quasseln tratschen lästern meckern zanken nörgeln schwindeln checken schnallen pauken büffeln schwärmen heulen glotzen gucken pennen dösen futtern chillen platt jobben ackern schuften trödeln loslegen shoppen anbaggern Clique Kumpel doof super geil krass spitze klasse mies blöd ätzend mega voll total flink rasch Kohle Knete');
  mark('книжн.','schreiten erwidern erläutern rühmen preisen tadeln verabscheuen verachten erschaffen beistehen gedenken besänftigen einbüßen verbergen verheimlichen überreichen erscheinen heimkehren lauschen erblicken Verehrer hochmütig gütig mühsam');
  mark('груб.','verarschen fressen saufen scheiße');
  /* пометка пишется рядом с уровнем у карточки */
  var L=window.Level;if(!L)return;
  window.Level=function(o){var lv=L(o),badge=lv.badge;
    lv.badge=function(k){var h=String(k).split(',')[0].replace(/^sich /,''),r=R[h];
      return badge(k)+(r?' <span style="font-size:.7rem;border:1px solid '+(r==='груб.'?'#f87171':r==='разг.'?'#fcd34d':'#a5b4fc')+';border-radius:6px;padding:0 .3rem;opacity:.85">'+r+'</span>':'')};
    return lv};
})();
