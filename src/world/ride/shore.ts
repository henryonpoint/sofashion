import * as THREE from 'three';
import type { Log, Trunk } from '../../game/riding';
import { Roads } from '../../game/roads';
import type { Season, Spot2 } from '../../game/types';
import { world as light } from '../../view/material';
import { lighthouse } from '../drive/town/marks';
import { blend, dice, KIND, Mold, mold, rgb } from '../drive/mesh';
import type { Play } from '../play';
import { Ground } from './ground';
import type { Land, Spot } from './land';
import { noise, ss } from './map';
import { lantern, limb, plants, post, puff } from './pieces';
import type { Woods } from './woods';

/** The long beach. The sea lies north (-z); she rides along x. Numbers first, then what stands there. */
type P3 = [number, number, number]; const { sin, cos, min, max, abs, floor, PI } = Math;
/** The edge of the water; the picture of the sea uses the same line (src/view/sea.ts). */
export const line = (x: number): number => 4 * sin(x * 0.026) + 2 * sin(x * 0.059 + 1);
const wave = (x: number): number => sin(x * 0.33) * 0.45 + sin(x * 0.85 + 1) * 0.2;
/** How high the sand is, `d` metres up from the water. */
function rise(x: number, d: number): number {
  if (d < 0) return max(-0.92, d * 0.05); const dune = ss(19, 31, d) * (1.2 + 2.6 * noise(x / 15 + 7, d / 13)) * (1 - 0.45 * ss(44, 66, d)); const cut = 1 - ss(9, 4, abs(x - HOME[0])) * ss(14, 20, d) * 0.85; return min(d, 24) * 0.03 + dune * cut;
}
export const HOME: Spot2 = [4, line(4) + 12]; export const ARCH = -112; export const LOG: Spot2 = [-62, line(-62) + 4.6]; export const TOWER: Spot2 = [126, line(126) + 25];
const at = (x: number, d: number): Spot2 => [x, line(x) + d];
const spots: readonly Spot[] = [
  { id: 'home', name: 'Beach', icon: 'summer', at: at(4, 7), r: 7 }, { id: 'sunset', name: 'Sunset seat', icon: 'sunset', at: at(-60, 7), r: 6 }, { id: 'arch', name: 'Rock arch', icon: 'h-arch', at: at(-112, 0.8), r: 7 },
  { id: 'huts', name: 'Beach huts', icon: 'h-hut', at: at(46, 8), r: 9 }, { id: 'jumps', name: 'Driftwood', icon: 'h-jump', at: at(-26, 5), r: 6 }, { id: 'tower', name: 'Lighthouse', icon: 'h-light', at: at(116, 9), r: 9 }
];
/** Lines of points: every four metres along the shore, closer together near the water. */
const X0 = -216; const DX = 4; const NX = 109; const ROW = [-19, -9, -4, -1.6, 0, 1.6, 4, 8, 13, 19, 22, 25, 28, 31, 35, 40, 46, 54, 66, 86];
export class Shore implements Land {
  readonly edge = 150; readonly box = [-144, -17, 144, 42] as const; readonly spots = spots; readonly trunks: Trunk[] = []; readonly logs: Log[] = []; readonly home = { to: 'beach.horse', label: 'Beach' };
  readonly roads = new Roads({ id: 'shore', stops: [], roads: [{ id: 'sand', w: 1, pts: Array.from({ length: 28 }, (_, i): Spot2 => at(-140 + i * 10.3, 2.4)) }] });
  readonly h = new Float32Array(NX * ROW.length); constructor() { for (let i = 0; i < NX; i++) ROW.forEach((d, j) => { this.h[i * ROW.length + j] = rise(X0 + i * DX, d); }); }
  bed(x: number, z: number): number { const u = min(NX - 1.001, max(0, (x - X0) / DX)); const i = floor(u); const a = u - i; const d = z - (line(X0 + i * DX) * (1 - a) + line(X0 + (i + 1) * DX) * a); let j = 0; while (j < ROW.length - 2 && ROW[j + 1]! < d) j++; const b = min(1, max(0, (d - ROW[j]!) / (ROW[j + 1]! - ROW[j]!))); const n = ROW.length; const h = this.h; const k = i * n + j; const [p, q, r, s] = [h[k]!, h[k + n]!, h[k + 1]!, h[k + n + 1]!]; return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b); }
  y(x: number, z: number): number { return this.bed(x, z); }
  water(x: number, z: number): number { return z - line(x) - wave(x); }
  wet(x: number, z: number): number { return max(0, -this.bed(x, z)); }
  path(): number { return 14; } onBridge(): boolean { return false; } ring(): number { return 9; } narrow(): boolean { return false; }
  under(x: number, z: number): 'sand' | null { return z - line(x) < 27 ? 'sand' : null; }
}
/** The sand and the dunes. */
export class Sand extends Ground {
  constructor(g: Play, readonly shore: Shore, readonly season: Season) {
    super(g, shore, 165); const { c } = this; const [S, G] = [c('sand'), season === 'winter' ? '#dfe5ee' : blend(c('grass'), '#d9cf94', 0.42)]; const n = ROW.length; const tint = (x: number, d: number): number[] => { const k = noise(x / 9 + 5, d / 5 + 5); let q = blend(S, '#fff3d2', ss(0.45, 0.85, k) * 0.55); q = blend(q, '#c9a77c', 0.5 * ss(3.2, 0.4, d)); q = blend(q, '#c79f72', 0.22 * ss(0.55, 0.2, k) * ss(5, 9, d)); q = blend(q, G, 0.85 * ss(24, 34, d + 7 * noise(x / 6, d / 6))); return [...rgb(q)]; };
    const h = shore.h; const nor = (i: number, j: number): P3 => { const a = max(0, i - 1); const b = min(NX - 1, i + 1); const e = max(0, j - 1); const f = min(n - 1, j + 1); const u = -(h[b * n + j]! - h[a * n + j]!) / ((b - a) * DX); const v = -(h[i * n + f]! - h[i * n + e]!) / (ROW[f]! - ROW[e]!); const m = Math.hypot(u, 1, v); return [u / m, 1 / m, v / m]; };
    for (let i = 0; i < NX - 1; i++) for (let j = 0; j < n - 1; j++) { const x = X0 + i * DX; const m = this.at(x + 2, line(x) + ROW[j]!); m.room(6); for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]] as const) { const [I, J] = [i + a, j + b]; const X = X0 + I * DX; m.v(X, h[I * n + J]!, line(X) + ROW[J]!, ...nor(I, J), tint(X, ROW[J]!), ROW[j]! < 25 ? KIND.road : KIND.grass); } }
  }
}
// ---------- what stands there ----------
const ROCK = '#b7a6a2'; const WHITE = '#fffaf2';
/** A beach hut on short legs, striped, with a little porch. It looks along -z. */
const hut = (a: string, b: string): Mold => mold((m) => { m.fade = 0; for (const x of [-1, 1]) for (const z of [-1.1, 1.1]) m.box(0.14, 0.7, 0.14, x, -0.3, z, '#b98d6a'); m.box(2.4, 0.14, 3.4, 0, 0.36, -0.4, '#d9b48c', { under: true }); const n = 8; const w = 2.2 / n; for (let i = 0; i < n; i++) { const x = -1.1 + (i + 0.5) * w; const k = i % 2 ? a : WHITE; const top = 2.5 + (1 - abs(x) / 1.1) * 0.62; m.box(w, top - 0.5, 0.08, x, 0.5, 1.2, k); m.box(w, top - 0.5, 0.08, x, 0.5, -1.15, k); } for (const s of [-1, 1]) for (let i = 0; i < 8; i++) m.box(0.08, 1.95, 0.295, s * 1.1, 0.5, -1.03 + i * 0.295, i % 2 ? WHITE : a, {});
  for (const s of [-1, 1]) { m.quad([s * 1.35, 2.36, s * 1.4], [s * 1.35, 2.36, s * -1.75], [0, 3.22, s * -1.75], [0, 3.22, s * 1.4], b); m.quad([s * 1.35, 2.28, s * -1.75], [s * 1.35, 2.28, s * 1.4], [0, 3.12, s * 1.4], [0, 3.12, s * -1.75], WHITE); } m.box(0.8, 1.6, 0.05, 0, 0.5, -1.2, b); m.box(0.5, 0.4, 0.06, 0, 1.5, -1.22, '#fff0c0', { kind: 'pane' }); m.ball(0.04, 0.04, 0.04, 0.3, 1.2, -1.25, '#e9bf5e', 5); for (let i = 0; i < 3; i++) m.box(0.9, 0.09, 0.26, 0, 0.26 - i * 0.14, -2.2 - i * 0.26, '#d9b48c', { under: true }); m.ball(0.2, 0.2, 0.05, 0.75, 1.5, -1.24, '#ff7f8f', 10).ball(0.1, 0.1, 0.06, 0.75, 1.5, -1.25, WHITE, 8); });
