import {activeLesson,store} from './store.js';
import {flattenQuestions,signature} from './model.js';
import {setupPage,tr,local,el,$,clear,button,loadingError} from './ui.js';
setupPage('classroom');
const root=$('#app');let lesson,items,signatureValue;
function current(){
  const raw=store.readClassroom();
  if(!raw||raw.lessonSignature!==signatureValue||!Number.isInteger(raw.index))return {index:0,revealed:false};
  return {index:Math.max(0,Math.min(items.length-1,raw.index)),revealed:raw.revealed===true};
}
function change(index,revealed){
  store.setClassroom({lessonSignature:signatureValue,index:Math.max(0,Math.min(items.length-1,index)),revealed});render();
}
function render(){
  clear(root);
  const state=current();const {station,question,stationIndex,questionIndex}=items[state.index];
  const p=el('section',{className:'projector',attrs:{'aria-live':'polite'}});
  p.append(el('div',{className:'projector-head',children:[
    el('span',{className:'pill',text:tr(`Station ${stationIndex+1} · ${questionIndex+1}/${station.questions.length}`,`محطّة ${stationIndex+1} · ${questionIndex+1}/${station.questions.length}`)}),
    el('span',{className:'muted',text:local(station.title)})
  ]}),el('h1',{className:'game-question',text:local(question.prompt)}));
  if(state.revealed)p.append(el('div',{className:'projector-reveal',children:[
    el('span',{className:'muted',text:tr('Réponse','الإجابة')}),
    el('span',{className:'projector-answer',text:question.answer,attrs:{dir:'ltr'}}),
    el('p',{text:local(question.explanation)})
  ]}));
  else p.append(el('p',{className:'muted',text:tr('Prenez un instant pour réfléchir.','خذوا لحظة للتفكير.')}));
  root.append(el('div',{className:'row spread',children:[
    el('div',{className:'page-heading',children:[el('h1',{text:tr('Projection en classe','العرض في القسم')}),el('p',{text:local(lesson.title)})]}),
    button(tr('Plein écran / quitter','ملء الشاشة / خروج'),()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});},'secondary')
  ]}),p,el('div',{className:'actions',children:[
    button(tr('Précédent','السابق'),()=>change(state.index-1,false),'secondary',{...(state.index===0?{disabled:'disabled'}:{})}),
    button(state.revealed?tr('Masquer la réponse','أخفِ الإجابة'):tr('Afficher la réponse','أظهر الإجابة'),()=>change(state.index,!state.revealed)),
    button(tr('Suivant','التالي'),()=>change(state.index+1,false),'secondary',{...(state.index===items.length-1?{disabled:'disabled'}:{})})
  ]}),el('p',{className:'muted',text:tr('Synchronisation locale uniquement : même navigateur, même origine.','المزامنة محلّية فقط: نفس المتصفّح ونفس الأصل.')}));
}
async function reload(){
 try{lesson=await activeLesson();items=flattenQuestions(lesson);signatureValue=signature(lesson);render();}catch(e){loadingError(root,e);}
}
store.subscribe(topic=>{if(topic==='published')reload();else if(topic==='classroom'&&lesson)render();});reload();
