// Opens index.html in headless Chromium (three.js served from tools/vendor), reports errors, and takes screenshots.
// node tools/real-test.js OUTDIR
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const out = process.argv[2] || '.'; const root = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = []; p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'vendor/three.min.js')), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await p.goto('file://' + path.join(root, 'index.html'));
  await p.waitForFunction(() => (window.__frames || 0) > 3, null, { timeout: 120000 });
  await p.screenshot({ path: path.join(out, '01-title.png') });
  await p.evaluate(() => { window.playpen.start(); });
  await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(out, '02-start.png') });
  const shot = async (n, f, wait) => { await p.evaluate(f); await p.waitForTimeout(wait || 700); await p.screenshot({ path: path.join(out, n + '.png') }); };
  await shot('03-look-down', () => { const P = playpen.PL; P.pitch = -0.75; });
  await shot('04-dug', () => { playpen.act('dig'); }, 900);
  await shot('05-tipped', () => { playpen.PL.yaw += 0.6; playpen.act('tip'); }, 1000);
  await shot('06-truck', () => { const P = playpen.PL; P.x = -12; P.z = 2; P.y = 5; P.yaw = 0.35; P.pitch = 0.1; }, 900);
  await shot('07-wall', () => { const P = playpen.PL; P.x = 88; P.z = 8; P.y = 12; P.yaw = 1.6; P.pitch = -0.05; }, 900);
  await shot('08-ants', () => { const P = playpen.PL; P.x = 48; P.z = 40; P.y = 3; P.yaw = 2.6; P.pitch = -0.25; }, 900);
  await shot('09-up', () => { const P = playpen.PL; P.x = -60; P.z = 70; P.y = 3; P.yaw = 0.9; P.pitch = 0.45; }, 900);
  const info = await p.evaluate(() => ({ frames: window.__frames, pl: playpen.PL.y, on: playpen.PL.on, done: playpen.done, stats: playpen.stats }));
  console.log(JSON.stringify(info)); console.log(errs.slice(0, 30).join('\n') || 'no errors');
  await b.close();
})();