/** A sun shade of cloth with a wooden pole, and two towels. */
const shade = (a: string): Mold => mold((m) => { m.fade = 0; limb(m, [[0, -0.2, 0], [0.12, 2.3, 0]], 0.035, 0.03, '#c99a6c', 5); const n = 10; for (let i = 0; i < n; i++) { const v = (q: number, r: number, y: number): P3 => [0.12 + sin(q / n * 2 * PI) * r, y, cos(q / n * 2 * PI) * r]; const k = i % 2 ? a : WHITE; m.tri(v(i, 1.35, 1.85), v(i + 1, 1.35, 1.85), [0.12, 2.42, 0], k, 'sway').tri(v(i + 1, 1.35, 1.85), v(i, 1.35, 1.85), [0.12, 2.38, 0], blend(k, '#8a6a9a', 0.25), 'sway'); m.quad(v(i, 1.35, 1.72), v(i + 1, 1.35, 1.72), v(i + 1, 1.35, 1.85), v(i, 1.35, 1.85), k, 'sway'); } for (const [x, k] of [[-0.75, a], [0.85, '#8fd0e0']] as const) { m.box(0.72, 0.03, 1.6, x, 0.02, 0.2, k); m.box(0.72, 0.034, 0.14, x, 0.02, -0.4, WHITE); m.box(0.72, 0.034, 0.14, x, 0.02, 0.8, WHITE); } });
/** A rock with a hole big enough to ride through; along x. One foot stands in the water. */
const arch = (green: string): Mold => mold((m) => { m.fade = 0; const N = 26; const at = (i: number): [P3, P3, number] => { const a = -0.14 + i / N * (PI + 0.28); return [[0.4 * sin(i * 0.9), sin(a) * 5.6 - 0.4, cos(a) * 6.4], [0, sin(a), cos(a)], 1.5 + 0.55 * abs(cos(a)) + 0.16 * sin(i * 1.3)]; }; const K = 14; const v = (i: number, k: number): P3 => { const [c, o, r] = at(i); const t = k / K * 2 * PI; const q = r * (1 + 0.09 * sin(t * 3 + i * 0.7) + 0.05 * sin(t * 5 - i * 1.1)); return [c[0] + cos(t) * q * 1.15, c[1] + o[1] * sin(t) * q, c[2] + o[2] * sin(t) * q]; }; const nor = (i: number, k: number): P3 => { const [, o] = at(i); const t = k / K * 2 * PI; return [cos(t), o[1] * sin(t), o[2] * sin(t)]; }; const [pale, dark] = [blend(ROCK, '#dccbbd', 0.55), blend(ROCK, '#8d7f8a', 0.3)];
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const c = blend(blend(ROCK, pale, 0.25 * (1 + sin(k * 1.7))), dark, 0.18 * (1 + sin(i * 0.8 + k))); m.tri(v(i, k), v(i, k + 1), v(i + 1, k + 1), c, 'plain', nor(i, k), nor(i, k + 1), nor(i + 1, k + 1)).tri(v(i, k), v(i + 1, k + 1), v(i + 1, k), c, 'plain', nor(i, k), nor(i + 1, k + 1), nor(i + 1, k)); }
  for (const [x, z, r] of [[1.6, 7, 1.5], [-1.8, 7.4, 1.2], [1.2, -7, 1.6], [-1.6, -6.6, 1.3], [0.4, 9, 1], [2.4, -8.8, 0.9]] as const) m.ball(r, r * 0.8, r, x, 0.1, z, blend(ROCK, '#8d7f8a', 0.2), 9, { bump: 0.14 }); if (green) for (const [x, y, z] of [[0, 6.65, 0.4], [0.3, 6.35, -2], [-0.2, 6.2, 2.6]] as const) puff(m, x, y, z, 1.35, 0.5, green, 12, 0.12, z + 3); });
