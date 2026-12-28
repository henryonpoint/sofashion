import type { Spot2 } from './types';

/** A map to drive on: smooth roads, and places to stop. One JSON file per map in src/data/roads. North is -z, one unit is a metre. */
export interface RoadDef { id: string; /** Half its width. */ w: number; pts: Spot2[]; loop?: true; kind?: 'town' | 'lane' | 'coast' | 'bridge' }
/** Somewhere to stop. `to`: the place she walks into there. Without it, the map's own code does something (`act`). */
export interface StopDef { id: string; name: string; icon: string; at: Spot2; /** Which way the car stands, degrees; 0 looks towards +z. */ face: number; to?: string; act?: string }
export interface RoadMapDef { id: string; roads: RoadDef[]; stops: StopDef[]; /** Open ground she may drive on as well: middle and radius. */ yards?: { at: Spot2; r: number }[];
  /** Soft hills: middle, how far they reach, how high. Roads and everything else lie on them. */ hills?: { at: Spot2; r: number; h: number }[];
  /** Rivers (`w` half the width) and lakes (`loop`: the line around them, seen from inside everywhere). */ water?: { pts: Spot2[]; w?: number; loop?: true }[];
  /** The coast, with the sea on the left of it as the points go. */ shore?: Spot2[] }
export interface Near { /** Distance to the middle of the road. */ d: number; /** Nearest point of it. */ x: number; z: number; /** Which way it goes there, radians. */ a: number; w: number; road: string; i: number; kind: NonNullable<RoadDef['kind']> }
interface Node { x: number; z: number; a: number; w: number; road: string; kind: NonNullable<RoadDef['kind']>; to: number[] }

