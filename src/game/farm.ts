import type { Part, Season } from './types';

/** What grows in the countryside and in the cottage garden, and the rules of the farm stand. No timers, no losing. */
export interface Crop { id: string; name: string; seasons: Season[]; /** A flower, not food. */ flower?: boolean }
export const CROPS: readonly Crop[] = [
  { id: 'tulip', name: 'Tulips', seasons: ['spring'], flower: true }, { id: 'strawberry', name: 'Strawberries', seasons: ['spring', 'summer'] }, { id: 'carrot', name: 'Carrots', seasons: ['spring', 'autumn', 'winter'] }, { id: 'cabbage', name: 'Cabbage', seasons: ['spring', 'winter'] },
  { id: 'sunflower', name: 'Sunflowers', seasons: ['summer'], flower: true }, { id: 'tomato', name: 'Tomatoes', seasons: ['summer'] }, { id: 'corn', name: 'Corn', seasons: ['summer', 'autumn'] }, { id: 'apple', name: 'Apples', seasons: ['autumn'] },
  { id: 'pumpkin', name: 'Pumpkins', seasons: ['autumn'] }, { id: 'beet', name: 'Beets', seasons: ['winter'] }, { id: 'holly', name: 'Holly', seasons: ['winter'], flower: true },
];
export const cropOf = (id: string): Crop => CROPS.find((c) => c.id === id) ?? CROPS[0]!;
/** The four things the farm grows in a season. */
export const inSeason = (s: Season): Crop[] => CROPS.filter((c) => c.seasons.includes(s));

export type Basket = Record<string, number>;
export const count = (b: Basket): number => Object.values(b).reduce((a, n) => a + n, 0);
/** A basket as a list, one entry for each thing in it. */
export const listOf = (b: Basket): string[] => Object.entries(b).flatMap(([id, n]) => Array.from({ length: n }, () => id));
export const CUSTOMERS = 4; export const FULL = 6;
/** Each customer pays this, and there is a thank-you at the end. */
export const TIP = 4; export const BONUS = 5;
/** The patch: four across, three deep. */
export const COLS = 4; export const ROWS = 3;

export type Rand = () => number;
const mix = <T,>(l: readonly T[], rand: Rand): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
/** What stands ready in the patch today: three of everything, well mixed. */
export const makePatch = (s: Season, rand: Rand = Math.random): string[] => mix(inSeason(s).flatMap((c) => Array.from({ length: (COLS * ROWS) / 4 }, () => c.id)), rand);
/** Baskets to fill. They grow a little with each customer; once she has been before, someone wants six of the same. */
export function makeBaskets(s: Season, visit: number, rand: Rand = Math.random): Basket[] {
  const ids = inSeason(s).map((c) => c.id); const silly = visit > 0 ? 1 + Math.floor(rand() * (CUSTOMERS - 1)) : -1; const out: Basket[] = [];
  for (let i = 0; i < CUSTOMERS; i++) {
    if (i === silly) { out.push({ [ids[Math.floor(rand() * ids.length)]!]: FULL }); continue; }
    const all = Math.min(5, 3 + Math.floor((i + Math.min(visit, 1)) / 2)); const kinds = mix(ids, rand).slice(0, i === 0 ? 2 : 2 + Math.floor(rand() * 2)); const b: Basket = {}; for (let n = 0; n < all; n++) { const id = kinds[n % kinds.length]!; b[id] = (b[id] ?? 0) + 1; } out.push(b);
  }
  return out;
}
/** Everyone leaves happy: just right, almost, or very silly. */
export function moodOf(want: Basket, made: Basket): 'love' | 'giggle' | 'silly' {
  const ids = new Set([...Object.keys(want), ...Object.keys(made)]); let right = 0; for (const id of ids) right += Math.min(want[id] ?? 0, made[id] ?? 0);
  return right === count(want) && right === count(made) ? 'love' : right * 2 >= count(want) ? 'giggle' : 'silly';
}

