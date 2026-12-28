import type * as THREE from 'three';
import { place, to, type Body, type House, type Mesher, type P2, type P3 } from './mesh';
import { dish, oval, slab, type Lamp, type Top } from './bits';
import { M } from './shader';

const { sin, cos, abs, PI } = Math; 
export const CHROME = '#eceaf4'; export const INK = '#2f2938';
export interface Model {
  body: Body; /** Height where the second color starts below, how deep the V at the front is, half width of that V, and where it begins. */ split?: [number, number, number, number];
  /** Lines round the doors: middle (z, y) and half sizes. */ doors: [number, number, number, number][]; hood?: [number, number, number, number]; lid?: [number, number, number, number];
  /** Wheels: radius, width, distance from the middle; front axle, rear axle. */ wheel: { r: number; w: number; x: number; zf: number; zr: number; one?: boolean; out?: number };
  seats: P3[]; /** Where the steering wheel is, from her seat. */ lamps: Lamp[]; /** Where the plates are: middle and turn. */ plates: [P3 | null, P3];
  mirror: P3 | null; top: Top; deck?: Top; /** Stickers: hood (x, z, size), door and side (z, y, size), back (x, y, size). */ spots: [P3, P3, P3, P3];
  /** Everything that never changes. `far` leaves out what nobody sees from a distance. */ build(m: Mesher, glass: Mesher | null, far: boolean): void;
  /** The part of the roof that folds, and where it folds to: height and z of its hinge. */ soft?: { build(m: Mesher, glass: Mesher | null): void; y: number; z: number; to: [sy: number, sz: number]; lift: number; roll?: true };
  belt: number; plateSize?: [number, number];
  /** A scooter: where the handlebars turn. */ fork?: { at: P3; turned(a: number): THREE.Matrix4; build(m: Mesher): void };
  /** The sticker for the hood sits on the front instead (x, height, size). */ hoodFront?: true;
}
// ---------- parts most cars share ----------
/** A seat for `n` people side by side, `w` wide. */
export function seat(m: Mesher, x: number, y: number, z: number, w: number, tall = 0.5, head = false): void { m.blob([x, y - 0.075, z + 0.02], [w, 0.17, 0.52], M.seat, 1, { e: 0.3, e2: 0.5, nu: 12, nv: 7 }); m.blob([x, y + tall / 2 - 0.05, z - 0.275], [w, tall + 0.1, 0.15], M.seat, 1, { e: 0.35, e2: 0.42, nu: 12, nv: 8, rot: [-7, 0, 0] }); if (head) m.blob([x, y + tall + 0.05, z - 0.32], [w * 0.5, 0.13, 0.09], M.seat, 0.97, { e: 0.6, nu: 10, nv: 5 }); }
/** The dashboard in front of her, with dials, a glove box and a shelf up to the glass. */
export function dash(b: Body, m: Mesher, s: P3, z1: number, o: { c?: number; w?: number } = {}): void {
  const z = s[2] + 0.47; const y = s[1] + 0.36; const w = (o.w ?? b.x(z, y - 0.05)) - 0.05; const top = Math.min(y + 0.075, b.y(0, z1 - 0.02) + 0.02); const rows = [[z, y - 0.20], [z - 0.035, y - 0.07], [z - 0.02, y + 0.03], [z + 0.045, top], [z1 + 0.02, top]].map(([a, h]) => [-1, -0.9, -0.5, 0, 0.5, 0.9, 1].map((k): P3 => [k * w, h! - (abs(k) > 0.95 ? 0.02 : 0), a! + (abs(k) > 0.95 ? 0.03 : 0)])); m.grid(rows, { id: o.c ?? M.card, c: (_v, i) => (i < 2 ? 1 : 0.84), crease: 50, from: [0, y - 0.3, z1 + 0.4] });
  for (const [dx, r] of [[-0.065, 0.05], [0.065, 0.05]] as const) { const q = place([s[0] + dx, y - 0.012, z - 0.034], [0, 180, 0]); dish(m, oval(r, r, 12), [[1.12, 0], [1, 0.016], [1, 0.01], [0, 0.011]], 0, '#fffaf0', q, 30); m.rope([to(q, [0, 0, 0.014]), to(q, [r * 0.5, r * 0.55, 0.014])], 0.005, 0, '#ff5f83', { n: 3 }); } dish(m, slab(0.10, 0.045, 0.3, 12), [[1, 0], [0.92, 0.014], [0, 0.014]], M.chrome, CHROME, place([s[0] * -0.02, y - 0.03, z - 0.034], [0, 180, 0]), 30); dish(m, slab(0.12, 0.05, 0.3, 12), [[1, 0], [0.94, 0.008], [0, 0.008]], M.card, 0.78, place([-s[0], y - 0.05, z - 0.034], [0, 180, 0]), 30);
  m.rope([[s[0], s[1] + 0.37, s[2] + 0.33], [s[0], y - 0.09, z + 0.05]], 0.022, 0, '#4a4358', { n: 5 });
}
export function mirrors(b: Body, m: Mesher, z: number, y: number, id: number = M.paint): void { m.both((s) => { const x = b.x(z, y - 0.05); m.rope([[s * (x - 0.04), y - 0.05, z], [s * (x + 0.07), y + 0.005, z]], 0.014, M.chrome, CHROME, { n: 4 }); m.blob([s * (x + 0.115), y + 0.03, z], [0.13, 0.115, 0.09], id, 1, { e: 0.7, nu: 10, nv: 6 }); dish(m, slab(0.05, 0.043, 0.5, 10), [[1, 0], [0, 0.004]], M.chrome, '#dff0fb', place([s * (x + 0.115), y + 0.03, z - 0.044], [0, 180, 0])); }); }
export const handles = (b: Body, m: Mesher, l: P2[]): void => m.both((s) => { for (const [z, y] of l) { const x = b.x(z, y); m.rope([[s * (x - 0.005), y, z + 0.065], [s * (x + 0.022), y, z + 0.045], [s * (x + 0.022), y, z - 0.045], [s * (x - 0.005), y, z - 0.065]], 0.012, M.chrome, CHROME, { n: 4 }); } });
export function bumper(b: Body, m: Mesher, y: number, s: 1 | -1, o: { r?: number; h?: number; off?: number; reach?: number; id?: number; c?: string | number; over?: boolean } = {}): void { const l = b.round(y, s, o.reach ?? 0.42, 14, o.off ?? 0.045); m.rope(l.slice(1, -1), o.r ?? 0.035, o.id ?? M.chrome, o.c ?? CHROME, { ry: o.h ?? 0.05, n: 5 }); if (o.over) for (const x of [-0.32, 0.32]) { const p = b.end(x, y, s); m.blob([x, y, p[2] + s * (o.off ?? 0.045)], [0.07, 0.19, 0.12], M.chrome, CHROME, { e: 0.8, nu: 8, nv: 6 }); } }
export const plate = (b: Body, m: Mesher, y: number, s: 1 | -1, off = 0.02): P3 => { const p = b.end(0, y, s); m.parts([{ s: 'box', d: [0.42, 0.14, 0.02], p: [0, y - 0.07, p[2] + s * off - 0.01], c: '#ffffff', r: 0.004 }], M.plate, undefined, 1); return [0, y, p[2]]; };
/** Bars in a rounded frame. */
export function grille(m: Mesher, at: THREE.Matrix4, w: number, h: number, n: number, e = 0.5, across = false): void { const l = slab(w, h, e, 18); dish(m, l, [[1, 0.0], [0, 0.0]], M.dark, INK, at); m.rope(l.map(([x, y]) => to(at, [x, y, 0.012])), 0.02, M.chrome, CHROME, { shut: true, n: 5 }); for (let i = 1; i < n; i++) { const k = i / n * 2 - 1; const t = (1 - abs(k) ** (2 / e)) ** (e / 2); m.rope(across ? [to(at, [-w * t, k * h, 0.012]), to(at, [w * t, k * h, 0.012])] : [to(at, [k * w, -h * t, 0.012]), to(at, [k * w, h * t, 0.012])], 0.0105, M.chrome, CHROME, { n: 4, cap: false }); } }
/** A round or long tail light, with an amber one beside it. */
export const tail = (m: Mesher, at: THREE.Matrix4, w: number, h: number, e = 1): void => { const l = slab(w, h, e, 14); dish(m, l, [[1.16, -0.03], [1.16, 0.012], [1, 0.014]], M.chrome, CHROME, at, 40); dish(m, l, [[1, 0.01], [0.8, 0.032], [0, 0.042]], M.tail, 1, at); };
export const winker = (m: Mesher, at: THREE.Matrix4, w = 0.05, h = 0.035): void => dish(m, slab(w, h, 0.8, 10), [[1.15, -0.01], [1, 0.02], [0, 0.034]], M.blink, 1, at);
export const edge = (h: House): P3[] => { const n = 28; const [a, b] = [(h.roof[1] - h.roof[0]) / 2 + 0.055, h.wt + 0.04]; const c = (h.roof[0] + h.roof[1]) / 2; return Array.from({ length: n }, (_, i): P3 => { const t = i / n * 2 * PI; const e = 2 / 4.5; return [Math.sign(sin(t)) * abs(sin(t)) ** e * b, h.y + 0.02, c + Math.sign(cos(t)) * abs(cos(t)) ** e * a]; }); };
export const topOf = (h: House): Top => ({ y: h.y + h.dome * 0.82, z: (h.roof[0] + h.roof[1]) / 2, len: h.roof[1] - h.roof[0], w: h.wt * 0.82, loop: edge(h) });
/** Places on the trunk of an open car. */
export const deckOf = (b: Body, z: number, len: number, w: number, y = b.y(0, z), loop?: P3[]): Top => ({ y, z, len, w, lean: 17, loop: loop ?? Array.from({ length: 22 }, (_, i): P3 => { const t = i / 22 * 2 * PI; const x = Math.sign(sin(t)) * abs(sin(t)) ** 0.5 * w * 1.12; const q = z + Math.sign(cos(t)) * abs(cos(t)) ** 0.5 * len * 0.62; return [x, b.y(x, q) + 0.02, q]; }) });
export const lampOn = (b: Body, x: number, y: number, r: number, o: Partial<Lamp> & { lean?: number; off?: number } = {}): Lamp[] => ([1, -1] as const).map((s) => ({ at: b.on([s * x, y, 0], [0, 0, 1], o.lean ?? 0.35, o.off ?? 0.03), r, s, sx: o.sx, sy: o.sy, bare: o.bare }));


/** The hollow in the front row for her: `x` from the middle, height of the seat, z. */
export const rows = (x: number, y: number, z: number, back?: { x: number; z: number; y?: number; n: number }): P3[] => [[x, y, z], [-x, y, z], ...(back ? (back.n === 3 ? [[back.x, back.y ?? y, back.z], [-back.x, back.y ?? y, back.z], [0, back.y ?? y, back.z]] : back.n === 1 ? [[0, back.y ?? y, back.z]] : [[back.x, back.y ?? y, back.z], [-back.x, back.y ?? y, back.z]]) as P3[] : [])];

