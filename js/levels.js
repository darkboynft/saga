import {fx} from './particles.js';
import {data} from './storage.js';
export const KINDS=['shield','speed','magnet','jump','dbl','weapon','shield','inv','life'];
const HH={orc:44,archer:44,brute:46,snake:18,spider:24,goblin:30,warg:32,golem:56};
export const ITEMS={shield:['#4aa3ff','S'],speed:['#ffd23a','V'],jump:['#6ad34a','J'],magnet:['#e8404f','M'],dbl:['#ff8a2f','2'],inv:['#c06aff','I'],weapon:['#ffffff','T'],life:['#ff6ab0','+1'],key:['#f2c14e','K']};
export const T=36,EXT=190,CUT=50,COLS=110+EXT,ROWS=15; // niveles 2x más largos: se insertan EXT columnas en CUT
// Temas visuales por nivel (1 Valle Verde, 2 Bosque Antiguo)
const TH=[{sky:['#5fa8e8','#cfeaf7'],hills:['#9ab6d8','#6f9bb0','#4f8a62'],grass:'#4fb04a',d1:'#8a5a34',d2:'#7d5130'},
          {sky:['#1d3b2a','#7aa87a'],hills:['#2c5a3a','#1f4a2e','#143a22'],grass:'#2e8a3e',d1:'#5a4030',d2:'#4e3628'},
          {sky:['#14121e','#2a2338'],hills:['#2e2a40','#241f33','#1b1727'],grass:'#7a7a8c',d1:'#4a4658',d2:'#423e50'},
          {sky:['#1e2b2a','#6a8a7a'],hills:['#3a4f4a','#2c4038','#20322c'],grass:'#5a8a4a',d1:'#4a4a3a',d2:'#3e3e30'},
          {sky:['#2a0f0f','#d0602a'],hills:['#4a1a14','#35120e','#220c0a'],grass:'#6a5a5a',d1:'#4a2a22',d2:'#3e231c'}];
