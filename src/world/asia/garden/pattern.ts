/** Her raked gravel, small enough for the save: strokes as points on a grid of 64 by 64, two signs a point, and up to five stones. "a12b3c.d4e5" : strokes with dots between them, stones after a comma. */
export type Dot = [number, number]; export interface Rock { x: number; y: number; k: number }
export interface Sand { lines: Dot[][]; rocks: Rock[] }
const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; export const MOST = 26; export const DOTS = 18; export const ROCKS = 5; export const KINDS = 4;
const put = (v: number): string => SIGNS[Math.max(0, Math.min(63, Math.round(v * 63)))]!; const get = (c: string): number => SIGNS.indexOf(c) / 63;
/** Keeps the points where a line bends, the fewest that still look the same. */
export function thin(l: Dot[], near = 0.008): Dot[] {
  if (l.length < 3) return l; const [a, b] = [l[0]!, l[l.length - 1]!]; const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const len = Math.hypot(dx, dy); let k = 0; let far = 0;
  for (let i = 1; i < l.length - 1; i++) { const p = l[i]!; const d = len < 1e-4 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len; if (d > far) { far = d; k = i; } }
  return far <= near ? [a, b] : [...thin(l.slice(0, k + 1), near).slice(0, -1), ...thin(l.slice(k), near)];
}
export function short(l: Dot[]): Dot[] { let near = 0.008; let q = thin(l, near); while (q.length > DOTS && near < 0.5) q = thin(l, near *= 1.5); return q; }
export const write = (s: Sand): string => `${s.lines.slice(-MOST).map((l) => short(l).map(([x, y]) => put(x) + put(y)).join('')).join('.')},${s.rocks.slice(0, ROCKS).map((r) => put(r.x) + put(r.y) + SIGNS[r.k]).join('')}`;
/** Anything odd in the save is an empty garden, never an error. */
export function read(v: unknown): Sand {
  const none: Sand = { lines: [], rocks: [] }; if (typeof v !== 'string' || v.length > 1200 || !/^[\w.-]*,[\w-]*$/.test(v)) return none; const [a, b] = v.split(',') as [string, string];
  const lines = a.split('.').filter((q) => q.length >= 4 && q.length % 2 === 0 && q.length <= DOTS * 2).slice(0, MOST).map((q) => Array.from({ length: q.length / 2 }, (_, i): Dot => [get(q[i * 2]!), get(q[i * 2 + 1]!)]));
  const rocks: Rock[] = []; for (let i = 0; i + 2 < b.length && rocks.length < ROCKS; i += 3) rocks.push({ x: get(b[i]!), y: get(b[i + 1]!), k: SIGNS.indexOf(b[i + 2]!) % KINDS }); return { lines, rocks };
}
/** The garden as she finds it: long calm waves, three stones. */
export const FIRST: Sand = { lines: [0.12, 0.33, 0.54, 0.75, 0.93].map((y) => Array.from({ length: 12 }, (_, i): Dot => [i / 11, y + Math.sin(i * 1.14) * 0.035])), rocks: [{ x: 0.27, y: 0.4, k: 0 }, { x: 0.36, y: 0.56, k: 2 }, { x: 0.76, y: 0.34, k: 1 }] };
