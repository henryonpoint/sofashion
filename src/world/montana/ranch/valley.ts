import type { Log, Trunk } from '../../../game/riding';
import { Roads, smooth } from '../../../game/roads';
import type { Spot2 } from '../../../game/types';
import type { Land, Spot } from '../../ride/land';
import { noise, ss } from '../../ride/map';

/** The valley behind the ranch: a river with gravel banks, a bridge of logs, dark pines, golden aspens and a hill to look out from. North is -z. */
const { cos, min, max, abs, floor, hypot, PI } = Math;
export const LEVEL = -0.13; export const W = 4.8; export const RIVER: Spot2[] = smooth([[-168, -2], [-112, 10], [-64, 15], [-24, 5], [6, -2], [36, 3], [72, 15], [112, 6], [168, -8]]); export const BR = { x: 6, z: -2, w: 1.7, l: 9, h: 0.5 };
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
/** Lucky horseshoes along the way. */
export const SHOES: readonly Spot2[] = [[2.6, 74], [-22, 31.4], [-62, 30.6], [-72, 53], [8, 14], [-32, -53], [-74, -34], [28, -32], [70, -68], [60, 53]];
