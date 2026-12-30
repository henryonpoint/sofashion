import type { Arm, Frame } from '../../view/poses';
import { reset } from '../../view/poses';

/**
 * How people dance at Prism. Every move is a function of the beat, never of the clock, so everybody is always in time.
 * `b` counts beats since the move began on a bar; the weight lands ON the beat. Sides are [left, right], x is outward.
 */
export interface Move { id: string; /** How long one round takes, in beats. */ len: number; /** The beat on which it looks most like itself, for its picture. */ pic: number; /** What the simple people do who dance along (see crowd.ts). */ far: number; /** Turns her on the spot: how far round she is at beat b, in turns. */ turn?: (b: number) => number; pose: (f: Frame, b: number) => void }

const { sin, cos, abs, max, min, PI } = Math; const clamp = (x: number): number => min(1, max(0, x));
const ss = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mod = (a: number, n: number): number => ((a % n) + n) % n;
/** 1 on the beat, 0 between beats. */
const down = (b: number): number => 0.5 + 0.5 * cos(b * 2 * PI);
/** Goes from one side to the other and rests there: 1 on even beats, -1 on odd ones. */
const sway = (b: number): number => { const c = cos(b * PI); return Math.tanh(1.7 * c) / 0.9354; };
/** A row of values, one for every beat, with a quick start and a soft landing right on the beat. `soft`: how much of the beat the way takes. */
const keys = (l: readonly number[], b: number, soft = 0.55): number => { const n = l.length; const i = Math.floor(b); const u = b - i; const a = l[mod(i, n)]!; const c = l[mod(i + 1, n)]!; const t = clamp((u - (1 - soft)) / soft); return a + (c - a) * (1 - (1 - t) * (1 - t) * (1 - t * 0.4)); };
const mix3 = (a: readonly number[], b: readonly number[], k: number): number[] => a.map((x, i) => x + (b[i]! - x) * k);

/** Knees give way on the beat; `low` how deep, `s` weight to a side. */
const base = (f: Frame, k: number, s = 0, low = 0.05): void => {
  f.hip = [0.052 * s, -0.018 - low * k, -0.012 * k]; f.r.hips = [0.05 * k, 0.05 * s, 0.09 * s]; f.r.spine = [-0.02, -0.03 * s, -0.08 * s]; f.r.chest = [0.02 - 0.03 * k, -0.06 * s, -0.06 * s]; f.r.neck = [0, 0, 0]; f.r.head = [-0.03 + 0.09 * k, 0.03 * s, 0.05 * s];
  f.leg.forEach((l, i) => { const on = max(0, i ? s : -s); l.p = [0.045, 0.020 * on, 0]; l.r = [0.26 * on, 0.16]; l.k = [0.32, 0, 1]; });
};
type V = readonly [number, number, number];
const arm = (a: Arm, h: V, e: V, f: V, n: V, lift = 0): void => { a.h = [...h]; a.e = [...e]; a.f = [...f]; a.n = [...n]; a.lift = lift; };
/** Hands where they often are. */
const UP: V = [0.325, 1.245, 0.05]; const HIP: V = [0.178, 0.628, 0.045];
const upArm = (a: Arm, x = 0, y = 0, z = 0): void => arm(a, [UP[0] + x, UP[1] + y, UP[2] + z], [1, -0.5, 0], [0.22 + x * 2, 1, 0.05], [-0.1, 0, 1], 0.05);
const hipArm = (a: Arm): void => arm(a, HIP, [1, 0, -0.35], [-0.72, -0.25, 0.55], [-0.75, 0, -0.55]);
/** A loose fist in front of the body, elbow out. */
const box = (a: Arm, x: number, y: number, z: number): void => arm(a, [x, y, z], [1, -0.55, -0.35], [-0.45, 0.45, 0.8], [-0.75, -0.45, 0.1]);
/** A leg that lifts: how high the foot, how far out and in front; the toes point down. */
const step = (f: Frame, i: number, x: number, y: number, z: number, toe = 0.35): void => { const l = f.leg[i]!; l.p = [x, y, z]; l.r = [toe * min(1, y * 8), 0.14]; l.k = [0.3, 0.2, 1]; };

