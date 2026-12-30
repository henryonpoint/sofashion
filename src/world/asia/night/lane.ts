import * as THREE from 'three';
import type { Part } from '../../../game/types';
import type { Kit } from '../../campus/kit';
import { B, C, S } from '../../rides/kit';
import { evening } from './kit';

/** Somebody far away: simple shapes, seen small between the lanterns. */
const far = (top: string, low: string, hair: string, skin: string, long: boolean): Part[] => [
  B(0.12, 0.62, 0.14, -0.08, 0, 0, low), B(0.12, 0.62, 0.14, 0.08, 0, 0, low), ...(long ? [{ s: 'cyl', d: [0.2, 0.4, 0.13], p: [0, 0.34, 0], c: low, n: 8 } as Part] : []), { s: 'cyl', d: [0.17, 0.46, 0.13], p: [0, 0.6, 0], c: top, n: 8 },
  B(0.08, 0.42, 0.1, -0.2, 0.62, 0, top, { e: [0, 0, -7] }), B(0.08, 0.42, 0.1, 0.2, 0.62, 0, top, { e: [0, 0, 7] }), C(0.05, 0.08, 0, 1.03, 0, skin, 6), S(0.15, 0.16, 0.15, 0, 1.08, 0, skin, 9), S(0.17, 0.15, 0.165, 0, 1.15, -0.025, hair, 9), ...(long ? [S(0.13, 0.2, 0.07, 0, 0.92, -0.12, hair, 7)] : []),
];
const LOOKS = [far('#e8708a', '#3f3a5c', '#2f2530', '#f0c09a', true), far('#5fa7b8', '#574a6b', '#3a2a2a', '#d9a27a', false), far('#f2c866', '#6a5a80', '#241f2c', '#f3cba8', false), far('#a58be0', '#f0e4dc', '#4a3230', '#c98f68', true)];
/** People go up and down the steps behind the arch all evening. Fewer by day. */
export function laneFolk(k: Kit): void {
  const { g, p, w } = k; const N = 3; const sets = LOOKS.map((l) => { const o = g.make(l); return o.children.map((c) => { const m = c as THREE.Mesh; const q = g.add(new THREE.InstancedMesh(m.geometry, m.material as THREE.Material, N)); q.frustumCulled = false; m.visible = false; return q; }); });
  const all = LOOKS.flatMap((_, i) => Array.from({ length: N }, (_, j) => ({ i, j, x: [-1.0, -0.35, 0.4, 1.05][(i + j) % 4]!, u: ((i * 3 + j * 4) % 12) / 12 * 9, dir: (i + j) % 2 ? 1 : -1, v: 0.42 + ((i * 7 + j * 5) % 6) * 0.05, stop: 0 }))); const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const P = new THREE.Vector3(); const one = new THREE.Vector3(1.12, 1.12, 1.12); const UP = new THREE.Vector3(0, 1, 0);
  p.each((dt, t) => {
    const see = Math.abs((w.focus?.at.x ?? w.me.x)) < 9; for (const s of sets) for (const q of s) q.visible = see; if (!see) return; const n = evening() ? N : 1;
    for (const a of all) { if (a.stop > 0) a.stop -= dt; else { a.u += a.dir * a.v * dt; if (Math.random() < dt * 0.05) a.stop = 1 + Math.random() * 2; } if (a.u > 8.6) a.dir = -1; if (a.u < 0.1) a.dir = 1; const i = Math.floor(a.u); const f = a.u - i; const y = 0.26 * (i + Math.min(1, Math.max(0, (f - 0.72) / 0.28)) + 1); const go = a.stop <= 0; P.set(a.x, y + (go ? Math.abs(Math.sin(t * 6 + a.i)) * 0.025 : 0), -4.95 - (a.u - 0.5) * 1.1); Q.setFromAxisAngle(UP, (a.dir > 0 ? Math.PI : 0) + (go ? Math.sin(t * 6 + a.i) * 0.06 : 0.5)); M.compose(P, Q, a.j < n ? one : ZERO); for (const q of sets[a.i]!) q.setMatrixAt(a.j, M); }
    for (const s of sets) for (const q of s) q.instanceMatrix.needsUpdate = true;
  });
}
const ZERO = new THREE.Vector3(0.0001, 0.0001, 0.0001);
