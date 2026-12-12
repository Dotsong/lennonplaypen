/* ---------- Lennon's hands, and the red shovel ----------
   Drawn in a little scene of their own over the world (vmScene), so the shovel never pokes into the sand. Same light, same ink. Lennon's
   colors are here in one place. */
const LENNON={ skin:KID.skin, shovel:'#e2412f', shovelDeep:'#b8301f' };   /* (his skin and shirt are the model's: KID and shirtTex in lennon.js) */
const vmScene=new THREE.Scene(), vmCam=new THREE.PerspectiveCamera(58,1,0.01,10);
vmScene.add(new THREE.HemisphereLight(0xfff4d6,0x9a8a5e,0.72)); { const d=new THREE.DirectionalLight(0xfff0cf,0.92); d.position.set(-0.5,1,0.6); vmScene.add(d); }
const shovelRoot=new THREE.Group(); vmScene.add(shovelRoot);
const shovel=new THREE.Group(); shovelRoot.add(shovel); shovel.scale.setScalar(0.88);
const LOAD=new THREE.Group();
{ const red=plastic(LENNON.shovel), redD=plastic(LENNON.shovelDeep);
  /* the blade: a scoop, curved across, rounded at the tip, with a lip up each side */
  const bg=new THREE.BoxGeometry(0.24,0.28,0.016,10,10,1); celDeform(bg,v=>{ const t=(0.14-v.y)/0.28; v.x*=1-0.32*t*t; v.z+=5.2*v.x*v.x-0.02*t; if(t>0.85) v.z-=0.05*(t-0.85); });
  part(bg,red,0,-0.14,0,shovel);
  for(const s of [-1,1]){ const lg=new THREE.BoxGeometry(0.012,0.22,0.05); const l=part(lg,redD,s*0.118,-0.11,0.05,shovel); l.rotation.z=s*0.12; }
  part(new THREE.CylinderGeometry(0.022,0.04,0.07,12),redD,0,0.02,0.0,shovel);                                                       /* the neck */
  const sg=new THREE.CylinderGeometry(0.017,0.019,0.5,10); sg.translate(0,0.3,0); part(sg,red,0,0,0,shovel);                           /* the shaft */
  const dg=new THREE.TorusGeometry(0.055,0.014,8,18,Math.PI); part(dg,red,0,0.56,0,shovel);                                          /* the D-grip */
  const bar=new THREE.CylinderGeometry(0.016,0.016,0.11,8); bar.rotateZ(Math.PI/2); part(bar,redD,0,0.615,0,shovel);
  /* a scoop of sand, when there is one */
  const sm=toon({map:sandTex,color:'#f0cf93'}); const m=part(new THREE.SphereGeometry(0.11,14,10),sm,0,-0.13,0.045,LOAD); m.scale.set(1.0,1.15,0.5);
  for(let k=0;k<5;k++) part(new THREE.SphereGeometry(0.03,6,5),sm,(k-2)*0.04,-0.05-Math.abs(k-2)*0.02,0.07,LOAD,false);
  shovel.add(LOAD); LOAD.visible=false; }
/* hands: a mitten of a palm round the shaft and a thumb over it, like Michelle's; arms run back out of the picture */
const HANDS=[], ARMS=[];
{ const skin=toon({color:LENNON.skin});
  const sleeve=toon({map:shirtTex});   /* the short sleeve of his tropical shirt */
  [[0,0.16,1],[0,0.6,-1]].forEach(([x,y,s])=>{ const h=new THREE.Group(); h.position.set(x,y,0); shovel.add(h);
    const palm=part(new THREE.SphereGeometry(0.045,14,10),skin,s*0.006,0,0.004,h); palm.scale.set(1.25,1.05,1.0);
    part(new THREE.SphereGeometry(0.016,8,6),skin,s*-0.02,0.02,0.035,h);
    for(let k=0;k<4;k++) part(new THREE.SphereGeometry(0.014,8,6),skin,s*0.036,-0.024+k*0.016,0.03,h,false);
    HANDS.push(h);
    const arm=new THREE.Group(); vmScene.add(arm); const fa=new THREE.CylinderGeometry(0.032,0.04,1,12,1,true); fa.translate(0,0.5,0); const f=part(fa,skin,0,0,0,arm);
    const cuff=new THREE.CylinderGeometry(0.06,0.065,1,14); cuff.translate(0,0.5,0); const c=part(cuff,sleeve,0,0,0,arm); ARMS.push({arm,f,c,shoulder:new THREE.Vector3(s>0?-0.16:0.4,-0.75,0.12)}); }); }
const _v1=new THREE.Vector3(), _v2=new THREE.Vector3(), _up=new THREE.Vector3(0,1,0);
function placeArms(){ shovelRoot.updateMatrixWorld(true);
  ARMS.forEach((A,i)=>{ HANDS[i].getWorldPosition(_v1); _v2.copy(A.shoulder).sub(_v1); const L=_v2.length(); A.arm.position.copy(_v1); A.arm.quaternion.setFromUnitVectors(_up,_v2.normalize());
    A.f.scale.set(1,L*0.55,1); A.c.position.y=L*0.5; A.c.scale.set(1,L*0.6,1); }); }
/* where the shovel rests: the neck of the blade low in front, the scoop facing up, the shaft running back to the grip by Lennon's right hip */
const REST=new THREE.Vector3(0.05,-0.31,-0.86), REST_Q=new THREE.Quaternion();
{ const G=new THREE.Vector3(0.27,-0.47,-0.32), Y=G.clone().sub(REST).normalize(), Z=new THREE.Vector3(0,1,0).addScaledVector(Y,-Y.y).normalize(), X=new THREE.Vector3().crossVectors(Y,Z);
  REST_Q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)); }
/* each move of the shovel is a short list of key poses: time, then how far it shifts (right, up, back) and turns (tip forward, twist) */
const MOVES={
  dig:{T:0.6,at:0.27,k:[[0,0,0,0,0,0],[0.13,0.01,0.06,0.05,-0.35,0],[0.27,-0.02,-0.12,-0.18,0.5,0.05],[0.42,0,-0.02,-0.06,-0.55,0],[0.6,0,0,0,0,0]]},
  tip:{T:0.62,at:0.3,k:[[0,0,0,0,0,0],[0.14,0,0.08,-0.06,-0.3,-0.2],[0.3,-0.02,0.07,-0.12,0.35,1.5],[0.44,-0.02,0.06,-0.12,0.3,1.45],[0.62,0,0,0,0,0]]},
  pat:{T:0.46,at:0.22,k:[[0,0,0,0,0,0],[0.12,0,0.12,0,-0.75,0],[0.22,0,-0.13,-0.16,0.55,-0.1],[0.3,0,-0.1,-0.14,0.5,-0.1],[0.46,0,0,0,0,0]]}};
const pose=new Float32Array(5), _qa=new THREE.Quaternion(), _ea=new THREE.Euler();
function movePose(mv,t){ const k=mv.k; let i=1; while(i<k.length-1&&t>k[i][0]) i++; const p=k[i-1], q=k[i], u=smooth(p[0],q[0],t); for(let j=0;j<5;j++) pose[j]=lerp(p[j+1],q[j+1],u); }