const leafy = (c: string, n: number, h: number, w: number, y = 0): Part[] => Array.from({ length: n }, (_, i): Part => ({ s: 'ball', d: [0.03, h, 0.05], p: [Math.sin(i / n * 6.283) * w, y, Math.cos(i / n * 6.283) * w], e: [Math.cos(i / n * 6.283) * 28, 0, -Math.sin(i / n * 6.283) * 28], c, n: 6 }));
/** One picked thing, about 20 cm, standing on y = 0. */
export function goodParts(id: string): Part[] {
  switch (id) {
    case 'strawberry': return [{ s: 'cone', d: [0.075, 0.13], p: [0, 0.13, 0], e: [180, 0, 0], c: 'red', n: 12 }, { s: 'ball', d: [0.077, 0.035, 0.077], p: [0, 0.1, 0], c: 'red', n: 12 }, ...leafy('leaf', 5, 0.022, 0.04, 0.155), ...[0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.008], p: [(i % 2 ? 0.026 : -0.03), 0.05 + i * 0.022, 0.05 + i * 0.006], c: 'yellow', n: 5 }))];
    case 'carrot': return [{ s: 'cone', d: [0.05, 0.24], p: [0, 0.24, 0], e: [180, 0, 0], c: 'orange', n: 11 }, { s: 'ball', d: [0.05, 0.02, 0.05], p: [0, 0.225, 0], c: 'orange', n: 11 }, ...leafy('leaf', 4, 0.07, 0.025, 0.24)];
    case 'cabbage': return [{ s: 'ball', d: [0.11, 0.1, 0.11], c: '#b9e59a', n: 14 }, ...[0, 1, 2, 3, 4].map((i): Part => ({ s: 'ball', d: [0.09, 0.075, 0.03], p: [Math.sin(i * 1.257) * 0.085, 0.01, Math.cos(i * 1.257) * 0.085], e: [-18, i * 72, 0], c: i % 2 ? '#8fd27c' : '#a3dc8a', n: 9 }))];
    case 'tomato': return [{ s: 'ball', d: [0.095, 0.08, 0.095], c: '#ff5a48', n: 14 }, ...leafy('leafd', 5, 0.012, 0.035, 0.15)];
    case 'corn': return [{ s: 'ball', d: [0.055, 0.15, 0.055], p: [0, 0.03, 0], c: 'yellow', n: 12 }, ...[0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.045, 0.1, 0.02], p: [Math.sin(i * 1.57) * 0.045, 0, Math.cos(i * 1.57) * 0.045], e: [14 * Math.cos(i * 1.57), i * 90, -14 * Math.sin(i * 1.57)], c: 'leafl', n: 8 }))];
    case 'apple': return [{ s: 'ball', d: [0.09, 0.085, 0.09], c: 'red', n: 14 }, { s: 'cyl', d: [0.008, 0.06], p: [0, 0.15, 0], e: [0, 0, -12], c: 'woodd', n: 5 }, { s: 'ball', d: [0.045, 0.01, 0.022], p: [0.045, 0.185, 0], e: [0, 0, 20], c: 'leaf', n: 7 }];
    case 'pumpkin': return [{ s: 'ball', d: [0.12, 0.09, 0.12], c: '#f58a3c', n: 14 }, { s: 'ball', d: [0.075, 0.094, 0.127], c: '#ffa552', n: 11 }, { s: 'cyl', d: [0.016, 0.05, 0.022], p: [0, 0.17, 0], c: '#6f9a4a', n: 6 }];
    case 'beet': return [{ s: 'ball', d: [0.08, 0.075, 0.08], p: [0, 0.03, 0], c: '#c23a78', n: 13 }, { s: 'cone', d: [0.025, 0.06], p: [0, 0.05, 0], e: [180, 0, 0], c: '#c23a78', n: 7 }, ...leafy('#5cbf6a', 4, 0.075, 0.03, 0.17)];
    case 'holly': return [...[0, 1, 2, 3].map((i): Part => ({ s: 'flat', shape: 'leaf', d: [0.11, 0.2, 0.02], p: [Math.sin(i * 1.57 + 0.6) * 0.08, 0.13 + (i % 2) * 0.03, 0.02 * (i % 2)], e: [0, 0, -i * 90 - 35], c: i % 2 ? 'leafd' : '#2f8a5a' })), ...[[0, 0.15], [0.05, 0.11], [-0.045, 0.1]].map(([x, y]): Part => ({ s: 'ball', d: [0.034], p: [x!, y!, 0.05], c: 'red', n: 9 }))];
    case 'sunflower': return [{ s: 'cyl', d: [0.012, 0.24], c: 'leaf', n: 5 }, { s: 'cyl', d: [0.12, 0.022], p: [0, 0.25, 0], e: [72, 0, 0], c: '#ffc832', n: 12 }, { s: 'cyl', d: [0.06, 0.03], p: [0, 0.25, 0.003], e: [72, 0, 0], c: '#8a4f2c', n: 11 }];
    default: return [-1, 0, 1].flatMap((i): Part[] => [{ s: 'cyl', d: [0.009, 0.2 - Math.abs(i) * 0.03], p: [i * 0.045, 0, 0], e: [0, 0, -i * 8], c: 'leaf', n: 5 }, { s: 'ball', d: [0.04, 0.045, 0.04], p: [i * 0.075, 0.18 - Math.abs(i) * 0.03, 0], c: ['#ff5a92', '#ffd95e', '#cdb1ff'][i + 1]!, n: 9 }]);
  }
}
/** A plant in the ground. Stage 0: just planted, 1: growing, 2: ready to pick. */
export function plantParts(id: string, stage: number): Part[] {
  const soil: Part = { s: 'ball', d: [0.2, 0.06, 0.17], p: [0, -0.05, 0], c: '#8a6250', n: 12 };
  if (stage <= 0) return [soil, ...[-1, 1].map((s): Part => ({ s: 'ball', d: [0.055, 0.014, 0.03], p: [s * 0.045, 0.1, 0], e: [0, 0, s * 24], c: 'leafl', n: 8 })), { s: 'cyl', d: [0.01, 0.09], p: [0, 0.02, 0], c: 'leaf', n: 5 }];
  const big = stage > 1; const k = big ? 1 : 0.62; const up = (p: Part[], y: number, x = 0, z = 0, m = 1): Part[] => p.map((q) => ({ ...q, d: q.s === 'dome' ? q.d : q.d.map((v) => v * m), p: [(q.p?.[0] ?? 0) * m + x, (q.p?.[1] ?? 0) * m + y, (q.p?.[2] ?? 0) * m + z] }));
  const bush = (c: string, h: number, w: number): Part[] => [[0, 0, 0, 1], [0.6, 0, 0.3, 0.75], [-0.6, 0, 0.25, 0.75], [0.1, 0, -0.5, 0.7]].map(([x, , z, m]): Part => ({ s: 'ball', d: [w * m! * k, h * m! * k, w * m! * k], p: [x! * w * k, 0, z! * w * k], c, n: 9 }));
  switch (id) {
    case 'carrot': return [soil, ...leafy('leaf', 6, 0.15 * k, 0.05 * k, 0), ...leafy('leafl', 3, 0.12 * k, 0.02, 0.04), ...(big ? [{ s: 'ball', d: [0.065, 0.05, 0.065], p: [0, -0.01, 0], c: 'orange', n: 11 } as Part] : [])];
    case 'beet': return [soil, ...leafy('#5cbf6a', 6, 0.15 * k, 0.05 * k, 0.02), ...(big ? [{ s: 'ball', d: [0.09, 0.07, 0.09], p: [0, -0.02, 0], c: '#c23a78', n: 11 } as Part] : [])];
    case 'cabbage': return [soil, ...up(goodParts('cabbage'), 0, 0, 0, 1.5 * k)];
    case 'strawberry': return [soil, ...bush('leaf', 0.1, 0.13), ...(big ? [[-0.12, 0.1, 0.8], [0.13, 0.08, 0.75], [0.01, 0.13, 0.85]].flatMap(([x, z, m]) => up(goodParts('strawberry'), 0.02, x, z! + 0.03, m)) : [{ s: 'ball', d: [0.03, 0.02, 0.03], p: [0.05, 0.1, 0.06], c: 'white', n: 7 } as Part])];
    case 'tomato': return [soil, { s: 'cyl', d: [0.014, 0.62 * k], c: 'wood', n: 5 }, ...[0, 1, 2].map((i): Part => ({ s: 'ball', d: [0.13 * k, 0.1 * k, 0.11 * k], p: [(i % 2 ? 0.05 : -0.04) * k, (0.08 + i * 0.16) * k, 0], c: i % 2 ? 'leaf' : 'leafd', n: 9 })), ...(big ? [[-0.1, 0.16], [0.09, 0.28], [-0.03, 0.42]].flatMap(([x, y]) => up(goodParts('tomato'), y! - 0.05, x, 0.1, 0.62)) : [])];
    case 'corn': return [soil, { s: 'cyl', d: [0.022, 0.8 * k], c: 'leaf', n: 6 }, ...[0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.2 * k, 0.018, 0.04], p: [(i % 2 ? 0.13 : -0.13) * k, (0.22 + i * 0.13) * k, 0.02], e: [0, i * 24, (i % 2 ? 1 : -1) * 32], c: i % 2 ? 'leafl' : 'leaf', n: 8 })), ...(big ? [...up(goodParts('corn'), 0.42, 0.06, 0.05, 0.95), { s: 'cone', d: [0.05, 0.16], p: [0, 0.78, 0], c: 'yellow', n: 6 } as Part] : [])];
    case 'apple': return [soil, { s: 'cyl', d: [0.035, 0.36 * k, 0.025], c: 'woodd', n: 7 }, ...[[0, 0.28, 0.2], [-0.13, 0.26, 0.14], [0.13, 0.25, 0.14]].map(([x, y, r]): Part => ({ s: 'ball', d: [r! * k, r! * 0.92 * k, r! * 0.85 * k], p: [x! * k, y! * k, 0], c: 'leaf', n: 11 })), ...(big ? [[-0.15, 0.32, 0.12], [0.03, 0.27, 0.19], [0.15, 0.38, 0.12], [-0.01, 0.48, 0.16]].map(([x, y, z]): Part => ({ s: 'ball', d: [0.055], p: [x!, y!, z!], c: 'red', n: 9 })) : [])];
    case 'pumpkin': return [soil, { s: 'tube', d: [0.014], pts: [[-0.2, 0.03, 0.08], [-0.08, 0.1, 0.12], [0.05, 0.04, 0.16], [0.22, 0.06, 0.1]], c: 'leaf', n: 3 }, ...[-0.17, 0.2].map((x): Part => ({ s: 'ball', d: [0.09, 0.02, 0.08], p: [x, 0.08, 0.08], e: [20, 0, x * 60], c: 'leaf', n: 8 })), ...(big ? up(goodParts('pumpkin'), 0, 0, 0, 1.6) : [{ s: 'ball', d: [0.06, 0.045, 0.06], p: [0.02, 0.02, 0.06], c: '#a9d06a', n: 10 } as Part])];
    case 'holly': return [soil, ...bush('leafd', 0.17, 0.14), ...(big ? [[-0.1, 0.16, 0.12], [0.07, 0.2, 0.12], [0.13, 0.1, 0.13], [-0.03, 0.27, 0.05], [-0.02, 0.08, 0.17]].map(([x, y, z]): Part => ({ s: 'ball', d: [0.035], p: [x!, y!, z!], c: 'red', n: 8 })) : [])];
    case 'sunflower': return [soil, { s: 'cyl', d: [0.02, 0.72 * k], c: 'leaf', n: 6 }, ...[0, 1].map((i): Part => ({ s: 'ball', d: [0.12 * k, 0.02, 0.06], p: [(i ? 0.1 : -0.1) * k, (0.24 + i * 0.12) * k, 0], e: [0, 0, i ? 26 : -26], c: 'leafl', n: 8 })), ...(big ? [{ s: 'cyl', d: [0.19, 0.03], p: [0, 0.74, 0], e: [76, 0, 0], c: '#ffc832', n: 13 }, { s: 'cyl', d: [0.095, 0.045], p: [0, 0.74, 0.004], e: [76, 0, 0], c: '#8a4f2c', n: 12 }] as Part[] : [{ s: 'ball', d: [0.05, 0.06, 0.05], p: [0, 0.44, 0], c: 'leafl', n: 9 } as Part])];
    default: return [soil, ...[[-0.1, 0.02, 0], [0.02, 0.06, 1], [0.12, -0.01, 2], [-0.02, -0.08, 3]].flatMap(([x, z, i]): Part[] => [{ s: 'cyl', d: [0.012, 0.3 * k], p: [x!, 0, z!], c: 'leaf', n: 5 }, { s: 'ball', d: [0.03, 0.13 * k, 0.03], p: [x! + 0.045, 0, z!], e: [0, 0, -14], c: 'leafl', n: 6 }, { s: 'ball', d: big ? [0.06, 0.07, 0.06] : [0.025, 0.04, 0.025], p: [x!, 0.27 * k, z!], c: big ? ['#ff5a92', '#ffd95e', '#cdb1ff', '#ff8a5c'][i!]! : 'leafl', n: 9 }])];
  }
}

