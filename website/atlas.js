/* A self-contained, perspective-projected parametric atlas. The geometry is
   original and represents mathematical forms, not project measurements. */
(() => {
'use strict';
const canvas=document.querySelector('#atlas-canvas'), stage=document.querySelector('#atlas');
if(!canvas||!stage||stage.dataset.webgl==="true")return;
const ctx=canvas.getContext('2d',{alpha:true});
if(!ctx){stage.classList.add('atlas-no-canvas');return;}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;const pauseButton=stage.querySelector('[data-pause]');function syncPause(){if(pauseButton){pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.textContent=paused?'Play':'Pause';}}syncPause();
const TAU=Math.PI*2;
const definitions={
 systems:{p:2,q:3,color:[181,224,191],label:'(2,3) torus knot',route:'engineering/'},
 research:{p:3,q:2,color:[210,225,164],label:'(3,2) torus knot',route:'research/'},
 hackathons:{p:2,q:5,color:[244,166,111],label:'(2,5) torus knot',route:'hackathons/'},
 opensource:{p:3,q:4,color:[157,212,227],label:'(3,4) torus knot',route:'open-source/'}
};
let mode='systems',w=0,h=0,dpr=1,raf=0,visible=true,dragging=false,dragX=0,dragY=0;
let yaw=-0.4,pitch=-0.2,targetYaw=yaw,targetPitch=pitch,last=0,mesh=[];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function center(t,p,q){
 const r=1.18+0.48*Math.cos(q*t);
 return [r*Math.cos(p*t),0.48*Math.sin(q*t),r*Math.sin(p*t)];
}
function build(){
 const def=definitions[mode],N=156,M=10,tube=0.095,vertices=[];
 for(let i=0;i<N;i++){
  const t=i*TAU/N,c=center(t,def.p,def.q),v=center(t+.001,def.p,def.q),T=norm(v.map((x,k)=>x-c[k]));
  const U=norm(cross(T,[0,1,0])),V=cross(T,U);
  for(let j=0;j<M;j++){
   const a=j*TAU/M;
   const normal=U.map((x,k)=>x*Math.cos(a)+V[k]*Math.sin(a));
   vertices.push({v:c.map((x,k)=>x+tube*normal[k]),n:normal});
  }
 }
 mesh=[];
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){
  let i2=(i+1)%N,j2=(j+1)%M;
  mesh.push({v:[vertices[i*M+j],vertices[i2*M+j],vertices[i2*M+j2],vertices[i*M+j2]],line:i%3===0||j===0});
 }
}
function rotate(v){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
 const x=v[0]*cy+v[2]*sy,z=-v[0]*sy+v[2]*cy;
 return [x,v[1]*cx-z*sx,v[1]*sx+z*cx];
}
function proj(v){
 const [x,y,z]=rotate(v),f=6.8/(7.0-z),scale=Math.min(w,h)*.242;
 return {x:w*.5+x*scale*f,y:h*.51-y*scale*f,z};
}
function line(points,stroke,width=1){
 ctx.beginPath();points.forEach((v,i)=>{const p=proj(v);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)});ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
 if(!w||!h)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const d=definitions[mode],accent=d.color;
 const glow=ctx.createRadialGradient(w*.5,h*.52,0,w*.5,h*.52,Math.min(w,h)*.53);
 glow.addColorStop(0,'rgba(119,166,145,.12)');glow.addColorStop(1,'rgba(8,13,11,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 // A true spatial datum plane and coordinate axes establish scale.
 for(let i=-6;i<=6;i++){
  const k=i*.34;line([[-2.04,-1.45,k],[2.04,-1.45,k]],'rgba(142,181,156,.11)');
  line([[k,-1.45,-2.04],[k,-1.45,2.04]],'rgba(142,181,156,.11)');
 }
 for(let r of [1.85,2.12]){const ring=[];for(let j=0;j<=100;j++){const a=j*TAU/100;ring.push([r*Math.cos(a),-1.08,r*Math.sin(a)])}line(ring,'rgba(179,216,185,.21)',.75)}
 line([[-2.3,-1.45,0],[2.3,-1.45,0]],'rgba(221,236,199,.32)');
 line([[0,-1.45,-2.3],[0,-1.45,2.3]],'rgba(221,236,199,.32)');
 // Render shaded swept tube faces back to front. The light is directional.
 const faces=mesh.map(face=>{
  const a=face.v.map(o=>proj(o.v));const n=norm(face.v.reduce((s,o)=>s.map((x,k)=>x+rotate(o.n)[k]),[0,0,0]));
  return {a,z:a.reduce((s,p)=>s+p.z,0)/4,light:Math.max(0,n[0]*-.45+n[1]*.75+n[2]*.5),line:face.line};
 }).sort((a,b)=>a.z-b.z);
 for(const face of faces){
  const c=accent.map((x,k)=>Math.round(15+(x-15)*(.20+.73*face.light)));
  ctx.beginPath();face.a.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
  ctx.fillStyle='rgb('+c.join(',')+')';ctx.fill();
  ctx.strokeStyle=face.line?'rgba(213,235,206,.38)':'rgba(10,18,13,.28)';ctx.lineWidth=face.line?.55:.4;ctx.stroke();
 }
 // Trace the exact underlying mathematical centerline as an independent datum.
 const ghost=[];for(let j=0;j<=156;j++)ghost.push(center(j*TAU/156,d.p,d.q).map((v,k)=>k===1?v+0.45:v*1.02));
 line(ghost,'rgba(195,218,188,.15)',.65);
 // Fine graphic registration marks in canvas corners do not obstruct controls.
 ctx.strokeStyle='rgba(154,182,160,.30)';ctx.lineWidth=1;
 for(const [x,y,sx,sy] of [[20,20,1,1],[w-20,20,-1,1],[20,h-20,1,-1],[w-20,h-20,-1,-1]]){
  ctx.beginPath();ctx.moveTo(x+sx*13,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*13);ctx.stroke();
 }
}
function schedule(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick)}
function tick(now){
 raf=0;if(!visible||document.hidden)return;
 const delta=Math.min(40,now-(last||now));last=now;
 if(!dragging&&!paused)targetYaw+=delta*.00010;
 const ease=paused?1:.13;
 yaw+=(targetYaw-yaw)*ease;pitch+=(targetPitch-pitch)*ease;draw();
 if(!paused||Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)>.002)schedule();
}
function resize(){
 const r=canvas.getBoundingClientRect();w=r.width;h=r.height;if(!w||!h)return;
 dpr=Math.min(devicePixelRatio||1,1.65,Math.sqrt(1300000/(w*h)));
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);schedule();
}
function setMode(key){
 if(!definitions[key])return;mode=key;build();
 const label=document.querySelector('#atlas-label');if(label)label.textContent=definitions[mode].label;
 document.querySelectorAll('[data-atlas-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.atlasMode===mode)));
 const link=document.querySelector('#atlas-route');if(link)link.href=definitions[mode].route+(location.protocol==='file:'?'index.html':'');
 schedule();
}
stage.querySelectorAll('[data-atlas-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.atlasMode)));
stage.querySelectorAll('[data-rotate]').forEach(b=>b.addEventListener('click',()=>{targetYaw+=Number(b.dataset.rotate)*.36;schedule()}));
stage.querySelector('[data-reset]')?.addEventListener('click',()=>{targetYaw=-.4;targetPitch=-.2;schedule()});
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;dragX=e.clientX;dragY=e.clientY;canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging')});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;targetYaw+=(e.clientX-dragX)*.009;targetPitch=Math.max(-1,Math.min(1,targetPitch+(e.clientY-dragY)*.007));dragX=e.clientX;dragY=e.clientY;schedule()});
function end(){dragging=false;canvas.classList.remove('dragging')}
canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize);
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;schedule()}else if(raf){cancelAnimationFrame(raf);raf=0}}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else{last=0;schedule()}});
pauseButton?.addEventListener('click',()=>{paused=!paused;syncPause();last=0;schedule()});
reduced.addEventListener?.('change',()=>{paused=reduced.matches;syncPause();last=0;schedule()});
setMode(definitions[stage.dataset.initialMode]?stage.dataset.initialMode:'systems');resize();
})();
