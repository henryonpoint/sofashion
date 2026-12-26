import * as THREE from 'three';
import type { Dye, Part } from '../game/types';
import { buildProp } from './build';
import { world as light } from './material';
import type { Stage } from './stage';

/** Little pictures of real materials, drawn by the same shader as the room. Each piece may show several colors side by side. */
export interface Chip { dyes: Dye[]; soft?: boolean }
const N = 104; const scene = new THREE.Scene(); const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20); const cache = new Map<string, string[]>();
const SLOT = ['a', 'b', 'c', 'd'] as const;
/** Even daylight for a picture, whatever the light in the room. Gives back a way to undo it. */
export function studioLight(): () => void {
  const keep = { amb: light.uAmbient.value.clone(), shade: light.uShade.value.clone(), night: light.uNight.value, haze: light.uHaze.value.clone(), snow: light.uSnow.value, lamps: light.uLampCol.value.map((v) => v.clone()) };
  light.uAmbient.value.set(1.06, 1.06, 1.06); light.uShade.value.set('#fbf6f8'); light.uNight.value = 0; light.uHaze.value.set(0, 1, 0); light.uSnow.value = 0; for (const v of light.uLampCol.value) v.set(0, 0, 0);
  return () => { light.uAmbient.value.copy(keep.amb); light.uShade.value.copy(keep.shade); light.uNight.value = keep.night; light.uHaze.value.copy(keep.haze); light.uSnow.value = keep.snow; light.uLampCol.value.forEach((v, i) => v.copy(keep.lamps[i]!)); };
}
/** One picture for each, all drawn together before the next frame, so nothing shows on screen. Kept for the next time. */
export function swatches(stage: Stage, list: readonly Chip[]): string[] {
  const key = JSON.stringify(list); const old = cache.get(key); if (old) return old; const C = Math.min(8, list.length); const R = Math.ceil(list.length / C); const r = stage.renderer;
  const W = 0.34; list.forEach((s, i) => {
    const n = Math.min(3, s.dyes.length); const own = Object.fromEntries(s.dyes.slice(0, n).map((d, j) => [SLOT[j]!, d])); const w = W / n; const cols = s.dyes.map((d) => d.c ?? '#ffffff');
    const o = buildProp({ parts: s.dyes.slice(0, n).map((y, j): Part => (y.f === 'metal' ? { s: 'cyl', d: [W * 0.56, w * 1.02], e: [0, 0, 90], p: [(j - (n - 1) / 2) * w, -w * 0.51, 0], c: SLOT[j]! } : { s: 'box', d: [w * 1.02, W * 1.1, 0.06], r: 0.004, p: [(j - (n - 1) / 2) * w, -W * 0.55, 0], c: SLOT[j]! })), col: cols, own }); o.position.set(i % C, -Math.floor(i / C), 0); o.scale.setScalar(1 / W); scene.add(o);
  });
  const size = r.getSize(new THREE.Vector2()); const pr = r.getPixelRatio(); const back = studioLight();
  cam.left = -0.5; cam.right = C - 0.5; cam.top = 0.5; cam.bottom = 0.5 - R; cam.position.set(0, 0, 6); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
  r.setPixelRatio(1); r.setSize(C * N, R * N, false); r.render(scene, cam); const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!;
  const out = list.map((_, i) => { x.drawImage(r.domElement, i % C * N + 5, Math.floor(i / C) * N + 5, N - 10, N - 10, 0, 0, N, N); return c.toDataURL('image/webp', 0.88); });
  scene.traverse((m) => (m as THREE.Mesh).geometry?.dispose()); scene.clear(); r.setPixelRatio(pr); r.setSize(size.x, size.y, false); back();
  cache.set(key, out); if (cache.size > 24) cache.delete(cache.keys().next().value!); return out;
}
