import * as THREE from 'three';
import type { Log, Trunk } from '../../game/riding';
import { Roads } from '../../game/roads';
import type { Season, Spot2 } from '../../game/types';
import { toyTown } from '../../view/material';
import { blend, dice, Mold, mold } from '../drive/mesh';
import type { Play } from '../play';
import { Ground } from '../ride/ground';
import type { Land, Spot } from '../ride/land';
import { chance, noise, ss } from '../ride/map';
import { bench, limb, picnic, plants, post, puff, trunk } from '../ride/pieces';
import type { Eye, Woods } from '../ride/woods';
import { bale, chapel, cottage, hives, mill, wall, well } from './drive-pieces';

/** The valley behind the French farm: lavender on one side, sunflowers on the other, a mill on the hill. North is -z. */
type P3 = [number, number, number]; const { sin, cos, min, max, abs, floor, hypot, PI } = Math; const D = 180 / PI;
export const MILL: Spot2 = [52, -92]; export const SEAT: Spot2 = [36, -82]; export const RUG: Spot2 = [-88, -30]; const TREE: Spot2 = [-92.5, -33.5];
/** The two fields: west, north, east, south. A track runs through the middle of each. */
export const FIELD = { lavender: [-80, -20, -9, 43], sun: [9, -20, 80, 43] } as const; const TRACK = 12; export const GAP = 2.7;
const spots: readonly Spot[] = [
  { id: 'home', name: 'Village', icon: 'h-hut', at: [0, 84], r: 8 }, { id: 'lavender', name: 'Lavender', icon: 'f-lavender', at: [-44, TRACK], r: 9 }, { id: 'sun', name: 'Sunflowers', icon: 'sunflower', at: [44, TRACK], r: 9 },
  { id: 'picnic', name: 'Picnic spot', icon: 'h-picnic', at: [-85, -26], r: 7 }, { id: 'mill', name: 'Windmill', icon: 'f-mill', at: [38, -79], r: 9 }
];
const r = (id: string, w: number, ...pts: Spot2[]): { id: string; w: number; pts: Spot2[] } => ({ id, w, pts });
const PATHS = [
  r('main', 1.5, [0, 102], [0, 84], [-2, 66], [0, 48], [1, 28], [0, 12], [-1, -10], [-3, -28], [2, -46], [14, -62], [28, -72], [39, -79]),
  r('west', 1.15, [0, 48], [-20, 52], [-50, 52], [-78, 48], [-88, 30], [-86, 12], [-87, -8], [-80, -26], [-56, -30], [-28, -29], [-3, -28]),
  r('east', 1.15, [0, 48], [20, 52], [50, 53], [78, 48], [88, 30], [86, 12], [87, -8], [80, -26], [56, -29], [28, -30], [-3, -28]),
  r('track1', 0.9, [0, TRACK], [-30, TRACK], [-60, TRACK], [-86, TRACK]), r('track2', 0.9, [0, TRACK], [30, TRACK], [60, TRACK], [86, TRACK])
];
const HILLS = [[MILL[0] - 6, MILL[1] + 4, 56, 13], [-70, -108, 60, 9], [-128, 20, 46, 7], [130, 10, 50, 8], [100, 104, 50, 5], [-92, 112, 54, 6], [0, -136, 60, 11], [128, -92, 50, 7]] as const;
const FLAT = [[0, 90, 9, 0.6], [MILL[0], MILL[1], 4.5, 13], [SEAT[0], SEAT[1], 2.2, 13.4], [RUG[0], RUG[1], 4, 0.9]] as const;
const S = 3; const H = 165; const N = Math.round(H * 2 / S) + 1;
function raw(x: number, z: number): number { let y = 0.5 + 1.2 * noise(x / 26 + 20, z / 26 + 20); for (const [a, b, q, h] of HILLS) { const d = hypot(x - a, z - b) / q; if (d < 1) { const k = 1 - d * d; y += h * k * k * (3 - 2 * k); } } for (const [a, b, q, h] of FLAT) y += (h - y) * (1 - ss(q, q + 11, hypot(x - a, z - b))); return y; }
export const inside = (f: readonly [number, number, number, number], x: number, z: number, m = 0): boolean => x > f[0] - m && x < f[2] + m && z > f[1] - m && z < f[3] + m && abs(z - TRACK) > 1.5 - m;
export class Vale implements Land {
  readonly edge = 118; readonly spots = spots; readonly trunks: Trunk[] = []; readonly logs: Log[] = []; readonly home = { to: 'fr-country.horse', label: 'Village' }; readonly roads = new Roads({ id: 'vale', stops: [], roads: PATHS });
  readonly h = new Float32Array(N * N); private p = new Float32Array(N * N).fill(14); readonly n = N; readonly size = S; readonly half = H;
  constructor() {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) this.h[j * N + i] = raw(i * S - H, j * S - H);
    for (const q of this.roads.nodes) { const [ci, cj] = [Math.round((q.x + H) / S), Math.round((q.z + H) / S)]; for (let j = max(0, cj - 5); j <= min(N - 1, cj + 5); j++) for (let i = max(0, ci - 5); i <= min(N - 1, ci + 5); i++) { const d = hypot(i * S - H - q.x, j * S - H - q.z) - q.w; if (d < this.p[j * N + i]!) this.p[j * N + i] = d; } }
  }
  private mix(f: Float32Array, x: number, z: number): number { const u = min(N - 1.001, max(0, (x + H) / S)); const v = min(N - 1.001, max(0, (z + H) / S)); const [i, j] = [floor(u), floor(v)]; const [a, b] = [u - i, v - j]; const k = j * N + i; const [p0, p1, p2, p3] = [f[k]!, f[k + 1]!, f[k + N]!, f[k + N + 1]!]; return a + b < 1 ? p0 + (p1 - p0) * a + (p2 - p0) * b : p3 + (p2 - p3) * (1 - a) + (p1 - p3) * (1 - b); }
  bed(x: number, z: number): number { return this.mix(this.h, x, z); }
  y(x: number, z: number): number { return this.bed(x, z) + 0.05 * (1 - ss(-0.7, 0.3, this.way(x, z))); }
  private way(x: number, z: number): number { return this.mix(this.p, x, z); }
  water(): number { return 99; } wet(): number { return 0; } onBridge(): boolean { return false; } ring(): number { return 9; } narrow(): boolean { return false; }
  /** The earth between the rows counts as a path: no grass there, and it sounds like one. */
  path(x: number, z: number): number { return inside(FIELD.lavender, x, z, 1.5) || inside(FIELD.sun, x, z, 1.5) ? -1 : this.way(x, z); }
}
/** Lavender: the spikes, a lighter touch on top, the green below. */
const HUE: Record<Season, [string, string, string]> = { spring: ['#a98be6', '#c0a6f2', '#86b872'], summer: ['#8a5bd6', '#a97ce6', '#7fa874'], autumn: ['#a08fb8', '#b9a9c9', '#a9ac74'], winter: ['#dfe4f2', '#f4f7ff', '#b9ccc0'] };
const bush = (s: Season, near: boolean): Mold => mold((m) => { m.fade = 0.35; const [a, b, g] = HUE[s]; const q = dice(3); if (near || s === 'winter') m.ball(0.50, 0.40, 0.48, 0, 0.10, 0, blend(g, a, 0.12), near ? 11 : 5, { kind: 'sway' }); if (s === 'winter') { m.ball(0.42, 0.24, 0.38, 0, 0.36, 0, a, near ? 8 : 5, { kind: 'sway' }); return; } if (!near) { const p = (k: number, r: number, y: number): P3 => [sin(k / 6 * 2 * PI) * r, y, cos(k / 6 * 2 * PI) * r]; const deep = blend(a, g, 0.45); for (let k = 0; k < 6; k++) { m.up(p(k, 0.5, 0.04), p(k + 1, 0.5, 0.04), p(k + 1, 0.4, 0.44), p(k, 0.4, 0.44), [g, g, deep, deep], 'sway'); m.tri(p(k, 0.4, 0.44), p(k + 1, 0.4, 0.44), [0, 0.56, 0], deep, 'sway'); }
    for (let k = 0; k < 17; k++) { const t = k * 2.4; const e = Math.sqrt((k + 0.4) / 17); const [u, w] = [sin(t), cos(t)]; const [x, z] = [u * e * 0.4, w * e * 0.38]; const y = 0.5 - e * e * 0.16; const h = 0.32 + q() * 0.14; const o = 0.075; const tip: P3 = [x + u * e * 0.2, y + h, z + w * e * 0.2]; const n: P3 = [u * 0.6, 0.8, w * 0.6]; const [l, r2]: P3[] = [[x - w * o, y - 0.05, z + u * o], [x + w * o, y - 0.05, z - u * o]] as P3[]; const c = k % 3 ? a : b; m.tri(l!, r2!, tip, c, 'sway', n, n, n).tri(r2!, l!, tip, c, 'sway', n, n, n); } return; }
  for (let i = 0; i < 40; i++) { const t = i * 2.4; const e = Math.sqrt((i + 0.5) / 40); const [x, z] = [sin(t) * e * 0.38, cos(t) * e * 0.36]; const [u, w] = [sin(t) * e, cos(t) * e]; const h = 0.36 + q() * 0.16 - e * 0.05; const y = 0.44 - e * e * 0.20; const o = 0.042; const tip: P3 = [x + u * 0.22, y + h, z + w * 0.22]; const base = (k: number): P3 => [x + u * 0.08 + sin(k * 2.094) * o, y + h * 0.34, z + w * 0.08 + cos(k * 2.094) * o]; const low: P3 = [x, y - 0.06, z]; const c = i % 3 === 0 ? b : i % 3 === 1 ? a : blend(a, '#5a2fae', 0.18); for (let k = 0; k < 3; k++) { m.tri(base(k), base(k + 1), tip, c, 'sway'); m.tri(low, base(k + 1), base(k), g, 'sway'); } } });
