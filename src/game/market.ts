import { CROPS } from './farm';
import { bill, ingredient, isStaple, missing, recipe, shop, type Errand, type Pantry } from './pantry';
import type { Season } from './types';

/** The two food stores: what stands on which shelf, what it costs, the cart, and the shopping list. Nothing here can fail. */
export type StoreId = 'grocery' | 'market';
/** `rows`: from the top shelf down. `kind`: how it is built (see world/shopping.ts and tools/more_food.py). `sign`: what hangs over it. */
export interface Shelf { id: string; name: string; col: string; kind: 'wall' | 'stand' | 'ice'; rows: string[][]; sign: string }
const VEG = [['tomato', 'bell-pepper', 'corn', 'eggplant'], ['carrot', 'cucumber', 'zucchini', 'beet'], ['potato', 'onion', 'garlic', 'chili']];
const FRUIT = [['banana', 'mango', 'apple', 'pumpkin'], ['strawberry', 'kiwi', 'avocado', 'plantain'], ['blueberry', 'lemon', 'lime', 'ginger']];
const GREENS = [['cilantro', 'parsley', 'basil', 'mint'], ['lettuce', 'spinach', 'cabbage', 'scallion'], ['mushroom', 'green-beans', 'okra', 'bean-sprouts']];
export const SHELVES: Record<StoreId, Shelf[]> = {
  grocery: [
    { id: 'greens', name: 'Greens and herbs', col: '#3f9d63', kind: 'wall', sign: 'lettuce', rows: GREENS },
    { id: 'bakery', name: 'Bakery', col: '#d98a3d', kind: 'wall', sign: 'bread', rows: [['bread', 'buns'], ['pita', 'tortilla']] },
    { id: 'dairy', name: 'Milk and cheese', col: '#4f9fe0', kind: 'wall', sign: 'milk', rows: [['yogurt', 'mozzarella', 'feta'], ['butter', 'cheddar', 'mascarpone', 'parmesan'], ['milk', 'cream', 'egg']] },
    { id: 'fish', name: 'Fish and meat', col: '#1f9c9c', kind: 'ice', sign: 'salmon', rows: [['tofu', 'sausage', 'chicken'], ['shrimp', 'salmon', 'beef']] },
    { id: 'sweet', name: 'Baking', col: '#e8649a', kind: 'wall', sign: 'chocolate', rows: [['cocoa', 'yeast', 'chocolate', 'coffee'], ['honey', 'jam', 'condensed-milk', 'peanuts'], ['flour', 'sugar', 'ladyfingers']] },
    { id: 'dry', name: 'Pasta and rice', col: '#e8a62a', kind: 'wall', sign: 'pasta', rows: [['tomato-paste', 'coconut-milk', 'olives', 'rice-paper'], ['beans', 'chickpeas', 'lentils', 'broth'], ['pasta', 'noodles', 'rice'], ['masa', 'teff']] },
    { id: 'world', name: 'Around the world', col: '#d9503f', kind: 'wall', sign: 'kimchi', rows: [['berbere', 'garam-masala', 'ras-el-hanout', 'saffron'], ['sesame', 'tahini', 'tamarind', 'curry-paste'], ['miso', 'gochujang', 'kimchi'], ['soy-sauce', 'fish-sauce', 'nori']] },
    { id: 'veg', name: 'Vegetables', col: '#7ab33d', kind: 'stand', sign: 'carrot', rows: VEG },
    { id: 'fruit', name: 'Fruit', col: '#ff7f5c', kind: 'stand', sign: 'strawberry', rows: FRUIT },
    { id: 'spice', name: 'Spices', col: '#8a5ac8', kind: 'stand', sign: 'cinnamon', rows: [['dill', 'thyme', 'oregano'], ['vanilla', 'cardamom', 'cinnamon'], ['cumin', 'paprika', 'allspice']] },
  ],
  market: [
    { id: 'farm', name: 'Farm vegetables', col: '#6fa53a', kind: 'stand', sign: 'carrot', rows: VEG },
    { id: 'herbs', name: 'Greens and herbs', col: '#2f8f6a', kind: 'stand', sign: 'lettuce', rows: GREENS },
    { id: 'orchard', name: 'Fruit', col: '#f07a52', kind: 'stand', sign: 'strawberry', rows: FRUIT },
    { id: 'spices', name: 'Spices', col: '#c2452f', kind: 'stand', sign: 'cinnamon', rows: [['dill', 'thyme', 'oregano', 'vanilla', 'cardamom'], ['sesame', 'saffron', 'cinnamon', 'allspice', 'ras-el-hanout'], ['paprika', 'cumin', 'berbere', 'garam-masala']] },
    { id: 'cheese', name: 'Cheese and olives', col: '#e0a83a', kind: 'stand', sign: 'cheddar', rows: [['milk', 'cream', 'yogurt', 'tomato-paste', 'broth'], ['butter', 'egg', 'mascarpone', 'parmesan', 'tahini'], ['mozzarella', 'cheddar', 'feta', 'olives']] },
    { id: 'icefish', name: 'Fish and meat', col: '#2c87b8', kind: 'ice', sign: 'salmon', rows: [['tofu', 'sausage', 'chicken'], ['shrimp', 'salmon', 'beef']] },
    { id: 'oven', name: 'Bread and flour', col: '#b8733a', kind: 'stand', sign: 'bread', rows: [['bread', 'buns', 'pita', 'tortilla'], ['flour', 'sugar', 'yeast'], ['beans', 'chickpeas', 'lentils']] },
    { id: 'noodle', name: 'Noodles and rice', col: '#d9503f', kind: 'stand', sign: 'noodles', rows: [['soy-sauce', 'fish-sauce', 'coconut-milk', 'miso', 'gochujang'], ['nori', 'kimchi', 'curry-paste', 'tamarind', 'rice-paper'], ['noodles', 'rice', 'pasta', 'masa', 'teff']] },
    { id: 'sweets', name: 'Sweets and coffee', col: '#b8568f', kind: 'stand', sign: 'chocolate', rows: [['coffee', 'cocoa', 'chocolate'], ['honey', 'jam', 'condensed-milk'], ['peanuts', 'ladyfingers']] },
  ],
};
export const things = (s: Shelf): string[] => s.rows.flat();
export const shelfOf = (store: StoreId, id: string): Shelf | undefined => SHELVES[store].find((s) => things(s).includes(id));

