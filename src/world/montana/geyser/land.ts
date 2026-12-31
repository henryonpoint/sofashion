import { store } from '../../../store';
import { resolveColor } from '../../../view/shapes';
import { blend, dice, mold, rgb, type Mold } from '../../drive/mesh';

/** The lie of the land in the geyser basin: a pale crust with a boardwalk over it, a hill with steps on the east side, woods and mountains behind. */
export type P3 = [number, number, number];
export const c = (n: string): string => resolveColor(n, []);
export const soft = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mix = (a: readonly number[], b: readonly number[], k: number): number[] => a.map((v, i) => v + (b[i]! - v) * k);
/** The crust lies this low, the planks at 0. */
export const LOW = -0.42;
/** The steps go up from the first x to the second; TOP is the height of the lookout. */
export const RAMP: [number, number] = [12, 24]; export const TOP = 7; export const LOOK = 28.2;
/** The great geyser, the big spring (middle and size), and the mud. */
export const GEYSER: P3 = [0, LOW, -27]; export const BIG = { x: 29, z: -43, a: 17.5, b: 16 };
const clamp = (v: number): number => Math.min(1, Math.max(0, v));
const up = (x: number): number => TOP * clamp((x - RAMP[0]) / (RAMP[1] - RAMP[0]));
/** Where she walks: the lane in front is flat, the way behind it climbs. */
export const ground = (x: number, z = 0): number => up(x) * soft(0.6, -2, z);
/** Height of the land anywhere. */
export const land = (x: number, z: number): number => {
  const flat = LOW * Math.max(soft(-24, -21.5, x), soft(-7, -11, z)) * (1 - soft(10, 12, x) * soft(-4, 1, z) * soft(5.2, 3.8, z)) ; let h = z > 4.5 && x > -23 ? LOW : flat;
  if (x > RAMP[0] && z < 1.3) h = Math.max(h, LOW + (up(x) - LOW - 0.1) * clamp((1.3 - z) / 3.5) * (z > -5.7 ? 1 : 1 - soft(-5.7, -17, z)));
  if (z < -58) h += (z + 58) * -0.03 * (1 + 0.3 * Math.sin(x * 0.05)) + 1.6 * Math.sin(x * 0.045 + 1) * soft(-58, -90, z); const far = Math.hypot((x - BIG.x) / 1.42, (z - BIG.z) / 1.42); if (far < 17 && z < -15) return LOW; h += (z < -12 ? 0.12 * Math.sin(x * 0.6) * Math.sin(z * 0.5) * soft(24, 34, Math.abs(x)) * soft(-60, -50, z) : 0); return far < 21 && z < -15 ? LOW + (h - LOW) * soft(17, 21, far) : h;
};
/** Hot ground: snow does not stay on it. */
export const HOT = 7;
/** A soft skin over a net of points; `i` runs to the right as seen from outside, `j` runs down. */
export function skin(m: Mold, nu: number, nv: number, at: (i: number, j: number) => P3, col: (i: number, j: number) => readonly number[], round = false, kind = 0): void {
  const w = nu + 1; const P: P3[] = []; const C: (readonly number[])[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(at(round ? i % nu : i, j)); C.push(col(round ? i % nu : i, j)); }
  const N = P.map((_, q): P3 => { const j = Math.floor(q / w); const i = q % w; const g = (a: number, b: number): P3 => P[Math.min(nv, Math.max(0, b)) * w + (round ? (a + nu) % nu : Math.min(nu, Math.max(0, a)))]!; const [a, b, u, d] = [g(i - 1, j), g(i + 1, j), g(i, j - 1), g(i, j + 1)]; const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const [s, t, r] = [u[0] - d[0], u[1] - d[1], u[2] - d[2]]; const n: P3 = [y * r - z * t, z * s - x * r, x * t - y * s]; const l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; });
  m.room(nu * nv * 6); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * w + i; for (const q of [o + w, o + w + 1, o + 1, o + w, o + 1, o]) m.v(...P[q]!, ...N[q]!, C[q]!, kind); }
}
const noise = (x: number, z: number): number => 0.5 + 0.25 * Math.sin(x * 0.31 + Math.sin(z * 0.23) * 1.7) + 0.25 * Math.sin(z * 0.37 + Math.sin(x * 0.19 + 2) * 1.9);
/** Meadow, golden late in the year; and the crust that hot water leaves behind. */
export const MEADOW = { spring: ['#a9cf78', '#8fc06a'], summer: ['#c3cf74', '#a9c068'], autumn: ['#e2bf66', '#cfa553'], winter: ['#f1f5fc', '#dfe8f5'] }; const CRUST = ['#efe6d8', '#ddd2c4', '#f7f1e6'].map(rgb);
export const meadow = (): string[] => MEADOW[store.get().season];
/** How much of the ground is bare crust there. */
/** Where the grass begins behind the basin: in bays and tongues. */
const shore = (x: number): number => -57.2 + 2.6 * Math.sin(x * 0.17 + 1) + 1.8 * Math.sin(x * 0.43) + 1 * Math.sin(x * 0.97 + 2);
const bare = (x: number, z: number): number => soft(-3.4, 3, z - shore(x)) * soft(0.28, 0.55, noise(x, z) * 0.35 + 0.95 * soft(-27, -20, x) * soft(-64, -52, z) * (1 - soft(6, 12, x) * soft(-14, -7, z)) * (z > 4 ? 0.62 : 1) - 0.2 + (Math.hypot((x - BIG.x) / 1.5, (z - BIG.z) / 1.35) < 18 ? 0.5 : 0));
export function basin(m: Mold): void {
  // At the back this net meets a much wider one: the same colors there, and the same white in winter.
  const wide = (x: number, z: number): number => { const a = Math.floor(x / 16) * 16; const k = (x - a) / 16; return noise(a, z) * (1 - k) + noise(a + 16, z) * k; }; const cold = store.get().season === 'winter';
  m.fade = 0; const [g1, g2] = meadow().map(rgb) as unknown as [number[], number[]]; const X: number[] = []; for (let x = -64; x <= 72; x += 2) X.push(x); X.push(78, 86, 96, 110); const Z = [-64, -62.5, -61, -59.5, -58, -56.5, -55, -53.5, -52, -48, -44, -40, -36, -32, -28, -25, -22, -19.5, -17, -15, -13, -11, -9, -7.3, -5.7, -4, -2.2, -1, 0.2, 1.3, 2.8, 4, 5.2, 7, 9, 12, 17];
  const EARTH = rgb('#c9a57c'); skin(m, X.length - 1, Z.length - 1, (i, j) => [X[i]!, land(X[i]!, Z[j]!), Z[j]!], (i, j) => { const [x, z] = [X[i]!, Z[j]!]; const n = noise(x * 1.7, z * 1.7) * soft(-63.5, -55, z) + wide(x, z) * soft(-55, -63.5, z); const q = mix(mix(g1, g2, n), mix(CRUST[0]!, n > 0.5 ? CRUST[2]! : CRUST[1]!, Math.abs(n - 0.5) * 1.8), bare(x, z)).map((v) => (cold ? v + (255 - v) * soft(-55, -63, z) : v)); return x > RAMP[0] && z > -2.3 && z < 1.4 ? mix(q, EARTH, 0.35 + 0.2 * Math.sin(x * 1.3 + z)) : q; }, false, HOT);
  const F: number[] = []; for (let x = -416; x <= 416; x += 16) F.push(x); const G = [-620, -480, -360, -270, -200, -150, -138, -126, -114, -103, -93, -84, -76, -69, -63.5]; const deep = rgb(blend(meadow()[1]!, '#5f8a6a', store.get().season === 'winter' ? 0.12 : 0.4)); skin(m, F.length - 1, G.length - 1, (i, j) => [F[i]!, land(F[i]!, G[j]!) - 0.05 + soft(-200, -520, G[j]!) * 6, G[j]!], (i, j) => mix(mix(g1, g2, noise(F[i]!, G[j]!)), deep, soft(-64, -90, G[j]!)));
}

