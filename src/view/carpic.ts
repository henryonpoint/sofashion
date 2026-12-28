import * as THREE from 'three';
import { carDef, type CarLook } from '../game/cars';
import { buildCar } from './cars';
import { studioLight } from './swatch';
import { snap } from './wearpic';

/** Pictures of cars as she painted them, drawn off screen one at a time and kept in memory only. */
let renderer: THREE.WebGLRenderer | null = null; const kept = new Map<string, string>(); const waiting = new Map<string, { model: string; look: CarLook; tell: Set<(u: string) => void> }>(); let busy = false;
export const drawCarsWith = (r: THREE.WebGLRenderer): void => { renderer = r; };
export const carKey = (model: string, k: CarLook): string => JSON.stringify([model, k]);
export const keptCar = (key: string): string | undefined => kept.get(key);
export function carPicture(r: THREE.WebGLRenderer, model: string, look: CarLook, W = 220, H = 150): string {
  const v = buildCar(model, look); const scene = new THREE.Scene(); scene.add(v.group); const [l, h] = carDef(model).size; const mid = new THREE.Vector3(0, h * 0.5, 0); const cam = new THREE.PerspectiveCamera(16, W / H, 0.1, 90); const dir = new THREE.Vector3(0.95, 0.34, 0.72).normalize();
  v.group.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(v.group); mid.copy(box.getCenter(mid)); cam.position.copy(mid).addScaledVector(dir, 20); cam.lookAt(mid); cam.updateMatrixWorld(true);
  let far = l; const ty = Math.tan(8 * Math.PI / 180); const q = new THREE.Vector3(); for (let i = 0; i < 8; i++) { q.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse); far = Math.max(far, Math.abs(q.y) / ty + q.z + 20, Math.abs(q.x) / (ty * W / H) + q.z + 20); } cam.position.copy(mid).addScaledVector(dir, far * 0.99); cam.updateMatrixWorld(true);
  const back = studioLight(); let c: HTMLCanvasElement; try { c = snap(r, scene, cam, W, H); } finally { back(); v.dispose(); } return c.toDataURL('image/webp', 0.9);
}
/** Asks for a picture and says when it is ready. Gives back a way to stop waiting. */
export function askCar(model: string, look: CarLook, tell: (u: string) => void): () => void {
  const key = carKey(model, look); let w = waiting.get(key); if (!w) { w = { model, look, tell: new Set() }; waiting.set(key, w); } w.tell.add(tell); if (!busy) void next();
  return () => { const q = waiting.get(key); q?.tell.delete(tell); if (q && !q.tell.size) waiting.delete(key); };
}
async function next(): Promise<void> {
  busy = true; await new Promise((f) => setTimeout(f, 30));
  for (let e = waiting.entries().next().value; e && renderer; e = waiting.entries().next().value) {
    const [key, w] = e; waiting.delete(key); let u = kept.get(key) ?? ''; if (!u) { try { u = carPicture(renderer, w.model, w.look); } catch { /* no picture then */ } } if (u) { kept.set(key, u); if (kept.size > 90) kept.delete(kept.keys().next().value!); for (const f of w.tell) f(u); }
    await new Promise((f) => setTimeout(f, 24));
  }
  busy = false;
}
