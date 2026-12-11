/* ---------- the bugs ----------
   As big to Lennon as a dog, a pony, a kite. Every one of them keeps out of the toys and away from the boards, and most of them keep out of
   Lennon's way too. BODIES are the round shapes Lennon bumps into. */
const BUGS=[], BODIES=[];
const ball=(mat,r,sx,sy,sz,x,y,z,parent,ink)=>{ const m=part(new THREE.SphereGeometry(r,16,12),mat,x,y,z,parent,ink); m.scale.set(sx,sy,sz); return m; };
const stick=(mat,r,len,parent,ink)=>{ const g=new THREE.CylinderGeometry(r,r*0.8,len,6); g.translate(0,-len/2,0); return part(g,mat,0,0,0,parent,ink); };
const inBounds=(x,z,m)=>Math.abs(x)<HALF-(m||3)&&Math.abs(z)<HALF-(m||3);
function blocked(x,z,r){ const o={x,z,y:heightAt(x,z)}; return pushOut(o,r,1,0.2); }
function freeSpot(r,tries){ for(let i=0;i<(tries||40);i++){ const x=(rnd()*2-1)*(HALF-8), z=(rnd()*2-1)*(HALF-8); if(!blocked(x,z,r+1)) return [x,z]; } return [0,0]; }
const angTo=(a,b)=>((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
/* stand a walker on the sand, leaning with the slope under it */
function seat(b,len){ const y=heightAt(b.x,b.z), fx=Math.sin(b.ry), fz=Math.cos(b.ry), hf=heightAt(b.x+fx*len,b.z+fz*len), hb=heightAt(b.x-fx*len,b.z-fz*len);
  b.g.position.set(b.x,y,b.z); b.g.rotation.set(0,b.ry,0,'YXZ'); b.g.rotation.x=-Math.atan2(hf-hb,2*len); return y; }
/* walk toward (tx,tz), turning no faster than turn, going round anything solid; returns how far it got */
function walk(b,dt,sp,turn,r){ const want=Math.atan2(b.tx-b.x,b.tz-b.z); b.ry+=clamp(angTo(b.ry,want),-turn*dt,turn*dt);
  const ox=b.x, oz=b.z; b.x+=Math.sin(b.ry)*sp*dt; b.z+=Math.cos(b.ry)*sp*dt;
  const o={x:b.x,z:b.z,y:heightAt(b.x,b.z)}; if(pushOut(o,r,1,0.2)){ b.x=o.x; b.z=o.z; b.stuck=(b.stuck||0)+dt; } else b.stuck=0;
  b.x=clamp(b.x,-HALF+2,HALF-2); b.z=clamp(b.z,-HALF+2,HALF-2); return Math.hypot(b.x-ox,b.z-oz); }
function legSet(parent,mat,pts,r,up,lo){ return pts.map(([x,y,z,sd,ph])=>{ const piv=new THREE.Group(); piv.position.set(x,y,z); parent.add(piv);
  const a=stick(mat,r,up,piv,false); a.rotation.z=sd*1.15; const knee=new THREE.Group(); knee.position.set(sd*Math.sin(1.15)*up,-Math.cos(1.15)*up,0); piv.add(knee);
  const b=stick(mat,r*0.8,lo,knee,false); b.rotation.z=-sd*0.35; return {piv,ph,sd}; }); }
function stepLegs(legs,ph,amt){ for(const l of legs){ const s=Math.sin(ph+l.ph); l.piv.rotation.y=s*0.45*amt; l.piv.rotation.z=Math.max(0,Math.cos(ph+l.ph))*0.35*amt*l.sd; } }
const SIX=(x0,y,z0,dz,sp)=>[[-x0,y,z0-dz,-1,0],[-x0,y,z0,-1,Math.PI],[-x0,y,z0+dz,-1,0],[x0,y,z0-dz,1,Math.PI],[x0,y,z0,1,0],[x0,y,z0+dz,1,Math.PI]].map(a=>(a[0]*=sp||1,a));

/* --- ants: a line of them, coming and going between their hill and the cookie, carrying crumbs home --- */
const ANT_PATH=[[FEAT.hill.x,FEAT.hill.z],[60,52],[50,47],[43,52],[COOKIE.x+2,COOKIE.z-2]];
const antLen=(()=>{ let L=0; for(let i=1;i<ANT_PATH.length;i++) L+=Math.hypot(ANT_PATH[i][0]-ANT_PATH[i-1][0],ANT_PATH[i][1]-ANT_PATH[i-1][1]); return L; })();
function alongAnt(s){ let d=s*antLen; for(let i=1;i<ANT_PATH.length;i++){ const a=ANT_PATH[i-1], b=ANT_PATH[i], l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(d<=l||i===ANT_PATH.length-1){ const t=clamp(d/l,0,1); return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),Math.atan2(b[0]-a[0],b[1]-a[1])]; } d-=l; } }
{ const sh=toon({color:'#7a2e22'}), dk=toon({color:'#4a1c18'}), eye=new THREE.MeshBasicMaterial({color:0x140c10}), crumbM=toon({color:'#d9a35a'});
  for(let i=0;i<11;i++){ const g=new THREE.Group(), body=new THREE.Group(); g.add(body); body.position.y=0.55; scene.add(g);
    ball(sh,0.42,1,0.85,1.3,0,0.05,-0.75,body); ball(dk,0.13,1,1,1.2,0,-0.02,-0.22,body); ball(sh,0.24,0.95,0.9,1.6,0,0.02,0.12,body); ball(sh,0.3,1,0.92,1.05,0,0.12,0.66,body);
    ball(eye,0.08,1,1,1,-0.2,0.2,0.78,body,false); ball(eye,0.08,1,1,1,0.2,0.2,0.78,body,false);
    for(const s of [-1,1]){ const an=new THREE.Group(); an.position.set(s*0.12,0.34,0.84); body.add(an); const a=stick(dk,0.035,0.5,an,false); a.rotation.set(-2.4,0,s*0.5); const e=new THREE.Group(); e.position.set(s*0.2,0.33,0.3); an.add(e); const b2=stick(dk,0.03,0.55,e,false); b2.rotation.set(-1.4,0,-s*0.4); }
    const mand=ball(dk,0.08,2.4,0.6,1,0,0.02,0.95,body,false);
    const legs=legSet(body,dk,SIX(0.14,-0.02,0.12,0.18),0.035,0.5,0.62);
    const crumb=ball(crumbM,0.26,1,0.8,1,0,0.2,1.15,body); crumb.visible=false;
    const a={kind:'ant',g,body,legs,crumb,s:i/11,dir:i%2?1:-1,lat0:(rnd()-0.5)*1.2,lat:0,ph:rnd()*6,wait:0,hide:0,sp:2.1+rnd()*0.5};
    a.lat=a.lat0; a.crumb.visible=a.dir<0; a.body_=BODIES.push({x:0,z:0,r:0.6,y:0,h:1})-1; BUGS.push(a); } }
