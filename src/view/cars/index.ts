import * as THREE from 'three';
import { carDef, type CarLook } from '../../game/cars';
import type { Part, Vec3 } from '../../game/types';
import type { Seat } from '../../world/rides/kit';
import { buildProp } from '../build';

/** What moves on a car while it drives. `steer` -1 right to 1 left, `v` in m/s. */
export interface CarMove { v: number; steer: number; brake?: boolean; night?: boolean }
/** One car, built from its look. It faces +z and stands on y = 0. Seat 0 is the driver (left side, +x), seat 1 beside her, the rest behind. */
export interface CarView {
  group: THREE.Group; seats: Seat[]; size: [length: number, height: number, width: number];
  step(dt: number, m: CarMove): void;
  /** Folds the roof away, or back. Only on cars with `open`. */
  roof(down: boolean, now?: boolean): void;
  /** Other colors, wheels, stickers … on the same model. */
  restyle(look: CarLook): void;
  dispose(): void;
}
const B = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, r = 0.12): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r });
/** PLACEHOLDER: one plain shape for every model, to be replaced by the real ones. */
function parts(model: string, k: CarLook): Part[] {
  const [l, h, w] = carDef(model).size; const mid = h * 0.52; const top = !k.down;
  return [B(w, mid - 0.18, l, 0, 0.18, 0, k.a, 0.2), ...(top ? [B(w * 0.86, 0.06, l * 0.42, 0, h - 0.06, -l * 0.06, k.b, 0.03), ...[1, -1].map((s): Part => B(0.05, h - mid, 0.05, s * w * 0.4, mid, l * 0.14, k.b, 0)), ...[1, -1].map((s): Part => B(0.05, h - mid, 0.05, s * w * 0.4, mid, -l * 0.26, k.b, 0))] : []), B(w * 0.8, 0.1, 0.06, 0, 0.3, l / 2, k.b, 0.02), ...[1, -1].flatMap((s): Part[] => [{ s: 'ball', d: [0.12, 0.12, 0.05], p: [s * w * 0.32, 0.42, l / 2 - 0.02], c: '#fff6cf', n: 10, g: 'glow' }, { s: 'ball', d: [0.1, 0.07, 0.04], p: [s * w * 0.34, 0.45, -l / 2 + 0.01], c: '#ff6a6a', n: 8, g: 'glow' }])];
}
export function buildCar(model: string, look: CarLook): CarView {
  const [l, h, w] = carDef(model).size; const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); let made: THREE.Group | null = null; let now = look; const R = 0.32;
  const free = (o: THREE.Object3D): void => { o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); o.removeFromParent(); };
  const wheels = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => { const o = new THREE.Group(); const q = buildProp({ parts: [{ s: 'cyl', d: [R, 0.2], p: [0.1, 0, 0], e: [0, 0, 90], c: '#3c3550', n: 18 }, { s: 'cyl', d: [R * 0.55, 0.22], p: [0.11, 0, 0], e: [0, 0, 90], c: look.rim, n: 12 }] }); o.add(q); o.position.set(x! * (w / 2 - 0.08), R, z! * l * 0.31); group.add(o); return { o, q, front: z! > 0 }; });
  const on = new THREE.Object3D(); body.add(on); const at = (x: number, z: number): Seat => ({ on, p: [x, h * 0.36, z] as Vec3, ry: 0, who: null }); const n = carDef(model).seats; const seats = [at(w * 0.22, 0), at(-w * 0.22, 0), at(w * 0.24, -l * 0.2), at(-w * 0.24, -l * 0.2), at(0, -l * 0.2)].slice(0, n);
  const paint = (): void => { if (made) free(made); made = buildProp({ parts: parts(model, now) }); body.add(made); }; paint();
  return { group, seats, size: [l, h, w], step: (dt, m) => { for (const q of wheels) { q.q.rotation.x += m.v * dt / R; if (q.front) q.o.rotation.y = m.steer * 0.5; } body.rotation.z += (m.steer * Math.min(1, Math.abs(m.v) / 12) * 0.05 - body.rotation.z) * Math.min(1, dt * 6); }, roof: (down) => { now = { ...now, down }; paint(); }, restyle: (k) => { now = k; paint(); }, dispose: () => { free(group); } };
}
