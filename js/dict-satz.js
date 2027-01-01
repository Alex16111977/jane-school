/* подсказка к английскому примеру: только конструкции уровня B2, на которых можно споткнуться.
   Если в предложении ничего такого нет — не показываем ничего. */
(function(){
  var P='(?:\\w+ed|been|born|bought|brought|built|caught|chosen|done|drawn|driven|eaten|fallen|felt|found|forgotten|given|gone|grown|heard|held|kept|known|left|lost|made|meant|met|paid|put|read|said|seen|sold|sent|set|shown|spent|spoken|taken|taught|thought|told|understood|won|worn|written)';
  function re(s){return new RegExp(s,'i')}
  var R=[
    [re("\\b(would|could|should|might|must|may)(n't| not)? have "+P),'modal + have + 3. Form','über die Vergangenheit: Vermutung, Kritik oder „wäre möglich gewesen“'],
    [re("\\bif\\b.*\\bhad\\b.*\\bwould(n't)? have\\b|\\bwould(n't)? have\\b.*\\bif\\b.*\\bhad\\b"),'3rd Conditional','so war es nicht: if + had + 3. Form, would have + 3. Form'],
    [re("\\bif\\b(?!.*\\bhad\\b).*\\bwould\\b(?! have)"),'2nd Conditional','nur gedacht: if + Past, would + Grundform'],
    [re("\\b(have|has|had) (\\w+ )?been \\w+ing\\b"),'Perfect Continuous','dauert schon eine Weile'],
    [re("(?<!would |could |should |might |must |may )\\bhad (not |already |just |never |ever )?(?!to\\b)"+P+"\\b"),'Past Perfect','noch früher als etwas anderes in der Vergangenheit'],
    [re("\\b(is|are|was|were|being|been|be) (\\w+ly )?(?!un\\w+ed\\b|interested|tired|excited|bored|worried|married|pleased|used|supposed|born)"+P+" by\\b|\\b(has|have|had) been (?!un)"+P+"\\b|\\b(is|are|was|were) being "+P+"\\b"),'Passiv','wichtig ist, was passiert, nicht wer es tut'],
    [re("\\b(am|is|are|was|were|get|got|getting) used to (\\w+ing|it|this|that)\\b"),'be / get used to + -ing','an etwas gewöhnt sein / sich gewöhnen'],
    [re("(?<!am |is |are |was |were |get |got |being )\\bused to \\w+"),'used to + Grundform','früher regelmäßig, heute nicht mehr'],
    [re("\\bwish(es)?\\b.*\\b(had|were|was|would|could|knew)\\b"),'wish + Vergangenheitsform','Wunsch: es ist leider anders'],
    [re("^\\W*(never|rarely|seldom|hardly|no sooner|not only|only then|under no circumstances) (have|has|had|did|do|does|was|were|is|are|will|would|can|could|should)\\b"),'Inversion','nach diesem Anfang: Hilfsverb vor dem Subjekt'],
    [re("\\b(despite|in spite of)\\b"),'despite / in spite of','+ Substantiv oder -ing, kein ganzer Satz'],
    [re("\\bunless\\b"),'unless','= wenn nicht']];
  window.SATZ_HINTS=function(s){s=String(s).replace(/[’]/g,"'");return R.filter(function(r){return r[0].test(s)}).map(function(r){return [r[1],r[2]]})};
  window.SATZ_VIEW=function(s){var h=window.SATZ_HINTS(s);if(!h.length)return document.createTextNode('');
    var box=document.createElement('div');box.style.cssText='margin:.3rem 0;border-left:3px solid #86efac;padding:.1rem .6rem;text-align:left';
    h.forEach(function(x){var d=document.createElement('div');d.style.cssText='font-size:.85rem';var b=document.createElement('b');b.textContent=x[0];b.style.color='#86efac';d.appendChild(b);d.appendChild(document.createTextNode(' — '+x[1]));box.appendChild(d)});
    return box};
})();