function stepAnt(a,dt,P){ const B=BODIES[a.body_];
  if(a.hide>0){ a.hide-=dt; a.g.visible=false; B.r=0; if(a.hide<=0){ a.g.visible=true; a.dir=1; a.s=0; a.crumb.visible=false; } return; }
  B.r=0.6;
  if(a.wait>0){ a.wait-=dt; if(a.wait<=0){ a.dir=-1; a.crumb.visible=true; } stepLegs(a.legs,a.ph,0.2); return; }
  let [x,z,h]=alongAnt(a.s); const nx=Math.cos(h), nz=-Math.sin(h);
  /* sidestep Lennon, a little more each moment he is in the way, and drift back to the line after */
  const px=x+nx*a.lat, pz=z+nz*a.lat, dd=Math.hypot(px-P.x,pz-P.z); if(dd<2.4){ const side=Math.sign((px-P.x)*nx+(pz-P.z)*nz)||1; a.lat+=side*dt*4*(2.4-dd); } else a.lat=damp(a.lat,a.lat0,1.2,dt); a.lat=clamp(a.lat,-4,4);
  const slow=dd<2.4?0.6:1; a.s+=a.dir*a.sp*slow*dt/antLen; a.ph+=dt*a.sp*slow*5.2;
  if(a.s>=1){ a.s=1; a.wait=1.2+rnd()*1.5; }
  if(a.s<=0){ a.s=0; a.hide=2+rnd()*4; }
  [x,z,h]=alongAnt(a.s); a.x=x+Math.cos(h)*a.lat; a.z=z-Math.sin(h)*a.lat; a.ry=a.dir>0?h:h+Math.PI;
  const o={x:a.x,z:a.z,y:heightAt(a.x,a.z)}; pushOut(o,0.5,1,0.2); a.x=o.x; a.z=o.z;
  const y=seat(a,0.8); a.body.position.y=0.55+Math.abs(Math.sin(a.ph))*0.04; stepLegs(a.legs,a.ph,1); B.x=a.x; B.z=a.z; B.y=y; }

