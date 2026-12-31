import * as THREE from 'three';
import { Mold, mold } from '../../drive/mesh';
import type { Play } from '../../play';
import { aspens, drifts, flowers, grass, mix, peaks, pines, plant, rocks, sage, shades, season, skin, soft, stars, strew, turf, type P3 } from '../nature';
import { rgb } from '../../drive/mesh';

/** The lie of the land at the foot of Lone Peak. She walks from the hut in the east (x 26) to the lookout in the west (x -62), where the path climbs. */
export const EAST = 26; export const WEST = -64; export const UP = 5.4; export const HILL: [number, number] = [-28, -17.4];
/** How high the path lies. */
export const path = (x: number): number => UP * soft(-31, -55, x);
/** The slope behind: gentle first, then up into the woods. The tubing hill is a smooth ramp in it. */
export const hill = (x: number, z: number): number => { const d = -6.4 - z; if (d <= 0) return 0; const roll = 0.5 * Math.sin(x * 0.11 + 1) * soft(0, 14, d) + 0.35 * Math.sin(x * 0.23 + d * 0.12) * soft(3, 18, d); const open = soft(-47, -55, x); const h = (d * 0.05 + d * d * 0.00026 + roll) * (1 - open) + open * (-6.5 * soft(0, 17, d) + Math.max(0, d - 55) * 0.05); const t = soft(HILL[0] - 5, HILL[0], x) * soft(HILL[1] + 5, HILL[1], x); return h * (1 - t) + tube(z) * t; };
export const tube = (z: number): number => { const d = Math.max(0, -7.6 - z); return 0.27 * Math.min(d, 34 + (d - 34) * 0.1) * soft(-2, 9, d); };
export const ground = (x: number, z = 0): number => path(x) + hill(x, z);
/** What she stands on: the ground, or the planks of a deck. */
export const walk = (x: number, z = 0): number => ground(x, z) + (x > 11.1 && x < 18.7 && z < -2.8 || x < -54.8 && z < 0.2 ? 0.072 : x > -13 && x < -7 && z < -4.5 ? 0.1 : 0);

