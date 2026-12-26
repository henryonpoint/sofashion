/** Small helpers for her furniture (pieces-build.ts): outlines seen from above or from the front, and the parts made from them. No three, no React. */
import type { Dye, Part, Vec3 } from './types';
export type Pts = number[][];
const { PI, sin, cos, abs, min, max, hypot, round } = Math;
// ---------- Outlines ----------
/** Rounds every sharp corner of an outline. Gentle bends stay as they are. */
export function soft(p: Pts, r: number, n = 3): Pts {
  const out: Pts = []; const L = p.length;
  p.forEach((b, i) => { const a = p[(i + L - 1) % L]!; const c = p[(i + 1) % L]!; const u = [a[0]! - b[0]!, a[1]! - b[1]!]; const v = [c[0]! - b[0]!, c[1]! - b[1]!]; const lu = hypot(u[0]!, u[1]!); const lv = hypot(v[0]!, v[1]!); const k = (u[0]! * v[0]! + u[1]! * v[1]!) / (lu * lv || 1); const w = Math.acos(max(-1, min(1, k)));
    if (w > 2.6 || r <= 0) { out.push(b); return; } const t = min(r / Math.tan(w / 2), lu * 0.48, lv * 0.48); const A = [b[0]! + u[0]! / lu * t, b[1]! + u[1]! / lu * t]; const C = [b[0]! + v[0]! / lv * t, b[1]! + v[1]! / lv * t];
    for (let j = 0; j <= n; j++) { const s = j / n; const x = (1 - s) ** 2 * A[0]! + 2 * s * (1 - s) * b[0]! + s * s * C[0]!; const y = (1 - s) ** 2 * A[1]! + 2 * s * (1 - s) * b[1]! + s * s * C[1]!; out.push([x, y]); } });
  return out;
}
export const rect = (w: number, d: number, r = 0.02, n = 2, x = 0, z = 0): Pts => soft([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], min(r, w * 0.45, d * 0.45), n);
/** `e` 2 is an ellipse, 4 a soft square. */
export const oval = (w: number, d: number, n = 24, e = 2): Pts => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * PI * 2; const c = cos(a); const s = sin(a); return [Math.sign(c) * abs(c) ** (2 / e) * w / 2, Math.sign(s) * abs(s) ** (2 / e) * d / 2]; });
export const pill = (w: number, d: number, n = 6): Pts => { const r = d / 2; const x = w / 2 - r; const f = (k: number, a: number): Pts => Array.from({ length: n + 1 }, (_, i) => { const q = a + i / n * PI; return [k * x + cos(q) * r, sin(q) * r]; }); return w < d ? pill(d, w, n).map(([a, b]) => [-b!, a!]) : [...f(1, -PI / 2), ...f(-1, PI / 2)]; };
const fit = (p: Pts, w: number, d: number): Pts => { const xs = p.map((q) => q[0]!); const zs = p.map((q) => q[1]!); const [x0, x1, z0, z1] = [min(...xs), max(...xs), min(...zs), max(...zs)]; return p.map((q) => [((q[0]! - x0) / (x1 - x0) - 0.5) * w, ((q[1]! - z0) / (z1 - z0) - 0.5) * d]); };
export const round0 = (n: number, f: (a: number) => number): Pts => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; const r = f(a); return [cos(a) * r, sin(a) * r]; });
export const pebble = (w: number, d: number, n = 28): Pts => fit(round0(n, (a) => 1 + 0.09 * cos(2 * a + 0.7) + 0.075 * cos(3 * a + 1.2)), w, d);
export const bean = (w: number, d: number, n = 30): Pts => fit(round0(n, (a) => 1 - 0.34 * Math.exp(-(((a - PI * 0.5) / 0.62) ** 2)) + 0.05 * cos(a)), w, d);
/** Little bows all the way round. */
export const scallop = (w: number, d: number, k = 12, n = 5, deep = 0.09): Pts => fit(round0(k * n, (a) => 1 - deep + deep * abs(sin(a * k / 2)) ** 0.8), w, d);
export const flower = (w: number, d: number, k = 6): Pts => fit(round0(k * 7, (a) => 0.72 + 0.28 * abs(sin(a * k / 2)) ** 0.75), w, d);
/** A rectangle with bows along its sides. */
export const lace = (w: number, d: number, s = 0.16, n = 4): Pts => { const out: Pts = []; const kx = max(2, round(w / s)); const kz = max(2, round(d / s)); const go = (x0: number, z0: number, dx: number, dz: number, k: number, L: number): void => { const r = L / k / 2; for (let i = 0; i < k; i++) for (let j = 0; j < n; j++) { const t = j / n; const o = sin(t * PI) * r * 0.75; const u = (i + t) * r * 2; out.push([x0 + dx * u + dz * o, z0 + dz * u - dx * o]); } }; const m = s * 0.36; const W = w - m * 2; const E = d - m * 2; go(-W / 2, -E / 2, 1, 0, kx, W); go(W / 2, -E / 2, 0, 1, kz, E); go(W / 2, E / 2, -1, 0, kx, W); go(-W / 2, E / 2, 0, -1, kz, E); return out; };
/** Standing outlines: x to the side, y up from 0. */
export const archway = (w: number, h: number, n = 10, k = 1): Pts => { const r = w / 2; const up = min(r * k, h * 0.9); return [[-r, 0], [r, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI; return [cos(a) * r, h - up + sin(a) * up]; })]; };
export const lift = (p: Pts, y: number): Pts => p.map((q) => [q[0]!, q[1]! + y]);
export const scale = (p: Pts, k: number, kz = k): Pts => p.map((q) => [q[0]! * k, q[1]! * kz, ...q.slice(2)]);
/** Moves an outline in (or out) by the same amount everywhere. */
export const inset = (p: Pts, t: number): Pts => { const xs = p.map((q) => abs(q[0]!)); const zs = p.map((q) => abs(q[1]!)); const w = max(...xs); const d = max(...zs); return p.map((q) => [q[0]! * (1 - t / w), q[1]! * (1 - t / d)]); };
export const spanOf = (p: Pts): [number, number] => { const xs = p.map((q) => q[0]!); const zs = p.map((q) => q[1]!); return [max(...xs) - min(...xs), max(...zs) - min(...zs)]; };
/** Even steps along a line or, closed, round an outline. */
export function steps(p: Pts, n: number, closed = false): Pts { const l = closed ? [...p, p[0]!] : p; const at = [0]; for (let i = 1; i < l.length; i++) at.push(at[i - 1]! + hypot(l[i]![0]! - l[i - 1]![0]!, l[i]![1]! - l[i - 1]![1]!)); const T = at.at(-1)!; const out: Pts = []; let j = 1; const m = closed ? n : n - 1; for (let i = 0; i < n; i++) { const s = i / m * T; while (j < l.length - 1 && at[j]! < s) j++; const k = (s - at[j - 1]!) / (at[j]! - at[j - 1]! || 1); out.push([l[j - 1]![0]! + (l[j]![0]! - l[j - 1]![0]!) * k, l[j - 1]![1]! + (l[j]![1]! - l[j - 1]![1]!) * k]); } return out; }
export const lengthOf = (p: Pts, closed = false): number => { let s = 0; for (let i = closed ? 0 : 1; i < p.length; i++) { const a = p[(i + p.length - 1) % p.length]!; s += hypot(p[i]![0]! - a[0]!, p[i]![1]! - a[1]!); } return s; };
/** More corners along long straight sides, so a plump top is smooth. */
export const even = (p: Pts): Pts => { const m = lengthOf(p, true) / 11; return p.flatMap((q, i) => { const r = p[(i + 1) % p.length]!; const n = max(1, round(hypot(r[0]! - q[0]!, r[1]! - q[1]!) / m)); return Array.from({ length: n }, (_, j) => [q[0]! + (r[0]! - q[0]!) * j / n, q[1]! + (r[1]! - q[1]!) * j / n]); }); };
/** To the left of the way the line goes: inside, for an outline against the clock. */
export const sides = (p: Pts, closed = false): Pts => p.map((_, i) => { const L = p.length; const a = p[closed ? (i + L - 1) % L : max(0, i - 1)]!; const b = p[closed ? (i + 1) % L : min(L - 1, i + 1)]!; const l = hypot(b[0]! - a[0]!, b[1]! - a[1]!) || 1; return [-(b[1]! - a[1]!) / l, (b[0]! - a[0]!) / l]; });
/** Folds or ribs all round. */
export const ripple = (p: Pts, n: number, amp: number): Pts => { const q = steps(p, n * 2, true); const s = sides(q, true); return q.map((v, i) => { const o = i % 2 ? amp : -amp; return [v[0]! + s[i]![0]! * o, v[1]! + s[i]![1]! * o]; }); };
/** A wall along a line, `t` thick towards its left, with round ends. `h`: how much lower or higher its top is, 0…1 along the line. `ribs`: bows on the inside. */
export function band(line: Pts, t: number, o: { h?: (s: number) => number; ribs?: number; n?: number } = {}): Pts {
  const n = o.ribs ? o.ribs * 3 + 1 : o.n ?? 15; const out = steps(line, o.ribs ? 13 : n); const inn = steps(line, n); const si = sides(inn); const h = o.h ?? ((): number => 0); const res: Pts = out.map((q, i) => [q[0]!, q[1]!, h(i / (out.length - 1))]); const end = (q: number[], s: number[], back: number, k: number): number[] => { const f = [-s[1]! * back, s[0]! * back]; return [q[0]! + s[0]! * t / 2 - f[0]! * t * 0.34, q[1]! + s[1]! * t / 2 - f[1]! * t * 0.34, h(k)]; };
  res.push(end(out.at(-1)!, sides(out).at(-1)!, 1, 1)); for (let i = n - 1; i >= 0; i--) { const s = i / (n - 1); const deep = o.ribs ? t * (0.72 + 0.34 * abs(sin(s * o.ribs * PI)) ** 0.7) : t; res.push([inn[i]![0]! + si[i]![0]! * deep, inn[i]![1]! + si[i]![1]! * deep, h(s)]); } res.push(end(out[0]!, sides(out)[0]!, -1, 0)); return res;
}
// ---------- Cutting, for patterns on rugs ----------
/** The part of `p` where a·x + b·z ≤ c. */
export function cut(p: Pts, a: number, b: number, c: number): Pts { const out: Pts = []; p.forEach((q, i) => { const r = p[(i + 1) % p.length]!; const u = a * q[0]! + b * q[1]! - c; const v = a * r[0]! + b * r[1]! - c; if (u <= 0) out.push(q); if ((u < 0 && v > 0) || (u > 0 && v < 0)) { const k = u / (u - v); out.push([q[0]! + (r[0]! - q[0]!) * k, q[1]! + (r[1]! - q[1]!) * k]); } }); return out.length > 2 ? out : []; }
/** The part of `p` inside a shape without dents. */
export const within = (p: Pts, blob: Pts): Pts => { let l = p; for (let i = 0; i < blob.length && l.length; i++) { const a = blob[i]!; const b = blob[(i + 1) % blob.length]!; const nx = b[1]! - a[1]!; const nz = -(b[0]! - a[0]!); l = cut(l, nx, nz, nx * a[0]! + nz * a[1]!); } return l; };