// Nivel de prueba: suelo, fosos, plataformas y un pozo para practicar salto de pared.
export class Level{
  constructor(id=1){this.id=id;this.th=TH[id-1];this.t=new Uint8Array(COLS*ROWS);this.items=[];this.springs=[];this.winds=[];this.rocks=[];this.geys=[];this.shots=[];this.arenas=[];this.levers=[];this.build();this.extras();this.extend();this.scanBlocks();this.cache=this.bake();this.layers=[0,1,2].map(i=>this.hills(i));}
  set(c,r,v=1){if(c>=0&&c<COLS&&r>=0&&r<ROWS)this.t[r*COLS+c]=v;}
  rect(c,r,w,h){for(let i=0;i<w;i++)for(let j=0;j<h;j++)this.set(c+i,r+j);}
  solid(c,r){if(c<0||c>=COLS)return true;if(r<0||r>=ROWS)return false;const v=this.t[r*COLS+c];return v===1||v===5||v===6||v===8||v===9;}
  // Nivel 2: más plataformas en altura ("ramas") y tres fosos.
  build2(){this.rect(0,13,COLS,2);for(const [a,b] of [[24,4],[56,5],[84,4]])for(let c=a;c<a+b;c++){this.set(c,13,0);this.set(c,14,0);}
    for(const [c,r,w] of [[10,10,3],[16,8,3],[20,6,3],[28,9,3],[34,7,3],[40,10,6],[48,8,3],[52,6,3],[60,9,3],[66,7,3],[72,10,4],[78,8,3],[88,10,3],[92,8,3],[97,10,6]])this.rect(c,r,w,1);
    this.rect(0,0,1,13);this.rect(COLS-1,0,1,13);}
  // Bloques: 5 = rompible, 6 = sorpresa (suelta un power-up al golpearlo desde abajo). Muelles e ítems se dibujan en drawObjs.
  scanBlocks(){this.blocks=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const v=this.t[r*COLS+c];if(v===5||v===6||v===8)this.blocks.push({c,r,k:v,used:false});}}
  brk(b){this.t[b.r*COLS+b.c]=0;this.blocks.splice(this.blocks.indexOf(b),1);for(let i=0;i<8;i++)fx.emit((b.c+.5)*T,(b.r+.5)*T,(Math.random()-.5)*300,-Math.random()*250,.6,5,'#9a6a3a',900);}
  bump(c,r){for(const dc of[0,-1,1]){const b=this.blocks.find(q=>q.c===c+dc&&q.r===r);if(!b)continue;
    if(b.k===6&&!b.used){b.used=true;this.items.push({x:(b.c+.5)*T,y:(r-1)*T+16,k:KINDS[Math.floor(Math.random()*KINDS.length)],got:false});return 'item';}
    if(b.k===5){this.brk(b);return 'break';}return null;}return null;}
  breakRect(x,y,w,h){let n=0;for(const b of this.blocks.slice())if(b.k===5&&x<(b.c+1)*T&&x+w>b.c*T&&y<(b.r+1)*T&&y+h>b.r*T){this.brk(b);n++;}return n;}
  drawObjs(ctx,cx,t){ctx.lineWidth=3;ctx.strokeStyle='#1b1228';ctx.textAlign='center';
    for(const b of this.blocks){const x=b.c*T-cx;if(x<-T||x>960)continue;const y=b.r*T;ctx.fillStyle=b.k===5?'#a8683a':b.k===8?(b.arena?'#7a2a2a':'#6a3f1e'):b.used?'#6a6a72':'#f2c14e';ctx.fillRect(x,y,T,T);ctx.strokeRect(x+1.5,y+1.5,T-3,T-3);
      if(b.k===5){ctx.beginPath();ctx.moveTo(x,y+T/2);ctx.lineTo(x+T,y+T/2);ctx.moveTo(x+T/2,y);ctx.lineTo(x+T/2,y+T/2);ctx.stroke();}
      else if(b.k===8){ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(x+T/2,y+T/2,5,0,6.3);ctx.fill();}else if(!b.used){ctx.fillStyle='#1b1228';ctx.font='bold 22px Georgia';ctx.fillText('?',x+T/2,y+26);}}
    for(const s of this.springs){const x=s.x-cx;if(x<-T||x>960)continue;s.t=Math.max(0,s.t-1/60);const h=s.t>0?8:18;ctx.beginPath();ctx.moveTo(x+6,s.y+12);for(let i=0;i<6;i++)ctx.lineTo(x+6+(i%2?20:0)+4,s.y+12-h*(i+1)/6);ctx.stroke();ctx.fillStyle='#e8404f';ctx.fillRect(x+4,s.y+8-h,T-8,5);ctx.strokeRect(x+4,s.y+8-h,T-8,5);}
    for(const lv of this.levers){const x=lv.x-cx;if(x<-30||x>990)continue;ctx.fillStyle='#6a6a72';ctx.strokeStyle='#1b1228';ctx.lineWidth=3;ctx.fillRect(x-10,lv.y-8,20,8);ctx.strokeRect(x-10,lv.y-8,20,8);
      ctx.strokeStyle='#f2c14e';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,lv.y-8);ctx.lineTo(x+(lv.on?14:-14),lv.y-30);ctx.stroke();ctx.fillStyle=lv.on?'#6ad34a':'#e8404f';ctx.beginPath();ctx.arc(x+(lv.on?14:-14),lv.y-30,5,0,6.3);ctx.fill();}
    for(const r of this.rocks){const x=r.x-cx+(r.sh||0);if(x<-30||x>990)continue;ctx.fillStyle='#7a7a88';ctx.strokeStyle='#1b1228';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-16,r.y-14);ctx.lineTo(x+16,r.y-14);ctx.lineTo(x+8,r.y+16);ctx.lineTo(x-8,r.y+16);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.font='bold 13px Georgia';
    for(const it of this.items){if(it.got)continue;const x=it.x-cx;if(x<-30||x>990)continue;const [col,l]=ITEMS[it.k],y=it.y+Math.sin(t*3+it.x)*4,i=KINDS.indexOf(it.k)%3; // forma + letra: legible sin depender del color
      ctx.fillStyle=col;ctx.strokeStyle='#1b1228';ctx.beginPath();if(i===0)ctx.arc(x,y,14,0,6.3);else if(i===1)ctx.roundRect(x-13,y-13,26,26,4);else{ctx.moveTo(x,y-17);ctx.lineTo(x+16,y);ctx.lineTo(x,y+17);ctx.lineTo(x-16,y);ctx.closePath();}
      ctx.fill();ctx.stroke();ctx.fillStyle=it.k==='weapon'?'#1b1228':'#fff';ctx.fillText(l,x,y+5);}
    const c0=Math.max(0,Math.floor(cx/T)),c1=Math.min(COLS-1,c0+27);
    if(data.set.cb)for(let r=12;r<15;r++)for(let c=c0;c<=c1;c++){const v=this.t[r*COLS+c];if(v!==2&&v!==3)continue;const x=c*T-cx,y=r*T; // modo daltónico: rayas en lava, X en pinchos
      ctx.save();ctx.beginPath();ctx.rect(x,y,T,T);ctx.clip();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();
      if(v===3){for(let k=-T;k<T;k+=10){ctx.moveTo(x+k,y+T);ctx.lineTo(x+k+T,y+6);}}else{ctx.moveTo(x+4,y+8);ctx.lineTo(x+T-4,y+T-4);ctx.moveTo(x+T-4,y+8);ctx.lineTo(x+4,y+T-4);}ctx.stroke();ctx.restore();}
    ctx.save();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.35)';for(const w of this.winds){const L2=w.x1-w.x0,s=Math.sign(w.f);if(w.x1-cx<0||w.x0-cx>960)continue;
      for(let i=0;i<8;i++){const xx=(((i*130+t*s*250)%L2)+L2)%L2+w.x0-cx,yy=90+(i*97)%300;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+s*24,yy);ctx.stroke();}}ctx.restore();
    ctx.textAlign='left';}
  // Meta temática: portal de piedra con resplandor y decoración propia de cada escenario.
  drawGoal(ctx,gx,t){if(gx<-220||gx>1180)return;const id=this.id,gy=13*T,H=150,Wd=84,glow=['#ffe9a0','#8aff9a','#ffb04a','#9ad8ff','#ff6a2a'][id-1],stone=['#8a8f9c','#5a4a30','#5a5668','#6a7a70','#4a2a22'][id-1];
    ctx.save();ctx.lineJoin='round';const g=ctx.createRadialGradient(gx,gy-H/2,5,gx,gy-H/2,110);g.addColorStop(0,glow);g.addColorStop(1,'rgba(255,255,255,0)');ctx.globalAlpha=.5+Math.sin(t*3)*.15;ctx.fillStyle=g;ctx.fillRect(gx-120,gy-H-60,240,H+80);ctx.globalAlpha=1;
    ctx.fillStyle=glow;ctx.beginPath();ctx.moveTo(gx-Wd/2+8,gy);ctx.lineTo(gx-Wd/2+8,gy-H+40);ctx.arc(gx,gy-H+40,Wd/2-8,Math.PI,0);ctx.lineTo(gx+Wd/2-8,gy);ctx.closePath();ctx.fill();
    const arch=()=>{ctx.beginPath();ctx.moveTo(gx-Wd/2,gy);ctx.lineTo(gx-Wd/2,gy-H+40);ctx.arc(gx,gy-H+40,Wd/2,Math.PI,0);ctx.lineTo(gx+Wd/2,gy);ctx.stroke();};
    ctx.strokeStyle='#1b1228';ctx.lineWidth=18;arch();ctx.strokeStyle=stone;ctx.lineWidth=11;arch();
    ctx.strokeStyle='#1b1228';ctx.lineWidth=3;for(let i=0;i<5;i++){const a=Math.PI+i*Math.PI/4,r1=Wd/2-6,r2=Wd/2+6;ctx.beginPath();ctx.moveTo(gx+Math.cos(a)*r1,gy-H+40+Math.sin(a)*r1);ctx.lineTo(gx+Math.cos(a)*r2,gy-H+40+Math.sin(a)*r2);ctx.stroke();}
    const flame=(x,y)=>{ctx.fillStyle='#5a3a1a';ctx.fillRect(x-3,y,6,26);ctx.fillStyle='#ff9a2f';ctx.beginPath();ctx.ellipse(x,y-4,7,11+Math.sin(t*12+x)*2,0,0,6.3);ctx.fill();ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.ellipse(x,y-2,3,6,0,0,6.3);ctx.fill();};
    if(id===1){flame(gx-Wd/2-18,gy-80);flame(gx+Wd/2+18,gy-80);ctx.fillStyle='#e8404f';ctx.beginPath();ctx.moveTo(gx-14,gy-H+14);ctx.lineTo(gx+14,gy-H+14);ctx.lineTo(gx+14,gy-H+54+Math.sin(t*4)*3);ctx.lineTo(gx,gy-H+44);ctx.lineTo(gx-14,gy-H+54-Math.sin(t*4)*3);ctx.closePath();ctx.fill();ctx.stroke();}
    else if(id===2){ctx.strokeStyle='#2e8a3e';ctx.lineWidth=5;for(const s of[-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(gx+s*(Wd/2+2),gy-H+30+i*20);ctx.quadraticCurveTo(gx+s*(Wd/2+16),gy-H+46+i*20,gx+s*(Wd/2-2),gy-H+58+i*20+Math.sin(t*2+i)*4);ctx.stroke();}}
    else if(id===3){ctx.strokeStyle='#5a3a1a';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(gx-Wd/2-10,gy);ctx.lineTo(gx-Wd/2-10,gy-H+30);ctx.lineTo(gx+Wd/2+10,gy-H+30);ctx.lineTo(gx+Wd/2+10,gy);ctx.stroke();ctx.fillStyle='#ffb04a';ctx.strokeStyle='#1b1228';ctx.lineWidth=3;ctx.beginPath();ctx.arc(gx,gy-H+10,8,0,6.3);ctx.fill();ctx.stroke();}
    else if(id===4){ctx.fillStyle='#bfefff';ctx.globalAlpha=.8;for(let i=0;i<4;i++){const a=t*1.5+i*1.6;ctx.beginPath();ctx.arc(gx+Math.cos(a)*(Wd/2+22),gy-H/2+Math.sin(a*1.3)*50,5,0,6.3);ctx.fill();}ctx.globalAlpha=1;}
    else{ctx.fillStyle='#ff9a2f';for(let i=0;i<6;i++){const k=(t*.8+i/6)%1;ctx.globalAlpha=1-k;ctx.beginPath();ctx.arc(gx+Math.sin(i*2.1)*40,gy-k*H,3,0,6.3);ctx.fill();}ctx.globalAlpha=1;ctx.fillStyle='#e8d6b0';ctx.strokeStyle='#1b1228';ctx.lineWidth=3;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(gx+s*(Wd/2),gy-H+26);ctx.lineTo(gx+s*(Wd/2+22),gy-H-10);ctx.lineTo(gx+s*(Wd/2-8),gy-H+14);ctx.closePath();ctx.fill();ctx.stroke();}}
    ctx.restore();}
  openDoors(c){for(const b of this.blocks.slice())if(b.k===8&&b.c===c)this.brk(b);}
  waveSpawns(a,w){return[0,1,2].map(i=>{const k=a.pool[Math.floor(Math.random()*a.pool.length)];return[k,(a.c0+4+i*4+(w%2)*2)*T,k==='bat'||k==='ghost'?8*T:13*T-HH[k]];});}
  lock(a){for(const c of[a.c0,a.c1])for(let r=6;r<13;r++){this.t[r*COLS+c]=8;this.blocks.push({c,r,k:8,used:false,arena:true});}}
  unlock(a){for(const b of this.blocks.slice())if(b.arena&&(b.c===a.c0||b.c===a.c1))this.brk(b);}
  ice(x,y){const c=Math.floor(x/T),r=Math.floor(y/T);return c>=0&&c<COLS&&r>=0&&r<ROWS&&this.t[r*COLS+c]===9;}
  haz(x,y,w,h){let m=0;for(let r=Math.floor(y/T);r<=Math.floor((y+h-1)/T);r++)for(let c=Math.floor(x/T);c<=Math.floor((x+w-1)/T);c++)if(r>=0&&r<ROWS&&c>=0&&c<COLS){const v=this.t[r*COLS+c];m=Math.max(m,v===2?1:v===3?2:0);}return m;}
  // Nivel 3: minas con pinchos, fosos y plataformas bajas.
  build3(){this.rect(0,13,COLS,2);for(const [a,b] of [[20,3],[52,4],[76,3]])for(let c=a;c<a+b;c++){this.set(c,13,0);this.set(c,14,0);}
    for(const [a,b] of [[14,3],[36,3],[62,3],[88,3]])for(let c=a;c<a+b;c++)this.set(c,12,2);
    for(const [c,r,w] of [[26,10,4],[32,8,3],[44,10,5],[56,9,3],[68,10,4],[82,10,4],[94,9,6]])this.rect(c,r,w,1);
    this.rect(0,0,1,13);this.rect(COLS-1,0,1,13);}
  // Nivel 4: estanque (agua = tile 4), ruinas y foso con plataformas que se hunden.
  build4(){this.rect(0,13,COLS,2);for(let c=30;c<49;c++){this.set(c,13,0);this.set(c,12,4);this.set(c,13,4);}for(let c=62;c<68;c++){this.set(c,13,0);this.set(c,14,0);}
    for(const [c,r,w,h] of [[14,9,1,4],[14,9,4,1],[22,10,4,1],[26,7,1,6],[52,10,4,1],[56,8,4,1],[72,9,5,1],[78,6,1,7],[84,10,4,1],[92,10,3,1],[97,10,6,1]])this.rect(c,r,w,h);
    this.rect(0,0,1,13);this.rect(COLS-1,0,1,13);}
  // Nivel 5: lagos de lava (tile 3) cruzados con plataformas móviles.
  build5(){this.rect(0,13,COLS,2);for(const [a,b] of [[22,12],[56,13]])for(let c=a;c<a+b;c++){this.set(c,13,3);this.set(c,14,3);}
    for(const [c,r,w] of [[14,10,4],[38,10,5],[44,7,4],[72,10,4],[80,8,4],[88,10,4],[96,10,6]])this.rect(c,r,w,1);
    this.rect(0,0,1,13);this.rect(COLS-1,0,1,13);}
  inWater(x,y){const c=Math.floor(x/T),r=Math.floor(y/T);return c>=0&&c<COLS&&r>=0&&r<ROWS&&this.t[r*COLS+c]===4;}
  // Plataformas móviles ('move') y que se hunden ('sink'); el Player las lee en update.
  update(dt,p){
    if(p){for(const r of this.rocks){if(r.st===0){r.sh=Math.abs(p.x-r.x)<220?(Math.random()-.5)*3:0;if(Math.abs(p.x+13-r.x)<70){r.st=1;r.vy=0;}}
      else if(r.st===1){r.vy+=1500*dt;r.y+=r.vy*dt;if(p.x<r.x+16&&p.x+p.w>r.x-16&&p.y<r.y+16&&p.y+p.h>r.y-16)p.hurt(1,r.x);if(r.y>13*T-16){r.st=2;r.tm=0;for(let i=0;i<8;i++)fx.emit(r.x,13*T,(Math.random()-.5)*300,-Math.random()*200,.5,4,'#9a8a7a',600);}}
      else{r.tm+=dt;if(r.tm>2.5){r.st=0;r.y=r.y0;}}}
      for(const g of this.geys){g.t-=dt;if(g.t<0){g.t=2.6;for(let i=-1;i<2;i++)this.shots.push([g.x,13*T,i*70,-520-Math.random()*80]);}}} // géiseres de lava
    for(const q of this.plats){q.dx=q.dy=0;
    if(q.type==='move'){q.t+=q.spd*dt;const nx=q.x0+Math.sin(q.t)*q.rng;q.dx=nx-q.x;q.x=nx;}
    else{if(q.on)q.tm+=dt;if(q.tm>.6){q.vy+=900*dt;const ny=q.y+q.vy*dt;q.dy=ny-q.y;q.y=ny;if(q.y>700){q.y=q.y0;q.vy=0;q.tm=0;q.dy=0;}}}q.on=false;}}
  build(){if(this.id>=4)return this['build'+this.id]();if(this.id===3)return this.build3();if(this.id===2)return this.build2();this.rect(0,13,COLS,2);
    for(const [a,b] of [[30,5],[70,4]])for(let c=a;c<a+b;c++){this.set(c,13,0);this.set(c,14,0);}
    this.rect(12,10,4,1);this.rect(18,8,3,1);this.rect(24,10,3,1);this.rect(40,10,5,1);this.rect(46,7,4,1);
    this.rect(58,5,1,8);this.rect(62,5,1,8);this.rect(58,5,12,1);this.rect(80,10,4,1);this.rect(88,8,4,1);this.rect(96,10,6,1);
    this.rect(0,0,1,13);this.rect(COLS-1,0,1,13);}
  extras(){this.coins=[];for(let c=6;c<104;c+=3){const pit=!this.solid(c,13);this.coins.push({x:c*T+18,y:(pit?8:11)*T,got:false});}
    this.hearts=[{x:47*T+18,y:7*T-30,got:false},{x:89*T+18,y:8*T-30,got:false}];const g=13*T;
    this.spawns=[['orc',20,g-44],['orc',38,g-44],['orc',52,g-44],['orc',78,g-44],['orc',98,g-44],['snake',10,g-18],['snake',44,g-18],['snake',84,g-18],['snake',100,g-18],['bat',26,8*T],['bat',66,9*T],['bat',90,8*T],['boss',100,g-72]].map(([t,c,y])=>[t,c*T,y]);
    if(this.id===2){this.hearts=[{x:42*T+18,y:10*T-30,got:false},{x:99*T+18,y:10*T-30,got:false}];
      this.spawns=[['spider',12,g-24],['spider',34,g-24],['orc',44,g-44],['spider',50,g-24],['bat',30,7*T],['bat',58,8*T],['bat',76,7*T],['orc',68,g-44],['spider',94,g-24],['queen',100,g-48]].map(([t,c,y])=>[t,c*T,y]);}
    this.torches=[];if(this.id===3){this.torches=[8,19,31,43,58,70,80,92,103];this.hearts=[{x:46*T+18,y:10*T-30,got:false},{x:96*T+18,y:9*T-30,got:false}];
      this.spawns=[['spider',10,g-24],['bat',18,8*T],['spider',24,g-24],['orc',30,g-44],['bat',40,7*T],['orc',46,g-44],['spider',58,g-24],['bat',66,8*T],['orc',72,g-44],['spider',84,g-24],['bat',90,7*T],['troll',100,g-100]].map(([t,c,y])=>[t,c*T,y]);}
    this.plats=[];this.water=[];const mv=(x,y,r)=>({x:x*T,x0:x*T,y,y0:y,w:108,h:14,type:'move',rng:r,spd:1.4,t:Math.random()*6,dx:0,dy:0,on:false}),sk=(x,y)=>({x:x*T,y,y0:y,w:72,h:14,type:'sink',tm:0,vy:0,dx:0,dy:0,on:false});
    if(this.id===4){this.water=[{c0:30,c1:48,r:12}];this.plats=[sk(34,10*T),sk(39.5,10*T),sk(45,10*T),sk(62.3,10*T),sk(65.6,10*T)];
      this.hearts=[{x:24*T+18,y:10*T-30,got:false},{x:99*T+18,y:10*T-30,got:false}];
      this.spawns=[['snake',10,g-18],['ghost',20,8*T],['orc',24,g-44],['snake',54,g-18],['ghost',58,7*T],['orc',70,g-44],['ghost',74,6*T],['snake',88,g-18],['ghost',92,8*T],['wraith',100,g-70]].map(([t,c,y])=>[t,c*T,y]);}
    if(this.id===5){this.plats=[mv(25,10*T,2*T),mv(31,9*T,2*T),mv(59,10*T,2*T),mv(63,9*T,2*T),mv(67,10*T,2*T)];
      this.hearts=[{x:40*T+18,y:10*T-30,got:false},{x:98*T+18,y:10*T-30,got:false}];
      this.spawns=[['orc',8,g-44],['bat',16,8*T],['orc',36,g-44],['snake',40,g-18],['bat',46,6*T],['orc',50,g-44],['bat',74,8*T],['orc',76,g-44],['spider',84,g-24],['snake',90,g-18],['dragon',100,8*T]].map(([t,c,y])=>[t,c*T,y]);}
    this.goal=106*T;this.cps=[100,1400,2200,3300];}
  drawItems(ctx,cx,t){this.drawDeco(ctx,cx,t);for(const c of this.coins)if(!c.got){const sx=c.x-cx;if(sx<-20||sx>980)continue;ctx.fillStyle='#f2c14e';ctx.strokeStyle='#7a4a0a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(sx,c.y+Math.sin(t*3+c.x)*3,Math.max(2,Math.abs(Math.cos(t*4+c.x))*10),10,0,0,6.3);ctx.fill();ctx.stroke();}
    for(const h of this.hearts)if(!h.got)heart(ctx,h.x-cx,h.y+Math.sin(t*3)*3,9,'#e8404f');
    this.drawGoal(ctx,this.goal-cx,t);}
  drawDeco(ctx,cx,t){this.drawObjs(ctx,cx,t);for(const q of this.plats){const x=q.x-cx;if(x<-120||x>980)continue;ctx.fillStyle=this.id===5?'#6a4a3a':'#7a7a6a';ctx.strokeStyle='#1b1228';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x,q.y,q.w,q.h,5);ctx.fill();ctx.stroke();}
    for(const w of this.water){const x=w.c0*T-cx,ww=(w.c1-w.c0+1)*T;if(x>960||x+ww<0)continue;ctx.fillStyle='rgba(60,130,150,.45)';ctx.fillRect(x,w.r*T+6,ww,2*T-6);ctx.strokeStyle='rgba(210,245,255,.8)';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<=ww;k+=12)ctx.lineTo(x+k,w.r*T+6+Math.sin(t*3+k*.05)*3);ctx.stroke();}for(const c of this.torches){const x=c*T+18-cx;if(x<-30||x>990)continue;ctx.fillStyle='#5a3a1a';ctx.fillRect(x-3,12*T-40,6,40);
      ctx.fillStyle='#ff9a2f';ctx.beginPath();ctx.ellipse(x,12*T-48,7,10+Math.sin(t*12+c)*2,0,0,6.3);ctx.fill();ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.ellipse(x,12*T-46,3,5,0,0,6.3);ctx.fill();}
    if(this.id===3)for(let c=12;c<104;c+=7){if(!this.solid(c,13))continue;const x=c*T+18-cx;if(x<-30||x>990)continue;ctx.fillStyle='#6fe6ff';ctx.strokeStyle='#1b1228';ctx.lineWidth=3;
      for(const [dx,h] of [[-8,26],[0,38],[9,22]]){ctx.beginPath();ctx.moveTo(x+dx-6,13*T);ctx.lineTo(x+dx,13*T-h);ctx.lineTo(x+dx+6,13*T);ctx.fill();ctx.stroke();}}}
  // Oscuridad: capa offscreen con "agujeros" de luz alrededor del jugador y las antorchas.
  drawDark(ctx,cx,t,p){if(this.id!==3)return;if(!this.dk){this.dk=document.createElement('canvas');this.dk.width=960;this.dk.height=540;}
    const d=this.dk.getContext('2d');d.globalCompositeOperation='source-over';d.clearRect(0,0,960,540);d.fillStyle='rgba(4,3,10,.9)';d.fillRect(0,0,960,540);d.globalCompositeOperation='destination-out';
    const lit=(x,y,r)=>{const g=d.createRadialGradient(x,y,8,x,y,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=g;d.fillRect(x-r,y-r,r*2,r*2);};
    lit(p.x+13-cx,p.y+22,130);for(const c of this.torches){const x=c*T+18-cx;if(x>-200&&x<1160)lit(x,12*T-30,170+Math.sin(t*9+c)*12);}ctx.drawImage(this.dk,0,0);}
  // Alarga el nivel: desplaza todo lo que hay a partir de CUT y rellena el hueco con segmentos procedurales (semilla fija por nivel).
  extend(){const sh=x=>x>=CUT*T?x+EXT*T:x;
    for(let r=0;r<ROWS;r++)for(let c=COLS-1;c>=CUT+EXT;c--)this.t[r*COLS+c]=this.t[r*COLS+c-EXT];
    for(let c=CUT;c<CUT+EXT;c++)for(let r=0;r<ROWS;r++)this.t[r*COLS+c]=r>=13?1:0;
    for(const o of this.coins.concat(this.hearts))o.x=sh(o.x);this.spawns.forEach(s=>s[1]=sh(s[1]));this.torches=this.torches.map(c=>c>=CUT?c+EXT:c);
    for(const q of this.plats){q.x=sh(q.x);if(q.x0!==undefined)q.x0=sh(q.x0);}for(const w of this.water)if(w.c0>=CUT){w.c0+=EXT;w.c1+=EXT;}
    this.goal=sh(this.goal);this.filler();{let j=0;for(let i=7;i<this.coins.length;i+=9){const c=this.coins.splice(i,1)[0];this.items.push({x:c.x,y:c.y,k:KINDS[j++%KINDS.length],got:false});}}this.rect(COLS-1,0,1,13);this.cps=[];for(let x=1400;x<this.goal-1600;x+=1500)this.cps.push(x);}
  filler(){let s=this.id*7919;const R=()=>(s=s*16807%2147483647)/2147483647,id=this.id,g=13*T,B=CUT+EXT;
    const pool=[['orc','snake','bat','archer','goblin','warg'],['spider','orc','bat','brute','warg','goblin'],['spider','bat','orc','brute','archer','golem'],['snake','ghost','orc','archer','goblin'],['orc','bat','spider','brute','archer','golem','warg']][id-1];
    const hh={orc:44,archer:44,brute:46,snake:18,spider:24,goblin:30,warg:32,golem:56};
    const sp=(col,n)=>{for(let i=0;i<n;i++){const k=pool[Math.floor(R()*pool.length)];this.spawns.push([k,(col+i*3)*T,k==='bat'?(7+Math.floor(R()*2))*T:k==='ghost'?8*T:g-hh[k]]);}};
    const coin=(c,r)=>this.coins.push({x:c*T+18,y:r*T,got:false});let c=CUT+3;
    while(c<B-14){const k=Math.floor(R()*9);
      if(id===3&&this.solid(c-3,13))this.torches.push(c-3);
      if(k===0){for(let i=0;i<3;i++){const r=[10,8,6][i];this.rect(c+i*4,r,3,1);coin(c+i*4+1,r-1);}if(R()<.35)this.hearts.push({x:(c+5)*T+18,y:7*T-30,got:false});sp(c+13,1);c+=15;}
      else if(k===1){const w=3+Math.floor(R()*3);for(let i=0;i<w;i++){const x=c+3+i;if(id===4){this.set(x,12,4);this.set(x,13,4);}else{this.set(x,13,id===5?3:0);this.set(x,14,id===5?3:0);}}
        if(id===4)this.water.push({c0:c+3,c1:c+2+w,r:12});if((id===1||id===3||id===5)&&w>=4){const rg=(w-2)*T/2;this.plats.push({x:(c+2.5)*T+rg,x0:(c+2.5)*T+rg,y:10*T,y0:10*T,w:108,h:14,type:'move',rng:rg,spd:1.3,t:Math.random()*6,dx:0,dy:0,on:false});}else this.rect(c+4,10,w-1,1); // plataforma móvil sobre el foso
        coin(c+4,9);sp(c+w+6,1);if(id===5)this.geys.push({x:(c+3+w/2)*T,t:Math.random()*2});this.springs.push({x:(c+1)*T,y:13*T-12,w:T,t:0});this.items.push({x:(c+3+Math.floor(w/2))*T+18,y:6*T,k:KINDS[Math.floor(R()*KINDS.length)],got:false});c+=w+9;}
      else if(k===2){for(let i=0;i<3;i++)this.set(c+4+i,12,2);if(id===3)this.rocks.push({x:(c+5)*T,y:20,y0:20,vy:0,st:0,tm:0});for(let i=0;i<4;i++)coin(c+3+i,9);sp(c+10,2);c+=14;}
      else if(k===3){this.rect(c+4,10,2,3);coin(c+4,8);sp(c+8,2);c+=13;}
      else if(k===6){// sala de combate: al entrar se cierran las puertas; 3 oleadas; al vencerlas se abren y hay recompensa
        this.arenas.push({c0:c+1,c1:c+16,st:0,wave:0,pool});for(let i=0;i<4;i++)coin(c+5+i*2,12);c+=19;}
      else if(k===7){// tramo de vagoneta / almadía: plataforma que va y viene sobre un foso largo
        for(let i=0;i<9;i++){const x=c+3+i;if(id===4){this.set(x,12,4);this.set(x,13,4);}else{this.set(x,13,id===5?3:0);this.set(x,14,id===5?3:0);}}
        if(id===4)this.water.push({c0:c+3,c1:c+11,r:12});this.plats.push({x:(c+6)*T,x0:(c+6)*T,y:11*T,y0:11*T,w:108,h:14,type:'move',rng:3*T,spd:1,t:0,dx:0,dy:0,on:false});
        for(let i=0;i<5;i++)coin(c+4+i,9);sp(c+15,1);c+=18;}
      else if(k===8){// pista de hielo: se resbala; al final hay pinchos
        if(id===5){sp(c+4,2);c+=14;}else{for(let i=0;i<12;i++)this.set(c+2+i,13,9);this.set(c+14,12,2);this.set(c+15,12,2);sp(c+6,2);c+=18;}}
      else if(k===5){// cámara secreta: la llave está en lo alto; la puerta (tile 8) se abre al tocarla con llave
        this.rect(c,11,2,1);this.rect(c+2,9,2,1);if(R()<.5)this.items.push({x:(c+3)*T+18,y:8*T+8,k:'key',got:false});else this.levers.push({x:(c+3)*T+18,y:9*T,c:c+6,on:false}); // llave o palancathis.rect(c+6,10,7,1);this.set(c+6,11,8);this.set(c+6,12,8);this.rect(c+12,11,1,2);
        for(let i=0;i<4;i++)coin(c+7+i,12);this.items.push({x:(c+10)*T+18,y:12*T+8,k:KINDS[Math.floor(R()*KINDS.length)],got:false});c+=15;}
      else{sp(c+3,3);for(let i=0;i<5;i++)coin(c+2+i,11);this.set(c+4,9,5);this.set(c+5,9,6);this.set(c+6,9,5);if(id===2||id===5)this.winds.push({x0:c*T,x1:(c+14)*T,f:id===2?-700:700});c+=14;}}}
  // Tiles precacheados una sola vez en un canvas offscreen.
  bake(){const c=document.createElement('canvas');c.width=COLS*T;c.height=ROWS*T;const x=c.getContext('2d');x.lineWidth=3;x.strokeStyle='#2a1a12';
    for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++)if(this.t[r*COLS+q]===1||this.t[r*COLS+q]===9){const ic=this.t[r*COLS+q]===9;
      x.fillStyle=ic?((r+q)%2?'#9fd6ea':'#8cc8e0'):(r+q)%2?this.th.d1:this.th.d2;x.fillRect(q*T,r*T,T,T);x.strokeRect(q*T+1.5,r*T+1.5,T-3,T-3);
      if(!this.solid(q,r-1)){x.fillStyle=ic?'#e8f8ff':this.th.grass;x.fillRect(q*T,r*T,T,11);x.strokeRect(q*T+1.5,r*T+1.5,T-3,11);}}
    for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++){const v=this.t[r*COLS+q],X=q*T,Y=r*T;// tiles de peligro: 2 pinchos, 3 lava
      if(v===2){x.fillStyle='#c9ced8';for(let k=0;k<3;k++){x.beginPath();x.moveTo(X+k*12,Y+T);x.lineTo(X+k*12+6,Y+8);x.lineTo(X+k*12+12,Y+T);x.fill();x.stroke();}}
      if(v===3){x.fillStyle='#ff5a1f';x.fillRect(X,Y+6,T,T-6);x.fillStyle='#ffc23a';x.fillRect(X,Y+6,T,6);}}
    return c;}
  // Parallax: capas repetibles (sin con periodos enteros => sin costuras).
  hills(i){const c=document.createElement('canvas');c.width=960;c.height=540;const x=c.getContext('2d');
    const col=this.th.hills[i],base=[300,360,420][i],amp=[60,50,40][i];
    x.fillStyle=col;x.beginPath();x.moveTo(0,540);
    for(let p=0;p<=960;p+=8)x.lineTo(p,base-amp*Math.sin(p/960*6.283*(i+1))-amp*.5*Math.sin(p/960*6.283*(2*i+5)));
    x.lineTo(960,540);x.fill();
    if(this.id===2&&i>=1){x.fillStyle=i==1?'#1a3a24':'#0f2a18';for(let k=0;k<6;k++)x.fillRect(k*160+20,0,38+i*10,540);}return c;}
  drawBack(ctx,cx,t){const g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,this.th.sky[0]);g.addColorStop(1,this.th.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,960,540);
    ctx.fillStyle=(this.id===2||this.id===4)?'rgba(210,235,210,.22)':'#fff';for(let i=0;i<5;i++){const x=((i*260-t*8-cx*.1)%1300+1300)%1300-170,y=60+i%3*45;
      ctx.beginPath();ctx.arc(x,y,24,0,6.3);ctx.arc(x+28,y-8,30,0,6.3);ctx.arc(x+58,y,22,0,6.3);ctx.fill();}
    [.2,.4,.6].forEach((s,i)=>{const o=-((cx*s)%960);ctx.drawImage(this.layers[i],o,0);ctx.drawImage(this.layers[i],o+960,0);});}
  drawTiles(ctx,cx){ctx.drawImage(this.cache,cx,0,960,540,0,0,960,540);}
}

export function heart(c,x,y,s,f){c.fillStyle=f;c.beginPath();c.moveTo(x,y+s);c.bezierCurveTo(x-s*1.6,y-s*.2,x-s*.6,y-s*1.3,x,y-s*.4);c.bezierCurveTo(x+s*.6,y-s*1.3,x+s*1.6,y-s*.2,x,y+s);c.fill();c.lineWidth=2.5;c.strokeStyle='#1b1228';c.stroke();}
