import type { Frame } from '../../view/poses';

type Mood = (f: Frame, t: number, k: number) => void;
const { sin, max, abs, PI } = Math; const L = 0; const R = 1;
/** Moves part of the way towards numbers. */
const to = (a: number[], b: number[], k: number): number[] => a.map((x, i) => x + (b[i]! - x) * k);
const arm = (f: Frame, i: 0 | 1, h: number[], e: number[], g: number[], n: number[], k = 1): void => { const a = f.arm[i]; a.h = to(a.h, h, k); a.e = to(a.e, e, k); a.f = to(a.f, g, k); a.n = to(a.n, n, k); };
/** A bump of 0 to 1 once every `every` seconds, lasting `long`. */
export const now = (t: number, every: number, long: number): number => { const u = t % every; return u < long ? sin(u / long * PI) : 0; };

/** What a patient does about their little trouble, over and over. */
export const MOODS: Record<string, Mood> = {
  calm: () => { /* nothing */ },
  hic: (f, t, k) => { const h = now(t, 2.1, 0.22) * k; f.hip[1]! += h * 0.035; f.r.chest[0]! -= h * 0.10; f.r.head[0]! -= h * 0.22; arm(f, R, [0.05, 0.95, 0.20], [1, -0.7, 0], [-0.7, 0.8, 0], [0, 0, -1], now(t - 0.1, 2.1, 0.8) * k); for (const l of f.leg) l.p[1]! += h * 0.03; },
  arm: (f, _t, k) => { arm(f, L, [0.02, 0.775, 0.225], [1, -0.5, -0.1], [-1, 0.05, 0.25], [0, -0.6, -1], k); arm(f, R, [0.10, 0.745, 0.24], [1, -0.5, -0.2], [0.35, 0.3, 0.9], [-0.7, 0.7, 0], k); f.r.head[2]! += 0.09 * k; },
  hand: (f, t, k) => { arm(f, L, [0.115, 0.905, 0.245], [1, -0.9, -0.1], [-0.12, 1, 0.12], [-0.35, 0.05, 1], k); f.r.head[1]! += 0.22 * k; f.r.head[2]! += (0.06 + sin(t * 2) * 0.02) * k; },
  head: (f, t, k) => { arm(f, L, [0.215, 1.235, 0.13], [1, -0.4, 0.1], [-0.7, 0.8, 0], [-0.7, -0.4, -0.4], k * (0.5 + 0.5 * max(0, sin(t * 0.9)))); f.arm[L].lift = 0.05; f.r.head[2]! += 0.10 * k; },
  nose: (f, t, k) => { arm(f, R, [0.035, 1.055, 0.235], [1, -0.8, 0.1], [-0.3, 1, -0.1], [0, 0, -1], now(t, 4.2, 1.6) * k); f.r.head[0]! += now(t, 4.2, 1.6) * 0.06 * k; },
  cough: (f, t, k) => { const c = max(now(t, 3.2, 0.24), now(t - 0.32, 3.2, 0.24)) * k; f.r.chest[0]! += c * 0.12; f.r.head[0]! += c * 0.16; arm(f, R, [0.03, 0.99, 0.205], [1, -0.8, 0.1], [-0.85, 0.5, 0], [0, 0, -1], now(t + 0.3, 3.2, 1.3) * k); },
  sneeze: (f, t, k) => { const u = t % 4.4; const up = u < 1.1 ? sin(u / 1.1 * PI / 2) : 0; const go = now(t - 1.1, 4.4, 0.42); f.r.head[0]! += (-up * 0.28 + go * 0.42) * k; f.r.chest[0]! += (-up * 0.08 + go * 0.2) * k; f.shut ||= u > 0.5 && u < 1.6 && k > 0.5; arm(f, R, [0.03, 1.02, 0.205], [1, -0.8, 0.1], [-0.85, 0.5, 0], [0, 0, -1], (u > 0.7 && u < 1.9 ? 1 : 0) * k); },
  ankle: (f, t, k) => { const l = f.leg[L]; l.p = to(l.p, [0.02, -0.075 + sin(t * 2.4) * 0.012, 0.345], k); l.k = [0.05, 1, 0.4]; f.r.spine[0]! -= 0.05 * k; for (const i of [L, R] as const) arm(f, i, [0.205, 0.565, -0.055], [0.4, 0.2, -1], [0.1, -0.4, 1], [0, -1, 0], k); },
  bop: (f, t, k) => { const b = sin(t * 7.2); f.r.head[2]! += b * 0.12 * k; f.r.head[0]! += abs(b) * 0.06 * k; f.r.chest[2]! -= b * 0.05 * k; f.hip[0]! += b * 0.008 * k; arm(f, R, [0.17, 1.12, 0.06], [1, -0.6, 0], [-0.3, 1, 0], [-1, 0, 0.1], 0.9 * k); },
  vase: (f, t, k) => { arm(f, L, [0.165, 0.865, 0.255], [1, -0.8, -0.1], [-0.1, 1, 0.15], [-0.3, 0, 1], k); f.arm[L].h[0]! += sin(t * 9) * 0.008 * k * now(t, 3, 1.4); f.r.head[1]! += 0.25 * k; },
  belly: (f, t, k) => { arm(f, L, [0.055, 0.735, 0.205], [1, -0.4, 0], [-1, 0, 0.1], [0, 0, -1], k); arm(f, R, [0.055, 0.70 + sin(t * 3) * 0.01, 0.205], [1, -0.4, 0], [-1, 0, 0.1], [0, 0, -1], k); f.r.spine[0]! += 0.05 * k; },
  search: (f, t, k) => { const s = sin(t * 1.6); arm(f, s > 0 ? L : R, [0.15, 0.66 + sin(t * 8) * 0.012, 0.13], [1, -0.2, -0.5], [-0.2, -0.9, 0.3], [-1, 0, -0.2], abs(s) * k); f.r.head[1]! += s * 0.35 * k; f.r.head[0]! += 0.12 * k; },
  squint: (f, t, k) => { f.r.head[0]! += (0.06 + sin(t * 1.2) * 0.05) * k; f.r.neck[0]! += 0.10 * k; f.r.spine[0]! += (0.06 + sin(t * 1.2) * 0.04) * k; },
  giggle: (f, t, k) => { const g = now(t, 4, 1.2); f.r.head[2]! += sin(t * 14) * 0.02 * g * k; f.r.chest[0]! += sin(t * 14) * 0.012 * g * k; arm(f, R, [0.045, 0.985, 0.205], [1, -0.8, 0.1], [-0.8, 0.6, 0], [0, 0, -1], g * k); },
  neck: (f, t, k) => { f.r.head[2]! += 0.26 * k; f.r.neck[2]! += 0.10 * k; arm(f, R, [0.145, 1.075, -0.015], [1, -0.3, 0.3], [-0.5, 0.4, -0.8], [-0.7, 0, -0.5], k * (0.6 + 0.4 * sin(t * 1.4))); },
  kneebop: (f, t, k) => { const b = max(0, sin(t * 6.4)); f.leg[L].p[1]! += b * 0.05 * k; f.leg[L].p[2]! += b * 0.05 * k; arm(f, L, [0.095, 0.585, 0.235], [1, -0.2, -0.4], [-0.2, -0.3, 1], [0, -1, 0], k * 0.9); f.r.head[0]! += 0.10 * k; },
  dizzy: (f, t, k) => { f.r.head[2]! += sin(t * 1.9) * 0.16 * k; f.r.head[0]! += sin(t * 1.9 + 1.4) * 0.08 * k; f.r.spine[2]! += sin(t * 1.9 - 0.6) * 0.07 * k; f.r.head[1]! += sin(t * 1.9 + 0.8) * 0.12 * k; },
  scratch: (f, t, k) => { arm(f, L, [0.02, 0.775, 0.225], [1, -0.5, -0.1], [-1, 0.05, 0.25], [0, -0.6, -1], k); const s = now(t, 3.4, 1.6); arm(f, R, [0.02, 0.80 + sin(t * 22) * 0.012, 0.275], [1, -0.4, 0.1], [0.55, -0.2, 0.7], [-0.4, -0.8, -0.4], s * k); },
  thumb: (f, _t, k) => { arm(f, L, [0.115, 0.905, 0.245], [1, -0.9, -0.1], [-0.12, 1, 0.12], [-0.9, 0.05, 0.4], k); f.r.head[1]! += 0.22 * k; },
  mute: (f, t, k) => { const g = now(t, 3.6, 1.8); arm(f, R, [0.055, 1.015, 0.185], [1, -0.8, 0], [-0.7, 0.8, 0], [0, 0, -1], k * 0.9); arm(f, L, [0.33, 0.92, 0.15], [0.8, -1, 0], [0.5, 0.7, 0.5], [0, 0.6, 1], g * k); f.r.head[0]! -= 0.05 * g * k; f.r.head[2]! += sin(t * 3) * 0.05 * k; },
};