/* ---------- sparks and sand: one cloud of points. Grains are chunky and sand-colored; glints are four-pointed stars ---------- */
const PN=1400, pPos=new Float32Array(PN*3), pCol=new Float32Array(PN*4), pSize=new Float32Array(PN), pVel=new Float32Array(PN*3), pLife=new Float32Array(PN), pMax=new Float32Array(PN), pBase=new Float32Array(PN), pGrav=new Float32Array(PN), pShape=new Float32Array(PN);
const pGeo=new THREE.BufferGeometry();
pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3)); pGeo.setAttribute('aCol',new THREE.BufferAttribute(pCol,4)); pGeo.setAttribute('aSize',new THREE.BufferAttribute(pSize,1)); pGeo.setAttribute('aShape',new THREE.BufferAttribute(pShape,1));
const pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{uScale:{value:600}},
  vertexShader:'attribute vec4 aCol; attribute float aSize; attribute float aShape; uniform float uScale; varying vec4 vC; varying float vS; void main(){ vC=aCol; vS=aShape; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=aSize*uScale/max(0.1,-mv.z); gl_Position=projectionMatrix*mv; }',
  fragmentShader:'varying vec4 vC; varying float vS; void main(){ vec2 q=abs(gl_PointCoord-.5)*2.; if(vS<0.5){ if(max(q.x,q.y)>0.8+0.2*(1.-q.x*q.y)||vC.a<0.04) discard; gl_FragColor=vec4(vC.rgb*(gl_PointCoord.y<0.45?1.08:0.86),1.); return; } float d=pow(q.x,0.62)+pow(q.y,0.62); if(d>1.||vC.a<0.04) discard; gl_FragColor=vec4(mix(vC.rgb,vec3(1.),step(d,0.5)*0.75),1.); }'});
const points=new THREE.Points(pGeo,pMat); points.frustumCulled=false; points.renderOrder=5; gScene.add(points);   /* (moved to the sandbox when it takes over) */
let pNext=0;
function emit(x,y,z,vx,vy,vz,life,size,r,g,b,grav,shape){ const i=pNext; pNext=(pNext+1)%PN;
  pPos[i*3]=x; pPos[i*3+1]=y; pPos[i*3+2]=z; pVel[i*3]=vx; pVel[i*3+1]=vy; pVel[i*3+2]=vz; pLife[i]=pMax[i]=life; pBase[i]=size; pGrav[i]=grav||0; pShape[i]=shape||0; pCol[i*4]=r; pCol[i*4+1]=g; pCol[i*4+2]=b; pCol[i*4+3]=1; }
function stepParticles(dt){ for(let i=0;i<PN;i++){ if(pLife[i]<=0){ pSize[i]=0; continue; } pLife[i]-=dt; const k=Math.max(0,pLife[i]/pMax[i]);
    pVel[i*3+1]-=pGrav[i]*dt; pPos[i*3]+=pVel[i*3]*dt; pPos[i*3+1]+=pVel[i*3+1]*dt; pPos[i*3+2]+=pVel[i*3+2]*dt;
    if(pShape[i]<0.5){ const h=heightAt(pPos[i*3],pPos[i*3+2]); if(pPos[i*3+1]<h){ pPos[i*3+1]=h; pVel[i*3]*=0.3; pVel[i*3+1]=0; pVel[i*3+2]*=0.3; } pSize[i]=pBase[i]*Math.min(1,k*3); }
    else pSize[i]=pBase[i]*Math.sin(k*Math.PI); pCol[i*4+3]=k; }
  pGeo.attributes.position.needsUpdate=pGeo.attributes.aSize.needsUpdate=pGeo.attributes.aCol.needsUpdate=pGeo.attributes.aShape.needsUpdate=true; }
const GRAIN=[[0.96,0.84,0.6],[0.9,0.76,0.52],[0.99,0.9,0.7],[0.8,0.64,0.42]];
function spray(x,y,z,n,up,spread,dark){ for(let i=0;i<n;i++){ const c=GRAIN[i%4], m=dark?0.82:1, a=rnd()*6.283, s=rnd()*spread; emit(x+(rnd()-0.5)*0.6,y+0.1,z+(rnd()-0.5)*0.6,Math.cos(a)*s,up*(0.5+rnd()*0.7),Math.sin(a)*s,0.6+rnd()*0.7,0.045+rnd()*0.06,c[0]*m,c[1]*m,c[2]*m,14,0); } }
function sparkle(x,y,z,n,col,sz){ for(let i=0;i<n;i++){ const a=rnd()*6.283, u=rnd()*2-1, s=1+rnd()*2.5; emit(x,y,z,Math.cos(a)*s*Math.sqrt(1-u*u),u*s+1,Math.sin(a)*s*Math.sqrt(1-u*u),0.6+rnd()*0.5,(sz||0.35)*(0.6+rnd()*0.6),col[0],col[1],col[2],2,1); } }

/* ---------- Lennon on the move ---------- */
const PL={x:0,y:0,z:22,vy:0,ground:true,yaw:0.06,pitch:-0.12,speed:0,vx:0,vz:0,bob:0,load:0,act:null,actT:0,did:false,target:null,stepT:0,fallFrom:0};
PL.y=heightAt(PL.x,PL.z);
const EYE=1.05, BODY_R=0.35, BODY_H=1.2, STEP=0.5, WALK=3.4, RUN=6.2, JUMP=5.2, GRAV=16, REACH=4.3;
const keys={}; let started=false, locked=false, joyX=0, joyZ=0, wantJump=false, wantAct=null, holdDig=false;
const isTouch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0);
if(isTouch) document.body.classList.add('touch');
const stats={dug:0,tipped:0,patted:0,flew:0,rolled:0,hops:0,found:0};