/** A pine shaped by the wind. */
const pine = (k: string, n: number, fine = false): Mold => mold((m) => { limb(m, [[0, -0.1, 0], [0.25, 1.4, 0], [0.75, 2.8, 0.1], [1.0, 4.0, 0.1]], 0.24, 0.12, '#a5775c', n > 8 ? 7 : 5); const L: [number, number, number, number, number][] = n > 8 ? [[1.1, 4.4, 0.1, 1.9, 0.62], [2.1, 4.0, 0.5, 1.2, 0.46], [0.1, 3.9, -0.4, 1.15, 0.44], [1.3, 4.95, -0.1, 1.15, 0.5]] : [[1.1, 4.4, 0.1, 2.2, 0.8]]; L.forEach(([x, y, z, r, h], i) => puff(m, x, y, z, r, h, i % 2 ? blend(k, '#ffffff', 0.08) : k, fine ? 20 : n, n > 8 ? 0.10 : 0.03, i * 2.1)); });
/** Long pale grass of the dunes. */
const marram = (a: string, b: string, n: number): Mold => mold((m) => { m.fade = 0.4; const r = dice(4); for (let i = 0; i < n; i++) { const [x, z, t, h] = [(r() - 0.5) * 0.9, (r() - 0.5) * 0.9, r() * 6.28, 0.45 + r() * 0.5]; const [s, c] = [sin(t) * 0.03, cos(t) * 0.03]; const lean: Spot2 = [0.24 + (r() - 0.5) * 0.4, (r() - 0.5) * 0.4]; for (const e of [1, -1]) m.tri([x + c * e, 0, z - s * e], [x - c * e, 0, z + s * e], [x + lean[0], h, z + lean[1]], i % 3 ? a : b, 'sway', [0, 1, 0], [0, 1, 0], [0, 1, 0]); } });
/** A small wooden boat, pulled up on the sand. Its bow is towards -z. */
const boat = (a: string): Mold => mold((m) => { m.fade = 0; const N = 9; const w = (u: number): number => 0.72 * Math.sqrt(max(0, sin((0.14 + u * 0.80) * PI))) * (u < 0.5 ? 1 : 0.94); const top = (u: number): number => 0.62 + 0.3 * (1 - u) ** 2.4; const p = (i: number, s: number, k: number): P3 => { const u = i / N; const q = k ? 1 : 0.55; return [s * w(u) * q * (i ? 1 : 0.12), k ? top(u) : 0.04 + 0.2 * (1 - u) ** 4, -1.9 + u * 3.6]; }; for (let i = 0; i < N; i++) for (const s of [1, -1]) { const [q, r, t, v] = [p(i, s, 0), p(i + 1, s, 0), p(i + 1, s, 1), p(i, s, 1)]; const f = (k: number): P3[] => [q, r, t, v].map(([x, y, z]) => [x * k, y, z]); const [A, B, C, D] = f(1) as [P3, P3, P3, P3]; const [E, F, G, H] = f(0.9) as [P3, P3, P3, P3]; if (s > 0) { m.quad(B, A, D, C, a); m.quad(E, F, G, H, '#e6c79c'); } else { m.quad(A, B, C, D, a); m.quad(F, E, H, G, '#e6c79c'); } m.up(D, C, G, H, WHITE); m.up([0, 0.16, q[2]], [0, 0.16, r[2]], [F[0], 0.16, r[2]], [E[0], 0.16, q[2]], '#d9b48c'); } m.quad(p(N, 1, 0), p(N, -1, 0), p(N, -1, 1), p(N, 1, 1), a); for (const z of [-0.6, 0.6]) m.box(1.24, 0.06, 0.28, 0, 0.46, z, '#c99a6c', { under: true }); limb(m, [[0.45, 0.62, -1], [0.62, 0.72, 1.5]], 0.03, 0.03, '#e8d2a8', 5); });
/** A big washed-up trunk to sit on, looking out to sea (-z). */
const seat = (): Mold => mold((m) => { m.fade = 0; limb(m, [[-1.75, 0.2, 0.1], [-0.8, 0.24, 0], [0.4, 0.24, 0.02], [1.7, 0.3, 0.16]], 0.26, 0.2, (k) => (k * 3.3 % 1 > 0.5 ? '#d9c6ae' : '#cbb49a'), 11); limb(m, [[1.2, 0.3, 0.1], [1.7, 0.8, 0.3], [1.9, 1.3, 0.2]], 0.1, 0.03, '#d9c6ae', 6); for (const [x, r] of [[-1.76, 0.25], [1.72, 0.2]] as const) m.ball(0.02, r, r, x, x < 0 ? 0.2 : 0.3, x < 0 ? 0.1 : 0.16, '#efe0c8', 9); });
/** A bare trunk the sea has washed up, low enough to hop over. It lies along x. */
const drift = (w: number, r: number, k: number): Mold => mold((m) => { m.fade = 0; const n = 8; limb(m, Array.from({ length: n + 1 }, (_, i): P3 => { const u = i / n; return [-w / 2 + u * w, r * (0.9 - 0.15 * u + 0.12 * sin(u * 7 + k)), 0.10 * sin(u * 5 + k)]; }), r, r * 0.66, (q) => (q * 2.7 % 1 > 0.55 ? '#dccab2' : '#cdb89c'), 10); m.ball(0.02, r * 0.97, r * 0.97, -w / 2, r * (0.9 + 0.12 * sin(k)), 0.10 * sin(k), '#f0e2cb', 10); limb(m, [[w * 0.2, r, 0], [w * 0.3, r * 1.5, 0.3], [w * 0.36, r * 1.7, 0.55]], 0.07, 0.025, '#d3bfa3', 6); limb(m, [[-w * 0.3, r, 0], [-w * 0.36, r * 0.9, -0.35], [-w * 0.44, r * 0.5, -0.6]], 0.08, 0.03, '#d3bfa3', 6); });
/** Puts it all down; gives back where lamps shine. */
export function build(l: Shore, land: Sand, woods: Woods, season: Season): THREE.Vector3[] {
  const cold = season === 'winter'; const all = plants(season); const P = land.c('hedge'); const lights: THREE.Vector3[] = []; const wall = (x: number, z: number, r = 0.2): void => { l.trunks.push({ x, z, r }); };
  const [ga, gb] = cold ? ['#d6c89c', '#e9e2c8'] : season === 'autumn' ? ['#d9bd74', '#ecd9a0'] : ['#a9bd72', '#d8d79a']; const pineK = cold ? '#a9c4bd' : blend(P, '#5f9f6a', 0.5);
  woods.kind('marram', { near: marram(ga, gb, 20), far: marram(ga, gb, 7), reach: 78, shade: 0, tall: 0.6, trunk: 0 }); woods.kind('pine', { near: pine(pineK, 12), far: pine(pineK, 7), fine: pine(pineK, 12, true), reach: 190, shade: 1.7, tall: 5, trunk: 0.34 }); woods.kind('rock', all.rock!); woods.kind('bush', all.bush!); if (season !== 'winter') woods.kind('rose', all.rose!);
  const lamp = (x: number, d: number): void => { const [a, b] = at(x, d); land.put(lantern(), a, b); wall(a, b, 0.12); lights.push(new THREE.Vector3(a, l.bed(a, b) + 1.95, b)); };
  // The way in: a gap between the dunes, a post, a rail to tie a horse.
  { const [x, z] = HOME; for (let i = 0; i < 9; i++) land.put(mold((m) => { m.box(2.5, 0.07, 0.62, 0, 0, 0, i % 2 ? '#d9b48c' : '#cfa67c'); }), x + sin(i * 0.6) * 0.05, z + 2 + i * 0.74, sin(i * 2.1) * 3, 1, 0.02); woods.claim(x, z + 4, 7); land.put(post(2), x - 2.6, z + 1, 150); wall(x - 2.6, z + 1, 0.15); lamp(x + 2.6, 13); }
  // Huts with their shades.
  ([['#f59aa8', '#e8788c'], ['#8fcbd8', '#5fa8c0'], ['#ffd27a', '#efb04f'], ['#a9cf9a', '#7fb07a'], ['#c3aee6', '#9d86cf']] as const).forEach(([a, b], i) => { const [x, z] = at(34 + i * 5.2, 17.6 + sin(i * 1.7) * 0.7); land.put(hut(a, b), x, z, sin(i * 2.3) * 5); for (const u of [-0.7, 0.7]) for (const v of [-1, 0.3, 1.2]) wall(x + u, z + v, 0.75); woods.claim(x, z, 3.2); if (i % 2 === 0 && !cold) { const [e, f] = at(32.5 + i * 5.2, 9.5 + i % 3); land.put(shade(a), e, f, i * 20); wall(e, f, 1.05); } }); lamp(31, 14.5); lamp(58, 14.5);
  // Boats.
  for (const [x, d, a, k] of [[72, 8, 30, '#6fb0cf'], [75.5, 9.5, 14, '#f59aa8'], [-84, 10, -40, '#ffd27a']] as const) { const [e, f] = at(x, d); land.put(boat(k), e, f, a, 1.15); for (const u of [-1, 0, 1]) wall(e + sin(a * PI / 180) * u * 1.2, f + cos(a * PI / 180) * u * 1.2, 0.8); woods.claim(e, f, 2.5); }
  // The arch, the lighthouse on its rock, the seat.
  { const x = ARCH; const z = line(x) + 1.2; land.put(arch(cold ? '' : blend(P, '#8fbf6a', 0.4)), x, z, 0, 1, -l.bed(x, z)); for (const s of [-1, 1]) for (const u of [-1.6, 0, 1.6]) wall(x + u, z + s * 7, 1.7); for (const s of [-1, 1]) wall(x, z + s * 5.6, 1.3); woods.claim(x, z, 10); }
  { const [x, z] = TOWER; land.put(mold((m) => { m.fade = 0; for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI; m.ball(1.7 + sin(i * 2.7) * 0.5, 1.3 + cos(i * 4) * 0.35, 1.6, sin(a) * 4.1, 0.1, cos(a) * 4.1, i % 2 ? ROCK : blend(ROCK, '#8d7f8a', 0.3), 9, { bump: 0.13 }); } m.stamp(lighthouse(), 0, 0.9, 0, PI, 0.92); }), x, z); for (let i = 0; i < 12; i++) wall(x + sin(i * PI / 6) * 4.4, z + cos(i * PI / 6) * 4.4, 1.5); woods.claim(x, z, 7); }
  { const [x, z] = LOG; land.put(seat(), x, z, 0); for (const u of [-1.4, -0.5, 0.5, 1.4]) wall(x + u, z, 0.3); lamp(x - 6.5, 10); woods.claim(x, z, 4); }
  // Driftwood to hop over, on the flat sand. 
  [[-20, 3.6, 0.17], [-29, 4.4, 0.2], [-38, 3.4, 0.21], [21, 4, 0.18], [88, 3.8, 0.2], [98, 4.6, 0.21], [-96, 4.2, 0.19]].forEach(([x, d, r]) => { const [a, b] = at(x!, d!); land.put(drift(4.6, r!, x!), a, b, 90); l.logs.push({ x: a, z: b, a: PI / 2, w: 4.4, h: r! * 2 }); woods.claim(a, b, 2.6); });
  // Far out: small sails and a green point of land at each end.
  const strip = (n: number, seed: number, id: string[], d0: number, d1: number, size: [number, number], gap: number): void => woods.strew(id, n, seed, (r) => at(-170 + r() * 340, d0 + r() * (d1 - d0)), { gap, size });
  strip(420, 51, ['marram'], 23, 42, [0.8, 1.5], 0.55); strip(120, 52, ['marram'], 19, 26, [0.6, 1], 0.6); strip(46, 53, ['pine'], 44, 82, [1, 1.6], 3.2); strip(7, 54, ['pine'], 32, 42, [0.8, 1.1], 3.5); strip(46, 55, season === 'winter' ? ['bush'] : ['bush', 'rose'], 30, 60, [0.8, 1.4], 1.4); strip(26, 56, ['rock'], 12, 40, [0.4, 1], 1.2); strip(16, 57, ['rock'], -13, -6, [0.8, 1.5], 2);
  return lights;
}
/** Marks of hooves in the sand, and rings in the water. One draw; the oldest make room for new ones, and waves wash away those close to the sea. */
export class Marks {
  private o: THREE.InstancedMesh; private born: THREE.InstancedBufferAttribute; private n = 0; private t = { value: 0 }; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private V = new THREE.Vector3(); private S = new THREE.Vector3(); private U = new THREE.Vector3(0, 1, 0);
  constructor(g: Play, private l: Land, private most = 360) {
    const geo = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2); this.born = new THREE.InstancedBufferAttribute(new Float32Array(most * 3).fill(-1e4), 3); geo.setAttribute('born', this.born);
    const mat = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { t: this.t, amb: light.uAmbient }, vertexShader: 'attribute vec3 born; uniform float t; varying vec2 v; varying vec3 b; void main(){ v=position.xz*2.; b=vec3((t-born.x)/born.y,born.z,0.); vec3 p=position; if(born.z>.5) p*=.35+1.5*sqrt(clamp(b.x,0.,1.)); gl_Position=(b.x<0.||b.x>1.)?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.); }',
      fragmentShader: 'uniform vec3 amb; varying vec2 v; varying vec3 b; void main(){ float d=length(v*vec2(1.12,1.)); if(b.y>.5){ float w=.10+.10*b.x; float a=smoothstep(w,0.,abs(d-.78))*(1.-b.x)*.75; if(a<.01) discard; gl_FragColor=vec4(amb,a); return; } float rim=smoothstep(.24,.10,abs(d-.68)); float gap=smoothstep(.12,.34,abs(v.x)+max(0.,v.y+.15)); float a=max(rim*gap*.52,smoothstep(.72,.5,d)*.16)*smoothstep(1.,.75,b.x); if(a<.01) discard; gl_FragColor=vec4(vec3(.44,.29,.22)*amb,a); }' }));
    this.o = g.add(new THREE.InstancedMesh(geo, mat, most)); this.o.frustumCulled = false; this.o.renderOrder = 1; this.o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.o.instanceMatrix.array.fill(0);
  }
  add(x: number, z: number, a: number, wet: boolean, k: number): void { const i = this.n++ % this.most; const w = this.l.water(x, z); const { M, Q, V, S, U } = this; const s = wet ? 1.1 * k : 0.21 * k; this.o.setMatrixAt(i, M.compose(V.set(x, wet ? 0.035 : this.l.y(x, z) + 0.012, z), Q.setFromAxisAngle(U, a), S.set(s, 1, s))); this.born.setXYZ(i, this.t.value, wet ? 1.5 : w < 0.7 ? 5 : w < 1.6 ? 14 : 70, wet ? 1 : 0); this.o.instanceMatrix.needsUpdate = this.born.needsUpdate = true; }
  step(dt: number): void { this.t.value += dt; }
}
