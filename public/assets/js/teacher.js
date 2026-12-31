import {defaultLesson,activeLesson,store} from './store.js';
import {validateLesson,flattenQuestions,signature,uid,MAX_STATIONS,MAX_QUESTIONS} from './model.js';
import {setupPage,tr,local,el,$,clear,button,alertText,loadingError} from './ui.js';
setupPage('teacher');
const root=$('#app');
let draft,published,editor,notice,status,control,selection=0;
function saveDraft(){
  const ok=store.saveDraft(draft);
  status.textContent=ok?tr('Brouillon enregistré sur cet appareil','تم حفظ المسودّة على هذا الجهاز'):tr('Sauvegarde locale indisponible','الحفظ المحلّي غير متاح');
}
function field(label,value,onChange,options={}){
  const input=el(options.multiline?'textarea':'input',{attrs:{...(options.multiline?{rows:2}:{}),...(options.lang?{lang:options.lang,dir:options.lang==='ar'?'rtl':'ltr'}:{}),maxlength:options.maxlength||1000}});
  input.value=value??'';
  input.addEventListener('input',()=>{onChange(input.value);saveDraft();});
  return el('label',{className:'field',children:[el('span',{text:label}),input]});
}
function pair(label,target,prop,multiline=false){
  return el('div',{className:'form-grid',children:[
    field(label+' (FR)',target[prop].fr,v=>target[prop].fr=v,{lang:'fr',multiline}),
    field(label+' (AR)',target[prop].ar,v=>target[prop].ar=v,{lang:'ar',multiline})
  ]});
}
function structuralChange(){saveDraft();renderEditor();}
function createQuestion(){
  return {id:uid('question'),prompt:{fr:'Nouvelle question',ar:'سؤال جديد'},answer:'0',hint:{fr:'',ar:''},explanation:{fr:'',ar:''}};
}
function createStation(){
  return {id:uid('station'),title:{fr:'Nouvelle station',ar:'محطّة جديدة'},description:{fr:'',ar:''},questions:[createQuestion()]};
}
function questionEditor(station,q,i){
  return el('div',{className:'question-editor',children:[
    el('div',{className:'row spread',children:[
      el('h3',{text:tr(`Question ${i+1}`,`سؤال ${i+1}`)}),
      button(tr('Supprimer','حذف'),()=>{if(station.questions.length<=1)return;station.questions.splice(i,1);structuralChange();},'danger small',{...(station.questions.length<=1?{disabled:'disabled'}:{})})
    ]}),
    pair(tr('Énoncé','السؤال'),q,'prompt',true),
    field(tr('Réponse numérique','الإجابة العددية'),q.answer,v=>q.answer=v,{maxlength:80}),
    pair(tr('Indice','تلميح'),q,'hint',true),
    pair(tr('Explication','التفسير'),q,'explanation',true)
  ]});
}
function renderEditor(){
  clear(editor);
  editor.append(el('section',{className:'card editor-section',children:[
    el('h2',{text:tr('Informations de la leçon','معلومات الدرس')}),
    pair(tr('Titre','العنوان'),draft,'title'),
    pair(tr('Description','الوصف'),draft,'description',true)
  ]}));
  const stationWrap=el('section',{className:'card editor-section',children:[el('div',{className:'row spread',children:[
    el('h2',{text:tr('Stations et exercices','المحطّات والتمارين')}),
    button(tr('Ajouter une station','أضف محطّة'),()=>{if(draft.stations.length<MAX_STATIONS){draft.stations.push(createStation());structuralChange();}},'secondary',{...(draft.stations.length>=MAX_STATIONS?{disabled:'disabled'}:{})})
  ]})]});
  draft.stations.forEach((station,i)=>{
    const wrap=el('div',{className:'editor-station',children:[
      el('div',{className:'row spread',children:[
        el('h3',{text:tr(`Station ${i+1}`,`محطّة ${i+1}`)}),
        el('div',{className:'actions',children:[
          button('↑',()=>{if(i>0){[draft.stations[i-1],draft.stations[i]]=[draft.stations[i],draft.stations[i-1]];structuralChange();}},'secondary small',{'aria-label':tr('Déplacer vers le haut','انقل للأعلى'),...(i===0?{disabled:'disabled'}:{})}),
          button('↓',()=>{if(i<draft.stations.length-1){[draft.stations[i+1],draft.stations[i]]=[draft.stations[i],draft.stations[i+1]];structuralChange();}},'secondary small',{'aria-label':tr('Déplacer vers le bas','انقل للأسفل'),...(i===draft.stations.length-1?{disabled:'disabled'}:{})}),
          button(tr('Supprimer','حذف'),()=>{if(draft.stations.length>1&&confirm(tr('Supprimer cette station du brouillon ?','هل تريد حذف هذه المحطّة من المسودّة؟'))){draft.stations.splice(i,1);structuralChange();}},'danger small',{...(draft.stations.length<=1?{disabled:'disabled'}:{})})
        ]})
      ]}),
      pair(tr('Nom','اسم المحطّة'),station,'title'),
      pair(tr('Description','الوصف'),station,'description',true)
    ]});
    station.questions.forEach((q,j)=>wrap.append(questionEditor(station,q,j)));
    wrap.append(button(tr('Ajouter une question','أضف سؤالاً'),()=>{if(station.questions.length<MAX_QUESTIONS){station.questions.push(createQuestion());structuralChange();}},'secondary',{...(station.questions.length>=MAX_QUESTIONS?{disabled:'disabled'}:{})}));
    stationWrap.append(wrap);
  });
  editor.append(stationWrap);
}
function download(lesson){
  const data=new Blob([JSON.stringify(lesson,null,2)+'\n'],{type:'application/json'});
  const url=URL.createObjectURL(data);const a=el('a',{attrs:{href:url,download:'lesson.json'}});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportLesson(){
  try{const valid=validateLesson(draft);download(valid);alertText(notice,tr('Leçon exportée. Pour la publier sur le Web, remplace assets/data/lesson.json puis redéploie.','تم تصدير الدرس. لنشره على الويب استبدل ملف الدرس وأعد النشر.'),'success');}
  catch(e){alertText(notice,e.message,'error');}
}
function publish(){
  try{
    published=validateLesson(draft);
    if(!store.publish(published))throw new Error(tr('Le stockage local est indisponible.','التخزين المحلّي غير متاح.'));
    selection=0;saveDraft();renderControls();alertText(notice,tr('Leçon publiée sur ce navigateur. Les nouvelles parties et la projection utilisent cette version.','تم نشر الدرس في هذا المتصفّح. ستستعمله الجولات الجديدة والعرض.'),'success');
  }catch(e){alertText(notice,e.message,'error');}
}
function setClassroom(index,revealed){
  const items=flattenQuestions(published);
  selection=Math.max(0,Math.min(index,items.length-1));
  if(!store.setClassroom({lessonSignature:signature(published),index:selection,revealed}))alertText(notice,tr('Impossible de synchroniser la projection.','تعذّرت مزامنة العرض.'),'error');
  renderControls();
}
function renderControls(){
  clear(control);
  const items=flattenQuestions(published);const current=store.readClassroom();
  if(current?.lessonSignature===signature(published)&&Number.isInteger(current.index))selection=Math.max(0,Math.min(items.length-1,current.index));
  const select=el('select',{attrs:{'aria-label':tr('Question à projeter','السؤال المعروض')}});
  items.forEach((item,i)=>select.append(el('option',{text:`${i+1}. ${local(item.question.prompt)}`,attrs:{value:i}})));select.value=String(selection);
  select.addEventListener('change',()=>setClassroom(Number(select.value),false));
  const revealed=current?.lessonSignature===signature(published)&&current.index===selection&&current.revealed===true;
  control.append(el('h2',{text:tr('Pilotage de la projection','التحكّم في العرض')}),
    el('p',{className:'muted',text:tr('Ouvre la projection dans un deuxième onglet du même navigateur.','افتح العرض في نافذة ثانية من المتصفّح نفسه.')}),
    el('a',{className:'btn secondary',text:tr('Ouvrir l’écran de projection ↗','افتح شاشة العرض ↗'),attrs:{href:'classroom.html',target:'_blank',rel:'noopener'}}),
    select,
    el('div',{className:'actions',children:[
      button(tr('Précédent','السابق'),()=>setClassroom(selection-1,false),'secondary',{...(selection===0?{disabled:'disabled'}:{})}),
      button(tr('Suivant','التالي'),()=>setClassroom(selection+1,false),'secondary',{...(selection===items.length-1?{disabled:'disabled'}:{})})
    ]}),
    button(revealed?tr('Masquer la réponse','أخفِ الإجابة'):tr('Afficher la réponse','أظهر الإجابة'),()=>setClassroom(selection,!revealed),'primary')
  );
}
async function importFile(file){
  if(!file)return;
  if(file.size>2_000_000){alertText(notice,tr('Le fichier est trop volumineux (2 Mo max).','الملف كبير جداً.'),'error');return;}
  try{
    const candidate=validateLesson(JSON.parse(await file.text()));
    draft=candidate;saveDraft();renderEditor();alertText(notice,tr('Leçon importée comme brouillon. Publie-la pour l’activer.','استُورد الدرس كمسودّة. انشره لتفعيله.'),'success');
  }catch(e){alertText(notice,tr('Import refusé : ','فشل الاستيراد: ')+e.message,'error');}
}
async function revertPublished(){
  if(!confirm(tr('Réactiver la leçon fournie sur cet appareil ? Le brouillon sera conservé.','هل تريد إعادة تفعيل الدرس المرفق على هذا الجهاز؟ ستبقى المسودّة.')))return;
  try {
    if(!store.clearPublished())throw new Error(tr('Le stockage local est indisponible.','التخزين المحلّي غير متاح.'));
    published=await defaultLesson();selection=0;
    store.setClassroom({lessonSignature:signature(published),index:0,revealed:false});
    renderControls();alertText(notice,tr('La leçon fournie est active. Le brouillon est conservé.','تم تفعيل الدرس المرفق مع الاحتفاظ بالمسودّة.'),'success');
  }catch(e){alertText(notice,e.message,'error');}
}
async function resetDraft(){
  if(!confirm(tr('Remplacer le brouillon par la leçon fournie ?','استبدال المسودّة بالدرس الأصلي؟')))return;
  draft=await defaultLesson();structuralChange();alertText(notice,tr('Brouillon réinitialisé. La leçon publiée reste inchangée.','تمت إعادة المسودّة. الدرس المنشور لم يتغيّر.'));
}
async function init(){
  try{
    published=await activeLesson();const saved=store.getDraft();
    // A partially edited but structurally intact draft may contain temporarily empty text.
    const plausible=saved?.schemaVersion===1&&Array.isArray(saved.stations)&&saved.stations.length>0&&saved.stations.every(s=>s.title&&s.description&&Array.isArray(s.questions)&&s.questions.length&&s.questions.every(q=>q.prompt&&q.hint&&q.explanation))&&saved.title&&saved.description;
    draft=structuredClone(plausible?saved:published);clear(root);
    root.append(el('div',{className:'page-heading',children:[el('h1',{text:tr('Atelier enseignant','ورشة المعلّم')}),el('p',{text:tr('Compose un parcours bilingue, puis publie-le sur cet appareil.','أنشئ مساراً ثنائي اللغة ثم انشره على هذا الجهاز.')})]}));
    const layout=el('div',{className:'editor-layout'});editor=el('div',{className:'stack'});
    const side=el('aside',{className:'stack side'});
    notice=el('div',{className:'notice',attrs:{role:'status','aria-live':'polite'}});notice.hidden=true;
    status=el('p',{className:'editor-status',attrs:{role:'status'},text:tr('Modifications enregistrées localement.','تُحفظ التعديلات محلّياً.')});
    const file=el('input',{attrs:{type:'file',accept:'.json,application/json'}});
    file.addEventListener('change',()=>{importFile(file.files?.[0]);file.value='';});
    side.append(el('section',{className:'card stack',children:[
      el('h2',{text:tr('Publication','النشر')}),status,
      button(tr('Publier sur cet appareil','انشر على هذا الجهاز'),publish),
      button(tr('Exporter le fichier JSON','صدّر ملف JSON'),exportLesson,'secondary'),
      el('label',{className:'file-label',children:[el('span',{text:tr('Importer une leçon JSON','استورد درس JSON')}),file]}),
      button(tr('Réinitialiser le brouillon','أعد المسودّة'),resetDraft,'ghost'),
      button(tr('Réactiver la leçon fournie','أعد تفعيل الدرس المرفق'),revertPublished,'ghost'),
      notice
    ]}));
    control=el('section',{className:'card stack'});side.append(control);
    layout.append(editor,side);root.append(layout);renderEditor();renderControls();
    store.subscribe(topic=>{if(topic==='classroom')renderControls();});
  }catch(e){loadingError(root,e);}
}
init();
