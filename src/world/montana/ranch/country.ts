import * as THREE from 'three';
import type { Log, Trunk } from '../../../game/riding';
import { Roads, smooth } from '../../../game/roads';
import type { Season, Spot2 } from '../../../game/types';
import { blend, mold, type Mold } from '../../drive/mesh';
import type { Play } from '../../play';
import { Ground } from '../../ride/ground';
import type { Land, Spot } from '../../ride/land';
import { chance, noise, ss } from '../../ride/map';
import { plants, post, trunk } from '../../ride/pieces';
import type { Woods } from '../../ride/woods';
import { aspen, pine, turf } from '../nature';
import { leafy, log, logFence, tube, type P3 } from './land';
import { riverMat, sheet } from './water';

/** The valley behind the ranch: a river with gravel banks, a bridge of logs, dark pines, golden aspens and a hill to look out from. North is -z. */
const { sin, cos, min, max, abs, floor, hypot, PI } = Math; const D = 180 / PI;
export const LEVEL = -0.13; const W = 4.8; export const RIVER: Spot2[] = smooth([[-168, -2], [-112, 10], [-64, 15], [-24, 5], [6, -2], [36, 3], [72, 15], [112, 6], [168, -8]]); export const BR = { x: 6, z: -2, w: 1.7, l: 9, h: 0.5 };
export const LOOK: Spot2 = [50, -79]; export const CAMP: Spot2 = [-82, -46]; /** Which way the picnic looks. */ export const TURN = 2.85; export const BEACH: Spot2 = [-80, 22];
const spots: readonly Spot[] = [
  { id: 'home', name: 'Ranch', icon: 't-barn', at: [0, 88], r: 8 }, { id: 'beach', name: 'River bank', icon: 'mr-splash', at: [-77, 26], r: 9 }, { id: 'bridge', name: 'Log bridge', icon: 'h-bridge', at: [6, 10], r: 5 },
  { id: 'camp', name: 'Pine woods', icon: 'h-picnic', at: [-79, -51], r: 8 }, { id: 'look', name: 'Lookout', icon: 'h-hill', at: [52, -74], r: 8 }, { id: 'elk', name: 'Elk meadow', icon: 'mr-elk', at: [72, 44], r: 9 }
];
const r = (id: string, w: number, ...pts: Spot2[]): { id: string; w: number; pts: Spot2[] } => ({ id, w, pts });
const PATHS = [
  r('main', 1.4, [0, 106], [0, 88], [2, 66], [-2, 42], [4, 24], [6, 10], [6, -2], [6, -14], [2, -28], [-10, -44]),
  r('bank', 1.1, [-2, 42], [-24, 29], [-50, 30], [-77, 27], [-90, 38], [-70, 54], [-34, 56], [2, 66]),
  r('pines', 1, [-10, -44], [-34, -56], [-60, -66], [-79, -52], [-74, -28], [-48, -14], [-20, -18], [2, -28]),
  r('hill', 1.05, [2, -28], [26, -34], [52, -42], [72, -58], [70, -76], [52, -75]), r('east', 1.1, [2, 66], [34, 62], [64, 52], [82, 36], [54, 28], [26, 20], [4, 24])
];
const HILLS = [[52, -84, 58, 12], [-100, -92, 60, 9], [-24, -134, 62, 11], [118, -60, 52, 9], [120, 78, 54, 7], [-116, 84, 54, 7], [30, 128, 46, 4], [-34, 76, 30, 1.6]] as const; const FLAT = [[0, 94, 10, 0.8], [LOOK[0], LOOK[1], 5, 12], [CAMP[0], CAMP[1], 13, 1.7]] as const;
const S = 3; const H = 165; const N = Math.round(H * 2 / S) + 1;
/** Metres to the middle of the river. */
const mid = (x: number, z: number): number => { let d = 1e9; for (let i = 0; i < RIVER.length - 1; i++) { const [a, b] = [RIVER[i]!, RIVER[i + 1]!]; const [ux, uz] = [b[0] - a[0], b[1] - a[1]]; const k = min(1, max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); d = min(d, hypot(x - a[0] - ux * k, z - a[1] - uz * k)); } return d; };
function raw(x: number, z: number, d: number): number { let y = 0.4 + 1.2 * noise(x / 22 + 31, z / 22 + 9) + 0.3 * noise(x / 7, z / 7); for (const [a, b, q, h] of HILLS) { const e = hypot(x - a, z - b) / q; if (e < 1) { const k = 1 - e * e; y += h * k * k * (3 - 2 * k); } } for (const [a, b, q, h] of FLAT) y += (h - y) * (1 - ss(q, q + 12, hypot(x - a, z - b))); y *= 0.05 + 0.95 * ss(1.5, 17, d); return y - 0.62 * (1 - ss(-2.6, 1.2, d)); }
export class Valley implements Land {
  readonly edge = 120; readonly spots = spots; readonly trunks: Trunk[] = []; readonly logs: Log[] = []; readonly home = { to: 'mt-ranch.ride', label: 'Ranch' }; readonly roads = new Roads({ id: 'valley', stops: [], roads: PATHS }); readonly h = new Float32Array(N * N); private p = new Float32Array(N * N).fill(14); private w = new Float32Array(N * N); readonly n = N; readonly size = S; readonly half = H;
  constructor() {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [x, z] = [i * S - H, j * S - H]; const d = mid(x, z) - W; this.w[j * N + i] = d; this.h[j * N + i] = raw(x, z, d); }
    for (const q of this.roads.nodes) { const [ci, cj] = [Math.round((q.x + H) / S), Math.round((q.z + H) / S)]; for (let j = max(0, cj - 5); j <= min(N - 1, cj + 5); j++) for (let i = max(0, ci - 5); i <= min(N - 1, ci + 5); i++) { const d = hypot(i * S - H - q.x, j * S - H - q.z) - q.w; if (d < this.p[j * N + i]!) this.p[j * N + i] = d; } }
  }
  private mix(f: Float32Array, x: number, z: number): number { const u = min(N - 1.001, max(0, (x + H) / S)); const v = min(N - 1.001, max(0, (z + H) / S)); const [i, j] = [floor(u), floor(v)]; const [a, b] = [u - i, v - j]; const k = j * N + i; const [p0, p1, p2, p3] = [f[k]!, f[k + 1]!, f[k + N]!, f[k + N + 1]!]; return a + b < 1 ? p0 + (p1 - p0) * a + (p2 - p0) * b : p3 + (p2 - p3) * (1 - a) + (p1 - p3) * (1 - b); }
  bed(x: number, z: number): number { return this.mix(this.h, x, z); }
  onBridge(x: number, z: number): boolean { return abs(x - BR.x) < BR.w + 0.05 && abs(z - BR.z) < BR.l; } narrow(x: number, z: number): boolean { return abs(x - BR.x) < BR.w + 3 && abs(z - BR.z) < BR.l + 5; }
  deck(z: number): number { return 0.12 + BR.h * cos((z - BR.z) / BR.l * PI / 2); }
  y(x: number, z: number): number { return this.onBridge(x, z) ? max(this.deck(z), this.bed(x, z)) : this.bed(x, z) + 0.05 * (1 - ss(-0.7, 0.3, this.path(x, z))); }
  water(x: number, z: number): number { return this.mix(this.w, x, z); } wet(x: number, z: number): number { return this.water(x, z) > 0.8 || this.onBridge(x, z) ? 0 : max(0, LEVEL - this.bed(x, z)); }
  path(x: number, z: number): number { return this.mix(this.p, x, z); } /** Below 1 where nothing grows: under the blanket and on the gravel. */ ring(x: number, z: number): number { return min(hypot(x - CAMP[0], z - CAMP[1]) / 2.1, hypot(x - BEACH[0], z - BEACH[1]) < 16 && this.water(x, z) < 4.2 ? 0 : 9); }
}
const grow = (m: Mold, k: number): Mold => mold((q) => { q.fade = 0; q.stamp(m, 0, 0, 0, 0, k); });
/** Half-round logs across, a rail of logs on each side. */
const bridge = (l: Valley): Mold => mold((m) => { m.fade = 0; const n = 45; for (let i = 0; i < n; i++) { const z = BR.z - BR.l + (i + 0.5) / n * 2 * BR.l; const y = l.deck(z) - 0.09; m.cyl(0.2, 0.2, 0.01, 0, -9, 0, '#000000', 3); log(m, [-BR.w - 0.15, y - 0.09, z - BR.z], [BR.w + 0.15, y - 0.09, z - BR.z], 0.2, ['#b98456', '#a9764e', '#c39061'][i % 3]!, 7); } for (const s of [-1, 1]) { const at = (t: number, up: number): P3 => { const z = BR.z - BR.l + t * 2 * BR.l; return [s * (BR.w + 0.12), l.deck(z) + up, z - BR.z]; }; for (let i = 0; i <= 6; i++) { const p = at(i / 6, 0); log(m, [p[0], p[1] - 0.9, p[2]], [p[0], p[1] + 1.05, p[2]], 0.11, '#94663f', 7); } for (const up of [0.5, 0.95]) tube(m, Array.from({ length: 13 }, (_, i) => at(i / 12, up)), 0.075, 0.075, '#b98456', 6); tube(m, Array.from({ length: 13 }, (_, i) => at(i / 12, -0.38)), 0.17, 0.17, '#8a5f43', 7); } });
/** The gate of the ranch: three logs and a horseshoe. */
const gate = (): Mold => mold((m) => { m.fade = 0.4; for (const s of [-1, 1]) { log(m, [s * 2.3, -0.2, 0], [s * 2.3, 3.7, 0], 0.17, '#a9764e', 9); log(m, [s * 2.3, 2.7, 0], [s * 1.5, 3.5, 0], 0.08, '#94663f', 6); } log(m, [-3, 3.6, 0], [3, 3.6, 0], 0.17, '#b98456', 9); tube(m, Array.from({ length: 11 }, (_, i): P3 => { const a = 0.55 + i / 10 * (2 * PI - 1.1); return [sin(a + PI) * 0.36 * -1, 2.98 - cos(a) * -0.4 * -1, 0]; }), 0.055, 0.055, '#8f97a8', 6); });
/** A bench out of half a log. */
const seat = (): Mold => mold((m) => { m.fade = 0.3; for (const s of [-0.8, 0.8]) { log(m, [s, -0.2, 0.05], [s, 0.42, 0.05], 0.13, '#94663f', 8); log(m, [s, -0.2, -0.24], [s * 1.02, 1.0, -0.34], 0.07, '#94663f', 7); } m.box(2.3, 0.09, 0.5, 0, 0.42, 0.02, '#c9935f'); for (const y of [0.66, 0.88]) m.box(2.2, 0.15, 0.06, 0, y, -0.27, '#b98456'); });
export function build(g: Play, l: Valley, woods: Woods, season: Season): { land: Ground; green: [string, string] } {
  const land = new Ground(g, l, 165); const cold = season === 'winter'; const [a0, b0] = turf(season); const gravel = cold ? '#e4e9f3' : '#cfc3ad'; const deep = cold ? '#dfe7f6' : blend(b0, '#5f8a4e', season === 'autumn' ? 0.2 : 0.35);
  const wood = (x: number, z: number): number => max(1 - ss(20, 44, hypot(x + 62, z + 48)), ss(98, 122, hypot(x, z)), z < -20 ? 0.45 * noise(x / 17, z / 17) : 0);
  const tint = (x: number, z: number): string => { const w = l.water(x, z); if (w < 0.2) return blend('#8fa59a', '#5f8f94', ss(0, -3, w)); const n = blend(a0, b0, ss(0.3, 0.75, noise(x / 11, z / 11))); const t = blend(blend(n, deep, wood(x, z)), season === 'autumn' ? '#f0c860' : season === 'summer' ? '#dcd27a' : a0, 0.45 * ss(0.45, 0.8, noise(x / 19 + 8, z / 19)) * (1 - wood(x, z))); const bank = hypot(x - BEACH[0], z - BEACH[1]) < 16 ? 7 : 2.6; return blend(gravel, t, ss(bank * 0.45, bank, w)); };
  land.terrain(l.h, l.n, l.size, l.half, tint); land.trails(cold ? '#d9dff0' : '#d9b98c', tint);
  // The river itself.
  { const rows = [W + 1.1, W - 0.2, W * 0.5, 0, -W * 0.5, -W + 0.2, -W - 1.1]; let run = 0; const along = RIVER.map((p, i) => { if (i) run += hypot(p[0] - RIVER[i - 1]![0], p[1] - RIVER[i - 1]![1]); return run; }); const o = g.add(new THREE.Mesh(sheet(rows.map((k) => RIVER.map((p, i) => { const [a, b] = [RIVER[max(0, i - 1)]!, RIVER[min(RIVER.length - 1, i + 1)]!]; const q = hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: [p[0] - (b[1] - a[1]) / q * k, LEVEL, p[1] + (b[0] - a[0]) / q * k] as P3, f: [along[i]!, W + 0.4 - abs(k), 0.12 + 0.12 * sin(along[i]! * 0.05), k] as [number, number, number, number] }; }))), g.keep(riverMat(cold)))); o.renderOrder = -2; o.frustumCulled = false; }
  const all = plants(season); const pines = (seed: number, k: number) => ({ near: grow(pine(seed, 'mid'), k), far: grow(pine(seed, 'far'), k), fine: grow(pine(seed, 'near'), k), reach: 175, shade: k * 0.17, tall: k, trunk: 0.3 }); woods.kind('pine', pines(1, 8.4)); woods.kind('pine2', pines(2, 6.6)); woods.kind('aspen', { near: grow(aspen(1, 'near'), 7), far: grow(aspen(1, 'mid'), 7), fine: grow(aspen(1, 'near'), 7), reach: 165, shade: 1, tall: 6, trunk: 0.2 }); woods.kind('cotton', { near: grow(leafy(season, 'cotton', 11, 1), 1), far: grow(leafy(season, 'cotton', 7, 1), 1), fine: grow(leafy(season, 'cotton', 12, 1), 1), reach: 160, shade: 2.2, tall: 6, trunk: 0.45 }); woods.kind('bush', all.bush!); woods.kind('rock', all.rock!);
  const block = (x: number, z: number, q = 0.2): void => { l.trunks.push({ x, z, r: q }); };
  land.put(bridge(l), BR.x, BR.z, 0, 1, -l.bed(BR.x, BR.z)); for (let z = -BR.l + 0.3; z <= BR.l - 0.3; z += 0.9) for (const s of [-1, 1]) block(BR.x + s * (BR.w + 0.12), BR.z + z, 0.1); woods.claim(BR.x, BR.z, 9);
  land.put(gate(), 0, 97); for (const s of [-1, 1]) { block(s * 2.3, 97, 0.25); for (let i = 0; i < 8; i++) { const x = s * (4 + i * 3); const z = 97 + i * 0.3; land.put(mold((m) => { m.fade = 0.4; logFence(m, [-1.5, 0], [1.5, 0]); }), x, z, -s * 6); for (const k of [-1, 0, 1]) block(x + k, z, 0.15); } } woods.claim(0, 97, 6); for (const [x, z, n, a] of [[3.8, 62, 3, 20], [8.6, -26, 2, 150], [-14, -40, 2, 40]] as const) { land.put(post(n), x, z, a); block(x, z, 0.12); }
  land.put(seat(), ...LOOK, 8); for (const u of [-0.7, 0, 0.7]) block(LOOK[0] + u, LOOK[1], 0.4); woods.claim(...LOOK, 9); for (const k of [13, 32]) woods.claim(LOOK[0] - k * 0.1, LOOK[1] - k, k * 0.4 + 6); for (const k of [0, -7, 7]) woods.claim(CAMP[0] + sin(TURN) * k, CAMP[1] + cos(TURN) * k, 5); woods.claim(...BEACH, 7);
  // A round of stones, a log to sit on and a checked blanket in the clearing.
  land.put(mold((m) => { m.fade = 0; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const [x, z] = [-1.4 + i * 0.4, -1 + j * 0.4]; m.up([x, 0.05, z], [x, 0.05, z + 0.4], [x + 0.4, 0.05, z + 0.4], [x + 0.4, 0.05, z], ['#fff0da', '#7f9fae', '#3f6f86'][i % 2 + j % 2]!); } m.box(2.86, 0.04, 2.06, 0, 0, 0, '#2f5668'); m.box(0.5, 0.28, 0.34, 0.12, 0.05, 0.42, '#c9935f'); m.box(0.54, 0.05, 0.38, 0.12, 0.32, 0.42, '#e0b27a'); }), ...CAMP, TURN * D); for (const u of [-0.6, 0.6]) block(CAMP[0] + u, CAMP[1], 0.9);
  for (const [x, z] of [[-36, -56.5], [-24, 29], [32, 62.4], [60, -48]] as const) { const n = l.roads.near(x, z); land.put(trunk(3.8, 0.2, false), n.x, n.z, n.a * D); l.logs.push({ x: n.x, z: n.z, a: n.a, w: 3.6, h: 0.4 }); woods.claim(n.x, n.z, 2.6); }
  const disc = (x: number, z: number, q: number) => (e: () => number): Spot2 => { const t = e() * 2 * PI; const d = q * Math.sqrt(e()); return [x + sin(t) * d, z + cos(t) * d]; }; const ring = (a: number, b: number) => (q: () => number): Spot2 => { const t = q() * 2 * PI; const d = Math.sqrt(a * a + (b * b - a * a) * q()); return [sin(t) * d, cos(t) * d]; }; const bank = (q: () => number): Spot2 => { const p = RIVER[floor(q() * RIVER.length)]!; return [p[0] + (q() - 0.5) * 10, p[1] + (q() < 0.5 ? -1 : 1) * (W + 2.5 + q() * 7)]; };
  woods.strew(['pine', 'pine2', 'pine'], 120, 11, disc(-62, -52, 42), { gap: 2, path: 1.2, size: [0.75, 1.4] }); woods.strew(['aspen'], 46, 12, disc(66, -26, 30), { gap: 1.7, path: 1.2, size: [0.8, 1.2] }); woods.strew(['aspen'], 24, 13, disc(-40, 74, 20), { gap: 1.8, path: 1.4, size: [0.8, 1.2] }); woods.strew(['cotton'], 15, 14, bank, { gap: 4, path: 2.4, size: [0.85, 1.2] }); woods.strew(['rock'], 40, 15, (q) => { const p = RIVER[floor(q() * RIVER.length)]!; return [p[0] + (q() - 0.5) * 9, p[1] + (q() < 0.5 ? -1 : 1) * (W + 0.9 + q() * 2.4)]; }, { gap: 0.6, path: 1, size: [0.5, 1.3] }); woods.strew(['pine', 'pine2'], 60, 16, ring(30, 112), { gap: 3, path: 2, size: [0.7, 1.3], if: (x, z) => hypot(x - 78, z - 48) > 26 && !(z > 40 && abs(x) < 26) }); woods.strew(['bush', 'bush', 'rock'], 60, 17, ring(16, 116), { gap: 1.2, path: 1.3 }); woods.strew(['pine', 'pine2', 'pine', 'aspen'], 210, 18, ring(116, 154), { gap: 2.6, size: [0.9, 1.6] });
  land.done(); woods.done(); void chance; return { land, green: [a0, b0] };
}
