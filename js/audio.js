// Audio 100 % sintetizado con Web Audio (osciladores, ruido, filtros, envolventes, LFO, reverb): sin archivos externos.
// Buses: música / efectos / ambiente -> reverb opcional -> filtro (efecto "bajo el agua") -> compresor -> salida.
let ctx,lp,comp,master,verb,wet,noiseBuf,cur=null,amb=null,want=null,muted=false,voices=0,pos=null,camX=480,combo=0,comboT=0,lvl=1,inten=0,under=false,icy=false;
const bus={},vol={music:.55,sfx:.8,amb:.5},rnd=a=>Math.random()*a;
function init(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ctx=new AC();comp=ctx.createDynamicsCompressor();lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;
  master=ctx.createGain();master.gain.value=muted?0:1;lp.connect(master);master.connect(comp);comp.connect(ctx.destination);
  for(const k of['music','sfx','amb']){bus[k]=ctx.createGain();bus[k].gain.value=vol[k];bus[k].connect(lp);}
  verb=ctx.createConvolver();const n=Math.floor(ctx.sampleRate*1.6),ir=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);}
  verb.buffer=ir;wet=ctx.createGain();wet.gain.value=0;verb.connect(wet);wet.connect(lp);for(const k in bus)bus[k].connect(verb);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  if(want)music(want);ambStart(lvl);}
// Sonido posicional: volumen y panning según la distancia a la cámara.
function dest(b){if(typeof b!=='string')return b;if(pos===null)return bus[b];const dx=pos-camX,g=ctx.createGain();g.gain.value=Math.max(0,1-Math.abs(dx)/900);
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,dx/700));g.connect(p);p.connect(bus[b]);}else g.connect(bus[b]);return g;}
// Voz de oscilador con ADSR simple; variación de tono ±7 % y límite de voces (las prioritarias siempre suenan).
function tone(f,dur,type='square',v=.2,slide=0,b='sfx',t0=0,prio=0){if(!ctx||(voices>22&&!prio))return;const t=ctx.currentTime+t0,o=ctx.createOscillator(),g=ctx.createGain();voices++;o.onended=()=>voices--;
  f*=1+(Math.random()-.5)*.14;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(dest(b));o.start(t);o.stop(t+dur+.02);}
function noise(dur,f,v=.2,type='lowpass',slide=0,b='sfx',t0=0){if(!ctx||voices>22)return;const t=ctx.currentTime+t0,s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();voices++;s.onended=()=>voices--;
  s.buffer=noiseBuf;fl.type=type;fl.frequency.setValueAtTime(f,t);if(slide)fl.frequency.exponentialRampToValueAtTime(Math.max(40,f*slide),t+dur);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(fl);fl.connect(g);g.connect(dest(b));s.start(t,rnd(1));s.stop(t+dur+.02);}
