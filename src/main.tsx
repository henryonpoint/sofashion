import { createRoot } from 'react-dom/client';
import { Closet } from './ui/Closet';
import './ui/styles.css';

try { sessionStorage.removeItem('retry'); } catch { /* fine */ }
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
    <Closet canvas={canvas} lite={lite()} onReady={() => requestAnimationFrame(() => splash.classList.add('gone'))} />,
  );
} else {
  splash.insertAdjacentHTML('beforeend', '<p>This browser has 3D pictures switched off. Try another browser or a newer phone.</p>');
}
// The page works without internet after the first visit.
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => { void navigator.serviceWorker.register('./sw.js').catch(() => {}); });
