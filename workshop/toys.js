/* ---------- toy construction equipment, strewn about ----------
   Moulded plastic: rounded boxes in a few bright colors, a hard white gleam, chunky black tyres. To Lennon a toy dump truck is the size of
   a house. Each toy is half sunk in the sand where it was left, with the sand banked up round it. */
function bank(x,z,r,h){ for(let j=0;j<W1;j++) for(let i=0;i<W1;i++){ const d=Math.hypot(cx(i)-x,cx(j)-z)/r; if(d<1){ const k=j*W1+i, a=h*Math.pow(1-d*d,1.5); HT[k]+=a; H0[k]+=a; } } }
const YEL='#f5c022', YEL_D='#e2a514', TYRE='#2f2c33', STEEL='#a3a9b3', RED='#e2412f', GLASS='#7fb6e0', DARK='#3a3640';
const treadTex=grey(256,64,(x,W,H)=>{ x.fillStyle='#bcbcbc'; for(let k=0;k<20;k++){ const X=k/20*W, w=W/40; x.beginPath(); x.moveTo(X,H*0.28); x.lineTo(X+w,H*0.5); x.lineTo(X,H*0.72); x.lineTo(X+w*0.55,H*0.72); x.lineTo(X+w*1.55,H*0.5); x.lineTo(X+w*0.55,H*0.28); x.closePath(); x.fill(); } });
const trackTex=grey(64,256,(x,W,H)=>{ x.fillStyle='#b0b0b0'; for(let k=0;k<16;k++) x.fillRect(0,k/16*H,W,H/40); });
trackTex.wrapS=trackTex.wrapT=THREE.RepeatWrapping;
const grilleTex=celTex(128,128,(x,W,H)=>{ x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.fillStyle='#3a3640'; for(let k=0;k<6;k++) x.fillRect(16,14+k*17,W-32,9); });
function wheel(parent,x,y,z,R,w,hub){ const g=new THREE.Group(); g.position.set(x,y,z); parent.add(g);
  const tyre=lathe([[R*0.62,-w/2],[R*0.9,-w/2],[R*0.98,-w*0.42],[R,-w*0.25],[R,w*0.25],[R*0.98,w*0.42],[R*0.9,w/2],[R*0.62,w/2]],28); tyre.rotateX(Math.PI/2);
  part(tyre,toon({color:TYRE,map:treadTex}),0,0,0,g);
  const hb=new THREE.CylinderGeometry(R*0.64,R*0.64,w*0.86,20); hb.rotateX(Math.PI/2); part(hb,plastic(hub||STEEL),0,0,0,g);
  const cap=new THREE.CylinderGeometry(R*0.24,R*0.3,w*1.02,12); cap.rotateX(Math.PI/2); part(cap,plastic('#e8e4dc'),0,0,0,g,false);
  return g; }