addEventListener('keydown',e=>{ if(!started) return; const k=e.key.toLowerCase(); keys[e.code]=true; if(e.code==='Space'){ wantJump=true; e.preventDefault(); } if(k==='f') wantAct='pat'; if(k==='m') setMute(!muted); if(k==='n'){ ensureAudio(); setMusic(!musicOn); toast(musicOn?'Music on':'Music off'); } if(k==='t') toggleTodo(); if(e.code==='Tab'){ toggleTodo(); e.preventDefault(); } });
addEventListener('keyup',e=>{ keys[e.code]=false; });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; holdDig=false; });
function look(dx,dy,s){ PL.yaw-=dx*s; PL.pitch=clamp(PL.pitch-dy*s,-1.45,1.35); }
function grab(){ if(isTouch||locked||!canvas.requestPointerLock) return; try{ const p=canvas.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
document.addEventListener('pointerlockchange',()=>{ locked=document.pointerLockElement===canvas; $('note').classList.toggle('gone',locked||!started||isTouch); if(!locked) holdDig=false; });
/* With the mouse captured, it looks and the buttons work the shovel. Where it can't be captured, dragging looks, and a click without a drag works the shovel. */
let drag=null;
canvas.addEventListener('mousedown',e=>{ if(!started||isTouch) return; e.preventDefault(); ensureAudio();
  if(locked){ if(e.button===0){ wantAct='dig'; holdDig=true; } else if(e.button===2) wantAct='tip'; return; }
  drag={x:e.clientX,y:e.clientY,b:e.button,moved:0}; grab(); });
addEventListener('mousemove',e=>{ if(!started||isTouch) return; if(locked){ look(e.movementX||0,e.movementY||0,0.0024); return; }
  if(drag){ const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.moved+=Math.abs(dx)+Math.abs(dy); look(dx,dy,0.005); drag.x=e.clientX; drag.y=e.clientY; } });
addEventListener('mouseup',e=>{ if(e.button===0) holdDig=false; if(drag&&!locked&&drag.moved<6) wantAct=drag.b===2?'tip':'dig'; drag=null; });
canvas.addEventListener('contextmenu',e=>e.preventDefault());
{ const stickEl=$('stick'), nub=$('nub'); let sid=null, lid=null, lx=0, ly=0;
  const setStick=t=>{ const r=stickEl.getBoundingClientRect(), dx=(t.clientX-r.left-r.width/2)/(r.width/2), dy=(t.clientY-r.top-r.height/2)/(r.height/2), l=Math.hypot(dx,dy), k=l>1?1/l:1;
    joyX=dx*k; joyZ=-dy*k; nub.style.transform='translate('+(joyX*36)+'px,'+(-joyZ*36)+'px)'; };
  stickEl.addEventListener('touchstart',e=>{ e.preventDefault(); ensureAudio(); const t=e.changedTouches[0]; sid=t.identifier; setStick(t); },{passive:false});
  stickEl.addEventListener('touchmove',e=>{ e.preventDefault(); for(const t of e.changedTouches) if(t.identifier===sid) setStick(t); },{passive:false});
  const endStick=e=>{ for(const t of e.changedTouches) if(t.identifier===sid){ sid=null; joyX=joyZ=0; nub.style.transform=''; } };
  stickEl.addEventListener('touchend',endStick); stickEl.addEventListener('touchcancel',endStick);
  canvas.addEventListener('touchstart',e=>{ e.preventDefault(); ensureAudio(); if(lid===null){ const t=e.changedTouches[0]; lid=t.identifier; lx=t.clientX; ly=t.clientY; } },{passive:false});
  canvas.addEventListener('touchmove',e=>{ e.preventDefault(); for(const t of e.changedTouches) if(t.identifier===lid){ look(t.clientX-lx,t.clientY-ly,0.006); lx=t.clientX; ly=t.clientY; } },{passive:false});
  const endLook=e=>{ for(const t of e.changedTouches) if(t.identifier===lid) lid=null; }; canvas.addEventListener('touchend',endLook); canvas.addEventListener('touchcancel',endLook);
  const tap=(id,fn,up)=>{ const b=$(id); b.addEventListener('touchstart',e=>{ e.preventDefault(); ensureAudio(); fn(); },{passive:false}); if(up) b.addEventListener('touchend',e=>{ e.preventDefault(); up(); },{passive:false}); b.addEventListener('click',fn); };
  tap('tDig',()=>{ wantAct='dig'; holdDig=true; },()=>{ holdDig=false; }); tap('tDrop',()=>{ wantAct='tip'; }); tap('tPat',()=>{ wantAct='pat'; }); tap('tJump',()=>{ wantJump=true; }); }

const _fw=new THREE.Vector3(), _o=new THREE.Vector3(), _hit=new THREE.Vector3();
/* what the shovel is pointing at: the first sand along Lennon's look, within reach, with no toy in the way */
function aim(){ _fw.set(0,0,-1).applyQuaternion(camera.quaternion); _o.copy(camera.position);
  let hit=null; for(let t=0.3;t<=REACH;t+=0.06){ const x=_o.x+_fw.x*t, y=_o.y+_fw.y*t, z=_o.z+_fw.z*t; if(Math.abs(x)>HALF-0.6||Math.abs(z)>HALF-0.6) break; if(y<=heightAt(x,z)){ hit={x,y,z,t}; break; } }
  if(hit&&rayHitsSolid(_o,_fw,hit.t)<hit.t) hit=null;
  return hit; }
/* the ring on the sand where the shovel will go in (or the sand will land) */
const ringMat=new THREE.MeshBasicMaterial({color:0xfff6ec,transparent:true,opacity:0.85,depthWrite:false});
const ring=new THREE.Mesh(new THREE.RingGeometry(0.62,0.7,40),ringMat); ring.renderOrder=4; scene.add(ring); ring.visible=false;

function stepPlayer(dt){ const fwd=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+joyZ, str=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyX;
  const run=keys.ShiftLeft||keys.ShiftRight||Math.hypot(joyX,joyZ)>0.95, l=Math.hypot(fwd,str), sp=(run?RUN:WALK)*Math.min(1,l);
  const sx=-Math.sin(PL.yaw), sz=-Math.cos(PL.yaw), rx=Math.cos(PL.yaw), rz=-Math.sin(PL.yaw);
  const wx=l>0?(sx*fwd+rx*str)/l*sp:0, wz=l>0?(sz*fwd+rz*str)/l*sp:0, acc=PL.ground?14:3;
  PL.vx=damp(PL.vx,wx,acc,dt); PL.vz=damp(PL.vz,wz,acc,dt); PL.speed=Math.hypot(PL.vx,PL.vz);
  /* going up sand steeper than he can walk is slow going */
  const inBox=Math.abs(PL.x)<HALF&&Math.abs(PL.z)<HALF&&active===scene, [gx_,gz_]=inBox?slopeAt(PL.x,PL.z):[0,0], upHill=(PL.vx*gx_+PL.vz*gz_)/(PL.speed||1); const slow=PL.ground&&upHill>0.75?0.55:1;
  PL.x+=PL.vx*dt*slow; PL.z+=PL.vz*dt*slow;
  if(wantJump&&PL.ground){ PL.vy=JUMP; PL.ground=false; sfx('jump',0.4); } wantJump=false;
  const feet=PL.y; PL.vy-=GRAV*dt; PL.y+=PL.vy*dt;
  { const fall=PL.y; if(PL.ground) PL.y=Math.max(PL.y,feet); pushOut(PL,BODY_R,BODY_H,STEP,phys.list); PL.y=fall; }   /* (walls are judged from where his feet stood, not a frame's fall below) */
  if(active===scene) for(const B of BODIES){ if(!B.r) continue; const dx=PL.x-B.x, dz=PL.z-B.z, d=Math.hypot(dx,dz), need=B.r+BODY_R; if(d<need&&PL.y<B.y+B.h&&PL.y+BODY_H>B.y){ PL.x+=dx/(d||1)*(need-d); PL.z+=dz/(d||1)*(need-d); } }
  if(WAYIN.zone==='box'){ const lim=PL.y>WALL_TOP-0.3?HALF+WALL_T-0.4:HALF-BODY_R; PL.x=clamp(PL.x,-lim,lim); PL.z=clamp(PL.z,-lim,lim); }
  else if(WAYIN.zone==='garden'){ PL.x=clamp(PL.x,-150,150); PL.z=Math.min(PL.z,S_.Zd+150); }
  const g=groundAt(PL.x,PL.z,PL.y,STEP,phys.list,phys.base), wasGround=PL.ground;
  if(PL.y<=g){ if(!wasGround&&PL.fallFrom-g>1.5) sfx('land',0.6); PL.y=g; PL.vy=0; PL.ground=true; }
  else if(wasGround&&PL.vy<=0&&PL.y-g<0.55){ PL.y=g; PL.vy=0; PL.ground=true; }
  else { if(PL.ground) PL.fallFrom=PL.y; PL.ground=false; }
  if(!PL.ground) PL.fallFrom=Math.max(PL.fallFrom,PL.y);
  if(PL.ground&&PL.speed>0.5){ PL.bob+=dt*PL.speed*2.3; PL.stepT-=dt*PL.speed; if(PL.stepT<=0){ PL.stepT=run?1.45:1.25; sfx('step',0.25); } }
  camera.position.set(PL.x,PL.y+EYE+(PL.ground?Math.abs(Math.sin(PL.bob))*0.05:0),PL.z); camera.rotation.set(PL.pitch,PL.yaw,0,'YXZ');
  PL.on=PL.ground?underfoot:''; }

/* ---------- working the sand ---------- */
let lastDig=null;
function startAct(a){ if(PL.act) return false;
  if(a==='dig'&&PL.load>0){ say('The shovel is full. <kbd>Right click</kbd> tips it out.','The shovel is full. Tap Tip to tip it out.'); return false; }
  if(a==='tip'&&PL.load<=0){ say('Nothing on the shovel yet. <kbd>Left click</kbd> to dig.','Nothing on the shovel yet. Tap Dig.'); return false; }
  if(a!=='tip'&&!PL.target) return false;
  PL.act=a; PL.actT=0; PL.did=false; PL.at=PL.target?{x:PL.target.x,z:PL.target.z}:null;
  if(a==='tip'&&!PL.at){ const d=1.8; PL.at={x:PL.x-Math.sin(PL.yaw)*d,z:PL.z-Math.cos(PL.yaw)*d}; }
  return true; }
function stepShovel(dt,time){ PL.target=started?aim():null;
  if(PL.target){ const t=PL.target, [a,b]=slopeAt(t.x,t.z); ring.visible=true; ring.position.set(t.x,heightAt(t.x,t.z)+0.06,t.z); ring.quaternion.setFromUnitVectors(_up,_v1.set(-a,1,-b).normalize()); ring.material.color.set(PL.load>0?0xffd38a:0xfff6ec); }
  else ring.visible=false;
  if(wantAct){ startAct(wantAct); wantAct=null; } else if(holdDig&&!PL.act&&PL.load<=0) startAct('dig');
  if(PL.act){ const mv=MOVES[PL.act==='tip'?'tip':PL.act]; PL.actT+=dt; movePose(mv,PL.actT);
    if(!PL.did&&PL.actT>=mv.at){ PL.did=true; const p=PL.at;
      if(PL.act==='dig'){ const vol=dig(p.x,p.z); if(vol>0.05){ PL.load=vol; stats.dug++; lastDig={x:p.x,z:p.z,t:time}; spray(p.x,heightAt(p.x,p.z),p.z,46,4.5,2.2,true); sfx('dig'); goal('scoop'); checkHole(p.x,p.z); }
        else say('The sand runs out here: this is the bottom of the sandbox.','The sand runs out here: this is the bottom of the sandbox.'); }
      else if(PL.act==='tip'){ drop(p.x,p.z,PL.load); PL.load=0; stats.tipped++; const y=heightAt(p.x,p.z); for(let i=0;i<40;i++){ const c=GRAIN[i%4]; emit(p.x+(rnd()-0.5)*0.9,y+1.6+rnd()*0.6,p.z+(rnd()-0.5)*0.9,(rnd()-0.5)*0.6,-1-rnd()*2,(rnd()-0.5)*0.6,0.7,0.09+rnd()*0.07,c[0],c[1],c[2],12,0); }
        spray(p.x,y,p.z,18,2,1.6); sfx('pour'); checkPile(p.x,p.z); }
      else if(PL.act==='pat'){ pat(p.x,p.z); stats.patted++; spray(p.x,heightAt(p.x,p.z),p.z,14,1.5,1.4); sfx('pat'); } }
    if(PL.actT>=mv.T){ PL.act=null; for(let j=0;j<5;j++) pose[j]=0; } }
  else for(let j=0;j<5;j++) pose[j]=damp(pose[j],0,10,dt);
  LOAD.visible=PL.load>0&&!(PL.act==='tip'&&PL.did);
  /* the shovel: its resting place, plus the move, plus a sway as Lennon walks */
  const sw=PL.ground?Math.sin(PL.bob)*0.012*Math.min(1,PL.speed/3):0, sy=PL.ground?-Math.abs(Math.cos(PL.bob))*0.012*Math.min(1,PL.speed/3):0, idle=Math.sin(time*1.6)*0.004;
  shovelRoot.position.set(REST.x+pose[0]+sw,REST.y+pose[1]+sy+idle,REST.z+pose[2]);
  _ea.set(pose[3],pose[4],0); _qa.setFromEuler(_ea); shovelRoot.quaternion.copy(REST_Q).multiply(_qa);
  placeArms(); }

/* ---------- the things to do ---------- */
const GOALS=[['scoop','Dig up a shovelful of sand'],['pile','Build a heap taller than Lennon'],['hole','Dig a hole deeper than Lennon is tall'],['truck','Climb into the dump truck'],['wall','Walk along the top of the sandbox'],['digger','Climb up onto the digger'],['roly','Make a pill bug roll up'],['finds','Find all eight lost things']];
const done={};
function renderTodo(){ $('todoList').innerHTML=GOALS.map(([k,t])=>'<li class="'+(done[k]?'done':'')+'">'+t+(k==='finds'?' ('+stats.found+'/8)':'')+'</li>').join(''); }
function goal(k){ if(done[k]) return; done[k]=true; renderTodo(); sfx('goal'); const n=GOALS.filter(g=>done[g[0]]).length;
  toast(GOALS.find(g=>g[0]===k)[1].replace(/^./,c=>c)+'!',n===GOALS.length?'Every last thing. Lennon\'s playpen, conquered.':n+' of '+GOALS.length+' things done'); }
function toggleTodo(force){ const t=$('todo'), shut=force!==undefined?force:!t.classList.contains('shut'); t.classList.toggle('shut',shut); $('todoBtn').textContent=shut?'Show':'Hide'; $('todoBtn').setAttribute('aria-expanded',String(!shut)); }
$('todoBtn').addEventListener('click',()=>toggleTodo());
$('musicBtn').addEventListener('click',e=>{ e.stopPropagation(); ensureAudio(); setMusic(!musicOn); });
function scan(x,z,r,f){ let best=f>0?-1e9:1e9; for(let j=Math.max(0,Math.floor(gx(z-r)));j<=Math.min(N,Math.ceil(gx(z+r)));j++) for(let i=Math.max(0,Math.floor(gx(x-r)));i<=Math.min(N,Math.ceil(gx(x+r)));i++){ const d=HT[j*W1+i]-H0[j*W1+i]; best=f>0?Math.max(best,d):Math.min(best,d); } return best; }
function checkPile(x,z){ if(scan(x,z,3,1)>1.25) goal('pile'); }
function checkHole(x,z){ if(scan(x,z,3,-1)<-1.3) goal('hole'); }

/* ---------- the lost things ---------- */
$('finds').innerHTML=TREASURE.map((t,i)=>'<i class="find" id="find'+i+'" title="Still lost" style="background-image:'+t.icon+'"></i>').join('');
let glintT=0;
function stepTreasure(dt,time){ glintT-=dt;
  for(const t of TREASURE){
    if(t.found){ if(t.rise<1){ t.rise=Math.min(1,t.rise+dt*1.4); const y=heightAt(t.x,t.z), u=smooth(0,1,t.rise); t.g.position.y=lerp(t.from,y,u)+Math.sin(u*Math.PI)*2.2; t.g.rotation.y+=dt*6*(1-u); } else t.g.position.y=Math.max(t.g.position.y-dt*2,heightAt(t.x,t.z)); continue; }
    let top=-1e9, ctr=heightAt(t.x,t.z); for(const [a,b] of [[0,0],[0.8,0],[-0.8,0],[0,0.8],[0,-0.8]]) top=Math.max(top,heightAt(t.x+a,t.z+b));
    t.g.visible=ctr<t.y+0.9;   /* peeking out */
    if(ctr<t.y+0.4){ t.found=true; t.from=t.g.position.y; t.rise=0; stats.found++; const i=TREASURE.indexOf(t), el=$('find'+i); el.classList.add('got'); el.title=t.name.replace(/^(a|an) /,'');
      $('findCount').textContent=stats.found+' / 8'; sparkle(t.x,ctr+1,t.z,40,[1,0.86,0.4],0.5); sfx('found'); renderTodo();
      if(stats.found===8) goal('finds'); else toast('Lennon found '+t.name+'!',stats.found+' of 8 lost things found'); continue; }
    if(glintT<=0&&Math.hypot(t.x-PL.x,t.z-PL.z)<45&&rnd()<0.35){ const a=rnd()*6.283, r=rnd()*1.2, x=t.x+Math.cos(a)*r, z=t.z+Math.sin(a)*r; emit(x,heightAt(x,z)+0.15,z,0,0.3,0,0.8,0.55,1,0.97,0.8,0,1); } }
  if(glintT<=0) glintT=0.9; }

/* ---------- words on the screen ---------- */
let toastT=0; function toast(text,sub){ const el=$('toast'); el.innerHTML=''; el.append(text); if(sub){ const s=document.createElement('small'); s.textContent=sub; el.append(s); } el.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('on'),2800); }
let hintText='', sayT=0; function showHint(t){ if(t===hintText) return; hintText=t; const h=$('hint'); if(t){ h.innerHTML=t; h.classList.remove('gone'); } else h.classList.add('gone'); }
function say(desk,touch){ sayT=2.2; showHint(isTouch?touch:desk); }
const WHERE={'':'on the sand',truck:'in the dump truck',stick:'on the craft stick',digger:'up on the digger',dozer:'on the bulldozer',mixer:'on the cement mixer',roller:'on the roller',cone:'on a cone',pail:'in the pail',rake:'on the rake',mould:'on the star',stirrer:'on the paint stirrer',cookie:'on the cookie!',acorn:'on an acorn',wall:'on top of the sandbox',gap:'in the gap in the board',stair:'on the stairs',seat:'on the corner seat'};
function stepHud(dt){ const w=PL.ground?WHERE[PL.on]||'on the sand':'in the air'; if($('hgt').textContent!==w) $('hgt').textContent=w;
  if(PL.ground&&PL.on==='truck') goal('truck'); if(PL.ground&&(PL.on==='wall'||PL.on==='seat')) goal('wall'); if(PL.ground&&PL.on==='digger') goal('digger'); if(stats.rolled>0) goal('roly');
  $('load').classList.toggle('full',PL.load>0); const lt=PL.load>0?'full of sand':'empty'; if($('loadTxt').textContent!==lt) $('loadTxt').textContent=lt;
  if(sayT>0){ sayT-=dt; return; }
  if(!started) return showHint('');
  if(!WAYIN.landed) return showHint(WAYIN.zone==='garden'&&!WAYIN.opened?'Walk up to the red door':'');
  const k=t=>isTouch?'':'<kbd>'+t+'</kbd>';
  if(PL.load>0) showHint(PL.target?k('Right click')+'Tip the sand out here':k('Right click')+'Tip the sand out');
  else if(PL.target) showHint(stats.dug<3?k('Left click')+'Dig':'');
  else showHint(stats.dug<1&&PL.on===''?'Look down at the sand to dig':''); }

/* ---------- sound: all made in the page ---------- */
let AC=null, master=null, muted=false, noiseBuf=null, buzz=null, wind=null;
function ensureAudio(){ if(AC){ if(AC.state==='suspended') AC.resume(); return; } try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
  master=AC.createGain(); master.gain.value=muted?0:0.8; master.connect(AC.destination);
  noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  { const src=AC.createBufferSource(); src.buffer=noiseBuf; src.loop=true; const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=380; const g=AC.createGain(); g.gain.value=0.035; src.connect(f); f.connect(g); g.connect(master); src.start(); wind=g; }   /* the breeze */
  { const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=148; const lfo=AC.createOscillator(); lfo.frequency.value=23; const lg=AC.createGain(); lg.gain.value=9; lfo.connect(lg); lg.connect(o.frequency);
    const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=700; const g=AC.createGain(); g.gain.value=0; o.connect(f); f.connect(g); g.connect(master); o.start(); lfo.start(); buzz=g; }
  startMusic(); startForest(); }
function setMute(m){ muted=m; if(master) master.gain.value=m?0:0.8; toast(m?'Sound off':'Sound on'); }

/* ---------- music: slow and gentle, made as it plays, never quite the same twice ----------
   66 beats a minute in D major, round and round four chords (Dmaj7, Bm7, Gmaj7, A with a suspended fourth). Each bar has a soft pad of the
   chord, a low warm bass note, and a few music-box notes picked from the chord and the major pentatonic, sometimes none. All of it passes
   through a long reverb made in the page. N turns it on and off; M silences everything. */
const CHORDS=[[50,54,57,61],[47,50,54,57],[43,47,50,54],[45,50,52,57]], PENTA=[62,64,66,69,71,74,76,78,81], BEAT=60/66;
const mf=n=>440*Math.pow(2,(n-69)/12);
let music=null, musicOn=true;
function startMusic(){ if(!AC||music) return; const out=AC.createGain(); out.gain.setValueAtTime(0.0001,AC.currentTime); out.gain.exponentialRampToValueAtTime(musicOn?0.5:0.0001,AC.currentTime+5); out.connect(master);
  const len=Math.floor(AC.sampleRate*4), ir=AC.createBuffer(2,len,AC.sampleRate); for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3); }
  const verb=AC.createConvolver(); verb.buffer=ir; const wet=AC.createGain(); wet.gain.value=0.55; verb.connect(wet); wet.connect(out); const dry=AC.createGain(); dry.gain.value=0.6; dry.connect(out);
  music={out,verb,dry,next:AC.currentTime+0.3,bar:0,last:66}; setInterval(scheduleMusic,250); scheduleMusic(); }
