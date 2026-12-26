import { ingredient, type Recipe, type Step } from './pantry';

/** The rules of cooking by hand: what each step of a recipe asks of her, where it happens and how it went. No three, no React. Nothing can fail. */

/** How the hand moves. Every verb belongs to one of these, and each looks different on the counter. */
export type Move = 'cut' | 'peel' | 'grate' | 'crack' | 'press' | 'blend' | 'stir' | 'toss' | 'knead' | 'roll' | 'shape' | 'rub' | 'rope' | 'lattice' | 'fold' | 'rollup' | 'skewer' | 'stack' | 'layer' | 'dip' | 'flip' | 'boil' | 'simmer' | 'steam' | 'grill' | 'bake' | 'pour' | 'paint' | 'sprinkle' | 'trail' | 'place';
/** The board and plate, the hob, or the front of the oven. */
export type Zone = 'work' | 'fire' | 'oven';
export type Form = 'liquid' | 'powder' | 'cream' | 'solid';
/** The picture of the moving hand: what the finger does. */
export type Hand = 'tap' | 'swipe' | 'rub' | 'round' | 'hold' | 'flick' | 'lift' | 'trail';
export interface Task {
  i: number; do: string; step: Step; move: Move; zone: Zone; of: string[]; n: number;
  /** Two words at most. */ word: string; hand: Hand;
  /** What the pan or bowl holds from the step before goes on in this one. */ keep: boolean;
  /** Only finishing touches are left: she works on the finished dish. */ onDish: boolean;
  /** She decides when it is enough. */ free: boolean;
}
interface Verb { move: Move; word: string; hand: Hand; zone?: Zone; free?: boolean }
export const VERBS: Record<string, Verb> = {
  chop: { move: 'cut', word: 'Chop', hand: 'tap' }, slice: { move: 'cut', word: 'Slice', hand: 'tap' }, peel: { move: 'peel', word: 'Peel', hand: 'swipe' }, grate: { move: 'grate', word: 'Grate', hand: 'rub' },
  crack: { move: 'crack', word: 'Crack the eggs', hand: 'tap' }, mash: { move: 'press', word: 'Mash', hand: 'tap' }, squeeze: { move: 'press', word: 'Squeeze', hand: 'hold' }, blend: { move: 'blend', word: 'Hold to blend', hand: 'hold' },
  mix: { move: 'stir', word: 'Mix', hand: 'round' }, whisk: { move: 'stir', word: 'Whisk', hand: 'round' }, stir: { move: 'stir', word: 'Stir', hand: 'round', zone: 'fire' }, toss: { move: 'toss', word: 'Toss it up', hand: 'flick' },
  knead: { move: 'knead', word: 'Knead', hand: 'rub' }, roll: { move: 'roll', word: 'Roll it out', hand: 'rub' }, shape: { move: 'shape', word: 'Pat it flat', hand: 'tap' }, ball: { move: 'rub', word: 'Roll them round', hand: 'round' }, coat: { move: 'rub', word: 'Coat them', hand: 'round' }, rope: { move: 'rope', word: 'Roll a rope', hand: 'rub' }, lattice: { move: 'lattice', word: 'Weave the top', hand: 'swipe' },
  fold: { move: 'fold', word: 'Fold', hand: 'lift' }, rollup: { move: 'rollup', word: 'Roll it up', hand: 'lift' }, skewer: { move: 'skewer', word: 'Thread them on', hand: 'swipe' }, stack: { move: 'stack', word: 'Stack it up', hand: 'tap' }, layer: { move: 'layer', word: 'Build layers', hand: 'swipe' }, dip: { move: 'dip', word: 'Hold to dip', hand: 'hold' },
  flip: { move: 'flip', word: 'Flip', hand: 'flick', zone: 'fire' }, boil: { move: 'boil', word: 'Boil', hand: 'tap', zone: 'fire' }, simmer: { move: 'simmer', word: 'Pop the bubbles', hand: 'tap', zone: 'fire' }, steam: { move: 'steam', word: 'Lid on', hand: 'swipe', zone: 'fire' }, grill: { move: 'grill', word: 'Hold to grill', hand: 'hold', zone: 'fire' }, bake: { move: 'bake', word: 'Into the oven', hand: 'swipe', zone: 'oven' },
  pour: { move: 'pour', word: 'Hold to pour', hand: 'hold' }, spread: { move: 'paint', word: 'Spread', hand: 'trail' }, brush: { move: 'paint', word: 'Brush it on', hand: 'trail' }, sprinkle: { move: 'sprinkle', word: 'Sprinkle', hand: 'trail', free: true }, drizzle: { move: 'trail', word: 'Drizzle', hand: 'trail', free: true }, swirl: { move: 'trail', word: 'Swirl', hand: 'trail' },
  arrange: { move: 'place', word: 'Your way', hand: 'tap', free: true }, top: { move: 'place', word: 'Toppings', hand: 'tap', free: true }, garnish: { move: 'place', word: 'Finish it', hand: 'tap', free: true },
};
const FINISH = new Set(['garnish', 'sprinkle', 'drizzle']);
const finishing = (s: Step): boolean => FINISH.has(s.do) || (s.do === 'pour' && s.pan === 'dish');
/** How many things a step is about when the recipe does not say. */
const COUNT: Partial<Record<Move, number>> = { flip: 1, fold: 2, rope: 3, skewer: 3, grill: 3, steam: 6, rub: 6, stack: 1, layer: 2, dip: 5, crack: 2 };
const SHARED = new Set(['crack', 'mash', 'squeeze']);

