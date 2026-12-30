import type { Pantry, Recipe } from '../../game/pantry';
import type { Part } from '../../game/types';
import { B, C, F, S } from '../rides/kit';

/** Two sweets of the house. They are made with the same kit as everything in the recipe book, but she needs nothing from her own fridge for them. */
const own = (id: string, name: string, steps: Recipe['steps']): Recipe => ({ id, name, from: 'Starlight House', region: 'americas', level: 1, needs: [], steps });
export const OWN: Record<string, Recipe> = {
  'so-cookies': own('so-cookies', 'Star cookies', [{ do: 'mix', of: ['flour', 'butter', 'sugar'], color: '#f3dcb0' }, { do: 'roll', shape: 'rounds' }, { do: 'bake', heat: 2 }, { do: 'drizzle', of: ['jam'], color: '#c9b3f2' }, { do: 'garnish', of: ['strawberry', 'blueberry', 'chocolate'] }]),
  'so-cupcakes': own('so-cupcakes', 'Cupcakes', [{ do: 'crack', of: ['egg'] }, { do: 'whisk', of: ['egg', 'sugar', 'flour'], color: '#fff0b8' }, { do: 'ball', n: 6, color: '#f8dc98' }, { do: 'bake', heat: 2 }, { do: 'sprinkle', of: ['sugar'] }, { do: 'garnish', of: ['strawberry', 'blueberry', 'chocolate'] }]),
};
/** What they bake together. */
export const BAKES: [id: string, pic: string, label: string][] = [['so-cookies', 'so-cookies', 'Cookies'], ['so-cupcakes', 'so-cupcakes', 'Cupcakes'], ['cinnamon-buns', 'r-cinnamon-buns', 'Buns'], ['madeleines', 'r-madeleines', 'Madeleines'], ['lemon-cake', 'r-lemon-cake', 'Lemon cake'], ['brigadeiros', 'r-brigadeiros', 'Truffles']];
/** What else she can bring from home, once she has made it there. */
const HOME: [string, string][] = [['apple-pie', 'Apple pie'], ['pretzels', 'Pretzels'], ['pancakes', 'Pancakes'], ['empanadas', 'Empanadas'], ['samosas', 'Samosas'], ['pavlova', 'Pavlova'], ['tiramisu', 'Tiramisu'], ['mango-sticky-rice', 'Mango rice']];
const FRUIT = ['strawberry', 'blueberry', 'apple', 'banana', 'mango', 'kiwi'];
/** Two kinds of fruit in her fridge make a bowl. */
export const fruitOf = (p: Pantry): string[] => { const l = FRUIT.filter((f) => (p[f] ?? 0) > 0).slice(0, 2); return l.length === 2 ? l : []; };
export const fromHome = (p: Pantry, cooked: Record<string, number>, table: readonly string[]): [string, string, string][] => [
  ...(fruitOf(p).length ? [['fruit', 's-fruit', 'Fruit bowl'] as [string, string, string]] : []), ...[...BAKES.map(([id, , n]): [string, string] => [id, n]), ...HOME].filter(([id]) => (cooked[id] ?? 0) > 0).map(([id, n]): [string, string, string] => [id, `r-${id}`, n]),
].filter(([id]) => !table.includes(id)).slice(0, 7);
export const picOf = (id: string): string => (id === 'fruit' ? 's-fruit' : BAKES.find((b) => b[0] === id)?.[1] ?? `r-${id}`);
export const labelOf = (id: string): string => (id === 'fruit' ? 'Fruit bowl' : BAKES.find((b) => b[0] === id)?.[2] ?? HOME.find((b) => b[0] === id)?.[1] ?? '');
export const fruitBowl = (): Part[] => [{ s: 'lathe', d: [22], pts: [[0.05, 0], [0.1, 0.03], [0.128, 0.07], [0.12, 0.07], [0, 0.03]], c: '#fffaf2' } as Part, S(0.045, 0.043, 0.045, -0.045, 0.04, 0.02, '#d8485a', 12), S(0.043, 0.041, 0.043, 0.05, 0.04, 0.03, '#8fb84e', 12), S(0.044, 0.044, 0.044, 0.005, 0.045, -0.05, '#f0a03c', 12), ...[[0, 0.06], [-0.04, -0.03], [0.045, -0.03], [0.01, 0.01]].map(([x, z], i) => S(0.022, 0.024, 0.022, x!, 0.088, z!, i % 2 ? '#5b6fb5' : '#e25a68', 8)), C(0.005, 0.03, -0.045, 0.12, 0.02, '#6b4a30', 5)];

