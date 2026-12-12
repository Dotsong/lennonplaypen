/* ---------- Lennon himself ----------
   The game is seen through his eyes, so this model is never drawn by the main camera. It lives on layer 1, which only reflections (and the
   sun's shadow) can see: he shows up in the puddle, in the shiny things, and as his shadow on the sand. A toddler's build: a big round head,
   strawberry-blond hair cut in a soft bowl, blue-grey eyes, rosy cheeks and a big open grin; a cream short-sleeved shirt in a bright tropical
   print; navy shorts; white socks; red sneakers with white soles and two straps. He carries the red shovel. */
const KID={ skin:'#f6d3bf', cheek:'#f0a196', hair:'#e2b06a', hairD:'#c99450', eye:'#6f8ea8', shorts:'#1f2a4a', sock:'#f7f5f0', shoe:'#cf3a2f', sole:'#f4efe6' };
const LENNON_LAYER=1;
/* the shirt's print: cream, crowded with blue palms, orange flowers, green leaves and yellow and pale-blue petals */
const shirtTex=celTex(512,512,(x,W,H)=>{ let sd=88; const R=()=>(sd=(sd*16807)%2147483647)/2147483647; x.fillStyle='#f4efe2'; x.fillRect(0,0,W,H); x.lineCap='round';
  const leaf=(cx,cy,a,l,w,c)=>{ x.save(); x.translate(cx,cy); x.rotate(a); x.fillStyle=c; x.beginPath(); x.ellipse(0,-l/2,w,l/2,0,0,7); x.fill(); x.restore(); };
  for(let i=0;i<70;i++){ const cx=R()*W, cy=R()*H, k=i%6;
    if(k===0){ x.strokeStyle='#2f5fb3'; x.lineWidth=5; x.beginPath(); x.moveTo(cx,cy+26); x.quadraticCurveTo(cx+4,cy+10,cx,cy); x.stroke(); for(let f=0;f<7;f++) leaf(cx,cy,-1.3+f*0.43,26,5,'#2f5fb3'); }        /* palm */
    else if(k===1){ for(let f=0;f<6;f++) leaf(cx,cy,f*1.047,20,7,'#e8743b'); x.fillStyle='#f0c64a'; x.beginPath(); x.arc(cx,cy,5,0,7); x.fill(); }       /* orange flower */
    else if(k===2){ for(let f=0;f<5;f++) leaf(cx,cy,-0.8+f*0.4,30,6,'#5fa463'); }                                                                     /* green leaves */
    else if(k===3){ x.fillStyle='#f0c64a'; x.beginPath(); x.ellipse(cx,cy,16,10,R()*3,0,7); x.fill(); }                                               /* yellow petal */
    else if(k===4){ for(let f=0;f<8;f++) leaf(cx,cy,f*0.785,14,5,'#8cc2e6'); x.fillStyle='#2f5fb3'; x.beginPath(); x.arc(cx,cy,3,0,7); x.fill(); }   /* pale blue flower */
    else { for(let f=0;f<9;f++) leaf(cx,cy,-1.6+f*0.4,22,4,'#d94f2c'); } } });                                                                          /* red-orange fan */
