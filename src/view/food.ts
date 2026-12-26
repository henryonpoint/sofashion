import { heights, LOOKS, type Layer } from '../game/burger';
import type { Part, Vec3 } from '../game/types';

/** Food of the mall: what it costs and what it looks like on a tray. Everything stands on its own middle, in real sizes. */
export interface Dish { id: string; name: string; price: number; pic: string; parts: Part[] }
const cyl = (r: number, h: number, y: number, c: string, top?: number, q: Partial<Part> = {}): Part => ({ s: 'cyl', d: [r, h], p: [0, y, 0], c, n: 18, ...(top !== undefined && { top }), ...q });
const ball = (d: Vec3, p: Vec3, c: string, n = 9): Part => ({ s: 'ball', d, p, c, n });
const ring = (n: number, f: (a: number, i: number) => Part): Part[] => Array.from({ length: n }, (_, i) => f(i / n * 6.283, i));
/** One layer of a burger with its lower side at `y`. */
export function layer(k: Layer | 'bun' | 'top', y: number, R = 0.062): Part[] {
  const c = LOOKS[k === 'top' ? 'bun' : k].c; const h = LOOKS[k === 'top' ? 'bun' : k].h;
  switch (k) {
    case 'bun': return [cyl(R * 0.96, h, y, c, R)];
    case 'top': return [{ s: 'dome', d: [R * 1.02, R * 0.78, R * 1.02], p: [0, y, 0], c, n: 20 }, ...ring(9, (a, i) => ball([0.0045, 0.003, 0.0045], [Math.cos(a) * R * (0.35 + (i % 3) * 0.17), y + R * (0.74 - (i % 3) * 0.13), Math.sin(a) * R * (0.35 + (i % 3) * 0.17)], '#fff6dc', 6))];
    case 'cheese': return [{ s: 'box', d: [R * 1.85, h, R * 1.85], p: [0, y, 0], c, r: 0.003, e: [0, 45, 0] }];
    case 'lettuce': return [cyl(R, h * 0.6, y, '#a3e08a'), ...ring(11, (a, i) => ball([0.021, 0.009, 0.021], [Math.cos(a) * R, y + (i % 2 ? 0.001 : -0.001), Math.sin(a) * R], i % 2 ? c : '#93db7e', 7))];
    case 'tomato': return [-1, 1].map((s): Part => ({ s: 'cyl', d: [R * 0.62, h], p: [s * R * 0.4, y, s * R * 0.12], c, n: 14 }));
    case 'egg': return [ball([R * 1.12, h * 0.6, R * 1.02], [0, y, 0], c, 14), ball([R * 0.42, h * 1.1, R * 0.42], [R * 0.2, y + h * 0.2, R * 0.55], '#ffb52e', 10)];
    case 'onion': return [0, 1, 2].map((i): Part => ({ s: 'torus', d: [R * 0.46, 0.005], p: [Math.cos(i * 2.1) * R * 0.45, y + 0.005, Math.sin(i * 2.1) * R * 0.45], c, n: 14, e: [90, 0, 0] }));
    case 'sauce': return [cyl(R * 0.92, h * 0.6, y, c), ...ring(5, (a, i) => ball([0.009, 0.013 + (i % 2) * 0.006, 0.008], [Math.cos(a + 0.7) * R * 0.94, y - 0.018, Math.sin(a + 0.7) * R * 0.94], c, 7))];
    case 'pickle': return ring(4, (a) => ({ s: 'cyl', d: [R * 0.42, h], p: [Math.cos(a + 0.5) * R * 0.5, y, Math.sin(a + 0.5) * R * 0.5], c, n: 11 }));
    default: return [cyl(R * 1.02, h, y, c, undefined, { r: 0.008 })];
  }
}
export const burgerParts = (l: readonly Layer[]): Part[] => { const h = heights(l); return [...layer('bun', 0), ...l.flatMap((k, i) => layer(k, h.at[i]!)), ...layer('top', h.top)]; };

