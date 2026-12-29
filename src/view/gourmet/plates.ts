import type { Fin } from './mat';
import { mix, rgb, step, TAU, type C3, type Mold } from './mold';

/** The top side of a plate, from the middle to the rim: radius and height in millimetres; what it is made of, and its color at a radius and an angle (0 to 1). */
interface Ware { top: [number, number][]; fin: Fin; col: (r: number, v: number) => C3; /** Changes the outline: how much further out at an angle. */ edge?: (v: number) => number; back?: string; line?: string }
const FLAT: [number, number][] = [[0, 6], [40, 6], [78, 6], [90, 6.3], [96, 8.2], [101, 10], [118, 12.4], [138, 15], [141, 15.4]]; const COUPE: [number, number][] = [[0, 6], [40, 6], [80, 6.4], [100, 8.2], [116, 11.5], [128, 15.5], [136, 20], [138, 21]]; const WIDE: [number, number][] = [[0, 6], [40, 6], [76, 6], [84, 6.6], [92, 11], [97, 14], [100, 15.4], [120, 16.6], [142, 18.6], [145, 19]];
const glow = (a: string, b: string, r0: number, r1: number) => (r: number): C3 => mix(a, b, step(r0, r1, r)); const hash = (n: number): number => { const s = Math.sin(n * 91.7) * 4373.1; return s - Math.floor(s); };
const WARE: Record<string, Ware> = {
  moon: { top: WIDE, fin: 'china', col: glow('#fffdf9', '#f6f1ea', 90, 140), line: '#d9a94e' },
  night: { top: COUPE, fin: 'china', col: (r, v) => { const c = mix('#1c2a5e', '#0c1230', step(30, 130, r)); return hash(Math.floor(r / 4) * 57 + Math.floor(v * 72)) > 0.972 ? mix(c, '#ffe9b0', 0.8) : c; }, back: '#141b45', line: '#e0b252' },
  pearl: { top: FLAT, fin: 'pearl', col: glow('#fbf3f0', '#f1e6ee', 70, 140), edge: (v) => Math.abs(Math.sin(v * Math.PI * 14)) * 5 - 2 },
  stone: { top: COUPE, fin: 'stone', col: glow('#d8cdbd', '#a99c8b', 60, 136), edge: (v) => Math.sin(v * TAU * 3 + 1) * 1.4 + Math.sin(v * TAU * 5) * 0.8, back: '#8d8172' },
  rose: { top: COUPE, fin: 'jelly', col: glow('#f7c3cb', '#e88aa2', 60, 136), back: '#e58fa4' },
  leaf: { top: FLAT, fin: 'china', col: (r, v) => { const rib = Math.abs(Math.sin(v * Math.PI * 9)); return mix(mix('#2f7a5c', '#1c5544', step(70, 140, r)), '#8fd0ae', (1 - step(0, 0.09, rib)) * step(20, 60, r) * 0.6); }, edge: (v) => Math.abs(Math.sin(v * Math.PI * 9)) ** 0.7 * 9 - 5, back: '#1a4b3c' },
  sun: { top: WIDE, fin: 'china', col: (r, v) => (r > 99 ? mix('#e9b949', '#f8dd8d', 0.5 + 0.5 * Math.cos(v * TAU * 36)) : rgb('#fffaf0')), line: '#c98d2a' },
  petal: { top: FLAT, fin: 'china', col: (r, v) => mix('#fffaf6', '#f3a5b1', step(72, 142, r) * (0.75 + 0.25 * Math.abs(Math.sin(v * Math.PI * 8)))), edge: (v) => Math.abs(Math.sin(v * Math.PI * 8)) ** 0.6 * 11 - 7, back: '#f7ccd0' },
  ink: { top: COUPE, fin: 'stone', col: glow('#33303a', '#1d1b22', 40, 136), back: '#1d1b22', line: '#c99a4b' },
  lake: { top: COUPE, fin: 'china', col: (r, v) => { const w = 0.5 + 0.5 * Math.sin(r * 0.32 + Math.sin(v * TAU * 3) * 1.1); return mix(mix('#dff3ef', '#4fa9ac', step(20, 134, r)), '#ffffff', w * 0.22); }, back: '#3b8f93' },
};
const ware = (id: string): Ware => WARE[id] ?? WARE.moon!;
/** The height of the plate under a point, in millimetres. */
export function floorOf(plate: string, x: number, z: number): number { const l = ware(plate).top; const r = Math.hypot(x, z); for (let i = 1; i < l.length; i++) { const [a, ya] = l[i - 1]!; const [b, yb] = l[i]!; if (r <= b) return ya + (yb - ya) * (r - a) / (b - a); } return l[l.length - 1]![1]; }
export function layPlate(m: Mold, id: string): void {
  const w = ware(id); const n = w.edge ? 96 : id === 'sun' ? 144 : 72; const last = w.top[w.top.length - 1]!; const out = (r: number, v: number): number => r + (w.edge ? w.edge(v) * step(96, 140, r) : 0);
  // More rings than the outline needs, so the painting on it is fine.
  const rings = id === 'night' || id === 'lake' ? 34 : id === 'leaf' || id === 'petal' ? 16 : w.top.length + 3; const high = (r: number): number => floorOf(id, r, 0); const col = (u: number, v: number): C3 => w.col(radius(u), v); const edges = w.top.map((q) => q[0]); const radius = (u: number): number => { if (rings > 15) return u * last[0]; const t = u * (edges.length - 1); const i = Math.min(edges.length - 2, Math.floor(t)); return edges[i]! + (edges[i + 1]! - edges[i]!) * (t - i); };
  m.surf(rings, n, (u, v) => { const r = radius(u); const R = out(r, v); const a = v * TAU; return [Math.sin(a) * R, high(r), Math.cos(a) * R]; }, col, w.fin, true);
  const back = w.back ?? '#efe8e0'; m.surf(4, n, (u, v) => { const [r, y] = ([[last[0], last[1]], [last[0] + 0.9, last[1] - 1.6], [last[0] - 3, last[1] - 4], [70, 1.5], [62, 0]] as const)[Math.round(u * 4)]!; const R = out(r, v); const a = v * TAU; return [Math.sin(a) * R, y, Math.cos(a) * R]; }, back, w.fin === 'jelly' ? 'jelly' : w.fin === 'stone' ? 'stone' : 'china', true);
  if (w.line) m.surf(2, n, (u, v) => { const r = last[0] - 2.6 + u * 3.4; const R = out(r, v); const a = v * TAU; return [Math.sin(a) * R, high(Math.min(r, last[0])) + 0.45 - Math.abs(u - 0.5) * 0.4, Math.cos(a) * R]; }, w.line, 'gold', true);
}
