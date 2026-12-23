export const W=960,H=540,STEP=1/60; // resolución lógica y paso fijo de física
// Bucle con timestep fijo (acumulador): la simulación es idéntica a 60/120/144 Hz.
export class Engine{
  constructor(cv){this.cv=cv;this.ctx=cv.getContext('2d');this.paused=true;this.acc=0;this.last=0;this.fps=60;this.slow=0;this.onPause=()=>{};this.update=()=>{};this.render=()=>{};this.low=false;
    this.resize();addEventListener('resize',()=>this.resize());addEventListener('orientationchange',()=>setTimeout(()=>this.resize(),250));
    document.addEventListener('visibilitychange',()=>document.hidden?this.pause(true):this.lock());
    addEventListener('blur',()=>this.started&&this.pause(true));
    document.addEventListener('contextmenu',e=>e.preventDefault());
    addEventListener('gesturestart',e=>e.preventDefault());}
  resize(){const dpr=Math.min(devicePixelRatio||1,2),vw=innerWidth,vh=innerHeight,s=Math.min(vw/W,vh/H);
    this.cv.style.width=W*s+'px';this.cv.style.height=H*s+'px';this.cv.width=Math.round(W*s*dpr);this.cv.height=Math.round(H*s*dpr);this.k=s*dpr;
    const portrait=vh>vw&&matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('portrait',portrait);if(portrait&&this.started)this.pause(true);}
  start(){this.started=true;this.pause(false);this.lock();requestAnimationFrame(t=>{this.last=t;this.loop(t);});}
  pause(v){if(this.paused===v)return;this.paused=v;this.onPause(v);}
  async lock(){try{if(this.started&&!this.wl&&navigator.wakeLock){this.wl=await navigator.wakeLock.request('screen');this.wl.addEventListener('release',()=>this.wl=null);}}catch(e){}}
  fullscreen(){const d=document,el=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement;
    if(on)return(d.exitFullscreen||d.webkitExitFullscreen).call(d);
    const rq=el.requestFullscreen||el.webkitRequestFullscreen;
    if(!rq){alert('En iPhone: Compartir → "Añadir a pantalla de inicio" para jugar a pantalla completa.');return;}
    Promise.resolve(rq.call(el)).then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{});}
  loop=(t)=>{requestAnimationFrame(this.loop);
    const dt=Math.min((t-this.last)/1000,.1);this.last=t;if(this.paused)return;
    this.fps+=(1/Math.max(dt,1e-4)-this.fps)*.05;this.acc+=dt;
    while(this.acc>=STEP){this.update(STEP);this.acc-=STEP;}
    // calidad adaptativa: si los FPS bajan de forma sostenida, menos partículas
    this.slow=this.fps<45?this.slow+dt:Math.max(0,this.slow-dt);if(this.slow>2&&!this.low){this.low=true;this.onQuality?.(.4);}
    this.ctx.setTransform(this.k,0,0,this.k,0,0);this.render(this.ctx);};
}