// ---------- Parts ----------
const WOOD = { x: 'woodx', y: 'woody', z: 'woodz' } as const; type Grain = keyof typeof WOOD; type More = Partial<Part>;
/** Collects parts. The first number of each call says which of her materials it is made of. */
export class Kit {
  parts: Part[] = []; constructor(readonly dye: readonly Dye[], /** Moves everything along z. */ public dz = 0) {}
  look(i: number, g: Grain = 'x'): Pick<Part, 'c' | 'f' | 'k' | 'c2'> { const q = this.dye[i]!; const f = q.f === 'wood' ? WOOD[g] : q.f === 'plain' ? undefined : q.f; return { c: 'abcd'[i]!, ...(f ? { f: f as Part['f'] } : {}), ...(q.k ? { k: q.k, ...(q.c2 ? { c2: q.c2 } : {}) } : {}) }; }
  hard(i: number): boolean { return ['metal', 'gloss', 'marble', 'travertine', 'wood', 'tile'].includes(this.dye[i]!.f ?? ''); }
  add(i: number, p: Omit<Part, 'c'> & { c?: string }, g?: Grain): void { const at: Vec3 = [p.p?.[0] ?? 0, p.p?.[1] ?? 0, (p.p?.[2] ?? 0) + this.dz]; const { c, ...rest } = p; this.parts.push({ ...(c ? { c } : this.look(i, g)), ...rest, p: at, d: p.d.map((v) => round(v * 1e4) / 1e4) } as Part); }
  /** An outline pulled up `h` high. */
  loft(i: number, pts: Pts, h: number, at: Vec3, o: More = {}, g?: Grain): void { if (pts.length < 3) return; const [w, d] = spanOf(pts); this.add(i, { s: 'puff', shape: 'loft', d: [w, h, d], pts, p: at, ...o }, g); }
  /** A wall made with `band`, whose first side has `side` corners. */
  wall(i: number, pts: Pts, side: number, h: number, at: Vec3, o: More = {}): void { this.loft(i, pts, h, at, { tip: 2, len: side, ...o }); }
  /** An outline that stands, `t` thick, its middle at `at`. */
  up(i: number, pts: Pts, t: number, at: Vec3, o: More = {}, g?: Grain): void { const [w, h] = spanOf(pts); this.add(i, { s: 'puff', shape: 'loft', tip: 1, d: [w, h, t], pts, p: at, ...o }, g); }
  /** A plain bar with a thin soft edge. */
  bar(i: number, w: number, h: number, d: number, at: Vec3, o: More = {}): void { this.loft(i, rect(w, d, 0), h, at, { r: min(0.005, h * 0.3), n: 1, ...o }, h > w && h > d ? 'y' : d > w ? 'z' : 'x'); }
  quilt(i: number, w: number, h: number, t: number, at: Vec3, o: More = {}): void { this.add(i, { s: 'puff', shape: 'quilt', d: [w, h, t], p: at, ...o }); }
  post(i: number, top: number, h: number, foot: number, at: Vec3, o: More = {}): void { this.add(i, { s: 'puff', shape: 'post', d: [top, h, foot], p: at, ...o }, 'y'); }
  rim(i: number, pts: Pts, h: number, t: number, at: Vec3, o: More = {}): void { const [w, d] = spanOf(pts); this.add(i, { s: 'puff', shape: 'rim', d: [w, h, d, t], pts, p: at, ...o }); }
  stand(i: number, pts: Pts, thick: number, t: number, at: Vec3, o: More = {}): void { const [w, h] = spanOf(pts); this.add(i, { s: 'puff', shape: 'rim', tip: 1, d: [w, h, thick, t], pts, p: at, ...o }); }
  turn(i: number, pts: Pts, n: number, at: Vec3, o: More = {}): void { let a = 0; for (let j = 1; j < pts.length; j++) a += pts[j - 1]![0]! * pts[j]![1]! - pts[j]![0]! * pts[j - 1]![1]!; if (a < 0) pts = [...pts].reverse(); this.add(i, { s: 'lathe', d: [n], pts, p: at, ...o }, 'y'); }
  tube(i: number, r: number, pts: Pts, at: Vec3 = [0, 0, 0], o: More = {}): void { this.add(i, { s: 'tube', d: [r], pts, p: at, n: 2, ...o }, 'y'); }
  ball(i: number, r: number, at: Vec3, n = 8, o: More = {}): void { this.add(i, { s: 'ball', d: [r, r, r], p: at, n, ...o }); }
}
