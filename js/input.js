import {data} from './storage.js';
// Entrada unificada (teclado + táctil + mando). 'pressed' dura hasta que un paso de física lo consume. Teclas reasignables en Ajustes.
const FIXED={KeyP:'pause',Escape:'pause'},MAPK={};
export function rebuild(){for(const k in MAPK)delete MAPK[k];Object.assign(MAPK,FIXED);for(const a in data.set.keys)for(const c of data.set.keys[a])MAPK[c]=a;}
rebuild();
export const input={down:{},pressed:{},capture:null,
  set(a,v){if(v&&!this.down[a])this.pressed[a]=true;this.down[a]=v;},
  endStep(){this.pressed={};}};
addEventListener('keydown',e=>{if(input.capture){e.preventDefault();const f=input.capture;input.capture=null;f(e.code);return;}const a=MAPK[e.code];if(a){e.preventDefault();input.set(a,true);}});
addEventListener('keyup',e=>{const a=MAPK[e.code];if(a)input.set(a,false);});
addEventListener('blur',()=>{input.down={};});