/** A tree that hot ground has bleached: silver wood, white feet. */
export const ghost = (seed: number): Mold => mold((m) => { m.fade = 0; const d = dice(seed + 7); const h = 3.6 + d() * 3; m.cyl(0.14, 0.12, 0.9, 0, -0.1, 0, '#fbf8f2', 6, { cap: false }); m.cyl(0.12, 0.035, h - 0.8, 0, 0.8, 0, '#b3a59c', 6, { cap: false }); for (let i = 0; i < 11; i++) { const y = 1 + (h - 1.5) * i / 11; const a = i * 2.4 + seed; const l = (0.75 - i * 0.05) * (0.6 + d() * 0.7); const [s, q] = [Math.sin(a), Math.cos(a)]; const w = 0.028; const A: P3 = [s * 0.05, y, q * 0.05]; const E: P3 = [s * l, y + l * 0.35 - 0.1, q * l]; m.tri([A[0], y - w, A[2]], [A[0] + q * w, y + w, A[2] - s * w], E, '#a5978f').tri([A[0] + q * w, y + w, A[2] - s * w], [A[0] - q * w, y + w, A[2] + s * w], E, '#c4b8ae').tri([A[0] - q * w, y + w, A[2] + s * w], [A[0], y - w, A[2]], E, '#a5978f'); } });
