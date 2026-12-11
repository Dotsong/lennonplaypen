/* ---------- the way in ----------
   On the lawn outside the north board: a dirt path between clover and ferns, to a little wooden house that leans against the board like a
   buttress. Its door is red. Behind the door a stairwell goes straight ahead and up, lit by lanterns and by stripes of sun through the gaps
   in its roof, to a gap cut in the top of the board, where Lennon steps out over the sand. */
const DOOR={pivot:null};
{ const S=STAIR, Zw=S.Zw, Zd=S.Zd, H0d=3.5, Htop=3.2, x0=S.half;   /* the house: as tall as H0d at the door, Htop over the landing */
  const wood=toon({map:woodTex,color:'#c69460'}), woodD=toon({map:woodTex,color:'#a87a4a'}), stepM=toon({map:woodTex,color:'#d6a870'});
  /* side walls: a slab of board, its top running up the slope */
  for(const sx of [-1,1]){ const sh=new THREE.Shape(); sh.moveTo(Zw,LAWN-0.5); sh.lineTo(Zd,LAWN-0.5); sh.lineTo(Zd,LAWN+H0d); sh.lineTo(Zw,S.top+Htop); sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.5,bevelEnabled:false}); g.rotateY(-Math.PI/2); const uv=g.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)/40,uv.getY(k)/40);
    part(g,wood,sx>0?x0+0.5:-x0,0,0,scene); }
  /* the roof: planks across, with gaps between them that let the sun in */
  const r0=new THREE.Vector3(0,LAWN+H0d,Zd), r1=new THREE.Vector3(0,S.top+Htop,Zw+0.45), rl=r0.distanceTo(r1), ang=Math.atan2(r1.y-r0.y,r0.z-r1.z), NP=Math.floor(rl/1.15);
  for(let k=0;k<NP;k++){ const t=(k+0.5)/NP, p=r0.clone().lerp(r1,t), m=part(rbox(x0*2+1.6,0.32,0.9,0.12),k%3?wood:woodD,p.x,p.y+0.16,p.z,scene); m.rotation.x=ang; }
  /* the front, with an arched doorway; the door itself, red, on a hinge at its left */
  const DW=1.5, DH=2.5, front=new THREE.Shape(); front.moveTo(-x0-0.6,LAWN-0.5); front.lineTo(x0+0.6,LAWN-0.5); front.lineTo(x0+0.6,LAWN+H0d+0.4); front.lineTo(-x0-0.6,LAWN+H0d+0.4); front.closePath();
  const arch=(sh,w,h,y0)=>{ sh.moveTo(-w/2,y0); sh.lineTo(w/2,y0); sh.lineTo(w/2,y0+h-w/2); sh.absarc(0,y0+h-w/2,w/2,0,Math.PI,false); sh.lineTo(-w/2,y0); };
  const hole=new THREE.Path(); arch(hole,DW,DH,LAWN); front.holes.push(hole);
  const fg=new THREE.ExtrudeGeometry(front,{depth:0.55,bevelEnabled:false}); { const uv=fg.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)/30,uv.getY(k)/30); }
  part(fg,wood,0,0,Zd-0.3,scene);
  const frame=new THREE.Shape(); arch(frame,DW+0.5,DH+0.25,LAWN); const fh=new THREE.Path(); arch(fh,DW,DH,LAWN); frame.holes.push(fh);
  part(new THREE.ExtrudeGeometry(frame,{depth:0.2,bevelEnabled:true,bevelSize:0.05,bevelThickness:0.05,bevelSegments:1}),woodD,0,0,Zd+0.25,scene);
  const doorTex=celTex(128,256,(x,W,H)=>{ x.fillStyle='#ff6a4d'; x.fillRect(0,0,W,H); x.strokeStyle='#c8442e'; x.lineWidth=5; for(let k=1;k<4;k++){ x.beginPath(); x.moveTo(k*W/4,0); x.lineTo(k*W/4,H); x.stroke(); }
    x.fillStyle='#e0553a'; x.fillRect(0,H*0.3,W,10); x.fillRect(0,H*0.72,W,10); x.fillStyle='#3a3640'; [[18,H*0.3+5],[18,H*0.72+5]].forEach(([a,b])=>{ x.beginPath(); x.arc(a,b,5,0,7); x.fill(); }); });   /* planks, and two black hinge straps */
  const ds=new THREE.Shape(); arch(ds,DW-0.06,DH-0.04,0); const dg=new THREE.ExtrudeGeometry(ds,{depth:0.14,bevelEnabled:false}); { const uv=dg.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,(uv.getX(k)+DW/2)/DW,uv.getY(k)/DH); }
  dg.translate(DW/2-0.03,0,0); const pivot=new THREE.Group(); pivot.position.set(-DW/2+0.03,LAWN+0.02,Zd+0.05); scene.add(pivot);
  part(dg,toon({map:doorTex}),0,0,0,pivot);
  const knob=part(new THREE.SphereGeometry(0.09,12,10),plastic('#d6b04a'),DW-0.28,DH*0.45,0.2,pivot); part(new THREE.CylinderGeometry(0.1,0.1,0.06,12).rotateX(Math.PI/2),toon({color:'#b8923a'}),DW-0.28,DH*0.45,0.15,pivot,false);
  DOOR.pivot=pivot;
  /* the sign over the door, painted on a plank */
  const signTex=celTex(512,128,(x,W,H)=>{ x.fillStyle='#f2dfbc'; x.fillRect(0,0,W,H); x.strokeStyle='#b58a5a'; x.lineWidth=6; x.strokeRect(5,5,W-10,H-10);
    x.strokeStyle='#5f9a4a'; x.lineWidth=4; for(const s of [-1,1]){ x.beginPath(); x.moveTo(W/2+s*70,H-22); x.quadraticCurveTo(W/2+s*150,H-6,W/2+s*230,H-24); x.stroke(); for(let k=0;k<4;k++){ x.fillStyle='#5f9a4a'; x.beginPath(); x.ellipse(W/2+s*(95+k*38),H-14-(k%2)*8,8,4,s*0.5,0,7); x.fill(); } }
    x.fillStyle='#2f6a45'; x.font='400 64px "Patrick Hand", "Comic Sans MS", cursive'; x.textAlign='center'; x.textBaseline='middle'; x.fillText("Lennon's Playpen",W/2,H*0.42); });
  const sign=part(rbox(3.4,0.86,0.16,0.08),toon({color:'#e8d2ab'}),0,LAWN+DH+0.78,Zd+0.42,scene); decal(sign,signTex,3.3,0.8,0,0,0.09,0);
  for(const sx of [-1,1]) part(new THREE.CylinderGeometry(0.05,0.05,0.2,6).rotateX(Math.PI/2),toon({color:'#6b6b72'}),sx*1.4,LAWN+DH+0.78,Zd+0.52,scene,false);
  /* inside: the steps, straight up to the landing in the gap */
  const run=S.run/S.n; for(let k=0;k<S.n;k++){ const top=LAWN+(k+1)*(S.top-LAWN)/S.n, z=Zd-0.6-(k+0.5)*run; part(new THREE.BoxGeometry(x0*2,top-LAWN+0.3,run+0.04),k%2?stepM:wood,0,(top+LAWN-0.3)/2,z,scene,false); }
  /* two lanterns on the walls, glowing warm */
  STAIR.lamps=[]; for(const [sx,f] of [[-1,0.22],[1,0.62]]){ const z=Zd-0.6-f*S.run, y=LAWN+f*(S.top-LAWN)+2.1, L=new THREE.Group(); L.position.set(sx*(x0-0.2),y,z); scene.add(L);
    part(new THREE.BoxGeometry(0.34,0.46,0.34),toon({color:'#3a3640'}),0,0,0,L); part(new THREE.BoxGeometry(0.26,0.36,0.26),new THREE.MeshBasicMaterial({color:0xffd48a}),0,0,0,L,false);
    const pl=new THREE.PointLight(0xffc887,1.1,9,2); pl.position.set(-sx*0.4,0,0); L.add(pl); STAIR.lamps.push(pl); } }