/** What to do for a dish, step by step, worked out from the recipe alone. */
export function plan(r: Recipe): Task[] {
  let end = r.steps.length; while (end > 0 && finishing(r.steps[end - 1]!)) end--;
  let pan = ''; let boiled = false;
  return r.steps.map((step, i) => {
    const v = VERBS[step.do]; if (!v) throw new Error(`No way to ${step.do}`); const before = r.steps[i - 1]; const next = r.steps[i + 1]; const onFire = !!step.pan && step.pan !== 'dish';
    let zone: Zone = v.zone ?? (onFire ? 'fire' : 'work'); let keep = false; const { move } = v;
    if (zone === 'fire') { keep = !!step.pan && step.pan === pan && !boiled && move !== 'boil' && move !== 'flip' && move !== 'steam' && move !== 'grill' && move !== 'trail'; pan = step.pan ?? move; boiled = move === 'boil' || move === 'flip' || move === 'trail'; }
    // What she lays out in a wide pan or a tagine stays in it.
    else if (move === 'place' && i < end && (pan === 'wide' || pan === 'tagine') && before && before.pan !== 'pan' && r.steps.slice(0, i).some((s) => s.pan === pan && s.do !== 'swirl')) { zone = 'fire'; keep = true; }
    else if (move === 'stir' || move === 'press' || move === 'blend' || move === 'toss') keep = !!before && SHARED.has(before.do) && move !== 'blend';
    const n = step.n ?? (move === 'shape' || move === 'dip' ? next?.n ?? (move === 'dip' && step.of?.[0] === 'rice-paper' ? 1 : move === 'dip' ? 5 : 1) : COUNT[move] ?? 1);
    return { i, do: step.do, step, move, zone, of: step.of ?? [], n, word: v.word, hand: v.hand, keep, onDish: i >= end, free: !!v.free };
  });
}

