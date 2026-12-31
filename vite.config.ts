import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { GAME_NAME } from './src/config.ts';

/** Sheets of small pictures belong to a list of places in the scripts. With their content in their name, an old sheet kept by the offline worker is never shown with a new list. */
const PICS: Record<string, string> = Object.fromEntries([...readdirSync('public').filter((f) => f.endsWith('.webp')), 'doll/clothes.webp', 'girl/thumbs.webp', 'girl/her.webp'].map((f) => [f, f.replace(/\.webp$/, `-${createHash('sha1').update(readFileSync(`public/${f}`)).digest('hex').slice(0, 8)}.webp`)]));

/** Puts the game's name in the page, and writes the app manifest and the offline worker. */
function app(): Plugin {
  return {
    name: 'app-files',
    transformIndexHtml: (html) => html.replace(/<!--raw-->[^]*?<!--\/raw-->\n?/, '').replaceAll('%GAME%', GAME_NAME).replace('%LOGO%', readFileSync('public/logo.svg', 'utf8').replace('<svg ', `<svg aria-label="${GAME_NAME}" `)),
    generateBundle() {
      this.emitFile({
        type: 'asset', fileName: 'manifest.webmanifest', source: JSON.stringify({
          name: GAME_NAME, short_name: GAME_NAME, start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'],
          background_color: '#ffd3e4', theme_color: '#ffd3e4',
          icons: [192, 512].flatMap((s) => ['any', 'maskable'].map((purpose) => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose }))),
        }),
      });
    },
    // Written last, from what is really on disk: file names can still change after the bundle is made, and one wrong name stops offline play.
    writeBundle(o, bundle) {
      const dir = o.dir!; for (const [f, to] of Object.entries(PICS)) { copyFileSync(`public/${f}`, `${dir}/${to}`); rmSync(`${dir}/${f}`, { force: true }); } const named = (l: string[]): string[] => l.map((f) => PICS[f] ?? f);
      // The newer clothes are fetched one by one once she is playing (src/main.tsx asks for them), or at once when somebody wears one.
      const later = readdirSync('src/data').filter((f) => /^clothes-(?!thumbs|prints)/.test(f)).flatMap((f) => (JSON.parse(readFileSync(`src/data/${f}`, 'utf8')) as { id: string; cut?: string }[]).filter((g) => !g.cut).map((g) => `doll/${g.id}.bin`));
      // So are the pictures of the posters (src/view/posters.ts), when the first one comes into view.
      later.push('posters.webp');
      // And the small pictures in the decorating panels, all but the first sheet.
      later.push(...readdirSync('public').filter((f) => /^(items-\d+|looks-\w+)\.webp$/.test(f)));
      // And the horses, when she first comes to the stable.
      later.push(...readdirSync('public/horse').map((f) => `horse/${f}`));
      // France is a second download of its own: every script and style made only of its places, rooms and code (`fr-…`, src/world/france, src/ui/france, and the homes there).
      const french = /\/(places|rooms|roads)\/(fr-|france|paris|champs|versailles)|\/france\/|\/sheets\/fr-/; const pack = (test: RegExp): string[] => Object.values(bundle).flatMap((c) => c.type === 'chunk' && c.moduleIds.length > 0 && c.moduleIds.every((m) => test.test(m) || m.startsWith('\0')) && c.moduleIds.some((m) => test.test(m)) ? [c.fileName, ...((c as { viteMetadata?: { importedCss?: Set<string> } }).viteMetadata?.importedCss ?? [])] : []); const France = pack(french);
      // Italy is a third one, fetched only when she flies there (src/world/world.ts asks for it).
      const Italy = pack(/\/(places|rooms|roads)\/(it-|italy)|\/italy\/|\/sheets\/it-/).filter((f) => !France.includes(f));
      // And Lantern Bay a fourth, in the same way.
      const Asia = pack(/\/(places|rooms|roads)\/as-|\/asia\/|\/sheets\/as-/).filter((f) => !France.includes(f) && !Italy.includes(f));
      // And Montana a fifth.
      const Montana = pack(/\/(places|rooms|roads)\/mt-|\/montana\/|\/sheets\/mt-/).filter((f) => !France.includes(f) && !Italy.includes(f) && !Asia.includes(f));
      const files = named(['./', 'manifest.webmanifest', ...readdirSync('public', { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && !/hair$|fine$/.test(f.parentPath) && f.name !== 'body.bin').map((f) => `${f.parentPath}/${f.name}`.replace(/^public\//, '')).filter((f) => !later.includes(f)), 'doll/body.bin', ...['body', 'star-hoodie', 'cuffed-jeans', 'high-tops'].map((f) => `doll/fine/${f}.bin`), ...readdirSync(`${dir}/assets`).filter((f) => !f.endsWith('.map')).map((f) => `assets/${f}`).filter((f) => !France.includes(f) && !Italy.includes(f) && !Asia.includes(f) && !Montana.includes(f))]);
      // Everything in the list is fetched on the first visit, so it has to stay small.
      // Scripts, styles and pages count as they travel, packed; everything else as it is.
      const first = files.reduce((n, f) => { const p = `${dir}/${f === './' ? 'index.html' : f}`; return n + (/\.(js|css|html|svg|webmanifest)$/.test(p) ? gzipSync(readFileSync(p)).length : statSync(p).size); }, 0);
      if (first > 10_000_000) this.error(`The first download is ${(first / 1e6).toFixed(1)} MB. Keep it under 10: load big files when they are first needed, as hair is.`);
      // Hair and the detailed clothes are big and rarely change, so they are kept in their own store as each is first used. girl/body.bin is only for the sculpting tools.
      const hh = createHash('sha1'); for (const d of ['public/girl/hair', 'public/doll/fine']) for (const f of readdirSync(d).sort()) hh.update(f).update(readFileSync(`${d}/${f}`));
      const hair = hh.digest('hex').slice(0, 10);
      const lh = createHash('sha1'); for (const f of later) lh.update(f).update(readFileSync(`public/${f}`)); const wear = lh.digest('hex').slice(0, 10);
      const id = createHash('sha1').update(files.join() + Date.now()).digest('hex').slice(0, 10);
      writeFileSync(`${dir}/sw.js`, `const P='shoebox-city-',C=P+'${id}',H=P+'hair-${hair}',W=P+'wear-${wear}',M=P+'more-${id}',F=${JSON.stringify(files)};
const L=${JSON.stringify(named(later))};
const N=${JSON.stringify(France)};
const I=${JSON.stringify(Italy)};
const A4=${JSON.stringify(Asia)};
const M5=${JSON.stringify(Montana)};
addEventListener('message',e=>{const A=e.data==='wear'?[[W,L],[M,N]]:e.data==='italy'?[[M,I]]:e.data==='asia'?[[M,A4]]:e.data==='montana'?[[M,M5]]:null;if(A)e.waitUntil((async()=>{for(const [k,l] of A){const c=await caches.open(k);for(const f of l)if(!await c.match(f)){const q=await fetch(f,{cache:'no-cache'});if(q.ok)await c.put(f,q)}}})().catch(()=>{}))});
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>{const o=k.filter(x=>x.startsWith(P)&&x!==C&&x!==H&&x!==W&&x!==M);const l=o.filter(x=>!/-(hair|wear|more)-/.test(x)).pop();const m=o.filter(x=>/-more-/.test(x)).pop();const w=o.filter(x=>/-wear-/.test(x)).pop();return Promise.all(o.filter(x=>x!==l&&x!==m&&x!==w).map(x=>caches.delete(x)))}).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(Promise.race([fetch(r),new Promise((_,n)=>setTimeout(n,3000))]).then(q=>q.ok?q:Promise.reject()).catch(()=>caches.open(C).then(c=>c.match('./',{ignoreVary:true})).then(m=>m||fetch(r))));return}
if(/\\/girl\\/hair\\/|\\/doll\\/fine\\//.test(r.url)){e.respondWith(caches.open(H).then(c=>caches.match(r,{ignoreVary:true}).then(m=>m||fetch(r).then(q=>{if(q.ok)c.put(r,q.clone());return q}))));return}
if(N.concat(I,A4,M5).some(f=>r.url.endsWith('/'+f))){e.respondWith(caches.open(M).then(c=>c.match(r,{ignoreVary:true}).then(m=>m||fetch(r).then(q=>{if(q.ok)c.put(r,q.clone());return q}))));return}
if(L.some(f=>r.url.endsWith('/'+f))){e.respondWith(caches.open(W).then(c=>c.match(r,{ignoreVary:true}).then(m=>m||fetch(r).then(q=>{if(q.ok)c.put(r,q.clone());return q}))));return}
e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true,ignoreVary:true})).then(m=>m||caches.match(r,{ignoreSearch:true,ignoreVary:true})).then(m=>m||fetch(r)))});`);
    },
  };
}
export default defineConfig(({ command }) => ({ base: './', define: { __PICS__: JSON.stringify(command === 'build' ? PICS : {}) }, plugins: [react(), app()], build: { target: 'es2022',
  // LINK=1 makes one script and one style sheet, for the private preview link.
  ...(process.env.LINK ? { cssCodeSplit: false, rolldownOptions: { output: { codeSplitting: false } } } : {}) } }));