/** A child that is not sure yet: chin down, a look from below, hands together, toes in. `still` how much it is holding still for a step. */
export function shyly(f: Frame, t: number, k: number, still: number): void { const s = sin(t * 1.3) * 0.02; f.r.head[0]! += 0.20 * k; f.r.head[1]! -= (0.16 + s) * k; f.r.head[2]! += 0.09 * k; f.r.chest[0]! += 0.05 * k; const h = k * (1 - still); if (h > 0.01) { arm(f, L, [0.035, 0.665 + s * 0.2, 0.205], [1, -0.4, 0], [-0.8, -0.3, 0.5], [0, -0.3, -1], h); arm(f, R, [0.035, 0.650 - s * 0.2, 0.215], [1, -0.4, 0], [-0.8, -0.3, 0.5], [0, -0.3, -1], h); } for (const l of f.leg) l.r = [l.r[0]! - 0.0, l.r[1]! - 0.28 * k]; }

/** How somebody holds still for a step. */
export const HOLDS: Record<string, Mood> = {
  still: (f) => { f.r.head = [0, 0, 0]; },
  arm: (f) => { arm(f, L, [-0.005, 0.800, 0.250], [1, -0.35, -0.05], [-1, 0.02, 0.22], [0, -0.9, 0.5]); f.r.head = [0.12, 0.10, 0.03]; },
  hand: (f, t) => { arm(f, L, [0.105, 0.900, 0.265], [1, -0.9, -0.1], [-0.05, 1, 0.05], [-0.1, 0.05, 1]); f.r.head = [0.05, 0.24, 0.05 + sin(t * 1.5) * 0.01]; },
  back: (f, t) => { arm(f, L, [0.105, 0.880, 0.265], [1, -0.9, -0.1], [-0.05, 1, 0.05], [0.05, 0.05, -1]); f.r.head = [0.05, 0.24, 0.05 + sin(t * 1.5) * 0.01]; },
  ear: (f) => { f.r.neck = [0, -0.28, 0]; f.r.head = [0.02, -0.50, -0.05]; },
  open: (f) => { f.r.head = [-0.10, 0, 0]; f.r.neck = [-0.04, 0, 0]; },
  leg: (f) => { const l = f.leg[L]; l.p = [0.01, -0.185, 0.235]; l.k = [0.05, 1, 0.55]; l.r = [0.06, 0.10]; l.free = true; f.r.spine = [-0.05, 0, 0]; f.r.head = [0.16, 0.12, 0]; for (const i of [L, R] as const) arm(f, i, [0.205, 0.565, -0.055], [0.4, 0.2, -1], [0.1, -0.4, 1], [0, -1, 0]); },
  /** A hand up, flat: high five. */
  five: (f, t) => { arm(f, L, [0.235, 1.075 + sin(t * 3) * 0.006, 0.185], [1, -0.8, -0.2], [0.02, 1, 0.02], [-0.05, 0.02, 1]); f.r.head = [0.0, 0.16, 0.06]; },
  neck: (f) => { f.r.head = [0.06, -0.35, -0.12]; f.r.neck = [0.04, -0.1, -0.05]; },
};
/** Arms and body for stretching: up, to one side, to the other, and a tree on one leg. `k` how far. */
export function stretch(f: Frame, kind: string, k: number, t: number): void {
  const w = sin(t * 3) * 0.012 * k; const up = (i: 0 | 1, x: number, y: number): void => { arm(f, i, [x, y, 0.03], [1, -0.4, 0], [0.05, 1, 0], [-1, 0, 0.3], k); f.arm[i].lift = 0.08 * k; };
  if (kind === 'up') { up(L, 0.10, 1.40 + w); up(R, 0.10, 1.40 - w); f.r.head[0]! -= 0.12 * k; f.r.chest[0]! -= 0.06 * k; }
  if (kind === 'left' || kind === 'right') { const s = kind === 'left' ? -1 : 1; up(s > 0 ? R : L, 0.02, 1.40); arm(f, s > 0 ? L : R, [0.178, 0.628, 0.045], [1, 0, -0.35], [-0.72, -0.25, 0.55], [-0.75, 0, -0.55], k); f.r.hips[2]! += s * 0.06 * k; f.r.spine[2]! -= s * 0.24 * k; f.r.chest[2]! -= s * 0.22 * k; f.r.head[2]! -= s * 0.12 * k; f.hip[0]! -= s * 0.03 * k; }
  if (kind === 'tree') { for (const i of [L, R] as const) arm(f, i, [0.375, 0.985 + sin(t * 2.6 + i * 2) * 0.03, 0.06], [0.4, -1, -0.2], [1, 0.15, 0.1], [0, -1, 0.1], k); const l = f.leg[L]; l.p = to(l.p, [-0.045, 0.245, 0.085], k); l.k = to(l.k, [1, 0.1, 0.75], k); l.r = to(l.r, [0.5, 0.2], k); l.free = false; f.hip[0]! -= 0.055 * k; const q = sin(t * 2.6) * 0.03; f.r.spine[2]! += q * k; f.r.head[2]! -= q * k; }
}