const bowl = (c: string): Part => ({ s: 'lathe', d: [], p: [0, 0, 0], pts: [[0, 0], [0.032, 0], [0.038, 0.012], [0.066, 0.045], [0.07, 0.06], [0.063, 0.06], [0.05, 0.03]] as unknown as Vec3[], c, n: 22 });
const plate = (c: string): Part => cyl(0.05, 0.01, 0, c, 0.068);
export const MENU: Record<'burger' | 'noodle' | 'sweet', Dish[]> = {
  burger: [
    { id: 'burger', name: 'Burger', price: 15, pic: 'x-burger', parts: burgerParts(['patty', 'cheese', 'tomato', 'lettuce']) },
    { id: 'fries', name: 'Fries', price: 8, pic: 'x-fries', parts: [{ s: 'box', d: [0.085, 0.075, 0.045], p: [0, 0, 0], c: '#ff5a5f', r: 0.008 }, ...Array.from({ length: 12 }, (_, i): Part => ({ s: 'box', d: [0.011, 0.075 + (i * 7 % 5) * 0.006, 0.011], p: [-0.033 + (i % 6) * 0.013, 0.05, i < 6 ? -0.01 : 0.01], c: i % 3 ? '#ffd45e' : '#ffe08a', r: 0, e: [0, 0, ((i * 5) % 7 - 3) * 3] }))] },
    { id: 'shake', name: 'Milkshake', price: 12, pic: 'x-shake', parts: [cyl(0.03, 0.12, 0, '#ff9dc0', 0.043), cyl(0.045, 0.012, 0.115, '#ffc9dd'), { s: 'dome', d: [0.04, 0.034, 0.04], p: [0, 0.125, 0], c: '#fff8f2', n: 14 }, ball([0.011, 0.011, 0.011], [0, 0.155, 0], '#ff3f5f'), { s: 'cyl', d: [0.005, 0.11], p: [0.018, 0.12, 0], c: '#7a4fd0', n: 7, e: [0, 0, -12] }] },
    { id: 'water', name: 'Water', price: 0, pic: 'x-water', parts: [cyl(0.027, 0.09, 0, '#8fd6f7', 0.035), cyl(0.0355, 0.02, 0.088, '#dff5ff', 0.037)] },
  ],
  noodle: [
    { id: 'noodles', name: 'Noodle soup', price: 18, pic: 'x-noodles', parts: [bowl('#ff6f7f'), cyl(0.06, 0.004, 0.047, '#ffcf8a'), ...Array.from({ length: 7 }, (_, i): Part => ({ s: 'tube', d: [0.0045], pts: [[-0.045 + i * 0.012, 0.05, -0.03], [-0.04 + i * 0.012, 0.062, 0], [-0.046 + i * 0.013, 0.05, 0.034]], c: '#fff0c4', n: 3 })), ball([0.018, 0.009, 0.018], [0.03, 0.055, 0.018], '#fffaf0'), ball([0.009, 0.008, 0.009], [0.03, 0.061, 0.018], '#ffb52e', 8), ...ring(5, (a) => ball([0.006, 0.003, 0.006], [-0.018 + Math.cos(a) * 0.018, 0.062, 0.022 + Math.sin(a) * 0.013], '#5fbf6a', 6))] },
    { id: 'dumplings', name: 'Dumplings', price: 12, pic: 'x-dumplings', parts: [cyl(0.072, 0.035, 0, '#d9a869'), cyl(0.066, 0.004, 0.034, '#f0d3a4'), ...ring(5, (a) => ({ s: 'cone', d: [0.024, 0.036], p: [Math.cos(a) * 0.036, 0.036, Math.sin(a) * 0.036], c: '#fff6e4', n: 10 })), ...ring(5, (a) => ball([0.022, 0.014, 0.022], [Math.cos(a) * 0.036, 0.032, Math.sin(a) * 0.036], '#fff6e4'))] },
    { id: 'rolls', name: 'Rice rolls', price: 14, pic: 'x-rolls', parts: [{ s: 'box', d: [0.15, 0.012, 0.075], p: [0, 0, 0], c: '#4a3566', r: 0.005 }, ...Array.from({ length: 6 }, (_, i): Part[] => { const x = -0.048 + (i % 3) * 0.048; const z = i < 3 ? -0.017 : 0.017; return [{ s: 'cyl', d: [0.019, 0.026], p: [x, 0.012, z], c: '#2f5d4f', n: 13 }, { s: 'cyl', d: [0.016, 0.0275], p: [x, 0.012, z], c: '#ffffff', n: 12 }, { s: 'cyl', d: [0.007, 0.029], p: [x, 0.012, z], c: ['#ff8f5c', '#7ccf7c', '#ffd45e'][i % 3]!, n: 9 }]; }).flat()] },
    { id: 'tea', name: 'Green tea', price: 0, pic: 'x-tea', parts: [cyl(0.026, 0.055, 0, '#9fdcc0', 0.034), cyl(0.031, 0.003, 0.054, '#c5e08a'), { s: 'torus', d: [0.017, 0.005], p: [0.039, 0.028, 0], c: '#9fdcc0', n: 14 }] },
  ],
  sweet: [
    { id: 'pancakes', name: 'Pancakes', price: 14, pic: 'x-pancakes', parts: [plate('#cdb1ff'), ...[0, 1, 2, 3].map((i): Part => cyl(0.053 - (i % 2) * 0.003, 0.014, 0.01 + i * 0.014, i % 2 ? '#f2bd78' : '#e0964a', undefined, { r: 0.006 })), cyl(0.04, 0.004, 0.066, '#a0522d'), ...ring(4, (a, i) => ball([0.008, 0.016 + (i % 2) * 0.009, 0.008], [Math.cos(a + 0.6) * 0.051, 0.036, Math.sin(a + 0.6) * 0.051], '#a0522d', 7)), { s: 'box', d: [0.022, 0.01, 0.022], p: [0, 0.069, 0], c: '#ffe27a', r: 0.003, e: [0, 30, 0] }, ball([0.01, 0.01, 0.01], [0.026, 0.074, 0.01], '#ff4f6f', 8), ball([0.008, 0.008, 0.008], [-0.022, 0.074, 0.018], '#6b6fd8', 8)] },
    { id: 'sundae', name: 'Sundae', price: 16, pic: 'x-sundae', parts: [cyl(0.032, 0.008, 0, '#a9e2f5'), cyl(0.009, 0.03, 0.006, '#a9e2f5'), cyl(0.012, 0.045, 0.034, '#bfeafa', 0.052), ball([0.026, 0.024, 0.026], [-0.023, 0.068, 0.006], '#ffb3cd', 12), ball([0.026, 0.024, 0.026], [0.023, 0.068, 0.006], '#fff0c4', 12), ball([0.026, 0.024, 0.026], [0, 0.098, 0], '#b98a6a', 12), ball([0.01, 0.01, 0.01], [0, 0.146, 0], '#ff3f5f'), { s: 'box', d: [0.009, 0.07, 0.009], p: [0.03, 0.09, -0.012], c: '#e9b579', r: 0, e: [0, 0, -22] }] },
    { id: 'cookie', name: 'Cookies', price: 6, pic: 'x-cookie', parts: [plate('#9adcf7'), ...[0, 1, 2].flatMap((i): Part[] => { const x = (i - 1) * 0.026; const y = 0.012 + i * 0.012; const z = (i % 2) * 0.014 - 0.006; return [cyl(0.033, 0.011, y, '#e0a867', undefined, { p: [x, y, z], r: 0.004 }), ...ring(5, (a) => ball([0.005, 0.004, 0.005], [x + Math.cos(a + i) * 0.018, y + 0.011, z + Math.sin(a + i) * 0.018], '#6b3f2a', 6))]; })] },
    { id: 'berries', name: 'Berry cup', price: 0, pic: 'x-berries', parts: [cyl(0.03, 0.05, 0, '#ffffff', 0.042), cyl(0.0375, 0.012, 0.018, '#ffb3cd', 0.0395), ...ring(7, (a, i) => ball([0.013, 0.013, 0.013], [Math.cos(a) * 0.024, 0.056, Math.sin(a) * 0.024], ['#ff4f6f', '#6b6fd8', '#ff8fa8'][i % 3]!)), ball([0.015, 0.015, 0.015], [0, 0.068, 0], '#ff4f6f')] },
  ],
};
export type Counter = keyof typeof MENU;
export const TRAY: Part[] = [{ s: 'box', d: [0.5, 0.012, 0.32], p: [0, 0, 0], c: '#ffcf6b', r: 0.006 }, ...[-1, 1].flatMap((k): Part[] => [{ s: 'box', d: [0.5, 0.026, 0.014], p: [0, 0, k * 0.155], c: '#f0a94a', r: 0.005 }, { s: 'box', d: [0.014, 0.026, 0.32], p: [k * 0.245, 0, 0], c: '#f0a94a', r: 0.005 }])];
/** Where the first, second and third thing stand on the tray. */
export const SPOTS: Vec3[] = [[-0.15, 0.012, 0.01], [0.01, 0.012, -0.01], [0.16, 0.012, 0.01]];