/* ---------- Paying ---------- */
/** Straight from the people who made it: each thing is one coin less at the market, but never free. */
export const priceAt = (store: StoreId, id: string): number => { const p = ingredient(id)?.price ?? 0; return store === 'market' && p ? Math.max(1, p - 1) : p; };
export const sum = (store: StoreId, packets: readonly string[], free = false): number => (free ? 0 : store === 'grocery' ? bill(packets, false).total : packets.reduce((a, id) => a + priceAt(store, id), 0));
/** Pay at this store and put it all away, or null when there are not enough coins. */
export function pay(store: StoreId, s: { coins: number; pantry: Pantry; free: boolean }, packets: readonly string[]): { coins: number; pantry: Pantry } | null {
  const less = sum('grocery', packets, s.free) - sum(store, packets, s.free); const out = shop({ ...s, coins: s.coins + less }, packets, false); return out;
}

/* ---------- The list ---------- */
/** What she came for: everything the dish needs that is not at home yet. */
export const wanted = (e: Errand | null, p: Pantry): string[] => { const r = e && recipe(e.recipe); return r ? missing(p, r.needs) : []; };
/** What is on the list and neither in the cart nor at home. */
export const toFind = (list: readonly string[], cart: readonly string[], p: Pantry): string[] => list.filter((id) => !isStaple(id) && !cart.includes(id) && !((p[id] ?? 0) >= 1));
/** Things that grow right now lie at the front of the farm stall. */
export const freshNow = (s: Season): string[] => CROPS.filter((c) => !c.flower && c.seasons.includes(s)).map((c) => c.id);

/* ---------- The cart ---------- */
export const CART_MAX = 40;
export interface Size { w: number; h: number; d: number }
export interface Lying { x: number; y: number; z: number; turn: number; tip: number }
/** How things pile up in a basket of W by D: each new thing takes the lowest place that is left. Always the same for the same things. */
export function pileUp(sizes: readonly Size[], W: number, D: number): Lying[] {
  const nx = 8; const nz = 6; const top = new Float32Array(nx * nz); const out: Lying[] = [];
  sizes.forEach((s, n) => {
    const a = Math.min(nx, Math.max(1, Math.round(s.w / W * nx))); const b = Math.min(nz, Math.max(1, Math.round(s.d / D * nz))); let best = 0; let low = Infinity;
    for (let j = 0; j + b <= nz; j++) for (let i = 0; i + a <= nx; i++) { let y = 0; for (let v = 0; v < b; v++) for (let u = 0; u < a; u++) y = Math.max(y, top[(j + v) * nx + i + u]!); const q = y + ((i * 5 + j * 3 + n * 7) % 11) * 0.004; if (q < low) { low = q; best = j * nx + i; } }
    const i = best % nx; const j = Math.floor(best / nx); let y = 0; for (let v = 0; v < b; v++) for (let u = 0; u < a; u++) y = Math.max(y, top[(j + v) * nx + i + u]!);
    for (let v = 0; v < b; v++) for (let u = 0; u < a; u++) top[(j + v) * nx + i + u] = y + s.h * 0.72;
    out.push({ x: (i + a / 2) / nx * W - W / 2, y, z: (j + b / 2) / nz * D - D / 2, turn: (n * 47) % 70 - 35, tip: y > 0 ? (n * 31) % 24 - 12 : 0 });
  });
  return out;
}

/* ---------- The stock job ---------- */
export const JOB_PAY = 12; export const JOB_THINGS = 8;
/** Four shelves and eight things that belong on them, well mixed. */
export function makeJob(rand: () => number = Math.random): { bins: Shelf[]; things: string[] } {
  const mix = <T,>(l: readonly T[]): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
  const bins = mix(SHELVES.grocery.filter((s) => ['greens', 'bakery', 'dairy', 'fish', 'veg', 'fruit'].includes(s.id))).slice(0, 4); return { bins, things: mix(bins.flatMap((b) => mix(things(b)).slice(0, JOB_THINGS / 4))) };
}