/* --- ladybirds: they bumble about, and when Lennon comes close they open up and fly off somewhere else --- */
const spotsTex=celTex(256,128,(x,W,H)=>{ x.fillStyle='#e2412f'; x.fillRect(0,0,W,H); x.fillStyle='#1d1620'; [[40,40,16],[90,70,14],[40,96,12],[166,40,16],[216,70,14],[166,96,12],[128,20,10]].forEach(([a,b,r])=>{ x.beginPath(); x.arc(a,b,r,0,7); x.fill(); }); });
{ const blk=toon({color:'#1d1620'}), wht=toon({color:'#fff7ee'}), red=toon({map:spotsTex,emissive:0xffffff,emissiveMap:gleamTex}), gauze=new THREE.MeshBasicMaterial({color:0xe8eef6,transparent:true,opacity:0.55,side:THREE.DoubleSide,depthWrite:false});
  for(let i=0;i<5;i++){ const g=new THREE.Group(), body=new THREE.Group(); g.add(body); body.position.y=0.32; scene.add(g);
    ball(blk,0.42,1,0.55,1.15,0,0,-0.02,body); const head=ball(blk,0.22,1.1,0.8,0.8,0,0.02,0.5,body); ball(wht,0.09,1,0.8,0.6,-0.13,0.08,0.62,body,false); ball(wht,0.09,1,0.8,0.6,0.13,0.08,0.62,body,false);
    const cases=[-1,1].map(sd=>{ const piv=new THREE.Group(); piv.position.set(0,0.06,0.3); body.add(piv); const m=part(new THREE.SphereGeometry(0.5,16,10,sd>0?0:Math.PI,Math.PI,0,Math.PI/2),red,0,0,-0.34,piv); m.scale.set(1,0.9,1.25); return piv; });
    const wings=[-1,1].map(sd=>{ const piv=new THREE.Group(); piv.position.set(sd*0.1,0.12,0.15); body.add(piv); const w=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.45),gauze); w.position.x=sd*0.55; w.rotation.x=-Math.PI/2; piv.add(w); piv.visible=false; return piv; });
    const legs=legSet(body,blk,SIX(0.2,-0.08,0.0,0.2),0.03,0.25,0.3);
    const [x,z]=freeSpot(1); const b={kind:'lady',g,body,cases,wings,legs,x,z,ry:rnd()*6,tx:x,tz:z,ph:0,fly:0,T:0,f0:null,f1:null,pause:rnd()*3};
    b.body_=BODIES.push({x,z,r:0.5,y:0,h:0.7})-1; BUGS.push(b); } }
function stepLady(b,dt,P,time){ const B=BODIES[b.body_], d=Math.hypot(b.x-P.x,b.z-P.z);
  if(b.fly>0){ b.fly+=dt; const t=clamp(b.fly/b.T,0,1), u=smooth(0,1,t); b.x=lerp(b.f0[0],b.f1[0],u); b.z=lerp(b.f0[1],b.f1[1],u);
    const y=lerp(b.f0[2],heightAt(b.x,b.z),u)+Math.sin(t*Math.PI)*b.arc; b.g.position.set(b.x,y,b.z); b.g.rotation.set(0,b.ry,0,'YXZ'); b.g.rotation.x=-0.35*Math.sin(t*Math.PI);
    const open=t<0.08?t/0.08:t>0.92?(1-t)/0.08:1; b.cases.forEach((c,i)=>{ c.rotation.z=(i?-1:1)*0.9*open; c.rotation.x=-0.5*open; }); b.wings.forEach((w,i)=>{ w.visible=open>0.3; w.rotation.z=(i?-1:1)*Math.sin(time*60)*0.8; });
    B.r=0; if(t>=1){ b.fly=0; b.wings.forEach(w=>w.visible=false); b.cases.forEach(c=>c.rotation.set(0,0,0)); b.pause=2; } return; }
  B.r=0.5;
  if(d<3.2){ let tx=0,tz=0; for(let k=0;k<20;k++){ const a=rnd()*6.283, r=14+rnd()*16; tx=b.x+Math.cos(a)*r; tz=b.z+Math.sin(a)*r; if(inBounds(tx,tz,6)&&!blocked(tx,tz,1.5)) break; }
    b.f0=[b.x,b.z,b.g.position.y]; b.f1=[tx,tz]; b.T=Math.hypot(tx-b.x,tz-b.z)/7+0.6; b.arc=3+rnd()*3; b.fly=1e-4; b.ry=Math.atan2(tx-b.x,tz-b.z); stats.flew++; sfx('flutter'); return; }
  if(b.pause>0){ b.pause-=dt; stepLegs(b.legs,b.ph,0); seat(b,0.5); B.x=b.x; B.z=b.z; return; }
  if(Math.hypot(b.tx-b.x,b.tz-b.z)<0.6||b.stuck>1){ for(let k=0;k<10;k++){ const a=rnd()*6.283, r=3+rnd()*8; b.tx=clamp(b.x+Math.cos(a)*r,-HALF+4,HALF-4); b.tz=clamp(b.z+Math.sin(a)*r,-HALF+4,HALF-4); if(!blocked(b.tx,b.tz,1)) break; } b.pause=rnd()<0.4?1+rnd()*2:0; }
  const m=walk(b,dt,0.75,2.2,0.5); b.ph+=m*9; stepLegs(b.legs,b.ph,1); const y=seat(b,0.5); B.x=b.x; B.z=b.z; B.y=y; }

