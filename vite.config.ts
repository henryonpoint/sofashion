import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { GAME_NAME } from './src/config.ts';

/** Puts the game's name in the page, and writes the app manifest and the offline worker. */
function app(): Plugin {
  return {
    name: 'app-files',
    transformIndexHtml: (html) => html.replaceAll('%GAME%', GAME_NAME),
    generateBundle(_o, bundle) {
      this.emitFile({
        type: 'asset', fileName: 'manifest.webmanifest', source: JSON.stringify({
          name: GAME_NAME, short_name: GAME_NAME, start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'],
          background_color: '#ffd3e4', theme_color: '#ffd3e4',
          icons: [192, 512].flatMap((s) => ['any', 'maskable'].map((purpose) => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose }))),
        }),
      });
      const files = ['./', 'manifest.webmanifest', ...readdirSync('public'), ...Object.keys(bundle).filter((f) => f !== 'index.html' && !f.endsWith('.map'))];
      const id = createHash('sha1').update(files.join() + Date.now()).digest('hex').slice(0, 10);
      this.emitFile({
        type: 'asset', fileName: 'sw.js', source: `const P='shoebox-city-',C=P+'${id}',F=${JSON.stringify(files)};
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(Promise.race([fetch(r),new Promise((_,n)=>setTimeout(n,3000))]).then(q=>q.ok?q:Promise.reject()).catch(()=>caches.open(C).then(c=>c.match('./',{ignoreVary:true})).then(m=>m||fetch(r))));return}
e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true,ignoreVary:true})).then(m=>m||fetch(r)))});`,
      });
    },
  };
}
export default defineConfig({ base: './', plugins: [react(), app()], build: { target: 'es2022' } });
