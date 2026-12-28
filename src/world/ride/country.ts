import * as THREE from 'three';
import type { Season } from '../../game/types';
import { toyHalo } from '../../view/material';
import { dice, Mold } from '../drive/mesh';
import { BRIDGE, chance, FARM, OAK, PEN, POND, RING, STREAM, TOP, WIDE, type Country } from './map';
import type { Land } from './land';
import type { Meadow } from './meadow';
import { arch, bench, bridge, bunting, farm, fence, greatOak, jump, picnic, plants, post, tent, trunk, lantern } from './pieces';
import type { Woods } from './woods';

const D = 180 / Math.PI; const { sin, cos, hypot, PI } = Math;
/** The jumps of the show ring in their order: middle, which way she goes over them, how high. */
const COURSE: readonly (readonly [number, number, number, number, [string, string]])[] = [[7, -7.2, -PI / 2, 0.34, ['#f2a0b2', '#fff8ec']], [-5, -7.6, -PI / 2, 0.42, ['#8fb7d9', '#fff8ec']], [-13.2, 0.4, 0, 0.38, ['#e9bf5e', '#fff8ec']], [-4.5, 7.4, PI / 2, 0.46, ['#a9c6a2', '#fff8ec']], [6.5, 7.2, PI / 2, 0.44, ['#b9a3d9', '#fff8ec']], [1, -0.2, -PI / 2, 0.54, ['#e0405e', '#fff8ec']]];
/** Puts the whole country together: woods, farm, bridge, ring. Returns where lanterns stand. */
export function plant(l: Country, land: Meadow, woods: Woods, season: Season): THREE.Vector3[] {
  for (const [id, q] of Object.entries(plants(season))) woods.kind(id, q); const lights: THREE.Vector3[] = []; const wall = (x: number, z: number, r = 0.2): void => { l.trunks.push({ x, z, r }); }; const B = { x: BRIDGE.x, z: BRIDGE.z };
  const lamp = (x: number, z: number): void => { land.put(lantern(), x, z); wall(x, z, 0.12); woods.claim(x, z, 1); lights.push(new THREE.Vector3(x, l.bed(x, z) + 1.95, z)); };
  // The bridge and its rails.
  land.put(bridge(), B.x, B.z, 0, 1, -l.bed(B.x, B.z)); for (let z = -BRIDGE.l + 0.4; z <= BRIDGE.l - 0.4; z += 0.9) for (const s of [-1, 1]) wall(B.x + s * (BRIDGE.w + 0.1), z, 0.1); lamp(B.x + 2.3, 6.4); lamp(B.x - 2.3, -6.4);
  // The oak with its swing.
  land.put(greatOak(season), ...OAK); wall(...OAK, 0.95); woods.claim(...OAK, 7);
  // The way back to the stable.
  land.put(arch(season), 0, 98); for (const x of [-2, 2]) wall(x, 98, 0.25); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const [x, z] = [s * (6.8 + i * 3), 98 + i * i * 0.10]; land.put(fence(3), x, z, -s * Math.atan(0.2 * i / 3) * D * 0.9); for (let k = -1; k <= 1; k++) wall(x + k * 1.1, z, 0.15); } woods.claim(0, 98, 5); lamp(3.4, 95.6); land.put(post(3), -3.6, 84, 20); wall(-3.6, 84, 0.12); land.put(post(3), -11.6, -25.6, 150); wall(-11.6, -25.6, 0.12); land.put(post(2), 4.6, 45.4, 40); wall(4.6, 45.4, 0.12);
  // The farm.
  const [fx, fz] = FARM; const solid = (x: number, z: number, w: number, d: number, ry: number): void => { const n = Math.max(1, Math.round(w / 2.2)); const m = Math.max(1, Math.round(d / 2.2)); const [s, c] = [sin(ry / D), cos(ry / D)]; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (i && j && i < n - 1 && j < m - 1) continue; const [u, v] = [((i + 0.5) / n - 0.5) * w, ((j + 0.5) / m - 0.5) * d]; wall(x + u * c + v * s, z - u * s + v * c, 1.25); } woods.claim(x, z, hypot(w, d) / 2); };
  land.put(farm.barn(), fx + 7, fz + 6, -62, 0.86); solid(fx + 7, fz + 6, 7.4, 10, -62); land.put(farm.silo(), fx + 14.5, fz - 1, 0, 0.8); wall(fx + 14.5, fz - 1, 1.6); woods.claim(fx + 14.5, fz - 1, 2.5); land.put(farm.house(), fx + 3, fz - 12, -28); solid(fx + 3, fz - 12, 9, 7, -28); for (const [x, z, a, k] of [[-3, 4.5, 20, 1], [-4.6, 5.6, 65, 1], [-3.7, 5, 40, 0.94]] as const) { land.put(farm.hay(), fx + x, fz + z, a, k, k < 1 ? 1.3 : 0); wall(fx + x, fz + z, 0.8); } woods.claim(fx - 4, fz + 5, 2.4); land.put(farm.trough(), fx - 5, fz - 3.4, 70); wall(fx - 5, fz - 3.4, 0.8); lamp(fx - 7.4, fz - 0.6);
  for (let i = 0; i < 9; i++) { const x = PEN.x - PEN.w + 1.5 + i * 3; if (x > PEN.x + PEN.w) break; land.put(fence(3, '#e7cba4', 2), x, PEN.z + PEN.d); for (let k = -1; k <= 1; k++) wall(x + k * 1.1, PEN.z + PEN.d, 0.15); } for (let i = 0; i < 5; i++) { const z = PEN.z + PEN.d - 1.5 - i * 3; land.put(fence(3, '#e7cba4', 2), PEN.x + PEN.w, z, 90); for (let k = -1; k <= 1; k++) wall(PEN.x + PEN.w, z + k * 1.1, 0.15); }
  // The hilltop, with a seat for two.
  land.put(bench(), TOP[0], TOP[1], -38); wall(...TOP, 0.75); woods.claim(...TOP, 5); woods.one('oak', TOP[0] - 5.4, TOP[1] - 3.4, 1.15, 1); woods.claim(TOP[0] - 6, TOP[1] + 8, 6); woods.claim(TOP[0] - 12, TOP[1] + 16, 7); lamp(TOP[0] + 2, TOP[1] + 1.3);
  // Lunch by the pond.
  land.put(picnic(), 37.6, 20.4, -24); woods.claim(37.6, 20.4, 2.6); wall(37.6, 20.4, 1.1); lamp(36.2, 16.9);
  // The show ring.
  for (let i = 0; i < 44; i++) { const a = (i + 0.5) / 44 * 2 * PI; if (Math.abs(a - PI / 2) < 0.24) continue; const f = (q: number): [number, number] => [RING.x + sin(q) * RING.w, RING.z + cos(q) * RING.d]; const [p, q] = [f(a - PI / 44), f(a + PI / 44)]; const len = hypot(q[0] - p[0], q[1] - p[1]); land.put(fence(len, '#fff8ec', 2), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * D, 1, -0.05); for (const u of [0.25, 0.75]) wall(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, 0.15); }
  COURSE.forEach(([x, z, a, h, [c1, c2]], i) => { const [X, Z] = [RING.x + x, RING.z + z]; land.put(jump(c1, c2, h, i + 1), X, Z, a * D); l.logs.push({ x: X, z: Z, a, w: 3.4, h, n: i + 1 }); for (const s of [-1, 1]) wall(X + cos(a) * s * 2.05, Z - sin(a) * s * 2.05, 0.3); });
  land.put(tent(), RING.x + 4, RING.z - 17.6, 0); wall(RING.x + 4, RING.z - 17.6, 1.9); woods.claim(RING.x + 4, RING.z - 17.6, 3); for (const [x, z, a] of [[-6, -16.2, 4], [13, -14.4, -20], [21.6, -6.4, -78], [21.6, 6.4, 78]] as const) { land.put(bunting(7), RING.x + x, RING.z + z, a); woods.claim(RING.x + x, RING.z + z, 3.4); } lamp(RING.x + 20.4, RING.z - 3.6); lamp(RING.x + 20.4, RING.z + 3.6);
  // Fallen trees to hop over, across the wood path and out in the open.
  for (const [x, z, on, w, r] of [[-46, -47, 1, 3.6, 0.2], [-71, -72, 1, 3.4, 0.19], [-30, -97, 1, 3.8, 0.22], [13, -66, 1, 3.4, 0.22], [-24, 22, -0.6, 3.6, 0.21], [18, 62, 0.9, 3.4, 0.2], [-22, 62, 2.2, 3.6, 0.22]] as const) { const n = l.roads.near(x, z); const [X, Z, a] = on === 1 ? [n.x, n.z, n.a] : [x, z, on]; land.put(trunk(w, r, on === 1), X, Z, a * D); l.logs.push({ x: X, z: Z, a, w, h: r * 2 }); woods.claim(X, Z, 2.4); }
  // Birches, close together, with a clearing for the deer.
  woods.claim(-60, -61, 5); const disc = (x: number, z: number, r: number) => (q: () => number): [number, number] => { const a = q() * 6.283; const e = r * Math.sqrt(q()); return [x + sin(a) * e, z + cos(a) * e]; }; woods.strew(['birch', 'birch2'], 135, 5, disc(-58, -64, 38), { gap: 1.5, path: 1, size: [0.85, 1.3] }); woods.strew(['bush', 'rock', 'rose'], 26, 6, disc(-58, -64, 40), { gap: 0.8 });
  const band = (r0: number, r1: number) => (q: () => number): [number, number] => { const a = q() * 6.283; const e = r0 + q() * (r1 - r0); return [sin(a) * e, cos(a) * e]; };
  // By the water.
  const bank = (o0: number, o1: number) => (q: () => number): [number, number] => { const i = 1 + Math.floor(q() * (STREAM.length - 2)); const [a, b] = [STREAM[i]!, STREAM[i + 1]!]; const d = hypot(b[0] - a[0], b[1] - a[1]) || 1; const s = (q() > 0.5 ? 1 : -1) * (WIDE + o0 + q() * (o1 - o0)); return [a[0] - (b[1] - a[1]) / d * s, a[1] + (b[0] - a[0]) / d * s]; }; const shore = (q: () => number): [number, number] => { const a = q() * 6.283; const e = POND.r + 0.8 + q() * 3; return [POND.x + sin(a) * e, POND.z + cos(a) * e]; };
  woods.strew(['willow'], 5, 21, (q) => { const [x, z] = shore(q); return [x + (x - POND.x) * 0.2, z + (z - POND.z) * 0.2]; }, { gap: 3.4 }); woods.strew(['willow'], 7, 22, bank(2.5, 6), { gap: 5 }); const wet = dice(23); for (let i = 0; i < 110; i++) { const [x, z] = i % 2 ? shore(wet) : bank(0.2, 1)(wet); const w = l.water(x, z); if (w > -0.6 && w < 1.3 && l.path(x, z) > 0.9 && hypot(x, z) < 130) woods.one('reeds', x, z, 0.8 + wet() * 0.4, wet() * 6); } woods.strew(['rock'], 16, 24, bank(0.4, 2.2), { gap: 0.9, size: [0.5, 1] });
  // Lavender in rows, and roses where people live.
  for (let i = 0; i < 22; i++) for (let j = 0; j < 8; j++) { const [x, z] = [20 + i * 1.05, 68 + j * 2.5]; if (l.path(x, z) < 1.2) continue; woods.one('lav', x + chance(i, j) * 0.2, z + 0.6 * sin(i * 0.3), 1 + chance(j, i) * 0.25, chance(i, j) * 6); } woods.claim(31, 77, 14); for (const [x, z] of [[-5.4, 96.6], [6.2, 96.4], [fx - 2, fz - 9.4], [fx + 8.4, fz - 9], [-40, 74.5], [-36, 88.6], [6.6, 85.8]] as const) woods.one('rose', x, z, 1.05, x);
  // Single trees in the meadow, firs on the hills, and more all round so that the country never ends.
  woods.strew(['oak'], 24, 31, band(26, 112), { gap: 4.5, path: 1.8, size: [0.9, 1.35], if: (x, z) => hypot(x - TOP[0], z - TOP[1]) > 20 && hypot(x + 58, z + 64) > 40 }); woods.strew(['fir'], 40, 32, band(96, 122), { gap: 2.4, path: 1.5, size: [0.9, 1.5], if: (_x, z) => z < 20 }); woods.strew(['bush', 'rose', 'bush'], 46, 33, band(16, 118), { gap: 1, path: 1.2 }); woods.strew(['fir', 'oak', 'fir', 'birch'], 150, 34, band(125, 158), { gap: 2.6, size: [1, 1.7] });
  return lights;
}
/** Warm pools of light under the lanterns and a soft shine round each, seen from dusk on. */
export function glow(l: Land, lights: readonly THREE.Vector3[]): THREE.Mesh {
  const m = new Mold(); m.fade = 0; const N = 12; const [hot, mid] = ['#a8713a', '#45290f']; for (const p of lights) { const v = (i: number, r: number): [number, number, number] => { const a = i / N * 2 * PI; const [x, z] = [p.x + 0.34 + sin(a) * r, p.z + cos(a) * r]; return [x, l.y(x, z) + 0.10, z]; }; const c = v(0, 0); for (let i = 0; i < N; i++) { m.up(c, v(i, 1.5), v(i + 1, 1.5), c, [hot, mid, mid, hot]); m.up(v(i, 1.5), v(i, 3.4), v(i + 1, 3.4), v(i + 1, 1.5), [mid, '#000000', '#000000', mid]); } for (let k = 0; k < 3; k++) { const a = k / 3 * PI; for (let i = 0; i < 10; i++) { const q = (n: number): [number, number, number] => [p.x + 0.34 + cos(a) * cos(n / 5 * PI) * 0.55, p.y - 0.37 + sin(n / 5 * PI) * 0.55, p.z + sin(a) * cos(n / 5 * PI) * 0.55]; const at = m.count; m.tri([p.x + 0.34, p.y - 0.37, p.z], q(i), q(i + 1), '#000000').tri([p.x + 0.34, p.y - 0.37, p.z], q(i + 1), q(i), '#000000'); for (const e of [0, 3]) { m.c[(at + e) * 4] = 120; m.c[(at + e) * 4 + 1] = 84; m.c[(at + e) * 4 + 2] = 40; } } } }
  const o = new THREE.Mesh(m.geometry(), toyHalo); o.renderOrder = 4; return o;
}
