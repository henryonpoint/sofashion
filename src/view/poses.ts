/** What she is doing. `model` is her stance in the creator, one arm across holding the other. `hold` keeps one hand up with something in it; `lie` is on her back. */
export type Pose = 'idle' | 'walk' | 'sit' | 'lie' | 'wave' | 'dance' | 'cheer' | 'hold' | 'phone' | 'work' | 'laugh' | 'model';
export const POSES: Pose[] = ['idle', 'walk', 'sit', 'lie', 'wave', 'dance', 'cheer', 'hold', 'phone', 'work', 'laugh'];

/**
 * One moment of a pose. Sides are [left, right]; x points outwards on both.
 * Legs: `p` how far the ankle is from standing, `r` foot tilt and turn, `k` where the knee points, `free` the foot follows the shin.
 * Arms: `h` where the wrist is (measured on a straight-standing body), `e` where the elbow points, `f` fingers, `n` palm.
 */
export interface Leg { p: number[]; r: number[]; k: number[]; free: boolean }
export interface Arm { h: number[]; e: number[]; f: number[]; n: number[]; lift?: number }
export interface Frame { hip: number[]; lie: number; lift: number; shut: boolean; r: Record<'hips' | 'spine' | 'chest' | 'neck' | 'head', number[]>; leg: [Leg, Leg]; arm: [Arm, Arm] }
const F: Frame = { hip: [], lie: 0, lift: 0, shut: false, r: { hips: [], spine: [], chest: [], neck: [], head: [] }, leg: [{ p: [], r: [], k: [], free: false }, { p: [], r: [], k: [], free: false }], arm: [{ h: [], e: [], f: [], n: [] }, { h: [], e: [], f: [], n: [] }] };
const hang = (a: Arm): void => { a.h = [0.203, 0.585, 0.022]; a.e = [0.45, 0, -1]; a.f = [-0.12, -1, 0.24]; a.n = [-1, 0.05, 0.12]; a.lift = 0; };
/** Standing straight with her arms down. */
export function reset(): Frame {
  F.hip = [0, -0.004, 0]; F.lie = 0; F.lift = 0; F.shut = false; for (const k of ['hips', 'spine', 'chest', 'neck', 'head'] as const) F.r[k] = [0, 0, 0];
  for (const l of F.leg) { l.p = [0, 0, 0]; l.r = [0, 0]; l.k = [0.16, 0, 1]; l.free = false; } for (const a of F.arm) hang(a); return F;
}
const { sin, cos, abs, max, min, PI } = Math; const ss = (a: number, b: number, x: number): number => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number[], b: number[], k: number): number[] => a.map((x, i) => x + (b[i]! - x) * k);

/** Legs hanging from a seat, hands in her lap. The origin is the seat under her. */
function seat(f: Frame, t: number): void {
  f.hip = [0, -0.392, -0.03]; f.r.hips = [-0.06, 0, 0]; f.r.spine = [0.05, 0, 0]; f.r.chest = [0.02 + sin(t * 1.7) * 0.012, 0, 0]; f.r.head = [0.02 + sin(t * 0.8) * 0.02, sin(t * 0.5) * 0.08, sin(t * 0.6) * 0.03];
  f.leg.forEach((l, i) => { const w = sin(t * 1.5 + i * 2.2) * 0.5 + 0.5; l.p = [-0.018, -0.192 + w * w * 0.012, 0.19 + w * 0.028]; l.k = [0.05, 1, 0.55]; l.free = true; l.r = [-0.02 - w * 0.10, 0]; });
  f.arm.forEach((a, i) => { a.h = [0.098, 0.632 + i * 0.012, 0.178]; a.e = [0.9, -0.35, -0.6]; a.f = [-0.62, -0.22, 0.75]; a.n = [0.0, -1, -0.12]; });
}
/** Both feet stay planted while her weight moves from one leg to the other. */
function stand(f: Frame, t: number, calm = 1): void {
  const w = sin(t * 0.42) + sin(t * 0.42 * 3) * 0.12; const k = max(-1, min(1, w * 1.7)) * calm; const br = sin(t * 1.9);
  f.hip = [k * 0.016, -0.006 - abs(k) * 0.004, 0]; f.r.hips = [0, -k * 0.05, k * 0.045]; f.r.spine = [0.0, 0, -k * 0.05]; f.r.chest = [br * 0.012 - 0.02, k * 0.05, -k * 0.012]; f.r.neck = [0.02, 0, k * 0.01]; f.r.head = [0.03 + sin(t * 0.9) * 0.014, 0.03 + sin(t * 0.55) * 0.05, 0.02 + k * 0.03 + sin(t * 0.7) * 0.012];
  const r = f.leg[k > 0 ? 1 : 0]!; const m = abs(k); r.p = [0.012 * m, 0, 0.026 * m]; r.k = [0.16 + 0.12 * m, 0, 1]; r.r = [0, 0.14 * m];
  f.arm.forEach((a, i) => { a.h = [0.203 + br * 0.0025, 0.588 + br * 0.003, 0.022 + sin(t * 0.8 + i) * 0.006]; });
}