function setMusic(on){ musicOn=on; if(music){ const g=music.out.gain, t=AC.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001,g.value),t); g.exponentialRampToValueAtTime(on?0.5:0.0001,t+1.2); } $('musicBtn').textContent=on?'♪ On':'♪ Off'; $('musicBtn').setAttribute('aria-pressed',String(on)); }
function voice(type,freq,t,a,hold,rel,peak,cut,send){ const o=AC.createOscillator(); o.type=type; o.frequency.value=freq; const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=cut; const g=AC.createGain();
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+a); g.gain.setValueAtTime(peak,t+a+hold); g.gain.exponentialRampToValueAtTime(0.0001,t+a+hold+rel);
  o.connect(f); f.connect(g); g.connect(music.dry); g.connect(music.verb); if(send===false) g.disconnect(music.verb); o.start(t); o.stop(t+a+hold+rel+0.1); return o; }
function scheduleMusic(){ if(!music||!AC) return; const barLen=BEAT*4;
  while(music.next<AC.currentTime+1.5){ const t=music.next, ch=CHORDS[music.bar%4];
    ch.forEach((n,i)=>{ const o=voice('triangle',mf(n),t,1.4,barLen-1.2,2.2,0.028,900); o.detune.value=(i%2?5:-5); voice('sine',mf(n+12),t+0.2,1.6,barLen-1.6,2.4,0.012,2000); });   /* the pad */
    voice('sine',mf(ch[0]-12),t,0.08,0.4,barLen*0.8,0.11,400,false); if(music.bar%2) voice('sine',mf(ch[0]-12),t+barLen/2,0.08,0.3,barLen*0.4,0.07,400,false);   /* the bass */
    if(music.bar%8!==7) for(let s=0;s<8;s++){ if(Math.random()>(s%2?0.18:0.42)) continue;   /* the music box: on the beats more than between them */
      const pool=PENTA.filter(n=>ch.some(c=>(n-c)%12===0)||Math.random()<0.35), near=pool.filter(n=>Math.abs(n-music.last)<=5), n=(near.length?near:pool)[Math.floor(Math.random()*(near.length?near:pool).length)]; music.last=n;
      const tt=t+s*BEAT/2+(Math.random()-0.5)*0.03; voice('sine',mf(n),tt,0.005,0.02,1.8,0.075,5000); voice('sine',mf(n)*3,tt,0.003,0.01,0.5,0.012,8000); }
    music.next+=barLen; music.bar++; } }
