import {Engine,W,H} from './engine.js';
import {input} from './input.js';
import {initTouch} from './touch.js';
import {Level,T,COLS,heart,ITEMS} from './levels.js';
import {tr,trDom} from './i18n.js';
import {Player} from './player.js';
import {CHARS,STATS} from './characters.js';
import {Enemy,shots,shoot,updateShots,drawShots,eshots,updateEShots,drawEShots,eshoot,DIFF} from './enemies.js';
import {fx} from './particles.js';
import {audio} from './audio.js';
import {data,save} from './storage.js';
import {applySettings,openSettings,unlock,toast,hooks} from './settings.js';
import {pollPad,rumble} from './gamepad.js';
const $=id=>document.getElementById(id);
const showErr=m=>{const e=$('err');e.hidden=false;e.textContent='Error: '+m;};
addEventListener('error',e=>showErr(e.message));addEventListener('unhandledrejection',e=>showErr(e.reason));
try{
  const eng=new Engine($('game'));let lvl=new Level(1),levelNo=1;
  const DUR={shield:20,speed:12,jump:12,magnet:14,dbl:12,inv:8,weapon:14},NAMES={shield:'Escudo',speed:'Velocidad',jump:'Salto alto',magnet:'Imán',dbl:'Doble daño',inv:'Invencible',weapon:'Arma mejorada',key:'Llave'};
  const TIPS=['Salta sobre los enemigos para pisarlos','Pégate a una pared y salta para trepar','Los bloques ? esconden power-ups','Esquiva el aviso rojo de los jefes'];
  const DIFFS=[{n:'Fácil',hp:1,spd:1,dmg:1,lives:5},{n:'Normal',hp:1.5,spd:1.15,dmg:1,lives:3},{n:'Difícil',hp:2.2,spd:1.4,dmg:2,lives:2}];
  let altOn=false,ta=false,ltime=0,cine=0,cineName='',kills=0,deaths=0,bh=false,prevNb=false,startLv=1,df=1,state='menu',sel=0,pl,enemies=[],cam=0,time=0,pops=[],coins=0,lives=3,shake=0,showFps=false,pv=new Player(46,36,CHARS[0]);
  const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  const pop=(e,s)=>pops.push({x:e.x+e.w/2,y:e.y,t:.7,s});
  const world={melee(x,y,w,h,d){const r={x,y,w,h};for(const e of enemies)if(e.alive&&e.dyingT<=0&&ov(r,e)&&e.hurt(d,pl.face)){pop(e,d);shake=.15;}},shoot};
  applySettings();hooks.lang=()=>{if(state==='sel')pick(sel);};eng.onQuality=q=>fx.scale=Math.min(fx.scale,q);
  eng.onPause=v=>{$('pause').hidden=!(v&&state==='play');input.pressed={};if(!v)input.down={};audio.duck(v);};
  // ---- selección de héroe con animación de presentación ----
  function pick(i){audio.sfx('ui');sel=i;altOn=false;pv=new Player(46,36,CHARS[i]);const c=CHARS[i];const ab=$('altb');if(ab){ab.hidden=!data.alt[c.id];ab.classList.remove('on');}
    document.querySelectorAll('#names button').forEach((b,j)=>b.classList.toggle('on',j===i));
    $('info').textContent=`${tr('Arma')}: ${tr({bow:'arco',axe:'hacha',dagger:'dagas',sword:'espada'}[c.w])} · ${tr('Especial')}: ${tr(c.spName)}`;
    $('stats').innerHTML=STATS.map((s,k)=>`<span>${s}</span><i style="width:${c.st[k]*20}px"></i>`).join('');trDom($('stats'));}
  function showSel(){audio.music('select');audio.amb(0);state='sel';eng.paused=true;$('end').hidden=true;$('pause').hidden=true;const s=$('sel');s.hidden=false;
    s.innerHTML=`<h1>Elige tu héroe</h1><div id="row"><canvas id="prev" width="260" height="190"></canvas><div id="col"><div id="names">${CHARS.map((c,i)=>`<button class="bt" data-i="${i}"><canvas width="56" height="64"></canvas>${c.name}</button>`).join('')}</div><div id="diff">${DIFFS.map((d,i)=>`<button data-d="${i}">${d.n}</button>`).join('')}</div><div id="lv">${[1,2,3,4,5].map(n=>`<button class="bt" data-n="${n}"${n>data.prog.unlocked?' disabled':''}>Nivel ${n}</button>`).join('')}</div><div id="info"></div><div id="stats"></div><button id="go">Jugar</button><button class="bt" id="setb">Ajustes</button><button class="bt" id="altb" hidden>Color alternativo</button><button class="bt" id="tab"${data.prog.done?'':' hidden'}>Contrarreloj</button></div></div>`;
    s.querySelectorAll('#names button').forEach(b=>b.onclick=()=>pick(+b.dataset.i));$('go').onclick=go;const mk=()=>s.querySelectorAll('#diff button').forEach((b,j)=>b.classList.toggle('on',j===df));s.querySelectorAll('#diff button').forEach(b=>b.onclick=()=>{df=+b.dataset.d;mk();});mk();const ml=()=>s.querySelectorAll('#lv button').forEach(b=>b.classList.toggle('on',+b.dataset.n===startLv));s.querySelectorAll('#lv button').forEach(b=>b.onclick=()=>{startLv=+b.dataset.n;ml();audio.sfx('ui');});ml();$('setb').onclick=()=>openSettings();$('altb').onclick=()=>{altOn=!altOn;pv.alt=altOn;$('altb').classList.toggle('on',altOn);};$('tab').onclick=()=>{ta=!ta;$('tab').classList.toggle('on',ta);audio.sfx('ui');};$('tab').classList.toggle('on',ta);s.querySelectorAll('#names canvas').forEach((cv,i)=>{const p=new Player(32,56,CHARS[i]);p.ground=true;const x=cv.getContext('2d');x.save();x.scale(.62,.62);p.draw(x,0);x.restore();});trDom(s);pick(sel);requestAnimationFrame(prevLoop);}
  function prevLoop(t){if(state!=='sel')return;pollPad();if(input.pressed.jump){input.pressed={};go();return;}const x=$('prev').getContext('2d'),m=t%2400;x.clearRect(0,0,260,190);x.save();x.scale(2.2,2.2);
    x.fillStyle='#4fb04a';x.fillRect(0,80,118,10);pv.t=t/1000;pv.ground=true;pv.atk=m<280?.28-m/1000:0;pv.combo=Math.floor(t/2400)&1;pv.draw(x,0);x.restore();requestAnimationFrame(prevLoop);}
  function load(n){deaths=0;ltime=0;cine=0;levelNo=n;lvl=new Level(n);enemies=lvl.spawns.map(([t,x,y])=>new Enemy(t,x,y));shots.forEach(s=>s.a=false);audio.music('l'+n);audio.amb(n);
    eshots.forEach(s=>s.a=false);pl=new Player(100,13*T-46,CHARS[sel]);pl.alt=altOn;cam=0;pops=[{x:380,y:220,t:3,s:tr('Nivel')+' '+n+': '+tr(['Valle Verde','Bosque Antiguo','Minas Profundas','Marismas y Ruinas','Montaña de Fuego'][n-1])}];}
  // fondo animado del menú: parallax del Valle Verde desplazándose
  function bgLoop(t){requestAnimationFrame(bgLoop);if(state!=='menu'&&state!=='sel')return;const x=eng.ctx;x.setTransform(eng.k,0,0,eng.k,0,0);lvl.drawBack(x,t*.04,t/1000);lvl.drawTiles(x,Math.round((t*.04)%2400));}
  requestAnimationFrame(bgLoop);
  function begin(){coins=0;lives=ta?99:DIFFS[df].lives;Object.assign(DIFF,DIFFS[df]);kills=0;load(startLv);}
  function go(){$('sel').hidden=true;begin();state='play';eng.started?eng.pause(false):eng.start();}
  function finish(t,s,next){const dead=t.startsWith('Has caído');audio.sfx(dead?'lose':'win');if(!next&&!dead)audio.music('menu');state='end';eng.paused=true;const e=$('end');e.innerHTML=`<h1>${tr(t)}</h1><p>${tr(s)}</p><p>${tr('Anillos')}: ${coins}</p>${dead?'':'<canvas id="vp" width="170" height="130"></canvas>'}`;
    if(!dead){const vp=new Player(40,36,pl.c);vp.alt=pl.alt;vp.win=true;vp.ground=true;const vl=t=>{if(state!=='end')return;const x=$('vp').getContext('2d');x.clearRect(0,0,170,130);x.save();x.scale(1.6,1.6);x.fillStyle='#4fb04a';x.fillRect(0,80,106,6);vp.t=t/1000;vp.draw(x,0);x.restore();requestAnimationFrame(vl);};requestAnimationFrame(vl);}e.hidden=false;e.onclick=next?()=>{e.hidden=true;load(levelNo+1);state='play';eng.pause(false);}:showSel;}
  // ---- bucle de juego ----
  eng.update=dt=>{pollPad();
    if(input.pressed.pause){eng.pause(true);input.endStep();return;}
    if(cine>0){cine-=dt;input.endStep();return;} // intro del jefe: el juego se congela mientras dura
    time+=dt;ltime+=dt;lvl.update(dt,pl);for(const s of lvl.shots.splice(0))eshoot(s[0],s[1],s[2],s[3],'fire',1,1400);pl.update(dt,lvl,input,world);
    for(const e of enemies)if(e.alive){e.update(dt*DIFF.spd,lvl,pl);if(e.quake){shake=.45;e.quake=0;}
      if(e.dyingT>0&&!e.cnt){e.cnt=1;kills++;unlock('first_kill');if(e.boss){unlock('boss');if(!bh)unlock('boss_nohit');}}
      if(e.dyingT<=0&&pl.charge<=0&&ov(pl,e)){if(pl.vy>100&&pl.y+pl.h-e.y<22){if(e.hurt(2,0)){pop(e,2);audio.sfx('stomp');}pl.vy=-460;pl.jumps=1;shake=.1;}else pl.hurt(e.dmg,e.x);}}
    updateShots(dt,lvl,enemies,pop);updateEShots(dt,lvl,pl);if(lvl.id===5&&Math.random()<.4)fx.emit(cam+Math.random()*1000,-5,-20,70,4,2,'#bbb',0);
    if(pl.fx.magnet>0)for(const c of lvl.coins)if(!c.got){const dx=pl.x+13-c.x,dy=pl.y+22-c.y,d=Math.hypot(dx,dy);if(d<170&&d>1){c.x+=dx/d*420*dt;c.y+=dy/d*420*dt;}}
    for(const c of lvl.coins)if(!c.got&&Math.abs(c.x-pl.x-13)<24&&Math.abs(c.y-pl.y-22)<30){c.got=true;coins++;audio.coin();if(coins>=50)unlock('coins50');pl.en=Math.min(100,pl.en+4);for(let i=0;i<6;i++)fx.emit(c.x,c.y,(Math.random()-.5)*200,-Math.random()*150,.4,3,'#f2c14e');}
    for(const it of lvl.items)if(!it.got&&Math.abs(it.x-pl.x-13)<26&&Math.abs(it.y-pl.y-22)<34){it.got=true;if(it.k==='key'){pl.keys++;audio.sfx('check');}else if(it.k==='life'){lives++;audio.sfx('heart');}else{pl.fx[it.k]=DUR[it.k];audio.sfx('check');}pops.push({x:it.x,y:it.y-20,t:1,s:it.k==='life'?'+1 '+tr('Vida'):tr(NAMES[it.k])});}
    if(pl.keys>0)for(const b of lvl.blocks)if(b.k===8&&Math.abs((b.c+.5)*T-(pl.x+13))<34&&pl.y+44>b.r*T&&pl.y<(b.r+1)*T){lvl.openDoors(b.c);pl.keys--;audio.sfx('stomp');break;}
    for(const h of lvl.hearts)if(!h.got&&Math.abs(h.x-pl.x-13)<26&&Math.abs(h.y-pl.y-22)<34){h.got=true;audio.sfx('heart');pl.hp=Math.min(pl.c.hp,pl.hp+1);}
    for(const x of lvl.cps)if(pl.x>x&&pl.ground&&pl.sx0<x&&lvl.solid(Math.floor((pl.x+13)/T),13)){pl.sx0=pl.x;pl.sy0=pl.y-2;audio.sfx('check');pops.push({x:pl.x,y:pl.y-30,t:1,s:'¡Checkpoint!'});}
    if(pl.hf){shake=.3;pl.hf=false;bh=true;rumble(200);}
    for(const p of pops){p.t-=dt;p.y-=40*dt;}pops=pops.filter(p=>p.t>0);shake=Math.max(0,shake-dt);
    const boss=enemies.find(e=>e.boss&&e.alive);
    if(boss&&pl.x>lvl.goal-60){pl.x=lvl.goal-60;pl.vx=0;}
    if(pl.x>lvl.goal-50&&!boss){const sc=coins*100+kills*50,rk=levelNo+'_'+pl.c.id;data.rec[rk]=Math.max(data.rec[rk]||0,sc);data.prog.unlocked=Math.max(data.prog.unlocked,Math.min(5,levelNo+1));save();if(deaths===0)unlock('nofall');if(ta){const tk='t'+levelNo;if(!data.rec[tk]||ltime<data.rec[tk])data.rec[tk]=ltime;}if(levelNo>=3&&!data.alt[pl.c.id]){data.alt[pl.c.id]=1;toast(tr('Color alternativo')+' ★');}save();
      const r=tr('Puntuación')+' '+sc+' · '+tr('Récord')+' '+data.rec[rk]+(ta?' · '+ltime.toFixed(1)+'s':'');
      if(levelNo<5)finish('¡Nivel completado!',r+' · '+tr('Siguiente')+': '+tr(['Bosque Antiguo','Minas Profundas','Marismas y Ruinas','Montaña de Fuego'][levelNo-1]),1);else{data.prog.done=true;save();unlock('end');finish('¡Has salvado los Reinos!',r+' · '+tr('Diseño y código')+': Claude');}return;}
    if(pl.dead){lives--;deaths++;if(lives<=0){finish('Has caído','Fin de la partida');return;}const c=pl.c,x=pl.sx0,y=pl.sy0;pl=new Player(x,y,c);pl.alt=altOn;pl.inv=1.5;}
    fx.update(dt);input.endStep();
    // audio dinámico: música de jefe cerca de uno, más intensidad con enemigos cerca o poca vida, sonido amortiguado bajo el agua
    const nb=enemies.find(e=>e.boss&&e.alive&&Math.abs(e.x-pl.x)<750);if(nb&&!prevNb){bh=false;cine=2;cineName=nb.name;audio.sfx('roar',nb.x);}prevNb=!!nb;audio.music(nb?'boss':'l'+levelNo);let near=0;for(const e of enemies)if(e.alive&&Math.abs(e.x-pl.x)<450)near++;
    audio.intensity(nb?1-nb.hp/nb.max:Math.min(1,near/5+(pl.hp<=1?.5:0)));audio.cam(cam+480);audio.under(lvl.inWater(pl.x+13,pl.y+10));
    const target=pl.x+13+pl.face*80-W/2;cam+=(target-cam)*(1-Math.exp(-6*dt));cam=Math.max(0,Math.min(cam,COLS*T-W));};
  eng.render=ctx=>{
    const cx=Math.round(cam);ctx.save();if(shake>0&&!data.set.motion)ctx.translate((Math.random()-.5)*shake*20,(Math.random()-.5)*shake*20);
    lvl.drawBack(ctx,cam,time);lvl.drawTiles(ctx,cx);lvl.drawItems(ctx,cx,time);for(const e of enemies)if(e.alive)e.draw(ctx,cx);pl.draw(ctx,cx);drawShots(ctx,cx);drawEShots(ctx,cx);fx.draw(ctx,cx);lvl.drawDark(ctx,cx,time,pl);
    ctx.font='bold 18px Georgia';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.fillStyle='#fff';
    for(const p of pops){const t=typeof p.s==='number'?'-'+p.s:p.s;ctx.globalAlpha=Math.min(1,p.t*2);ctx.strokeText(t,p.x-cx,p.y);ctx.fillText(t,p.x-cx,p.y);}ctx.globalAlpha=1;ctx.restore();
    // HUD
    if(data.set.contrast){ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(0,0,260,106);}
    const hx=document.body.classList.contains('touch')?64:18;ctx.textAlign='left';
    for(let i=0;i<pl.c.hp;i++)heart(ctx,hx+8+i*26,24,9,i<pl.hp?'#e8404f':'#444');
    ctx.fillStyle='#000a';ctx.fillRect(hx-2,44,104,12);ctx.fillStyle=pl.en>=50?'#f2c14e':'#9a8a4a';ctx.fillRect(hx,46,pl.en,8);
    ctx.font='bold 16px Georgia';ctx.fillStyle='#fff';ctx.strokeText(`${tr('Anillos')} ${coins}   ${tr('Vidas')} ${lives}`,hx,76);ctx.fillText(`${tr('Anillos')} ${coins}   ${tr('Vidas')} ${lives}`,hx,76);
    ctx.fillStyle='#000a';ctx.fillRect(W/2-100,10,200,8);ctx.fillStyle='#7ac24a';ctx.fillRect(W/2-100,10,200*Math.min(1,pl.x/lvl.goal),8);
    const bs=enemies.find(e=>e.boss&&e.alive);
    if(bs&&Math.abs(bs.x-pl.x)<650){ctx.fillStyle='#000a';ctx.fillRect(W/2-180,H-40,360,16);ctx.fillStyle=bs.hp<bs.max/2?'#ff7a2f':'#c0392b';ctx.fillRect(W/2-178,H-38,356*Math.max(0,bs.hp)/bs.max,12);ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(tr(bs.name),W/2,H-46);ctx.textAlign='left';}
    if(ta){ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='bold 18px Georgia';ctx.strokeText(ltime.toFixed(1)+'s',W-16,100);ctx.fillText(ltime.toFixed(1)+'s',W-16,100);ctx.textAlign='left';}
    let ey=98;for(const k in pl.fx){const v=pl.fx[k];if(v<=0||(v<3&&Math.floor(v*4)%2))continue;const [col,l]=ITEMS[k];ctx.fillStyle=col;ctx.strokeStyle='#1b1228';ctx.lineWidth=3;ctx.beginPath();ctx.arc(hx+10,ey,11,0,6.3);ctx.fill();ctx.stroke();
      ctx.fillStyle=k==='weapon'?'#1b1228':'#fff';ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.fillText(l,hx+10,ey+4);ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 14px Georgia';ctx.strokeText(Math.ceil(v)+'s',hx+28,ey+5);ctx.fillText(Math.ceil(v)+'s',hx+28,ey+5);ey+=26;}
    if(pl.keys>0){ctx.fillStyle='#f2c14e';ctx.font='bold 14px Georgia';ctx.strokeText('K x'+pl.keys,hx,ey+5);ctx.fillText('K x'+pl.keys,hx,ey+5);}
    if(cine>0){const k=Math.min(1,Math.min(2-cine,cine)*4);ctx.fillStyle='#000';ctx.fillRect(0,0,W,70*k);ctx.fillRect(0,H-70*k,W,70*k);ctx.fillStyle='#f2c14e';ctx.font='bold 40px Georgia';ctx.textAlign='center';ctx.globalAlpha=k;ctx.fillText(tr('¡Jefe!')+' '+tr(cineName),W/2,H-24);ctx.globalAlpha=1;ctx.textAlign='left';}
    if(showFps||data.set.fps)ctx.fillText(Math.round(eng.fps)+' FPS',hx,H-12);};
  const setMute=()=>$('mute').classList.toggle('off',audio.mute());$('mute').onclick=e=>{e.stopPropagation();setMute();};
  let ip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('inst').hidden=false;});$('inst').onclick=()=>{if(ip){ip.prompt();ip=null;}$('inst').hidden=true;};
  if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
  setInterval(()=>{if(eng.paused&&state==='play'){pollPad();if(input.pressed.pause)eng.pause(false);}},100);
  $('start').onclick=()=>{audio.music('select');$('start').hidden=true;initTouch();const ld=$('load');ld.hidden=false;$('tip').textContent=tr(TIPS[Math.floor(Math.random()*TIPS.length)]);requestAnimationFrame(()=>requestAnimationFrame(()=>{$('barf').style.width='100%';}));setTimeout(()=>{ld.hidden=true;showSel();},1400);};
  $('pause').innerHTML='<h1>Pausa</h1><div id="pm"><button class="bt" data-p="c">Continuar</button><button class="bt" data-p="r">Reiniciar nivel</button><button class="bt" data-p="s">Ajustes</button><button class="bt" data-p="x">Salir al menú</button></div>';
  $('pause').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=b.dataset.p;audio.sfx('ui');if(p==='c')eng.pause(false);else if(p==='r'){load(levelNo);eng.pause(false);}
    else if(p==='s'){$('pause').hidden=true;openSettings(()=>{if(state==='play'&&eng.paused)$('pause').hidden=false;});}else showSel();});
  $('fs').onclick=e=>{e.stopPropagation();eng.fullscreen();};
  $('pauseBtn').addEventListener('pointerdown',()=>eng.pause(true));
  addEventListener('keydown',e=>{if(e.code==='KeyF')eng.fullscreen();if(e.code==='KeyM')setMute();if(e.code==='KeyG')showFps=!showFps;
    if(state==='sel'&&e.code==='Enter')go();
    if(state==='sel'&&(e.code==='ArrowRight'||e.code==='ArrowLeft'))pick((sel+(e.code==='ArrowRight'?1:5))%6);
    if(eng.paused&&state==='play'&&(e.code==='Escape'||e.code==='KeyP'))eng.pause(false);});
  trDom(document.body);window.__ok=true;
}catch(e){showErr(e.message);}