/* --- pill bugs: armoured and slow. Come too close and one rolls up into a ball, and a ball can be pushed, and rolls down hills --- */
const bandTex=celTex(64,256,(x,W,H)=>{ x.fillStyle='#737786'; x.fillRect(0,0,W,H); for(let k=0;k<9;k++){ x.fillStyle='#5b5e6b'; x.fillRect(0,k/9*H,W,H/9*0.28); x.fillStyle='#9a9dab'; x.fillRect(0,k/9*H+H/9*0.3,W,3); } });
{ const plate=toon({color:'#7a7e8c'}), plateD=toon({color:'#636674'}), ballM=toon({map:bandTex}), dk=toon({color:'#3e3f48'});
  for(let i=0;i<4;i++){ const g=new THREE.Group(), body=new THREE.Group(); g.add(body); scene.add(g);
    for(let k=0;k<8;k++){ const t=k/7, w=0.62*Math.sin(0.35+t*2.4)+0.1; ball(k%2?plateD:plate,1,w,w*0.72,0.26,0,0.26,-0.85+k*0.24,body); }
    for(const s of [-1,1]){ const an=stick(dk,0.04,0.7,body,false); an.position.set(s*0.12,0.3,0.95); an.rotation.set(-2.1,0,s*0.6); }
    const legs=[]; for(let k=0;k<7;k++) for(const s of [-1,1]){ const l=stick(dk,0.035,0.32,body,false); l.position.set(s*0.4,0.18,-0.6+k*0.2); l.rotation.z=s*0.5; legs.push({m:l,s,ph:k*0.9+(s>0?Math.PI:0)}); }
    const bl=part(new THREE.SphereGeometry(0.78,20,14),ballM,0,0.78,0,g); bl.visible=false;
    const [x,z]=freeSpot(1.2); const b={kind:'pill',g,body,legs,bl,x,z,ry:rnd()*6,tx:x,tz:z,ph:0,curl:0,calm:0,vx:0,vz:0,roll:new THREE.Quaternion()};
    b.body_=BODIES.push({x,z,r:0.75,y:0,h:1})-1; BUGS.push(b); } }
const _ax=new THREE.Vector3(), _qq=new THREE.Quaternion();
function stepPill(b,dt,P,dug){ const B=BODIES[b.body_], d=Math.hypot(b.x-P.x,b.z-P.z), near=d<2.8||(dug&&Math.hypot(b.x-dug.x,b.z-dug.z)<3);
  if(near&&b.curl===0){ b.curl=1e-3; stats.rolled++; sfx('curl'); }
  if(b.curl>0){ b.curl=Math.min(1,b.curl+dt*4); b.calm=near?0:b.calm+dt;
    /* the ball: pushed by Lennon walking into it, pulled downhill, slowed by the sand */
    const R=0.78, pd=Math.hypot(b.x-P.x,b.z-P.z); if(pd<R+0.45&&P.y<heightAt(b.x,b.z)+1.4){ const nx=(b.x-P.x)/(pd||1), nz=(b.z-P.z)/(pd||1), push=Math.max(1.2,P.speed*1.15); b.vx=lerp(b.vx,nx*push,0.6); b.vz=lerp(b.vz,nz*push,0.6); b.calm=0; }
    const [sx,sz]=slopeAt(b.x,b.z); b.vx-=sx*9*dt; b.vz-=sz*9*dt; const f=Math.exp(-1.1*dt); b.vx*=f; b.vz*=f;
    b.x+=b.vx*dt; b.z+=b.vz*dt; const o={x:b.x,z:b.z,y:heightAt(b.x,b.z)}; if(pushOut(o,R,1,0.2)){ b.vx*=-0.4; b.vz*=-0.4; } b.x=o.x; b.z=o.z;
    if(Math.abs(b.x)>HALF-R){ b.x=Math.sign(b.x)*(HALF-R); b.vx*=-0.4; } if(Math.abs(b.z)>HALF-R){ b.z=Math.sign(b.z)*(HALF-R); b.vz*=-0.4; }
    const sp=Math.hypot(b.vx,b.vz); if(sp>0.01){ _ax.set(b.vz,0,-b.vx).normalize(); _qq.setFromAxisAngle(_ax,sp*dt/R); b.roll.premultiply(_qq); }
    const k=smooth(0,0.5,b.curl); b.body.visible=k<0.5; b.body.scale.setScalar(1-k*0.6); b.bl.visible=k>=0.5; b.bl.scale.setScalar(0.6+0.4*k); b.bl.quaternion.copy(b.roll);
    b.g.position.set(b.x,heightAt(b.x,b.z),b.z); b.g.rotation.set(0,0,0); b.bl.position.y=R;
    B.x=b.x; B.z=b.z; B.r=R; B.y=b.g.position.y;
    if(b.calm>5&&sp<0.25){ b.curl=0; b.body.visible=true; b.body.scale.setScalar(1); b.bl.visible=false; b.ry=Math.atan2(b.vx||1,b.vz||0); b.tx=b.x; b.tz=b.z; }
    return; }
  if(Math.hypot(b.tx-b.x,b.tz-b.z)<0.8||b.stuck>1){ const a=rnd()*6.283, r=4+rnd()*8; b.tx=clamp(b.x+Math.cos(a)*r,-HALF+4,HALF-4); b.tz=clamp(b.z+Math.sin(a)*r,-HALF+4,HALF-4); }
  const m=walk(b,dt,0.55,1.4,0.75); b.ph+=m*14; for(const l of b.legs) l.m.rotation.x=Math.sin(b.ph+l.ph)*0.5; const y=seat(b,0.8); B.x=b.x; B.z=b.z; B.y=y; B.r=0.75; }