/* ---------- What things are like ---------- */
const LIQUID = ['water', 'milk', 'oil', 'broth', 'soy-sauce', 'fish-sauce', 'coconut-milk', 'honey', 'coffee', 'condensed-milk', 'tamarind', 'vanilla']; const CREAM = ['yogurt', 'cream', 'mascarpone', 'tahini', 'tomato-paste', 'miso', 'gochujang', 'curry-paste', 'jam', 'butter', 'hummus']; const POWDER = ['flour', 'sugar', 'cocoa', 'masa', 'teff', 'salt', 'pepper', 'yeast', 'saffron', 'oregano', 'thyme', 'dill', 'berbere', 'garam-masala', 'ras-el-hanout', 'cinnamon', 'cumin', 'paprika', 'allspice', 'cardamom'];
export const formOf = (id: string): Form => (LIQUID.includes(id) ? 'liquid' : CREAM.includes(id) ? 'cream' : POWDER.includes(id) || ingredient(id)?.aisle === 'spice' ? 'powder' : 'solid');
/** The color of a thing where it is poured, melted, grated or cut open. */
const INK: Record<string, string> = {
  water: '#cfe9f2', milk: '#fffaf0', oil: '#f0cf5a', broth: '#d9a24e', 'soy-sauce': '#3d1f14', 'fish-sauce': '#a8622b', 'coconut-milk': '#fffaf2', honey: '#eda32c', coffee: '#4a2a18', 'condensed-milk': '#f8e6be', tamarind: '#7a3d1f', vanilla: '#6b4325',
  yogurt: '#fffdf8', cream: '#fff8ea', mascarpone: '#fff6df', tahini: '#e6cb98', 'tomato-paste': '#b8301f', miso: '#b9793a', gochujang: '#b3261a', 'curry-paste': '#6f9440', jam: '#a02348', butter: '#ffe08a', hummus: '#ead2a0',
  flour: '#fdf6e8', sugar: '#ffffff', cocoa: '#5b3220', masa: '#fbe6a2', teff: '#a98468', salt: '#ffffff', pepper: '#4b3a34', yeast: '#cfa970', saffron: '#d9481c', oregano: '#7d8f45', thyme: '#6f8f4b', dill: '#4f9a4a', berbere: '#a8341d', 'garam-masala': '#a5682f', 'ras-el-hanout': '#c07a30', cinnamon: '#a4602c', cumin: '#a97b3c', paprika: '#c8361c', allspice: '#6d4327', cardamom: '#9aa868',
  tomato: '#e2472f', onion: '#f6ead8', garlic: '#fbf1dc', carrot: '#f5892f', potato: '#f5dc92', 'bell-pepper': '#e0392b', chili: '#d6281f', cucumber: '#cfe8a4', lettuce: '#8fcb5a', spinach: '#3f8f42', cabbage: '#cfe2a4', eggplant: '#f1e6c4', zucchini: '#dfe9a8', mushroom: '#ead9c0', corn: '#f9cf45', beet: '#93204f', pumpkin: '#f39a32', avocado: '#c9dc74', scallion: '#7fbf55', 'bean-sprouts': '#fbf6e0', ginger: '#efd28a', okra: '#7fb04c', plantain: '#f4d47c', 'green-beans': '#5fa845', lemon: '#fbe04f', lime: '#a9d14e', apple: '#fbf0c6', banana: '#fbeaa8', strawberry: '#e83a46', blueberry: '#44549c', mango: '#fbb02f', kiwi: '#8fc441', cilantro: '#4fa446', parsley: '#4a9c40', basil: '#3f9a48', mint: '#58b67a',
  egg: '#ffc02e', mozzarella: '#fffdf4', cheddar: '#f8ac38', parmesan: '#f8e3a0', feta: '#fffdf6', chicken: '#f6cdb0', beef: '#c4473f', sausage: '#b4503a', shrimp: '#f7a48a', salmon: '#fa8a60', tofu: '#fff6e2', rice: '#fffdf4', pasta: '#f5d47a', noodles: '#f8e3a6', 'rice-paper': '#f4f1ea', beans: '#33222a', chickpeas: '#ecc888', lentils: '#d9713a', peanuts: '#dba561', chocolate: '#4c2716', ladyfingers: '#efc685', olives: '#54603a', sesame: '#f8e9c2', nori: '#1f3a2c', kimchi: '#dd5a34', bread: '#f7e0b0', buns: '#dd9a4c', pita: '#efd5a0', tortilla: '#f3d27e',
};
export const inkOf = (id: string): string => INK[id] ?? '#f0d9a8';
/** Peel and skin come off to show this. */
export const nameOf = (id: string): string => ingredient(id)?.name ?? id.charAt(0).toUpperCase() + id.slice(1);
/** A number of cuts that feels quick, however much there is to cut. */
export const cutsFor = (count: number, cut = 'dice'): number => Math.max(3, [8, 6, 5, 4, 4, 3][Math.min(5, count - 1)]! - (cut === 'chunk' || cut === 'cube' ? 1 : 0));