function noise(dur,type,freq,q,vol,attack,f2){ if(!AC) return; const t=AC.currentTime, s=AC.createBufferSource(); s.buffer=noiseBuf; const f=AC.createBiquadFilter(); f.type=type; f.frequency.setValueAtTime(freq,t); if(f2) f.frequency.exponentialRampToValueAtTime(f2,t+dur); f.Q.value=q||1;
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+(attack||0.01)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); s.connect(f); f.connect(g); g.connect(master); s.start(t,Math.random()); s.stop(t+dur+0.05); }
function tone(freq,dur,type,vol,delay,f2){ if(!AC) return; const t=AC.currentTime+(delay||0), o=AC.createOscillator(); o.type=type||'sine'; o.frequency.setValueAtTime(freq,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+0.05); }
function sfx(k,v){ if(!AC||muted) return; v=v||1;
  if(k==='dig'){ noise(0.22,'bandpass',1100,0.9,0.5*v,0.01,500); tone(90,0.16,'sine',0.25*v); }
  else if(k==='pour'){ noise(0.55,'bandpass',1700,0.7,0.28*v,0.06,900); }
  else if(k==='pat'){ noise(0.12,'lowpass',420,1,0.55*v); tone(80,0.12,'sine',0.35*v); }
  else if(k==='step'){ noise(0.07,'bandpass',1500+Math.random()*500,1.2,0.12*v); }
  else if(k==='jump'){ noise(0.1,'bandpass',1300,1,0.15*v); }
  else if(k==='land'){ noise(0.16,'lowpass',500,1,0.4*v); tone(70,0.14,'sine',0.25*v); }
  else if(k==='found'){ [523,659,784,1047].forEach((f,i)=>tone(f,0.5,'triangle',0.22,i*0.09)); }
  else if(k==='goal'){ tone(784,0.35,'triangle',0.2); tone(1175,0.6,'triangle',0.18,0.12); }
  else if(k==='flutter'){ for(let i=0;i<6;i++) noise(0.04,'bandpass',2600,2,0.08,0.005); }
  else if(k==='curl'){ tone(420,0.18,'triangle',0.18,0,180); tone(260,0.12,'sine',0.15,0.12); }
  else if(k==='spring'){ tone(160,0.35,'triangle',0.2,0,640); }
  else if(k==='wood'){ noise(0.09,'lowpass',700,1,0.3*v); tone(160+Math.random()*30,0.08,'triangle',0.12*v); }
  else if(k==='creak'){ const o=tone(170,1.1,'sawtooth',0.035,0.05,120); noise(1.0,'bandpass',900,6,0.05,0.2,600); tone(240,0.5,'sawtooth',0.02,0.45,300); }
  else if(k==='whoosh'){ noise(0.9,'bandpass',600,0.7,0.18,0.3,2400); }
  else if(k==='thump'){ tone(70,0.2,'sine',0.3*v); noise(0.12,'lowpass',400,1,0.2*v); } }
