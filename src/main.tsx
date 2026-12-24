import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles.css';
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
  createRoot(document.getElementById('ui')!).render(
    <App stage={new Stage(canvas, lite())} onReady={ready} />,
  );
} else {
  splash.insertAdjacentHTML('beforeend', '<p>This browser has 3D pictures switched off. Try another browser or a newer phone.</p>');
}
// The page works without internet after the first visit.
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => { void navigator.serviceWorker.register('./sw.js').catch(() => {}); });