/* --- the big ground beetle: slow, shiny, takes no notice of anybody --- */
const shellTex=celTex(128,256,(x,W,H)=>{ const gr=x.createLinearGradient(0,0,W,0); gr.addColorStop(0,'#2a2f5a'); gr.addColorStop(0.5,'#2f7a5a'); gr.addColorStop(1,'#2a2f5a'); x.fillStyle=gr; x.fillRect(0,0,W,H);
  x.fillStyle='rgba(20,16,30,.55)'; for(let k=1;k<8;k++) x.fillRect(k/8*W-1.5,0,3,H); x.fillStyle='#4fa080'; x.fillRect(W/2-2,0,4,H); });
{ const shell=toon({map:shellTex,emissive:0xffffff,emissiveMap:gleamTex}), blk=toon({color:'#1f1d2a'});
  const g=new THREE.Group(), body=new THREE.Group(); g.add(body); body.position.y=0.95; scene.add(g);
  ball(shell,1,1,0.5,1.7,0,0.1,-0.7,body); ball(blk,0.62,1.15,0.6,0.85,0,0.05,0.85,body); ball(blk,0.45,1,0.7,0.9,0,0.0,1.55,body);
  for(const s of [-1,1]){ const m=part(new THREE.ConeGeometry(0.12,0.9,6),blk,s*0.22,-0.05,2.05,body,false); m.rotation.set(Math.PI/2,0,-s*0.5); const an=stick(blk,0.04,1.4,body,false); an.position.set(s*0.25,0.15,1.8); an.rotation.set(-2.2,0,s*0.7); }
  const legs=legSet(body,blk,SIX(0.45,-0.15,0.6,0.5),0.06,1.0,1.25);
  const [x,z]=[-10,-70]; const b={kind:'beetle',g,body,legs,x,z,ry:0.4,tx:x,tz:z,ph:0};
  b.body_=BODIES.push({x,z,r:1.4,y:0,h:1.6})-1; BUGS.push(b); }
function stepBeetle(b,dt){ const B=BODIES[b.body_];
  if(Math.hypot(b.tx-b.x,b.tz-b.z)<1.5||b.stuck>1.5){ for(let k=0;k<12;k++){ const a=rnd()*6.283, r=12+rnd()*20; b.tx=clamp(b.x+Math.cos(a)*r,-HALF+6,HALF-6); b.tz=clamp(b.z+Math.sin(a)*r,-HALF+6,HALF-6); if(!blocked(b.tx,b.tz,2)) break; } }
  const m=walk(b,dt,1.0,0.9,1.4); b.ph+=m*3.6; stepLegs(b.legs,b.ph,1); const y=seat(b,1.5); B.x=b.x; B.z=b.z; B.y=y; }

/* --- inchworms: they measure the sand, bunching up into an arch and stretching out again --- */
{ const g1=toon({color:'#9ccf4a'}), g2=toon({color:'#7fb53a'}), eye=new THREE.MeshBasicMaterial({color:0x140c10});
  for(let i=0;i<3;i++){ const g=new THREE.Group(); scene.add(g); const segs=[]; for(let k=0;k<12;k++) segs.push(ball(k%2?g2:g1,k===11?0.26:0.22,1,1,1,0,0,0,g));
    const eyes=[ball(eye,0.05,1,1,1,0,0,0,g,false),ball(eye,0.05,1,1,1,0,0,0,g,false)];
    const [x,z]=freeSpot(1); const b={kind:'worm',g,segs,eyes,x,z,ry:rnd()*6,tx:x,tz:z,p:rnd(),L:2.6,bx:x,bz:z}; BUGS.push(b); } }