let birdT=6; function stepAudio(dt){ if(!AC||muted) return;
  let near=1e9; for(const f of FLIERS) if(f.kind==='bee') near=Math.min(near,Math.hypot(f.x-camera.position.x,f.y-camera.position.y,f.z-camera.position.z));
  buzz.gain.value=damp(buzz.gain.value,0.09*(1-smooth(2,20,near)),6,dt);
  if(forest){ const outside=camera.position.z>HALF+WALL_T-0.5; forest.out.gain.value=damp(forest.out.gain.value,outside?1:0.6,1.5,dt); } }

/* ---------- the forest: dense, all round, all the time ----------
   Out on the lawn it is a deep wood to someone Lennon's size. Birds of half a dozen kinds call from every side, near and far (each call is
   placed left or right and dulled with distance), crickets chirp in the grass, cicadas swell and fade, the leaves overhead rustle in gusts,
   and now and then a woodpecker drums somewhere off in the big tree. It is quieter, but still there, down in the sandbox. */
let forest=null;
function startForest(){ if(!AC||forest) return; const out=AC.createGain(); out.gain.setValueAtTime(0.0001,AC.currentTime); out.gain.exponentialRampToValueAtTime(1,AC.currentTime+3); out.connect(master);
  const bed=(freq,q,vol)=>{ const s=AC.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q; const g=AC.createGain(); g.gain.value=vol; s.connect(f); f.connect(g); g.connect(out); s.start(0,Math.random()*1.5); return g; };
  const leaves=bed(2200,0.6,0.012), canopy=bed(900,0.5,0.01);   /* the leaves, high and low; their gusts are scheduled below */
  const crickets=[0,1,2,3,4,5].map(i=>({f:4300+Math.random()*900,per:0.42+Math.random()*0.4,next:AC.currentTime+Math.random(),pan:Math.random()*1.6-0.8,vol:0.012+Math.random()*0.014}));
  forest={out,leaves,canopy,crickets,next:AC.currentTime+0.4,gust:AC.currentTime+2,cicada:AC.currentTime+6,peck:AC.currentTime+12};
  setInterval(scheduleForest,200); }
function spot(pan,vol,far){ const p=AC.createStereoPanner(); p.pan.value=pan; const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=far?2600:14000; const g=AC.createGain(); g.gain.value=vol; p.connect(f); f.connect(g); g.connect(forest.out); return p; }
function fnote(d,type,freq,t,dur,vol,f2,att){ const o=AC.createOscillator(); o.type=type; o.frequency.setValueAtTime(freq,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+(att||0.008)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(d); o.start(t); o.stop(t+dur+0.05); return o; }
function fnoise(d,t,dur,freq,q,vol){ const s=AC.createBufferSource(); s.buffer=noiseBuf; const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q; const g=AC.createGain();
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.003); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); s.connect(f); f.connect(g); g.connect(d); s.start(t,Math.random()); s.stop(t+dur+0.02); }
const R_=(a,b)=>a+Math.random()*(b-a);
const BIRDS={
  chirp:(d,t)=>{ const f=R_(3200,4600), n=3+Math.floor(R_(0,4)); for(let i=0;i<n;i++) fnote(d,'sine',f,t+i*0.09,0.06,1,f*1.3); return n*0.09; },
  warble:(d,t)=>{ const n=8+Math.floor(R_(0,7)); let f=R_(3000,4200); for(let i=0;i<n;i++){ f=clamp(f*R_(0.85,1.18),2600,5600); fnote(d,'triangle',f,t+i*0.065,0.06,0.8,f*R_(0.9,1.15)); } return n*0.065; },
  trill:(d,t)=>{ const f=R_(3800,5200), n=10+Math.floor(R_(0,10)); for(let i=0;i<n;i++) fnote(d,'sine',f*(1-i*0.004),t+i*0.034,0.022,0.8); return n*0.034; },
  thrush:(d,t)=>{ const b=R_(1500,2300), ks=[1,1.25,1.5,2,1.68]; let tt=t; for(let i=0;i<3+Math.floor(R_(0,3));i++){ const f=b*ks[Math.floor(R_(0,5))], o=fnote(d,'sine',f,tt,0.22,0.9,f*R_(0.96,1.04),0.02); o.detune.setValueAtTime(0,tt); o.detune.linearRampToValueAtTime(R_(-30,30),tt+0.2); tt+=0.24; }
    for(let i=0;i<8;i++) fnote(d,'sine',b*2.4,tt+i*0.025,0.02,0.4); return tt-t+0.2; },
  dove:(d,t)=>{ const b=R_(420,500); [[0,0.36,1],[0.42,0.55,1.12],[1.05,0.32,1],[1.45,0.32,0.98]].forEach(([o,du,k])=>fnote(d,'sine',b*k,t+o,du,0.9,b*k*0.96,0.08)); return 1.8; },
  whistle:(d,t)=>{ const n=2+Math.floor(R_(0,3)); for(let i=0;i<n;i++) fnote(d,'sine',R_(4000,4500),t+i*0.3,0.24,0.9,R_(2100,2500),0.02); return n*0.3; } };