/* ---------- Where things could go. She may put them anywhere. ---------- */
/** Soft marks for a layout, within a circle of 1. */
export function layout(shape: string | undefined, n: number, row = 0, rows = 1): [number, number][] {
  const out: [number, number][] = []; const T = Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const k = n > 1 ? i / (n - 1) : 0.5;
    if (shape === 'ring') { const a = T * (row + (i + 0.5) / n) / rows - Math.PI / 2; const r = i % 2 ? 0.46 : 0.7; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
    else if (shape === 'spiral') { const m = n * rows; const j = i * rows + row; const q = (j + 0.6) / m; const a = Math.sqrt(q) * T * 2; const r = 0.82 * Math.sqrt(1 - q * 0.9); out.push([Math.cos(a) * r, Math.sin(a) * r]); }
    else if (shape === 'line') out.push([-0.62 + 1.24 * k, 0.1 + (row - (rows - 1) / 2) * 0.14]);
    else if (shape === 'mounds' || shape === 'bowl') { const a = T * (row + 0.25) / rows; const r = rows > 1 ? 0.44 : 0; const b = i * 2.4; const q = 0.2 * Math.sqrt(i / n); out.push([Math.cos(a) * r + Math.cos(b) * q, Math.sin(a) * r + Math.sin(b) * q]); }
    else if (shape === 'cone') { const a = T * (i + row / rows) / n; const r = 0.68 - row / rows * 0.5; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
    else { const a = (i * rows + row) * 2.39996 + 0.7; const r = 0.62 * Math.sqrt((i * rows + row + 0.4) / (n * rows)); out.push([Math.cos(a) * r, Math.sin(a) * r]); }
  }
  return out;
}

/* ---------- How it went ---------- */
/** A step done with care sparkles. */
export const CARE = 0.6;
export const sparkles = (care: number): boolean => care >= CARE;
/** One to three stars, never none: three when most steps sparkled. */
export function stars(cares: readonly number[]): 1 | 2 | 3 { if (!cares.length) return 1; const k = cares.filter(sparkles).length / cares.length; return k >= 0.66 ? 3 : k >= 0.3 ? 2 : 1; }
/** How even a row of widths is, 0 to 1. */
export function even(w: readonly number[]): number { if (w.length < 2) return 1; const m = w.reduce((a, b) => a + b, 0) / w.length; if (m <= 0) return 1; const v = Math.sqrt(w.reduce((a, b) => a + (b - m) ** 2, 0) / w.length) / m; return Math.max(0, Math.min(1, 1.25 - v)); }
/** Spread out nicely rather than all in one spot, 0 to 1. `r` is how wide the plate is. */
export function spreadOut(at: readonly (readonly [number, number])[], r: number): number { if (at.length < 3) return 1; const x = at.reduce((a, p) => a + p[0], 0) / at.length; const z = at.reduce((a, p) => a + p[1], 0) / at.length; const d = Math.sqrt(at.reduce((a, p) => a + (p[0] - x) ** 2 + (p[1] - z) ** 2, 0) / at.length); return Math.min(1, d / (r * 0.3)); }