function stepWorm(b,dt){ if(Math.hypot(b.tx-b.x,b.tz-b.z)<1||b.stuck>1){ const a=rnd()*6.283, r=6+rnd()*10; b.tx=clamp(b.x+Math.cos(a)*r,-HALF+4,HALF-4); b.tz=clamp(b.z+Math.sin(a)*r,-HALF+4,HALF-4); }
  const p0=b.p; b.p=(b.p+dt*0.45)%1; const want=Math.atan2(b.tx-b.x,b.tz-b.z); b.ry+=clamp(angTo(b.ry,want),-dt*0.8,dt*0.8);
  /* the front (b.x,b.z) moves out in the first half of each step; the back (bx,bz) catches up in the second */
  const fx=Math.sin(b.ry), fz=Math.cos(b.ry), L=b.L, Lmin=0.9;
  if(b.p<0.5){ const t=b.p/0.5; const d=lerp(Lmin,L,smooth(0,1,t)); b.x=b.bx+fx*d; b.z=b.bz+fz*d; }
  else { const t=(b.p-0.5)/0.5; if(p0<0.5){ b.hx=b.x; b.hz=b.z; } const d=lerp(L,Lmin,smooth(0,1,t)); b.bx=b.hx-fx*d; b.bz=b.hz-fz*d; b.x=b.hx; b.z=b.hz; }
  const o={x:b.x,z:b.z,y:0}; if(pushOut(o,0.4,1,0.2)){ b.stuck=(b.stuck||0)+dt; } else b.stuck=0;
  const d=Math.hypot(b.x-b.bx,b.z-b.bz), arch=Math.sqrt(Math.max(0,L*L-d*d))*0.45;
  b.segs.forEach((s,k)=>{ const t=k/11, x=lerp(b.bx,b.x,t), z=lerp(b.bz,b.z,t); s.position.set(x,heightAt(x,z)+0.2+Math.sin(t*Math.PI)*arch,z); });
  const hd=b.segs[11].position; b.eyes.forEach((e,i)=>{ const s=i?1:-1; e.position.set(hd.x+fz*s*0.12+fx*0.18,hd.y+0.1,hd.z-fx*s*0.12+fz*0.18); }); }

/* --- the grasshopper: sits very still, then springs a long way at once --- */
{ const gr=toon({color:'#8cc43c'}), grD=toon({color:'#6aa12a'}), eye=toon({color:'#4a3a2a'});
  const g=new THREE.Group(), body=new THREE.Group(); g.add(body); body.position.y=1.1; scene.add(g);
  ball(gr,0.5,0.9,0.95,3.2,0,0,-0.4,body); ball(grD,0.55,0.9,1.05,1.0,0,0.15,0.9,body); ball(gr,0.42,0.9,1.25,0.95,0,0.15,1.55,body);
  ball(eye,0.15,1,1.2,1,-0.32,0.35,1.65,body,false); ball(eye,0.15,1,1.2,1,0.32,0.35,1.65,body,false);
  const hind=[-1,1].map(s=>{ const piv=new THREE.Group(); piv.position.set(s*0.45,0.1,0.1); body.add(piv); const th=ball(grD,0.3,0.7,0.8,4.2,0,0.55,-0.85,piv); th.rotation.x=-0.5;
    const sh=new THREE.Group(); sh.position.set(0,1.2,-1.85); piv.add(sh); const sg=stick(gr,0.09,2.4,sh,false); sg.rotation.x=0.55; return {piv,sh}; });
  const fr=legSet(body,grD,[[-0.35,-0.2,1.2,-1,0],[0.35,-0.2,1.2,1,Math.PI],[-0.35,-0.2,0.6,-1,Math.PI],[0.35,-0.2,0.6,1,0]],0.06,0.6,0.7);
  for(const s of [-1,1]){ const an=stick(grD,0.035,2.6,body,false); an.position.set(s*0.18,0.5,1.8); an.rotation.set(-2.0,0,s*0.35); }
  const [x,z]=[-40,20]; const b={kind:'hopper',g,body,hind,x,z,ry:2,wait:3,hop:0,T:1.1,f0:null,f1:null};
  b.body_=BODIES.push({x,z,r:1.1,y:0,h:1.8})-1; BUGS.push(b); }
