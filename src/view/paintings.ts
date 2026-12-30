import * as THREE from 'three';
import { ART_H, ART_W, PICTURES, SLOTS, slotOf } from '../game/painting';
import { CLASS_IDS, type Works } from '../game/works';
import { toyMaterial } from './material';

/** All her paintings and what she made at the university are on one canvas with one material, so ten of them on a wall are one draw. It is made when the first one comes into view and given back when she leaves. */
const COLS = 6; const ROWS = PICTURES / COLS; const paper = new THREE.DataTexture(new Uint8Array([252, 247, 236, 255]), 1, 1); paper.needsUpdate = true;
export const toyPainting = toyMaterial({ map: paper }); const map = toyPainting.uniforms.uMap as THREE.IUniform<THREE.Texture>;
/** Where her paintings are kept. Told from outside, so that this file does not need the save. */
let from: () => string[] = () => []; export const paintingsFrom = (f: () => string[]): void => { from = f; };
let works: () => Works = () => ({}); export const worksFrom = (f: () => Works): void => { works = f; };
let seen: string[] | null = null; let seen2: Works | null = null; let shown: string[] = [];
function sync(): void {
  const a = from(); const b = works(); if (a === seen && b === seen2) return; seen = a; seen2 = b; const l = [...Array.from({ length: SLOTS }, (_, i) => a[i] ?? ''), ...CLASS_IDS.map((id) => b[id] ?? '')]; if (map.value === paper && !l.some(Boolean)) return;
  if (map.value === paper) { const c = document.createElement('canvas'); c.width = ART_W * COLS; c.height = ART_H * ROWS; const x = c.getContext('2d')!; x.fillStyle = '#fcf7ec'; x.fillRect(0, 0, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; map.value = t; shown = []; }
  const t = map.value; const x = (t.image as HTMLCanvasElement).getContext('2d')!;
  l.forEach((pic, i) => { if ((shown[i] ?? '') === pic) return; shown[i] = pic; const at = [i % COLS * ART_W, Math.floor(i / COLS) * ART_H] as const; if (!pic) { x.fillStyle = '#fcf7ec'; x.fillRect(...at, ART_W, ART_H); t.needsUpdate = true; return; }
    const im = new Image(); im.onload = () => { if (map.value !== t || shown[i] !== pic) return; x.drawImage(im, ...at, ART_W, ART_H); t.needsUpdate = true; }; im.src = pic; });
}
toyPainting.onBeforeRender = sync;
export function forgetPaintings(): void { seen = seen2 = null; shown = []; const t = map.value; if (t === paper) return; map.value = paper; t.dispose(); const c = t.image as HTMLCanvasElement; c.width = c.height = 1; }
/** Lay her painting on the canvas of a frame. */
export function paintOn(id: string | undefined, geos: Map<string, THREE.BufferGeometry>): Map<string, THREE.BufferGeometry> {
  const g = geos.get('mine'); const n = id ? slotOf(id) : -1; if (!g || n < 0) return geos; const b = g.boundingBox!; const p = g.attributes.position!; const uv = new Float32Array(p.count * 2); const e = 0.004;
  for (let i = 0; i < p.count; i++) { const u = e + (p.getX(i) - b.min.x) / (b.max.x - b.min.x) * (1 - 2 * e); const v = e + (b.max.y - p.getY(i)) / (b.max.y - b.min.y) * (1 - 2 * e); uv[i * 2] = (n % COLS + u) / COLS; uv[i * 2 + 1] = 1 - (Math.floor(n / COLS) + v) / ROWS; }
  const c = g.attributes.color!.array as Uint8Array; for (let i = 0; i < c.length; i++) c[i] = i % 4 === 3 ? 0 : 255; g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geos;
}