/** A sunflower that looks south-east; in spring poppies grow there. */
const flower = (s: Season, near: boolean): Mold => mold((m) => {
  m.fade = 0.6; if (s === 'spring') { const q = dice(5); for (let i = 0; i < (near ? 6 : 3); i++) { const [x, z, h] = [(q() - 0.5) * 0.8, (q() - 0.5) * 0.7, 0.45 + q() * 0.2]; if (near) limb(m, [[x, 0, z], [x + 0.02, h, z]], 0.012, 0.01, '#6aa35a', 3); m.cyl(0.03, 0.13, 0.09, x + 0.02, h - 0.02, z, i % 3 ? '#f0503f' : '#ff7a5a', near ? 7 : 4, { kind: 'sway', capCol: near ? '#d8382c' : '#f0503f' }); if (near) m.ball(0.035, 0.03, 0.035, x + 0.02, h + 0.075, z, '#3b3350', 5); } return; }
  const G = s === 'autumn' ? '#a3a455' : '#6aa35a'; const [y1, y2, mid] = s === 'autumn' ? ['#e89a2e', '#f5b84a', '#6a3f28'] : ['#ffbf26', '#ffd95e', '#74452a']; const top = 1.52; limb(m, [[0, 0, 0], [0.02, 0.9, 0], [0, top, -0.03]], near ? 0.028 : 0.04, near ? 0.022 : 0.03, G, near ? 5 : 3);
  const leaf = (y: number, a: number, k: number): void => { const [u, w] = [sin(a), cos(a)]; const o: P3 = [0, y, 0]; const e: P3 = [u * k, y + 0.02, w * k]; const p = (q: number): P3 => [u * k * 0.45 + w * q, y + 0.09, w * k * 0.45 - u * q]; for (const f of [1, -1]) { if (f > 0) m.tri(o, p(-0.14), e, G, 'sway').tri(o, e, p(0.14), blend(G, '#ffffff', 0.10), 'sway'); else m.tri(o, e, p(-0.14), G, 'sway').tri(o, p(0.14), e, G, 'sway'); } }; const leaves = near ? 6 : 3; for (let i = 0; i < leaves; i++) leaf(0.35 + i * (near ? 0.18 : 0.36), i * 2.3 + 0.6, 0.5 - i * 0.03);
  const tilt = 0.55; const at = (a: number, q: number, o: number): P3 => { const [x, y] = [sin(a) * q, cos(a) * q]; return [x, top + y * cos(tilt) + o * sin(tilt), 0.06 + o * cos(tilt) - y * sin(tilt)]; }; const n = near ? 13 : 7; const F: P3 = [0, 0.52, 0.85]; const B: P3 = [0, -0.52, -0.85];
  for (const [q, o, c, turn] of near ? [[0.38, 0, y1, 0], [0.31, 0.02, y2, 0.24]] as const : [[0.37, 0, y1, 0]] as const) for (let i = 0; i < n; i++) { const a = turn + i / n * 2 * PI; const d = PI / n * (near ? 0.92 : 1.05); const [i0, l, t, e] = [at(a, 0.05, o), at(a - d, q * 0.66, o + 0.01), at(a, q, o - 0.03), at(a + d, q * 0.66, o + 0.01)]; if (near) m.tri(i0, t, l, c, 'sway', F, F, F).tri(i0, e, t, c, 'sway', F, F, F); else m.tri(i0, e, l, c, 'sway', F, F, F).tri(l, e, t, c, 'sway', F, F, F); if (!o) m.tri(i0, l, e, G, 'sway', B, B, B).tri(l, t, e, blend(c, '#a86a1a', 0.3), 'sway', B, B, B); }
  const k = near ? 9 : 5; for (let i = 0; i < k; i++) { const [a, b] = [i / k * 2 * PI, (i + 1) / k * 2 * PI]; m.tri(at(0, 0, 0.055), at(b, 0.165, 0.03), at(a, 0.165, 0.03), i % 2 && near ? blend(mid, '#ffffff', 0.08) : mid, 'sway', F, F, F); if (near) m.tri(at(0, 0, -0.05), at(a, 0.2, -0.02), at(b, 0.2, -0.02), G, 'sway', B, B, B); }
});
/** From a distance: a stalk and a gold disc with a dark middle; poppies are a red dot. */
const dot = (s: Season): Mold => mold((m) => { m.fade = 0.6; if (s === 'spring') { for (const [x, z] of [[-0.25, 0.1], [0.2, -0.2], [0.1, 0.3]] as const) m.up([x - 0.12, 0.5, z], [x, 0.5, z - 0.12], [x + 0.12, 0.5, z], [x, 0.5, z + 0.12], '#f0503f', 'sway'); return; }
  const G = s === 'autumn' ? '#a3a455' : '#6aa35a'; const [y, mid] = s === 'autumn' ? ['#eda53a', '#6a3f28'] : ['#ffc832', '#74452a']; const F: P3 = [0, 0.52, 0.85]; m.quad([-0.035, 0, 0], [0.035, 0, 0], [0.035, 1.5, 0], [-0.035, 1.5, 0], G, 'sway').tri([-0.3, 0.95, 0], [0.3, 1.05, 0], [0, 0.75, 0.05], G, 'sway'); const p = (a: number, q: number, o: number): P3 => [sin(a) * q, 1.52 + cos(a) * q * 0.85 + o * 0.5, 0.06 + o * 0.85 - cos(a) * q * 0.52];
  for (let i = 0; i < 6; i++) { const [a, b] = [i / 6 * 2 * PI, (i + 1) / 6 * 2 * PI]; m.tri(p(0, 0, 0), p(b, 0.33, 0), p(a, 0.33, 0), y, 'sway', F, F, F); } for (let i = 0; i < 4; i++) { const [a, b] = [i / 2 * PI, (i + 1) / 2 * PI]; m.tri(p(0, 0, 0.05), p(b, 0.16, 0.03), p(a, 0.16, 0.03), mid, 'sway', F, F, F); } for (let i = 0; i < 3; i++) { const [a, b] = [i / 3 * 2 * PI, (i + 1) / 3 * 2 * PI]; m.tri(p(a, 0.3, -0.03), p(b, 0.3, -0.03), p(0, 0, -0.06), blend(y, '#8a6a1a', 0.4), 'sway'); } });
