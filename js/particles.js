// Pool fijo de partículas: sin asignaciones durante el juego.
const N=400,P=Array.from({length:N},()=>({a:false,x:0,y:0,vx:0,vy:0,l:0,m:1,s:3,c:'#fff',g:600}));
export const fx={scale:1, // 1 = calidad alta; el motor lo reduce si los FPS caen
  emit(x,y,vx,vy,life,size,color,g=600){if(Math.random()>this.scale)return;
    for(const p of P)if(!p.a){p.a=true;p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.l=p.m=life;p.s=size;p.c=color;p.g=g;return;}},
  update(dt){for(const p of P)if(p.a){p.l-=dt;if(p.l<=0){p.a=false;continue;}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}},
  draw(ctx,camX){for(const p of P)if(p.a){const sx=p.x-camX;if(sx<-10||sx>970)continue; // culling
    ctx.globalAlpha=p.l/p.m;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(sx,p.y,p.s*(p.l/p.m),0,6.3);ctx.fill();}ctx.globalAlpha=1;}};