function labelTex(text,bg,fg,w,h){ return celTex(w||256,h||96,(x,W,H)=>{ x.fillStyle=bg; x.fillRect(0,0,W,H); x.strokeStyle=fg; x.lineWidth=6; x.strokeRect(6,6,W-12,H-12); x.fillStyle=fg; x.font='700 '+Math.round(H*0.52)+'px Quicksand, Trebuchet MS, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(text,W/2,H/2+2); }); }
function decal(parent,tex,w,h,x,y,z,ry){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),toon({map:tex})); m.position.set(x,y,z); m.rotation.y=ry||0; parent.add(m); return m; }
const TOYS=[];
function toyAt(x,z,yaw,sinkBy,bankR,bankH){ bank(x,z,bankR,bankH); const g=new THREE.Group(); TOYS.push(g); g.userData.tag=curTag; g.position.set(x,heightAt(x,z)-sinkBy,z); g.rotation.y=yaw; scene.add(g); return g; }

/* the dump truck: yellow cab, its bed tipped up as if it was dumping when it was left. A craft stick leans against the back of the bed. */
curTag='truck'; const TRUCK=toyAt(6,-18,0.55,2.0,17,0.9);
{ const g=TRUCK, yel=plastic(YEL), yelD=plastic(YEL_D);
  part(rbox(27,2.2,7.5,0.6),plastic(DARK),0,4.8,0,g);
  [[-9.6,-5.3],[-9.6,5.3],[9.2,-5.3],[9.2,5.3]].forEach(([x,z])=>wheel(g,x,4.4,z,4.4,3.2,RED));
  for(const s of [-1,1]){ const f=new THREE.CylinderGeometry(5.1,5.1,3.8,24,1,true,0,Math.PI); f.rotateX(Math.PI/2); f.rotateZ(-Math.PI/2); const m=part(f,toon({color:YEL_D,side:THREE.DoubleSide}),9.2,4.4,s*5.3,g); m.rotation.z=0; }   /* mudguards over the front wheels */
  part(rbox(8.5,5.4,11.8,1.2),yel,10.6,8.4,0,g);                                                     /* the bonnet */
  part(rbox(7.2,9.6,12.4,1.4),yel,3.6,11.2,0,g);                                                     /* the cab */
  part(rbox(8.2,1.2,13.2,0.55),yelD,3.4,16.2,0,g);                                                   /* its roof */
  for(const s of [-1,1]) part(rbox(4.6,3.6,0.4,0.18),plastic(GLASS),3.8,12.8,s*6.2,g,false);        /* side windows */
  part(rbox(0.4,3.6,10,0.18),plastic(GLASS),7.25,12.8,0,g,false);                                    /* windscreen */
  decal(g,grilleTex,7,3.4,14.87,8.2,0,Math.PI/2);
  for(const s of [-1,1]){ part(new THREE.CylinderGeometry(0.95,0.95,0.5,16).rotateZ(Math.PI/2),toon({color:'#fff7d6',emissive:0x6a5a20}),14.95,9.6,s*4.4,g,false); }   /* headlamps */
  part(rbox(1.6,1.6,13.4,0.6),plastic(STEEL),15.2,5.8,0,g);                                          /* bumper */
  decal(g,labelTex('LENNON','#fff7ee','#2a1424',256,72),3.6,1.0,16.05,5.8,0,Math.PI/2);              /* his name on the plate */
  for(const s of [-1,1]) decal(g,labelTex('SAND CO.',YEL,'#2a1424'),5.2,1.8,3.6,9.6,s*6.22,s>0?0:Math.PI);
  /* the bed, hinged at the back, tipped up 22 degrees */
  const TH=0.38, bed=new THREE.Group(); bed.position.set(-13.6,6.1,0); bed.rotation.z=TH; g.add(bed);
  part(rbox(19.5,0.9,12.2,0.35),plastic(RED),9.75,0.45,0,bed);
  for(const s of [-1,1]) part(rbox(19.5,4.6,0.7,0.3),plastic(RED),9.75,3.2,s*5.75,bed);
  part(rbox(1.2,5.4,12.2,0.4),plastic(RED),19.1,3.0,0,bed);
  part(rbox(3.4,1.0,12.6,0.4),plastic(RED),20.4,5.6,0,bed);                                          /* the cab guard */
  for(let k=0;k<4;k++) for(const s of [-1,1]) part(rbox(0.5,3.6,0.4,0.18),plastic('#c7351f'),3+k*4.6,3.0,s*6.15,bed,false);   /* ribs */
  part(new THREE.CylinderGeometry(0.7,0.7,6,10),plastic(STEEL),12,-1.6,0,g).rotation.z=0.4;             /* the ram that lifts it */
  /* where Lennon can stand: up the bed's floor, inside its sides */
  const len=19.5, rx=-13.6, ry=6.1+0.9, c=Math.cos(TH), s=Math.sin(TH);
  solidIn(g,rx+len*c/2,0,0,len*c/2,5.4,0,ry,ry+len*s,1.2);
  for(const sd of [-1,1]) solidIn(g,rx+len*c/2,sd*5.75,0,len*c/2,0.4,0,ry+4.6,ry+4.6+len*s,5.6);
  solidIn(g,rx+len*c-0.5,0,0,0.9,6,0,ry+len*s+5,undefined,7);
  solidIn(g,-2,0,0,11.5,3.8,0,6.0);                                                                 /* the chassis under the bed */
  solidIn(g,8.8,0,0,6.6,6.2,0,17);                                                                  /* the cab and bonnet */
  for(const [x,z] of [[-9.6,-5.3],[-9.6,5.3],[9.2,-5.3],[9.2,5.3]]) solidIn(g,x,z,0,4.2,1.6,0,8.8);
  /* the craft stick, from the sand up to the back of the bed */
  const L=15, gc=Math.cos(g.rotation.y), gs=Math.sin(g.rotation.y); let fy=1; for(let it=0;it<4;it++){ const fx=-14.2-Math.sqrt(L*L-(ry-fy)*(ry-fy)); fy=heightAt(g.position.x+fx*gc+0.3*gs,g.position.z-fx*gs+0.3*gc)-g.position.y-0.2; }
  const top=new THREE.Vector3(-14.2,ry,0), foot=new THREE.Vector3(-14.2-Math.sqrt(L*L-(ry-fy)*(ry-fy)),fy,0), mid=top.clone().add(foot).multiplyScalar(0.5), ang=Math.atan2(top.y-foot.y,top.x-foot.x);
  const stick=part(rbox(L,0.28,1.9,0.12),toon({map:woodTex,color:'#e7c48c'}),mid.x,mid.y,0.3,g); stick.rotation.z=ang;
  curTag='stick'; solidIn(g,mid.x,0.3,0,L*Math.cos(ang)/2,0.95,0,foot.y+0.14,top.y+0.14,0.5); }

/* the excavator: orange, on tracks, its arm reaching down to a bucket full of sand */
curTag='digger'; const DIGGER=toyAt(-24,-44,-0.55,0.7,14,0.6);
{ const g=DIGGER, org=plastic('#f08a24'), orgD=plastic('#d86f12');
  for(const s of [-1,1]){ const t=part(rbox(17,3.6,3.6,1.6),toon({color:TYRE,map:trackTex}),0,1.8,s*4.7,g); trackTex.repeat.set(1,4);
    for(let k=0;k<5;k++){ const w=new THREE.CylinderGeometry(1.1,1.1,0.4,14); w.rotateX(Math.PI/2); part(w,plastic(STEEL),-6+k*3,1.8,s*6.55,g,false); }
    solidIn(g,0,s*4.7,0,8.5,1.8,0,3.6); }
  part(new THREE.CylinderGeometry(4.6,4.6,1.2,24),plastic(DARK),0,4.2,0,g);
  const body=new THREE.Group(); body.position.y=4.8; body.rotation.y=0.25; g.add(body);
  part(rbox(12,5,9.2,1.2),org,-1,2.5,0,body);
  part(rbox(3,4.6,9.2,1.2),orgD,-6.4,2.4,0,body);                                                    /* counterweight */
  part(rbox(5.4,6.4,5.2,1.0),org,2.4,7.8,-1.9,body); part(rbox(5.8,0.8,5.8,0.35),orgD,2.4,11.2,-1.9,body);
  part(rbox(0.3,3.4,4.2,0.12),plastic(GLASS),5.15,8.4,-1.9,body,false); part(rbox(3.8,3.4,0.3,0.12),plastic(GLASS),2.6,8.4,-4.55,body,false);
  for(const s of [-1,1]) decal(body,labelTex('DIG!','#f08a24','#2a1424',192,96),3.4,1.7,-1,3.0,s*4.62,s>0?0:Math.PI);
  /* the arm: boom up, stick down, bucket in the sand */
  const boom=part(rbox(13,1.8,1.9,0.7),org,0,0,0,body); boom.position.set(8.2,8.6,1.6); boom.rotation.z=0.62;
  const stk=part(rbox(12,1.5,1.6,0.6),orgD,0,0,0,body); stk.position.set(16.6,7.6,1.6); stk.rotation.z=-1.12;
  part(new THREE.CylinderGeometry(0.45,0.45,9,10),plastic(STEEL),6.6,6.6,1.6,body).rotation.z=-0.9;
  const bk=new THREE.Group(); bk.position.set(19.6,0.6,1.6); body.add(bk);
  const bg=new THREE.CylinderGeometry(2.4,2.4,4.2,18,1,true,Math.PI*0.5,Math.PI*1.1); bg.rotateX(Math.PI/2); part(bg,toon({color:'#f08a24',side:THREE.DoubleSide}),0,0,0,bk);
  for(const s of [-1,1]){ const sg=new THREE.CircleGeometry(2.4,18,Math.PI*0.5,Math.PI*1.1); part(sg,toon({color:'#d86f12',side:THREE.DoubleSide}),0,0,s*2.1,bk,false); }
  for(let k=0;k<4;k++){ const t=part(new THREE.ConeGeometry(0.32,1.1,6),plastic(STEEL),0,0,0,bk,false); t.position.set(2.2,-1.4,-1.5+k); t.rotation.z=-2.2; }
  part(new THREE.SphereGeometry(2,12,8,0,Math.PI*2,0,Math.PI/2),toon({color:'#f2d59c'}),0,-0.6,0,bk,false).scale.set(1,0.55,0.9);   /* a heap of sand in it */
  const c=Math.cos(body.rotation.y), s=Math.sin(body.rotation.y);
  solidIn(g,-1.8*c,1.8*s,0.25,7.6,4.6,3.6,9.8);
  solidIn(g,19.6*c-1.6*s,-19.6*s-1.6*c,0.25,2.4,2.2,-1,2.2); }

/* a little bulldozer, lime green, blade down */
curTag='dozer'; const DOZER=toyAt(40,26,2.5,0.25,7,0.35);
{ const g=DOZER, grn=plastic('#7cc242'), grnD=plastic('#5ea32a');
  for(const s of [-1,1]){ part(rbox(7.6,1.7,1.5,0.7),toon({color:TYRE,map:trackTex}),0,0.85,s*2.3,g); solidIn(g,0,s*2.3,0,3.8,0.75,0,1.7); }
  part(rbox(5.6,2.4,4.2,0.7),grn,-0.4,2.7,0,g); part(rbox(2.8,2.6,3.2,0.6),grnD,-1.2,5.1,0,g); part(rbox(3.2,0.5,3.6,0.2),grn,-1.2,6.6,0,g);
  part(rbox(0.25,1.6,2.6,0.1),plastic(GLASS),0.25,5.3,0,g,false);
  part(new THREE.CylinderGeometry(0.3,0.3,1.8,8),plastic(DARK),1.2,4.6,1.2,g,false);                                    /* the exhaust */
  const bl=new THREE.CylinderGeometry(2.6,2.6,6.4,16,1,true,-0.75,1.5); const blade=part(bl,toon({color:'#f5c022',side:THREE.DoubleSide}),2.2,1.3,0,g); blade.rotation.x=Math.PI/2; blade.rotation.z=Math.PI/2;
  solidIn(g,-0.4,0,0,2.8,2.1,1.5,3.9); solidIn(g,-1.2,0,0,1.4,1.6,3.9,6.85); solidIn(g,4.4,0,0,0.6,3.2,0,2.4); }

/* a cement mixer, tipped over on its side */
curTag='mixer'; const MIXER=toyAt(-58,50,0.35,0.6,10,0.6);
{ const g=MIXER, side=new THREE.Group(); side.rotation.x=Math.PI/2; side.position.y=4.2; g.add(side);
  part(rbox(13,1.8,6,0.6),plastic(DARK),0,0,-0.6,side);
  part(rbox(4.2,5,6.4,1.1),plastic('#3d8fd6'),5.2,0,-3.4,side);
  part(rbox(0.3,2.6,4.6,0.12),plastic(GLASS),7.35,0,-4.4,side,false);
  const stripes=celTex(256,64,(x,W,H)=>{ x.fillStyle='#f4ede4'; x.fillRect(0,0,W,H); x.fillStyle='#e2412f'; for(let k=-2;k<10;k++){ x.beginPath(); x.moveTo(k*32,H); x.lineTo(k*32+16,H); x.lineTo(k*32+48,0); x.lineTo(k*32+32,0); x.fill(); } });
  const drum=part(lathe([[0.4,-4.6],[2.4,-3.8],[3.4,-1.6],[3.5,0.6],[2.6,3.4],[1.2,4.6],[1.3,5.0]],22),toon({map:stripes}),-1.8,0,-4.4,side); drum.rotation.z=Math.PI/2+0.35;
  [[-4.5,1],[-4.5,-1],[4.5,1],[4.5,-1]].forEach(([x,s])=>wheel(side,x,0,s>0?1.2:-2.4,1.9,1.4,'#3d8fd6').rotation.x=-Math.PI/2+Math.PI/2);
  solidIn(g,0,0,0,7,4.2,0,6.4); }

/* a blue road roller */
curTag='roller'; const ROLLER=toyAt(62,-56,1.1,0.3,7,0.3);
{ const g=ROLLER, blu=plastic('#3d8fd6');
  const dr=new THREE.CylinderGeometry(2.3,2.3,5.4,22); dr.rotateX(Math.PI/2); part(dr,plastic(STEEL),3.6,2.3,0,g);
  part(rbox(6.4,2.4,4.6,0.8),blu,-1.2,2.4,0,g); part(rbox(2.8,2.8,3.6,0.7),plastic('#f5c022'),-2.2,5,0,g); part(rbox(3.4,0.5,4,0.2),blu,-2.2,6.6,0,g);
  for(const s of [-1,1]) wheel(g,-3,1.6,s*2.6,1.6,1.1,'#f5c022');
  solidIn(g,3.6,0,0,2.3,2.8,0,4.6); solidIn(g,-1.2,0,0,3.2,2.4,0,3.6); }

curTag='cone';
/* traffic cones, a few of them fallen over */
const coneTex=celTex(64,128,(x,W,H)=>{ x.fillStyle='#ff7a2e'; x.fillRect(0,0,W,H); x.fillStyle='#fff7ee'; x.fillRect(0,H*0.32,W,H*0.14); x.fillRect(0,H*0.6,W,H*0.1); });
[[-4,-2,0],[2.5,4,0],[-9,6,1],[28,-4,0]].forEach(([x,z,down],i)=>{ const g=new THREE.Group(); g.position.set(x,heightAt(x,z)-0.1,z); g.rotation.y=i*1.7; scene.add(g);
  const c=new THREE.Group(); g.add(c); part(lathe([[2.4,0],[2.4,0.4],[1.4,0.45],[0.3,5],[0.0001,5.05]],18),toon({map:coneTex}),0,0,0,c); part(rbox(5.2,0.5,5.2,0.2),plastic('#ff7a2e'),0,0.25,0,c);
  if(down){ c.rotation.z=Math.PI/2; c.position.y=2.5; solidIn(g,-2.5,0,0,2.6,2.6,-1,5.1); } else solidIn(g,0,0,0,1.2,1.2,0,5); });

/* a sand pail lying on its side, open to the light: Lennon can walk right in */
curTag='pail'; const PAIL=toyAt(-62,-6,0.2,0.4,12,0.4);
{ const g=PAIL, R=6.4, L=13, blue=toon({color:'#4aa3e8',side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:gleamTex});
  const shell=new THREE.CylinderGeometry(R,R*0.86,L,32,1,true); shell.rotateZ(Math.PI/2); part(shell,blue,0,R*0.93,0,g);
  const end=new THREE.CircleGeometry(R*0.86,32); end.rotateY(Math.PI/2); part(end,blue,-L/2,R*0.93,0,g,false);
  const rim=new THREE.TorusGeometry(R+0.15,0.35,8,40); rim.rotateY(Math.PI/2); part(rim,plastic('#3b8fd4'),L/2,R*0.93,0,g);
  const handle=new THREE.TorusGeometry(R*0.98,0.22,6,30,Math.PI); handle.rotateY(Math.PI/2); const h=part(handle,plastic('#f5c022'),L*0.3,R*0.93,0,g); h.rotation.x=-0.5;
  decal(g,labelTex('★','#4aa3e8','#fff7ee',96,96),3,3,0,R*1.88,0,0).rotation.x=-Math.PI/2;
  solidIn(g,0,0,0,L/2,2.6,-1,0.35); for(const s of [-1,1]) solidIn(g,0,s*(R-0.2),0,L/2,0.5,-1,R*1.9); solidIn(g,-L/2-0.2,0,0,0.4,R,-1,R*1.9); solidIn(g,0,0,0,L/2,R,R*1.7,R*1.95); }

curTag='rake';
/* a green plastic rake, lying flat in the sand */
{ const g=toyAt(18,60,-0.3,0.55,6,0.15), grn=plastic('#59b54a');
  const hd=new THREE.CylinderGeometry(0.85,0.85,28,12); hd.rotateZ(Math.PI/2); part(hd,grn,-14,0.8,0,g);
  part(rbox(2.2,1.4,13,0.4),grn,1,0.7,0,g); for(let k=0;k<9;k++) part(rbox(2.6,0.9,0.6,0.25),grn,3.2,0.45,-6+k*1.5,g,false);
  solidIn(g,-14,0,0,14,0.85,0,1.65); solidIn(g,1.6,0,0,1.8,6.6,0,1.4); }

curTag='mould';
/* a star-shaped sand mould, upside down, and a paint stirrer leaning on the boards: the way up onto the top of the sandbox */
{ const g=toyAt(-16,72,0.4,0.3,6,0.2); const sh=new THREE.Shape(); for(let i=0;i<10;i++){ const a=Math.PI/2+i*Math.PI/5, r=i%2?2.6:5.6; i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r); } sh.closePath();
  const sg=new THREE.ExtrudeGeometry(sh,{depth:3,bevelEnabled:true,bevelSize:0.4,bevelThickness:0.4,bevelSegments:2}); sg.rotateX(-Math.PI/2); part(sg,plastic('#f7b6d2'),0,0.4,0,g);
  solidIn(g,0,0,0,3.6,3.6,0,3.8); }
