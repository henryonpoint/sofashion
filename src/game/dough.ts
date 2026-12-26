import type { Part, Vec3 } from './types';

/** Pizza and cookies from scratch. Every step is done by hand on the table and none of them can go wrong. */
export type Bake = 'pizza' | 'cookies';
export type Phase = 'pick' | 'knead' | 'roll' | 'sauce' | 'cut' | 'top' | 'bake' | 'ice' | 'share' | 'done';
export const STEPS: Record<Bake, Phase[]> = { pizza: ['knead', 'roll', 'sauce', 'top', 'bake', 'share'], cookies: ['knead', 'roll', 'cut', 'bake', 'ice', 'share'] };
export const after = (b: Bake, p: Phase): Phase => STEPS[b][STEPS[b].indexOf(p) + 1] ?? 'done';
/** How far a push of some length, in metres on the table, gets the dough: about four seconds of kneading, three of rolling. */
export const worked = (k: number, len: number, p: Phase): number => Math.min(1, k + Math.min(len, 0.12) * (p === 'knead' ? 0.42 : 0.5));
/** The lump gets wider and flatter: how wide, how high. The amount of dough stays about the same to the eye. */
export const lump = (k: number): [number, number] => [0.115 + 0.135 * k, 0.1 * (1 - k) ** 1.5 + 0.017];
export const PIZZA = 0.25;

export const TOPS = [{ id: 'cheese', name: 'Cheese' }, { id: 'tomato', name: 'Tomato' }, { id: 'basil', name: 'Basil' }, { id: 'shroom', name: 'Mushroom' }, { id: 'pepper', name: 'Pepper' }, { id: 'olive', name: 'Olives' }, { id: 'salami', name: 'Salami' }, { id: 'pine', name: 'Pineapple' }] as const; export type TopId = (typeof TOPS)[number]['id'];
export interface Bit { id: TopId; x: number; z: number; a: number }
const at = (x: number, y: number, z: number): Vec3 => [x, y, z];
/** One topping lying at a place on the pizza, `a` degrees around. */
export function bitParts({ id, x, z, a }: Bit, y = 0.024): Part[] {
  const s = Math.sin(a / 57.3); const c = Math.cos(a / 57.3); const e: Vec3 = [-90, 0, a];
  if (id === 'tomato') return [{ s: 'cyl', d: [0.036, 0.009], p: at(x, y, z), c: '#d8402f', n: 14 }, { s: 'cyl', d: [0.029, 0.003], p: at(x, y + 0.008, z), c: '#f0705a', n: 12 }, ...[0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.007, 0.002, 0.005], p: at(x + Math.cos(i * 1.57 + a) * 0.016, y + 0.01, z + Math.sin(i * 1.57 + a) * 0.016), c: '#ffd9a0', n: 5 }))];
  if (id === 'basil') return [{ s: 'flat', shape: 'leaf', d: [0.045, 0.075, 0.004], p: at(x, y + 0.006, z), c: '#4f9f55', e, n: 5 }, { s: 'box', d: [0.004, 0.003, 0.055], p: at(x, y + 0.009, z), c: '#8ed08c', e: [0, a, 0], r: 0 }];
  if (id === 'shroom') return [{ s: 'flat', shape: 'half', d: [0.06, 0.05, 0.008], p: at(x - s * 0.006, y + 0.005, z - c * 0.006), c: '#d9b48c', e, n: 5 }, { s: 'box', d: [0.018, 0.009, 0.032], p: at(x + s * 0.014, y, z + c * 0.014), c: '#fff0dc', e: [0, a, 0], r: 0.003 }];
  if (id === 'pepper') return [{ s: 'torus', d: [0.027, 0.006], p: at(x, y + 0.005, z), c: Math.round(a) % 2 ? '#f2a93b' : '#62b25a', n: 12, e: [90, 0, 0] }];
  if (id === 'olive') return [{ s: 'torus', d: [0.013, 0.0075], p: at(x, y + 0.006, z), c: Math.round(a) % 2 ? '#4d3f61' : '#6c8a4a', n: 10, e: [90, 0, 0] }];
  if (id === 'salami') return [{ s: 'cyl', d: [0.034, 0.008], p: at(x, y, z), c: '#b83f3a', n: 14 }, ...[0, 1, 2, 3, 4].map((i): Part => ({ s: 'ball', d: [0.005, 0.002, 0.005], p: at(x + Math.cos(i * 2.4 + a) * (0.006 + i * 0.004), y + 0.008, z + Math.sin(i * 2.4 + a) * (0.006 + i * 0.004)), c: '#f6c3b4', n: 5 }))];
  if (id === 'pine') return [{ s: 'flat', shape: 'half', d: [0.05, 0.045, 0.01], p: at(x, y + 0.006, z), c: '#ffd95e', e, n: 4 }]; return [];
}

