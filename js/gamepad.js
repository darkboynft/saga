import {input,input2} from './input.js';
import {toast} from './settings.js';
// Mandos estándar (Xbox/PlayStation/Switch): A salto, X/B/RB ataque, Y/RT habilidad, Start pausa; stick o cruceta para moverse. El 2.º mando controla al jugador 2.
const prevs=[{},{}];let pad=null;
addEventListener('gamepadconnected',e=>toast('Mando conectado: '+e.gamepad.id.slice(0,24)));addEventListener('gamepaddisconnected',()=>toast('Mando desconectado'));
export function pollPad(){const gs=navigator.getGamepads?navigator.getGamepads():[],ps=[];for(const g of gs)if(g&&g.connected)ps.push(g);pad=ps[0]||null;
  ps.slice(0,2).forEach((g,k)=>{const b=i=>g.buttons[i]&&g.buttons[i].pressed,ax=g.axes[0]||0,st={left:ax<-.4||b(14),right:ax>.4||b(15),jump:b(0)||b(12),attack:b(2)||b(1)||b(5),skill:b(3)||b(7),dodge:b(4)||b(6),pause:b(9)},pv=prevs[k],tg=k===0?input:input2;
    for(const a in st)if(st[a]!==pv[a]){pv[a]=st[a];tg.set(a,st[a]);}});}
export function rumble(ms){try{if(pad&&pad.vibrationActuator)pad.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:.7,weakMagnitude:.4});}catch(e){}}
