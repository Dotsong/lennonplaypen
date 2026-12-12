const $=id=>document.getElementById(id);
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const hash=(a,b,c)=>{ const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453; return v-Math.floor(v); };
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
let seed=20261211; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const pick=a=>a[Math.floor(rnd()*a.length)];

/* ---------- scale ----------
   Lennon is shrunk about a hundred times. One unit is a metre as Lennon feels it (a real centimetre): he stands 1.2 tall, a real 1.8 m
   sandbox is 180 across, its boards stand 9 above the sand, a toy dump truck is 30 long, an ant is the size of a big dog, and the grass
   outside goes up like a forest. */
const HALF=90, WALL_T=3.8, WALL_TOP=9, LAWN=-5;
/* the way in: a red door on the lawn outside the north board, and behind it a stairwell going straight ahead and up, through a gap cut in
   the top of the board, where Lennon steps out over the sand. Zw is the board's outside face, Zd the door's; top is the landing in the gap. */
const STAIR={Zw:HALF+WALL_T, run:16.4, top:6.5, n:23, half:1.75}; STAIR.Zd=STAIR.Zw+STAIR.run+0.6;
const inWay=(x,z,pad)=>Math.abs(x)<STAIR.half+0.6+(pad||0)&&z>STAIR.Zw-1&&z<STAIR.Zd+1+(pad||0)*0.5||Math.abs(x)<3.4+(pad||0)*0.4&&z>STAIR.Zd-1&&z<STAIR.Zd+34;   /* the stair house and the path to its door */   /* the sand's half-width, the boards' thickness and height above the sand, and the lawn outside */

/* ---------- renderer & scene (as in Maleficium and Trail to the Top) ---------- */
const canvas=$('scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
const DPR=Math.min(window.devicePixelRatio||1,2);
renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.autoClear=false;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(72,1,0.05,5000);
scene.fog=new THREE.FogExp2(0xeee3c6,0.0007);
const inkU={uTh:{value:0.0036},uAsp:{value:1}};
function resize(){ const w=innerWidth,h=innerHeight, tall=w<h; renderer.setSize(w,h,false); camera.aspect=w/h; camera.fov=tall?90:72; camera.updateProjectionMatrix(); vmCam.aspect=w/h; vmCam.fov=tall?84:58; vmCam.updateProjectionMatrix();   /* a phone held upright gets a wider view */
  inkU.uAsp.value=w/h;
  pMat.uniforms.uScale.value=h*DPR/(2*Math.tan(camera.fov*Math.PI/360)); }
addEventListener('resize',()=>resize());

function alphaTex(size,alphaAt){
  const d=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){ const i=(y*size+x)*4, a=clamp(alphaAt((x+0.5)/size,(y+0.5)/size),0,1); d[i]=d[i+1]=d[i+2]=255; d[i+3]=Math.round(a*255); }
  const t=new THREE.DataTexture(d,size,size,THREE.RGBAFormat); t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.needsUpdate=true; return t; }

/* The light: a warm afternoon sun about 38 degrees up, with the shadows falling away from it; a cool blue fill from the open sky; and warm
   light thrown back up off the sand. The sun itself is in the sky where the light comes from (SUN_DIR), and glares when Lennon looks at it. */
const hemi=new THREE.HemisphereLight(0xcfe2ff,0xe0b97a,0.62); scene.add(hemi);
const SUN_DIR=new THREE.Vector3(-0.6,0.62,0.5).normalize();
const sun=new THREE.DirectionalLight(0xffe6bd,1.05); scene.add(sun); scene.add(sun.target);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-0.0006; sun.shadow.normalBias=0.05;
{ const sc=sun.shadow.camera; sc.left=-52; sc.right=52; sc.top=52; sc.bottom=-52; sc.near=1; sc.far=520; }
const C=h=>new THREE.Color(h);

/* ---------- the cel kit (from Maleficium) ---------- */
/* Light falls in three hard bands; details are painted onto simple shapes as flat color on canvases at load; things carry a dark ink line. */
const INK='#2a1424';
function celTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.anisotropy=4; return t; }
const celRamp=(()=>{ const t=new THREE.DataTexture(new Uint8Array([74,120,152]),3,1,THREE.LuminanceFormat); t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true; return t; })();
const toon=o=>new THREE.MeshToonMaterial(Object.assign({gradientMap:celRamp},o));
/* The ink line round the big things of the world: the shape again, turned inside out, painted dark and pushed out sideways on the screen by
   a fixed amount, so the line is as wide on a far truck as a near one. Its normals are averaged where faces meet (inkGeo), so a box's line
   has no gaps at the corners. */
