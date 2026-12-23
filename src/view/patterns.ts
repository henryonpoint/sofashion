import * as THREE from 'three';
import { heartPath, starPath } from './face';

const cache = new Map<string, THREE.Texture>();
/** Repeating fabric prints, drawn as a stencil so any colour can be used. */
export function fabric(id: string): THREE.Texture {
  const hit = cache.get(id);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  const two = (f: (x: number, y: number) => void): void => { for (const [x, y] of [[32, 32], [96, 96]] as const) f(x, y); };
  if (id === 'hearts') two((x, y) => { heartPath(c, x, y, 40); c.fill(); });
  if (id === 'dots') two((x, y) => { c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); });
  if (id === 'stars') two((x, y) => { starPath(c, x, y, 22); c.fill(); });
  if (id === 'stripes') { c.fillRect(0, 0, 128, 26); c.fillRect(0, 64, 128, 26); }
  if (id === 'gingham') { c.globalAlpha = 0.5; c.fillRect(0, 0, 64, 128); c.fillRect(0, 0, 128, 64); }
  if (id === 'flowers') two((x, y) => {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; c.beginPath(); c.arc(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 10, 0, 7); c.fill(); }
    c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
  });
  if (id === 'bows') two((x, y) => {
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + s * 12, y - 18, x + s * 28, y - 18, x + s * 24, y); c.bezierCurveTo(x + s * 28, y + 18, x + s * 12, y + 18, x, y); c.fill(); }
    c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
  });
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  t.colorSpace = THREE.NoColorSpace;
  cache.set(id, t);
  return t;
}
