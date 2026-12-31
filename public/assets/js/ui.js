import {store} from './store.js';
export const lang=store.getLanguage();
const L={
 fr:{home:'Accueil',play:'Jouer',teacher:'Enseignant',classroom:'Projection',language:'العربية',sound:'Son',soundOn:'Son activé',soundOff:'Son désactivé',brand:'Math Atlas',subtitle:'Explorer les nombres',error:'Une erreur est survenue.',loading:'Chargement…',save:'Enregistrer',next:'Continuer',back:'Retour',close:'Fermer',yes:'Oui',no:'Non',cancel:'Annuler',retry:'Réessayer'},
 ar:{home:'الرئيسية',play:'العب',teacher:'المعلّم',classroom:'العرض',language:'Français',sound:'الصوت',soundOn:'الصوت مفعّل',soundOff:'الصوت متوقّف',brand:'أطلس الحساب',subtitle:'استكشف الأعداد',error:'حدث خطأ.',loading:'جارٍ التحميل…',save:'حفظ',next:'متابعة',back:'رجوع',close:'إغلاق',yes:'نعم',no:'لا',cancel:'إلغاء',retry:'حاول من جديد'}
};
export const tr=(fr,ar)=>lang==='ar'?ar:fr;
export const t=key=>L[lang][key]||key;
export const local=value=>value?.[lang]||'';
export const $=(selector,root=document)=>root.querySelector(selector);
export const el=(tag,options={})=>{
  const node=document.createElement(tag);
  if(options.className)node.className=options.className;
  if(options.text!==undefined)node.textContent=String(options.text);
  for(const [k,v] of Object.entries(options.attrs||{}))node.setAttribute(k,String(v));
  for(const child of options.children||[])if(child)node.append(child);
  return node;
};
export function button(text,handler,kind='primary',attrs={}){
  const node=el('button',{className:'btn '+kind,text,attrs:{type:'button',...attrs}});
  node.addEventListener('click',handler);return node;
}
export function alertText(node,message,variant='info'){node.className='notice '+variant;node.textContent=message;node.hidden=false;}
export function clear(node){node.replaceChildren();}
export function setupPage(current){
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  const skip=$('.skip');if(skip)skip.textContent=tr('Aller au contenu','انتقل إلى المحتوى');
  document.title=`${t(current)} · ${t('brand')}`;
  const header=$('#header'); if(!header)return;
  header.className='header shell';
  const brand=el('a',{className:'brand',attrs:{href:'index.html'},children:[
    el('span',{className:'brand-mark',text:'∴',attrs:{'aria-hidden':'true'}}),
    el('span',{children:[el('strong',{text:t('brand')}),el('small',{text:t('subtitle')})]})
  ]});
  const nav=el('nav',{className:'nav',attrs:{'aria-label':tr('Navigation principale','القائمة الرئيسية')}});
  for(const [key,href] of [['home','index.html'],['play','play.html'],['teacher','teacher.html'],['classroom','classroom.html']]){
    const a=el('a',{text:t(key),attrs:{href,...(key===current?{'aria-current':'page'}:{})}});nav.append(a);
  }
  const langBtn=button(t('language'),()=>{store.setLanguage(lang==='fr'?'ar':'fr');location.reload();},'ghost',{lang:lang==='fr'?'ar':'fr','aria-label':tr('Changer la langue en arabe','تغيير اللغة إلى الفرنسية')});
  header.replaceChildren(brand,nav,langBtn);
  const footer=$('#footer');if(footer){footer.className='footer shell'; footer.textContent=tr('Math Atlas • Expérience éducative indépendante','أطلس الحساب • تجربة تعليمية مستقلّة');}
}
export function loadingError(root,error){
  clear(root);root.append(el('div',{className:'notice error',text:`${t('error')} ${error.message}`}));
}