function inkMat(){ const m=new THREE.MeshBasicMaterial({color:0x241a2a,side:THREE.BackSide});
  m.onBeforeCompile=sh=>{ sh.uniforms.uTh=inkU.uTh; sh.uniforms.uAsp=inkU.uAsp;
    sh.vertexShader='uniform float uTh; uniform float uAsp;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec3 oN=normal;
      #ifdef USE_INSTANCING
        mat3 im3=mat3(instanceMatrix); oN=im3*(oN/vec3(dot(im3[0],im3[0]),dot(im3[1],im3[1]),dot(im3[2],im3[2])));
      #endif
      vec3 vN=normalMatrix*oN; vec2 dir=vN.xy/max(1e-5,length(vN.xy));
      gl_Position.xy+=dir*uTh*gl_Position.w*vec2(1.0/uAsp,1.0);`); };
  m.customProgramCacheKey=()=>'ink'; return m; }
const INK_MAT=inkMat();
const inkCache=new WeakMap();
function inkGeo(geo){ if(inkCache.has(geo)) return inkCache.get(geo);
  const g=geo.clone(), p=g.attributes.position, n=g.attributes.normal, acc=new Map(), key=i=>Math.round(p.getX(i)*1e3)+','+Math.round(p.getY(i)*1e3)+','+Math.round(p.getZ(i)*1e3);
  for(let i=0;i<p.count;i++){ const k=key(i); let a=acc.get(k); if(!a){ a=[0,0,0]; acc.set(k,a); } a[0]+=n.getX(i); a[1]+=n.getY(i); a[2]+=n.getZ(i); }
  for(let i=0;i<p.count;i++){ const a=acc.get(key(i)), l=Math.hypot(a[0],a[1],a[2])||1; n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l); }
  inkCache.set(geo,g); return g; }
/* a part of the world: a mesh with its ink line, casting a shadow */
function part(geo,mat,x,y,z,parent,ink){ const m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0); m.castShadow=true; m.receiveShadow=true; if(parent) parent.add(m);
  if(ink!==false){ const o=new THREE.Mesh(inkGeo(geo),INK_MAT); o.userData.outline=true; m.add(o); } return m; }
function celDeform(geo,f){ const p=geo.attributes.position, v=new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); f(v,i); p.setXYZ(i,v.x,v.y,v.z); } geo.computeVertexNormals(); return geo; }
/* many small shapes welded into one, each placed by its own matrix: for petals, seeds and leaves, which would otherwise be hundreds of parts */
const _o3=new THREE.Object3D();
function mergeGeos(parts){ const pos=[], nor=[], uv=[], v=new THREE.Vector3(), nm=new THREE.Matrix3();
  for(const [g0,m] of parts){ const g=g0.index?g0.toNonIndexed():g0, p=g.attributes.position, n=g.attributes.normal, u=g.attributes.uv; nm.getNormalMatrix(m);
    for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(m); pos.push(v.x,v.y,v.z); v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize(); nor.push(v.x,v.y,v.z); uv.push(u?u.getX(i):0,u?u.getY(i):0); } }
  const out=new THREE.BufferGeometry(); out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); out.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); return out; }
const at=(f)=>{ _o3.position.set(0,0,0); _o3.rotation.set(0,0,0); _o3.scale.set(1,1,1); f(_o3); _o3.updateMatrix(); return _o3.matrix.clone(); };
/* a box with rounded edges and corners, like a moulded plastic toy */
function rbox(w,h,d,r,seg){ const g=new THREE.BoxGeometry(w,h,d,seg||5,seg||5,seg||5), hx=w/2-r, hy=h/2-r, hz=d/2-r, q=new THREE.Vector3();
  return celDeform(g,v=>{ q.set(clamp(v.x,-hx,hx),clamp(v.y,-hy,hy),clamp(v.z,-hz,hz)); v.sub(q); const l=v.length(); if(l>1e-6) v.multiplyScalar(r/l); v.add(q); }); }
function lathe(pts,seg){ return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(Math.max(0.0001,p[0]),p[1])),seg||24); }
/* pictures painted in greys on white, so each thing keeps its own color and the paint only darkens it */
const grey=(w,h,draw)=>celTex(w,h,(x,W,H)=>{ x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.lineCap='round'; x.lineJoin='round'; let sd=w*31+h; draw(x,W,H,()=>(sd=(sd*16807)%2147483647)/2147483647); });
const woodTex=grey(256,256,(x,W,H,R)=>{ x.strokeStyle='#d2d2d2'; x.lineWidth=3; for(let k=0;k<22;k++){ const y0=(k+0.5)/22*H; x.beginPath(); for(let xx=-4;xx<=W+4;xx+=8){ const yy=y0+4*Math.sin(xx*0.02+k*1.7)+2*Math.sin(xx*0.07+k); xx<0?x.moveTo(xx,yy):x.lineTo(xx,yy); } x.stroke(); }
  x.strokeStyle='#b8b8b8'; x.lineWidth=2.5; for(let i=0;i<3;i++){ const cx=R()*W, cy=R()*H; for(let r=4;r<22;r+=5){ x.beginPath(); x.ellipse(cx,cy,r*2.2,r*0.7,0,0,7); x.stroke(); } x.fillStyle='#9a9a9a'; x.beginPath(); x.ellipse(cx,cy,5,2.5,0,0,7); x.fill(); } });   /* grain, and knots */
woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping;
const rockTex=grey(128,128,(x,W,H,R)=>{ x.fillStyle='#e4e4e4'; for(let i=0;i<7;i++){ x.beginPath(); const X=R()*W, Y=R()*H; for(let k=0;k<5;k++){ const a=k/5*6.283+R(); x.lineTo(X+Math.cos(a)*(12+R()*12),Y+Math.sin(a)*(9+R()*9)); } x.closePath(); x.fill(); }
  x.strokeStyle='#a8a8a8'; x.lineWidth=2.5; for(let i=0;i<4;i++){ let X=R()*W, Y=R()*H, a=R()*6.283; x.beginPath(); x.moveTo(X,Y); for(let k=0;k<4;k++){ a+=(R()-0.5)*1.2; X+=Math.cos(a)*11; Y+=Math.sin(a)*11; x.lineTo(X,Y); } x.stroke(); } });
const bladeTex=grey(64,256,(x,W,H)=>{ x.fillStyle='#cfcfcf'; x.fillRect(0,0,W*0.12,H); x.fillStyle='#e6e6e6'; x.fillRect(W*0.47,0,W*0.06,H); x.fillStyle='#d8d8d8'; x.fillRect(0,H*0.82,W,H*0.18); });   /* a blade of grass: a shaded edge, a midrib, a darker foot */
/* plastic catches the light as a hard white streak: added as light (emissive), so it stays white on any color */
const gleamTex=celTex(128,128,(x,W,H)=>{ x.fillStyle='#000'; x.fillRect(0,0,W,H); x.fillStyle='#4a4a4a'; x.beginPath(); x.moveTo(W*0.12,H*0.06); x.lineTo(W*0.3,H*0.06); x.lineTo(W*0.16,H*0.5); x.lineTo(W*0.08,H*0.5); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(W*0.36,H*0.06); x.lineTo(W*0.42,H*0.06); x.lineTo(W*0.3,H*0.34); x.lineTo(W*0.26,H*0.34); x.closePath(); x.fill(); });
const plastic=(col,o)=>toon(Object.assign({color:col,emissive:0xffffff,emissiveMap:gleamTex},o||{}));

/* ---------- the sky ---------- */
const sky=new THREE.Mesh(new THREE.SphereGeometry(4000,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
  map:celTex(2048,1024,(x,W,H)=>{ let sd=5; const R=()=>(sd=(sd*16807)%2147483647)/2147483647, el=d=>H*(0.5-d/180);
    x.fillStyle='#4f8fd0'; x.fillRect(0,0,W,H);
    [[52,'#62a0d8'],[34,'#7db4de'],[20,'#a3cbe0'],[9,'#cfe2d8']].forEach(([d,c],i)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(0,H); for(let k=0;k<=64;k++) x.lineTo(k/64*W,el(d)+7*Math.sin(k/64*6.283*(3+i)+i)); x.lineTo(W,H); x.closePath(); x.fill(); });
    { const phi=Math.atan2(SUN_DIR.z,-SUN_DIR.x), u=((phi/(Math.PI*2))%1+1)%1, e=Math.asin(SUN_DIR.y)*180/Math.PI, sx=u*W, sy=el(e), st=1/Math.cos(e*Math.PI/180);   /* the sky brightens toward the sun, in hard steps */
      [[300,'#8ec0e6'],[190,'#a9d0ea'],[110,'#cfe3ec'],[58,'#f2ecd8']].forEach(([r,c])=>{ for(const ox of [-W,0,W]){ x.fillStyle=c; x.beginPath(); x.ellipse(sx+ox,sy,r*st,r,0,0,7); x.fill(); } }); }
    x.fillStyle='#eee3c6'; x.fillRect(0,el(2.5),W,H); x.fillStyle='#b5cf8c'; x.fillRect(0,el(-4),W,H);
    for(let i=0;i<12;i++){ const cx=(i+R()*0.6)/12*W, cy=el(22+R()*30), w=70+R()*100, puffs=[]; for(let k=0;k<6;k++) puffs.push([cx+(k-2.5)*w*0.3+(R()-0.5)*14,cy-(k%2?16:4)-R()*12,w*(0.2+R()*0.12)]);
      for(const ox of [-W,0,W]){ x.fillStyle='#dbe8f2'; puffs.forEach(([a,b,r])=>{ x.beginPath(); x.ellipse(a+ox,b+9,r*1.06,r*0.62,0,0,7); x.fill(); }); x.fillStyle='#ffffff'; puffs.forEach(([a,b,r])=>{ x.beginPath(); x.ellipse(a+ox,b,r,r*0.6,0,0,7); x.fill(); }); } } })}));
sky.renderOrder=-2; scene.add(sky);
/* the sun: a white-gold disc with two hard-edged halos, always the same far distance away along SUN_DIR */
const sunDisc=new THREE.Sprite(new THREE.SpriteMaterial({map:celTex(256,256,(x,W,H)=>{ x.clearRect(0,0,W,H); const c=W/2;
    [[0.5,'rgba(255,236,190,0.16)'],[0.33,'rgba(255,240,205,0.34)'],[0.19,'#fffdf2']].forEach(([r,col])=>{ x.fillStyle=col; x.beginPath(); x.arc(c,c,r*W,0,7); x.fill(); }); }),fog:false,depthWrite:false,transparent:true}));
sunDisc.scale.setScalar(560); sunDisc.renderOrder=-1; scene.add(sunDisc);

/* ---------- the sand ----------
   One sheet, 180 across, in squares of half a unit. Its heights are what the shovel changes. Sand that has been dug down into is darker and
   damper; sand piled up is paler and looser. Sand slides: wherever the shovel touches, any slope steeper than the sand can hold runs down
   until it can (REPOSE), except sand that has been patted firm (packed), which stays where it is put. */
const CELL=0.5, N=HALF*2/CELL, W1=N+1, FLOOR=-4.2, REPOSE=1.05;
const HT=new Float32Array(W1*W1), H0=new Float32Array(W1*W1), packed=new Uint8Array(W1*W1);
const WET=new Float32Array(W1*W1);   /* sand soaked by the puddle, darker */
const gx=x=>(x+HALF)/CELL, cx=i=>-HALF+i*CELL;
function heightAt(x,z){ const fx=clamp(gx(x),0,N-1e-4), fz=clamp(gx(z),0,N-1e-4), i=Math.floor(fx), j=Math.floor(fz), tx=fx-i, tz=fz-j, k=j*W1+i;
  return lerp(lerp(HT[k],HT[k+1],tx),lerp(HT[k+W1],HT[k+W1+1],tx),tz); }
function slopeAt(x,z){ const e=0.5; return [(heightAt(x+e,z)-heightAt(x-e,z))/(2*e),(heightAt(x,z+e)-heightAt(x,z-e))/(2*e)]; }

/* the sand as it was left: soft dunes, banked up against the boards, with what other children (and the toys) left behind */
const FEAT={castle:{x:-34,z:22}, crater:{x:30,z:-48}, hill:{x:66,z:66}, mound:{x:-14,z:-38}};
{ const fb=(x,z)=>{ let s=0, a=1, f=0.018; for(let o=0;o<4;o++){ s+=a*(Math.sin(x*f+o*1.7)*Math.cos(z*f*1.13+o*0.9)+0.5*Math.sin((x+z)*f*0.7+o*2.3)); a*=0.48; f*=2.1; } return s; };
  const C0=FEAT.castle, ring=(x,z,o,r,w)=>{ const d=Math.hypot(x-o.x,z-o.z); return Math.exp(-((d-r)*(d-r))/(w*w)); }, bump=(x,z,o,r)=>{ const d=Math.hypot(x-o.x,z-o.z)/r; return d<1?(1-d*d)*(1-d*d):0; };
  for(let j=0;j<W1;j++) for(let i=0;i<W1;i++){ const x=cx(i), z=cx(j), k=j*W1+i, edge=HALF-Math.max(Math.abs(x),Math.abs(z));
    let h=0.42*fb(x,z)+1.4*(1-smooth(0,10,edge));                                                                  /* dunes, and sand banked against the boards */
    h+=-1.5*bump(x,z,FEAT.crater,4.2)+0.55*ring(x,z,FEAT.crater,4.8,1.3);                                             /* an old hole somebody dug */
    h+=1.1*ring(x,z,FEAT.hill,2.6,1.3)-0.9*bump(x,z,FEAT.hill,1.0);                                                    /* the ants' hill, with its door in the middle */
    h+=1.7*bump(x,z,FEAT.mound,5.5);                                                                                   /* the heap the digger made */
    { const dx=x-C0.x, dz=z-C0.z, ax=Math.abs(dx), az=Math.abs(dz), m=Math.max(ax,az), d=Math.hypot(dx,dz);          /* a sandcastle: a keep, four round towers, walls, a moat */
      let c=0;
      if(m<2.2) c=3.4+((Math.floor((dx+2.2)/0.9)+Math.floor((dz+2.2)/0.9))%2&&m>1.7?0.45:0);
      else if(m<5.2&&Math.min(ax,az)<0.75) c=1.9;
      for(const sx of [-1,1]) for(const sz of [-1,1]){ const td=Math.hypot(dx-sx*5.2,dz-sz*5.2); if(td<1.35) c=Math.max(c,4.2+(td<0.5?0.5:0)); }
      if(c>0){ h=Math.max(h,0.2+c); packed[k]=1; }
      else h-=0.7*Math.exp(-((d-8)*(d-8))/2.2); }
    HT[k]=H0[k]=h; } }

const sandTex=celTex(256,256,(x,W,H)=>{ let sd=9; const R=()=>(sd=(sd*16807)%2147483647)/2147483647; x.fillStyle='#fff'; x.fillRect(0,0,W,H);   /* a real grain of sand, to Lennon, is a pebble */
  for(let i=0;i<520;i++){ const X=R()*W, Y=R()*H, r=1.5+R()*3.2; x.fillStyle=['#e7e2da','#dcd6cc','#f4f0ea','#cfc8bd'][i%4]; x.beginPath(); x.ellipse(X,Y,r*1.2,r,R()*3,0,7); x.fill(); }
  x.strokeStyle='#e2ddd4'; x.lineWidth=2; for(let k=0;k<6;k++){ const y0=R()*H; x.beginPath(); for(let xx=0;xx<=W;xx+=6) x.lineTo(xx,y0+5*Math.sin(xx*0.05+k)); x.stroke(); } });   /* faint ripples */
sandTex.wrapS=sandTex.wrapT=THREE.RepeatWrapping; sandTex.repeat.set(HALF*2/7,HALF*2/7); sandTex.anisotropy=8;
const sandGeo=new THREE.PlaneGeometry(HALF*2,HALF*2,N,N); sandGeo.rotateX(-Math.PI/2);
const sPos=sandGeo.attributes.position, sNor=sandGeo.attributes.normal, sCol=new THREE.Float32BufferAttribute(new Float32Array(W1*W1*3),3); sandGeo.setAttribute('color',sCol);
sPos.setUsage(THREE.DynamicDrawUsage); sNor.setUsage(THREE.DynamicDrawUsage); sCol.setUsage(THREE.DynamicDrawUsage);
const SAND=C('#f0cf93'), SAND_WET=C('#c08f56'), SAND_LOOSE=C('#f8e0ac'), SAND_DEEP=C('#8f6a45'), _c=new THREE.Color();
function shadeRows(j0,j1){ for(let j=j0;j<=j1;j++) for(let i=0;i<W1;i++){ const k=j*W1+i, h=HT[k], d=h-H0[k];
    sPos.setY(k,h);
    const hl=HT[j*W1+Math.max(0,i-1)], hr=HT[j*W1+Math.min(N,i+1)], hd=HT[Math.max(0,j-1)*W1+i], hu=HT[Math.min(N,j+1)*W1+i], nx=(hl-hr)/(2*CELL), nz=(hd-hu)/(2*CELL), l=Math.hypot(nx,1,nz);
    sNor.setXYZ(k,nx/l,1/l,nz/l);
    const v=0.94+0.06*hash(i,j,3);
    if(d<-0.05){ _c.copy(SAND).lerp(SAND_WET,smooth(0.03,0.7,-d)); if(h<-1.6) _c.lerp(SAND_DEEP,smooth(-1.6,FLOOR,h)); }   /* deeper is damper */
    else if(d>0.05&&!packed[k]) _c.copy(SAND).lerp(SAND_LOOSE,smooth(0.05,0.6,d)); else _c.copy(SAND);
    if(packed[k]&&d>-0.05) _c.multiplyScalar(0.93);
    if(WET[k]>0) _c.lerp(SAND_WET,WET[k]*0.85);
    sCol.setXYZ(k,_c.r*v,_c.g*v,_c.b*v); } }
shadeRows(0,N);
const sand=new THREE.Mesh(sandGeo,toon({map:sandTex,vertexColors:true})); sand.receiveShadow=true; sand.castShadow=true; sand.frustumCulled=false; scene.add(sand);
let dirtyJ0=1e9, dirtyJ1=-1;
function markDirty(j0,j1){ dirtyJ0=Math.min(dirtyJ0,j0); dirtyJ1=Math.max(dirtyJ1,j1); }
function flushSand(){ if(dirtyJ1<0) return; const j0=Math.max(0,dirtyJ0-1), j1=Math.min(N,dirtyJ1+1); shadeRows(j0,j1);
  for(const a of [sPos,sNor,sCol]){ a.updateRange.offset=j0*W1*3; a.updateRange.count=(j1-j0+1)*W1*3; a.needsUpdate=true; }
  dirtyJ0=1e9; dirtyJ1=-1; conformAll(); }

/* the shovel's three ways with sand. Each returns how much sand moved. */
const prof=(d,r)=>{ const t=d/r; return t<1?(1-t*t)*(1-t*t):0; };
function cellsAround(x,z,r,f){ const i0=Math.max(1,Math.floor(gx(x-r))), i1=Math.min(N-1,Math.ceil(gx(x+r))), j0=Math.max(1,Math.floor(gx(z-r))), j1=Math.min(N-1,Math.ceil(gx(z+r)));
  for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const k=j*W1+i, w=prof(Math.hypot(cx(i)-x,cx(j)-z),r); if(w>0) f(k,w); } return [i0,i1,j0,j1]; }
function relax(x,z,r){ const i0=Math.max(1,Math.floor(gx(x-r))), i1=Math.min(N-1,Math.ceil(gx(x+r))), j0=Math.max(1,Math.floor(gx(z-r))), j1=Math.min(N-1,Math.ceil(gx(z+r))), lim=REPOSE*CELL;
  for(let it=0;it<14;it++){ let moved=0;
    for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const k=j*W1+i; if(packed[k]) continue;
      for(const n of [k+1,k-1,k+W1,k-W1]){ const d=HT[k]-HT[n]; if(d>lim){ const m=(d-lim)*0.3; HT[k]-=m; HT[n]+=m; moved+=m; } } }
    if(moved<0.002) break; }
  markDirty(j0,j1); }
function dig(x,z){ let vol=0; const r=1.15; const b=cellsAround(x,z,r,(k,w)=>{ const take=Math.min(0.72*w,HT[k]-FLOOR); if(take>0){ HT[k]-=take; vol+=take*CELL*CELL; } packed[k]=0; });
  relax(x,z,r+4); markDirty(b[2],b[3]); return vol; }
function drop(x,z,vol){ let sum=0; const r=1.25; cellsAround(x,z,r,(k,w)=>{ sum+=w; }); const a=vol/(sum*CELL*CELL||1); const b=cellsAround(x,z,r,(k,w)=>{ HT[k]+=a*w; packed[k]=0; });
  relax(x,z,r+5); markDirty(b[2],b[3]); }
function pat(x,z){ let avg=0, ws=0; const r=1.35; cellsAround(x,z,r,(k,w)=>{ avg+=HT[k]*w; ws+=w; }); avg/=ws||1;
  const b=cellsAround(x,z,r,(k,w)=>{ HT[k]=lerp(HT[k],Math.min(HT[k],avg+0.12),w*0.75); packed[k]=1; }); markDirty(b[2],b[3]); }

/* things that sit on the sand (pebbles, leaves, acorns, buried treasure) settle again wherever it changes */
const conform=[];
function conformAll(){ for(const c of conform) c(); }

/* ---------- what stops Lennon (and the bugs) ----------
   Every solid thing is a box turned only about the vertical, in its own frame: hx and hz its half-sizes, its bottom and top heights. A box
   can slope (a ramp): its top runs from t0 at one end to t1 at the other along its own x. Lennon stands on any top he can step up to, and is
   pushed out of any box he walks into below its top. */
const SOLIDS=[]; let curTag='', underfoot='';
function solid(x,z,yaw,hx,hz,y0,t0,t1,thick,list){ const s={x,z,c:Math.cos(yaw),s:Math.sin(yaw),hx,hz,y0,t0,t1:t1===undefined?t0:t1,thick:thick||0,tag:curTag,off:false}; (list||SOLIDS).push(s); return s; }
/* the same box, given from a group's frame: pos [x,z] and yaw are in the group's frame */
function solidIn(g,lx,lz,lyaw,hx,hz,y0,t0,t1,thick,list){ const c=Math.cos(g.rotation.y), s=Math.sin(g.rotation.y);
  return solid(g.position.x+lx*c+lz*s,g.position.z-lx*s+lz*c,g.rotation.y+lyaw,hx,hz,g.position.y+y0,g.position.y+t0,t1===undefined?undefined:g.position.y+t1,thick,list); }
const toLocal=(s,x,z)=>{ const dx=x-s.x, dz=z-s.z; return [dx*s.c-dz*s.s, dx*s.s+dz*s.c]; };
const topOf=(s,lx)=>s.t0+(s.t1-s.t0)*clamp((lx+s.hx)/(2*s.hx),0,1);
const botOf=(s,lx)=>s.thick?topOf(s,lx)-s.thick:s.y0;
/* the highest top under (x,z) that someone with feet at y could stand on */
/* (list and base say which world: the sandbox's solids over its sand by default, or the garden's over its flat lawn) */
function groundAt(x,z,y,step,list,base){ let g=(base||heightAt)(x,z); underfoot=''; for(const s of list||SOLIDS){ if(s.off) continue; const [lx,lz]=toLocal(s,x,z); if(Math.abs(lx)<=s.hx&&Math.abs(lz)<=s.hz){ const t=topOf(s,lx); if(t<=y+step&&t>g){ g=t; underfoot=s.tag; } } } return g; }
/* push a round body of radius r, from feet y to head y+h, out of every box it is inside */
function pushOut(o,r,h,step,list){ let hit=false; for(const s of list||SOLIDS){ if(s.off) continue; const [lx,lz]=toLocal(s,o.x,o.z); if(Math.abs(lx)>s.hx+r||Math.abs(lz)>s.hz+r) continue;
    const t=topOf(s,clamp(lx,-s.hx,s.hx)), b=botOf(s,clamp(lx,-s.hx,s.hx)); if(o.y+h<=b||o.y>=t-step-0.06) continue;   /* (a hair of give, for feet a frame's fall below the ground) */
    const ex=s.hx+r-Math.abs(lx), ez=s.hz+r-Math.abs(lz); let nx=lx, nz=lz; if(ex<ez) nx=Math.sign(lx||1)*(s.hx+r); else nz=Math.sign(lz||1)*(s.hz+r);
    const ddx=nx-lx, ddz=nz-lz; o.x+=ddx*s.c+ddz*s.s; o.z+=-ddx*s.s+ddz*s.c; hit=true; }
  return hit; }
/* does a ray hit a solid before distance d? (for aiming the shovel, so it never digs through a truck) */
function rayHitsSolid(o,dir,d,list){ for(const s of list||SOLIDS){ if(s.off) continue; for(let t=0.2;t<d;t+=0.25){ const x=o.x+dir.x*t, y=o.y+dir.y*t, z=o.z+dir.z*t, [lx,lz]=toLocal(s,x,z);
      if(Math.abs(lx)<=s.hx&&Math.abs(lz)<=s.hz&&y<=topOf(s,lx)&&y>=botOf(s,lx)) return t; } } return Infinity; }

/* ---------- the sandbox: four pine boards, rising out of the lawn ---------- */
{ const wood=toon({map:woodTex,color:'#d9a86c'}), endWood=toon({map:woodTex,color:'#c4925a'}), Hh=WALL_TOP-LAWN;
  curTag='wall'; [[0,-1],[0,1],[-1,0],[1,0]].forEach(([sx,sz],i)=>{ const along=HALF*2+WALL_T*2, w=sx?WALL_T:along, d=sz?WALL_T:along;
    if(sz===1){ const A=HALF+WALL_T, nh=STAIR.half;   /* the north board, with the gap cut in its top */
      for(const [x0,x1,y1] of [[-A,-nh,WALL_TOP],[nh,A,WALL_TOP],[-nh,nh,STAIR.top]]){ const bw=x1-x0, bh=y1-LAWN, g=new THREE.BoxGeometry(bw,bh,WALL_T), uv=g.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)*(bw/40),uv.getY(k)*(bh/40));
        part(g,[endWood,endWood,wood,wood,wood,wood],(x0+x1)/2,LAWN+bh/2,HALF+WALL_T/2,scene); curTag=y1<WALL_TOP?'gap':'wall'; solid((x0+x1)/2,HALF+WALL_T/2,0,bw/2,WALL_T/2,LAWN,y1); curTag='wall'; }
      return; }
    const g=new THREE.BoxGeometry(w,Hh,d);
    const uv=g.attributes.uv; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)*(Math.max(w,d)/40),uv.getY(k)*(Hh/40));
    part(g,sx?[wood,wood,wood,wood,endWood,endWood]:[endWood,endWood,wood,wood,wood,wood],sx*(HALF+WALL_T/2),LAWN+Hh/2,sz*(HALF+WALL_T/2),scene);
    solid(sx*(HALF+WALL_T/2),sz*(HALF+WALL_T/2),0,w/2,d/2,LAWN,WALL_TOP); });
  for(const [sx,sz] of [[-1,-1],[1,1]]){   /* two corner seats: a triangle of board across each of two corners, to sit on */
    const sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(16,0); sh.lineTo(0,16); sh.closePath(); const g=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false}); g.rotateX(Math.PI/2); g.translate(0,WALL_TOP+1.1,0);
    const m=part(g,toon({map:woodTex,color:'#dcae74'}),sx*(HALF+WALL_T),0,sz*(HALF+WALL_T),scene); m.rotation.y=sx>0?Math.PI:0;
    curTag='seat'; solid(sx*(HALF+WALL_T-4),sz*(HALF+WALL_T-4),Math.PI/4,11.3,5.66,WALL_TOP,WALL_TOP+1.1); } curTag=''; }

/* ---------- the lawn, and the giant garden round the sandbox ---------- */
let LAWN_MAT=null;
{ const GS=1024, lawnTex=celTex(GS,GS,x=>{ let sd=41; const R=()=>(sd=(sd*16807)%2147483647)/2147483647; x.fillStyle='#5b8a45'; x.fillRect(0,0,GS,GS);
    for(let i=0;i<600;i++){ x.fillStyle=['#4e7c3c','#679a4f','#57863f'][i%3]; x.beginPath(); x.ellipse(R()*GS,R()*GS,8+R()*30,5+R()*16,R()*3,0,7); x.fill(); }
    x.fillStyle='#6e5638'; for(let i=0;i<220;i++){ x.beginPath(); x.ellipse(R()*GS,R()*GS,2+R()*5,2+R()*4,0,0,7); x.fill(); } });
  lawnTex.wrapS=lawnTex.wrapT=THREE.RepeatWrapping; lawnTex.repeat.set(24,24);
  const g=new THREE.PlaneGeometry(9000,9000); g.rotateX(-Math.PI/2); LAWN_MAT=toon({map:lawnTex}); const lawn=new THREE.Mesh(g,LAWN_MAT); lawn.position.y=LAWN; lawn.receiveShadow=true; scene.add(lawn); }

/* instanced pools, as in Maleficium's forest: one shape drawn many times, each with its own place, size and color */
const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), _p=new THREE.Vector3(), _s=new THREE.Vector3();
const POOLS=[];
function pool(geo,mat,cap,shadow,ink,parent){ const m=new THREE.InstancedMesh(geo,mat,cap); m.frustumCulled=false; m.castShadow=!!shadow; m.receiveShadow=true;
  m.setColorAt(0,new THREE.Color(0xffffff)); m.count=0; const p={m,cap,n:0}; (parent||scene).add(m); POOLS.push(p);
  if(ink){ const o=new THREE.InstancedMesh(inkGeo(geo),INK_MAT,cap); o.instanceMatrix=m.instanceMatrix; o.frustumCulled=false; o.count=0; (parent||scene).add(o); p.ink=o; }
  return p; }
function put(p,x,y,z,sx,sy,sz,ry,col,rx,rz){ if(p.n>=p.cap) return -1; _e.set(rx||0,ry||0,rz||0,'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz));
  p.m.setMatrixAt(p.n,_m); p.m.setColorAt(p.n,col); return p.n++; }
function poolsDone(){ POOLS.forEach(p=>{ p.m.count=p.n; if(p.ink) p.ink.count=p.n; p.m.instanceMatrix.needsUpdate=true; if(p.m.instanceColor) p.m.instanceColor.needsUpdate=true; }); }

/* A blade of grass: a long tapering strap that bows over as it rises, with a fold down its middle. As tall as a tower to Lennon. */
const bladeGeo=(()=>{ const S=10, pos=[], uv=[], idx=[];
  for(let k=0;k<=S;k++){ const t=k/S, w=0.5*(1-t*0.92), bend=t*t*0.35;
    pos.push(-w,t,bend, 0,t,bend-0.12*w, w,t,bend); uv.push(0,1-t, 0.5,1-t, 1,1-t); }
  for(let k=0;k<S;k++) for(let v=0;v<2;v++){ const a=k*3+v, b=a+1, c=a+3, d=c+1; idx.push(a,c,b,b,c,d); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
const GRASS=['#5d9b4f','#6aa857','#4f8a4b','#79b05a','#8fbf5f','#47803f'].map(C);
const P={ blade:pool(bladeGeo,toon({map:bladeTex,side:THREE.DoubleSide}),2600,true),
  rock:pool(new THREE.DodecahedronGeometry(1,1),toon({map:rockTex}),420,true,true),
  stalk:pool((()=>{ const g=new THREE.CylinderGeometry(1,1,1,8,1,true); g.translate(0,0.5,0); return g; })(),toon({color:0xffffff}),260,true,true) };

/* the grass: a forest of blades all round the boards, thick near them and on out over the lawn, leaning every way */
{ for(let i=0;i<2600;i++){ const a=rnd()*Math.PI*2, side=Math.floor(rnd()*4), u=(rnd()*2-1)*(HALF+40), out=HALF+WALL_T+0.5+Math.pow(rnd(),1.5)*150;
    const x=side<2?u:(side===2?-out:out), z=side<2?(side===0?-out:out):u; const near=1-smooth(HALF+WALL_T,HALF+90,Math.max(Math.abs(x),Math.abs(z))), h=(18+rnd()*42)*(0.75+0.4*near), w=(1.4+rnd()*1.6)*h/40;
    if(Math.max(Math.abs(x),Math.abs(z))<HALF+WALL_T+0.6+w*1.1||inWay(x,z,w*1.2)) continue;   /* the blade's foot stays clear of the boards, the stair house and the path */
    put(P.blade,x,LAWN,z,w*2,h,w*2.2,a,GRASS[Math.floor(rnd()*6)],0,(rnd()-0.5)*0.25); } }

/* clover: three heart-shaped leaves on a stalk, each as wide as a room */
const heartGeo=(()=>{ const sh=new THREE.Shape(); sh.moveTo(0,0); sh.bezierCurveTo(-0.15,0.25,-0.62,0.42,-0.5,0.82); sh.bezierCurveTo(-0.4,1.04,-0.08,1.02,0,0.84); sh.bezierCurveTo(0.08,1.02,0.4,1.04,0.5,0.82); sh.bezierCurveTo(0.62,0.42,0.15,0.25,0,0);
  const g=new THREE.ShapeGeometry(sh,10); g.rotateX(-Math.PI/2); return celDeform(g,v=>{ v.y=0.12*Math.abs(v.x)*1.4+0.06*v.z*v.z; }); })();
const cloverTex=celTex(128,128,(x,W,H)=>{ x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.strokeStyle='#e6f0e0'; x.lineWidth=5; x.beginPath(); x.ellipse(W/2,H*0.62,W*0.32,H*0.2,0,Math.PI*1.1,Math.PI*1.9); x.stroke(); });   /* the pale chevron across a clover leaf */
function clover(x,y,z,s,parent,stalks){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=rnd()*6.28; (parent||scene).add(g); const st=s*(0.75+rnd()*0.5);
  const col=pick(['#4f9a48','#5aa652','#468f42']), lm=toon({color:col,side:THREE.DoubleSide,map:cloverTex});
  put(stalks||P.stalk,x,y,z,0.09*s,st*1.0,0.09*s,0,C('#6aa857'),(rnd()-0.5)*0.15,(rnd()-0.5)*0.15);
  for(let k=0;k<3;k++){ const l=new THREE.Mesh(heartGeo,lm); l.castShadow=true; l.position.y=st; l.rotation.set(0,k*2.094,0); l.scale.setScalar(s*0.62); g.add(l); }
  return g; }

/* dandelions: a tall hollow stalk, a head of many ragged yellow petals; and some gone to seed, a white globe of parachutes */
const petalGeo=(()=>{ const g=new THREE.PlaneGeometry(0.16,1,1,4); g.translate(0,0.5,0); g.rotateX(-Math.PI/2); return celDeform(g,v=>{ v.y=0.25*v.z*v.z-0.0; }); })();
const fluffTex=alphaTex(128,(u,v)=>{ const dx=u-0.5, dy=v-0.5, r=Math.hypot(dx,dy)*2, a=Math.atan2(dy,dx); return r<1&&(r>0.15?Math.abs(Math.sin(a*14))>0.82-r*0.12:1)?1:0; });
const fluffMat=new THREE.MeshBasicMaterial({map:fluffTex,alphaTest:0.5,side:THREE.DoubleSide,color:0xfdfcf6});
const DAND=[];
function dandelion(x,y,z,h,seedy,parent,unlisted){ const g=new THREE.Group(); g.position.set(x,y,z); (parent||scene).add(g); const lean=(rnd()-0.5)*0.12, lean2=(rnd()-0.5)*0.12;
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(lean*h*0.3,h*0.35,lean2*h*0.2),new THREE.Vector3(lean*h*0.8,h*0.7,lean2*h*0.6),new THREE.Vector3(lean*h,h,lean2*h)]);
  part(new THREE.TubeGeometry(curve,16,h*0.012,8),toon({color:'#7fae4e'}),0,0,0,g);
  const top=curve.getPoint(1), head=new THREE.Group(); head.position.copy(top); g.add(head); const R=h*0.11;
  if(seedy){ part(new THREE.SphereGeometry(R*0.16,10,8),toon({color:'#8a6a3a'}),0,0,0,head); const fl=[], pg=new THREE.PlaneGeometry(R*0.55,R*0.55);
    for(let k=0;k<70;k++){ const u=rnd()*2-1, a=rnd()*6.283, s=Math.sqrt(1-u*u), d=new THREE.Vector3(s*Math.cos(a),u,s*Math.sin(a));
      fl.push([pg,at(o=>{ o.position.copy(d).multiplyScalar(R*0.9); o.lookAt(d.clone().multiplyScalar(R*2)); })]); }
    head.add(new THREE.Mesh(mergeGeos(fl),fluffMat)); }
  else { const pm=toon({color:'#f6c529',side:THREE.DoubleSide}), pm2=toon({color:'#f2a81e',side:THREE.DoubleSide}), outer=[], inner=[];
    for(let ring=0;ring<4;ring++){ const n=22-ring*3, len=R*(1-ring*0.2); for(let k=0;k<n;k++) (ring>1?inner:outer).push([petalGeo,at(o=>{ o.scale.set(R*0.9,1,len); o.rotation.order='YXZ'; o.rotation.set(-0.25-ring*0.32,k/n*6.283+ring*0.3,0); })]); }
    for(const [list,m] of [[outer,pm],[inner,pm2]]){ const me=new THREE.Mesh(mergeGeos(list),m); me.castShadow=true; head.add(me); }
    part(new THREE.SphereGeometry(R*0.22,10,8),toon({color:'#e89a16'}),0,R*0.05,0,head);
    const cup=lathe([[R*0.05,-R*0.45],[R*0.2,-R*0.35],[R*0.25,-R*0.12],[R*0.18,0]],12); part(cup,toon({color:'#6aa857'}),0,0,0,head); }
  { const lv=[]; for(let k=0;k<5;k++){ const lg=new THREE.PlaneGeometry(h*0.07,h*0.42,1,6); lg.translate(0,h*0.21,0);   /* toothed leaves at the foot */
      celDeform(lg,(v)=>{ const t=v.y/(h*0.42); v.x*=(1-t*0.6)*(1+0.35*Math.sign(Math.sin(t*28))); v.z=-0.3*v.y*t; }); lv.push([lg,at(o=>{ o.rotation.set(-1.0,k*1.26,0,'YXZ'); })]); }
    const lm=new THREE.Mesh(mergeGeos(lv),toon({color:'#5d9b4f',side:THREE.DoubleSide})); lm.castShadow=true; g.add(lm); }
  if(!unlisted) DAND.push({g,head,top:g.position.clone().add(top),R,seedy}); return g; }

/* outside the boards: dandelions and clover standing up out of the grass, close enough to tower over Lennon */
{ const ring=(n,r0,r1,f)=>{ for(let i=0;i<n;i++){ const side=i%4, u=(rnd()*2-1)*(HALF+20), out=r0+rnd()*(r1-r0); f(side<2?u:(side===2?-out:out),side<2?(side===0?-out:out):u); } };
  /* each plant keeps its own patch of lawn (taken), so no two grow through each other */
  const taken=[[0,STAIR.Zd+8,26]], room=(x,z,r)=>taken.every(t=>Math.hypot(t[0]-x,t[1]-z)>t[2]+r);   /* (the first patch is the way in, kept clear) */
  const spot=(r0,r1,r)=>{ for(let k=0;k<60;k++){ const side=Math.floor(rnd()*4), u=(rnd()*2-1)*(HALF+20), out=r0+rnd()*(r1-r0), x=side<2?u:(side===2?-out:out), z=side<2?(side===0?-out:out):u; if(room(x,z,r)){ taken.push([x,z,r]); return [x,z]; } } return null; };
  for(let i=0;i<14;i++){ const h=55+rnd()*35, r=h*0.36, p=spot(HALF+WALL_T+2+r,HALF+WALL_T+32+r,r); if(p) dandelion(p[0],LAWN,p[1],h,rnd()<0.35); }
  for(let i=0;i<16;i++){ const s=9+rnd()*6, p=spot(HALF+WALL_T+s*0.7,HALF+40,s*0.75); if(p) clover(p[0],LAWN,p[1],s); } }

/* The big tree the leaves fell from, far off across the lawn: a trunk as wide as a house is long, flaring into roots, with great limbs that
   fork and fork again, and a canopy of leaf clumps high over everything. Its limbs are tapered pieces of trunk laid end to end along curves;
   its leaves are blobs, painted like Maleficium's forest crowns, each in its own green. */
const leafTex=grey(256,128,(x,W,H,R)=>{ x.fillStyle='#c4c4c4'; x.beginPath(); x.moveTo(0,H); for(let k=0;k<=16;k++) x.lineTo(k/16*W,H*0.6+(k%2?-9:8)); x.lineTo(W,H); x.closePath(); x.fill();
  x.strokeStyle='#acacac'; x.lineWidth=3; for(let i=0;i<46;i++){ const X=R()*W, Y=10+R()*(H-24), r=6+R()*6; x.beginPath(); x.arc(X,Y,r,0.25,Math.PI-0.25); x.stroke(); } });
const TREE={x:420,z:-520};
{ const bark=grey(128,256,(x,W,H,R)=>{ x.strokeStyle='#bdbdbd'; x.lineWidth=6; for(let k=0;k<9;k++){ const x0=(k+0.5)/9*W; x.beginPath(); for(let y=-4;y<=H+4;y+=10){ const xx=x0+7*Math.sin(y*0.05+k*2.1); y<0?x.moveTo(xx,y):x.lineTo(xx,y); } x.stroke(); }
    x.fillStyle='#a8a8a8'; for(let i=0;i<5;i++){ x.beginPath(); x.ellipse(R()*W,R()*H,6,12,0,0,7); x.fill(); } });
  bark.wrapS=bark.wrapT=THREE.RepeatWrapping; bark.repeat.set(3,5);
  const BARK=C('#7a5c44'), barkMat=toon({map:bark,color:0xffffff}), T=new THREE.Group(); T.position.set(TREE.x,LAWN,TREE.z); scene.add(T);
  const TOP=640; part(lathe([[78,0],[52,26],[42,110],[36,360],[30,TOP],[22,TOP+60]],20),toon({map:bark,color:'#7a5c44'}),0,0,0,T);
  for(let k=0;k<7;k++){ const a=k/7*6.283+0.3; const r=part(new THREE.SphereGeometry(1,10,8),toon({color:'#6f5240'}),Math.cos(a)*66,4,Math.sin(a)*66,T); r.scale.set(48,15,22); r.rotation.y=-a; }   /* roots */
  const limbGeo=new THREE.CylinderGeometry(0.72,1,1,10); limbGeo.translate(0,0.5,0);
  const limbs=pool(limbGeo,barkMat,260,false,true), clumps=pool(new THREE.SphereGeometry(1,12,9),toon({map:leafTex,color:0xffffff}),420,false,true);
  const LEAF=['#4f8a4b','#5d9b4f','#46803f','#6aa857','#3f7a4a'].map(C), up=new THREE.Vector3(0,1,0), q=new THREE.Quaternion(), d=new THREE.Vector3(), m=new THREE.Matrix4(), sc=new THREE.Vector3();
  /* one limb: a curve of tapering pieces from a to b, and, at its end, forks or leaves */
  const limb=(a,b,r0,depth)=>{ const mid=a.clone().lerp(b,0.5).add(new THREE.Vector3((rnd()-0.5)*0.2,0.18,(rnd()-0.5)*0.2).multiplyScalar(a.distanceTo(b))), cv=new THREE.QuadraticBezierCurve3(a,mid,b), n=4;
    for(let k=0;k<n;k++){ const p0=cv.getPoint(k/n), p1=cv.getPoint((k+1)/n), r=r0*(1-0.5*k/n); d.subVectors(p1,p0); const L=d.length(); q.setFromUnitVectors(up,d.normalize());
      m.compose(p0.clone().add(T.position),q,sc.set(r,L*1.04,r)); limbs.m.setMatrixAt(limbs.n,m); limbs.m.setColorAt(limbs.n,BARK); limbs.n++; }
    const dir=b.clone().sub(a).normalize();
    if(depth<2){ const forks=depth===0?3:2; for(let f=0;f<forks;f++){ const az=rnd()*6.283, nd=dir.clone().add(new THREE.Vector3(Math.cos(az)*0.8,0.35+rnd()*0.4,Math.sin(az)*0.8)).normalize(), len=a.distanceTo(b)*(0.55+rnd()*0.2); limb(b.clone(),b.clone().addScaledVector(nd,len),r0*0.5,depth+1); } }
    const blobs=depth===2?5:depth===1?3:2;   /* leaves: a heap of clumps round the end of every limb */
    for(let k=0;k<blobs;k++){ const s=(depth===2?70:95)+rnd()*60, p=b.clone().add(new THREE.Vector3((rnd()-0.5)*1.6*s,(rnd()-0.2)*0.9*s,(rnd()-0.5)*1.6*s)).add(T.position);
      put(clumps,p.x,p.y,p.z,s,s*0.68,s,rnd()*6,LEAF[Math.floor(rnd()*5)]); } };
  for(let i=0;i<8;i++){ const az=i/8*6.283+rnd()*0.5, h=TOP*(0.55+rnd()*0.45), out=260+rnd()*160, a=new THREE.Vector3(0,h,0), b=new THREE.Vector3(Math.cos(az)*out,h+140+rnd()*160,Math.sin(az)*out); limb(a,b,24-i*1.2,0); }
  limb(new THREE.Vector3(0,TOP,0),new THREE.Vector3(30,TOP+300,-20),20,0);
  for(let k=0;k<26;k++){ const a=rnd()*6.283, r=rnd()*330, s=120+rnd()*80; put(clumps,TREE.x+Math.cos(a)*r,LAWN+TOP+160+rnd()*260,TREE.z+Math.sin(a)*r,s,s*0.6,s,rnd()*6,LEAF[Math.floor(rnd()*5)]); }   /* the crown fills in */
}
/* ---------- things lying on the sand ---------- */
/* fallen leaves from the tree: flat, veined, a little curled, as big as a rug or a room. They lie on the sand and follow it as it moves. */
function leafShape(kind){ const sh=new THREE.Shape();
  if(kind===0){ const pts=[[0,0],[0.18,0.2],[0.5,0.18],[0.38,0.4],[0.62,0.62],[0.3,0.62],[0.26,0.86],[0,1.12],[-0.26,0.86],[-0.3,0.62],[-0.62,0.62],[-0.38,0.4],[-0.5,0.18],[-0.18,0.2]]; sh.moveTo(0,0); pts.forEach(p=>sh.lineTo(p[0],p[1])); }   /* maple */
  else { sh.moveTo(0,0); for(let k=0;k<=7;k++){ const t=k/7, w=0.32*Math.sin(t*Math.PI)*(1+0.25*(k%2)); sh.lineTo(w,t); } for(let k=7;k>=0;k--){ const t=k/7, w=0.32*Math.sin(t*Math.PI)*(1+0.25*(k%2)); sh.lineTo(-w,t); } }   /* oak-ish */
  return sh; }
const veinTex=celTex(128,128,(x,W,H)=>{ x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.strokeStyle='#d9cfc4'; x.lineWidth=3; x.beginPath(); x.moveTo(W/2,H); x.lineTo(W/2,0); for(let k=1;k<6;k++){ const y=H-k*H/6; x.moveTo(W/2,y+10); x.lineTo(W*0.12,y-12); x.moveTo(W/2,y+10); x.lineTo(W*0.88,y-12); } x.stroke(); });
const LEAVES=[];
function fallenLeaf(x,z,s,ry,col,kind){ LEAVES.push({x,z,r:s*0.6}); const g=new THREE.ShapeGeometry(leafShape(kind),6); g.rotateX(-Math.PI/2);
  const uv=g.attributes.uv, p=g.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)+0.5,-p.getZ(i)/1.12);
  g.scale(s,1,s); const base=Float32Array.from(p.array), c=Math.cos(ry), sn=Math.sin(ry);
  const m=new THREE.Mesh(g,toon({map:veinTex,color:col,side:THREE.DoubleSide})); m.receiveShadow=true; scene.add(m);
  const settle=()=>{ for(let i=0;i<p.count;i++){ const lx=base[i*3], lz=base[i*3+2], wx=x+lx*c+lz*sn, wz=z-lx*sn+lz*c, curl=0.06*s*Math.pow(Math.abs(lx)/s*2,2);
      p.setXYZ(i,wx,heightAt(wx,wz)+0.07+curl,wz); } p.needsUpdate=true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  settle(); conform.push(settle); }
fallenLeaf(22,30,8,0.7,'#d9783c',0); fallenLeaf(-56,-30,6.5,2.2,'#e0a13a',0); fallenLeaf(48,-8,7,4.1,'#c9603c',1); fallenLeaf(-20,58,5.5,1.2,'#b98a4a',1); fallenLeaf(64,40,6,5.4,'#e8c24a',0);
