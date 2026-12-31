import {activeLesson} from './store.js';
import {setupPage,tr,local,el,$,clear,loadingError} from './ui.js';
setupPage('home');
const root=$('#app');
const link=(text,href,kind='primary')=>el('a',{text,className:'btn '+kind,attrs:{href}});
async function init(){
  try{
    const lesson=await activeLesson();clear(root);
    const total=lesson.stations.reduce((sum,s)=>sum+s.questions.length,0);
    const hero=el('section',{className:'hero'});
    const copy=el('div',{className:'hero-copy',children:[
      el('div',{className:'eyebrow',text:tr('Entraînement interactif • Calcul mental','تدريب تفاعلي • حساب ذهني')}),
      el('h1',{text:local(lesson.title)}),
      el('p',{text:local(lesson.description)}),
      el('div',{className:'actions',children:[link(tr('Commencer à explorer','ابدأ الاستكشاف'),'play.html'),link(tr('Préparer une leçon','حضّر درساً'),'teacher.html','secondary')]}),
      el('p',{className:'muted',text:tr(`${lesson.stations.length} stations • ${total} défis • À ton rythme`,`${lesson.stations.length} محطّات • ${total} تحدّياً • حسب نسقك`)})
    ]});
    const atlas=el('div',{className:'atlas-panel',attrs:{'aria-hidden':'true'}});
    atlas.append(el('div',{className:'atlas-top',children:[el('span',{text:'MATH ATLAS'}),el('span',{text:'✦  ∙  ✧'})]}));
    const orbit=el('div',{className:'orbit'});
    for(const cls of ['ring','ring r2','ring r3','axis','axis a2'])orbit.append(el('div',{className:cls}));
    orbit.append(el('div',{className:'core',children:[el('span',{text:'×10'}),el('small',{text:'• • •'})]}));
    for(const [cls,txt] of [['s1','0,1'],['s2','÷'],['s3','100'],['s4','+']])orbit.append(el('span',{className:'satellite '+cls,text:txt}));
    atlas.append(orbit,el('div',{className:'atlas-bottom',children:[
      el('div',{children:[el('strong',{text:tr('Atlas des décimales','أطلس الأعداد العشرية')}),el('small',{text:tr('Des repères pour mieux calculer','معالم لحساب أفضل')})]}),
      el('span',{className:'pill',text:tr('Prêt à explorer','جاهز للاستكشاف')})
    ]}));
    hero.append(copy,atlas);root.append(hero);
    const stations=el('section',{className:'section',children:[el('div',{className:'section-head',children:[el('h2',{text:tr('Ton parcours','مسارك التعليمي')}),el('span',{className:'muted',text:tr('Un défi à la fois','تحدٍّ واحد في كل مرة')})]})]});
    const grid=el('div',{className:'station-grid'});
    lesson.stations.forEach((s,i)=>grid.append(el('article',{className:'station-card',children:[
      el('span',{className:'station-no',text:String(i+1).padStart(2,'0')}),
      el('h3',{text:local(s.title)}),el('p',{text:local(s.description)}),
      el('span',{className:'count',text:tr(`${s.questions.length} défis`,`${s.questions.length} تحدّيات`)})
    ]})));
    stations.append(grid);root.append(stations);
    const tools=el('section',{className:'section',children:[el('h2',{text:tr('Pour la classe','للقسم')})]});
    const toolGrid=el('div',{className:'home-tools'});
    toolGrid.append(...[
      [tr('Espace enseignant','فضاء المعلّم'),tr('Crée tes propres exercices, importe et exporte des leçons.','أنشئ تمارينك واستورد الدروس وصدّرها.'),'teacher.html'],
      [tr('Projection en classe','العرض في القسم'),tr('Affiche une question à la fois sur un écran avec les corrections à la demande.','اعرض سؤالاً واحداً على الشاشة مع التصحيح عند الطلب.'),'classroom.html']
    ].map(([title,desc,href])=>el('article',{className:'card tool-card',children:[el('h3',{text:title}),el('p',{text:desc}),link(tr('Ouvrir','افتح'),href,'secondary')]})));
    tools.append(toolGrid);root.append(tools);
  }catch(error){loadingError(root,error);}
}
init();
