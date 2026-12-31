/** Optional, original non-musical interface feedback. No external audio. */
import {store} from './store.js';
let context;
export function feedback(kind='tap') {
  if(!store.getSound()) return;
  try {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    context ||= new Audio();
    if(context.state==='suspended') context.resume().catch(()=>{});
    const tone=context.createOscillator(), gain=context.createGain();
    tone.type='sine'; tone.frequency.value=kind==='ok'?660:kind==='error'?185:400;
    const now=context.currentTime;
    gain.gain.setValueAtTime(0.0001,now);
    gain.gain.exponentialRampToValueAtTime(0.025,now+0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001,now+0.12);
    tone.connect(gain); gain.connect(context.destination);
    tone.start(now); tone.stop(now+0.13);
  } catch {}
}