const R={jump:()=>tone(330,.18,'square',.12,2),djump:()=>tone(440,.2,'square',.12,2.4),land:()=>noise(.1,400,.15),
 step:()=>noise(.05,icy?3800:[1200,500,900,600,700][lvl-1]||800,icy?.06:.04,'bandpass'),
 atk_sword:()=>{noise(.15,3000,.12,'bandpass',.3);tone(500,.12,'sawtooth',.06,.5);},atk_axe:()=>{noise(.22,600,.2,'lowpass',.3);tone(120,.2,'sawtooth',.1,.5);},
 atk_dagger:()=>noise(.08,4500,.1,'bandpass',.4),atk_bow:()=>{tone(220,.1,'triangle',.1,3);noise(.12,2500,.06,'highpass');},bow:()=>tone(260,.1,'triangle',.08,2.5),
 special:()=>{tone(200,.5,'sawtooth',.12,4);tone(400,.5,'square',.06,3,'sfx',.05);},hurt:()=>{tone(300,.25,'sawtooth',.2,.4,'sfx',0,1);noise(.15,800,.15);},
 ehit:()=>{noise(.08,1500,.12,'bandpass');tone(180,.08,'square',.1,.6);},edie:()=>{tone(260,.3,'sawtooth',.14,.2);noise(.2,600,.1);},stomp:()=>tone(150,.12,'square',.15,.5),
 coin:()=>{const k=Math.pow(2,Math.min(combo,8)/6);tone(880*k,.1,'square',.1);tone(1320*k,.14,'square',.08,1,'sfx',.07);},
 heart:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.15,'triangle',.12,1,'sfx',i*.07,1)),check:()=>[392,523,659].forEach((f,i)=>tone(f,.2,'triangle',.12,1,'sfx',i*.1,1)),
 roar:()=>{tone(90,.9,'sawtooth',.3,.4,'sfx',0,1);noise(.9,500,.25,'lowpass',.3);},slam:()=>{tone(60,.5,'sine',.5,.4,'sfx',0,1);noise(.4,300,.3);},
 fire:()=>noise(.35,2000,.14,'bandpass',.3),ecto:()=>tone(500,.4,'sine',.1,.5),dodge:()=>noise(.18,2600,.12,'bandpass',.3),alert:()=>{tone(900,.1,'square',.09,1.4);tone(1250,.1,'square',.07,1.2,'sfx',.09);},
 e_orc:()=>{tone(110,.3,'sawtooth',.13,.7);noise(.2,500,.06);},e_archer:()=>tone(160,.22,'sawtooth',.1,.8),e_brute:()=>{tone(75,.45,'sawtooth',.17,.6);noise(.3,300,.08);},
 e_snake:()=>noise(.5,5500,.07,'highpass'),e_bat:()=>{tone(2600,.09,'square',.05,1.3);tone(3000,.08,'square',.04,1.2,'sfx',.1);},
 e_spider:()=>{noise(.06,4000,.07,'bandpass');noise(.06,4200,.06,'bandpass',0,'sfx',.09);noise(.06,3800,.06,'bandpass',0,'sfx',.18);},
 e_goblin:()=>{for(let i=0;i<3;i++)tone(900+i*120,.07,'square',.06,1.3,'sfx',i*.09);},e_warg:()=>tone(260,.6,'sawtooth',.14,.5),e_golem:()=>{tone(55,.5,'sine',.25,.7);noise(.3,250,.12);},e_ghost:()=>{tone(420,.8,'sine',.07,.6);tone(430,.8,'sine',.06,.6,'sfx',.05);},
 ui:()=>tone(660,.06,'square',.08),
 stepH:()=>{noise(.09,300,.14);tone(70,.12,'sine',.25,.5);},
 v_elf:()=>{tone(700,.22,'triangle',.14,1.5,'sfx',0,1);tone(1050,.2,'sine',.08,1.3,'sfx',.02,1);},v_dwarf:()=>{tone(130,.3,'sawtooth',.2,.7,'sfx',0,1);tone(190,.25,'square',.06,.7,'sfx',.02,1);},
 v_hobbit:()=>{tone(900,.14,'triangle',.14,1.7,'sfx',0,1);tone(1200,.1,'triangle',.08,1.4,'sfx',.1,1);},v_human:()=>{tone(260,.25,'sawtooth',.16,.8,'sfx',0,1);tone(390,.2,'triangle',.08,.8,'sfx',.02,1);},
 v_centaur:()=>{tone(480,.4,'sawtooth',.14,1.6,'sfx',0,1);tone(620,.35,'triangle',.08,1.5,'sfx',.05,1);},v_minotaur:()=>{tone(85,.6,'sawtooth',.26,.6,'sfx',0,1);noise(.5,350,.12);},
 win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.15,1,'sfx',i*.12,1)),lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.3,'sawtooth',.12,1,'sfx',i*.2,1))};
function sfx(n,x){if(!ctx||!R[n])return;pos=x===undefined?null:x;try{R[n]();}finally{pos=null;}}
// ---- Música: secuenciador generativo con semilla fija (bucle de 32 pasos), una pieza por pantalla ----
const S={min:[0,2,3,5,7,8,10],maj:[0,2,4,5,7,9,11],dor:[0,2,3,5,7,9,10],phr:[0,1,3,5,7,8,10],hmin:[0,2,3,5,7,8,11],pent:[0,2,4,7,9]};
const TR={menu:{root:146.8,sc:'min',bpm:88,lead:'sawtooth',bass:'sawtooth',prog:[0,5,3,4],dens:.6,drums:2,seed:3,lv:.07},
 select:{root:196,sc:'pent',bpm:66,lead:'triangle',bass:'sine',prog:[0,3,4,2],dens:.5,drums:0,seed:5,long:2.5,lv:.12},
 l1:{root:261.6,sc:'maj',bpm:104,lead:'triangle',bass:'sine',prog:[0,3,4,0],dens:.65,drums:1,seed:7,lv:.13},
 l2:{root:164.8,sc:'dor',bpm:72,lead:'sine',bass:'triangle',prog:[0,2,3,1],dens:.4,drums:0,seed:11,long:2.2,lv:.12},
 l3:{root:98,sc:'min',bpm:100,lead:'square',bass:'square',prog:[0,0,5,4],dens:.5,drums:2,seed:13,metal:1,lv:.05},
 l4:{root:130.8,sc:'phr',bpm:64,lead:'triangle',bass:'sine',prog:[0,1,5,0],dens:.4,drums:0,seed:17,long:2.4,lv:.1},
 l5:{root:110,sc:'hmin',bpm:126,lead:'sawtooth',bass:'sawtooth',prog:[0,5,6,4],dens:.7,drums:2,seed:19,lv:.06},
 boss:{root:123.5,sc:'hmin',bpm:152,lead:'sawtooth',bass:'square',prog:[0,6,5,4],dens:.8,drums:2,seed:23,lv:.07}};