const KINDS=Object.keys(BIRDS);
function scheduleForest(){ if(!forest||!AC) return; const now=AC.currentTime, until=now+0.6, F=forest, dense=camera.position.z>HALF+WALL_T-0.5?1:0.5;
  while(F.next<until){ const k=KINDS[Math.floor(Math.random()*KINDS.length)], far=Math.random()<0.5, d=spot(R_(-0.95,0.95),(far?0.02:0.045)*R_(0.6,1.2),far);
    const len=BIRDS[k](d,F.next); if(Math.random()<0.35) BIRDS[k](d,F.next+len+R_(0.2,0.6));   /* some answer themselves */
    F.next+=R_(0.15,0.9)/dense; }
  for(const c of F.crickets){ while(c.next<until){ const d=spot(c.pan,c.vol,false); for(let i=0;i<3;i++) fnote(d,'sine',c.f,c.next+i*0.045,0.018,1,0,0.003); c.next+=c.per*R_(0.92,1.08); } }
  if(F.gust<until){ const t=F.gust, g=R_(0.03,0.07); for(const [n,base] of [[F.leaves,0.012],[F.canopy,0.01]]){ n.gain.setValueAtTime(base,t); n.gain.linearRampToValueAtTime(g*(base/0.012),t+R_(0.8,1.6)); n.gain.linearRampToValueAtTime(base,t+R_(2.6,4.2)); } F.gust=t+R_(3,8); }
  if(F.cicada<until){ const t=F.cicada, d=spot(R_(-0.7,0.7),0.03,false), s=AC.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=R_(4800,6200); f.Q.value=7;
    const g=AC.createGain(), am=AC.createOscillator(), ag=AC.createGain(); am.frequency.value=R_(80,130); ag.gain.value=0.5; am.connect(ag); ag.connect(g.gain); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.6,t+2); g.gain.linearRampToValueAtTime(0.5,t+4); g.gain.linearRampToValueAtTime(0.0001,t+6.5);
    s.connect(f); f.connect(g); g.connect(d); s.start(t); s.stop(t+6.6); am.start(t); am.stop(t+6.6); F.cicada=t+R_(12,26); }
  if(F.peck<until){ const t=F.peck, d=spot(R_(-0.9,0.9),0.05,true); let tt=t; for(let i=0;i<16;i++){ fnoise(d,tt,0.012,1500,3,1); tt+=0.06-i*0.0018; } F.peck=t+R_(14,30); } }

/* ---------- Lennon starts in the garden, on the lawn at the foot of the wall, and walks in himself ----------
   The red door opens as he comes up to it and shuts behind him once he is through. Inside, the sandbox loads while he climbs and is swapped
   in for the garden (see the two worlds, below). The top door opens as he reaches it; he walks out through the gap in the board, and
   drops into the sand. */
const S_=STAIR, ZC=S_.Zd+15;
PL.x=-1.2; PL.z=ZC; PL.y=LAWN; PL.yaw=0.08; PL.pitch=0.32;   /* looking up the wall, the door a little right of the middle */
const WAYIN={zone:'garden',load:-1,front:0,top:0,opened:false,shut:false,topOpen:false,landed:false};
/* which world's solids and ground Lennon is in: the garden's flat lawn, or the sandbox's sand (and the lawn outside it) */
const PHYS={garden:{list:GSOLIDS,base:()=>LAWN},box:{list:SOLIDS,base:(x,z)=>Math.abs(x)<HALF&&Math.abs(z)<HALF?heightAt(x,z):LAWN}};
let phys=PHYS.garden;
/* ---------- the two worlds ----------
   active is the one drawn. The sandbox is loaded while Lennon is in the stairwell, a step at a time, one step a frame: its shaders made,
   then it is drawn four times, once each way, into a tiny picture nobody sees, which sends all of it to the graphics card. Then it takes
   the garden's place, and the garden is thrown away. */
let active=gScene;
const warmRT=new THREE.WebGLRenderTarget(64,64), warmCam=new THREE.PerspectiveCamera(110,1,0.5,900);
function loadStep(){ const k=WAYIN.load; if(k===0) renderer.compile(scene,camera); else if(k===5) drawAllMirrors(camera,scene);
  else if(k<=4){ warmCam.position.set(0,26,0); warmCam.rotation.set(-0.35,(k-1)*Math.PI/2,0,'YXZ'); warmCam.updateMatrixWorld(); renderer.setRenderTarget(warmRT); renderer.render(scene,warmCam); renderer.setRenderTarget(null); }
  WAYIN.load++; }
/* throw a world (or part of one) away: everything in it that the sandbox does not also use */
function keepSet(root,skip){ const keep=new Set(), add=o=>{ if(o===skip) return; if(o.geometry) keep.add(o.geometry); const ms=o.material?[].concat(o.material):[]; for(const m of ms){ keep.add(m); for(const k in m) if(m[k]&&m[k].isTexture) keep.add(m[k]); } o.children.forEach(add); }; add(root); return keep; }
function throwAway(root,keep){ root.traverse(o=>{ if(o.geometry&&!keep.has(o.geometry)) o.geometry.dispose(); const ms=o.material?[].concat(o.material):[]; for(const m of ms){ if(keep.has(m)) continue; for(const k in m) if(m[k]&&m[k].isTexture&&!keep.has(m[k])) m[k].dispose(); m.dispose(); } }); if(root.parent) root.parent.remove(root); }
function swapWorlds(){ active=scene; scene.add(points); const g=gScene; setTimeout(()=>{ const keep=keepSet(scene); keep.add(INK_MAT); throwAway(g,keep); if(gSun.shadow.map) gSun.shadow.map.dispose(); g.clear(); },0); }
function dropStair(){ for(let i=SOLIDS.length-1;i>=0;i--) if(SOLIDS[i].tag==='stair') SOLIDS.splice(i,1);   /* its solids go too */
  for(const l of STUB.userData.lights){ const w=new THREE.Vector3(); l.getWorldPosition(w); l.intensity=0; scene.add(l); l.position.copy(w); }   /* (the lamps stay, dark, so no shader has to be remade) */
  const keep=keepSet(scene,STUB); keep.add(INK_MAT); throwAway(STUB,keep); }