/* ---------- the garden round the door: dense, low and green, as a beetle would see it ---------- */
/* a fern frond: a stalk arching up and out, with leaflets either side getting shorter toward the tip */
const frondGeo=(()=>{ const parts=[], leaf=new THREE.CircleGeometry(1,7), sp=t=>new THREE.Vector3(0,Math.sin(t*1.25)*0.8,(1-Math.cos(t*1.25))*0.95);
  for(let k=0;k<22;k++){ const t=k/22, p=sp(t), q=sp(t+0.02), d=q.clone().sub(p).normalize(), L=0.2*(1-t*0.85)+0.02;
    for(const s of [-1,1]) parts.push([leaf,at(o=>{ o.position.copy(p).add(new THREE.Vector3(s*L*0.9,-0.02,0)); o.lookAt(o.position.clone().add(new THREE.Vector3(0,d.z,-d.y))); o.rotateZ(s*0.25); o.scale.set(L,0.045,1); })]); }
  const cv=new THREE.CatmullRomCurve3([0,0.25,0.5,0.75,1].map(sp)); parts.push([new THREE.TubeGeometry(cv,12,0.012,5),new THREE.Matrix4()]);
  return mergeGeos(parts); })();
const FERN=['#4f9a48','#5aa652','#3f8a43','#6ab25a'].map(C);
const PG={ fern:pool(frondGeo,toon({color:0xffffff,side:THREE.DoubleSide}),900,false), cap:pool(new THREE.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI/2),toon({color:0xffffff,emissive:0xffffff,emissiveMap:celTex(64,32,(x,W,H)=>{ x.fillStyle='#000'; x.fillRect(0,0,W,H); x.fillStyle='#e6dfd2'; [[6,8,3],[20,14,4],[34,7,3],[47,15,4],[58,9,3],[13,22,2.5],[41,24,2.5]].forEach(([a,b,r])=>{ x.beginPath(); x.arc(a,b,r,0,7); x.fill(); }); })}),40,true,true),
  stem:pool((()=>{ const g=new THREE.CylinderGeometry(0.16,0.22,1,10); g.translate(0,0.5,0); return g; })(),toon({color:'#f6ead8'}),40,true,true) };
