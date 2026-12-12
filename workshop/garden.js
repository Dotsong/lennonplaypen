/* ---------- the way in ----------
   Two worlds, and a cheat between them. The garden (gScene) is where Lennon starts: on the lawn at the foot of a wall of planks so tall it
   fills the sky, with a red door in it under a painted sign. The sandbox (scene) is not drawn at all while he is out there, so nothing of it
   is loaded onto the graphics card. Behind the door a stairwell goes straight ahead and up, and it is built exactly the same in both worlds
   (buildStair), in the same place: it climbs to a second red door, shut, at the top. While Lennon climbs, with nothing to see but the
   stairwell, the sandbox is loaded (play.js, stepWay) and then quietly swapped in for the garden; the garden is thrown away. When the top
   door opens he is at a gap in the top of the sandbox's north board, which is impossible (he has climbed 11 of a wall 90 high) and nobody
   can tell. When he drops in, the stairwell behind him is thrown away too. */
const DOOR={pivot:null,tops:[],topSolids:[],frontSolid:null};
const GSOLIDS=[];   /* what stops Lennon in the garden */
const gScene=new THREE.Scene(); gScene.fog=scene.fog;
const gSun=new THREE.DirectionalLight(0xffe6bd,1.05); gSun.castShadow=true; gSun.shadow.mapSize.set(2048,2048); gSun.shadow.bias=-0.0006; gSun.shadow.normalBias=0.05;
{ const sc=gSun.shadow.camera; sc.left=-52; sc.right=52; sc.top=52; sc.bottom=-52; sc.near=1; sc.far=520; }
gScene.add(gSun,gSun.target,new THREE.HemisphereLight(0xcfe2ff,0xe0b97a,0.62));
const gSunDisc=sunDisc.clone(); gScene.add(sky.clone(),gSunDisc);
const arch=(sh,w,h,y0)=>{ sh.moveTo(-w/2,y0); sh.lineTo(w/2,y0); sh.lineTo(w/2,y0+h-w/2); sh.absarc(0,y0+h-w/2,w/2,0,Math.PI,false); sh.lineTo(-w/2,y0); };
const doorTex=celTex(128,256,(x,W,H)=>{ x.fillStyle='#ff6a4d'; x.fillRect(0,0,W,H); x.strokeStyle='#c8442e'; x.lineWidth=5; for(let k=1;k<4;k++){ x.beginPath(); x.moveTo(k*W/4,0); x.lineTo(k*W/4,H); x.stroke(); }
  x.fillStyle='#e0553a'; x.fillRect(0,H*0.3,W,10); x.fillRect(0,H*0.72,W,10); x.fillStyle='#3a3640'; [[18,H*0.3+5],[18,H*0.72+5]].forEach(([a,b])=>{ x.beginPath(); x.arc(a,b,5,0,7); x.fill(); }); });   /* planks, and two black hinge straps */
const DOOR_M=toon({map:doorTex}), KNOB_M=plastic('#d6b04a'), KNOB_B=toon({color:'#b8923a'});
/* a red door in an arch, on a hinge at its left: returns the hinge */
function redDoor(parent,w,h,x,y,z){ const ds=new THREE.Shape(); arch(ds,w-0.06,h-0.04,0); const dg=new THREE.ExtrudeGeometry(ds,{depth:0.14,bevelEnabled:false}); { const uv=dg.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,(uv.getX(k)+w/2)/w,uv.getY(k)/h); }
  dg.translate(w/2-0.03,0,0); const pivot=new THREE.Group(); pivot.position.set(x-w/2+0.03,y+0.02,z); parent.add(pivot); part(dg,DOOR_M,0,0,0,pivot);
  part(new THREE.SphereGeometry(0.09,12,10),KNOB_M,w-0.28,h*0.45,0.2,pivot); part(new THREE.CylinderGeometry(0.1,0.1,0.06,12).rotateX(Math.PI/2),KNOB_B,w-0.28,h*0.45,0.15,pivot,false); return pivot; }
/* the stairwell: side walls, a roof of close planks, the steps, three lanterns, and at the top a wall with the second red door in it.
   Everything Lennon can see from inside it, and nothing else; the same in both worlds. */