function music(name){want=name;if(!ctx||(cur&&cur.name===name)||!TR[name])return;const old=cur,now=ctx.currentTime;
  if(old){old.g.gain.cancelScheduledValues(now);old.g.gain.setValueAtTime(old.g.gain.value,now);old.g.gain.linearRampToValueAtTime(0,now+.9);clearInterval(old.timer);setTimeout(()=>old.g.disconnect(),1500);} // crossfade
  const tr=TR[name],g=ctx.createGain();g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(1,now+.9);g.connect(bus.music);
  let s=tr.seed*9301,d=8;const R2=()=>(s=s*16807%2147483647)/2147483647,mel=[];for(let i=0;i<32;i++){if(R2()<tr.dens){d=Math.max(0,Math.min(13,d+Math.floor(R2()*5)-2));mel.push(d);}else mel.push(null);}
  cur={name,tr,g,mel,i:0,t:now+.1};const c=cur;c.timer=setInterval(()=>{const sd=60/(tr.bpm*(1+inten*.2))/2;while(c.t<ctx.currentTime+.3){step(c,c.t,sd);c.t+=sd;c.i++;}},90);}
function step(c,t,sd){const tr=c.tr,i=c.i,off=t-ctx.currentTime,sc=S[tr.sc],deg=n=>tr.root*Math.pow(2,(sc[((n%sc.length)+sc.length)%sc.length]+12*Math.floor(n/sc.length))/12),chord=tr.prog[Math.floor(i/8)%tr.prog.length];
  if(i%4===0||(tr.drums>1&&i%8===3))tone(deg(chord-7),sd*1.8,tr.bass,.22,0,c.g,off,1);
  const m=c.mel[i%32];if(m!=null)tone(deg(m),sd*(tr.long||1.6),tr.lead,tr.lv||.1,0,c.g,off,1);
  if(tr.drums){if(i%8===0||(inten>.5&&i%4===0))tone(110,.12,'sine',.5,.3,c.g,off,1);if(i%8===4)noise(.1,1800,.15,'bandpass',0,c.g,off);if(i%2===1&&(tr.drums>1||inten>.3))noise(.03,7000,.05,'highpass',0,c.g,off);}
  if(tr.metal&&i%4===2)tone(1400+rnd(300),.25,'triangle',.05,.9,c.g,off,1);}
// ---- Ambiente por nivel: ruido filtrado con LFO + eventos aleatorios (pájaros, búhos, goteras, ranas, fuego) ----
const AMB={1:{f:500,v:.18,ev:'bird'},2:{f:350,v:.15,ev:'owl'},3:{f:200,v:.12,ev:'drip'},4:{f:300,v:.14,ev:'frog'},5:{f:250,v:.22,ev:'fire'}};
const EV={bird:()=>{tone(2200+rnd(1200),.12,'sine',.05,1.4,'amb');tone(2400+rnd(1000),.1,'sine',.04,1.3,'amb',.15);},owl:()=>tone(300,.5,'sine',.08,.8,'amb'),
 drip:()=>{tone(1200+rnd(400),.15,'sine',.06,.5,'amb');tone(1200,.15,'sine',.03,.5,'amb',.25);},frog:()=>{tone(140,.12,'square',.05,.7,'amb');tone(150,.12,'square',.05,.7,'amb',.18);},fire:()=>noise(.15,3000,.06,'highpass',0,'amb')};
function ambStart(n){lvl=n;if(!ctx)return;if(amb){const o=amb;o.g.gain.linearRampToValueAtTime(0,ctx.currentTime+.8);clearInterval(o.t);setTimeout(()=>{try{o.s.stop();o.l.stop();}catch(e){}},1000);amb=null;}
  wet.gain.setTargetAtTime(n===3||n===4?.5:0,ctx.currentTime,.3);const a=AMB[n];if(!a)return;
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain();s.buffer=noiseBuf;s.loop=true;f.type='lowpass';f.frequency.value=a.f;
  g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(a.v,ctx.currentTime+.8);l.frequency.value=.2;lg.gain.value=a.f*.5;l.connect(lg);lg.connect(f.frequency);l.start();
  s.connect(f);f.connect(g);g.connect(bus.amb);s.start();amb={s,l,g,t:setInterval(()=>{if(Math.random()<.5)EV[a.ev]();},1300)};}
for(const e of['pointerdown','keydown','touchend'])addEventListener(e,()=>{init();if(ctx&&ctx.state==='suspended'&&!document.hidden)ctx.resume();},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume();});
export const audio={init,music,sfx,amb:ambStart,intensity:v=>{inten=v;},cam:x=>{camX=x;},
  coin(){const n=ctx?ctx.currentTime:0;combo=n-comboT<1?combo+1:0;comboT=n;sfx('coin');},
  ice(v){icy=v;},
  under(v){if(!ctx||v===under)return;under=v;lp.frequency.setTargetAtTime(v?600:20000,ctx.currentTime,.05);},
  duck(v){if(bus.music)bus.music.gain.setTargetAtTime(vol.music*(v?.3:1),ctx.currentTime,.1);},
  mute(){muted=!muted;if(master)master.gain.value=muted?0:1;return muted;},
  test(b){tone(660,.4,'triangle',.2,1,b,0,1);tone(880,.4,'triangle',.2,1,b,.2,1);},
  vol(k,v){vol[k]=v;if(bus[k])bus[k].gain.value=v;},voices:()=>voices};
