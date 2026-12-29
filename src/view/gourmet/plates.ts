import type { Fin } from './mat';
import { mix, rgb, step, TAU, type C3, type Mold } from './mold';

/** The top side of a plate, from the middle to the rim: radius and height in millimetres; what it is made of, and its color at a radius and an angle (0 to 1). */
interface Ware { top: [number, number][]; fin: Fin; col: (r: number, v: number) => C3; /** Changes the outline: how much further out at an angle. */ edge?: (v: number) => number; back?: string; line?: string }
const FLAT: [number, number][] = [[0, 6], [40, 6], [78, 6], [90, 6.3], [96, 8.2], [101, 10], [118, 12.4], [138, 15], [141, 15.4]]; const COUPE: [number, number][] = [[0, 6], [40, 6], [80, 6.4], [100, 8.2], [116, 11.5], [128, 15.5], [136, 20], [138, 21]]; const WIDE: [number, number][] = [[0, 6], [40, 6], [76, 6], [84, 6.6], [92, 11], [97, 14], [100, 15.4], [120, 16.6], [142, 18.6], [145, 19]];
const glow = (a: string, b: string, r0: number, r1: number) => (r: number): C3 => mix(a, b, step(r0, r1, r));
const WARE: Record<string, Ware> = {
  moon: { top: WIDE, fin: 'china', col: glow('#f7f2ec', '#efe8df', 80, 125), line: '#d9a94e' },
  night: { top: COUPE, fin: 'starry', col: glow('#22336f', '#0c1230', 20, 120), back: '#141b45', line: '#e0b252' },
  pearl: { top: FLAT, fin: 'pearl', col: glow('#f3ebe8', '#e9dde6', 60, 122), edge: (v) => Math.abs(Math.sin(v * Math.PI * 14)) * 5 - 2 },
  stone: { top: COUPE, fin: 'stone', col: glow('#cfc4b4', '#a3978a', 50, 118), edge: (v) => Math.sin(v * TAU * 3 + 1) * 1.4 + Math.sin(v * TAU * 5) * 0.8, back: '#8d8172' },
  rose: { top: COUPE, fin: 'china', col: glow('#f4d3d3', '#d98797', 25, 116), back: '#c97386', line: '#e0b46a' },
  leaf: { top: FLAT, fin: 'china', col: (r, v) => { const rib = Math.abs(Math.sin(v * Math.PI * 9)); return mix(mix('#2f7a5c', '#1c5544', step(60, 122, r)), '#8fd0ae', (1 - step(0, 0.09, rib)) * step(20, 60, r) * 0.6); }, edge: (v) => Math.abs(Math.sin(v * Math.PI * 9)) ** 0.7 * 9 - 5, back: '#1a4b3c' },
  sun: { top: WIDE, fin: 'china', col: (r, v) => (r > 87 ? mix('#e9b949', '#f8dd8d', 0.5 + 0.5 * Math.cos(v * TAU * 36)) : rgb('#f6f0e6')), line: '#c98d2a' },
  petal: { top: FLAT, fin: 'china', col: (r, v) => mix('#f8efea', '#ee9aa8', step(62, 124, r) * (0.75 + 0.25 * Math.abs(Math.sin(v * Math.PI * 8)))), edge: (v) => Math.abs(Math.sin(v * Math.PI * 8)) ** 0.6 * 11 - 7, back: '#f7ccd0' },
  ink: { top: COUPE, fin: 'stone', col: glow('#33303a', '#1d1b22', 30, 118), back: '#1d1b22', line: '#c99a4b' },
  lake: { top: COUPE, fin: 'china', col: (r, v) => { const w = 0.5 + 0.5 * Math.sin(r * 0.32 + Math.sin(v * TAU * 3) * 1.1); return mix(mix('#dff3ef', '#4fa9ac', step(15, 116, r)), '#ffffff', w * 0.22); }, back: '#3b8f93' },
};
const K = 0.87; const soft = (l: [number, number][]): [number, number][] => Array.from({ length: 49 }, (_, i) => { const r = i / 48 * l[l.length - 1]![0]; const y = (q: number): number => { for (let j = 1; j < l.length; j++) if (q <= l[j]![0]) { const [a, ya] = l[j - 1]!; const [b, yb] = l[j]!; return ya + (yb - ya) * (q - a) / (b - a); } return l[l.length - 1]![1]; }; return [r * K, (y(Math.max(0, r - 3)) + y(r) * 2 + y(Math.min(l[l.length - 1]![0], r + 3))) / 4] as [number, number]; });
for (const w of Object.values(WARE)) w.top = soft(w.top);
const ware = (id: string): Ware => WARE[id] ?? WARE.moon!;
/** The height of the plate under a point, in millimetres. */
export function floorOf(plate: string, x: number, z: number): number { const l = ware(plate).top; const r = Math.hypot(x, z); for (let i = 1; i < l.length; i++) { const [a, ya] = l[i - 1]!; const [b, yb] = l[i]!; if (r <= b) return ya + (yb - ya) * (r - a) / (b - a); } return l[l.length - 1]![1]; }
export function layPlate(m: Mold, id: string): void {
  const w = ware(id); const n = w.edge ? 96 : id === 'sun' ? 144 : 72; const last = w.top[w.top.length - 1]!; const out = (r: number, v: number): number => r + (w.edge ? w.edge(v) * K * step(84, 122, r) : 0);
  const rings = id === 'lake' ? 34 : 20; const high = (r: number): number => floorOf(id, r, 0); const radius = (u: number): number => last[0] * (u < 0.2 ? u * 2 : 0.4 + (u - 0.2) * 0.75); const col = (u: number, v: number): C3 => w.col(radius(u), v);
  m.surf(rings, n, (u, v) => { const r = radius(u); const R = out(r, v); const a = v * TAU; return [Math.sin(a) * R, high(r), Math.cos(a) * R]; }, col, w.fin, true);
  const back = w.back ?? '#efe8e0'; m.surf(4, n, (u, v) => { const [r, y] = ([[last[0], last[1]], [last[0] + 0.9, last[1] - 1.6], [last[0] - 3, last[1] - 4], [60, 1.5], [54, 0]] as const)[Math.round(u * 4)]!; const R = out(r, v); const a = v * TAU; return [Math.sin(a) * R, y, Math.cos(a) * R]; }, back, w.fin === 'stone' ? 'stone' : 'china', true);
  if (w.line) m.surf(2, n, (u, v) => { const r = last[0] - 2.6 + u * 3.4; const R = out(r, v); const a = v * TAU; return [Math.sin(a) * R, high(Math.min(r, last[0])) + 0.45 - Math.abs(u - 0.5) * 0.4, Math.cos(a) * R]; }, w.line, 'gold', true);
}
