import { Roads, smooth, type RoadMapDef } from '../../game/roads';
import type { Log, Trunk } from '../../game/riding';
import type { Spot2 } from '../../game/types';
import type { Land, Spot } from './land';

/** The country behind the stable. Numbers only: hills, stream, paths and where everything is. North is -z, one unit is a metre, the middle is the meadow. */
export const EDGE = 124;
export const SPOTS: readonly Spot[] = [
  { id: 'gate', name: 'Stable', icon: 'h-horse', at: [0, 92], r: 7 }, { id: 'swing', name: 'Oak swing', icon: 'h-swing', at: [-43, 37], r: 8 }, { id: 'bridge', name: 'Bridge', icon: 'h-bridge', at: [-8, 9], r: 5 }, { id: 'wood', name: 'Birch wood', icon: 'h-birch', at: [-61, -60], r: 12 },
  { id: 'view', name: 'Hilltop', icon: 'h-hill', at: [50, -64], r: 9 }, { id: 'picnic', name: 'Picnic spot', icon: 'h-picnic', at: [34, 23], r: 7 }, { id: 'farm', name: 'Farm', icon: 't-barn', at: [74, 54], r: 9 }, { id: 'ring', name: 'Show ring', icon: 'h-jump', at: [-35, 80], r: 7 }
];
export const spot = (id: string): Spot => SPOTS.find((s) => s.id === id)!;
export const RING = { x: -56, z: 84, w: 19, d: 13.5 }; export const OAK: Spot2 = [-51, 33]; export const BRIDGE = { x: -8, z: 0, w: 1.65, l: 5.4, h: 0.62 }; export const POND = { x: 61, z: 11, r: 14 }; export const TOP: Spot2 = [47, -60]; export const FARM: Spot2 = [90, 60]; export const PEN = { x: 60, z: 74, w: 13, d: 10 };
const p = (id: string, w: number, ...pts: Spot2[]): { id: string; w: number; pts: Spot2[] } => ({ id, w, pts });
export const PATHS: RoadMapDef = { id: 'trail', stops: [], roads: [
  p('main', 1.25, [0, 104], [0, 88], [-4, 70], [2, 48], [-3, 26], [-8, 10], [-8, 0], [-8, -10], [-14, -28]),
  p('wood', 1, [-14, -28], [-34, -40], [-58, -56], [-72, -82], [-46, -98], [-12, -94], [12, -74], [18, -54], [12, -36]),
  p('hill', 1.1, [-14, -28], [12, -36], [34, -44], [62, -46], [80, -64], [72, -86], [54, -88], [46, -78], [54, -72], [51, -65]),
  p('east', 1.15, [2, 48], [24, 47], [48, 50], [66, 53], [80, 55]),
  p('pond', 1, [48, 50], [43, 36], [35, 23], [30, 10], [32, -4], [36, -24], [34, -44]),
  p('west', 1.1, [2, 48], [-20, 43], [-42, 38], [-56, 52], [-46, 66], [-30, 80], [-14, 80], [-4, 70])
] };
const { sin, cos, min, max, hypot, abs, floor, PI } = Math;
export const ss = (a: number, b: number, x: number): number => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i: number, j: number): number => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s); };
/** Soft random hills between 0 and 1. */
export const noise = (x: number, z: number): number => { const [i, j] = [floor(x), floor(z)]; const [u, v] = [x - i, z - j]; const [a, b] = [u * u * (3 - 2 * u), v * v * (3 - 2 * v)]; return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
export const chance = hash;
export const STREAM: Spot2[] = smooth([[-160, -36], [-104, -27], [-64, -11], [-34, 4], [-8, 0], [14, 3], [34, 0], [52, 9], [70, 12], [88, 2], [118, -14], [160, -22]]); export const WIDE = 2.7; export const LEVEL = -0.13;
const HILLS = [[57, -72, 66, 15], [-96, 24, 46, 5.5], [-20, -138, 62, 10], [-108, -76, 58, 7], [112, 108, 56, 6], [10, 142, 46, 4], [124, -70, 50, 6], [-110, 118, 50, 6], [14, 66, 30, 1.4], [30, -20, 22, 1.2]] as const;
/** Level ground: middle, how far, how high. */
const FLAT = [[RING.x, RING.z, 22, 0.9], [FARM[0], FARM[1], 17, 1], [PEN.x, PEN.z, 13, 1.1], [0, 94, 7, 1], [34, 20, 5, 0.45], [OAK[0], OAK[1], 6, 1.3]] as const;
const line = (x: number, z: number, l: readonly Spot2[]): number => { let d = 1e9; for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i]!, l[i + 1]!]; const [ux, uz] = [b[0] - a[0], b[1] - a[1]]; const k = min(1, max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); const e = hypot(x - a[0] - ux * k, z - a[1] - uz * k); if (e < d) d = e; } return d; };
const pondR = (x: number, z: number): number => { const a = Math.atan2(x - POND.x, z - POND.z); return POND.r * (1 + 0.10 * sin(a * 2 + 0.6) + 0.06 * sin(a * 3 + 2)); };
/** The shape of the land before it is cut into squares. */
function raw(x: number, z: number, stream: number, pond: number): number {
  let y = 0.35 + 1.1 * noise(x / 19 + 40, z / 19 + 40) + 0.35 * noise(x / 7, z / 7); for (const [a, b, r, h] of HILLS) { const d = hypot(x - a, z - b) / r; if (d < 1) { const k = 1 - d * d; y += h * k * k * (3 - 2 * k); } }
  for (const [a, b, r, h] of FLAT) y += (h - y) * (1 - ss(r, r + 12, hypot(x - a, z - b))); const d = min(stream, pond); y *= 0.06 + 0.94 * ss(1.4, 22, d); return y - 0.46 * (1 - ss(-1.7, 1.1, stream)) - 0.78 * (1 - ss(-5.5, 0.6, pond));
}
const S = 2.5; const HALF = 170; const N = Math.round(HALF * 2 / S) + 1;
/** The ground as squares of two and a half metres. Hooves, trees and the picture all use these same numbers. */
export class Country implements Land {
  readonly edge = EDGE; readonly spots = SPOTS; readonly home = { to: 'stable', label: 'Stable' };
  readonly roads = new Roads(PATHS); readonly size = S; readonly n = N; readonly half = HALF; readonly h = new Float32Array(N * N); private wet_ = new Float32Array(N * N); private path_ = new Float32Array(N * N).fill(14); readonly trunks: Trunk[] = []; readonly logs: Log[] = [];
  constructor() {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [x, z] = [i * S - HALF, j * S - HALF]; const s = line(x, z, STREAM) - WIDE; const q = hypot(x - POND.x, z - POND.z) - pondR(x, z); this.h[j * N + i] = raw(x, z, s, q); this.wet_[j * N + i] = min(s, q); }
    for (const r of this.roads.nodes) { const [ci, cj] = [Math.round((r.x + HALF) / S), Math.round((r.z + HALF) / S)]; for (let j = max(0, cj - 6); j <= min(N - 1, cj + 6); j++) for (let i = max(0, ci - 6); i <= min(N - 1, ci + 6); i++) { const d = hypot(i * S - HALF - r.x, j * S - HALF - r.z) - r.w; if (d < this.path_[j * N + i]!) this.path_[j * N + i] = d; } }
  }
  private mix(f: Float32Array, x: number, z: number): number { const u = min(N - 1.001, max(0, (x + HALF) / S)); const v = min(N - 1.001, max(0, (z + HALF) / S)); const [i, j] = [floor(u), floor(v)]; const [a, b] = [u - i, v - j]; const k = j * N + i; const [p0, p1, p2, p3] = [f[k]!, f[k + 1]!, f[k + N]!, f[k + N + 1]!]; return a + b < 1 ? p0 + (p1 - p0) * a + (p2 - p0) * b : p3 + (p2 - p3) * (1 - a) + (p1 - p3) * (1 - b); }
  /** The ground itself, also below the bridge and the water. */
  bed(x: number, z: number): number { return this.mix(this.h, x, z); }
  onBridge(x: number, z: number): boolean { return abs(x - BRIDGE.x) < BRIDGE.w + 0.05 && abs(z - BRIDGE.z) < BRIDGE.l; }
  narrow(x: number, z: number): boolean { return abs(x - BRIDGE.x) < BRIDGE.w + 3 && abs(z - BRIDGE.z) < BRIDGE.l + 5; }
  deck(z: number): number { const k = (z - BRIDGE.z) / BRIDGE.l; return 0.10 + BRIDGE.h * cos(k * PI / 2); }
  /** Where a foot stands. */
  y(x: number, z: number): number { return this.onBridge(x, z) ? max(this.deck(z), this.bed(x, z)) : this.bed(x, z) + 0.055 * (this.ring(x, z) < 1 ? 1 : 1 - ss(-0.7, 0.3, this.path(x, z))); }
  /** Metres to the water: below 0 in it. */
  water(x: number, z: number): number { return this.mix(this.wet_, x, z); }
  /** How deep it is, 0 on dry land. */
  wet(x: number, z: number): number { return this.water(x, z) > 0.6 || this.onBridge(x, z) ? 0 : max(0, LEVEL - this.bed(x, z)); }
  /** Metres to the nearest path, below 0 on it, at most 14. */
  path(x: number, z: number): number { return this.mix(this.path_, x, z); }
  ring(x: number, z: number): number { return hypot((x - RING.x) / RING.w, (z - RING.z) / RING.d); }
}