curTag='stirrer'; const STIRRER={x:HALF-14.6,z:8,L:30};
{ const L=STIRRER.L, foot=heightAt(HALF-28.6,8), run=Math.sqrt(L*L-(WALL_TOP-foot)*(WALL_TOP-foot)), ang=Math.atan2(WALL_TOP-foot,run), g=new THREE.Group(); g.position.set(HALF-run/2,0,8); scene.add(g);
  const st=part(rbox(L,0.42,2.8,0.18),toon({map:woodTex,color:'#efd3a2'}),0,(foot+WALL_TOP)/2+0.22,0,g); st.rotation.z=ang;
  decal(st,labelTex('STIR','#efd3a2','#9a6a3a',192,64),3,1,4,0.22,0,0).rotation.x=-Math.PI/2;
  solidIn(g,0,0,0,run/2,1.4,0,foot+0.42,WALL_TOP+0.45,0.6); }

curTag='cookie';
/* the ants' cookie: half a chocolate-chip cookie, and crumbs */
const COOKIE={x:38,z:58};
{ const ck=celTex(256,256,(x,W,H)=>{ let sd=3; const R=()=>(sd=(sd*16807)%2147483647)/2147483647; x.fillStyle='#d9a35a'; x.fillRect(0,0,W,H); x.fillStyle='#c98f48'; for(let i=0;i<60;i++){ x.beginPath(); x.arc(R()*W,R()*H,3+R()*6,0,7); x.fill(); }
    x.fillStyle='#4a2c1c'; for(let i=0;i<16;i++){ x.beginPath(); const X=R()*W, Y=R()*H; for(let k=0;k<6;k++){ const a=k/6*6.283; x.lineTo(X+Math.cos(a)*(8+R()*6),Y+Math.sin(a)*(8+R()*6)); } x.fill(); } });
  const g=new THREE.Group(); g.position.set(COOKIE.x,heightAt(COOKIE.x,COOKIE.z)-0.1,COOKIE.z); g.rotation.y=0.9; scene.add(g);
  const cg=new THREE.CylinderGeometry(3.6,3.7,1.3,28,1,false,0,Math.PI); celDeform(cg,v=>{ const r=Math.hypot(v.x,v.z); if(r>0.5) v.y+=0.12*Math.sin(Math.atan2(v.z,v.x)*9); });
  part(cg,toon({map:ck}),0,0.65,0,g); const cut=new THREE.PlaneGeometry(7.3,1.3); cut.rotateY(Math.PI/2); part(cut,toon({color:'#c98f48',side:THREE.DoubleSide}),0,0.65,0,g,false);
  solidIn(g,1.8,0,0,1.75,3.4,0,1.35);
  for(let i=0;i<12;i++){ const a=rnd()*6.283, r=4+rnd()*4, x=COOKIE.x+Math.cos(a)*r, z=COOKIE.z+Math.sin(a)*r; if(underSolid(x,z,0.6)) continue; const s=0.25+rnd()*0.4; put(P.rock,x,heightAt(x,z)+s*0.4,z,s,s*0.8,s,rnd()*6,C('#d9a35a')); } }