/** Fill in one moment. t: her own clock, since: seconds in this pose, step: walking cycles, bulk: how thick her coat is. */
export function frame(f: Frame, pose: Pose, seated: boolean, t: number, since: number, step: number, bulk: number): void {
  const [L, R] = f.arm; if (seated) seat(f, t); else if (pose !== 'walk' && pose !== 'lie') stand(f, t, pose === 'idle' ? 1 : 0.4);
  if (pose === 'idle' && !seated) {
    // now and then she rests a hand on her hip
    const c = (t % 17) / 17; const k = ss(0.35, 0.40, c) * (1 - ss(0.80, 0.85, c)); if (k > 0) { R.h = mix(R.h, [0.178, 0.628, 0.045], k); R.e = mix(R.e, [1, 0, -0.35], k); R.f = mix(R.f, [-0.72, -0.25, 0.55], k); R.n = mix(R.n, [-0.75, 0, -0.55], k); }
  }
  if (pose === 'walk') {
    const a = step * PI * 2; const s = sin(a); const bob = abs(cos(a)); f.lift = 0.02 * bob;
    f.hip = [cos(a) * 0.010, -0.030 + 0.034 * bob, 0.006]; f.r.hips = [0.05, s * 0.16, cos(a) * 0.05]; f.r.spine = [0.03, -s * 0.10, -cos(a) * 0.03]; f.r.chest = [0.0, -s * 0.13, -cos(a) * 0.03]; f.r.neck = [-0.03, s * 0.05, 0]; f.r.head = [0.0 - 0.03 * cos(a * 2), 0.0, 0.03 * cos(a)];
    f.leg.forEach((l, i) => { const p = a + i * PI; const c = cos(p); const up = max(0, c); l.p = [-0.028, 0.105 * up ** 1.2, -sin(p) * -0.165 - 0.01]; l.r = [c > 0 ? 0.55 * up * (sin(p) < 0 ? 1 : 0.2) - 0.35 * max(0, sin(p)) * up : -0.30 * max(0, sin(p)) + 0.55 * max(0, -sin(p)) ** 2, -0.16]; l.k = [0.06, 0.1, 1]; if (c <= 0) l.p[1] = 0.05 * max(0, -sin(p)) ** 2; });
    f.arm.forEach((q, i) => { const w = sin(a + (i ? 0 : PI)); q.h = [0.215 - 0.045 * max(0, w), 0.640 + 0.075 * max(0, w) + 0.012 * bob, 0.045 + w * 0.165]; q.e = [0.55, -0.1, -1]; q.f = [-0.12, -0.55 + 0.75 * max(0, w), 0.8]; q.n = [-1, 0, 0.1]; });
  } else if (pose === 'sit' && !seated) seat(f, t);
  else if (pose === 'lie') {
    f.lie = 1; f.hip = [0, 0, 0]; f.r.neck = [0.16, 0, 0]; f.r.head = [0.14, 0.16 + sin(t * 0.4) * 0.05, 0.03]; f.r.chest = [sin(t * 1.4) * 0.012, 0, 0];
    f.leg[0].p = [0.01, 0.03, 0.02]; f.leg[1].p = [-0.005, 0.085, 0.10]; f.leg[1].k = [0.35, 0, 1]; f.leg.forEach((l) => { l.r = [0.35, 0.2]; });
    L.h = [0.235, 0.62, -0.03]; L.f = [0.05, -1, 0]; L.n = [-0.4, 0, -1]; R.h = [0.075, 0.70, 0.150 + sin(t * 1.4) * 0.003]; R.e = [1, -0.2, -0.3]; R.f = [-0.95, 0.1, 0.1]; R.n = [0, 0, -1];
  } else if (pose === 'wave') {
    const w = sin(since * 11) * ss(0.12, 0.35, since); f.r.head = [-0.02, 0.05, -0.09]; f.r.chest = [-0.03, 0, 0.05]; R.h = [0.335 + w * 0.035, 1.105, 0.075]; R.e = [0.8, -1, -0.1]; R.f = [0.12 + w * 0.42, 1, 0.05]; R.n = [0, 0, 1]; R.lift = 0.05;
  } else if (pose === 'dance') {
    const b = since * PI * 2 * 0.95; const s = sin(b); const k = 0.5 - 0.5 * cos(b * 2); const side = sin(b / 2);
    if (!seated) { f.hip = [s * 0.034, -0.012 - k * 0.030, 0]; f.r.hips = [0, s * 0.20, s * 0.12]; f.leg.forEach((l, i) => { const on = max(0, i ? s : -s); l.p = [0.018, 0.022 * on, 0]; l.r = [0.30 * on, 0.1]; l.k = [0.25, 0, 1]; }); }
    f.r.spine = [0.02, -s * 0.12, -s * 0.09]; f.r.chest = [0, -s * 0.14, -s * 0.07 + side * 0.03]; f.r.head = [0.04 * k, s * 0.12, s * 0.10];
    f.arm.forEach((q, i) => { const m = i ? -side : side; const u = 0.5 + 0.5 * m; q.h = [0.245 + 0.03 * u, 0.80 + 0.26 * u + 0.02 * k, 0.17 - 0.06 * u]; q.e = [1, -0.8 + 0.2 * u, -0.3]; q.f = [-0.15 + 0.2 * s, 0.6 + 0.4 * u, 0.7 - 0.5 * u]; q.n = [-0.8 * (1 - u) - 0.2, -0.2, 0.9 * u]; });
  } else if (pose === 'cheer') {
    const b = since * 7.5; const h = max(0, sin(b)); const c = max(0, -sin(b)); f.lift = 0.075 * h; if (!seated) { f.hip = [0, 0.075 * h - 0.030 * c, 0]; f.leg.forEach((l) => { l.p = [0.01, 0.062 * h, -0.015 * h]; l.r = [0.45 * h, 0.1]; l.k = [0.3, 0, 1]; }); }
    f.r.chest = [-0.07, 0, sin(b / 2) * 0.05]; f.r.head = [-0.10, 0, sin(b / 2) * 0.08]; f.shut = since > 0.2 && since % 2.4 < 1.1;
    f.arm.forEach((q, i) => { q.h = [0.300 + 0.02 * sin(b + i), 1.225 + 0.03 * h - 0.06 * c, 0.050]; q.e = [1, -0.5, 0]; q.f = [0.28, 1, 0.05]; q.n = [-0.2, 0, 1]; q.lift = 0.05; });
  } else if (pose === 'hold') { R.h = [0.165, 0.752 + sin(t * 1.9) * 0.003, 0.198]; R.e = [0.75, -0.7, -0.7]; R.f = [-0.35, 0.12, 1]; R.n = [-1, 0.1, -0.35]; f.r.head = [0.05, -0.05, f.r.head[2]!]; }
  else if (pose === 'phone') {
    const tap = max(0, sin(t * 9)) * ss(0.2, 0.7, sin(t * 0.9)); f.r.neck = [0.12, 0, 0]; f.r.head = [0.16, -0.07, 0.05 + sin(t * 0.7) * 0.02]; R.h = [0.088, 0.812, 0.208]; R.e = [0.9, -0.9, -0.2]; R.f = [-0.45, 0.80, 0.35]; R.n = [-0.25, 0.45, -1];
    if (!seated) { L.h = [0.085, 0.745, 0.150 + tap * 0.004]; L.e = [1, -0.6, -0.2]; L.f = [-1, 0.05, 0.1]; L.n = [0, 0.4, -1]; }
  } else if (pose === 'work') {
    f.r.neck = [0.08, 0, 0]; f.r.head = [0.12 + sin(t * 0.8) * 0.03, sin(t * 0.6) * 0.16, 0.02]; f.r.spine = [0.05, 0, 0];
    f.arm.forEach((q, i) => { const y = seated ? 0.735 : 0.70; const b = t * 8.5 + i * 2; const p = max(0, sin(b)) * 0.016; q.h = [0.105 + sin(t * 2.3 + i) * 0.014, y + p, 0.238 + cos(t * 1.9 + i * 2) * 0.010]; q.e = [1, -0.6, -0.5]; q.f = [-0.35, -0.12 - p * 6, 1]; q.n = [0, -1, 0]; });
  } else if (pose === 'laugh') {
    const h = sin(since * 15) * (0.6 + 0.4 * sin(since * 2.4)); f.shut = since > 0.12; f.r.spine = [-0.05, 0, 0]; f.r.chest = [-0.06 + h * 0.018, 0, 0.03]; f.r.neck = [-0.04, 0, 0]; f.r.head = [-0.10 + h * 0.03, 0.06, 0.10]; if (!seated) f.hip[1]! += h * 0.004;
    R.h = [0.070, 0.955 + h * 0.004, 0.195]; R.e = [1, -0.9, 0]; R.f = [-0.55, 0.95, 0.0]; R.n = [-0.1, 0, -1]; L.h = [0.045, 0.70 + h * 0.003, 0.170]; L.e = [1, -0.3, 0.1]; L.f = [-1, 0.02, 0.15]; L.n = [0, 0, -1];
  }
  else if (pose === 'model') {
    const br = sin(t * 1.9); f.hip = [0, 0, 0]; f.r.hips = [0, 0, 0]; f.r.spine = [0, 0, 0]; f.r.neck = [0, 0, 0]; f.r.chest = [-0.006 * br, 0, 0]; f.leg.forEach((l) => { l.p = [0, 0, 0]; l.r = [0, 0]; });
    R.h = [-0.046 + bulk * 0.4, 0.722, 0.163 + bulk * 1.1]; R.e = [1, -0.9, -0.12]; R.f = [-1, 0.06, -0.34]; R.n = [0.34, -0.1, -1]; L.h = [0.196 + bulk * 1.1, 0.602, 0.040]; L.e = [0.4, 0, -1]; L.f = [-0.10, -1, 0.22]; L.n = [-1, 0, 0.10]; return;
  }
  if (bulk) for (const q of f.arm) if (q.h[1]! < 0.72 && q.h[0]! > 0.15) q.h[0]! += bulk; else if (q.h[2]! > 0.12) q.h[2]! += bulk * 0.7;
}
