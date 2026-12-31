import {validateLesson, signature} from './model.js';
const PREFIX = 'math-atlas.1.';
const EVENT = 'math-atlas-sync-v1';
let channel;
try { if (typeof BroadcastChannel !== 'undefined') channel = new BroadcastChannel(EVENT); } catch {}
const listeners = new Set();

function read(key) {
  try { const raw=localStorage.getItem(PREFIX+key); return raw===null?null:JSON.parse(raw); } catch { return null; }
}
function write(key,value) {
  try { localStorage.setItem(PREFIX+key,JSON.stringify(value)); return true; } catch { return false; }
}
function notify(topic) { for(const fn of listeners) fn(topic); }
function emit(topic) {
  try { channel?.postMessage({topic}); } catch {}
  notify(topic);
}
if(typeof window!=='undefined') {
  window.addEventListener('storage',e=>{ if(e.key?.startsWith(PREFIX)) notify(e.key.slice(PREFIX.length)); });
  channel?.addEventListener('message',e=>{ if(typeof e.data?.topic==='string') notify(e.data.topic); });
}

export const store = {
  read, write,
  subscribe(fn){ listeners.add(fn); return ()=>listeners.delete(fn); },
  setLanguage(lang){ return write('language',lang==='ar'?'ar':'fr'); },
  getLanguage(){ return read('language')==='ar'?'ar':'fr'; },
  getSound(){ return read('sound')===true; },
  setSound(on){ return write('sound',!!on); },
  getDraft(){ const value=read('draft'); return value; },
  saveDraft(value){ return write('draft',value); },
  getPublished(){ try { return validateLesson(read('published')); } catch { return null; } },
  publish(lesson){
    const checked=validateLesson(lesson); const ok=write('published',checked);
    if(ok){ write('classroom',{lessonSignature:signature(checked),index:0,revealed:false}); emit('published'); emit('classroom'); }
    return ok;
  },
  clearPublished(){ try { localStorage.removeItem(PREFIX+'published'); emit('published'); return true; } catch {return false;} },
  loadProgress(){return read('progress');},
  saveProgress(value){return write('progress',value);},
  readClassroom(){return read('classroom');},
  setClassroom(value){const ok=write('classroom',value);if(ok)emit('classroom');return ok;},
};
let defaultPromise;
export function defaultLesson(){
  if(!defaultPromise) defaultPromise=fetch(new URL('../data/lesson.json',import.meta.url),{cache:'no-cache'}).then(response=>{
    if(!response.ok)throw new Error('Le fichier de leçon ne peut pas être chargé.'); return response.json();
  }).then(validateLesson);
  return defaultPromise.then(value=>structuredClone(value));
}
export async function activeLesson(){
  return store.getPublished() || await defaultLesson();
}
