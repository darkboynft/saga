import {T,EXT} from './levels.js';
export const DIFF={hp:1,spd:1,dmg:1}; // lo fija la dificultad elegida
import {fx} from './particles.js';
import {audio} from './audio.js';
const D={goblin:{hp:2,w:26,h:30,spd:90},warg:{hp:4,w:54,h:32,spd:50},golem:{hp:10,w:46,h:56,spd:35},archer:{hp:2,w:30,h:44,spd:50},brute:{hp:6,w:34,h:46,spd:40},boss:{hp:20,w:52,h:72,spd:60,name:'Capitán Orco'},spider:{hp:2,w:36,h:24,spd:100},ghost:{hp:2,w:30,h:36,spd:55},wraith:{hp:28,w:50,h:70,spd:60,name:'Señor Espectral'},dragon:{hp:40,w:120,h:70,spd:60,name:'Gran Dragón'},troll:{hp:30,w:60,h:100,spd:50,name:'Troll de las Cavernas'},queen:{hp:24,w:64,h:48,spd:60,name:'Araña Reina'},orc:{hp:3,w:30,h:44,spd:60},snake:{hp:2,w:34,h:18,spd:45},bat:{hp:1,w:28,h:20,spd:80}};
const sol=(L,x,y)=>L.solid(Math.floor(x/T),Math.floor(y/T));
// IA: orco = patrulla y persigue, serpiente = patrulla, murciélago = vuelo senoidal.
export class Enemy{
  constructor(type,x,y){Object.assign(this,D[type],{type,x,y,hx:x,by:y,alive:true,hurtT:0,dyingT:0,t:Math.random()*6,face:-1,dmg:D[type].name||type==='golem'?2:1,boss:!!D[type].name});this.hp=Math.ceil(this.hp*DIFF.hp);this.max=this.hp;if(!this.boss)this.dmg=Math.ceil(this.dmg*DIFF.dmg);}
  update(dt,L,p){this.t+=dt;this.hurtT-=dt;
    this.vo=(this.vo||0)-dt;if(this.vo<=0&&Math.abs(p.x-this.x)<380&&this.dyingT<=0){this.vo=2.5+Math.random()*3.5;audio.sfx('e_'+this.type,this.x);} // cada criatura tiene su voz
    if(this.warn&&!this._w){this._w=1;audio.sfx('alert',this.x);}else if(!this.warn)this._w=0;
    if(this.dyingT>0){this.dyingT-=dt;if(this.dyingT<=0)this.alive=false;return;}
    if(this.type==='bat'){this.x=this.hx+Math.sin(this.t*1.2)*120;this.y=this.by+Math.sin(this.t*3)*30;this.face=Math.cos(this.t*1.2)>0?1:-1;return;}
    if(this.type==='boss'){// patrón: acercarse -> aviso (parpadeo rojo) -> embestida; más rápido con poca vida
      this.ph=(this.ph||0)+dt;const c=this.ph%3.4,rage=this.hp<this.max/2?1.4:1,d=Math.sign(p.x-this.x)||1;
      const mv=v=>{const nx=this.x+v*dt,ex=v>0?nx+this.w:nx;if(!sol(L,ex,this.y+this.h-4)&&sol(L,ex,this.y+this.h+6))this.x=nx;};
      this.warn=c>=2&&c<2.6;if(c<2){this.face=d;mv(d*60*rage);}else if(c<2.6){this.face=d;this.cd=d;}else mv(this.cd*340*rage);return;}
    if(this.type==='ghost'){const dx=p.x-this.x,dy=p.y-this.y,dd=Math.hypot(dx,dy);if(dd<420&&dd>1){this.x+=dx/dd*this.spd*dt;this.y+=dy/dd*this.spd*dt;this.face=dx>0?1:-1;}else this.y=this.by+Math.sin(this.t*2)*20;return;}
    if(this.type==='wraith'){// persigue -> aviso -> 3 proyectiles espectrales -> se desvanece y se teletransporta
      this.ph=(this.ph||0)+dt;const c=this.ph%4,d=Math.sign(p.x-this.x)||1;this.y=this.by+Math.sin(this.t*2)*14;this.face=d;this.warn=c>=1.4&&c<2;this.fade=c>=2.6&&c<3.2;
      if(c<1.4)this.x+=d*60*dt;if(c<1){this.fired=false;this.tp=false;}
      if(c>=2&&!this.fired){this.fired=true;for(let i=-1;i<2;i++){const a=Math.atan2(p.y+20-this.y-30,p.x-this.x)+i*.25;eshoot(this.x+25,this.y+30,Math.cos(a)*240,Math.sin(a)*240,'ecto',1);}}
      if(c>=3.2&&!this.tp){this.tp=true;this.x=p.x+(Math.random()<.5?-1:1)*260;}this.x=Math.max((94+EXT)*T,Math.min((104+EXT)*T,this.x));return;}
    if(this.type==='dragon'){// 3 fases según la vida: más rápido, más bolas de fuego y picados
      this.ph=(this.ph||0)+dt;const ph=this.hp>this.max*2/3?1:this.hp>this.max/3?2:3;if(ph!==this.lph){if(this.lph){this.quake=1;audio.sfx('roar',this.x);}this.lph=ph;}
      const sp=[1,1.4,1.9][ph-1],dive=ph===3&&(this.ph%6)>4.2;this.x=(100+EXT)*T-this.w/2+Math.sin(this.ph*.8*sp)*4*T;this.y=this.by+Math.sin(this.ph*1.7)*30+(dive?90:0);this.face=p.x>this.x+60?1:-1;
      const iv=[2.2,1.6,1.1][ph-1];this.fi=(this.fi||0)+dt;this.warn=this.fi>iv-.4;
      if(this.fi>iv){this.fi=0;const n=[1,3,5][ph-1],a=Math.atan2(p.y+20-this.y-35,p.x-this.x-60);for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.22;eshoot(this.x+60,this.y+35,Math.cos(aa)*270,Math.sin(aa)*270,'fire',1);}}return;}
    if(this.type==='troll'){// camina -> levanta la maza (aviso) -> golpe al suelo con onda de choque (esquívala saltando)
      this.ph=(this.ph||0)+dt;const c=this.ph%3.4,rage=this.hp<this.max/2?1.5:1,d=Math.sign(p.x-this.x)||1;this.warn=c>=1.5&&c<2.1;
      if(c<1.5){this.face=d;const nx=this.x+d*50*rage*dt,ex=d>0?nx+this.w:nx;if(!sol(L,ex,this.y+this.h-4))this.x=nx;this.slam=false;}
      else if(c>=2.1&&!this.slam){this.slam=true;this.quake=1;audio.sfx('slam',this.x);for(let i=0;i<14;i++)fx.emit(this.x+this.w/2,this.y+this.h,(Math.random()-.5)*500,-Math.random()*200,.5,5,'#9a8a7a',500);
        if(p.ground&&Math.abs(p.x+13-this.x-this.w/2)<200)p.hurt(2,this.x+this.w/2);}
      return;}
    if(this.type==='queen'){// patrón: acecho -> aviso -> salto en arco sobre el jugador
      this.ph=(this.ph||0)+dt;const c=this.ph%3.6,rage=this.hp<this.max/2?1.4:1,d=Math.sign(p.x-this.x)||1;
      const mv=v=>{const nx=this.x+v*dt,ex=v>0?nx+this.w:nx;if(!sol(L,ex,this.by+this.h-4))this.x=nx;};
      this.warn=c>=1.6&&c<2.2;if(c<1.6){this.face=d;this.y=this.by;mv(d*70*rage);}else if(c<2.2){this.face=d;this.cd=d;this.y=this.by;}
      else if(c<3.2){mv(this.cd*320*rage);this.y=this.by-Math.sin((c-2.2)*Math.PI)*140;}else this.y=this.by;return;}
    const mvx=v=>{const nx=this.x+v*dt,ex=v>0?nx+this.w:nx;if(sol(L,ex,this.by+this.h-4)||!sol(L,ex,this.by+this.h+6))return false;this.x=nx;return true;};
    if(this.type==='goblin'){this.hop=(this.hop||0)+dt;const c=this.hop%1.8;if(!mvx(this.face*this.spd))this.face=-this.face;this.y=this.by-(c>1.2?Math.sin((c-1.2)/.6*Math.PI)*46:0);return;} // trasgo: corre a saltitos
    if(this.type==='golem'){if(!mvx(this.face*this.spd))this.face=-this.face;return;}
    if(this.type==='warg'){const dx=p.x-this.x;this.ph=(this.ph||0)+dt;this.cs=this.cs||0; // huargo: patrulla, avisa, embiste, descansa
      if(this.cs===0){if(!mvx(this.face*this.spd))this.face=-this.face;if(Math.abs(dx)<320&&Math.abs(p.y-this.y)<70){this.cs=1;this.ph=0;this.face=dx>0?1:-1;}}
      else if(this.cs===1){this.warn=true;if(this.ph>.5){this.cs=2;this.ph=0;this.warn=false;}}
      else if(this.cs===2){if(!mvx(this.face*290)||this.ph>.9){this.cs=3;this.ph=0;}}else if(this.ph>1)this.cs=0;return;}
    if(this.type==='archer'){this.fi=(this.fi||0)+dt;const dx=p.x-this.x;if(Math.abs(dx)<420&&Math.abs(p.y-this.y)<90){this.face=dx>0?1:-1;if(this.fi>2){this.fi=0;eshoot(this.x+15,this.y+18,this.face*340,0,'arrow',1);}this.warn=this.fi>1.5;return;}this.warn=false;}
    const chase=(this.type==='orc'||this.type==='brute')&&Math.abs(p.x-this.x)<260&&Math.abs(p.y-this.y)<70,d=chase?(Math.sign(p.x-this.x)||1):this.face;this.face=d;
    const nx=this.x+d*this.spd*(chase?2:1)*dt,ex=d>0?nx+this.w:nx;
    if(sol(L,ex,this.y+this.h-4)||!sol(L,ex,this.y+this.h+6)){if(!chase)this.face=-d;}else this.x=nx;}
  hurt(d,dir){if(this.hurtT>0||this.dyingT>0)return false;
    if(this.type==='brute'&&dir===-this.face){this.hurtT=.15;for(let i=0;i<5;i++)fx.emit(this.x+this.w/2,this.y+20,dir*-150,-Math.random()*100,.3,2,'#ccd');return false;} // el escudo bloquea ataques frontales (pisotón o espalda sí)
    this.hp-=d;this.hurtT=.25;audio.sfx('ehit',this.x);this.x+=dir*12;
    for(let i=0;i<8;i++)fx.emit(this.x+this.w/2,this.y+this.h/2,(Math.random()-.5)*300,-Math.random()*200,.4,3,'#ffe9a0');
    if(this.hp<=0){this.dyingT=.4;audio.sfx('edie',this.x);}return true;}
  draw(ctx,cx){const sx=this.x+this.w/2-cx;if(sx<-60||sx>1020)return;const f=this.hurtT>0||(this.warn&&Math.floor(this.t*12)%2===0),k=this.dyingT>0?this.dyingT/.4:1;
    ctx.save();ctx.translate(sx,this.y+this.h);const S=this.type==='boss'?1.6:this.type==='queen'?1.8:this.type==='troll'?1.2:1;const br=1+Math.sin(this.t*(this.cs===2?22:6))*.035,wu=this.warn?1:0;if(this.dyingT>0){ctx.rotate(this.face*(1-k)*1.6);ctx.globalAlpha=k;}ctx.scale(this.face*S*(wu?1.1:2-br),S*(wu?.9:br)); // respiración, anticipación al atacar y muerte con giro
    ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#1b1228';
    const C=(a)=>f?'#fff':a,w=Math.sin(this.t*10);
    if(this.type==='orc'||this.type==='boss'||this.type==='archer'||this.type==='brute'){
      const arch=this.type==='archer',bru=this.type==='brute',skin=C(arch?'#7a9a3a':bru?'#4f7a2a':'#5f9a34'),arm=C(bru?'#6a6f7c':arch?'#6a4a2a':'#7a5a3a'),sw=Math.sin(this.t*10),ol='#1b1228';ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle=ol;
      for(const s of[-1,1]){ctx.fillStyle=C('#3a2a1a');ctx.beginPath();ctx.roundRect(s*8-6,-14+(s*sw>0?-2:0),12,14,3);ctx.fill();ctx.stroke();ctx.fillStyle=C('#2a1a0e');ctx.fillRect(s*8-7,-3,15,4);} // botas
      ctx.fillStyle=skin;ctx.beginPath();ctx.roundRect(-15,-36,30,26,7);ctx.fill();ctx.stroke();ctx.fillStyle=arm;ctx.beginPath();ctx.roundRect(-13,-34,26,18,5);ctx.fill();ctx.stroke(); // torso y armadura
      ctx.beginPath();ctx.moveTo(-13,-34);ctx.lineTo(13,-18);ctx.stroke();ctx.fillStyle=C('#2a1a0e');ctx.fillRect(-15,-19,30,6);ctx.fillStyle='#caa24a';ctx.fillRect(-3,-19,6,6);
      for(const s of[-1,1]){ctx.fillStyle=C('#8a8f9c');ctx.beginPath();ctx.arc(s*15,-34,7,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#e8e0c8';ctx.beginPath();ctx.moveTo(s*15-3,-38);ctx.lineTo(s*15+s*2,-48);ctx.lineTo(s*15+4,-38);ctx.fill();} // hombreras con pinchos
      ctx.fillStyle=skin;ctx.beginPath();ctx.arc(3,-45,13,0,6.3);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-8,-50);ctx.lineTo(-20,-56+sw*2);ctx.lineTo(-9,-42);ctx.fill();ctx.stroke();
      ctx.fillStyle=C('#e8d84a');ctx.beginPath();ctx.ellipse(9,-47,4,3.5,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#c22';ctx.beginPath();ctx.arc(10,-47,1.6,0,6.3);ctx.fill();
      ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(3,-53);ctx.lineTo(14,-49);ctx.stroke();ctx.lineWidth=3;ctx.fillStyle='#f4ecd0';for(const dx of[5,11]){ctx.beginPath();ctx.moveTo(dx,-39);ctx.lineTo(dx+2,-32);ctx.lineTo(dx+4,-39);ctx.fill();ctx.stroke();} // ceño y colmillos
      if(bru||this.type==='boss'){ctx.fillStyle=C('#8a8f9c');ctx.beginPath();ctx.arc(3,-49,14,3.2,6.2);ctx.fill();ctx.stroke();ctx.fillStyle='#caa24a';ctx.fillRect(2,-64,3,6);}
      else if(arch){ctx.fillStyle=C('#6a2a1a');ctx.beginPath();ctx.arc(3,-49,14,3.2,6.2);ctx.fill();ctx.stroke();}
      else{ctx.fillStyle=C('#2a1a0e');ctx.beginPath();ctx.moveTo(-8,-54);ctx.lineTo(0,-60);ctx.lineTo(6,-54);ctx.fill();}
      if(arch){ctx.strokeStyle='#6b3a14';ctx.lineWidth=4;ctx.beginPath();ctx.arc(4,-26,16,-1.3,1.3);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(4+16*Math.cos(-1.3),-26+16*Math.sin(-1.3));ctx.lineTo(20-(this.warn?8:0),-26);ctx.lineTo(4+16*Math.cos(1.3),-26+16*Math.sin(1.3));ctx.stroke();ctx.strokeStyle=ol;}
      else if(bru){ctx.fillStyle=C('#8a8f9c');ctx.beginPath();ctx.roundRect(12,-46,14,38,5);ctx.fill();ctx.stroke();ctx.fillStyle='#caa24a';ctx.beginPath();ctx.arc(19,-27,4,0,6.3);ctx.fill();}
      else{ctx.strokeStyle='#5a3a1a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(10,-6);ctx.lineTo(24,-60);ctx.stroke();ctx.strokeStyle=ol;ctx.fillStyle='#cfd6e0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(24,-70);ctx.lineTo(19,-58);ctx.lineTo(29,-58);ctx.closePath();ctx.fill();ctx.stroke();}
      ctx.fillStyle=skin;ctx.strokeStyle=ol;ctx.lineWidth=3;ctx.beginPath();ctx.arc(17,-27,4.5,0,6.3);ctx.fill();ctx.stroke();}
    else if(this.type==='snake'){ctx.lineWidth=3;ctx.lineJoin='round';const u=this.t*6;
      for(let i=6;i>=0;i--){const x0=-22+i*7,y0=-8+Math.sin(u+i*.9)*4,r=7-i*.3;ctx.fillStyle=C(i%2?'#5aa83a':'#7ac24a');ctx.beginPath();ctx.arc(x0,y0,r,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=C('#d8e88a');ctx.beginPath();ctx.arc(x0,y0+2,2,0,6.3);ctx.fill();}
      const hx=24,hy=-10+Math.sin(u+5.4)*4;ctx.fillStyle=C('#7ac24a');ctx.beginPath();ctx.ellipse(hx,hy,10,7.5,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#ffe34a';ctx.beginPath();ctx.ellipse(hx+3,hy-3,3.2,3.6,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#1b1228';ctx.fillRect(hx+3,hy-5,1.8,5);
      ctx.strokeStyle='#e22';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(hx+10,hy+1);ctx.lineTo(hx+18,hy+1);ctx.lineTo(hx+22,hy-2);ctx.moveTo(hx+18,hy+1);ctx.lineTo(hx+22,hy+4);ctx.stroke();}
    else if(this.type==='bat'){ctx.translate(0,-12);const fl=Math.sin(this.t*16);ctx.lineWidth=3;ctx.lineJoin='round';
      for(const s of[-1,1]){ctx.fillStyle=C('#5a3a7a');ctx.beginPath();ctx.moveTo(s*4,-2);ctx.quadraticCurveTo(s*18,-18-fl*10,s*32,-6-fl*14);ctx.lineTo(s*26,-fl*6);ctx.lineTo(s*20,4-fl*3);ctx.lineTo(s*13,2);ctx.lineTo(s*8,8);ctx.closePath();ctx.fill();ctx.stroke();}
      ctx.fillStyle=C('#4a2a6a');ctx.beginPath();ctx.ellipse(0,2,8,11,0,0,6.3);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-6,-6);ctx.lineTo(-8,-16);ctx.lineTo(-1,-9);ctx.moveTo(6,-6);ctx.lineTo(8,-16);ctx.lineTo(1,-9);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-3,-1,3,0,6.3);ctx.arc(3,-1,3,0,6.3);ctx.fill();ctx.fillStyle='#e22';ctx.beginPath();ctx.arc(-3,-1,1.4,0,6.3);ctx.arc(3,-1,1.4,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-3,5,2,4);ctx.fillRect(1,5,2,4);}
    else if(this.type==='spider'||this.type==='queen'){ctx.lineWidth=3;ctx.lineJoin='round';const l=Math.sin(this.t*14),q=this.type==='queen';
      for(const i of[-1,-.33,.33,1])for(const s of[-1,1]){ctx.strokeStyle='#1b1228';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(i*8,-12);ctx.lineTo(i*8+s*13,-27+l*i*4);ctx.lineTo(i*8+s*24,0);ctx.stroke();ctx.strokeStyle=q?'#4a1a5a':'#2a2a3a';ctx.lineWidth=2;ctx.stroke();}
      ctx.strokeStyle='#1b1228';ctx.lineWidth=3;ctx.fillStyle=C(q?'#7a2a8a':'#3a2a4a');ctx.beginPath();ctx.ellipse(-8,-14,15,12,0,0,6.3);ctx.fill();ctx.stroke();
      ctx.fillStyle=C(q?'#e8c040':'#c84a4a');ctx.beginPath();ctx.moveTo(-14,-14);ctx.lineTo(-8,-22);ctx.lineTo(-2,-14);ctx.lineTo(-8,-6);ctx.closePath();ctx.fill();
      ctx.fillStyle=C(q?'#6a2a7a':'#3a2a4a');ctx.beginPath();ctx.ellipse(10,-15,10,9,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#e22';for(const [dx,dy,r] of[[12,-20,2.6],[7,-21,2],[16,-17,2],[9,-16,1.6]]){ctx.beginPath();ctx.arc(dx,dy,r,0,6.3);ctx.fill();}
      ctx.strokeStyle='#e8e0c8';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(16,-11);ctx.lineTo(18,-5);ctx.moveTo(12,-10);ctx.lineTo(13,-4);ctx.stroke();
      if(q){ctx.fillStyle='#f2c14e';ctx.strokeStyle='#1b1228';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(4,-23);ctx.lineTo(6,-33);ctx.lineTo(10,-26);ctx.lineTo(14,-33);ctx.lineTo(16,-23);ctx.closePath();ctx.fill();ctx.stroke();}}
    else if(this.type==='orc_old'){ctx.fillStyle=C('#4a3a2a');for(const s of[-1,1]){ctx.fillRect(s*7-4,-12,8,12+w*s*3);ctx.strokeRect(s*7-4,-12,8,12+w*s*3);}
      ctx.fillStyle=C('#5a8a2f');ctx.beginPath();ctx.roundRect(-14,-32,28,24,6);ctx.fill();ctx.stroke();
      ctx.fillStyle=C('#6fae3a');ctx.beginPath();ctx.arc(2,-40,13,0,6.3);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(8,-33);ctx.lineTo(12,-42);ctx.lineTo(14,-32);ctx.fill();ctx.fillStyle='#d22';ctx.beginPath();ctx.arc(7,-43,2.5,0,6.3);ctx.fill();
      ctx.strokeStyle='#5a3a1a';ctx.beginPath();ctx.moveTo(14,-8);ctx.lineTo(22,-52);ctx.stroke();}
    else if(this.type==='goblin'){ctx.fillStyle=C('#7ab83a');ctx.lineWidth=3;for(const s of[-1,1]){ctx.fillRect(s*5-3,-9,6,9+w*s*2);ctx.strokeRect(s*5-3,-9,6,9+w*s*2);}ctx.beginPath();ctx.roundRect(-9,-20,18,13,4);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(2,-26,9,0,6.3);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-5,-30);ctx.lineTo(-17,-38);ctx.lineTo(-6,-24);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(9,-30);ctx.lineTo(18,-39);ctx.lineTo(9,-23);ctx.fill();ctx.stroke();ctx.fillStyle='#ff0';ctx.fillRect(4,-29,3,3);ctx.fillStyle='#fff';ctx.fillRect(3,-21,2,3);}
    else if(this.type==='warg'){ctx.fillStyle=C('#5a5a64');ctx.lineWidth=3;for(const s of[-1,1,-.4,.4]){ctx.fillRect(s*16-3,-12,6,12+w*s*3);ctx.strokeRect(s*16-3,-12,6,12+w*s*3);}ctx.beginPath();ctx.ellipse(0,-20,24,11,0,0,6.3);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(18,-30);ctx.lineTo(36,-22);ctx.lineTo(30,-12);ctx.lineTo(16,-14);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(20,-30);ctx.lineTo(22,-38);ctx.lineTo(26,-29);ctx.fill();
      ctx.fillStyle=this.warn?'#f33':'#ffd23a';ctx.fillRect(25,-26,4,3);ctx.fillStyle='#fff';ctx.fillRect(32,-17,3,5);}
    else if(this.type==='golem'){ctx.fillStyle=C('#8a8f9c');ctx.lineWidth=4;for(const s of[-1,1]){ctx.fillRect(s*12-7,-16,14,16);ctx.strokeRect(s*12-7,-16,14,16);ctx.fillRect(s*24-5,-44,10,26);ctx.strokeRect(s*24-5,-44,10,26);}
      ctx.beginPath();ctx.roundRect(-18,-46,36,32,6);ctx.fill();ctx.stroke();ctx.fillRect(-9,-58,18,14);ctx.strokeRect(-9,-58,18,14);ctx.fillStyle='#6fd6ff';ctx.fillRect(-4,-54,3,4);ctx.fillRect(3,-54,3,4);ctx.strokeStyle='#5a5f6c';ctx.beginPath();ctx.moveTo(-10,-40);ctx.lineTo(-2,-30);ctx.moveTo(8,-42);ctx.lineTo(12,-32);ctx.stroke();}
    else if(this.type==='ghost'){ctx.globalAlpha=.75;ctx.fillStyle=C('#e8f0ff');ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-22,14,Math.PI,0);ctx.lineTo(14,-4);ctx.lineTo(7,-9);ctx.lineTo(0,-2);ctx.lineTo(-7,-9);ctx.lineTo(-14,-4);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#1b1228';ctx.beginPath();ctx.ellipse(-5,-24,2.5,4,0,0,6.3);ctx.ellipse(5,-24,2.5,4,0,0,6.3);ctx.fill();}
    else if(this.type==='wraith'){if(this.fade)ctx.globalAlpha=.3;ctx.fillStyle=C('#3a2a5a');ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(-18,-50);ctx.arc(0,-56,16,Math.PI,0);ctx.lineTo(24,0);ctx.lineTo(12,-8);ctx.lineTo(0,0);ctx.lineTo(-12,-8);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#7ff';ctx.fillRect(-6,-58,4,5);ctx.fillRect(3,-58,4,5);}
    else if(this.type==='dragon'){ctx.lineWidth=4;const fl=Math.sin(this.t*8)*22;ctx.fillStyle=C('#a83228');
      ctx.beginPath();ctx.moveTo(-10,-45);ctx.lineTo(-40,-95-fl);ctx.lineTo(-60,-40);ctx.lineTo(-25,-30);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-40,-35);ctx.lineTo(-95,-20);ctx.lineTo(-45,-48);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.ellipse(0,-35,50,26,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=C('#e8c070');ctx.beginPath();ctx.ellipse(8,-24,32,12,0,0,6.3);ctx.fill();
      ctx.fillStyle=C('#a83228');ctx.beginPath();ctx.arc(52,-48,18,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.moveTo(48,-66);ctx.lineTo(54,-84);ctx.lineTo(60,-64);ctx.fill();
      ctx.fillStyle=this.warn?'#ff9a2f':'#ff0';ctx.fillRect(58,-54,5,5);if(this.warn){ctx.fillStyle='#ff9a2f';ctx.beginPath();ctx.arc(70,-42,7,0,6.3);ctx.fill();}}
    else if(this.type==='troll'){ctx.lineWidth=4;ctx.fillStyle=C('#6b7a5a');for(const s of[-1,1]){ctx.fillRect(s*14-8,-26,16,26);ctx.strokeRect(s*14-8,-26,16,26);}
      ctx.beginPath();ctx.roundRect(-26,-68,52,44,12);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(6,-78,15,0,6.3);ctx.fill();ctx.stroke();
      ctx.fillStyle='#ff5';ctx.fillRect(10,-84,4,4);ctx.fillStyle='#fff';ctx.fillRect(12,-70,4,7);
      ctx.save();ctx.translate(24,-60);ctx.rotate(this.warn?-2.5:.4);ctx.fillStyle=C('#6b7a5a');ctx.beginPath();ctx.roundRect(-6,0,12,36,5);ctx.fill();ctx.stroke();
      ctx.fillStyle=C('#5a3a1a');ctx.beginPath();ctx.roundRect(-9,30,18,34,6);ctx.fill();ctx.stroke();ctx.restore();}
    else if(this.type==='spider'||this.type==='queen'){ctx.lineWidth=3;const l=Math.sin(this.t*14);
      for(const i of[-1,-.33,.33,1])for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(i*8,-12);ctx.lineTo(i*8+s*16,-24+l*i*3);ctx.lineTo(i*8+s*22,0);ctx.stroke();}
      ctx.fillStyle=C(this.type==='queen'?'#6a2a7a':'#3a2a4a');ctx.beginPath();ctx.ellipse(-3,-13,16,11,0,0,6.3);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(12,-16,7,0,6.3);ctx.fill();ctx.stroke();
      ctx.fillStyle='#e22';ctx.fillRect(13,-20,3,3);ctx.fillRect(13,-14,3,3);
      if(this.type==='queen'){ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.moveTo(6,-22);ctx.lineTo(9,-32);ctx.lineTo(13,-24);ctx.lineTo(17,-32);ctx.lineTo(18,-22);ctx.fill();ctx.stroke();}}
    else if(this.type==='snake'){ctx.fillStyle=C('#7ac24a');ctx.beginPath();ctx.ellipse(0,-9,17,8,0,0,6.3);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.arc(14,-14+w*2,8,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#d22';ctx.fillRect(21,-14,7,2);ctx.fillStyle='#000';ctx.fillRect(15,-17+w*2,3,3);}
    else{ctx.translate(0,-10);ctx.fillStyle=C('#4a3a6a');const fl=Math.sin(this.t*16)*10;
      for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(s*26,-8-fl);ctx.lineTo(s*14,8);ctx.fill();ctx.stroke();}
      ctx.beginPath();ctx.ellipse(0,0,9,10,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle='#ff5';ctx.fillRect(1,-3,3,3);}
    
    
    ctx.restore();}
}
// Pool de proyectiles (flechas, dagas, ondas de energía).
export const shots=Array.from({length:40},()=>({a:false}));
export function shoot(x,y,vx,vy,dmg,life,type){for(const s of shots)if(!s.a){Object.assign(s,{a:true,x,y,vx,vy,dmg,life,type});return;}}
export function updateShots(dt,L,en,pop){for(const s of shots)if(s.a){s.life-=dt;if(s.type==='arrow')s.vy+=(Math.abs(s.vx)>0?250:0)*dt;
  s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.life<=0||sol(L,s.x,s.y)){s.a=false;continue;}
  for(const e of en)if(e.alive&&e.dyingT<=0&&s.x>e.x&&s.x<e.x+e.w&&s.y>e.y&&s.y<e.y+e.h&&e.hurt(s.dmg,Math.sign(s.vx))){pop(e,s.dmg);if(s.type!=='wave'){s.a=false;break;}}}}
export function drawShots(ctx,cx){for(const s of shots)if(s.a){ctx.save();ctx.translate(s.x-cx,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));ctx.lineWidth=3;ctx.strokeStyle='#1b1228';
  if(s.type==='wave'){ctx.fillStyle='#bfe6ff';ctx.beginPath();ctx.arc(0,0,26,-1.2,1.2);ctx.arc(-10,0,26,1.2,-1.2,true);ctx.fill();ctx.stroke();}
  else{ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(8,0);ctx.stroke();ctx.fillStyle=s.type==='dagger'?'#dde':'#fff';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(6,-5);ctx.lineTo(6,5);ctx.fill();}
  ctx.restore();}}

// Proyectiles enemigos (bolas de fuego del dragón, ectoplasma del espectro) que dañan al jugador.
export const eshots=Array.from({length:30},()=>({a:false}));
export function eshoot(x,y,vx,vy,type,dmg,g=0){audio.sfx(type==='fire'?'fire':type==='arrow'?'bow':'ecto',x);for(const s of eshots)if(!s.a){Object.assign(s,{a:true,x,y,vx,vy,type,dmg,g,life:4});return;}}
export function updateEShots(dt,L,p){for(const s of eshots)if(s.a){s.life-=dt;s.vy+=(s.g||0)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.life<=0||sol(L,s.x,s.y)){s.a=false;continue;}
  if(s.x>p.x&&s.x<p.x+p.w&&s.y>p.y&&s.y<p.y+p.h){p.hurt(s.dmg,s.x);s.a=false;}}}
export function drawEShots(ctx,cx){for(const s of eshots)if(s.a){const f=s.type==='fire';ctx.fillStyle=f?'#ff7a1f':s.type==='arrow'?'#d8d0c0':'#9a6aff';ctx.strokeStyle='#1b1228';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x-cx,s.y,s.type==='arrow'?5:9,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=f?'#ffe27a':'#e0d0ff';ctx.beginPath();ctx.arc(s.x-cx,s.y,4,0,6.3);ctx.fill();}}