// ---------- what the money is for ----------
export interface Cause { id: 'pets' | 'books' | 'garden'; pic: string; label: string; ask: string; thanks: string; pics: string[] }
export const CAUSES: readonly Cause[] = [
  { id: 'pets', pic: 'paw', label: 'Animals', ask: 'The animal shelter. Every nose there deserves a blanket.', thanks: 'Blankets for everyone at the shelter! This one came to say thanks. She lives on our lawn now.', pics: ['paw', 'heart'] },
  { id: 'books', pic: 'bz-books', label: 'New books', ask: 'New books. I will read them first, to check for crumbs.', thanks: 'New books for the library, and a little one of our own. Take one, leave one.', pics: ['book', 'heart'] },
  { id: 'garden', pic: 'cu-tulip', label: 'Garden', ask: 'The campus garden. The tulips have asked for company.', thanks: 'Two hundred tulips for the campus, and a bed of them right here. I named the front row.', pics: ['cu-tulip', 'heart'] },
];
const oval = (w: number, h: number, t: number, x: number, y: number, z: number, c: string, n: number): Part => S(w / 2, h / 2, t, x, y - h / 2, z, c, n);
/** The sign of a cause, about 0.3 wide, facing us. */
export function causeSign(id: Cause['id'], c: string): Part[] {
  if (id === 'pets') return [oval(0.15, 0.13, 0.014, 0, -0.035, 0, c, 14), ...[[-0.085, 0.045], [-0.032, 0.09], [0.032, 0.09], [0.085, 0.045]].map(([x, y]) => oval(0.052, 0.066, 0.014, x!, y!, 0, c, 10))];
  if (id === 'books') return [-1, 1].flatMap((k) => [B(0.135, 0.18, 0.012, k * 0.069, -0.09, 0, c, { e: [0, k * 14, 0] }), B(0.115, 0.155, 0.008, k * 0.067, -0.078, 0.009, '#fffaf2', { e: [0, k * 14, 0] }), ...[0, 1, 2].map((i) => B(0.08, 0.009, 0.004, k * 0.067, -0.045 + i * 0.04, 0.016, c, { e: [0, k * 14, 0] }))]);
  return [...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return oval(0.09, 0.09, 0.012, Math.sin(a) * 0.066, Math.cos(a) * 0.066, 0, c, 10); }), oval(0.075, 0.075, 0.02, 0, 0, 0.004, '#e8b04a', 12)];
}
const tulip = (x: number, z: number, h: number, c: string): Part[] => [C(0.009, h, x, 0.06, z, '#6d9455', 5), F('leaf', 0.06, 0.17, 0.012, x + 0.025, 0.13, z, '#7ba862', 3, { e: [0, 0, -14] }), S(0.04, 0.05, 0.04, x, h + 0.04, z, c, 8), ...[-1, 1].map((k) => S(0.022, 0.05, 0.034, x + k * 0.02, h + 0.05, z + 0.006, c, 6, { e: [0, 0, -k * 10] }))];
/** What stands in the front garden from then on. */
export const KEPT: Record<Cause['id'], { at: [number, number, number]; size: [number, number]; parts: () => Part[] }> = {
  pets: { at: [-13.75, 0, -0.35], size: [0.9, 0.7], parts: () => [
    B(0.78, 0.5, 0.6, 0, 0.02, -0.1, '#cdb6ee', { r: 0.03 }), ...[-1, 1].map((k) => B(0.58, 0.05, 0.76, k * 0.23, 0.57, -0.1, '#8f73c9', { e: [0, 0, -k * 34], r: 0.015 })), { s: 'flat', shape: 'tri', d: [0.76, 0.26, 0.02], p: [0, 0.64, 0.2], c: '#cdb6ee', n: 3 } as Part, F('arch', 0.36, 0.42, 0.014, 0, 0.24, 0.204, '#4d3b6e', 10), F('heart', 0.1, 0.1, 0.02, 0, 0.62, 0.215, '#e8b04a', 6),
    // A cat, curled up in front of it.
    S(0.17, 0.12, 0.14, -0.05, 0.0, 0.42, '#e8a35c', 14), S(0.1, 0.09, 0.09, -0.19, 0.03, 0.47, '#e8a35c', 14), ...[-0.24, -0.15].map((x) => ({ s: 'cone', d: [0.028, 0.055], p: [x, 0.185, 0.46], c: '#d78c44', n: 6 }) as Part), S(0.03, 0.022, 0.018, -0.2, 0.075, 0.555, '#fff4e4', 8), S(0.008, 0.006, 0.006, -0.2, 0.1, 0.57, '#c65b7c', 6), ...[-0.235, -0.165].map((x) => B(0.026, 0.005, 0.005, x, 0.128, 0.553, '#4a3228')), { s: 'tube', d: [0.026], pts: [[0.1, 0.05, 0.42], [0.1, 0.04, 0.54], [-0.02, 0.035, 0.6], [-0.1, 0.04, 0.58]], c: '#d78c44', n: 3 } as Part, ...[-0.02, 0.05].map((x) => B(0.02, 0.012, 0.16, x, 0.226 - x * 0.2, 0.42, '#d78c44', { r: 0.004 })),
    C(0.09, 0.05, 0.27, 0, 0.42, '#e8b04a', 14, { d: [0.09, 0.05, 0.075] }), C(0.07, 0.006, 0.27, 0.046, 0.42, '#8a5a3a', 12)] },
  books: { at: [-18.35, 0, -0.35], size: [0.6, 0.45], parts: () => [
    B(0.09, 0.62, 0.09, 0, 0, 0, '#fff8ee', { r: 0.012 }), B(0.52, 0.5, 0.34, 0, 0.62, 0, '#8f73c9', { r: 0.02 }), B(0.44, 0.42, 0.02, 0, 0.66, 0.165, '#f6ead8'), ...[-1, 1].map((k) => B(0.38, 0.035, 0.46, k * 0.155, 1.17, 0.01, '#fff8ee', { e: [0, 0, -k * 28], r: 0.01 })), { s: 'flat', shape: 'tri', d: [0.5, 0.15, 0.02], p: [0, 1.18, 0.16], c: '#8f73c9', n: 3 } as Part, F('star', 0.08, 0.08, 0.014, 0, 1.18, 0.18, '#e8b04a', 3), B(0.42, 0.016, 0.06, 0, 0.865, 0.19, '#fff8ee'),
    ...[0.665, 0.881].flatMap((y, r) => ['#c65b7c', '#e8b04a', '#5f9c8a', '#4b6f9e', '#fff2c8', '#a98be0', '#d9763a'].map((_, i, l) => B(0.044, 0.15 + ((i * 3 + r) % 4) * 0.012, 0.05, -0.17 + i * 0.056, y, 0.185, l[(i + r * 3) % 7]!, { r: 0.004 })))] },
  garden: { at: [-20.1, 0, 0.55], size: [1.0, 0.8], parts: () => [
    { s: 'cyl', d: [0.5, 0.08, 0.46], p: [0, 0, 0], c: '#7a5338', n: 22 } as Part, ...Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2; return S(0.075, 0.06, 0.07, Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5, i % 2 ? '#e9e2da' : '#d5ccd8', 7); }),
    ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4; const r = 0.4 * Math.sqrt((i + 0.4) / 14); return tulip(Math.cos(a) * r, Math.sin(a) * r, 0.24 + ((i * 7) % 5) * 0.03 - Math.sin(a) * r * 0.25, ['#d8485a', '#f3cf72', '#a98be0', '#f2a0bd', '#fff2e2'][i % 5]!); }).flat()] },
};
