// Takes test pictures of the world. Needs a dev server: npx vite --port 5199 --strictPort (or set PORT).
// node tools/shot.cjs out.png place=street view=phone time=night season=winter sheet=map do='w.use("home")' wait=1500
// view: phone (390x844), small (360x640), side (844x390), mid (780x490), desk (1280x720). `do` runs in the page: `w` is the world, `store` the save.
const { chromium } = require('playwright');
const [out, ...rest] = process.argv.slice(2); const o = Object.fromEntries(rest.map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const V = { phone: [390, 844], small: [360, 640], side: [844, 390], mid: [780, 490], desk: [1280, 720] }[o.view ?? 'phone'];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: V[0], height: V[1] }, hasTouch: o.view !== 'desk', deviceScaleFactor: 1 })).newPage();
  p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto(`http://localhost:${process.env.PORT ?? 5199}/?place=${o.place ?? 'home'}${o.sheet ? `&sheet=${o.sheet}` : ''}`);
  await p.waitForFunction(() => window.w && !document.querySelector('.curtain.shut') && document.querySelector('#splash.gone'), null, { timeout: 60000 });
  if (o.time) await p.evaluate((t) => window.w.setTime(t), o.time);
  if (o.season) await p.evaluate((s) => window.w.setSeason(s), o.season);
  if (o.do) await p.evaluate((c) => (0, eval)(c), o.do);
  await p.waitForTimeout(+(o.wait ?? 900)); await p.screenshot({ path: out });
  console.log(out, await p.evaluate(() => { const r = window.w.stage.renderer.info; return `draws ${r.render.calls} triangles ${r.render.triangles} geometries ${r.memory.geometries} textures ${r.memory.textures}`; }));
  await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 400)); process.exit(1); });
