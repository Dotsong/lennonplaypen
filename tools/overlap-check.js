// Lists things placed inside each other: toys overlapping toys, and pebbles, leaves, acorns, clover, lost things and bugs inside toys.
// node tools/overlap-check.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const p = await b.newPage({ viewport: { width: 320, height: 200 } });
  await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'vendor/three.min.js')), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => (window.__frames || 0) > 2, null, { timeout: 120000 });
  const res = await p.evaluate(() => { const g = playpen, S = g.SOLIDS, out = [];
    const inside = (x, z, pad, skip) => S.filter(s => s.tag !== skip && s.tag !== 'wall' && s.tag !== 'seat').filter(s => { const dx = x - s.x, dz = z - s.z, lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c; return Math.abs(lx) < s.hx + pad && Math.abs(lz) < s.hz + pad; }).map(s => s.tag || '(untagged)');
    const corners = s => [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([a, c]) => { const lx = a * s.hx * 0.95, lz = c * s.hz * 0.95; return [s.x + lx * s.c + lz * s.s, s.z - lx * s.s + lz * s.c]; });
    const seen = new Set();
    for (const s of S) { if (!s.tag || s.tag === 'wall' || s.tag === 'seat') continue; for (const [x, z] of corners(s)) for (const t of inside(x, z, 0, s.tag)) { if (s.tag === 'stick' && t === 'truck' || s.tag === 'truck' && t === 'stick') continue; if ([s.tag, t].sort().join() === 'gap,stair') continue;   /* the stairwell meets the gap in the board by design */ const k = [s.tag, t].sort().join(' / '); if (!seen.has(k)) { seen.add(k); out.push('toy overlap: ' + k); } } }
    const m = new THREE.Matrix4(), v = new THREE.Vector3(); let peb = 0;
    for (let i = 0; i < g.P.rock.n; i++) { g.P.rock.m.getMatrixAt(i, m); v.setFromMatrixPosition(m); if (inside(v.x, v.z, 0.3).length) peb++; }
    if (peb) out.push(peb + ' pebbles inside toys');
    g.LEAVES.forEach((l, i) => { const t = inside(l.x, l.z, l.r); if (t.length) out.push('leaf ' + i + ' under ' + t.join(',')); });
    g.TREASURE.forEach(t => { const u = inside(t.x, t.z, 2); if (u.length) out.push(t.name + ' buried under ' + u.join(',')); });
    g.BUGS.forEach((b, i) => { if (b.x === undefined) return; const u = inside(b.x, b.z, 0.3); if (u.length) out.push(b.kind + ' ' + i + ' inside ' + u.join(',')); });
    g.DAND.forEach((d, i) => { if (d.g.position.y > 30 || d.g.position.y < -10) out.push('dandelion ' + i + ' floating at y=' + d.g.position.y.toFixed(1)); });
    /* the drawn shapes too: each toy's box against every other toy and every flower */
    const box=o=>new THREE.Box3().setFromObject(o), others=g.TOYS.map(o=>({n:o.userData.tag,b:box(o)})).concat(g.DAND.map((d,i)=>({n:'dandelion '+i,b:box(d.g)})));
    for(let i=0;i<others.length;i++) for(let j=i+1;j<others.length;j++){ const A=others[i].b, B=others[j].b; if(!A.intersectsBox(B)||(others[i].n.startsWith('dandelion')&&others[j].n.startsWith('dandelion'))) continue;   /* round plants are spaced by their spread when planted; their square boxes can touch at the corners */ const I=A.clone().intersect(B), s=I.getSize(new THREE.Vector3()); if(s.x>0.5&&s.z>0.5) out.push('shapes touch: '+others[i].n+' / '+others[j].n+' ('+s.x.toFixed(1)+' x '+s.z.toFixed(1)+')'); }
    return out; });
  console.log(res.join('\n') || 'nothing overlaps'); await b.close();
})();