const ST_M={ wood:toon({map:woodTex,color:'#c69460'}), woodD:toon({map:woodTex,color:'#a87a4a'}), step:toon({map:woodTex,color:'#d6a870'}), lamp:toon({color:'#3a3640'}), glow:new THREE.MeshBasicMaterial({color:0xffd48a}) };
function buildStair(root,list,bottom){ const S=STAIR, Zw=S.Zw, Zd=S.Zd, H0d=3.5, Htop=3.2, x0=S.half, M=ST_M, lights=[];
  for(const sx of [-1,1]){ const sh=new THREE.Shape(); sh.moveTo(Zw,LAWN-0.5); sh.lineTo(Zd,LAWN-0.5); sh.lineTo(Zd,LAWN+H0d); sh.lineTo(Zw,S.top+Htop); sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.5,bevelEnabled:false}); g.rotateY(-Math.PI/2); const uv=g.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)/40,uv.getY(k)/40);
    part(g,M.wood,sx>0?x0+0.5:-x0,0,0,root); }
  const r0=new THREE.Vector3(0,LAWN+H0d,Zd), r1=new THREE.Vector3(0,S.top+Htop,Zw+0.3), rl=r0.distanceTo(r1), ang=Math.atan2(r1.y-r0.y,r0.z-r1.z), NP=Math.floor(rl/1.15);
  for(let k=0;k<NP;k++){ const t=(k+0.5)/NP, p=r0.clone().lerp(r1,t), m=part(rbox(x0*2+1.6,0.32,rl/NP+0.06,0.1),k%3?M.wood:M.woodD,p.x,p.y+0.16,p.z,root); m.rotation.x=ang; }
  const run=S.run/S.n; for(let k=0;k<S.n;k++){ const top=LAWN+(k+1)*(S.top-LAWN)/S.n, z=Zd-0.6-(k+0.5)*run; part(new THREE.BoxGeometry(x0*2,top-LAWN+0.3,run+0.04),k%2?M.step:M.wood,0,(top+LAWN-0.3)/2,z,root,false); }
  for(const [sx,f] of [[-1,0.16],[1,0.5],[-1,0.84]]){ const z=Zd-0.6-f*S.run, y=LAWN+f*(S.top-LAWN)+2.1, L=new THREE.Group(); L.position.set(sx*(x0-0.2),y,z); root.add(L);
    part(new THREE.BoxGeometry(0.34,0.46,0.34),M.lamp,0,0,0,L); part(new THREE.BoxGeometry(0.26,0.36,0.26),M.glow,0,0,0,L,false);
    const pl=new THREE.PointLight(0xffc887,1.2,10,2); pl.position.set(-sx*0.4,0,0); L.add(pl); lights.push(pl); }
  /* the top: a wall across the stairwell where it meets the board, with the second door in it */
  const tw=new THREE.Shape(); tw.moveTo(-x0,S.top); tw.lineTo(x0,S.top); tw.lineTo(x0,S.top+Htop+0.6); tw.lineTo(-x0,S.top+Htop+0.6); tw.closePath(); const th=new THREE.Path(); arch(th,2.0,2.6,S.top); tw.holes.push(th);
  const twg=new THREE.ExtrudeGeometry(tw,{depth:0.3,bevelEnabled:false}); { const uv=twg.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)/20,uv.getY(k)/20); }
  part(twg,M.woodD,0,0,Zw-0.15,root);
  const top=redDoor(root,2.0,2.6,0,S.top,Zw-0.08); DOOR.tops.push(top);
  /* the bottom end, for the sandbox's copy only (in the garden the wall itself is there): the back of the wall, and the front door, shut */
  if(bottom){ const be=new THREE.Shape(); be.moveTo(-x0-0.5,LAWN-0.5); be.lineTo(x0+0.5,LAWN-0.5); be.lineTo(x0+0.5,LAWN+H0d+0.6); be.lineTo(-x0-0.5,LAWN+H0d+0.6); be.closePath(); const bh=new THREE.Path(); arch(bh,1.5,2.5,LAWN); be.holes.push(bh);
    const bg=new THREE.ExtrudeGeometry(be,{depth:0.6,bevelEnabled:false,curveSegments:16}); { const uv=bg.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)/36,(uv.getY(k)-LAWN)/36); }
    const m=new THREE.Mesh(bg,WALL_M); m.position.z=Zd-0.3; m.receiveShadow=true; root.add(m); redDoor(root,1.5,2.5,0,LAWN,Zd+0.05);
    solid(0,Zd,0,x0+0.5,0.3,LAWN-1,LAWN+H0d+0.6,undefined,0,list); }
  /* what stops him: the steps as one slope, the two side walls, and the top door while it is shut */
  const L=S.run, zc=Zw+L/2; solid(0,zc,Math.PI/2,L/2,x0,LAWN-1,LAWN+0.15,S.top,1.4,list);   /* (starting low enough to step onto) */
  for(const sx of [-1,1]) solid(sx*(x0+0.25),zc,0,0.25,L/2+0.4,LAWN-1,S.top+Htop+0.4,undefined,0,list);
  DOOR.topSolids.push(solid(0,Zw,0,x0,0.14,S.top-1,S.top+Htop,undefined,0,list));
  return {lights}; }