export const MOVES: readonly Move[] = [
  // Step to the side and clap.
  { id: 'step', len: 4, pic: 1, far: 5, pose: (f, b) => {
    const s = keys([1, 1, -1, -1], b, 0.6); const k = down(b); base(f, k, s, 0.045); f.hip[0] = 0.115 * s; const t = keys([0, 1, 0, 1], b, 0.4); // feet: out on 1, together on 2
    const lead = s > 0 ? 0 : 1; const close = 1 - lead; const air = sin(clamp(mod(b, 1) * 1.6 - 0.6) * PI); f.leg[lead]!.p = [0.115 * abs(s) + 0.03, 0, 0]; step(f, close, 0.13 - 0.20 * abs(s) * t, 0.045 * air, -0.01);
    const c = keys([0, 1, 0, 1], b, 0.5); f.arm.forEach((a) => arm(a, mix3([0.40, 0.90, 0.17], [0.018, 0.955, 0.215], c) as unknown as V, [1, -0.6, -0.4], [0.55 - 0.8 * c, 0.85, 0.35], [-1, 0.05, 0.15 * (1 - c)])); f.r.head = [-0.05 + 0.08 * k, 0.10 * s, 0.09 * s];
  } },
  // Both arms high, bouncing, swaying from side to side.
  { id: 'hands', len: 4, pic: 1, far: 3, pose: (f, b) => { const s = sway(b / 2); const k = down(b); base(f, k, s * 0.9, 0.06); f.arm.forEach((a, i) => { const d = i ? 1 : -1; upArm(a, -0.07 * s * d, -0.045 * k, 0); a.f = [0.2 - 0.35 * s * d, 1, 0.1]; }); f.r.chest = [-0.06, 0, -0.13 * s]; f.r.spine = [-0.03, 0, -0.09 * s]; f.r.head = [-0.12 + 0.08 * k, 0, 0.13 * s]; } },
  // One finger to the lights, one hand on the hip, and across.
  { id: 'disco', len: 4, pic: 0, far: 2, pose: (f, b) => {
    const u = keys([1, 0, 1, 0], b, 0.62); const k = down(b); const s = u * 2 - 1; base(f, k * 0.7, -s * 0.9, 0.05); hipArm(f.arm[0]); arm(f.arm[1], mix3([-0.155, 0.655, 0.165], [0.405, 1.185, 0.075], u) as unknown as V, [0.9, -0.5 - 0.3 * u, -0.5 + 0.3 * u], mix3([-0.75, -0.6, 0.2], [0.55, 0.95, 0.05], u) as unknown as V, [-0.2, -0.3, 1 - 0.4 * u], 0.07 * u);
    f.r.chest = [0.10 - 0.18 * u, 0.26 - 0.44 * u, 0.07 - 0.17 * u]; f.r.spine = [0.05 - 0.07 * u, 0.12 - 0.2 * u, 0.04 - 0.08 * u]; f.r.head = [0.0 - 0.18 * u, -0.10 - 0.16 * u, 0.02]; f.leg[1]!.p = [0.095, 0, 0.02]; f.leg[0]!.p = [0.07, 0.03 * u, -0.01]; f.leg[0]!.r = [0.38 * u, 0.3];
  } },
  // A wave that runs from one hand through her shoulders to the other.
  { id: 'wave', len: 4, pic: 1, far: 3, pose: (f, b) => {
    const c = b / 4; const at = (x: number): number => sin((c * 2 - x) * PI * 2); base(f, 0.5 + 0.5 * at(0.5), 0.35 * at(0.5), 0.03); const R = f.arm[1]; const L = f.arm[0];
    const h = (x: number): number => 0.075 * at(x); arm(R, [0.490, 0.955 + h(0.05), 0.03], [0.2, -1 + 1.7 * at(0.17), -0.35], [1, 0.75 * at(-0.06), 0.05], [-0.4 * at(-0.06), -1, 0.1], 0.05 * at(0.28)); arm(L, [0.490, 0.955 + h(0.95), 0.03], [0.2, -1 + 1.7 * at(0.83), -0.35], [1, 0.75 * at(1.06), 0.05], [-0.4 * at(1.06), -1, 0.1], 0.05 * at(0.72));
    f.r.chest = [0.02, 0, 0.13 * at(0.42)]; f.r.spine = [0, 0, -0.07 * at(0.5)]; f.r.neck = [0, 0, -0.06 * at(0.5)]; f.r.head = [-0.02, 0.30 * cos(c * PI * 2 * 1 - 0.6), 0.10 * at(0.55)];
  } },
  // Stiff arms that swing down, and small stops.
  { id: 'robot', len: 8, pic: 3, far: 4, pose: (f, b) => {
    const q = (l: readonly number[]): number => keys(l, b, 0.26); const r = q([1, 1, 0, 0, -1, -1, 0, 0]); base(f, 0.25, 0.0, 0.03); f.r.hips = [0, 0.12 * r, 0]; f.r.spine = [0.02, 0.12 * r, 0]; f.r.chest = [0.02, 0.20 * r, 0]; f.r.head = [q([0, 0.05, 0, 0.12, 0, 0.05, 0, 0.12]), q([-0.35, 0.35, 0.35, 0, 0.35, -0.35, -0.35, 0]), 0]; f.leg.forEach((l) => { l.p = [0.055, 0, 0]; });
    f.arm.forEach((a, i) => { const v = q(i ? [1, 0, 0, 1, 1, 0.5, 0.5, 0] : [0, 1, 0.5, 0.5, 0, 0, 1, 1]); const w = abs(v - 0.5) < 0.5 ? 1 : 0; void w; const t = (v - 0.5) * PI; arm(a, [0.335, 0.895 + 0.178 * sin(t), 0.06 + 0.135 * cos(t)], [0.25, 0.05, -1], [0.02, sin(t), 0.25 + cos(t)], [-1, 0, 0.1], 0.06); });
  } },
  // Running on the spot, the feet sliding back.
  { id: 'run', len: 2, pic: 0.5, far: 0, pose: (f, b) => {
    const k = down(b); const s = sway(b); base(f, k, 0, 0.05); f.hip[1]! += 0.016 * (1 - k); f.hip[2] = -0.02; f.r.hips = [0.10, 0.10 * s, 0]; f.r.spine = [0.06, -0.08 * s, 0]; f.r.chest = [0.05, -0.14 * s, 0]; f.r.head = [-0.08 + 0.09 * k, 0.06 * s, 0.04 * s];
    f.leg.forEach((_, i) => { const u = mod(b + (i ? 1 : 0), 2) / 2; const up = u < 0.5 ? sin(u * 2 * PI) : 0; const z = u < 0.5 ? -0.15 + 0.27 * ss(0.05, 0.5, u) : 0.12 - 0.27 * (u - 0.5) * 2; step(f, i, 0.012, 0.155 * up, z + 0.06 * up, 0.5); });
    f.arm.forEach((a, i) => { const v = i ? s : -s; box(a, 0.19, 0.80 + 0.055 * v, 0.17 + 0.055 * v); });
  } },
  // Little kicks to the front, first one leg, then the other.
  { id: 'kick', len: 4, pic: 1, far: 0, pose: (f, b) => {
    const k = down(b + 0.5); const i = mod(b, 4) < 2 ? 1 : 0; const u = mod(b, 2); const out = ss(0.35, 1, u) * (1 - ss(1.15, 1.9, u)); base(f, 1 - out * 0.8, 0, 0.035); const d = i ? 1 : -1; f.hip = [0.075 * d * ss(0, 0.5, u) * (1 - ss(1.5, 2, u)), -0.03 + 0.012 * k, -0.02]; f.r.hips = [-0.06 * out, -0.10 * d * out, 0.03 * d]; f.r.spine = [-0.02 * out, 0.08 * d * out, 0]; f.r.chest = [-0.05 * out, 0.16 * d * out, 0.03 * d]; f.r.head = [0.03, -0.06 * d, -0.08 * d * out];
    const l = f.leg[i]!; l.p = [0.0, 0.05 + 0.19 * out + 0.05 * sin(clamp(u * 2) * PI), 0.31 * out - 0.05 * sin(clamp(u * 2) * PI)]; l.k = [0.2, 0.6, 1]; l.r = [-0.25 * out, 0.05]; l.free = false;
    f.arm.forEach((a, j) => { const v = j === i ? -out : out; arm(a, [0.27 - 0.05 * v, 0.80 + 0.20 * max(0, v), 0.07 + 0.16 * v], [0.8, -0.3, -0.8], [0.05, 0.25 + 0.4 * v, 1], [-1, 0, 0.1]); });
  } },
  // Rolling the forearms around each other, down and up again.
  { id: 'roll', len: 8, pic: 4, far: 5, pose: (f, b) => {
    const low = 0.5 - 0.5 * cos(b / 8 * 2 * PI); const s = keys([1, 1, -1, -1], b, 0.7); const k = down(b); base(f, k, s * 0.7, 0.04); f.hip[1]! -= 0.075 * low; f.hip[2] = -0.045 * low; f.r.hips = [0.10 + 0.16 * low, 0, 0.06 * s]; f.r.spine = [0.03 + 0.05 * low, 0.05 * s, -0.05 * s]; f.r.chest = [0, 0.12 * s, -0.06 * s]; f.r.head = [-0.10 * low + 0.05 * k, 0.10 * s, 0.10 * s]; f.leg.forEach((l) => { l.p = [0.085, 0, 0]; l.r = [0, 0.28]; l.k = [0.5, 0, 1]; });
    f.arm.forEach((a, i) => { const t = b * PI * 2 + (i ? PI : 0); arm(a, [0.012, 0.865 + 0.068 * sin(t), 0.225 + 0.050 * cos(t)], [1, -0.35, 0.05], [-1, 0.05, 0.1], [0.05, -0.2, -1]); });
  } },
  // Knees and elbows to the other side: twisting low and high.
  { id: 'twist', len: 8, pic: 0, far: 4, pose: (f, b) => {
    const s = sway(b); const low = 0.5 - 0.5 * cos(b / 8 * 2 * PI); f.hip = [0.02 * s, -0.045 - 0.085 * low, -0.03 * low]; f.r.hips = [0.06 + 0.10 * low, 0.42 * s, 0.03 * s]; f.r.spine = [0, -0.28 * s, 0]; f.r.chest = [-0.03, -0.42 * s, -0.05 * s]; f.r.head = [-0.06, 0.24 * s, 0.07 * s];
    f.leg.forEach((l, i) => { const d = i ? 1 : -1; l.p = [0.045, 0.014, 0.018 * s * d]; l.r = [0.20, 0.10 - 0.55 * s * d]; l.k = [0.20 - 0.55 * s * d, 0, 1]; });
    f.arm.forEach((a, i) => { const v = (i ? s : -s); box(a, 0.235, 0.815 + 0.03 * v, 0.165 - 0.07 * v); });
  } },
  // Hopping with the legs opening and closing, the arms going up like wings.
  { id: 'star', len: 2, pic: 1, far: 6, pose: (f, b) => {
    const o = 0.5 - 0.5 * cos((b) * PI); const u = mod(b, 1); const air = 4 * u * (1 - u); const k = max(0, 1 - air * 3); f.lift = 0.10 * air; f.hip = [0, 0.095 * air - 0.05 * k, 0]; f.r.hips = [0.03, 0, 0]; f.r.chest = [-0.06 * o, 0, 0]; f.r.head = [-0.12 * o + 0.05 * k, 0, 0]; f.leg.forEach((l) => { l.p = [0.02 + 0.135 * o, 0.085 * air, 0]; l.r = [0.55 * air, 0.12]; l.k = [0.35 + 0.3 * o, 0, 1]; });
    f.arm.forEach((a) => { const t = -1.25 + 2.35 * o; arm(a, [0.135 + 0.345 * cos(t), 0.905 + 0.345 * sin(t), 0.055], [0.3, -0.6, -0.5], [cos(t), sin(t), 0.1], [0.3 * o, -0.2, 1 - 0.5 * o], 0.08 * o); });
  } },
  // Gliding to the side on one heel and one toe, arms like the air.
  { id: 'glide', len: 4, pic: 1, far: 5, pose: (f, b) => {
    const s = keys([0, 1, 0, -1], b, 0.9); const w = sin(b * PI); base(f, 0.35, 0, 0.03); f.hip = [0.15 * s, -0.035, 0]; f.r.hips = [0.02, 0.10 * s, -0.05 * s]; f.r.spine = [0, 0, 0.07 * s]; f.r.chest = [-0.02, -0.12 * s, 0.10 * s]; f.r.head = [0.02, 0.30 * s, -0.06 * s];
    f.leg.forEach((l, i) => { const d = i ? 1 : -1; const e = max(0, w * d); l.p = [0.055 + 0.15 * s * -d * 1, 0.022 * e, 0.02 * d]; l.r = [0.36 * e, 0.12 + 0.35 * max(0, -w * d)]; l.k = [0.3 + 0.2 * e, 0, 1]; });
    f.arm.forEach((a, i) => { const d = i ? 1 : -1; const v = s * d; arm(a, [0.415 - 0.03 * v, 0.80 - 0.10 * v, 0.10], [0.5, -0.7 + 0.2 * v, -0.6], [0.9, 0.15 - 0.45 * v, 0.35], [-0.1, -1, 0.1], 0.02); });
  } },
  // Shoulders up and down, one after the other, hands in front.
  { id: 'shoulder', len: 4, pic: 0, far: 1, pose: (f, b) => {
    const s = sway(b); const t = sway(b / 2); const k = down(b); base(f, k, t * 0.7, 0.045); f.r.chest = [0.03, 0.20 * s, 0.13 * s]; f.r.spine = [0.02, 0.05 * s, 0.04 * s - 0.05 * t]; f.r.neck = [0, -0.10 * s, -0.07 * s]; f.r.head = [0.02 + 0.06 * k, -0.08 * s, -0.09 * s + 0.09 * t];
    f.arm.forEach((a, i) => { const v = i ? s : -s; arm(a, [0.225, 0.76 + 0.05 * v, 0.185 + 0.03 * v], [1, -0.4, -0.5], [-0.1, 0.35 + 0.2 * v, 1], [-0.5, -0.85, 0.2], 0.05 * max(0, v)); });
  } },
  // Arms swinging to one side, hips to the other, very fast looking and quite easy.
  { id: 'swing', len: 4, pic: 0, far: 1, pose: (f, b) => {
    const s = keys([1, -1, 1, -1], b, 0.75); const front = keys([1, 1, 0, 0], b + 0.25, 0.5); base(f, down(b) * 0.7, 0, 0.03); f.hip = [-0.075 * s, -0.022, 0]; f.r.hips = [0, 0, -0.17 * s]; f.r.spine = [0, 0, 0.13 * s]; f.r.chest = [0, 0.05 * s, 0.09 * s]; f.r.head = [0, 0.05 * s, -0.06 * s];
    f.arm.forEach((a, i) => { const d = i ? 1 : -1; const x = 0.10 + 0.235 * s * d; const zf = i ? front : 1 - front; arm(a, [x, 0.655 + 0.03 * abs(s), -0.105 + 0.275 * ss(0.1, 0.9, zf) * 1], [0.8, 0.3, -0.7], [s * d * 0.45, -1, 0.1], [-0.6, 0, -0.5 + zf]); }); f.leg.forEach((l) => { l.p = [0.06, 0, 0]; });
  } },
  // A whole turn on one foot, arms drawn in, and open again at the end.
  { id: 'spin', len: 4, pic: 1.7, far: 4, turn: (b) => { const u = mod(b, 4); return Math.floor(b / 4) + ss(0.7, 2.6, u); }, pose: (f, b) => {
    const u = mod(b, 4); const wind = ss(0, 0.6, u) * (1 - ss(0.7, 1.2, u)); const go = ss(0.7, 1.15, u) * (1 - ss(2.2, 2.75, u)); const end = ss(2.4, 2.95, u) * (1 - ss(3.6, 4, u)); base(f, wind + 0.4 * end * down(b), 0, 0.06); f.hip = [0.03 * go, -0.02 - 0.05 * wind + 0.03 * go - 0.03 * end, 0]; f.lift = 0.02 * go; f.r.chest = [-0.03 - 0.06 * end, -0.35 * wind + 0.15 * go, 0]; f.r.head = [-0.06 * go - 0.12 * end, -0.3 * go + 0.2 * wind, 0.05 * end];
    f.leg[0]!.p = [0.03, 0.03 * go, 0]; f.leg[0]!.r = [0.40 * go, 0.1]; f.leg[1]!.p = [0.045 + 0.06 * end - 0.05 * go, 0.165 * go, 0.05 * go + 0.03 * end]; f.leg[1]!.r = [0.6 * go, 0.15]; f.leg[1]!.k = [0.3 + 0.9 * go, 0.1, 1];
    f.arm.forEach((a, i) => { const open = i ? [0.43, 0.90, 0.10] : [0.40, 0.86, 0.14]; const h0 = mix3([0.26, 0.70, 0.14], open, wind); const h1 = mix3(h0, [0.045, 0.90, 0.175], go); const h = mix3(h1, i ? [0.36, 1.20, 0.05] : [0.42, 0.76, 0.12], end); arm(a, h as unknown as V, [1, -0.6, -0.35], mix3([-0.6 * go + 0.5, 0.3 + 0.3 * go, 0.5], i ? [0.5, 1, 0] : [1, -0.1, 0.3], end) as unknown as V, [-0.6, -0.5, 0.4], 0.06 * end); });
  } },
  // Hands together in a heart, then wide open to everybody.
  { id: 'heart', len: 4, pic: 3, far: 6, pose: (f, b) => {
    const o = keys([0, 0, 1, 1], b, 0.8); const s = sway(b / 2); base(f, down(b) * 0.8, s * 0.8, 0.05); f.r.chest = [-0.05, 0, -0.09 * s]; f.r.head = [-0.08, 0, 0.13 * s]; f.arm.forEach((a) => arm(a, mix3([0.026, 0.915, 0.240], [0.47, 0.99, 0.09], o) as unknown as V, [1, -0.55, -0.3], mix3([-0.55, 0.8, 0.15], [0.85, 0.45, 0.2], o) as unknown as V, mix3([-0.4, -0.5, 0.3], [0, 0.6, 1], o) as unknown as V, 0.06 * o));
  } },
  // Punching the air: the big jump, and a small bounce to get ready for the next. Never two big ones in a row, that is calmer for the eyes.
  { id: 'jump', len: 2, pic: 0.5, far: 3, pose: (f, b) => {
    const u = mod(b, 1); const air = 4 * u * (1 - u) * (mod(b, 2) < 1 ? 1 : 0.16); const k = max(0, 1 - air * 2.6); const s = sway(b); f.lift = 0.20 * air; f.hip = [0, 0.185 * air - 0.075 * k, -0.02 * k]; f.r.hips = [0.10 * k, 0, 0]; f.r.chest = [-0.08 * air + 0.05 * k, 0, 0.04 * s]; f.r.head = [-0.12 * air + 0.06 * k, 0, 0.05 * s]; f.leg.forEach((l, i) => { l.p = [0.05, 0.185 * air + (i ? 0.05 : 0.02) * air, -0.055 * air]; l.r = [0.75 * air, 0.1]; l.k = [0.3, 0.1, 1]; }); upArm(f.arm[0], 0.03, -0.05 - 0.13 * k, 0); upArm(f.arm[1], 0.0, -0.17 * k, 0.04);
  } },
];
export const move = new Map(MOVES.map((m) => [m.id, m]));