curTag='acorn';
/* acorns, and acorn cups, dropped from the big tree */
const capTex=grey(64,64,(x,W,H)=>{ x.strokeStyle='#9a9a9a'; x.lineWidth=2; for(let k=-8;k<16;k++){ x.beginPath(); x.moveTo(k*8,0); x.lineTo(k*8+H,H); x.moveTo(k*8+H,0); x.lineTo(k*8,H); x.stroke(); } });
function acorn(x,z,s,lying){ const g=new THREE.Group(); scene.add(g); const ry=rnd()*6.283, nut=new THREE.Group(); g.add(nut); if(lying) nut.rotation.z=Math.PI/2-0.15;
  part(new THREE.SphereGeometry(1,16,12),plastic('#b07a3e'),0,0.95,0,nut).scale.set(0.82,1.1,0.82);
  part(new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI*0.55),toon({map:capTex,color:'#8a6a44'}),0,1.45,0,nut).scale.set(0.95,0.75,0.95);
  part(new THREE.CylinderGeometry(0.08,0.12,0.6,6),toon({color:'#6a4a2a'}),0,2.25,0,nut,false);
  g.scale.setScalar(s); g.rotation.y=ry; const settle=()=>{ g.position.set(x,heightAt(x,z)-(lying?0.15:0.25)*s,z); }; settle(); conform.push(settle);
  solid(x,z,ry,(lying?1.2:0.85)*s,0.85*s,-10,(lying?1.7:2.4)*s+heightAt(x,z)); }
