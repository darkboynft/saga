import {T} from './levels.js';
import {fx} from './particles.js';
import {audio} from './audio.js';
import {ALT} from './characters.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// Un solo Player parametrizado por el héroe elegido (ver characters.js).
export class Player{
  constructor(x,y,c){this.c=c;this.x=x;this.y=y;this.w=26;this.h=44;this.vx=0;this.vy=0;this.face=1;this.ground=false;this.coyote=0;this.jbuf=0;this.abuf=0;
    this.jumps=0;this.cut=false;this.wall=0;this.atk=0;this.combo=0;this.sx=1;this.sy=1;this.t=0;this.sx0=x;this.sy0=y;this.fall=0;
    this.hp=c.hp;this.keys=0;this.alt=false;this.fx={shield:0,speed:0,jump:0,magnet:0,dbl:0,inv:0,weapon:0};this.en=50;this.inv=0;this.spc=0;this.charge=0;this.dead=false;this.hf=false;}
  get cloth(){return this.alt?ALT[this.c.id][0]:this.c.cloth;}
  get hairc(){return this.alt?ALT[this.c.id][1]:this.c.hair;}
  get dmg(){return this.c.dmg*(this.fx.dbl>0?2:1);}
  get jmp(){return this.c.jmp*1.22*(this.fx.jump>0?1.25:1);}
  hurt(n,fx0){if(this.inv>0||this.fx.inv>0||this.roll>0)return;if(this.fx.shield>0){this.fx.shield=0;this.inv=.8;audio.sfx('check');return;}audio.sfx('hurt');audio.sfx('v_'+this.c.id);this.hp-=n;this.inv=1.2;this.vy=-320;this.vx=(this.x<fx0?-1:1)*260;this.sx=1.3;this.sy=.7;this.hf=true;if(this.hp<=0)this.dead=true;}
  update(dt,L,inp,W){
    const c=this.c,d=inp.down,p=inp.pressed,dir=(d.right?1:0)-(d.left?1:0);this.t+=dt;this.inv-=dt;for(const k in this.fx)if(this.fx[k]>0)this.fx[k]-=dt;this.spc-=dt;this.en=Math.min(100,this.en+6*dt);
    const sw=L.inWater(this.x+13,this.y+24),ice=this.ground&&L.ice(this.x+13,this.y+this.h+2),acc=this.ground?(ice?500:2800):2300;this.ice=ice;this.vx+=cl(dir*c.spd*(sw?.6:1)*(this.fx.speed>0?1.35:1)-this.vx,-acc*dt,acc*dt);if(dir)this.face=dir;
    this.dcd=(this.dcd||0)-dt;if(p.dodge&&this.dcd<=0&&!(this.roll>0)){this.roll=.28;this.dcd=.75;this.inv=Math.max(this.inv,.32);this.face=dir||this.face;audio.sfx('dodge');for(let i=0;i<6;i++)fx.emit(this.x+13,this.y+44,-this.face*(60+Math.random()*80),-Math.random()*60,.35,4,'#d9c7a0',300);} // esquiva: rodar con invulnerabilidad
    if(this.roll>0){this.roll-=dt;this.vx=this.face*430;}
    if(this.charge>0){this.charge-=dt;this.vx=this.face*(c.id==='centaur'?640:520);W.melee(this.x-8,this.y,this.w+16,this.h,this.dmg*2);if(c.id==='minotaur')L.breakRect(this.x+(this.face>0?this.w:-10),this.y,10,this.h);}
    this.coyote=this.ground?.13:this.coyote-dt;this.jbuf=p.jump?.15:this.jbuf-dt;this.abuf=p.attack?.15:this.abuf-dt;
    this.wall=0;if(!this.ground){if(this.hit(L,-2,0))this.wall=-1;else if(this.hit(L,2,0))this.wall=1;}
    if(sw&&this.jbuf>0){this.vy=-330;this.jbuf=0;this.jumps=1;this.cut=false;} // brazada de nado
    if(this.jbuf>0){
      if(this.coyote>0){this.vy=-this.jmp;this.jumps=1;this.coyote=0;this.jbuf=0;this.cut=true;this.pop();}
      else if(this.wall){this.vy=-this.jmp;this.vx=-this.wall*340;this.face=-this.wall;this.jumps=1;this.jbuf=0;this.cut=true;this.pop();}
      else if(this.jumps<2){this.vy=-this.jmp*.9;this.jumps=2;this.jbuf=0;this.cut=true;this.pop();
        for(let i=0;i<8;i++)fx.emit(this.x+13,this.y+44,(Math.random()-.5)*160,Math.random()*60,.35,4,'#fff',100);}}
    if(!d.jump&&this.cut&&this.vy<-220){this.vy*=.5;this.cut=false;}
    this.vy=Math.min(this.vy+(sw?600:(d.jump&&Math.abs(this.vy)<140?1100:2000))*dt,sw?140:900); // más tiempo en el ápice si mantienes saltarif(this.wall&&dir===this.wall&&this.vy>110)this.vy=110;
    if(this.abuf>0&&this.atk<=0&&!(this.roll>0)){this.atk=.28;this.combo^=1;this.abuf=0;const f=this.face,cx=this.x+13;audio.sfx('atk_'+c.w);
      if(c.w==='bow'){for(const vy of(this.fx.weapon>0?[-130,-40,50]:[-40]))W.shoot(cx+f*20,this.y+20,f*620,vy,this.dmg,1.4,'arrow');}
      else{const r=(c.w==='axe'?56:c.w==='dagger'?40:50)*(this.fx.weapon>0?1.5:1);this.vx+=f*60;W.melee(f>0?this.x+this.w:this.x-r,this.y-4,r,this.h+8,this.dmg);}}
    this.atk-=dt;if(p.skill&&this.en>=50&&this.spc<=0)this.special(W);
    if(d.attack){this.ch=(this.ch||0)+dt;}else{if(this.ch>.6&&this.atk<=0&&!(this.roll>0))this.strong(W);this.ch=0;} // mantener atacar = golpe cargado
    for(const w of L.winds)if(this.x>w.x0&&this.x<w.x1)this.x+=w.f*.25*dt; // viento: empuje constante
    this.x+=this.vx*dt;if(this.hit(L,0,0)){const tx=this.vx>0?Math.floor((this.x+this.w)/T):Math.floor(this.x/T);this.x=this.vx>0?tx*T-this.w:(tx+1)*T;this.vx=0;}
    const was=this.ground,pb=this.y+this.h;this.ground=false;this.y+=this.vy*dt;
    if(this.hit(L,0,0)){const ty=this.vy>0?Math.floor((this.y+this.h)/T):Math.floor(this.y/T);
      if(this.vy>0){this.y=ty*T-this.h;this.ground=true;this.jumps=0;if(!was&&this.fall>250){const k=cl(this.fall/700,.2,1);this.sx=1+.4*k;this.sy=1-.35*k;audio.sfx('land');
        for(let i=0;i<8;i++)fx.emit(this.x+13,this.y+44,(Math.random()-.5)*220,-Math.random()*90,.4,4,'#d9c7a0',400);}}
      else{this.y=(ty+1)*T;const e=L.bump(Math.floor((this.x+13)/T),ty);if(e)audio.sfx(e==='break'?'stomp':'check');}this.vy=0;}
    if(!this.ground&&this.vy>=0&&this.vy<120&&this.hit(L,0,1)){this.ground=true;this.jumps=0;this.vy=0;} // sonda 1 px bajo los pies: antes "suelo" parpadeaba cada 2 fotogramas (afectaba a piernas, fricción y pasos)
    for(const q of L.plats)if(this.vy>=0&&this.x+this.w>q.x&&this.x<q.x+q.w&&pb<=q.y+4&&this.y+this.h>=q.y){this.y=q.y-this.h;this.vy=0;this.ground=true;this.jumps=0;q.on=true;this.x+=q.dx;}
    for(const sp of L.springs)if(this.vy>=0&&this.x+this.w>sp.x&&this.x<sp.x+sp.w&&this.y+this.h>=sp.y&&this.y+this.h<=sp.y+26){this.vy=-950;this.jumps=1;this.ground=false;sp.t=.25;this.sy=1.4;this.sx=.7;audio.sfx('jump');}
    this.fall=this.vy;if(this.ground)this.cyc=(this.cyc||0)+Math.abs(this.vx)*dt*.067; // la zancada avanza con la distancia recorrida: sin pies resbalando
    {const stp=Math.floor((this.cyc||0)/Math.PI);if(stp!==this._st){this._st=stp;if(this.ground&&Math.abs(this.vx)>60){audio.ice(this.ice);audio.sfx(this.c.id==='centaur'||this.c.id==='minotaur'?'stepH':'step');}}}
if(this.ground&&Math.abs(this.vx)>120&&Math.random()<.25)fx.emit(this.x+13,this.y+44,-this.face*40,-30,.35,3,'#d9c7a0',200);
    this.sx+=(1-this.sx)*Math.min(1,dt*12);this.sy+=(1-this.sy)*Math.min(1,dt*12);
    const hz=L.haz(this.x+4,this.y+8,this.w-8,this.h-8);if(hz)this.hurt(hz,this.x+(this.vx>=0?30:-30));
    if(this.y>600){this.x=this.sx0;this.y=this.sy0;this.vx=this.vy=0;this.hurt(1,this.x);this.inv=1.5;}
  }
  strong(W){const c=this.c,f=this.face,cx=this.x+13;this.atk=.35;audio.sfx('special');
    if(c.w==='bow')W.shoot(cx+f*20,this.y+20,f*950,-20,this.dmg*2.5,1.4,'wave');else{W.melee(f>0?this.x+this.w:this.x-90,this.y-10,90,this.h+20,this.dmg*2.2);this.vx+=f*140;}
    for(let i=0;i<14;i++){const a=i/14*6.28;fx.emit(cx+f*30,this.y+20,Math.cos(a)*220,Math.sin(a)*160,.35,4,'#ffe9a0',0);}}
  special(W){const c=this.c,f=this.face,cx=this.x+13,d=this.dmg;audio.sfx('special');audio.sfx('v_'+this.c.id);this.en-=50;this.spc=.5;this.atk=.28;
    ({rain:()=>{for(let i=0;i<7;i++)W.shoot(cx+f*(50+i*45),this.y-260,f*20,520,d,2,'arrow');},
      spin:()=>{W.melee(cx-80,this.y-20,160,this.h+30,d*2);for(let i=0;i<16;i++){const a=i/16*6.28;fx.emit(cx,this.y+20,Math.cos(a)*260,Math.sin(a)*200,.35,4,'#ffe9a0',0);}},
      daggers:()=>{for(let i=-1;i<2;i++)W.shoot(cx+f*20,this.y+20,f*560,i*90,d,1,'dagger');this.inv=.5;this.vx=f*500;},
      wave:()=>W.shoot(cx+f*20,this.y+10,f*430,0,d*2,1.5,'wave'),
      charge:()=>{this.charge=.6;this.inv=.6;}})[c.sp]();}
  pop(){audio.sfx(this.jumps===2?'djump':'jump');this.sx=.75;this.sy=1.3;this.ground=false;}
  hit(L,ox,oy){const x0=Math.floor((this.x+ox)/T),x1=Math.floor((this.x+this.w-1+ox)/T),y0=Math.floor((this.y+oy)/T),y1=Math.floor((this.y+this.h-1+oy)/T);
    for(let r=y0;r<=y1;r++)for(let q=x0;q<=x1;q++)if(L.solid(q,r))return true;return false;}
  draw(ctx,cx){const c=this.c,id=c.id,run=this.ground&&Math.abs(this.vx)>30,ph=this.cyc||0,air=!this.ground,ol='#1b1228',cl=this.cloth,hc=this.hairc,sk=c.skin;
    ctx.save();ctx.translate(this.x+13-cx,this.y+44);ctx.scale(this.face*this.sx*c.sc,this.sy*c.sc);if(this.roll>0){ctx.translate(0,-20);ctx.rotate((1-this.roll/.28)*6.283);ctx.translate(0,20);}ctx.lineWidth=4;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=ol;
    if(this.inv>0&&Math.floor(this.t*20)%2)ctx.globalAlpha=.4;
    const bob=run?Math.abs(Math.sin(ph))*2.5:Math.sin(this.t*3)*1.2,flow=Math.max(-14,Math.min(14,-this.vx*.04));
    // pierna de 2 huesos con cinemática inversa: la rodilla se dobla sola y el pie traza una elipse (se levanta al avanzar)
    const leg=(hx,hy,fx,fy,col)=>{const l1=9,l2=9,dx=fx-hx,dy=fy-hy,d=Math.min(Math.hypot(dx,dy)||1,l1+l2-.5),a=Math.atan2(dy,dx),b=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),kx=hx+l1*Math.cos(a-b),ky=hy+l1*Math.sin(a-b);
      for(const [w,s] of [[11,ol],[6,col]]){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(kx,ky);ctx.lineTo(fx,fy);ctx.stroke();}
      ctx.fillStyle='#3a2414';ctx.strokeStyle=ol;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(fx+3,fy-1,8,4.5,0,0,6.3);ctx.fill();ctx.stroke();};
    const foot=k=>air?[this.vy<0?4:-2,this.vy<0?-9:-5]:run?[Math.sin(ph+k)*14,-Math.max(0,Math.cos(ph+k))*8]:[0,0];
    if(id==='centaur'){ctx.lineWidth=4;ctx.fillStyle='#3a2414';ctx.beginPath();ctx.moveTo(-26,-30);ctx.quadraticCurveTo(-38-flow,-22+Math.sin(this.t*5)*3,-34-flow*1.4,-4);ctx.quadraticCurveTo(-30,-18,-24,-24);ctx.fill();ctx.stroke();
      [[-22,0],[-12,Math.PI],[10,Math.PI*.5],[20,Math.PI*1.5]].forEach(([hx,k])=>{const [fx,fy]=foot(k);leg(hx,-19,hx+fx,fy,'#8a5522');});
      ctx.fillStyle='#a0622d';ctx.strokeStyle=ol;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(-3,-26,27,13,0,0,6.3);ctx.fill();ctx.stroke();ctx.translate(12,-10);}
    else for(const s of[-1,1]){const [fx,fy]=foot(s>0?0:Math.PI);leg(s*4,-15,s*4+fx,fy,'#5a3a22');}
    const sw=run?Math.sin(ph+Math.PI)*.9:air?-.7:Math.sin(this.t*3)*.08;
    ctx.save();ctx.translate(0,-bob);if(this.win)ctx.translate(0,-Math.abs(Math.sin(this.t*4))*16); // pose de victoria
    ctx.strokeStyle=ol;ctx.lineWidth=4;
    if(id==='human'||id==='elf'){ctx.fillStyle=id==='human'?'#b23a3a':'#2a6e45';ctx.beginPath();ctx.moveTo(-8,-34);ctx.quadraticCurveTo(-22-flow,-22,-18-flow*1.6,-3);ctx.lineTo(-6,-14);ctx.closePath();ctx.fill();ctx.stroke();} // capa
    if(id==='elf'){ctx.fillStyle=hc;ctx.beginPath();ctx.moveTo(-10,-56);ctx.quadraticCurveTo(-28-flow*.5,-42,-20-flow,-22);ctx.lineTo(-8,-40);ctx.closePath();ctx.fill();ctx.stroke();}
    {const hx=-9+Math.sin(sw)*13,hy=-30+Math.cos(sw)*13;for(const [w,s] of [[10,ol],[5.5,cl]]){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-9,-30);ctx.lineTo(hx,hy);ctx.stroke();} // brazo trasero que se balancea
      ctx.fillStyle=sk;ctx.strokeStyle=ol;ctx.lineWidth=3;ctx.beginPath();ctx.arc(hx,hy,4.5,0,6.3);ctx.fill();ctx.stroke();}
    ctx.lineWidth=4;ctx.fillStyle=cl;ctx.beginPath();ctx.roundRect(-12,-34,24,24,6);ctx.fill();ctx.stroke();
    ctx.fillStyle='#5a3a1a';ctx.fillRect(-12,-19,24,5);ctx.strokeRect(-12,-19,24,5);ctx.fillStyle='#f2c14e';ctx.fillRect(-3,-19,6,5);
    ctx.fillStyle=cl;ctx.beginPath();ctx.moveTo(-12,-14);ctx.lineTo(-9,-8);ctx.lineTo(-4,-14);ctx.lineTo(0,-8);ctx.lineTo(5,-14);ctx.lineTo(9,-8);ctx.lineTo(12,-14);ctx.fill();
    if(id!=='hobbit'){ctx.fillStyle=id==='elf'?'#3a9e5b':'#9aa0ad';for(const s of[-1,1]){ctx.beginPath();ctx.arc(s*11,-33,6,0,6.3);ctx.fill();ctx.stroke();}} // hombreras
    else{ctx.fillStyle='#d8c08a';ctx.beginPath();ctx.moveTo(-5,-34);ctx.lineTo(0,-24);ctx.lineTo(5,-34);ctx.fill();ctx.stroke();}
    ctx.fillStyle=sk;
    if(id==='elf'){ctx.beginPath();ctx.moveTo(12,-50);ctx.lineTo(29,-60);ctx.lineTo(13,-40);ctx.fill();ctx.stroke();}
    if(id==='minotaur'){ctx.fillStyle='#f4ead0';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*9,-58);ctx.quadraticCurveTo(s*24,-62,s*20,-82);ctx.lineTo(s*4,-60);ctx.fill();ctx.stroke();}ctx.fillStyle=sk;}
    ctx.beginPath();ctx.arc(0,-46,16,0,6.3);ctx.fill();ctx.stroke();
    ctx.fillStyle=hc;ctx.beginPath();ctx.arc(0,-50,16,3.3,6.1);ctx.fill();ctx.stroke();
    if(id==='hobbit'){for(const [x,y] of [[-9,-61],[-2,-65],[6,-63],[12,-57]]){ctx.beginPath();ctx.arc(x,y,5,0,6.3);ctx.fill();ctx.stroke();}}
    if(id==='dwarf'){ctx.beginPath();ctx.roundRect(-13,-40,26,20,8);ctx.fill();ctx.stroke();ctx.lineWidth=3;for(const x of[-6,6]){ctx.beginPath();ctx.moveTo(x,-22);ctx.lineTo(x,-13);ctx.stroke();}ctx.lineWidth=4;
      ctx.fillStyle='#9aa0ad';ctx.beginPath();ctx.arc(0,-52,17,3.2,6.2);ctx.fill();ctx.stroke();ctx.fillStyle='#d8d8e0';ctx.fillRect(-2,-69,4,8);}
    if(id==='human'){ctx.fillStyle='#9aa0ad';ctx.beginPath();ctx.arc(0,-53,17,3.3,6.1);ctx.fill();ctx.stroke();ctx.fillStyle='#b23a3a';ctx.beginPath();ctx.moveTo(-3,-70);ctx.lineTo(3,-70);ctx.lineTo(6,-56);ctx.lineTo(-6,-56);ctx.fill();}
    if(id==='elf'){ctx.strokeStyle='#f2c14e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-48,16,3.6,5.9);ctx.stroke();ctx.strokeStyle=ol;ctx.lineWidth=4;}
    if(id==='minotaur'){ctx.fillStyle='#c9a07a';ctx.beginPath();ctx.ellipse(12,-41,9,7,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=ol;ctx.fillRect(10,-43,2,3);ctx.fillRect(15,-43,2,3);ctx.strokeStyle='#f2c14e';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(18,-38,3,0,3.1);ctx.stroke();ctx.strokeStyle=ol;ctx.lineWidth=4;}
    // cara: ojo con esclerótica, pupila y brillo; ceja, mejilla y boca (se abre al atacar)
    ctx.fillStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(7,-47,4.8,5.8,0,0,6.3);ctx.fill();ctx.stroke();ctx.fillStyle=ol;ctx.beginPath();ctx.arc(8.5,-46.5,2.8,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(9.5,-48,1,0,6.3);ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle=ol;ctx.beginPath();ctx.moveTo(2,-55+(this.atk>0?2:0));ctx.lineTo(11,-54-(this.atk>0?2:0));ctx.stroke();
    ctx.fillStyle='rgba(255,90,90,.3)';ctx.beginPath();ctx.arc(10,-40,3.5,0,6.3);ctx.fill();
    ctx.fillStyle=ol;ctx.beginPath();if(this.atk>0||this.win)ctx.ellipse(11,-36,3.2,3.6,0,0,6.3);else ctx.arc(11,-37,3.5,.2,2.9);ctx.fill();ctx.lineWidth=4;
    const k=this.atk>0?1-this.atk/.28:-1,ang=this.win?-2.1+Math.sin(this.t*6)*.15:k<0?-.9+Math.sin(this.t*3)*.05:(this.combo?-1.6+k*2.6:1-k*2.2);
    ctx.save();ctx.translate(10,-26);
    if(c.w==='bow'){const pull=k>=0?(k<.4?k/.4:1-(k-.4)/.6)*10:0;ctx.strokeStyle='#6b3a14';ctx.lineWidth=5;ctx.beginPath();ctx.arc(-18,0,20,-1.3,1.3);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(-18+20*Math.cos(-1.3),20*Math.sin(-1.3));ctx.lineTo(2-pull,0);ctx.lineTo(-18+20*Math.cos(1.3),20*Math.sin(1.3));ctx.stroke();
      if(k<.5){ctx.strokeStyle=ol;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(2-pull,0);ctx.lineTo(24,0);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(29,0);ctx.lineTo(21,-4);ctx.lineTo(21,4);ctx.fill();}} // el arco se agarra por el centro con la mano
    else{ctx.rotate(ang);const L=c.w==='dagger'?18:34;ctx.fillStyle='#e8eef7';
      if(c.w==='axe'){ctx.fillStyle='#6b3a14';ctx.fillRect(0,-3,L,6);ctx.strokeRect(0,-3,L,6);ctx.fillStyle='#cfd6e0';ctx.beginPath();ctx.moveTo(L-8,-3);ctx.lineTo(L+4,-16);ctx.lineTo(L+4,16);ctx.lineTo(L-8,3);ctx.fill();ctx.stroke();}
      else{ctx.beginPath();ctx.roundRect(0,-3,L,6,2);ctx.fill();ctx.stroke();ctx.fillStyle='#f2c14e';ctx.fillRect(-2,-8,5,16);}}
    ctx.restore();ctx.fillStyle=sk;ctx.strokeStyle=ol;ctx.lineWidth=3;ctx.beginPath();ctx.arc(10,-26,4.8,0,6.3);ctx.fill();ctx.stroke();ctx.lineWidth=4; // mano delantera
    if((this.ch||0)>.3){const r=14+Math.min(1,(this.ch-.3)/.3)*22;ctx.strokeStyle=this.ch>.6?'rgba(255,240,150,.95)':'rgba(255,255,255,.5)';ctx.lineWidth=this.ch>.6?4:2;ctx.beginPath();ctx.arc(10,-26,r,0,6.3);ctx.stroke();ctx.strokeStyle=ol;}
    if(this.fx.shield>0){ctx.strokeStyle='rgba(120,220,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-28,34,0,6.3);ctx.stroke();ctx.strokeStyle=ol;}
    if(k>=0&&c.w!=='bow'){ctx.strokeStyle='rgba(255,255,255,'+(1-k)+')';ctx.lineWidth=5;ctx.beginPath();ctx.arc(8,-26,40,-1.4,.9);ctx.stroke();}
    ctx.restore();ctx.restore();}
}