function fern(x,z,s){ const n=7+Math.floor(rnd()*4), col=FERN[Math.floor(rnd()*4)], y0=rnd()*6;
  for(let k=0;k<n;k++){ const a=y0+k/n*6.283+(rnd()-0.5)*0.3; put(PG.fern,x,LAWN,z,s*(0.9+rnd()*0.3),s*(0.85+rnd()*0.35),s*(0.9+rnd()*0.3),a,col,0.15+rnd()*0.35,(rnd()-0.5)*0.2); } }
function toadstool(x,z,s){ put(PG.stem,x,LAWN,z,s,s*1.6,s,0,C('#f6ead8')); put(PG.cap,x,LAWN+s*1.55,z,s*0.95,s*0.62,s*0.95,rnd()*6,C(pick(['#d9534a','#d9534a','#e8a060']))); }
{ const S=STAIR, near=(x,z,r)=>!inWay(x,z,r), Zc=S.Zd+13;
  /* framing the view from the lawn: big ferns to the right, clover to the left, as in a picture */
  fern(7,Zc+2,6.5); fern(11,Zc-6,7.5); fern(15,Zc+3,9); fern(-15,Zc-10,7); fern(-11,Zc+4,6); fern(5,S.Zd+1,3.6); fern(-5.2,S.Zd-3,3.4); fern(8,S.Zd+7,4.5);
  clover(-6.5,LAWN,Zc+1.5,6.4); clover(-9,LAWN,Zc-6,5.6); clover(-5,LAWN,Zc-11,3.6); clover(-4.6,LAWN,S.Zd+2.5,2.4); clover(4.8,LAWN,S.Zd+5,2.8); clover(5.2,LAWN,Zc-1,3.2);
  for(let i=0;i<70;i++){ const x=-90+rnd()*120, z=S.Zw+4+rnd()*85; if(!near(x,z,3)||Math.hypot(x+3,z-Zc)<9) continue; rnd()<0.55?fern(x,z,3+rnd()*5):clover(x,LAWN,z,2.5+rnd()*4); }
  for(let i=0;i<140;i++){ const a=rnd()*6.283, r=6+Math.pow(rnd(),0.8)*60, x=Math.cos(a)*r*1.4, z=Zc-10+Math.sin(a)*r; if(Math.abs(x)<HALF+WALL_T+6&&z<S.Zw+3||!near(x,z,2)) continue; rnd()<0.6?fern(x,z,3.5+rnd()*6):clover(x,LAWN,z,2+rnd()*4); }
  for(const [x,z,s] of [[-3.4,S.Zd+4,0.45],[-4.0,S.Zd+5.2,0.32],[3.7,S.Zd+7,0.5],[4.4,S.Zd+7.8,0.34],[-7.5,Zc-2,0.4],[9,S.Zd+2,0.6]]) toadstool(x,z,s);
  for(let i=0;i<46;i++){ const z=S.Zd+1+rnd()*34, x=(rnd()<0.5?-1:1)*(2.4+rnd()*3), s=0.12+Math.pow(rnd(),2)*0.38; put(P.rock,x,LAWN+s*0.25,z,s*1.2,s*0.7,s,rnd()*6,C(pick(['#a49c90','#8d8a86','#b9b2a6'])),rnd()*0.5,rnd()*0.5); }
  /* the path: trodden earth, with grit */
  const pathTex=celTex(256,1024,(x,W,H)=>{ let sd=17; const R=()=>(sd=(sd*16807)%2147483647)/2147483647; x.fillStyle='#8a6a48'; x.fillRect(0,0,W,H); for(let i=0;i<900;i++){ x.fillStyle=['#76583a','#9a7a56','#a88a62','#6a4e34'][i%4]; x.beginPath(); x.ellipse(R()*W,R()*H,1.5+R()*4,1.5+R()*3,R()*3,0,7); x.fill(); } });
  const sh=new THREE.Shape(); sh.moveTo(-1.5,0); for(let k=0;k<=12;k++){ const t=k/12; sh.lineTo(-1.5-t*1.6+Math.sin(t*9)*0.35,t*36); } for(let k=12;k>=0;k--){ const t=k/12; sh.lineTo(1.5+t*1.6+Math.sin(t*7+1)*0.35,t*36); }
  const pg=new THREE.ShapeGeometry(sh,4); pg.rotateX(Math.PI/2); { const uv=pg.attributes.uv, p=pg.attributes.position; for(let k=0;k<uv.count;k++) uv.setXY(k,p.getX(k)/8+0.5,p.getZ(k)/36); }
  const path=new THREE.Mesh(pg,toon({map:pathTex,polygonOffset:true,polygonOffsetFactor:-2})); path.position.set(0,LAWN+0.04,S.Zd-0.3); path.receiveShadow=true; scene.add(path); }

