import {input} from './input.js';
import {toast} from './settings.js';
// Mandos estándar (Xbox/PlayStation/Switch): A salto, X/B/RB ataque, Y/RT habilidad, Start pausa; stick o cruceta para moverse.
const prev={};let pad=null;
addEventListener('gamepadconnected',e=>toast('Mando conectado: '+e.gamepad.id.slice(0,24)));addEventListener('gamepaddisconnected',()=>toast('Mando desconectado'));
export function pollPad(){const gs=navigator.getGamepads?navigator.getGamepads():[];pad=null;for(const g of gs)if(g&&g.connected){pad=g;break;}if(!pad)return;
  const b=i=>pad.buttons[i]&&pad.buttons[i].pressed,ax=pad.axes[0]||0;
  const st={left:ax<-.4||b(14),right:ax>.4||b(15),jump:b(0)||b(12),attack:b(2)||b(1)||b(5),skill:b(3)||b(7),pause:b(9)};
  for(const a in st)if(st[a]!==prev[a]){prev[a]=st[a];input.set(a,st[a]);}}
export function rumble(ms){try{if(pad&&pad.vibrationActuator)pad.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:.7,weakMagnitude:.4});}catch(e){}}