export const CUTS = [{ id: 'heart', name: 'Heart' }, { id: 'star', name: 'Star' }, { id: 'flower', name: 'Flower' }, { id: 'moon', name: 'Moon' }, { id: 'cloud', name: 'Cloud' }, { id: 'round', name: 'Round' }] as const; export type CutId = (typeof CUTS)[number]['id'];
export const ICINGS = ['#fff6ea', '#ff9dbb', '#8fd8ee', '#ffe27a', '#b79cf0', '#6d4232'];
export interface Cookie { cut: CutId; slot: number; ice: number | null; dots: boolean }
/** Seven places on the dough: one in the middle and six around it. */
export const SLOTS: [number, number][] = [[0, 0], ...Array.from({ length: 6 }, (_, i): [number, number] => [Math.cos(i * Math.PI / 3 + 0.52) * 0.158, Math.sin(i * Math.PI / 3 + 0.52) * 0.158])];
/** The free place nearest to where she pressed, so cookies never overlap. Null once the dough is used up. */
export function freeSlot(l: readonly Cookie[], x: number, z: number): number | null { let best: number | null = null; let far = Infinity; SLOTS.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - z); if (d < far && !l.some((c) => c.slot === i)) { far = d; best = i; } }); return best; }
export const cookieAt = (l: readonly Cookie[], x: number, z: number): Cookie | null => l.find((c) => Math.hypot(SLOTS[c.slot]![0] - x, SLOTS[c.slot]![1] - z) < 0.08) ?? null;
const slab = (cut: CutId, w: number, t: number, c: string, y: number): Part => (cut === 'round' ? { s: 'cyl', d: [w * 0.48, t], p: [0, y, 0], c, n: 18 } : { s: 'flat', shape: cut, d: [w, w, t], p: [0, y + t / 2, 0], c, e: [-90, 0, 0], n: 7 });
/** A cookie with its middle at 0,0. `brown` is the colour of the dough by now. */
export function cookieParts(k: Cookie, brown: string): Part[] {
  const l = [slab(k.cut, 0.125, 0.02, brown, 0)]; if (k.ice !== null) l.push(slab(k.cut, 0.1, 0.007, ICINGS[k.ice]!, 0.019));
  if (k.dots) for (let i = 0; i < 9; i++) { const r = 0.008 + (i % 4) * 0.0085; l.push({ s: 'box', d: [0.011, 0.004, 0.004], p: [Math.cos(i * 2.4) * r, k.ice === null ? 0.02 : 0.026, Math.sin(i * 2.4) * r], c: ['#ff5a92', '#ffd95e', '#6fc1ee', '#9a72e8', '#6fd3b0'][i % 5]!, e: [0, i * 71, 0], r: 0 }); }
  return l;
}
/** From raw to golden. */
export const crust = (k: number): string => { const a = [246, 226, 184]; const b = [218, 152, 78]; return `#${a.map((v, i) => Math.round(v + (b[i]! - v) * k).toString(16).padStart(2, '0')).join('')}`; };
/** What a slice looks like in someone's hand. */
export function sliceParts(bits: readonly Bit[], cheese: boolean): Part[] {
  const kinds = [...new Set(bits.map((b) => b.id))].filter((i) => i !== 'cheese').slice(-3); return [{ s: 'flat', shape: 'tri', d: [0.15, 0.2, 0.014], p: [0, 0.02, 0.02], c: cheese ? '#ffd15c' : '#d9503c', e: [80, 0, 0], n: 1 }, { s: 'cap', d: [0.018, 0.17], p: [0, 0.005, -0.08], c: crust(1), e: [0, 0, 90] }, ...kinds.flatMap((id, i) => bitParts({ id, x: [0, -0.03, 0.03][i]!, z: [0.04, -0.035, -0.035][i]!, a: i * 50 }, 0.03))];
}
export const praise = (b: Bake, l: number): { word: string; coins: number } => ({ word: b === 'pizza' ? (l > 14 ? 'Mega pizza!' : l ? 'Pizza party!' : 'Classic pizza!') : l > 5 ? 'Cookie heaven!' : 'Yummy cookies!', coins: 12 });
