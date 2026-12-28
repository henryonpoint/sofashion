import type { CarDef } from './cars';
import type { Roads } from './roads';
import type { Spot2 } from './types';

/** `a`: which way it faces, radians, 0 looks towards +z. `v`: speed in m/s, below 0 going back. `steer`: where the front wheels point, -1 right to 1 left. */
export interface CarState { x: number; z: number; a: number; v: number; steer: number }
/** What she wants: `gas` 1 go, 0 roll, -1 stop and go back; `turn` 1 right, -1 left. */
export interface Wish { gas: number; turn: number }
/** How far beside the road she can still drive. Nothing solid may stand closer to a road than this. */
export const VERGE = 3;
/** In town a curb keeps her on the street; elsewhere she can drive a little beside the road. */
const edge = (n: { kind: string }): number => (n.kind === 'town' || n.kind === 'bridge' ? 0.9 : VERGE);
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const angle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** One moment of driving. It is forgiving: the car follows the road a little by itself, slows down on grass, and glides along the edge. Returns how hard it touched the edge, 0 for not at all. */
export function drive(c: CarState, w: Wish, dt: number, def: Pick<CarDef, 'top' | 'zip' | 'turn'>, roads: Roads): number {
  const n = roads.near(c.x, c.z, c.a); const home = roads.def.yards?.find((y) => Math.hypot(c.x - y.at[0], c.z - y.at[1]) < y.r); const yard = !!home; const off = !yard && n.d > n.w; const top = def.top * (off ? 0.55 : 1);
  const want = w.gas > 0 ? top * w.gas : w.gas < 0 ? (c.v > 0.4 ? 0 : -3.4 * -w.gas) : 0; const pull = w.gas < 0 && c.v > 0.4 ? 15 : Math.abs(want) < Math.abs(c.v) ? (w.gas > 0 ? 5 : 3.4) : 6.5 * def.zip; c.v += clamp(want - c.v, -pull * dt, pull * dt);
  c.steer += (clamp(-w.turn, -1, 1) - c.steer) * (1 - Math.exp(-dt * 8)); const s = Math.abs(c.v); const bite = Math.min(1, s / 4) / (1 + s * 0.045);
  c.a += c.steer * bite * 1.9 * def.turn * dt * Math.sign(c.v || 1);
  if (!yard && Math.abs(w.turn) < 0.25 && c.v > 2) { const lane = clamp((n.w * 0.5 - ((c.x - n.x) * -Math.cos(n.a) + (c.z - n.z) * Math.sin(n.a))) * 0.05, -0.16, 0.16); c.a += clamp(angle(n.a - lane - c.a), -0.7, 0.7) * dt * 1.7 * (1 - Math.abs(w.turn) * 4); }
  c.a = angle(c.a); c.x += Math.sin(c.a) * c.v * dt; c.z += Math.cos(c.a) * c.v * dt;
  const q = roads.near(c.x, c.z, c.a); const far = q.d - q.w - edge(q) + 0.8; if (far <= 0 || roads.def.yards?.some((y) => Math.hypot(c.x - y.at[0], c.z - y.at[1]) < y.r)) return 0;
  if (home) { const [x, z] = [c.x - home.at[0], c.z - home.at[1]]; const l = Math.hypot(x, z) || 1; const k = (home.r - 0.05) / l; c.x = home.at[0] + x * k; c.z = home.at[1] + z * k; const out = Math.max(0, (Math.sin(c.a) * x + Math.cos(c.a) * z) / l * Math.sign(c.v)); c.v *= Math.max(0, 1 - dt * 7 * out); return out * s * 0.6; }
  const k = far / (q.d || 1); c.x += (q.x - c.x) * k; c.z += (q.z - c.z) * k; const hit = Math.abs(Math.sin(angle(q.a - c.a))) * s; c.a += angle(q.a - c.a) * Math.min(1, dt * 4); c.v *= Math.max(0, 1 - dt * 3); return hit;
}
/** Follows a line by itself: what she would do now, and how far along it she is. It slows for bends and at the end. */
export function follow(c: CarState, line: readonly Spot2[], at: number, top: number): { wish: Wish; at: number; left: number } {
  let i = at; for (let k = at; k < Math.min(line.length, at + 24); k++) if (Math.hypot(line[k]![0] - c.x, line[k]![1] - c.z) < Math.hypot(line[i]![0] - c.x, line[i]![1] - c.z)) i = k;
  let left = 0; for (let k = i + 1; k < line.length; k++) left += Math.hypot(line[k]![0] - line[k - 1]![0], line[k]![1] - line[k - 1]![1]);
  const see = (m: number): number => { let d = 0; let k = i; while (k < line.length - 1 && d < m) { d += Math.hypot(line[k + 1]![0] - line[k]![0], line[k + 1]![1] - line[k]![1]); k++; } const p = line[k]!; return angle(Math.atan2(p[0] - c.x, p[1] - c.z) - c.a); };
  const v = Math.abs(c.v); const e = see(3.5 + v * 0.45); const bend = Math.abs(see(8 + v * 1.1)); const want = Math.min(top * 0.8, 3.2 + top * Math.max(0, 1 - bend * 1.15), 1.2 + left * 0.55);
  return { wish: { gas: want < v - 1.5 ? (v > 4 ? -0.5 : 0) : want / top, turn: clamp(-e * 1.7, -1, 1) }, at: i, left };
}