function stepHopper(b,dt,P){ const B=BODIES[b.body_], d=Math.hypot(b.x-P.x,b.z-P.z);
  if(b.hop>0){ b.hop+=dt; const t=clamp(b.hop/b.T,0,1); b.x=lerp(b.f0[0],b.f1[0],t); b.z=lerp(b.f0[1],b.f1[1],t);
    const y=lerp(b.f0[2],heightAt(b.x,b.z),t)+Math.sin(t*Math.PI)*b.arc; b.g.position.set(b.x,y,b.z); b.g.rotation.set(-0.5*Math.cos(t*Math.PI),b.ry,0,'YXZ');
    b.hind.forEach(h=>{ h.sh.rotation.x=t<0.15?-1.3*t/0.15:-1.3*(1-smooth(0.15,1,t)); }); B.r=0;
    if(t>=1){ b.hop=0; b.wait=2.5+rnd()*5; sfx('thump',0.5); } return; }
  B.x=b.x; B.z=b.z; B.r=1.1; b.wait-=dt;
  if(b.wait<=0||d<3.5){ let tx=0,tz=0; for(let k=0;k<24;k++){ const a=(d<3.5?Math.atan2(b.x-P.x,b.z-P.z)+(rnd()-0.5)*1.6:rnd()*6.283), r=12+rnd()*14; tx=b.x+Math.sin(a)*r; tz=b.z+Math.cos(a)*r; if(inBounds(tx,tz,6)&&!blocked(tx,tz,1.6)) break; }
    b.f0=[b.x,b.z,b.g.position.y]; b.f1=[tx,tz]; b.ry=Math.atan2(tx-b.x,tz-b.z); b.arc=5+rnd()*3; b.T=1.0+Math.hypot(tx-b.x,tz-b.z)/40; b.hop=1e-4; stats.hops++; sfx('spring'); return; }
  b.g.rotation.set(0,b.ry,0,'YXZ'); B.y=seat(b,1.4); b.hind.forEach(h=>h.sh.rotation.x=0); }

/* --- fliers: fat bumblebees going from flower to flower, and butterflies wandering high over the sandbox --- */
const FLIERS=[];
{ const blk=toon({color:'#2a2220'}), yel=toon({color:'#f4c531'}), fuzz=toon({color:'#f8dc6a'}), eye=new THREE.MeshBasicMaterial({color:0x140c10}), gauze=new THREE.MeshBasicMaterial({color:0xe8f0f8,transparent:true,opacity:0.5,depthWrite:false,side:THREE.DoubleSide});
  for(let i=0;i<4;i++){ const g=new THREE.Group(), body=new THREE.Group(); g.add(body); scene.add(g);
    ball(blk,0.5,1,0.95,1.2,0,0,-0.4,body); ball(yel,0.508,1,0.96,0.36,0,0,-0.22,body,false); ball(yel,0.46,1,0.95,0.3,0,0,-0.74,body,false); ball(fuzz,0.42,1,1,1,0,0.03,0.2,body); ball(blk,0.27,1,1,1,0,0,0.62,body);
    ball(eye,0.09,1,1.3,1,-0.17,0.05,0.74,body,false); ball(eye,0.09,1,1.3,1,0.17,0.05,0.74,body,false);
    for(let k=0;k<3;k++) for(const s of [-1,1]){ const l=stick(blk,0.035,0.55,body,false); l.position.set(s*0.2,-0.3,-0.15+k*0.2); l.rotation.z=s*0.3; }
    const wings=[-1,1].map(s=>{ const piv=new THREE.Group(); piv.position.set(s*0.18,0.34,0.12); body.add(piv); const w=new THREE.Mesh(new THREE.CircleGeometry(0.5,12),gauze); w.scale.set(1.5,0.75,1); w.position.x=s*0.62; w.rotation.x=-Math.PI/2; piv.add(w); return piv; });
    FLIERS.push({kind:'bee',g,body,wings,x:0,y:10,z:0,ry:0,to:null,t:0,ph:i*1.7,sp:5.5}); }
  const FLY=[['#f08a2c','#1d1620'],['#5aa0e8','#1d1620'],['#f2dc48','#3a2a20']];
  for(let i=0;i<3;i++){ const g=new THREE.Group(), body=new THREE.Group(); g.add(body); scene.add(g); const [c1,c2]=FLY[i];
    const wt=celTex(256,256,(x,W,H)=>{ x.fillStyle=c2; x.fillRect(0,0,W,H); x.fillStyle=c1; x.beginPath(); x.ellipse(W*0.5,H*0.5,W*0.42,H*0.4,0,0,7); x.fill(); x.strokeStyle=c2; x.lineWidth=6; for(let k=0;k<5;k++){ x.beginPath(); x.moveTo(0,H/2); x.lineTo(W,k/4*H); x.stroke(); }
      x.fillStyle='#fff7ee'; for(let k=0;k<8;k++){ x.beginPath(); x.arc(W*0.93,H*0.12+k*H*0.11,6,0,7); x.fill(); } });
    const wm=new THREE.MeshBasicMaterial({map:wt,side:THREE.DoubleSide,alphaTest:0.5}), shp=new THREE.Shape(); shp.moveTo(0,0); shp.bezierCurveTo(0.6,0.9,1.6,1.1,1.8,0.6); shp.bezierCurveTo(1.9,0.1,1.3,-0.2,0.9,-0.2); shp.bezierCurveTo(1.4,-0.5,1.3,-1.3,0.7,-1.2); shp.bezierCurveTo(0.3,-1.1,0.1,-0.5,0,0);
    const wg=new THREE.ShapeGeometry(shp,8); wg.rotateX(-Math.PI/2); { const uv=wg.attributes.uv, p=wg.attributes.position; for(let k=0;k<uv.count;k++) uv.setXY(k,p.getX(k)/1.9,(p.getZ(k)+1.2)/2.4); }
    ball(toon({color:'#2a2220'}),0.12,1,1,6,0,0,0,body);
    const wings=[-1,1].map(s=>{ const piv=new THREE.Group(); body.add(piv); const w=new THREE.Mesh(wg,wm); w.scale.set(s*1.4,1,1.4); piv.add(w); return piv; });
    FLIERS.push({kind:'fly',g,body,wings,x:(rnd()-0.5)*100,y:20,z:(rnd()-0.5)*100,ry:0,to:null,t:0,ph:i*2.3,sp:4}); } }