/** The rows of a field: only the plants that are in the picture, the full ones close by. */
export class Rows {
  private o: THREE.InstancedMesh[]; private l: { x: number; z: number; y: number; k: number; a: number; p: number }[] = []; private was = [1e9, 0, 0, 0]; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private U = new THREE.Vector3(0, 1, 0); private V = new THREE.Vector3(); private W = new THREE.Vector3();
  constructor(g: Play, land: Vale, f: readonly [number, number, number, number], kinds: readonly Mold[], step: number, /** How far each kind is used. */ private reach: readonly number[], turn: number, size: number) {
    let i = 0; for (let x = f[0] + 0.7; x < f[2]; x += GAP, i++) for (let z = f[1], j = 0; z < f[3]; z += step, j++) { if (!inside(f, x, z, -0.2)) continue; const [a, b] = [chance(i * 3 + 1, j), chance(j, i * 5 + 2)]; const [X, Z] = [x + (a - 0.5) * 0.24, z + (b - 0.5) * 0.3]; this.l.push({ x: X, z: Z, y: land.bed(X, Z) - 0.03, k: size * (0.86 + a * 0.3), a: turn < 0 ? a * 6.28 : turn + (b - 0.5) * 1.3, p: chance(i + 9, j + 4) }); }
    const make = (m: Mold, n: number): THREE.InstancedMesh => { const o = new THREE.InstancedMesh(m.geometry(), toyTown, n); o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return g.add(o); }; this.o = kinds.map((m, i) => make(m, [130, 700, 1500][i]!));
  }
  step(e: Eye): void {
    if (hypot(e.x - this.was[0]!, e.z - this.was[1]!) < 0.8 && abs(sin((e.yaw - this.was[2]!) / 2)) < 0.03 && this.was[3] === e.thrift) return; this.was = [e.x, e.z, e.yaw, e.thrift]; const n = this.o.map(() => 0); const R = this.reach.map((r, i) => r * (1 - e.thrift * (i ? 0.25 : 0.45))); const reach = R[R.length - 1]!; const { M, Q, U, V, W } = this;
    for (const q of this.l) { const d = e.sees(q.x, q.z, 0.7, reach); if (d < 0 || (d > reach * 0.5 && q.p > 1.5 - d / reach)) continue; let i = R.findIndex((r) => d <= r); while (i < R.length && n[i]! >= this.o[i]!.instanceMatrix.count) i++; const o = this.o[i]; if (!o) continue; const k = q.k * (d > reach * 0.5 ? 1.12 : 1); o.setMatrixAt(n[i]!++, M.compose(V.set(q.x, q.y, q.z), Q.setFromAxisAngle(U, q.a), W.setScalar(k))); }
    this.o.forEach((o, i) => { o.count = n[i]!; o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; });
  }
}
const cypress = (k: string, n: number): Mold => mold((m) => { limb(m, [[0, -0.1, 0], [0, 0.8, 0]], 0.13, 0.11, '#8a6a4c', 5); puff(m, 0, 2.6, 0, 0.72, 2.3, k, n, 0.05, 1); puff(m, 0, 4.2, 0, 0.42, 1.7, blend(k, '#ffffff', 0.06), n, 0.04, 3); });
const olive = (a: string, n: number): Mold => mold((m) => { limb(m, [[0, -0.1, 0], [0.1, 0.7, 0], [-0.05, 1.5, 0]], 0.26, 0.15, '#a08a78', n > 9 ? 7 : 4); for (const [x, y, z, q] of n > 9 ? [[0, 2.5, 0, 1.15], [0.85, 2.1, 0.3, 0.8], [-0.8, 2.15, -0.2, 0.85], [0.1, 2.1, -0.8, 0.75]] as const : [[0, 2.35, 0, 1.4]] as const) puff(m, x, y, z, q, q * 0.75, x > 0.5 ? blend(a, '#ffffff', 0.12) : a, n, 0.1, x + 2); });
/** The ground, the paths, the rows and everything that stands in the valley. */
export function build(g: Play, l: Vale, woods: Woods, season: Season): { land: Ground; rows: Rows[] } {
  const land = new Ground(g, l, 165); const { c } = land; const cold = season === 'winter'; const hue = HUE[season]; const earth = cold ? '#e9e6ee' : '#d9b88c'; const tint = (x: number, z: number): string => { const a = blend(blend(c('grass'), c('grass2'), ss(0.3, 0.75, noise(x / 12, z / 12))), '#e6d98c', cold ? 0 : 0.26 * ss(0.4, 0.8, noise(x / 19 + 8, z / 19))); return inside(FIELD.lavender, x, z, 1) ? blend(earth, hue[2], 0.18) : inside(FIELD.sun, x, z, 1) ? blend(earth, '#8fae5a', cold ? 0 : 0.2) : a; };
  land.terrain(l.h, l.n, l.size, l.half, tint); land.trails(cold ? '#dfe3f2' : '#ecd3a4', tint);
  // Far away a row is one soft ridge; the bushes stand on it.
  { const f = FIELD.lavender; const w = 0.72; const h = 0.42; let i = 0; for (let x = f[0] + 0.7; x < f[2]; x += GAP, i++) for (const [z0, z1] of [[f[1], TRACK - 2], [TRACK + 2, f[3]]] as const) for (let z = z0; z < z1 - 0.1; z += 4) { const e = min(z1, z + 4); const m = land.at(x, z); const [a, b] = [l.bed(x, z), l.bed(x, e)]; const [s, t] = [blend(hue[2], hue[0], 0.5), i % 3 ? hue[0] : blend(hue[0], hue[1], 0.5)]; const q = w * 0.3; m.up([x + w / 2, a, z], [x + q, a + h, z], [x + q, b + h, e], [x + w / 2, b, e], [hue[2], s, s, hue[2]], 'sway').up([x - w / 2, a, z], [x - w / 2, b, e], [x - q, b + h, e], [x - q, a + h, z], [hue[2], hue[2], s, s], 'sway').up([x - q, a + h, z], [x + q, a + h, z], [x + q, b + h, e], [x - q, b + h, e], t, 'sway'); } }
  const rows = [new Rows(g, l, FIELD.lavender, [bush(season, true), bush(season, false)], 0.86, [15, 52], -1, 1.05), ...(cold ? [] : [new Rows(g, l, FIELD.sun, [flower(season, true), flower(season, false), dot(season)], 0.95, [14, 32, 88], 0.5, season === 'spring' ? 1.1 : 1)])];
  const all = plants(season); const P = c('hedge'); const cy = cold ? '#a9c4bd' : '#3f8f68'; const ol = cold ? '#d5e0e2' : '#93ad84'; woods.kind('cypress', { near: cypress(cy, 12), far: cypress(cy, 6), fine: cypress(cy, 16), reach: 190, shade: 0.75, tall: 6, trunk: 0.3 }); woods.kind('olive', { near: olive(ol, 11), far: olive(ol, 6), fine: olive(ol, 17), reach: 175, shade: 1.4, tall: 3, trunk: 0.32 }); woods.kind('oak', all.oak!); woods.kind('bush', all.bush!); void P;
  const block = (x: number, z: number, q: number): void => { l.trunks.push({ x, z, r: q }); }; const parts = (q: Parameters<Mold['parts']>[0], x: number, z: number, ry = 0, k = 1): void => land.put(mold((m) => m.parts(q)), x, z, ry, k);
  // The village where she comes in.
  for (const [x, z, ry, s] of [[-13, 88, 62, 1], [13.5, 86, -60, 2], [-17, 74, 80, 3], [17, 73, -84, 4], [-11, 101, 40, 5], [11.5, 101, -38, 6]] as const) { parts(cottage(s, 6.8), x, z, ry); const a = ry / D; const [bx, bz] = [x - sin(a) * 3, z - cos(a) * 3]; for (const u of [-2.2, 0, 2.2]) for (const v of [-1.6, 1.6]) block(bx + cos(a) * u + sin(a) * v, bz - sin(a) * u + cos(a) * v, 1.7); woods.claim(bx, bz, 6); } parts(well, 6.4, 78); block(6.4, 78, 1.3); woods.claim(6.4, 78, 2); parts(chapel, -34, 92, 50); for (let i = 0; i < 5; i++) block(-34 - sin(50 / D) * (i * 2.2), 92 - cos(50 / D) * (i * 2.2), 3); woods.claim(-38, 88, 9);
  land.put(post(2), 3.4, 53, 30); block(3.4, 53, 0.15);
  // The mill, the seat with the view, the rug under the big oak.
  parts(mill(), ...MILL, 205); block(...MILL, 3); woods.claim(...MILL, 5); woods.claim(...SEAT, 8); { const a = Math.atan2(-4 - SEAT[0], -SEAT[1]); land.put(bench(), ...SEAT, a * D); for (const u of [-0.7, 0, 0.7]) block(SEAT[0] + cos(a) * u, SEAT[1] - sin(a) * u, 0.4); }
  land.put(picnic(), ...RUG, 24); for (const u of [-0.6, 0.6]) block(RUG[0] + u, RUG[1], 0.9); woods.claim(...RUG, 4); woods.one('oak', ...TREE, 1.35, 1);
  // Hives, bales, walls of field stones; three trunks to hop over.
  parts(hives, 95, 30, -70); block(95, 30, 1.3); woods.claim(95, 30, 3); for (const [x, z, a] of [[22, -46, 20], [31, -44, 80], [40, -48, 140], [-30, -46, 60], [98, -18, 30]] as const) { parts(bale, x, z, a); block(x, z, 1.1); woods.claim(x, z, 2.5); } for (const [x, z, a] of [[-6, 60, 88], [-6.4, 67, 95], [5.6, 60, 90], [30, 58, 2], [37, 58, -1], [-34, 57, 0], [-41, 57, 2]] as const) { parts(wall(6), x, z, a); for (let u = -2.5; u <= 2.5; u += 1.25) block(x + cos(a / D) * u, z - sin(a / D) * u, 0.45); woods.claim(x, z, 3.4); }
  for (const [x, z, a] of [[-43, -29.5, 92], [-86.6, 0, 0], [87, -2, 0]] as const) { land.put(trunk(4.2, 0.2, false), x, z, a); const q = abs(a) > 45 ? PI / 2 : 0; l.logs.push({ x, z, a: q, w: 4, h: 0.4 }); woods.claim(x, z, 2.6); }
  // Cypresses along the lane, olives on the slopes, trees all round.
  for (let z = 40; z > -24; z -= 8) if (abs(z - TRACK) > 3) for (const s of [-1, 1]) woods.one('cypress', s * 5.2, z, 0.95 + chance(z, s) * 0.3, chance(s, z) * 6); const ring = (a: number, b: number) => (q: () => number): Spot2 => { const t = q() * 2 * PI; const d = Math.sqrt(a * a + (b * b - a * a) * q()); return [sin(t) * d, cos(t) * d]; };
  woods.strew(['olive'], 34, 61, (q) => [-85 + q() * 100, -52 - q() * 52], { gap: 3.2, path: 2 }); woods.strew(['cypress'], 16, 62, (q) => [20 + q() * 70, -46 - q() * 56], { gap: 2.4, path: 2, size: [0.8, 1.3] }); woods.strew(['bush'], 60, 63, ring(50, 116), { gap: 1.2, path: 1.4 }); woods.strew(['oak', 'cypress', 'olive', 'oak'], 120, 64, ring(120, 152), { gap: 3, size: [1, 1.6] }); woods.strew(['oak', 'cypress'], 16, 65, (q) => [(q() < 0.5 ? -1 : 1) * (22 + q() * 60), 62 + q() * 40], { gap: 3.5, path: 2 });
  land.done(); woods.done(); return { land, rows };
}