/* the sandbox's copy of the stairwell, behind the gap in its north board */

/* ---------- the garden ---------- */
/* the wall: planks laid one on another, each as tall as a house, weathered, bolted, mossed along its seams, and so wide and so tall that
   from the foot of it there is nothing else to see */
const WALL_W=900, WALL_H=95;
const plankTex=celTex(1024,1024,(x,W,H)=>{ let sd=23; const R=()=>(sd=(sd*16807)%2147483647)/2147483647, P=6, ph=H/P;
  x.fillStyle='#b98552'; x.fillRect(0,0,W,H);
  for(let k=0;k<P;k++){ const y0=k*ph; x.fillStyle=['#b98552','#c28d58','#ae7c4a','#bd8a55','#b4814e','#c49360'][k]; x.fillRect(0,y0,W,ph);
    x.strokeStyle='rgba(90,58,34,.35)'; x.lineWidth=2.5; for(let g=0;g<9;g++){ const yy=y0+12+g*(ph-24)/8; x.beginPath(); for(let xx=-4;xx<=W+4;xx+=12){ const v=yy+5*Math.sin(xx*0.012+k*1.3+g)+3*Math.sin(xx*0.05+g*2); xx<0?x.moveTo(xx,v):x.lineTo(xx,v); } x.stroke(); }
    x.fillStyle='rgba(255,236,200,.22)'; x.fillRect(0,y0+3,W,4);                                                             /* the lit top edge of each plank */
    x.fillStyle='#4a2e1c'; x.fillRect(0,y0+ph-6,W,6);                                                                         /* the seam below it */
    x.fillStyle='rgba(111,143,58,.55)'; for(let i=0;i<14;i++){ const mx=R()*W, mw=30+R()*120; x.beginPath(); x.ellipse(mx,y0+ph-8,mw,8+R()*10,0,Math.PI,0); x.fill(); }   /* moss along the seam */
    x.fillStyle='#3a2a22'; for(let i=0;i<4;i++){ const bx=(i+0.5)/4*W+(R()-0.5)*40; x.beginPath(); x.arc(bx,y0+ph/2,9,0,7); x.fill(); x.fillStyle='rgba(255,230,190,.35)'; x.beginPath(); x.arc(bx-3,y0+ph/2-3,3,0,7); x.fill(); x.fillStyle='#3a2a22'; } }   /* bolts */
  for(let i=0;i<3;i++){ const kx=R()*W, ky=R()*H; x.strokeStyle='rgba(74,46,28,.6)'; x.lineWidth=3; for(let r=6;r<46;r+=7){ x.beginPath(); x.ellipse(kx,ky,r*1.6,r*0.8,0,0,7); x.stroke(); } x.fillStyle='#4a2e1c'; x.beginPath(); x.ellipse(kx,ky,8,5,0,0,7); x.fill(); } });   /* knots */
