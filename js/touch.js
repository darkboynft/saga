import {input} from './input.js';
// Controles táctiles: joystick flotante + botones con multitouch real (pointer events por id).
export const touchCfg={haptic:true};
export function initTouch(){
  if(!('ontouchstart' in window||navigator.maxTouchPoints>0))return;
  document.body.classList.add('touch');
  const zone=document.getElementById('joy'),base=document.getElementById('joyBase'),knob=document.getElementById('joyKnob');
  const R=55;let id=null,ox=0,oy=0;
  const reset=()=>{id=null;base.classList.remove('on');input.set('left',false);input.set('right',false);};
  zone.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;zone.setPointerCapture(id);ox=e.clientX;oy=e.clientY;
    base.style.left=ox+'px';base.style.top=oy+'px';knob.style.transform='';base.classList.add('on');});
  zone.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;
    let dx=e.clientX-ox,dy=e.clientY-oy;const d=Math.hypot(dx,dy)||1;if(d>R){dx*=R/d;dy*=R/d;}
    knob.style.transform=`translate(${dx}px,${dy}px)`;input.set('left',dx<-R*.3);input.set('right',dx>R*.3);});
  ['pointerup','pointercancel'].forEach(t=>zone.addEventListener(t,e=>{if(e.pointerId===id)reset();}));
  document.querySelectorAll('[data-act]').forEach(b=>{
    const a=b.dataset.act;
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');input.set(a,true);
      if(touchCfg.haptic&&navigator.vibrate)navigator.vibrate(8);});
    ['pointerup','pointercancel'].forEach(t=>b.addEventListener(t,()=>{b.classList.remove('on');input.set(a,false);}));
  });
}
export function setLefty(v){document.body.classList.toggle('lefty',v);}
