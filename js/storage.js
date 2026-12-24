// Guardado seguro: JSON versionado en localStorage. Si falta, está corrupto o es de otra versión se usan los valores por defecto.
const KEY='saga_save',VER=1;
const DEF={ver:VER,set:{music:.55,sfx:.8,amb:.5,quality:0,cb:false,lang:'es',motion:false,contrast:false,fps:false,haptic:true,lefty:false,tsize:76,topa:.55,
  keys:{left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],jump:['ArrowUp','KeyW','Space'],attack:['KeyJ','KeyX'],skill:['KeyK','KeyZ'],dodge:['ShiftLeft','KeyL']}},prog:{unlocked:1,done:false},rec:{},alt:{},run:null,ach:{}};
const mg=(a,b)=>{const o=structuredClone(a);for(const k in b)o[k]=(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&o[k])?mg(o[k],b[k]):b[k];return o;};
function rd(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.ver===VER)return mg(DEF,d);}catch(e){}return structuredClone(DEF);}
export const data=rd();
export function save(){try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}}
export function resetData(){try{localStorage.removeItem(KEY);}catch(e){}for(const k in data)delete data[k];Object.assign(data,structuredClone(DEF));}
