import {data} from './storage.js';
// Entrada unificada (teclado + táctil + mando). 'pressed' dura hasta que un paso de física lo consume. Teclas reasignables en Ajustes.
// Cooperativo: J1 = WASD/Espacio/J/K (o su mando 1) · J2 = flechas, '.' ataque, '/' habilidad (o su mando 2).
const FIXED={KeyP:'pause',Escape:'pause'},MAPK={},MAP2={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',Period:'attack',Slash:'skill',Comma:'dodge'};
export function rebuild(){for(const k in MAPK)delete MAPK[k];Object.assign(MAPK,FIXED);for(const a in data.set.keys)for(const c of data.set.keys[a])MAPK[c]=a;
  if(input.coop)for(const k of['ArrowLeft','ArrowRight','ArrowUp'])delete MAPK[k];}
const mk=()=>({down:{},pressed:{},set(a,v){if(v&&!this.down[a])this.pressed[a]=true;this.down[a]=v;},endStep(){this.pressed={};}});
export const input=Object.assign(mk(),{capture:null,coop:false}),input2=mk();
rebuild();
addEventListener('keydown',e=>{if(input.capture){e.preventDefault();const f=input.capture;input.capture=null;f(e.code);return;}
  if(input.coop&&MAP2[e.code]){e.preventDefault();input2.set(MAP2[e.code],true);return;}const a=MAPK[e.code];if(a){e.preventDefault();input.set(a,true);}});
addEventListener('keyup',e=>{if(input.coop&&MAP2[e.code])input2.set(MAP2[e.code],false);const a=MAPK[e.code];if(a)input.set(a,false);});
addEventListener('blur',()=>{input.down={};input2.down={};});
