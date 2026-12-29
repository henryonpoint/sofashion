import * as THREE from 'three';
import { FORM, type Creation } from '../../game/menu';
import { studioLight } from '../swatch';
import { snap } from '../wearpic';
import { buildBit, buildCreation, freeCreation, type Dish } from '.';
import { floorOf } from './plates';

/** Pictures of dishes, plates and single things, drawn off screen once and kept in memory only. */
const kept = new Map<string, string>(); const MOST = 160;
function shoot(r: THREE.WebGLRenderer, key: string, make: () => THREE.Group, at: THREE.Vector3, tall: number, px: number, pitch: number): string {
  const old = kept.get(key); if (old) return old; const g = make(); const scene = new THREE.Scene(); scene.add(g); const cam = new THREE.PerspectiveCamera(20, 1, 0.02, 9); const d = tall / 2 / Math.tan(Math.PI / 18); cam.position.set(at.x, at.y + Math.sin(pitch) * d, at.z + Math.cos(pitch) * d); cam.lookAt(at); cam.updateMatrixWorld(true);
  const back = studioLight(); let u = ''; try { u = snap(r, scene, cam, px, px).toDataURL('image/webp', 0.9); } finally { back(); freeCreation(g); } kept.set(key, u); if (kept.size > MOST) kept.delete(kept.keys().next().value!); return u;
}
/** A dish from above at an angle, on nothing, as a data address. About 10 ms the first time. */
export const platePicture = (r: THREE.WebGLRenderer, d: Dish | Creation, px = 256): string => shoot(r, `d${px}${JSON.stringify([d.plate, d.bits, d.lines])}`, () => buildCreation(d), new THREE.Vector3(0, 0.014, 0), 0.262, px, 0.92);
/** One thing by itself. */
export const bitPicture = (r: THREE.WebGLRenderer, k: string, px = 128, s = 0.5): string => { const [R = 12, h = 10] = FORM[k] ?? []; const w = k === 'salmon' ? 34 : k === 'carrot' ? 30 : k === 'mushroom' ? 24 : R; return shoot(r, `b${px}${k}${s}`, () => { const g = buildBit(k, s); if (k === 'carrot') g.rotation.y = 0.9; return g; }, new THREE.Vector3(0, h / 2000, 0), Math.max(w * 2.5, h * 1.5 + w * 0.8) / 1000, px, k === 'lace' || k === 'sprig' || k === 'ribbon' ? 0.35 : 0.72); };
export { floorOf };