const STEP = 2;
/** A smooth line through some points, one point every two metres or so. */
export function smooth(pts: readonly Spot2[], loop = false): Spot2[] {
  const n = pts.length; const at = (i: number): Spot2 => (loop ? pts[(i + n) % n]! : pts[Math.min(n - 1, Math.max(0, i))]!); const out: Spot2[] = [];
  for (let i = 0; i < (loop ? n : n - 1); i++) {
    const [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; const k = Math.max(1, Math.round(Math.hypot(r[0] - q[0], r[1] - q[1]) / STEP));
    for (let j = 0; j < k; j++) { const t = j / k; const f = (c: 0 | 1): number => 0.5 * (2 * q[c] + (r[c] - p[c]) * t + (2 * p[c] - 5 * q[c] + 4 * r[c] - s[c]) * t * t + (3 * q[c] - p[c] - 3 * r[c] + s[c]) * t * t * t); out.push([f(0), f(1)]); }
  }
  if (!loop) out.push([...pts[n - 1]!]); return out;
}
/** The road network: where the nearest road is, and the way from here to there. */
export class Roads {
  readonly nodes: Node[] = []; readonly lines: { def: RoadDef; pts: Spot2[]; first: number }[] = []; private cells = new Map<string, number[]>();
  constructor(readonly def: RoadMapDef) {
    for (const r of def.roads) {
      const pts = smooth(r.pts, r.loop); const first = this.nodes.length; const n = pts.length; this.lines.push({ def: r, pts, first });
      pts.forEach((p, i) => { const q = pts[r.loop ? (i + 1) % n : Math.min(n - 1, i + 1)]!; const o = pts[r.loop ? (i + n - 1) % n : Math.max(0, i - 1)]!; const to: number[] = []; if (i > 0 || r.loop) to.push(first + (i + n - 1) % n); if (i < n - 1 || r.loop) to.push(first + (i + 1) % n); this.nodes.push({ x: p[0], z: p[1], a: Math.atan2(q[0] - o[0], q[1] - o[1]), w: r.w, road: r.id, kind: r.kind ?? 'lane', to }); });
    }
    this.nodes.forEach((q, i) => { const k = this.key(q.x, q.z); const l = this.cells.get(k); if (l) l.push(i); else this.cells.set(k, [i]); });
    // Where two roads touch, she can turn from one into the other.
    this.nodes.forEach((q, i) => { for (const j of this.around(q.x, q.z, 1)) { const o = this.nodes[j]!; if (o.road !== q.road && Math.hypot(o.x - q.x, o.z - q.z) < 2.4 && !q.to.includes(j)) { q.to.push(j); o.to.push(i); } } });
  }
  private key = (x: number, z: number): string => `${Math.floor(x / 8)},${Math.floor(z / 8)}`;
  private around(x: number, z: number, r: number): number[] { const out: number[] = []; const [i, j] = [Math.floor(x / 8), Math.floor(z / 8)]; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) out.push(...(this.cells.get(`${i + a},${j + b}`) ?? [])); return out; }
  node(x: number, z: number): number { for (let r = 1; r < 40; r *= 2) { let best = -1; let q = (r * 8) ** 2; for (const i of this.around(x, z, r)) { const n = this.nodes[i]!; const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < q) { q = d; best = i; } } if (best >= 0) return best; } return 0; }
  /** How high the land is there. */
  height(x: number, z: number): number { let y = 0; for (const h of this.def.hills ?? []) { const d = Math.hypot(x - h.at[0], z - h.at[1]) / h.r; if (d < 1) { const k = 1 - d * d; y += h.h * k * k * (3 - 2 * k); } } return y; }
  /** The nearest road, with `dir` (radians) choosing which way along it counts as ahead. */
  near(x: number, z: number, dir?: number): Near {
    const i = this.node(x, z); const n = this.nodes[i]!; let a = n.a; const along = (x - n.x) * Math.sin(a) + (z - n.z) * Math.cos(a); const k = Math.max(-STEP, Math.min(STEP, along)); const px = n.x + Math.sin(a) * k; const pz = n.z + Math.cos(a) * k;
    if (dir !== undefined && Math.cos(a - dir) < 0) a += Math.PI; return { d: Math.hypot(x - px, z - pz), x: px, z: pz, a, w: n.w, road: n.road, i, kind: n.kind };
  }
  /** The shortest way, as a line on the right-hand side of the road. */
  way(from: Spot2, to: Spot2, side = 1.35): Spot2[] {
    const [s, e] = [this.node(...from), this.node(...to)]; const N = this.nodes; const cost = new Float64Array(N.length).fill(Infinity); const back = new Int32Array(N.length).fill(-1); const heap: [number, number][] = [[0, s]]; cost[s] = 0;
    const push = (q: [number, number]): void => { heap.push(q); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p]![0] <= heap[i]![0]) break; [heap[p], heap[i]] = [heap[i]!, heap[p]!]; i = p; } };
    const pop = (): [number, number] => { const top = heap[0]!; const last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1]![0] < heap[c]![0]) c++; if (heap[i]![0] <= heap[c]![0]) break; [heap[c], heap[i]] = [heap[i]!, heap[c]!]; i = c; } } return top; };
    while (heap.length) { const [c, i] = pop(); if (i === e) break; if (c > cost[i]!) continue; for (const j of N[i]!.to) { const d = c + Math.hypot(N[j]!.x - N[i]!.x, N[j]!.z - N[i]!.z); if (d < cost[j]!) { cost[j] = d; back[j] = i; push([d, j]); } } }
    if (e !== s && back[e]! < 0) return []; const l: number[] = []; for (let i = e; i >= 0; i = back[i]!) l.push(i); l.reverse(); const out: Spot2[] = [];
    l.forEach((i, k) => { const p = N[l[Math.max(0, k - 1)]!]!; const q = N[l[Math.min(l.length - 1, k + 1)]!]!; const h = Math.hypot(q.x - p.x, q.z - p.z) || 1; const m = Math.min(side, N[i]!.w * 0.5); out.push([N[i]!.x - (q.z - p.z) / h * m, N[i]!.z + (q.x - p.x) / h * m]); });
    out.push(to); return out;
  }
}
export const lengthOf = (l: readonly Spot2[]): number => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1]![0], p[1] - l[i - 1]![1]) : 0), 0);