/* ---------- The cottage garden: plants are ready the next time she comes ---------- */
/** `at` is the number of the visit it was planted on. */
export interface Plant { crop: string; at: number }
export interface Garden { visit: number; beds: (Plant | null)[] }
export const BEDS = 6;
export const emptyGarden = (): Garden => ({ visit: 0, beds: Array.from({ length: BEDS }, () => null) });
export const plant = (g: Garden, i: number, crop: string): Garden => (i < 0 || i >= BEDS || g.beds[i] ? g : { ...g, beds: g.beds.map((b, k) => (k === i ? { crop, at: g.visit } : b)) });
export const harvest = (g: Garden, i: number): Garden => ({ ...g, beds: g.beds.map((b, k) => (k === i ? null : b)) });
/** Everything planted before is ready now. The very first time, one plant is already waiting for her. */
export const arrive = (g: Garden, first = 'strawberry'): Garden => ({ visit: g.visit + 1, beds: g.visit === 0 && g.beds.every((b) => !b) ? g.beds.map((b, i) => (i === 3 ? { crop: first, at: 0 } : b)) : g.beds });
/** What one picked plant pays. */
export const PICKED = 2;
/** Just planted on this visit, or ready. */
export const stageOf = (g: Garden, i: number): 0 | 2 => ((g.beds[i]?.at ?? g.visit) < g.visit ? 2 : 0);
/** Anything a save may hold, made safe. */
export function fitGarden(v: unknown): Garden {
  const r = (typeof v === 'object' && v ? v : {}) as { visit?: unknown; beds?: unknown }; const n = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0); const beds = Array.isArray(r.beds) ? r.beds : [];
  return { visit: n(r.visit), beds: Array.from({ length: BEDS }, (_, i) => { const b = beds[i] as { crop?: unknown; at?: unknown } | null | undefined; return b && CROPS.some((c) => c.id === b.crop) ? { crop: b.crop as string, at: n(b.at) } : null; }) };
}
