import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bridgeAt, outlineOf, POOLS, river, RIVER, type PoolId } from '../../game/slides';
import { paint } from '../../view/material';

/** A low stone edge along a line: rounded top, a thin colored line of tile on the water side. */
function edge(l: readonly (readonly [number, number])[], wide: number, high: number, out: 1 | -1, flat?: (x: number, z: number) => boolean): THREE.BufferGeometry[] {
  const n = l.length; const side = l.map((_, i) => { const a = l[(i + n - 1) % n]!; const b = l[(i + 1) % n]!; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d * out, -(b[0] - a[0]) / d * out] as const; });
  const strip = (a: number, ya: number, b: number, yb: number, nx: number, ny: number, c: string): THREE.BufferGeometry => { const pos: number[] = []; const nor: number[] = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; const at = (q: number, o: number, y: number): number[] => { const f = flat?.(...l[q]!) ? 0.25 : 1; return [l[q]![0] + side[q]![0] * o, y * f, l[q]![1] + side[q]![1] * o]; }; const P = [at(i, a, ya), at(j, a, ya), at(i, b, yb), at(j, b, yb)]; const order = out > 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]; for (const q of order) { pos.push(...P[q]!); const s = side[q % 2 ? j : i]!; nor.push(s[0] * nx, ny, s[1] * nx); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return paint(g, c); };
  return [strip(-0.02, 0, 0, high * 0.8, -1, 0, '#25a9ab'), strip(0, high * 0.8, 0.05, high, -0.4, 0.9, '#fffaf0'), strip(0.05, high, wide, high, 0, 1, '#fff3e2'), strip(wide, high, wide + 0.02, -0.03, 1, 0.1, '#eccaa6')];
}
/** The edges of all pools and of both banks of the river. */
export function rims(): THREE.BufferGeometry {
  const all: THREE.BufferGeometry[] = []; for (const [id, q] of Object.entries(POOLS)) if (id !== 'splash') all.push(...edge(outlineOf(q as typeof POOLS.wave, 0, 6), id === 'hot' ? 0.2 : 0.26, 0.09, 1, (id as PoolId) === 'wave' ? (_, z) => z > 0.4 : undefined));
  const R = river(); for (const s of [-1, 1] as const) all.push(...edge(Array.from({ length: 110 }, (_, i) => { const a = i / 110 * R.len; const [x, , z] = R.at(a); const [dx, , dz] = R.dir(a, 0.6); return [x - dz * s * RIVER.half, z + dx * s * RIVER.half] as const; }), 0.22, 0.09, s, (x, z) => bridgeAt(x, z, 0.1) !== null));
  const g = mergeGeometries(all)!; for (const a of all) a.dispose(); return g;
}