function loadAll(){ if(WAYIN.load<0) WAYIN.load=0; while(WAYIN.load<=5) loadStep(); }
function stepWayIn(dt){ const W=WAYIN;
  if(W.zone==='garden'||W.zone==='stair'){
    /* the front door: opens as he comes up to it, shuts behind him once he is well inside */
    if(!W.opened&&Math.hypot(PL.x,PL.z-(S_.Zd+1))<3.4){ W.opened=true; sfx('creak'); }
    if(W.opened&&!W.shut&&PL.z<S_.Zd-2.4){ W.shut=true; W.zone='stair'; sfx('creak'); }
    const want=W.opened&&!W.shut?-1.95:0, was=W.front; W.front=damp(W.front,want,W.shut?5:3,dt); if(W.shut&&was<-0.08&&W.front>=-0.08) sfx('thump',0.8);
    DOOR.pivot.rotation.y=W.front; DOOR.frontSolid.off=W.front<-0.5;
    /* in the stairwell, with the door shut: load the sandbox a step a frame, then swap it in */
    if(active===gScene&&W.shut&&W.front>-0.03){ if(W.load<0) W.load=0; if(W.load<=5) loadStep(); else if(PL.z<S_.Zd-3) { swapWorlds(); phys=PHYS.box; } }
    if(active===gScene&&PL.z<S_.Zw+4){ loadAll(); swapWorlds(); phys=PHYS.box; }   /* (if he runs up faster than it loads) */
    /* the top door: opens as he reaches it, once the sandbox is there behind it */
    if(active===scene&&!W.topOpen&&Math.hypot(PL.x,PL.z-(S_.Zw+1.2))<3.2&&PL.y>S_.top-3){ W.topOpen=true; sfx('creak'); }
    W.top=damp(W.top,W.topOpen?1.9:0,3,dt); for(const d of DOOR.tops) d.rotation.y=W.top; for(const s of DOOR.topSolids) s.off=W.top>0.6;
    if(active===scene&&PL.z<HALF-0.2) W.zone='box'; }
  if(W.zone==='box'&&!W.landed&&PL.ground&&PL.on!=='wall'&&PL.on!=='stair'&&PL.on!=='gap') landed(); }
function landed(){ WAYIN.landed=true; dropStair(); spray(PL.x,PL.y,PL.z,60,4,2.6); sfx('land',1); ['hud','todo'].forEach(id=>$(id).classList.remove('gone'));
  if(isTouch||innerWidth<560) toggleTodo(true); toast('Lennon\'s Playpen','Something glints in the sand…'); }
/* before Play: Lennon stands where he is, breathing */
function idleCam(time){ camera.position.set(PL.x+Math.sin(time*0.23)*0.12,PL.y+EYE+0.03*Math.sin(time*0.6),PL.z); camera.rotation.set(PL.pitch+Math.sin(time*0.13)*0.015,PL.yaw+Math.sin(time*0.19)*0.02,0,'YXZ'); }
function play(){ if(started) return; started=true; ensureAudio(); $('intro').classList.add('gone'); ['keys','aim'].forEach(id=>$(id).classList.remove('gone')); $('note').classList.toggle('gone',isTouch||locked); grab(); }
$('beginBtn').addEventListener('click',play);
/* the forest can only be heard once the page has been touched: the first click or key anywhere starts the sound */
addEventListener('pointerdown',()=>ensureAudio(),{once:true}); addEventListener('keydown',()=>ensureAudio(),{once:true});
renderTodo();

/* the glare: bright when the sun is near the middle of the view and nothing solid is in front of it */
const _sv=new THREE.Vector3(), glareEl=$('glare'); let glareK=0, glareN=0, sunHidden=false;
function stepGlare(){ _sv.copy(camera.position).addScaledVector(SUN_DIR,100).project(camera); const fw=_v2.set(0,0,-1).applyQuaternion(camera.quaternion), a=fw.dot(SUN_DIR);
  if(++glareN%8===0){ let hid=rayHitsSolid(camera.position,SUN_DIR,120,phys.list)<120; for(let t=1;t<120&&!hid&&active===scene;t+=2){ const x=camera.position.x+SUN_DIR.x*t, z=camera.position.z+SUN_DIR.z*t; if(Math.abs(x)<HALF&&Math.abs(z)<HALF&&camera.position.y+SUN_DIR.y*t<heightAt(x,z)) hid=true; } sunHidden=hid; }
  glareK=damp(glareK,a>0.55&&_sv.z<1&&!sunHidden?smooth(0.55,0.97,a):0,5,1/60);
  glareEl.style.opacity=(glareK*0.9).toFixed(3); glareEl.style.setProperty('--gx',((_sv.x*0.5+0.5)*100).toFixed(1)+'%'); glareEl.style.setProperty('--gy',((-_sv.y*0.5+0.5)*100).toFixed(1)+'%'); }

/* ---------- loop ---------- */
let last=performance.now(), time=0;
function frame(now){ const dt=window.__dt||Math.min(0.05,(now-last)/1000); last=now; time+=dt;
  if(started){ stepPlayer(dt); stepWayIn(dt); } else idleCam(time);
  camera.updateMatrixWorld();
  stepShovel(dt,time); if(active===scene){ stepBugs(dt,time,{x:PL.x,z:PL.z,y:PL.y,speed:PL.speed},started&&lastDig&&time-lastDig.t<0.3?lastDig:null); stepTreasure(dt,time); flushSand(); }
  stepParticles(dt); stepHud(dt); stepAudio(dt);
  const fx=camera.position.x, fz=camera.position.z; sun.position.set(fx+SUN_DIR.x*260,SUN_DIR.y*260,fz+SUN_DIR.z*260); sun.target.position.set(fx,0,fz);
  sunDisc.position.copy(camera.position).addScaledVector(SUN_DIR,3600); stepGlare();
  if(active===gScene){ gSun.position.copy(sun.position); gSun.target.position.copy(sun.target.position); gSunDisc.position.copy(sunDisc.position); stepLight(time,camera.position); }
  poseLennon(PL,time,active); if(active===scene) stepMirrors(camera,scene,time,window.__frames||0);
  renderer.clear(); renderer.render(active,camera);
  if(started){ renderer.clearDepth(); renderer.render(vmScene,vmCam); }
  window.__frames=(window.__frames||0)+1; requestAnimationFrame(frame); }
poolsDone(); resize();
window.playpen={skipIn:()=>{ PL.x=0; PL.z=60; PL.y=heightAt(0,60); loadAll(); swapWorlds(); phys=PHYS.box; WAYIN.zone="box"; WAYIN.shut=WAYIN.opened=true; landed(); },KIDS,MIRRORS,SHINY,PUDDLE,drawAllMirrors,WAYIN,play,GSOLIDS,pushOut,groundAt,stepPlayer,phys:()=>phys,active:()=>active===scene?'sandbox':'garden',gScene,STUB,ensureAudio,music:()=>music,scene,renderer,P,DAND,LEAVES,TOYS,PL,stats,done,TREASURE,BUGS,SOLIDS,heightAt,dig,drop,pat,keys,act:a=>{ wantAct=a; },jump:()=>{ wantJump=true; },start:()=>play(),goal,look};   /* for testing */
{ const b=$('beginBtn'); b.disabled=false; b.textContent='Play'; }
requestAnimationFrame(frame);