acorn(-40,-6,1.2,true); acorn(-44,-2,1.0,false); acorn(52,6,1.3,true); acorn(-8,40,1.1,false); acorn(76,-30,1.2,true);

curTag='';
/* weeds that have come up through the sand in the two bare corners, and clover by the boards */
dandelion(81,heightAt(81,-80)-0.2,-80,26,true); dandelion(-80,heightAt(-80,81)-0.2,81,30,false);
[[-72,-86,3.4],[86,22,3.8],[8,86,3.2],[-86,-38,3.6],[-86,40,3.0]].forEach(([x,z,s])=>{ clover(x,heightAt(x,z)-0.1,z,s); solid(x,z,0,0.35,0.35,-5,s*1.3); });
for(const d of [[81,-80],[-80,81]]) solid(d[0],d[1],0,0.4,0.4,-5,40);

/* ---------- what is lost in the sand ---------- */
/* Eight things, each buried a little way down. A glint on the sand shows roughly where. Dig until one shows, and it pops up to be kept. */
const TREASURE=[];
const iconOf=draw=>{ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); x.lineJoin='round'; x.lineCap='round'; draw(x); return 'url('+c.toDataURL()+')'; };
function treasure(name,x,z,depth,build,icon){ const g=new THREE.Group(); build(g); g.visible=false; scene.add(g); const t={name,x,z,depth,g,found:false,rise:0,icon:iconOf(icon)}; t.y=H0[Math.round(gx(z))*W1+Math.round(gx(x))]-depth; g.position.set(x,t.y,z); TREASURE.push(t); return t; }
treasure('a blue marble',-6,10,1.1,g=>{ const sw=celTex(256,128,(x,W,H)=>{ x.fillStyle='#4aa8f0'; x.fillRect(0,0,W,H); x.fillStyle='#f4fbff'; x.beginPath(); for(let k=0;k<=32;k++){ const u=k/32*W; x.lineTo(u,H/2+18*Math.sin(u/W*6.283*2)); } for(let k=32;k>=0;k--){ const u=k/32*W; x.lineTo(u,H/2+18*Math.sin(u/W*6.283*2)+10); } x.fill(); x.fillStyle='#ffd24a'; x.fillRect(0,H/2+24,W,6); });
  part(new THREE.SphereGeometry(0.85,24,16),toon({map:sw,emissive:0xffffff,emissiveMap:gleamTex}),0,0.85,0,g); },
  x=>{ x.fillStyle='#4aa8f0'; x.strokeStyle=INK; x.lineWidth=4; x.beginPath(); x.arc(32,32,24,0,7); x.fill(); x.stroke(); x.strokeStyle='#f4fbff'; x.lineWidth=5; x.beginPath(); x.moveTo(12,34); x.bezierCurveTo(24,20,40,46,52,30); x.stroke(); x.fillStyle='#fff'; x.beginPath(); x.arc(24,22,5,0,7); x.fill(); });