/** The mountains far away stand in a group of their own, so that they can come along on a ride. */
export function base(g: Play): { near: THREE.Group; far: THREE.Group } {
  const front = g.add(new THREE.Group()); const far = g.add(new THREE.Group());
  const s = season(); const cold = s === 'winter'; const [c1, c2] = turf(s); const [t1, t2] = [rgb(c1), rgb(c2)]; const white = [247, 250, 255]; const blue = [222, 232, 250]; const trail = rgb(cold ? '#eaf0fb' : '#dcc39a');
  const paint = (x: number, z: number): number[] => { const n = 0.5 + 0.28 * Math.sin(x * 0.63 + z * 0.4) + 0.22 * Math.sin(x * 0.21 - z * 0.83 + 2); const e = 0.7; const sun = (ground(x + e, z) - ground(x - e, z)) * 1.6 + (ground(x, z - e) - ground(x, z + e) - 0.12) * -0.3; let q: number[] = cold ? mix(white, blue, Math.min(1, Math.max(0, n * 0.55 + 0.1 - sun))) : [...mix(t1, t2, n)]; if (s === 'spring' && Math.sin(x * 0.37 + z * 0.5) + Math.sin(x * 0.9 - z * 0.31) > 0.75) q = mix(q, white, 0.95); const w = soft(2.1, 1.3, Math.abs(z - 0.9 - Math.sin(x * 0.18) * 0.4)); return mix(q, trail, w * (cold ? 0.8 : 0.94)); };
  const zs = [16, 9, 6, 4.4, 3.4, 2.4, 1.2, 0, -1.4, -2.8, -4.2, -5.4, -6.4, -8, -10, -12.5, -15.5, -19, -23, -28, -34, -41, -49, -58, -70, -85, -105, -130, -160, -200, -230].reverse();
  const land = (x0: number, x1: number): Mold => mold((m) => { m.fade = 0; const nx = Math.round((x1 - x0) / 1.25); const at = (i: number, j: number): P3 => { const x = x0 + (x1 - x0) * i / nx; const z = zs[j]!; return [x, ground(x, z) - (z > 5 ? (z - 5) * 0.12 : 0), z]; }; skin(m, nx, zs.length - 1, at, (i, j) => { const [x, , z] = at(i, j); return paint(x, z); }, 6); });
  // The runs: white lanes through the woods, one under the lift, one that bends beside it.
  const lane = (x: number, z: number): boolean => { const e = 2.6 - z * 0.02; return Math.abs(x + 10 - Math.sin(z * 0.02) * 2) < e || z < -24 && Math.abs(x - 6 - Math.sin(z * 0.03) * 12 + z * 0.06) < e * 1.3 || z < -40 && Math.abs(x + 34 - Math.sin(z * 0.025 + 2) * 10) < e * 1.2; };
  for (const [a, b] of [[-110, -40], [-40, -10], [-10, 15], [15, 80]] as const) {
    const m = land(a, b); const no = (x: number, z: number): boolean => x < -52 && x > -67 && z > -34 || x > HILL[0] - 2 && x < HILL[1] + 2.5 && z > -48 || lane(x, z); const n = b - a; const [i, j] = [Math.max(a, -90), Math.min(b, 48)]; const e = j - i; const o = { ground };
    const near = strew(Math.round(e * 0.25), [i, -19, j, -9.5], { seed: a + 200, gap: 2.3, not: no }); const gold = strew(Math.round(e * 0.16), [i, -14, j, -8], { seed: a + 202, gap: 1.8, not: (x, z) => no(x, z) || near.some((q) => Math.hypot(q[0] - x, q[1] - z) < 1.6) }); shades(m, near, { size: 3.4, ground, col: paint }); shades(m, gold, { size: 2.2, ground, col: paint, dark: 0.2 });
    pines(m, near, { size: 5.4, how: 'mid', ground, seed: 1 }); aspens(m, gold.filter((q) => q[1] > -10.6), { size: 4.4, ground }); aspens(m, gold.filter((q) => q[1] <= -10.6), { size: 4.4, ground, how: 'mid' }); pines(m, strew(Math.round(e * 1.1), [i, -60, j, -19], { seed: a + 201, gap: 1.9, not: no }), { size: 5.6, how: 'far', ground }); const wood = strew(Math.round(n * 1.2), [a, -228, b, -60], { seed: a + 211, gap: 2, not: no, big: [0.8, 1.65] }); const leafy = (q: readonly number[]): boolean => !cold && Math.sin(q[0]! * 0.09 + 1) + Math.sin(q[1]! * 0.11 + q[0]! * 0.05) > 0.75; pines(m, wood.filter((q) => !leafy(q)), { size: 6.4, how: 'far', ground }); aspens(m, wood.filter(leafy), { size: 5, how: 'far', ground });
    rocks(m, strew(Math.round(e * 0.2), [i, -9, j, -5.8], { seed: a + 203, gap: 1.6, not: no }), o); sage(m, strew(Math.round(e * 0.24), [i, -9, j, -5.4], { seed: a + 204, gap: 1.2, not: no }), o); grass(m, strew(Math.round(e * 1.6), [i, -8, j, -4.6], { seed: a + 205, not: no }), o); grass(m, strew(Math.round(e * 0.8), [i, 3.2, j, 5.6], { seed: a + 206 }), o); flowers(m, strew(Math.round(e * 3), [i, -9, j, -4.4], { seed: a + 207, not: no }), o); flowers(m, strew(Math.round(e * 1.2), [i, 3.4, j, 5.4], { seed: a + 208 }), o);
    if (cold || s === 'spring') drifts(m, strew(Math.round(e * 0.22), [i, -7.4, j, -5], { seed: a + 209, gap: 2 }), { ground, high: 0.3 }); plant(g, m, front);
  }
  peaks(g, { list: [[0, 0, 100, 130], [-150, 40, 56, 100], [150, 30, 60, 105], [84, 70, 40, 70], [-84, 76, 34, 66]], x: 6, y: -4, z: -640, nx: 160, nz: 40, air: 0.14, seed: 3 }, far);
  peaks(g, { list: [[-420, 0, 96, 180], [-280, 0, 84, 130], [-90, 0, 78, 130], [220, 0, 92, 140], [380, 0, 104, 180]], x: -20, y: -8, z: -900, nx: 120, nz: 14, air: 0.5, seed: 8 }, far); stars(g); return { near: front, far };
}