plankTex.wrapS=plankTex.wrapT=THREE.RepeatWrapping; plankTex.anisotropy=8;
const WALL_M=toon({map:plankTex});
{ const S=STAIR, Zd=S.Zd, DW=1.5, DH=2.5, sh=new THREE.Shape(); sh.moveTo(-WALL_W/2,LAWN-1); sh.lineTo(WALL_W/2,LAWN-1); sh.lineTo(WALL_W/2,LAWN+WALL_H); sh.lineTo(-WALL_W/2,LAWN+WALL_H); sh.closePath();
  const hole=new THREE.Path(); arch(hole,DW,DH,LAWN); sh.holes.push(hole);
  const wg=new THREE.ExtrudeGeometry(sh,{depth:0.6,bevelEnabled:false,curveSegments:16}); { const uv=wg.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)/36,(uv.getY(k)-LAWN)/36); }
  const wall=new THREE.Mesh(wg,WALL_M); wall.position.z=Zd-0.3; wall.receiveShadow=true; gScene.add(wall);   /* (it casts no shadow, so the stairwell behind it is lit just as the sandbox's copy is) */
  const cap=part(rbox(WALL_W,2.2,3.2,0.6),toon({map:woodTex,color:'#a87a4a'}),0,LAWN+WALL_H+1.1,Zd-1.3,gScene); cap.castShadow=false;
  const frame=new THREE.Shape(); arch(frame,DW+0.5,DH+0.25,LAWN); const fh=new THREE.Path(); arch(fh,DW,DH,LAWN); frame.holes.push(fh);
  part(new THREE.ExtrudeGeometry(frame,{depth:0.2,bevelEnabled:true,bevelSize:0.05,bevelThickness:0.05,bevelSegments:1}),ST_M.woodD,0,0,Zd+0.3,gScene);
  DOOR.pivot=redDoor(gScene,DW,DH,0,LAWN,Zd+0.05);
  /* the wall stops him everywhere but the doorway, and the door stops him while it is shut */
  const half=WALL_W/2, sw=(half-DW/2)/2; for(const sx of [-1,1]) solid(sx*(DW/2+sw),Zd,0,sw,0.3,LAWN-1,LAWN+WALL_H,undefined,0,GSOLIDS);
  solid(0,Zd,0,DW/2,0.3,LAWN+DH-0.05,LAWN+WALL_H,undefined,0,GSOLIDS); DOOR.frontSolid=solid(0,Zd+0.05,0,DW/2,0.16,LAWN-1,LAWN+DH,undefined,0,GSOLIDS);
  const signTex=celTex(512,128,(x,W,H)=>{ x.fillStyle='#f2dfbc'; x.fillRect(0,0,W,H); x.strokeStyle='#b58a5a'; x.lineWidth=6; x.strokeRect(5,5,W-10,H-10);
    x.strokeStyle='#5f9a4a'; x.lineWidth=4; for(const s of [-1,1]){ x.beginPath(); x.moveTo(W/2+s*70,H-22); x.quadraticCurveTo(W/2+s*150,H-6,W/2+s*230,H-24); x.stroke(); for(let k=0;k<4;k++){ x.fillStyle='#5f9a4a'; x.beginPath(); x.ellipse(W/2+s*(95+k*38),H-14-(k%2)*8,8,4,s*0.5,0,7); x.fill(); } }
    x.fillStyle='#2f6a45'; x.font='400 64px "Patrick Hand", "Comic Sans MS", cursive'; x.textAlign='center'; x.textBaseline='middle'; x.fillText("Lennon's Playpen",W/2,H*0.42); });
  const sign=part(rbox(3.4,0.86,0.16,0.08),toon({color:'#e8d2ab'}),0,LAWN+DH+0.78,Zd+0.42,gScene); decal(sign,signTex,3.3,0.8,0,0,0.09,0);
  for(const sx of [-1,1]) part(new THREE.CylinderGeometry(0.05,0.05,0.2,6).rotateX(Math.PI/2),toon({color:'#6b6b72'}),sx*1.4,LAWN+DH+0.78,Zd+0.52,gScene,false);
  const GST=new THREE.Group(); gScene.add(GST); buildStair(GST,GSOLIDS,false);
  const lawn=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600).rotateX(-Math.PI/2),LAWN_MAT); lawn.position.set(0,LAWN,Zd+400); lawn.receiveShadow=true; gScene.add(lawn); }