shirtTex.wrapS=shirtTex.wrapT=THREE.RepeatWrapping;
/* the face, painted on a patch over the front of the head: smiling eyes, a little nose, a wide open grin, rosy cheeks */
const faceTex=celTex(256,256,(x,W,H)=>{ x.clearRect(0,0,W,H); x.lineCap='round'; x.lineJoin='round';
  x.fillStyle='rgba(240,140,130,.42)'; for(const s of [-1,1]){ x.beginPath(); x.ellipse(W/2+s*62,H*0.6,26,18,0,0,7); x.fill(); }   /* cheeks */
  for(const s of [-1,1]){ const ex=W/2+s*42, ey=H*0.46; x.fillStyle='#fff'; x.beginPath(); x.ellipse(ex,ey,15,10,0,0,7); x.fill();
    x.fillStyle=KID.eye; x.beginPath(); x.arc(ex,ey+1,8.5,0,7); x.fill(); x.fillStyle='#23202a'; x.beginPath(); x.arc(ex,ey+1,4.5,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(ex-3,ey-2,2.5,0,7); x.fill();
    x.strokeStyle='#5a3a30'; x.lineWidth=3.5; x.beginPath(); x.ellipse(ex,ey+3,16,12,0,Math.PI*1.08,Math.PI*1.92); x.stroke();                                     /* upper lid, happy and a little squinted */
    x.strokeStyle='rgba(201,148,80,.75)'; x.lineWidth=4; x.beginPath(); x.moveTo(ex-14,ey-24); x.quadraticCurveTo(ex,ey-30,ex+14,ey-24); x.stroke(); }          /* pale brows */
  x.strokeStyle='rgba(190,120,100,.7)'; x.lineWidth=3; x.beginPath(); x.moveTo(W/2-6,H*0.6); x.quadraticCurveTo(W/2,H*0.63,W/2+6,H*0.6); x.stroke();          /* nose */
  x.fillStyle='#7a2a2e'; x.beginPath(); x.moveTo(W/2-34,H*0.68); x.quadraticCurveTo(W/2,H*0.66,W/2+34,H*0.68); x.quadraticCurveTo(W/2+26,H*0.86,W/2,H*0.87); x.quadraticCurveTo(W/2-26,H*0.86,W/2-34,H*0.68); x.fill();   /* the grin */
  x.fillStyle='#fffaf2'; x.beginPath(); x.moveTo(W/2-28,H*0.685); x.quadraticCurveTo(W/2,H*0.67,W/2+28,H*0.685); x.lineTo(W/2+24,H*0.72); x.quadraticCurveTo(W/2,H*0.71,W/2-24,H*0.72); x.fill();   /* top teeth */
  x.fillStyle='#e07a7a'; x.beginPath(); x.ellipse(W/2,H*0.83,16,7,0,0,7); x.fill(); });                                                                       /* tongue */
const hairTex=grey(128,128,(x,W,H)=>{ x.strokeStyle='#d8d8d8'; x.lineWidth=3; for(let k=0;k<26;k++){ const x0=k/26*W; x.beginPath(); x.moveTo(x0,0); x.quadraticCurveTo(x0+6,H/2,x0-2,H); x.stroke(); } });
/* built twice: the one reflections see (layer 1), and an invisible stand-in on layer 0 that only casts his shadow, because the sun's
   shadow is drawn only from what the main camera can see */
const INVIS=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
function buildKid(proxy){ const g=new THREE.Group(), KIDP={g}; const M0={ skin:toon({color:KID.skin}), shirt:toon({map:shirtTex}), shorts:toon({color:KID.shorts}), sock:toon({color:KID.sock}), shoe:toon({color:KID.shoe}), sole:toon({color:KID.sole}),
    hair:toon({map:hairTex,color:KID.hair}), face:new THREE.MeshToonMaterial({map:faceTex,transparent:true,gradientMap:celRamp,depthWrite:false}) };
  const M=proxy?new Proxy({},{get:()=>INVIS}):M0, P=(geo,mat,x,y,z,parent)=>part(geo,proxy?INVIS:mat,x,y,z,parent||g,!proxy);
  /* legs and feet: from the hip, so they can swing */
  KIDP.legs=[-1,1].map(s=>{ const hip=new THREE.Group(); hip.position.set(s*0.085,0.47,0); g.add(hip);
    const thigh=new THREE.CylinderGeometry(0.068,0.062,0.34,12); thigh.translate(0,-0.17,0); P(thigh,M.skin,0,0,0,hip);
    const sock=new THREE.CylinderGeometry(0.064,0.06,0.11,12); sock.translate(0,-0.055,0); P(sock,M.sock,0,-0.32,0,hip);
    P(rbox(0.13,0.07,0.22,0.035),M.shoe,0,-0.415,0.03,hip); P(rbox(0.14,0.03,0.23,0.014),M.sole,0,-0.445,0.03,hip);
    for(const z of [0.06,0.11]) P(rbox(0.135,0.018,0.035,0.008),M.shoe,0,-0.37,z,hip);   /* the two straps */
    return hip; });
  /* shorts */
  P(rbox(0.29,0.15,0.2,0.06),M.shorts,0,0.52,0); for(const s of [-1,1]) P(new THREE.CylinderGeometry(0.085,0.09,0.12,12),M.shorts,s*0.08,0.43,0);
  /* the shirt: a rounded body, a camp collar open at the neck, little buttons, short sleeves */
  const body=new THREE.CylinderGeometry(0.15,0.17,0.34,16); P(body,M.shirt,0,0.74,0);
  P(new THREE.SphereGeometry(0.15,16,10,0,Math.PI*2,0,Math.PI/2),M.shirt,0,0.905,0).scale.set(1,0.45,0.9);
  for(const s of [-1,1]){ const c=P(rbox(0.09,0.012,0.07,0.005),M.shirt,s*0.055,0.93,0.085); c.rotation.set(-0.5,s*-0.5,s*0.3); }
  for(let k=0;k<3;k++) P(new THREE.SphereGeometry(0.009,6,5),proxy?INVIS:toon({color:'#efe6d2'}),0,0.84-k*0.07,0.155,g);
  /* arms: from the shoulder, so they can swing */
  KIDP.arms=[-1,1].map(s=>{ const sh=new THREE.Group(); sh.position.set(s*0.17,0.87,0); g.add(sh);
    const sl=new THREE.CylinderGeometry(0.06,0.07,0.13,12); sl.translate(0,-0.06,0); P(sl,M.shirt,0,0,0,sh);
    const arm=new THREE.CylinderGeometry(0.045,0.04,0.25,10); arm.translate(0,-0.125,0); P(arm,M.skin,0,-0.08,0,sh);
    P(new THREE.SphereGeometry(0.05,10,8),M.skin,0,-0.34,0.01,sh); sh.rotation.z=s*0.12; return sh; });
  /* the red shovel in his right hand */
  { const sv=new THREE.Group(); sv.position.set(0,-0.34,0.02); KIDP.arms[1].add(sv); const red=proxy?INVIS:plastic('#e2412f');
    const sh=new THREE.CylinderGeometry(0.014,0.014,0.46,8); P(sh,red,0,0.06,0.04,sv).rotation.x=0.4; P(rbox(0.2,0.24,0.03,0.012),red,0,-0.12,0.14,sv).rotation.x=0.4; }
  /* the head: big and round, ears, the face, and the hair over it */
  const head=new THREE.Group(); head.position.set(0,1.06,0); g.add(head); KIDP.head=head; const R=0.165;
  P(new THREE.SphereGeometry(R,24,18),M.skin,0,0,0,head).scale.set(1,1.02,0.98);
  for(const s of [-1,1]) P(new THREE.SphereGeometry(0.035,10,8),M.skin,s*R*0.98,-0.01,0,head).scale.set(0.6,1,0.8);
  const face=new THREE.Mesh(new THREE.SphereGeometry(R*1.006,24,18,Math.PI/2-0.95,1.9,0.95,1.25),M.face); face.renderOrder=1; head.add(face);
  const cap=new THREE.SphereGeometry(R*1.07,32,18,0,Math.PI*2,0,1.42); celDeform(cap,v=>{ const front=Math.max(0,v.z/R); if(v.y<R*0.3) v.y+=front*0.006*Math.sin(Math.atan2(v.x,v.z)*22); });   /* a soft bowl cut, straight bangs down near the brows */
  P(cap,M.hair,0,0.012,0,head);
  const back=new THREE.SphereGeometry(R*1.075,26,16,Math.PI*1.12,Math.PI*0.76,0.6,1.35); P(back,M.hair,0,0,0,head);   /* down to the nape at the back, and over the ears */
  for(const s of [-1,1]){ const side=new THREE.SphereGeometry(R*1.07,12,10,s>0?-0.35:Math.PI-0.35,0.7,0.9,0.65); P(side,M.hair,0,0,0,head); }
  if(proxy){ face.material=INVIS; face.castShadow=false; }
  g.traverse(o=>{ if(!proxy) o.layers.set(LENNON_LAYER); if(o.isMesh){ o.castShadow=proxy&&o!==face; o.receiveShadow=false; } });
  return KIDP; }
const KIDS=[buildKid(false),buildKid(true)];
/* stand him where the player is, facing where they face, swinging arms and legs as he walks */
function poseLennon(P,time,world){ for(const K of KIDS){ const g=K.g; if(g.parent!==world) world.add(g);
  g.position.set(P.x,P.y,P.z); g.rotation.y=P.yaw+Math.PI;
  const k=P.ground?Math.min(1,P.speed/3):0, s=Math.sin(P.bob);
  K.legs.forEach((l,i)=>l.rotation.x=(i?-1:1)*s*0.55*k+(P.ground?0:-0.35));
  K.arms.forEach((a,i)=>{ a.rotation.x=(i?1:-1)*s*0.5*k-(i===1&&P.act?0.9:0)+(P.ground?0:-0.5); });
  K.head.rotation.x=-P.pitch*0.5; K.head.position.y=1.06+Math.abs(Math.cos(P.bob))*0.015*k; } }

/* ---------- mirrors: water and glass that show the world back, Lennon included ----------
   A flat mirror (planar): the world is drawn again from the camera's reflection in the mirror's plane, into a picture the mirror then shows,
   rippled for water. A round shiny thing (cube): the world is drawn six ways from its middle into a cube of pictures it wraps itself in.
   Both are costly, so only those near and in view are redrawn, a few a frame, at modest size. */
const MIRRORS=[], SHINY=[];
const _rp=new THREE.Vector3(), _cp=new THREE.Vector3(), _rn=new THREE.Vector3(), _rv=new THREE.Vector3(), _rt=new THREE.Vector3(), _rl=new THREE.Vector3(), _rm=new THREE.Matrix4(), _pl=new THREE.Plane(), _cl=new THREE.Vector4(), _q4=new THREE.Vector4();
function planarMirror(geo,opts){ const size=opts.size||512, rt=new THREE.WebGLRenderTarget(size,size), vcam=new THREE.PerspectiveCamera(); vcam.layers.enable(LENNON_LAYER);
  const mat=new THREE.ShaderMaterial({ uniforms:{ tMirror:{value:rt.texture}, textureMatrix:{value:new THREE.Matrix4()}, uTime:{value:0}, uTint:{value:new THREE.Color(opts.tint||0xffffff)}, uMix:{value:opts.mix||0}, uRipple:{value:opts.ripple||0}, uEdge:{value:new THREE.Color(opts.edge||0xffffff)} },
    vertexShader:'uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vP; void main(){ vUv=textureMatrix*vec4(position,1.0); vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:`uniform sampler2D tMirror; uniform float uTime, uMix, uRipple; uniform vec3 uTint, uEdge; varying vec4 vUv; varying vec2 vP;
      void main(){ vec2 w=vec2(sin(vP.x*2.3+uTime*1.7)+sin(vP.y*3.1-uTime*1.3), cos(vP.y*2.7+uTime*1.1)+sin(vP.x*1.9+uTime*2.1))*uRipple;
        vec4 uv=vUv; uv.xy+=w*uv.w; vec3 r=texture2DProj(tMirror,uv).rgb;
        r=floor(r*6.0+0.5)/6.0;                                                     /* the reflection, flattened into a few cel steps */
        vec3 c=mix(r*uTint,uTint,uMix);
        float glint=step(0.985,sin(vP.x*1.3+uTime*0.9+sin(vP.y*2.0))*sin(vP.y*1.1-uTime*0.7));   /* a hard little sparkle on the water now and then */
        gl_FragColor=vec4(mix(c,uEdge,glint*step(0.001,uRipple)),1.0); }`});
  const m=new THREE.Mesh(geo,mat); const mir={mesh:m,rt,vcam,mat,lastDraw:-1}; MIRRORS.push(mir); return mir; }
function drawMirror(mir,cam,world){ const m=mir.mesh, v=mir.vcam; m.updateMatrixWorld();
  _rp.setFromMatrixPosition(m.matrixWorld); _cp.setFromMatrixPosition(cam.matrixWorld); _rm.extractRotation(m.matrixWorld); _rn.set(0,0,1).applyMatrix4(_rm);
  _rv.subVectors(_rp,_cp); if(_rv.dot(_rn)>0) return; _rv.reflect(_rn).negate().add(_rp);
  _rm.extractRotation(cam.matrixWorld); _rl.set(0,0,-1).applyMatrix4(_rm).add(_cp); _rt.subVectors(_rp,_rl).reflect(_rn).negate().add(_rp);
  v.position.copy(_rv); v.up.set(0,1,0).applyMatrix4(_rm).reflect(_rn); v.lookAt(_rt); v.far=cam.far; v.near=cam.near; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix);
  const tm=mir.mat.uniforms.textureMatrix.value; tm.set(0.5,0,0,0.5, 0,0.5,0,0.5, 0,0,0.5,0.5, 0,0,0,1); tm.multiply(v.projectionMatrix).multiply(v.matrixWorldInverse).multiply(m.matrixWorld);
  _pl.setFromNormalAndCoplanarPoint(_rn,_rp).applyMatrix4(v.matrixWorldInverse); _cl.set(_pl.normal.x,_pl.normal.y,_pl.normal.z,_pl.constant);   /* clip away what is behind the mirror */
  const e=v.projectionMatrix.elements; _q4.set((Math.sign(_cl.x)+e[8])/e[0],(Math.sign(_cl.y)+e[9])/e[5],-1,(1+e[10])/e[14]); _cl.multiplyScalar(2/_cl.dot(_q4));
  e[2]=_cl.x; e[6]=_cl.y; e[10]=_cl.z+1; e[14]=_cl.w;
  m.visible=false; const was=renderer.getRenderTarget(); renderer.setRenderTarget(mir.rt); renderer.clear(); renderer.render(world,v); renderer.setRenderTarget(was); m.visible=true; }
function shinyThing(root,r){ const rt=new THREE.WebGLCubeRenderTarget(128,{generateMipmaps:false}), cc=new THREE.CubeCamera(0.3,5000,rt);   /* (far enough to take in the sky) */ cc.children.forEach(c=>c.layers.enable(LENNON_LAYER));
  const s={root,cc,rt,r,last:-1}; SHINY.push(s); return s; }
function drawShiny(s,world){ s.root.updateMatrixWorld(); s.root.getWorldPosition(s.cc.position); s.cc.position.y+=s.r; s.root.visible=false; s.cc.update(renderer,world); s.root.visible=true; }
/* each frame: the nearest mirror in view, and one shiny thing in turn, if near */
const _fr=new THREE.Frustum(), _fm=new THREE.Matrix4(); let shinyTurn=0, mirrorTurn=0;
function stepMirrors(cam,world,time,frame){ _fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_fm);
  for(const m of MIRRORS) m.mat.uniforms.uTime.value=time;
  const live=MIRRORS.filter(m=>worldOf(m.mesh)===world&&m.mesh.getWorldPosition(_cp).distanceTo(cam.position)<70&&_fr.intersectsObject(m.mesh));
  if(live.length){ mirrorTurn=(mirrorTurn+1)%live.length; drawMirror(live[mirrorTurn],cam,world); }
  const near=SHINY.filter(s=>s.root.parent===world&&s.root.position.distanceTo(cam.position)<45);
  if(near.length&&frame%2===0){ shinyTurn=(shinyTurn+1)%near.length; drawShiny(near[shinyTurn],world); } }
const worldOf=o=>{ while(o.parent) o=o.parent; return o; };
function drawAllMirrors(cam,world){ for(const m of MIRRORS) if(worldOf(m.mesh)===world) drawMirror(m,cam,world); for(const s of SHINY) if(s.root.parent===world) drawShiny(s,world); }

/* ---------- a puddle, in a hollow in the sand ----------
   The water is a flat sheet laid at the hollow's brim, wider than the hollow, so the sand round it hides its edge and the shore is
   wherever the sand comes down to the water. Sand round it is wet and dark, and patted firm so it doesn't slide in. */
const PUDDLE={x:-20,z:42,r:5.2};
{ const P=PUDDLE; let rim=0;
  for(let j=0;j<W1;j++) for(let i=0;i<W1;i++){ const d=Math.hypot(cx(i)-P.x,cx(j)-P.z)/P.r; if(d<1.6){ const k=j*W1+i; if(d<1){ const a=0.9*Math.pow(1-d*d,1.4); HT[k]-=a; H0[k]-=a; } packed[k]=1; WET[k]=Math.max(WET[k],1-smooth(1.05,1.6,d)); } }
  for(let a=0;a<6.283;a+=0.3) rim+=heightAt(P.x+Math.cos(a)*P.r*0.82,P.z+Math.sin(a)*P.r*0.82); P.y=rim/21-0.05;
  const sh=new THREE.Shape(); for(let k=0;k<=40;k++){ const a=k/40*6.283, r=P.r*(1.05+0.08*Math.sin(a*3)+0.05*Math.sin(a*7)); k?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r); }
  const mir=planarMirror(new THREE.ShapeGeometry(sh,8),{tint:0xbfd9e8,mix:0.12,ripple:0.004,edge:0xffffff,size:512});
  mir.mesh.rotation.x=-Math.PI/2; mir.mesh.position.set(P.x,P.y,P.z); mir.mesh.renderOrder=2; scene.add(mir.mesh); PUDDLE.mirror=mir; }

/* ---------- shiny things lost in the sand ---------- */
const chromeTint=C('#e8edf2');
function shinyMat(s,tint){ return new THREE.MeshBasicMaterial({color:tint||chromeTint,envMap:s.rt.texture,combine:THREE.MultiplyOperation,reflectivity:1}); }
function shinyAt(x,z,sink){ const g=new THREE.Group(); scene.add(g); const settle=()=>g.position.set(x,heightAt(x,z)-sink,z); settle(); conform.push(settle); return g; }
curTag='shiny';
/* a ball bearing, polished steel */
{ const g=shinyAt(14,40,0.15), s=shinyThing(g,0.9); part(new THREE.SphereGeometry(0.9,32,24),shinyMat(s),0,0.9,0,g); solid(14,40,0,0.7,0.7,-10,heightAt(14,40)+1.6); }
/* a red Christmas bauble, its cap and wire loop */
{ const g=shinyAt(-24,8,0.25), s=shinyThing(g,1.25); part(new THREE.SphereGeometry(1.25,32,24),shinyMat(s,C('#e0403a')),0,1.25,0,g);
  const cap=part(new THREE.CylinderGeometry(0.32,0.36,0.34,16),shinyMat(s,C('#e6c76a')),0,0,0,g); cap.position.set(0.95,2.0,0.2); cap.rotation.z=-0.6;
  const lp=part(new THREE.TorusGeometry(0.16,0.04,6,14),shinyMat(s,C('#d9d9de')),0,0,0,g,false); lp.position.set(1.15,2.25,0.2); lp.rotation.z=-0.6; solid(-24,8,0,0.9,0.9,-10,heightAt(-24,8)+2.4); }
/* a silver teaspoon, lying in the sand with its bowl up */
{ const g=shinyAt(46,-30,0.05), s=shinyThing(g,1.2); g.rotation.y=0.8;
  const bowl=new THREE.SphereGeometry(1,28,16,0,Math.PI*2,Math.PI/2,Math.PI/2); bowl.scale(2.0,0.55,1.45); const bm=shinyMat(s); bm.side=THREE.DoubleSide; part(bowl,bm,0,0.55,0,g,false);   /* (both sides, since its inside faces up) */
  const rimG=new THREE.TorusGeometry(1,0.05,6,36); rimG.rotateX(Math.PI/2); rimG.scale(2.0,1,1.45); part(rimG,shinyMat(s),0,0.55,0,g,false);
  const hd=new THREE.Shape(); hd.moveTo(1.9,-0.18); hd.lineTo(7,-0.34); hd.quadraticCurveTo(11.4,-0.9,11.6,0); hd.quadraticCurveTo(11.4,0.9,7,0.34); hd.lineTo(1.9,0.18); hd.closePath();
  const hg=new THREE.ExtrudeGeometry(hd,{depth:0.14,bevelEnabled:true,bevelSize:0.05,bevelThickness:0.05,bevelSegments:2}); hg.rotateX(-Math.PI/2); part(hg,shinyMat(s),0,0.5,0,g);
  solidIn(g,6.5,0,0,5.2,0.6,-10,0.75); solidIn(g,0,0,0,2.0,1.45,-10,0.65); }
/* a pink pocket mirror, open, face up to the sky */
{ const x=-40, z=-24, g=shinyAt(x,z,0.1); g.rotation.y=2.4; const pink=plastic('#f29ab8');
  part(new THREE.CylinderGeometry(2.3,2.35,0.4,36),pink,0,0.2,0,g); const hinge=new THREE.Group(); hinge.position.set(-2.3,0.4,0); hinge.rotation.z=-1.15; g.add(hinge); part(new THREE.CylinderGeometry(2.3,2.3,0.3,36),pink,-2.3,0.15,0,hinge);   /* the lid, open on its hinge */
  const mir=planarMirror(new THREE.CircleGeometry(2.0,36),{tint:0xf4f7fa,mix:0.04,ripple:0,size:384}); mir.mesh.rotation.x=-Math.PI/2; mir.mesh.position.y=0.42; g.add(mir.mesh);
  solid(x,z,0,2.0,2.0,-10,heightAt(x,z)+0.32); }
curTag='';
shadeRows(0,N); sPos.needsUpdate=sNor.needsUpdate=sCol.needsUpdate=true; conformAll();
