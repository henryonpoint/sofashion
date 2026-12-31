import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles.css';
import { loadPieces } from './load-pieces';
import { store } from './store';
import { online } from './sync';
import { Safe } from './ui/Safe';
import { Stage } from './view/stage';

try { sessionStorage.removeItem('retry'); } catch { /* fine */ }
// The logo stays up for a moment even when everything loads at once.
const ready = (): void => { setTimeout(() => requestAnimationFrame(() => splash.classList.add('gone')), Math.max(0, 1100 - performance.now())); };
const splash = document.getElementById('splash')!;
function lite(): boolean { try { return sessionStorage.getItem('lite') === '1'; } catch { return false; } }
function canDraw(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
}
if (canDraw()) {
  const canvas = document.getElementById('view') as HTMLCanvasElement;
  void online.start().then(loadPieces).then(() => createRoot(document.getElementById('ui')!).render(
    <Safe whole><App stage={new Stage(canvas, lite())} onReady={ready} /></Safe>,
  ), () => {
    // Never go on without her furniture: her rooms would forget it.
    const b = document.createElement('button'); b.className = 'done'; b.textContent = 'Try again'; b.onclick = () => location.reload(); splash.insertAdjacentHTML('beforeend', '<p>Your furniture did not load. Check the connection.</p>'); splash.append(b);
  });
} else {
  splash.insertAdjacentHTML('beforeend', '<p>This browser has 3D pictures switched off. Try another browser or a newer phone.</p>');
}
// The page works without internet after the first visit.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Hair loaded before the offline worker took over is asked for once more, so it is kept too and the very next visit works offline.
  const asked = new Set<string>();
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    try { new PerformanceObserver((l) => { for (const { name } of l.getEntries()) if (name.includes('/girl/hair/') && !asked.has(name)) { asked.add(name); void fetch(name).catch(() => {}); } }).observe({ type: 'resource', buffered: true }); } catch { /* an older browser keeps it on the second visit */ }
  }, { once: true });
  addEventListener('load', () => { void navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  // The rest of the clothes come quietly while she plays, so that all of them are there without a connection too.
  setTimeout(() => { void navigator.serviceWorker.ready.then((r) => { r.active?.postMessage('wear'); /* and Italy, once she has been there */ for (const f of ['italy', 'asia', 'montana']) if (store.get().done.includes(`flown:${f}`)) r.active?.postMessage(f); }); }, 12000);
}