/* ---------- light through the leaves ----------
   A canopy of leaves far overhead that is never drawn, only casts shadow: the sun comes down through its gaps in patches that drift a little
   as the leaves move. And where the light comes through, slanting shafts of it, with motes of dust turning in them. */
const dappleTex=alphaTex(512,(u,v)=>{ let a=0; for(let k=0;k<3;k++){ const f=[7,13,23][k]; a+=Math.sin(u*f*6.283+k*1.7+Math.sin(v*f*3.1+k)*1.3)*Math.sin(v*f*6.283+k*2.3+Math.sin(u*f*2.7)*1.1)*[1,0.6,0.35][k]; } return a>0.32?1:0; });
dappleTex.wrapS=dappleTex.wrapT=THREE.RepeatWrapping; dappleTex.repeat.set(5,5); dappleTex.magFilter=THREE.NearestFilter;
const canopyShade=new THREE.Mesh(new THREE.PlaneGeometry(320,320).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
canopyShade.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:dappleTex,alphaTest:0.5});
canopyShade.position.set(-58,62,188); canopyShade.castShadow=true; canopyShade.frustumCulled=false; scene.add(canopyShade);
const beamMat=new THREE.MeshBasicMaterial({color:0xfff0b8,vertexColors:true,transparent:true,opacity:0.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const BEAM_H=46, beamGeo=new THREE.CylinderGeometry(0.9,2.2,BEAM_H,14,1,true);
{ const p=beamGeo.attributes.position, col=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const v=p.getY(i)>0?1:0.25; col[i*3]=col[i*3+1]=col[i*3+2]=v; } beamGeo.setAttribute('color',new THREE.BufferAttribute(col,3)); }
const BEAMS=[]; for(const [x,z,w] of [[-7,STAIR.Zd+6,1],[5,STAIR.Zd+16,1.4],[-12,STAIR.Zd+22,1.2],[2,STAIR.Zd+30,1.6],[11,STAIR.Zd+9,0.9],[-3,STAIR.Zw+2,1.1],[-20,STAIR.Zd+12,1.5],[16,STAIR.Zd+24,1.2]]){
  const m=new THREE.Mesh(beamGeo,beamMat); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),SUN_DIR); m.scale.set(w,1,w); m.position.set(x,LAWN,z).addScaledVector(SUN_DIR,BEAM_H/2-0.5); m.renderOrder=3; scene.add(m); BEAMS.push({m,w,ph:rnd()*6}); }
function stepLight(time,cam){ dappleTex.offset.set(Math.sin(time*0.13)*0.006+Math.sin(time*0.71)*0.0015,Math.cos(time*0.11)*0.006);
  for(const b of BEAMS){ const k=0.85+0.15*Math.sin(time*0.5+b.ph)+0.08*Math.sin(time*1.7+b.ph*2); b.m.scale.set(b.w*k,1,b.w*k); }
  const outside=cam.z>HALF+WALL_T; for(const b of BEAMS) b.m.visible=outside||cam.y>WALL_TOP-1;
  if(outside&&rnd()<0.5){ const a=rnd()*6.283, r=2+rnd()*12; emit(cam.x+Math.cos(a)*r,LAWN+0.5+rnd()*5,cam.z-3+Math.sin(a)*r,(rnd()-0.5)*0.15,(rnd()-0.5)*0.08,(rnd()-0.5)*0.15,4+rnd()*3,0.05+rnd()*0.04,1,0.95,0.78,-0.01,1); } }