/* the plants round the door: dense, low and green, as a beetle would see it */
/* a fern frond: a stalk arching up and out, with leaflets either side getting shorter toward the tip */
const frondGeo=(()=>{ const parts=[], leaf=new THREE.CircleGeometry(1,7), sp=t=>new THREE.Vector3(0,Math.sin(t*1.25)*0.8,(1-Math.cos(t*1.25))*0.95);
  for(let k=0;k<22;k++){ const t=k/22, p=sp(t), q=sp(t+0.02), d=q.clone().sub(p).normalize(), L=0.2*(1-t*0.85)+0.02;
    for(const s of [-1,1]) parts.push([leaf,at(o=>{ o.position.copy(p).add(new THREE.Vector3(s*L*0.9,-0.02,0)); o.lookAt(o.position.clone().add(new THREE.Vector3(0,d.z,-d.y))); o.rotateZ(s*0.25); o.scale.set(L,0.045,1); })]); }
  const cv=new THREE.CatmullRomCurve3([0,0.25,0.5,0.75,1].map(sp)); parts.push([new THREE.TubeGeometry(cv,12,0.012,5),new THREE.Matrix4()]);
  return mergeGeos(parts); })();
const FERN=['#4f9a48','#5aa652','#3f8a43','#6ab25a'].map(C);
const PG={ fern:pool(frondGeo,toon({color:0xffffff,side:THREE.DoubleSide}),900,false,false,gScene), blade:pool(bladeGeo,P.blade.m.material,700,true,false,gScene), stalk:pool(P.stalk.m.geometry,P.stalk.m.material,120,true,true,gScene), rock:pool(P.rock.m.geometry,P.rock.m.material,120,true,true,gScene), cap:pool(new THREE.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI/2),toon({color:0xffffff,emissive:0xffffff,emissiveMap:celTex(64,32,(x,W,H)=>{ x.fillStyle='#000'; x.fillRect(0,0,W,H); x.fillStyle='#e6dfd2'; [[6,8,3],[20,14,4],[34,7,3],[47,15,4],[58,9,3],[13,22,2.5],[41,24,2.5]].forEach(([a,b,r])=>{ x.beginPath(); x.arc(a,b,r,0,7); x.fill(); }); })}),40,true,true,gScene),
  stem:pool((()=>{ const g=new THREE.CylinderGeometry(0.16,0.22,1,10); g.translate(0,0.5,0); return g; })(),toon({color:'#f6ead8'}),40,true,true,gScene) };
function fern(x,z,s){ const n=7+Math.floor(rnd()*4), col=FERN[Math.floor(rnd()*4)], y0=rnd()*6;
  for(let k=0;k<n;k++){ const a=y0+k/n*6.283+(rnd()-0.5)*0.3; put(PG.fern,x,LAWN,z,s*(0.9+rnd()*0.3),s*(0.85+rnd()*0.35),s*(0.9+rnd()*0.3),a,col,0.15+rnd()*0.35,(rnd()-0.5)*0.2); } }