treasure('a bottle cap',58,24,0.9,g=>{ const cg=new THREE.CylinderGeometry(1.35,1.35,0.6,42,2); celDeform(cg,v=>{ const r=Math.hypot(v.x,v.z); if(r>1.2){ const k=1+0.06*Math.sign(Math.sin(Math.atan2(v.z,v.x)*21)); v.x*=k; v.z*=k; } });
  const top=celTex(128,128,(x,W,H)=>{ x.fillStyle='#e2412f'; x.fillRect(0,0,W,H); x.strokeStyle='#fff7ee'; x.lineWidth=8; x.beginPath(); x.arc(64,64,38,0,7); x.stroke(); x.fillStyle='#fff7ee'; x.beginPath(); x.arc(64,64,14,0,7); x.fill(); });
  part(cg,[plastic('#d33a2a'),toon({map:top}),toon({color:'#b8b4ac'})],0,0.3,0,g); },
  x=>{ x.fillStyle='#e2412f'; x.strokeStyle=INK; x.lineWidth=4; x.beginPath(); for(let k=0;k<42;k++){ const a=k/42*6.283, r=k%2?22:26; x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r); } x.closePath(); x.fill(); x.stroke(); x.strokeStyle='#fff7ee'; x.beginPath(); x.arc(32,32,12,0,7); x.stroke(); });