const copy = (a: Frame, b: Frame): void => { const v = (q: number[]): number[] => [...q]; a.hip = v(b.hip); a.lift = b.lift; for (const k of ['hips', 'spine', 'chest', 'neck', 'head'] as const) a.r[k] = v(b.r[k]); for (const i of [0, 1] as const) { const [l, m] = [a.leg[i], b.leg[i]]; l.p = v(m.p); l.r = v(m.r); l.k = v(m.k); const [p, q] = [a.arm[i], b.arm[i]]; p.h = v(q.h); p.e = v(q.e); p.f = v(q.f); p.n = v(q.n); p.lift = q.lift ?? 0; } };
const lerp = (a: number[], b: number[], k: number): void => { for (let i = 0; i < a.length; i++) a[i]! += (b[i]! - a[i]!) * k; };
/** b goes over into a: k 0 is a, 1 is b. */
export function blend(a: Frame, b: Frame, k: number): void { lerp(a.hip, b.hip, k); a.lift += (b.lift - a.lift) * k; for (const n of ['hips', 'spine', 'chest', 'neck', 'head'] as const) lerp(a.r[n], b.r[n], k); for (const i of [0, 1] as const) { const [l, m] = [a.leg[i], b.leg[i]]; lerp(l.p, m.p, k); lerp(l.r, m.r, k); lerp(l.k, m.k, k); const [p, q] = [a.arm[i], b.arm[i]]; lerp(p.h, q.h, k); lerp(p.e, q.e, k); lerp(p.f, q.f, k); lerp(p.n, q.n, k); p.lift = (p.lift ?? 0) + ((q.lift ?? 0) - (p.lift ?? 0)) * k; } }
const blank = (): Frame => { const l = (): Frame['leg'][0] => ({ p: [], r: [], k: [], free: false }); const a = (): Arm => ({ h: [], e: [], f: [], n: [] }); return { hip: [], sit: 0, lie: 0, lift: 0, shut: false, r: { hips: [], spine: [], chest: [], neck: [], head: [] }, leg: [l(), l()], arm: [a(), a()] }; };

