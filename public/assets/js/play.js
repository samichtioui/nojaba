import {activeLesson,store} from './store.js';
import {flattenQuestions, freshProgress, restoreProgress, numericValue,isCorrect,score} from './model.js';
import {setupPage,tr,t,local,el,$,clear,button,alertText,loadingError} from './ui.js';
import {feedback} from './sound.js';
setupPage('play');
const root=$('#app');
let lesson,items,progress,sidebar,panel,saveNotice;
function persist(){
  const ok=store.saveProgress(progress);
  if(!ok&&saveNotice)alertText(saveNotice,tr('La progression ne peut pas être sauvegardée sur cet appareil.','لا يمكن حفظ التقدّم على هذا الجهاز.'),'warning');
}
function renderSidebar(){
  clear(sidebar);
  const title=el('h2',{text:tr('Carte du parcours','خريطة المسار')});
  const list=el('ol',{className:'side-list'});
  const current=items[progress.index]?.stationIndex;
  lesson.stations.forEach((s,i)=>{
    const done=items.filter(x=>x.stationIndex===i).every(x=>progress.results.some(r=>r.questionId===x.question.id));
    const active=!progress.finished&&i===current;
    list.append(el('li',{className:'side-item'+(active?' active':'')+(done?' done':''),attrs:active?{'aria-current':'step'}:{},
      children:[el('span',{className:'index',text:done?'✓':i+1}),el('span',{text:local(s.title)})]}));
  });
  const stats=el('p',{className:'score',text:tr(`${score(progress)} points • ${progress.results.length}/${items.length}`,`${score(progress)} نقاط • ${progress.results.length}/${items.length}`)});
  const sound=button(store.getSound()?t('soundOn'):t('soundOff'),()=>{
    const on=!store.getSound();store.setSound(on);sound.textContent=on?t('soundOn'):t('soundOff');sound.setAttribute('aria-pressed',String(on));feedback();
  },'secondary',{'aria-pressed':store.getSound()});
  const reset=button(tr('Recommencer','ابدأ من جديد'),()=>{
    if(!confirm(tr('Effacer la progression de cette partie ?','هل تريد حذف التقدّم في هذه الجولة؟')))return;
    progress=freshProgress(lesson);persist();render();
  },'ghost');
  sidebar.append(title,list,stats,sound,reset);
}
function advance(){
  if(progress.index===items.length-1)progress.finished=true;
  else{progress.index++;progress.attempts=0;progress.hintUsed=false;}
  feedback();persist();render();
  panel.focus({preventScroll:true});
}
function finishResult(correct){
  const q=items[progress.index].question;
  if(progress.results[progress.index])return;
  progress.results.push({questionId:q.id,correct,attempts:progress.attempts,hintUsed:progress.hintUsed});
  feedback(correct?'ok':'tap');persist();render();
}
function renderQuestion(){
  const {question:q,station,stationIndex,questionIndex}=items[progress.index];
  const result=progress.results[progress.index];
  const heading=el('div',{className:'row spread',children:[
    el('span',{className:'station-title',text:local(station.title)}),
    el('span',{className:'pill',text:tr(`Station ${stationIndex+1} · ${questionIndex+1}/${station.questions.length}`,`محطّة ${stationIndex+1} · ${questionIndex+1}/${station.questions.length}`)})
  ]});
  const meter=el('progress',{attrs:{max:items.length,value:progress.results.length,'aria-label':tr('Progression du parcours','تقدّم المسار')}});
  const questionText=el('h2',{className:'game-question',text:local(q.prompt),attrs:{id:'question-title'}});
  const status=el('div',{className:'notice',attrs:{role:'status','aria-live':'polite'}});status.hidden=true;
  panel.append(heading,meter,questionText);
  if(result){
    const value=el('strong',{text:q.answer,attrs:{dir:'ltr'}});
    const resultLine=el('div',{className:'notice '+(result.correct?'success':'info'),children:[
      el('div',{text:result.correct?tr('✓ Bravo, bonne réponse !','✓ أحسنت، إجابة صحيحة!'):tr('Correction','التصحيح')}),
      el('div',{children:[el('span',{text:tr('Réponse : ','الإجابة: ')}),value]}),
      el('p',{text:local(q.explanation)})
    ]});
    panel.append(resultLine,el('div',{className:'actions',children:[button(progress.index===items.length-1?tr('Voir mon bilan','شاهد نتيجتك'):t('next'),advance)]}));
    return;
  }
  const input=el('input',{attrs:{id:'answer',inputmode:'decimal',autocomplete:'off',placeholder:tr('Ex. 12,5','مثال: ١٢٫٥'),'aria-describedby':'answer-help',required:'required',maxlength:'60'}});
  const submit=el('button',{className:'btn primary',text:tr('Vérifier','تحقّق'),attrs:{type:'submit'}});
  const form=el('form',{className:'answer-form',attrs:{novalidate:'novalidate'},children:[
    el('label',{text:tr('Ta réponse','إجابتك'),attrs:{for:'answer'}}),
    el('div',{className:'answer-row',children:[input,submit]}),
    el('p',{className:'muted',text:tr('Utilise un nombre décimal, avec un point ou une virgule.','استعمل عدداً عشرياً، بالنقطة أو الفاصلة.'),attrs:{id:'answer-help'}})
  ]});
  const hint=el('div',{className:'notice',text:local(q.hint),attrs:{role:'status'}});hint.hidden=!progress.hintUsed||!local(q.hint);
  const reveal=button(tr('Voir la correction','شاهد التصحيح'),()=>finishResult(false),'secondary');reveal.hidden=progress.attempts<2;
  const hintBtn=button(tr('Un indice','تلميح'),()=>{progress.hintUsed=true;hint.hidden=false;persist();hintBtn.disabled=true;feedback();},'ghost');hintBtn.disabled=progress.hintUsed||!local(q.hint);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(numericValue(input.value)===null){alertText(status,tr('Écris un nombre valide.','اكتب عدداً صحيح الصيغة.'),'warning');input.focus();return;}
    progress.attempts++;
    if(isCorrect(input.value,q.answer)){finishResult(true);return;}
    feedback('error');persist();alertText(status,tr('Pas encore ! Réfléchis et essaie à nouveau.','ليس بعد! فكّر وحاول مرة أخرى.'),'warning');
    if(progress.attempts>=2)reveal.hidden=false;input.select();
  });
  panel.append(form,el('div',{className:'actions',children:[hintBtn,reveal]}),hint,status);
}
function renderSummary(){
  const correct=progress.results.filter(r=>r.correct).length;
  const stats=[[score(progress),tr('Points','نقاط')],[`${correct}/${items.length}`,tr('Bonnes réponses','إجابات صحيحة')],[Math.round(correct/items.length*100)+' %',tr('Réussite','نجاح')]];
  panel.append(el('div',{className:'eyebrow',text:tr('Parcours terminé','اكتمل المسار')}),
    el('h2',{className:'game-question',text:tr('Ton atlas est complet !','اكتمل أطلسك!')}),
    el('div',{className:'result-grid',children:stats.map(([value,label])=>el('div',{className:'result-stat',children:[el('strong',{text:value}),el('span',{text:label})]}))}));
  const missed=progress.results.filter(r=>!r.correct);
  if(missed.length){
    const list=el('ul',{className:'review-list'});
    for(const result of missed){const q=items.find(i=>i.question.id===result.questionId).question;list.append(el('li',{children:[el('strong',{text:local(q.prompt)}),el('p',{text:local(q.explanation)})]}));}
    panel.append(el('h3',{text:tr('À revoir ensemble','لنراجع معاً')}),list);
  }else panel.append(el('p',{text:tr('Excellent ! Tu as validé tous les défis.','ممتاز! أنهيت كل التحدّيات بنجاح.')}));
  panel.append(el('div',{className:'actions',children:[button(tr('Nouvelle partie','جولة جديدة'),()=>{progress=freshProgress(lesson);persist();render();}),el('a',{className:'btn secondary',text:t('home'),attrs:{href:'index.html'}})]}));
}
function render(){clear(panel);renderSidebar();if(progress.finished)renderSummary();else renderQuestion();}
async function init(){
  try{
    lesson=await activeLesson();items=flattenQuestions(lesson);progress=restoreProgress(store.loadProgress(),lesson);clear(root);
    root.append(el('div',{className:'page-heading',children:[el('h1',{text:tr('À toi de jouer','حان وقت اللعب')}),el('p',{text:local(lesson.title)})]}));
    const layout=el('div',{className:'play-layout'});
    sidebar=el('aside',{className:'card sidebar',attrs:{'aria-label':tr('Parcours','المسار')}});
    panel=el('section',{className:'card game-panel',attrs:{tabindex:'-1','aria-label':tr('Exercice','تمرين')}});
    saveNotice=el('div',{className:'notice'});saveNotice.hidden=true;
    layout.append(sidebar,panel);root.append(layout,saveNotice);render();
  }catch(error){loadingError(root,error);}
}
init();