treasure('a shiny penny',-48,-60,1.2,g=>{ const f=celTex(128,128,(x,W,H)=>{ x.fillStyle='#d4834e'; x.fillRect(0,0,W,H); x.strokeStyle='#a85c30'; x.lineWidth=5; x.beginPath(); x.arc(64,64,52,0,7); x.stroke(); x.fillStyle='#a85c30'; x.font='700 56px Quicksand, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('1',64,68); });
  part(new THREE.CylinderGeometry(1.0,1.0,0.16,32),[toon({color:'#c3743f',emissive:0xffffff,emissiveMap:gleamTex}),toon({map:f,emissive:0xffffff,emissiveMap:gleamTex}),toon({map:f})],0,0.08,0,g); },
  x=>{ x.fillStyle='#d4834e'; x.strokeStyle=INK; x.lineWidth=4; x.beginPath(); x.arc(32,32,24,0,7); x.fill(); x.stroke(); x.fillStyle='#8a4a24'; x.font='700 28px Quicksand, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('1',32,34); });
treasure('a toy dinosaur',70,-12,1.3,g=>{ const gr=plastic('#58b04a'), d=new THREE.Group(); g.add(d); d.position.y=1.8;
  part(new THREE.SphereGeometry(1,16,12),gr,0,0,0,d).scale.set(1.5,0.95,0.9);
  const nk=new THREE.CatmullRomCurve3([new THREE.Vector3(1.1,0.3,0),new THREE.Vector3(1.9,1.4,0),new THREE.Vector3(2.2,2.6,0)]); part(new THREE.TubeGeometry(nk,10,0.36,8),gr,0,0,0,d);
  part(new THREE.SphereGeometry(0.55,12,10),gr,2.45,2.75,0,d).scale.set(1.3,0.8,0.8);
  const tl=new THREE.ConeGeometry(0.6,3.2,10); tl.rotateZ(Math.PI/2+0.25); part(tl,gr,-2.6,-0.3,0,d);
  for(const [x,z] of [[0.8,0.5],[0.8,-0.5],[-0.8,0.5],[-0.8,-0.5]]) part(new THREE.CylinderGeometry(0.3,0.34,1.3,8),gr,x,-0.95,z,d);
  for(let k=0;k<5;k++) part(new THREE.ConeGeometry(0.22,0.5,4),plastic('#f5c022'),-1.2+k*0.55,0.95-Math.abs(k-2)*0.08,0,d,false); },
  x=>{ x.fillStyle='#58b04a'; x.strokeStyle=INK; x.lineWidth=4; x.beginPath(); x.ellipse(28,40,16,10,0,0,7); x.fill(); x.stroke(); x.lineWidth=7; x.strokeStyle='#58b04a'; x.beginPath(); x.moveTo(38,36); x.quadraticCurveTo(48,26,50,12); x.stroke(); x.beginPath(); x.moveTo(14,42); x.lineTo(4,48); x.stroke(); x.fillStyle='#58b04a'; x.beginPath(); x.arc(51,12,5,0,7); x.fill(); x.fillRect(18,46,5,10); x.fillRect(32,46,5,10); });
treasure('a pink button',-70,-74,0.9,g=>{ const f=celTex(128,128,(x,W,H)=>{ x.fillStyle='#f29ab8'; x.fillRect(0,0,W,H); x.strokeStyle='#d6789a'; x.lineWidth=6; x.beginPath(); x.arc(64,64,50,0,7); x.stroke(); x.fillStyle='#8a3a5a'; [[48,48],[80,48],[48,80],[80,80]].forEach(([a,b])=>{ x.beginPath(); x.arc(a,b,9,0,7); x.fill(); }); });
  part(new THREE.CylinderGeometry(0.85,0.85,0.24,28),[plastic('#e98aac'),toon({map:f}),toon({map:f})],0,0.12,0,g); },
  x=>{ x.fillStyle='#f29ab8'; x.strokeStyle=INK; x.lineWidth=4; x.beginPath(); x.arc(32,32,24,0,7); x.fill(); x.stroke(); x.fillStyle='#8a3a5a'; [[25,25],[39,25],[25,39],[39,39]].forEach(([a,b])=>{ x.beginPath(); x.arc(a,b,4,0,7); x.fill(); }); });
treasure('a seashell',-36,40,1.0,g=>{ const sh=new THREE.Shape(); sh.moveTo(0,0); for(let k=0;k<=20;k++){ const a=Math.PI*0.15+k/20*Math.PI*0.7; sh.lineTo(Math.cos(a)*2.2,Math.sin(a)*2.2+0.2); } sh.lineTo(0,0);
  const sg=new THREE.ShapeGeometry(sh,8); sg.rotateX(-Math.PI/2); celDeform(sg,v=>{ const a=Math.atan2(-v.z,v.x), r=Math.hypot(v.x,v.z); v.y=0.5*Math.sqrt(Math.max(0,r/2.2))*1.2+0.12*Math.abs(Math.sin(a*11))*r; });
  const m=part(sg,toon({color:'#f6c8a8',side:THREE.DoubleSide}),0,0.05,0.9,g); },
  x=>{ x.fillStyle='#f6c8a8'; x.strokeStyle=INK; x.lineWidth=4; x.beginPath(); x.moveTo(32,54); x.lineTo(8,26); x.quadraticCurveTo(32,0,56,26); x.closePath(); x.fill(); x.stroke(); x.lineWidth=2.5; for(let k=0;k<5;k++){ x.beginPath(); x.moveTo(32,52); x.lineTo(14+k*9,18+Math.abs(k-2)*-2); x.stroke(); } });
treasure('an orange crayon',12,-62,1.0,g=>{ const wr=celTex(256,64,(x,W,H)=>{ x.fillStyle='#ff8a2e'; x.fillRect(0,0,W,H); x.fillStyle='#e0661a'; x.fillRect(0,0,W,H*0.18); x.fillRect(0,H*0.82,W,H*0.18); x.fillStyle='#2a1424'; for(let k=0;k<4;k++) x.fillRect(30+k*10,H*0.3,4,H*0.4); });
  const b=new THREE.CylinderGeometry(0.45,0.45,7.4,12); b.rotateZ(Math.PI/2); part(b,toon({map:wr}),0,0.45,0,g); const tp=new THREE.ConeGeometry(0.45,1.4,12); tp.rotateZ(-Math.PI/2); part(tp,plastic('#ff8a2e'),4.4,0.45,0,g); },
  x=>{ x.save(); x.translate(32,32); x.rotate(-0.7); x.fillStyle='#ff8a2e'; x.strokeStyle=INK; x.lineWidth=4; x.beginPath(); x.rect(-22,-6,36,12); x.fill(); x.stroke(); x.beginPath(); x.moveTo(14,-6); x.lineTo(26,0); x.lineTo(14,6); x.fill(); x.stroke(); x.restore(); });
treasure('a little brass key',30,74,1.1,g=>{ const br=toon({color:'#d6b04a',emissive:0xffffff,emissiveMap:gleamTex}), k=new THREE.Group(); k.rotation.x=-Math.PI/2; k.position.y=0.25; g.add(k);
  part(new THREE.TorusGeometry(1.1,0.32,8,22),br,-2.2,0,0,k); part(rbox(3.6,0.5,0.4,0.15),br,0.6,0,0,k); part(rbox(0.5,1.0,0.4,0.15),br,1.8,-0.6,0,k); part(rbox(0.5,0.7,0.4,0.15),br,1.0,-0.45,0,k); },
  x=>{ x.strokeStyle='#d6b04a'; x.lineWidth=9; x.beginPath(); x.arc(20,32,10,0,7); x.stroke(); x.beginPath(); x.moveTo(30,32); x.lineTo(56,32); x.moveTo(50,32); x.lineTo(50,42); x.moveTo(42,32); x.lineTo(42,39); x.stroke(); });
/* nothing lies inside anything else: a spot is taken if it is under a toy, a stalk or an acorn */
function underSolid(x,z,pad){ for(const s of SOLIDS){ if(s.tag==='wall'||s.tag==='seat') continue; const [lx,lz]=toLocal(s,x,z); if(Math.abs(lx)<s.hx+pad&&Math.abs(lz)<s.hz+pad) return true; } return false; }
/* pebbles (a real grain of gravel is a boulder here), that settle as the sand shifts */
{ const RK=['#b9b2a6','#a49c90','#cfc6b6','#8d8a86','#d8c3a2'].map(C);
  for(let i=0;i<320;i++){ const x=(rnd()*2-1)*(HALF-3), z=(rnd()*2-1)*(HALF-3); if(underSolid(x,z,1.2)) continue; const s=0.18+Math.pow(rnd(),2.4)*0.9, ry=rnd()*6, sy=0.6+rnd()*0.3, col=RK[Math.floor(rnd()*5)];
    const k=put(P.rock,x,heightAt(x,z)+s*0.25,z,s*1.15,s*sy,s,ry,col,rnd()*0.5,rnd()*0.5); let lastY=null;
    conform.push(()=>{ const y=heightAt(x,z)+s*0.25; if(lastY!==null&&Math.abs(y-lastY)<0.01) return; lastY=y; _e.set(0,ry,0,'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x,y,z),_q,_s.set(s*1.15,s*sy,s)); P.rock.m.setMatrixAt(k,_m); P.rock.m.instanceMatrix.needsUpdate=true; }); } }

for(const t of TREASURE){ for(let j=0;j<W1;j++) for(let i=0;i<W1;i++){ const d=Math.hypot(cx(i)-t.x,cx(j)-t.z); if(d<3){ const k=j*W1+i; packed[k]=0; } } t.y=heightAt(t.x,t.z)-t.depth; t.g.position.y=t.y; }
shadeRows(0,N); sPos.needsUpdate=sNor.needsUpdate=sCol.needsUpdate=true; conformAll();