/** Somebody who dances: which move, since when, and how one flows into the next. Put `tune` on the doll. */
export class Dancer {
  private now: Move | null = null; private from: Move | null = null; private t0 = 0; private f0 = 0; private k = 1; private beat = 0; private last = -1; private old = blank(); /** How strongly she dances: 0 stands still. */ amount = 0; want = 0; /** Late by so many beats, so that nobody moves exactly like the other. */ lag = 0; /** How big the moves are. */ size = 1; private spun = 0; private spinFrom = 0;
  get id(): string { return this.now?.id ?? ''; } get on(): boolean { return this.want > 0; } /** Beats since this move began. */ get since(): number { return this.beat - this.t0; }
  /** Begin a move. It starts on a whole beat, so the feet stay in time. */
  go(id: string): void { const m = move.get(id); if (!m) return; this.want = 1; if (m === this.now && !m.turn) return; if (m === this.now && m.turn && this.since < 2.8) return; this.from = this.now; this.f0 = this.t0; this.now = m; this.t0 = Math.floor(this.beat + 0.35); this.k = this.from ? 0 : 1; this.spinFrom = this.spun; }
  stop(): void { this.want = 0; }
  /** Whole turns since she came, for the way she faces. */
  get turned(): number { return this.spun; }
  step(dt: number, beat: number): void { this.beat = beat - this.lag; const db = this.last < 0 ? 0 : max(0, min(0.5, this.beat - this.last)); this.last = this.beat; this.k = min(1, this.k + db / 0.8); this.amount += (this.want - this.amount) * min(1, dt * 5); if (this.now?.turn) { const u = max(0, this.beat - this.t0); this.spun = this.spinFrom + this.now.turn(min(u, 3.999)); } else this.spun += (Math.round(this.spun) - this.spun) * min(1, dt * 8); }
  /** Overwrites how she stands with the dance. */
  readonly tune = (f: Frame): void => {
    if (!this.now || this.amount < 0.004) return; const o = this.old; copy(o, f); reset(); if (this.from && this.k < 1) { this.from.pose(f, max(0, this.beat - this.f0)); const p = this.mid; copy(p, f); reset(); this.now.pose(f, max(0, this.beat - this.t0)); const e = this.k * this.k * (3 - 2 * this.k); blend(f, p, 1 - e); } else this.now.pose(f, max(0, this.beat - this.t0));
    if (this.size !== 1) { const g = blankStand(this.stand); blend(f, g, 1 - this.size); } if (this.amount < 0.997) blend(f, o, 1 - this.amount);
  };
  private mid = blank(); private stand = blank();
}
/** A little figure in the middle of this move, for its button. Worked out from the pose itself, so it always fits. */
export function figure(m: Move, body: string, legs: string, hair: string): string {
  const f = blank(); const was = reset(); m.pose(was, m.pic); copy(f, was); reset(); const K = 17.5; const P = (x: number, y: number): [number, number] => [16 + x * K, 29.2 - y * K]; const hip = 0.455 + f.hip[1]!; const lean = -(f.r.hips[2]! + f.r.spine[2]! + f.r.chest[2]!) * 0.9; const side = f.hip[0]!; const up = (x: number, y: number): [number, number] => [side + x * cos(lean) + (y - 0.45) * sin(lean), y - x * sin(lean) + f.hip[1]!]; const n = (v: [number, number]): string => v.map((q) => q.toFixed(1)).join(' '); const line = (l: [number, number][], w: number, c: string): string => `<path d="M${l.map((q) => n(P(...q))).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bent = (a: [number, number], b: [number, number], ex: number, ey: number, len: number, z = 0): [number, number][] => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const d = Math.hypot(dx, dy, z) || 0.01; const h = Math.sqrt(max(0, len * len / 4 - d * d / 4)); const px = -dy; const py = dx; const l = Math.hypot(px, py) || 1; const s = px * ex + py * ey > 0 ? 1 : -1; return [a, [(a[0] + b[0]) / 2 + s * px / l * h, (a[1] + b[1]) / 2 + s * py / l * h], b]; };
  const leg = (i: 0 | 1): string => { const d = i ? -1 : 1; const l = f.leg[i]; const to: [number, number] = [(0.078 + l.p[0]!) * d, 0.05 + l.p[1]! + l.p[2]! * 0.12]; const q = bent([side + 0.07 * d, hip], to, d, 0.4, 0.43, l.p[2]!); return line(q, 3.4, legs) + line([to, [to[0] + 0.05 * d, to[1] - 0.012]], 3.3, '#fff6ec'); };
  const limb = (i: 0 | 1): string => { const d = i ? -1 : 1; const a = f.arm[i]; const q = bent(up(0.125 * d, 0.90), up(a.h[0]! * d, a.h[1]!), a.e[0]! * d, a.e[1]!, 0.37, a.h[2]! - 0.03); const p = n(P(...q[2]!)).split(' '); return line(q, 2.7, body) + `<circle cx="${p[0]}" cy="${p[1]}" r="1.75" fill="#ffcfae"/>`; };
  const [hx, hy] = P(...up(-sin(f.r.head[2]!) * 0.1, 1.22)); const front = f.arm.some((a) => a.h[2]! > 0.19 && a.h[0]! < 0.1); const arms = limb(0) + limb(1); const head = `<circle cx="${hx.toFixed(1)}" cy="${(hy - 0.5).toFixed(1)}" r="4.7" fill="${hair}"/><ellipse cx="${hx.toFixed(1)}" cy="${(hy + 0.7).toFixed(1)}" rx="3.7" ry="3.3" fill="#ffcfae"/><circle cx="${(hx - 1.4).toFixed(1)}" cy="${(hy + 0.7).toFixed(1)}" r=".6" fill="#3b2350"/><circle cx="${(hx + 1.4).toFixed(1)}" cy="${(hy + 0.7).toFixed(1)}" r=".6" fill="#3b2350"/>`;
  return `<svg viewBox="0 -1 32 32">${leg(0)}${leg(1)}${front ? '' : arms}${line([[side, hip + 0.05], up(0, 0.84)], 6, body)}${head}${front ? arms : ''}</svg>`;
}
/** Standing straight, as a quieter version of any move. */
const blankStand = (f: Frame): Frame => { f.hip = [0, -0.01, 0]; f.lift = 0; for (const k of ['hips', 'spine', 'chest', 'neck', 'head'] as const) f.r[k] = [0, 0, 0]; for (const l of f.leg) { l.p = [0.03, 0, 0]; l.r = [0, 0.1]; l.k = [0.25, 0, 1]; } for (const a of f.arm) arm(a, [0.225, 0.72, 0.13], [0.9, -0.3, -0.7], [-0.1, -0.2, 1], [-0.9, -0.2, 0]); return f; };

/** What a swipe over the hall means. `turn` is how far round the finger went, in radians. */
export function gesture(dx: number, dy: number, turn: number): string | null { if (Math.abs(turn) > 4.2) return 'spin'; const l = Math.hypot(dx, dy); if (l < 36) return null; if (Math.abs(dx) > Math.abs(dy)) return 'glide'; return dy < 0 ? 'jump' : 'roll'; }