function toadstool(x,z,s){ solid(x,z,0,0.2*s,0.2*s,LAWN-1,LAWN+s*2.15,undefined,0,GSOLIDS); put(PG.stem,x,LAWN,z,s,s*1.6,s,0,C('#f6ead8')); put(PG.cap,x,LAWN+s*1.55,z,s*0.95,s*0.62,s*0.95,rnd()*6,C(pick(['#d9534a','#d9534a','#e8a060']))); }
{ const S=STAIR, Zc=S.Zd+15, front=z=>z>S.Zd+1.2, clear=(x,z,r)=>!(Math.abs(x)<3.4+r&&z<Zc+30)&&Math.hypot(x+1.2,z-Zc)>r+3;   /* in front of the wall, off the path, not on Lennon */
  const cl=(x,z,s)=>{ clover(x,LAWN,z,s,gScene,PG.stalk); solid(x,z,0,0.1*s,0.1*s,LAWN-1,LAWN+s*0.7,undefined,0,GSOLIDS); };
  /* framing the view up the wall: big ferns to the right, clover to the left, as in a picture */
  fern(7,Zc+2,6.5); fern(11,Zc-6,7.5); fern(15,Zc+3,9); fern(-15,Zc-10,7); fern(-11,Zc+4,6); fern(5,S.Zd+2.5,3.6); fern(-5.2,S.Zd+2,3.4); fern(8,S.Zd+7,4.5);
  cl(-6.5,Zc+1.5,6.4); cl(-9,Zc-6,5.6); cl(-5,Zc-11,3.6); cl(-4.6,S.Zd+2.5,2.4); cl(4.8,S.Zd+5,2.8); cl(5.2,Zc-1,3.2);
  for(let i=0;i<200;i++){ const x=(rnd()*2-1)*90, z=S.Zd+1.5+Math.pow(rnd(),0.7)*80; if(!front(z)||!clear(x,z,2)) continue; rnd()<0.55?fern(x,z,3+rnd()*6):cl(x,z,2+rnd()*4); }
  /* the grass, a forest of it, off to either side and behind */
  for(let i=0;i<700;i++){ const x=(rnd()*2-1)*220, z=S.Zd+2+Math.pow(rnd(),0.6)*160, h=16+rnd()*40, w=(1.4+rnd()*1.6)*h/40; if(Math.abs(x)<14+w*2||Math.hypot(x+1.2,z-Zc)<8||z<S.Zd+0.8+w*1.2) continue;   /* (and its foot clear of the wall) */
    put(PG.blade,x,LAWN,z,w*2,h,w*2.2,rnd()*6.28,GRASS[Math.floor(rnd()*6)],0,(rnd()-0.5)*0.25); }
  for(const [x,z,h,s] of [[-24,S.Zd+14,62,false],[21,S.Zd+30,70,true],[-40,S.Zd+40,80,false],[34,S.Zd+12,58,false]]) dandelion(x,LAWN,z,h,s,gScene,true);
  for(const [x,z,s] of [[-3.4,S.Zd+4,0.45],[-4.0,S.Zd+5.2,0.32],[3.7,S.Zd+7,0.5],[4.4,S.Zd+7.8,0.34],[-7.5,Zc-2,0.4],[9,S.Zd+2,0.6]]) toadstool(x,z,s);
  for(let i=0;i<46;i++){ const z=S.Zd+1+rnd()*34, x=(rnd()<0.5?-1:1)*(2.4+rnd()*3), s=0.12+Math.pow(rnd(),2)*0.38; put(PG.rock,x,LAWN+s*0.25,z,s*1.2,s*0.7,s,rnd()*6,C(pick(['#a49c90','#8d8a86','#b9b2a6'])),rnd()*0.5,rnd()*0.5); }
  /* the path: trodden earth, with grit */
  const pathTex=celTex(256,1024,(x,W,H)=>{ let sd=17; const R=()=>(sd=(sd*16807)%2147483647)/2147483647; x.fillStyle='#8a6a48'; x.fillRect(0,0,W,H); for(let i=0;i<900;i++){ x.fillStyle=['#76583a','#9a7a56','#a88a62','#6a4e34'][i%4]; x.beginPath(); x.ellipse(R()*W,R()*H,1.5+R()*4,1.5+R()*3,R()*3,0,7); x.fill(); } });
  const sh=new THREE.Shape(); sh.moveTo(-1.5,0); for(let k=0;k<=12;k++){ const t=k/12; sh.lineTo(-1.5-t*1.6+Math.sin(t*9)*0.35,t*36); } for(let k=12;k>=0;k--){ const t=k/12; sh.lineTo(1.5+t*1.6+Math.sin(t*7+1)*0.35,t*36); }
  const pg=new THREE.ShapeGeometry(sh,4); pg.rotateX(Math.PI/2); { const uv=pg.attributes.uv, p=pg.attributes.position; for(let k=0;k<uv.count;k++) uv.setXY(k,p.getX(k)/8+0.5,p.getZ(k)/36); }
  const path=new THREE.Mesh(pg,toon({map:pathTex,polygonOffset:true,polygonOffsetFactor:-2})); path.position.set(0,LAWN+0.04,S.Zd-0.3); path.receiveShadow=true; gScene.add(path); }

