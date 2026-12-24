import {data,save,resetData} from './storage.js';
import {audio} from './audio.js';
import {fx} from './particles.js';
import {input,rebuild} from './input.js';
import {touchCfg,setLefty} from './touch.js';
import {tr,trDom} from './i18n.js';
import {CHARS} from './characters.js';
export const hooks={lang:()=>{}};
const QUAL=[1,.6,.3],ACT=[['left','Izquierda'],['right','Derecha'],['jump','Saltar'],['attack','Atacar'],['skill','Habilidad'],['dodge','Esquiva']];
export const ACH=[['first_kill','Primera sangre'],['coins50','Tesoro de dragón'],['boss','Cazajefes'],['boss_nohit','Intocable'],['nofall','Sin tropiezos'],['end','Salvador de los Reinos'],['combo5','Imparable']];
// Aplica los ajustes guardados: volúmenes, calidad de partículas, tamaño/opacidad táctil, zurdo, contraste.
export function applySettings(){const s=data.set;audio.vol('music',s.music);audio.vol('sfx',s.sfx);audio.vol('amb',s.amb);fx.scale=QUAL[s.quality]*(s.motion?.4:1);
  const r=document.documentElement.style;r.setProperty('--btn',s.tsize+'px');r.setProperty('--op',s.topa);document.body.classList.toggle('contrast',s.contrast);touchCfg.haptic=s.haptic;setLefty(s.lefty);}
export function toast(t){const e=document.getElementById('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),2600);}
export function unlock(id){if(data.ach[id])return;data.ach[id]=1;save();toast('★ '+tr('Logro')+': '+tr(ACH.find(a=>a[0]===id)[1]));audio.sfx('win');}
export function openSettings(done){const e=document.getElementById('set'),s=data.set;e.hidden=false;
  const rg=(k,a,b,st)=>`<input type="range" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${s[k]}">`,ck=(k,l)=>`<label><input type="checkbox" data-c="${k}" ${s[k]?'checked':''}> ${l}</label>`;
  e.innerHTML=`<h1>Ajustes</h1><div id="sg"><b>Música</b><span>${rg('music',0,1,.05)}<button class="bt" data-t="music">Probar</button></span>
<b>Efectos</b><span>${rg('sfx',0,1,.05)}<button class="bt" data-t="sfx">Probar</button></span><b>Ambiente</b><span>${rg('amb',0,1,.05)}<button class="bt" data-t="amb">Probar</button></span>
<b>Calidad</b><span>${['Alta','Media','Baja'].map((n,i)=>`<button class="bt${s.quality===i?' on':''}" data-q="${i}">${n}</button>`).join('')}</span>
<b>Táctil</b><span>Tamaño ${rg('tsize',56,110,2)} Opacidad ${rg('topa',.2,1,.05)}</span>
<b>Opciones</b><span>${ck('lefty','Modo zurdo')} ${ck('haptic','Vibración')} ${ck('motion','Reducir movimiento')} ${ck('contrast','Alto contraste')} ${ck('fps','Mostrar FPS')} ${ck('cb','Modo daltónico')}</span>
<b>Teclas</b><span>${ACT.map(a=>`<button class="bt" data-a="${a[0]}">${tr(a[1])}: ${s.keys[a[0]][0].replace('Key','').replace('Arrow','')}</button>`).join('')}</span>
<b>Idioma</b><span>${['es','en'].map(l=>`<button class="bt${s.lang===l?' on':''}" data-l="${l}">${l==='es'?'Español':'English'}</button>`).join('')}</span>
<b>Logros</b><span>${ACH.map(a=>`<i>${data.ach[a[0]]?'★':'☆'} ${tr(a[1])}</i>`).join(' · ')}</span></div>
<div><button class="bt" id="erase">Borrar datos</button> <button class="bt" id="sclose">Volver</button></div>`;
  const q=x=>e.querySelectorAll(x);
  q('input[data-k]').forEach(i=>i.oninput=()=>{s[i.dataset.k]=+i.value;applySettings();save();});
  q('input[data-c]').forEach(i=>i.onchange=()=>{s[i.dataset.c]=i.checked;applySettings();save();});
  q('[data-t]').forEach(b=>b.onclick=()=>audio.test(b.dataset.t));
  q('[data-q]').forEach(b=>b.onclick=()=>{s.quality=+b.dataset.q;applySettings();save();openSettings(done);});
  q('[data-l]').forEach(b=>b.onclick=()=>{s.lang=b.dataset.l;save();trDom(document.body);hooks.lang();openSettings(done);});
  q('[data-a]').forEach(b=>b.onclick=()=>{b.textContent=tr('Pulsa una tecla…');input.capture=c=>{s.keys[b.dataset.a]=[c];rebuild();save();openSettings(done);};});
  let sure=0;document.getElementById('erase').onclick=function(){if(!sure++){this.textContent=tr('¿Seguro? Pulsa de nuevo');return;}resetData();applySettings();rebuild();toast(tr('Datos borrados'));openSettings(done);};
  document.getElementById('sclose').onclick=()=>{input.capture=null;e.hidden=true;if(done)done();};trDom(e);}
export function openRecords(){const e=document.getElementById('set');e.hidden=false;
  const rows=[1,2,3,4,5].map(n=>`<tr><th>${tr('Nivel')} ${n}</th>${CHARS.map(c=>`<td>${data.rec[n+'_'+c.id]||'–'}</td>`).join('')}<td>${data.rec['t'+n]?data.rec['t'+n].toFixed(1)+'s':'–'}</td></tr>`).join('');
  e.innerHTML=`<h1>Récords</h1><table id="rt"><tr><th></th>${CHARS.map(c=>`<th>${tr(c.name)}</th>`).join('')}<th>${tr('Contrarreloj')}</th></tr>${rows}</table><div><button class="bt" id="sclose">Volver</button></div>`;
  document.getElementById('sclose').onclick=()=>{e.hidden=true;};trDom(e);}