function nextStop(f){ if(f.kind==='bee'){ const d=DAND[Math.floor(rnd()*DAND.length)]; if(d&&!d.seedy&&rnd()<0.6) return [d.top.x,d.top.y+d.R*0.6,d.top.z,2.5+rnd()*2];
    return [(rnd()*2-1)*(HALF-10),4+rnd()*10,(rnd()*2-1)*(HALF-10),0]; }
  return [(rnd()*2-1)*(HALF+30),14+rnd()*26,(rnd()*2-1)*(HALF+30),0]; }
function stepFlier(f,dt,time){ if(!f.to){ f.to=nextStop(f); }
  const [tx,ty,tz,stay]=f.to, dx=tx-f.x, dy=ty-f.y, dz=tz-f.z, d=Math.hypot(dx,dy,dz);
  if(d<1.2){ f.t+=dt; if(f.t>stay){ f.t=0; f.to=null; } }
  else { const k=Math.min(1,f.sp*dt/d); f.x+=dx*k; f.y+=dy*k; f.z+=dz*k; f.ry+=clamp(angTo(f.ry,Math.atan2(dx,dz)),-3*dt,3*dt); }
  const bob=f.kind==='bee'?Math.sin(time*5+f.ph)*0.25:Math.sin(time*3+f.ph)*0.6; f.g.position.set(f.x,f.y+bob,f.z); f.g.rotation.set(0,f.ry,0,'YXZ');
  if(f.kind==='bee'){ f.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(0.3+Math.sin(time*70+i)*0.6)); f.body.rotation.x=0.15; }
  else { const flap=Math.sin(time*7+f.ph); f.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(0.2+flap*0.9)); } }

/* --- dandelion seeds drifting across, high and low, on the breeze --- */
const seedTex=alphaTex(128,(u,v)=>{ const dx=u-0.5, dy=v-0.32, r=Math.hypot(dx,dy)*2, a=Math.atan2(dy,dx); if(Math.abs(u-0.5)<0.012&&v>0.32&&v<0.92) return 1; if(Math.hypot(u-0.5,v-0.92)<0.03) return 1; return r<0.6&&dy<0.05&&Math.abs(Math.sin(a*9))>0.7?1:0; });
const SEEDS=[]; for(let i=0;i<26;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:seedTex,color:0xfffdf6,alphaTest:0.5})); const s=3+rnd()*2.5; sp.scale.set(s,s,1); scene.add(sp);
  SEEDS.push({sp,x:(rnd()*2-1)*200,y:3+rnd()*50,z:(rnd()*2-1)*200,ph:rnd()*6,v:1.5+rnd()*1.5}); }
function stepSeeds(dt,time){ for(const s of SEEDS){ s.x+=s.v*dt; s.z+=s.v*0.35*dt; s.y+=Math.sin(time*0.6+s.ph)*0.4*dt-0.05*dt; if(s.x>220){ s.x=-220; s.y=3+rnd()*50; } if(s.z>220) s.z=-220; s.sp.position.set(s.x,s.y,s.z); } }

function stepBugs(dt,time,P,dug){ for(const b of BUGS){ if(b.kind==='ant') stepAnt(b,dt,P); else if(b.kind==='lady') stepLady(b,dt,P,time); else if(b.kind==='pill') stepPill(b,dt,P,dug); else if(b.kind==='beetle') stepBeetle(b,dt); else if(b.kind==='worm') stepWorm(b,dt); else if(b.kind==='hopper') stepHopper(b,dt,P); }
  for(const f of FLIERS) stepFlier(f,dt,time); stepSeeds(dt,time); }