/* ---------- light through the leaves ----------
   A canopy of leaves far overhead that is never drawn, only casts shadow: the sun comes down through its gaps in patches that drift a little
   as the leaves move. And where the light comes through, slanting shafts of it, with motes of dust turning in them. */
const dappleTex=alphaTex(512,(u,v)=>{ let a=0; for(let k=0;k<3;k++){ const f=[7,13,23][k]; a+=Math.sin(u*f*6.283+k*1.7+Math.sin(v*f*3.1+k)*1.3)*Math.sin(v*f*6.283+k*2.3+Math.sin(u*f*2.7)*1.1)*[1,0.6,0.35][k]; } return a>0.32?1:0; });
dappleTex.wrapS=dappleTex.wrapT=THREE.RepeatWrapping; dappleTex.repeat.set(5,5); dappleTex.magFilter=THREE.NearestFilter;
const canopyShade=new THREE.Mesh(new THREE.PlaneGeometry(320,320).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
canopyShade.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:dappleTex,alphaTest:0.5});
canopyShade.position.set(-58,62,188); canopyShade.castShadow=true; canopyShade.frustumCulled=false; gScene.add(canopyShade);
const beamMat=new THREE.MeshBasicMaterial({color:0xfff0b8,vertexColors:true,transparent:true,opacity:0.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const BEAM_H=46, beamGeo=new THREE.CylinderGeometry(0.9,2.2,BEAM_H,14,1,true);
{ const p=beamGeo.attributes.position, col=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const v=p.getY(i)>0?1:0.25; col[i*3]=col[i*3+1]=col[i*3+2]=v; } beamGeo.setAttribute('color',new THREE.BufferAttribute(col,3)); }
const BEAMS=[]; for(const [x,z,w] of [[-7,STAIR.Zd+6,1],[5,STAIR.Zd+16,1.4],[-12,STAIR.Zd+22,1.2],[2,STAIR.Zd+30,1.6],[11,STAIR.Zd+9,0.9],[-20,STAIR.Zd+12,1.5],[16,STAIR.Zd+24,1.2]]){
  const m=new THREE.Mesh(beamGeo,beamMat); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),SUN_DIR); m.scale.set(w,1,w); m.position.set(x,LAWN,z).addScaledVector(SUN_DIR,BEAM_H/2-0.5); m.renderOrder=3; gScene.add(m); BEAMS.push({m,w,ph:rnd()*6}); }
function stepLight(time,cam){ dappleTex.offset.set(Math.sin(time*0.13)*0.006+Math.sin(time*0.71)*0.0015,Math.cos(time*0.11)*0.006);
  for(const b of BEAMS){ const k=0.85+0.15*Math.sin(time*0.5+b.ph)+0.08*Math.sin(time*1.7+b.ph*2); b.m.scale.set(b.w*k,1,b.w*k); }
  const outside=cam.z>STAIR.Zd+0.5; for(const b of BEAMS) b.m.visible=outside;
  if(outside&&rnd()<0.5){ const a=rnd()*6.283, r=2+rnd()*12; emit(cam.x+Math.cos(a)*r,LAWN+0.5+rnd()*5,cam.z-3+Math.sin(a)*r,(rnd()-0.5)*0.15,(rnd()-0.5)*0.08,(rnd()-0.5)*0.15,4+rnd()*3,0.05+rnd()*0.04,1,0.95,0.78,-0.01,1); } }

/* the sandbox's copy of the stairwell, behind the gap in its north board, with its own bottom door (shut) and its own solids */
curTag='stair'; const STUB=new THREE.Group(); scene.add(STUB); STUB.userData.lights=buildStair(STUB,SOLIDS,true).lights; curTag='';
