(() => {
'use strict';
const T=globalThis.THREE, stage=document.querySelector('#atlas'), canvas=document.querySelector('#atlas-canvas');
if(!stage||!canvas||!T)return;
let renderer;
try { renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'}); }
catch(error){const replacement=canvas.cloneNode();canvas.replaceWith(replacement);return;}
try {
const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.1,90);
renderer.setClearColor(0x05060a,0);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;const pauseButton=stage.querySelector('[data-pause]');function syncPause(){if(pauseButton){pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.textContent=paused?'Play':'Pause';}}syncPause();
const motion=()=>!paused;
const modes={
 systems:{label:'Engineering',route:'engineering/',color:0x9ab8dc,edge:0xa4d5ff,accent:'#b3d7ff',background:'#172c48',n:3,twist:1.5,w:.47,phase:.7},
 research:{label:'Research',route:'research/',color:0xd0c3c5,edge:0xdec2f7,accent:'#e3ccff',background:'#38244e',n:2,twist:2.5,w:.62,phase:1.1},
 hackathons:{label:'Hackathons',route:'hackathons/',color:0xdda48d,edge:0xffb68e,accent:'#ffd0ad',background:'#4d292a',n:5,twist:1.5,w:.36,phase:.45},
 opensource:{label:'Open source',route:'open-source/',color:0x90c9bd,edge:0x8ee4d8,accent:'#a6e7d7',background:'#20453f',n:4,twist:2,w:.38,phase:.8}
};
const light1=new T.DirectionalLight(0xe0efff,3.5); light1.position.set(-4,6,5);scene.add(light1);
const light2=new T.DirectionalLight(0x6c91ff,2.8);light2.position.set(5,-2,-5);scene.add(light2);
const light3=new T.DirectionalLight(0xffe1c4,1.6);light3.position.set(3,5,-3);scene.add(light3);
scene.add(new T.HemisphereLight(0xa7bbdb,0x121524,1.2));
const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;
const ctx=envCanvas.getContext('2d');ctx.fillStyle='#111b2b';ctx.fillRect(0,0,1024,512);
for(const [x,y,r,col] of [[210,125,240,'#d7e7ff'],[760,180,180,'#7f9bfb'],[520,390,150,'#f7cfb4']]){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.28,col);g.addColorStop(1,'#111b2b00');ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
}
ctx.fillStyle='#e3f1ff';ctx.fillRect(310,35,95,210);ctx.fillStyle='#90b4ff';ctx.fillRect(860,180,36,230);
const env=new T.CanvasTexture(envCanvas);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;
const gen=new T.PMREMGenerator(renderer);const envMap=gen.fromEquirectangular(env);scene.environment=envMap.texture;env.dispose();gen.dispose();
const rig=new T.Group();scene.add(rig);
const artwork=new T.Group();rig.add(artwork);
const halo=new T.Group();rig.add(halo);
let active='systems',transition=1; const chapter=stage.classList.contains('chapter-scene');
let targetYaw=-.28,targetPitch=-.18,yaw=targetYaw,pitch=targetPitch;
let targetX=0,targetY=0,cameraX=0,cameraY=0,scroll=0,frame=0,last=0,visible=true,drag=null,w=0,h=0;
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Closed, thickened parametric ribbon. Thick edges catch light; the visible
// surface is an original interpretation of winding-number geometry.
function makeRibbon(i,d){
 const N=144,M=22,positions=[],uv=[],indices=[];
 function surface(u,v,side){
  const phase=i*TAU/d.n, a=u+phase;
  const warping=d.twist*u+phase, R=1.46+.24*Math.cos(3*u+phase);
  const width=d.w*(.65+.35*Math.pow(Math.cos(u*2+phase),2));
  const cross=v*width, theta=warping+(v*v)*.20;
  const offset=.034*side;
  const radial=R+cross*Math.cos(theta)-offset*Math.sin(theta);
  const x=radial*Math.cos(a), y=radial*Math.sin(a), z=.42*Math.sin(2*u+phase)+cross*Math.sin(theta)+offset*Math.cos(theta)+.13*Math.sin(phase);
  return [x,y,z];
 }
 for(let side of [-1,1])for(let a=0;a<=N;a++)for(let j=0;j<=M;j++){
   const u=a/N*TAU,v=j/M*2-1;positions.push(...surface(u,v,side));uv.push(a/N,j/M);
 }
 const layer=(N+1)*(M+1);
 for(let s=0;s<2;s++)for(let a=0;a<N;a++)for(let j=0;j<M;j++){
   let p=s*layer+a*(M+1)+j,q=p+M+1;
   if(s===0)indices.push(p,q,p+1,q,q+1,p+1);else indices.push(p,p+1,q,q,p+1,q+1);
 }
 for(let j of [0,M])for(let a=0;a<N;a++){let p=a*(M+1)+j,q=p+M+1;
  if(j===0)indices.push(p+layer,q+layer,p,q+layer,q,p);else indices.push(p,q,p+layer,q,q+layer,p+layer);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
function lineRing(rad, tilt, color, opacity){
 const pts=[]; for(let i=0;i<=180;i++){const a=i/180*TAU;pts.push(new T.Vector3(rad*Math.cos(a),rad*Math.sin(a),0));}
 const line=new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color,transparent:true,opacity}));
 line.rotation.set(tilt*.6,tilt,tilt/3);return line;
}
function clearGroup(g){while(g.children.length){const o=g.children[0];g.remove(o);o.geometry?.dispose();o.material?.dispose();}}
function build(key){
 const d=modes[key];if(!d)return;active=key;
 clearGroup(artwork);clearGroup(halo);transition=motion()?0:1;
 for(let i=0;i<d.n;i++){
  const geometry=makeRibbon(i,d),material=new T.MeshPhysicalMaterial({color:d.color,metalness:.79,roughness:.23,clearcoat:.48,clearcoatRoughness:.14,envMapIntensity:1.45,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,material);mesh.rotation.x=.1*Math.sin(i);mesh.rotation.y=.19*Math.cos(i);artwork.add(mesh);
 }
 for(let i=0;i<3;i++)halo.add(lineRing(2.15+i*.13,.45+i*.68,d.edge,.13-i*.022));
 // one polished central sphere is revealed through the ribbon openings
 const core=new T.Mesh(new T.IcosahedronGeometry(.37,2),new T.MeshPhysicalMaterial({color:d.edge,metalness:.7,roughness:.12,clearcoat:1,envMapIntensity:1.8}));artwork.add(core);
 stage.style.setProperty('--scene-accent',d.accent);stage.style.setProperty('--scene-haze',d.background);
 document.querySelector('.atlas-hero')?.style.setProperty('--scene-haze',d.background);
 const label=document.querySelector('#atlas-label');if(label)label.textContent=d.label;
 const link=document.querySelector('#atlas-route');if(link)link.href=d.route+(location.protocol==='file:'?'index.html':'');
 stage.querySelectorAll('[data-atlas-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.atlasMode===key)));
 schedule();
}
let randomSeed=179;
function random(){randomSeed=(randomSeed*1664525+1013904223)>>>0;return randomSeed/4294967296}
const stars=[];
for(let i=0;i<650;i++){const a=random()*TAU,r=2.3+random()*5;stars.push(Math.cos(a)*r,Math.sin(a)*r,(random()-.5)*5);}
const cloudG=new T.BufferGeometry();cloudG.setAttribute('position',new T.Float32BufferAttribute(stars,3));
const cloud=new T.Points(cloudG,new T.PointsMaterial({color:0xa0b9da,size:.025,transparent:true,opacity:.46,sizeAttenuation:true}));scene.add(cloud);
function resize(){
 const b=canvas.getBoundingClientRect();w=b.width;h=b.height;if(!w||!h)return;
 camera.aspect=w/h;camera.fov=w<700?49:40;camera.updateProjectionMatrix();
 const cap=Math.sqrt(1800000/(w*h));renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65,cap));renderer.setSize(w,h,false);
 schedule();
}
function schedule(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
function tick(now){
 frame=0;if(!visible||document.hidden||!w||!h)return;
 const dt=Math.min(40,now-(last||now));last=now;
 if(!drag&&motion())targetYaw+=dt*.00016;
 const ease=motion()?.065:1;
 yaw+=(targetYaw-yaw)*ease;pitch+=(targetPitch-pitch)*ease;cameraX+=(targetX-cameraX)*ease;cameraY+=(targetY-cameraY)*ease;
 const mobile=w<700;transition=Math.min(1,transition+dt/520);const enter=1-Math.pow(1-transition,3);artwork.scale.setScalar(.78+.22*enter);artwork.rotation.z=(1-enter)*-.27;
 rig.position.set(chapter?0:mobile?0:1.75,mobile?-.07:.16,0);
 rig.scale.setScalar(chapter?1.08:mobile?.92:1.12);
 rig.rotation.set(pitch+cameraY*.065,yaw+cameraX*.10,.22);
 if(motion()){halo.rotation.z=now*.000055;cloud.rotation.z=now*.000012}
 camera.position.set(cameraX*.19,cameraY*.12, chapter?7.4:mobile?7.5:8.5+scroll*.9);
 camera.lookAt(0,0,0);renderer.render(scene,camera);
 if(motion()||Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)>.003)schedule();
}
stage.querySelectorAll('[data-atlas-mode]').forEach(b=>b.addEventListener('click',()=>build(b.dataset.atlasMode)));
stage.querySelectorAll('[data-rotate]').forEach(b=>b.addEventListener('click',()=>{targetYaw+=Number(b.dataset.rotate)*.5;schedule()}));
stage.querySelector('[data-reset]')?.addEventListener('click',()=>{targetYaw=-.28;targetPitch=-.18;targetX=targetY=0;schedule()});
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(drag){targetYaw+=(e.clientX-drag[0])*.008;targetPitch=clamp(targetPitch+(e.clientY-drag[1])*.006,-1,1);drag=[e.clientX,e.clientY];}else if(motion()&&e.pointerType==='mouse'){targetX=clamp((e.clientX-w*.5)/w,-1,1);targetY=clamp((e.clientY-h*.5)/h,-1,1);}schedule()});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;});
canvas.addEventListener('pointerleave',()=>{targetX=targetY=0;schedule()});
window.addEventListener('scroll',()=>{scroll=clamp(window.scrollY/(h||1),0,1);if(motion())schedule()},{passive:true});
const ro=new ResizeObserver(resize);ro.observe(canvas);
const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible){last=0;schedule()}else if(frame){cancelAnimationFrame(frame);frame=0}});io.observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else{last=0;schedule()}});
pauseButton?.addEventListener('click',()=>{paused=!paused;transition=1;syncPause();targetX=targetY=0;last=0;schedule()});
reduced.addEventListener?.('change',()=>{paused=reduced.matches;syncPause();transition=1;targetX=targetY=0;last=0;schedule()});
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stage.classList.add('atlas-no-canvas');if(frame){cancelAnimationFrame(frame);frame=0};visible=false;});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
build(modes[stage.dataset.initialMode]?stage.dataset.initialMode:'systems');resize();
stage.dataset.webgl='true';stage.classList.add('webgl-ready');
}catch(error){renderer.dispose();canvas.replaceWith(canvas.cloneNode());stage.removeAttribute('data-webgl');}
})();
