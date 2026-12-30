import { CROPS } from './farm';
import { bill, canCook, FOUND, INGREDIENTS, ingredient, missing, pickCrop, RECIPES, recipe, useUp, type Errand, type Pantry, type Recipe } from './pantry';

/** The rules around the cooking at home: finding a dish, getting what is missing, and what a finished dish brings. */
export const REGIONS = [
  { id: 'europe', name: 'Europe', tint: '#ffe3d3' }, { id: 'americas', name: 'Americas', tint: '#fff0c4' }, { id: 'africa', name: 'Africa', tint: '#ffdcb8' },
  { id: 'middle-east', name: 'Middle East', tint: '#e2efd0' }, { id: 'asia', name: 'Asia', tint: '#ffdbe2' }, { id: 'oceania', name: 'Oceania', tint: '#d2eef2' },
] as const;
export const tintOf = (region: string): string => REGIONS.find((r) => r.id === region)?.tint ?? '#fff3f8';

/** Where the pan goes, and where the food is kept. The iron stove in a living room only warms the feet. */
export const isCooker = (item: string): boolean => /(^|-)(stove|range|cooktop|oven)$/.test(item) && item !== 'wood-stove';
export const isFridge = (item: string): boolean => /(^|-)fridge$/.test(item);

/* ---------- The book ---------- */
export interface Pick { region?: string; /** Only what she has everything for. */ now?: boolean; /** Only dishes with this in them. */ with?: string; /** Everything she has done, for the recipes out of a library book. */ done?: readonly string[] }
/** Dishes for the pages she is looking at: what she can cook now first, then those with the least missing. */
export function pages(p: Pantry, q: Pick = {}): Recipe[] {
  const all = [...FOUND.filter((r) => q.done?.includes(`recipe:${r.id}`)), ...RECIPES]; const lack = new Map(all.map((r) => [r, missing(p, r.needs).length])); return all.filter((r) => (!q.region || r.region === q.region) && (!q.now || !lack.get(r)) && (!q.with || r.needs.includes(q.with))).sort((a, b) => Math.min(lack.get(a)!, 1) - Math.min(lack.get(b)!, 1));
}
/** What is in the fridge and the cupboard, in the order of the aisles. */
export const atHome = (p: Pantry): { id: string; n: number }[] => INGREDIENTS.flatMap((i) => (p[i.id] ? [{ id: i.id, n: p[i.id]! }] : []));

/* ---------- Getting what is missing ---------- */
export const MORE = 5;
/** One packet of each missing thing, and the extra ones she asked for. */
export const basket = (p: Pantry, r: Recipe, extra: Readonly<Record<string, number>> = {}): string[] => { const need = missing(p, r.needs); return r.needs.flatMap((id) => (ingredient(id)?.aisle === 'staple' ? [] : Array.from({ length: (need.includes(id) ? 1 : 0) + Math.min(MORE, Math.max(0, extra[id] ?? 0)) }, () => id))); };
export interface Offer { goods: number; fee: number; run: number; bring: number; canRun: boolean; canBring: boolean }
/** Both ways to get a basket: fetching it, and having it brought. */
export function offer(s: { coins: number; free: boolean }, packets: readonly string[]): Offer { const b = bill(packets, true, s.free); return { goods: b.goods, fee: b.fee, run: b.goods, bring: b.total, canRun: b.goods <= s.coins, canBring: b.total <= s.coins }; }
/** Coming home from the store: 'cook' when everything is there, 'short' when something is still missing, null when she was not away for this kitchen. */
export function homecoming(e: Errand | null, home: string, p: Pantry): 'cook' | 'short' | null { const r = e && e.home === home ? recipe(e.recipe) : undefined; return !r ? null : canCook(p, r) ? 'cook' : 'short'; }
/** The errand is done as soon as she can cook the dish, however she got the things. */
export const stillOut = (e: Errand | null, p: Pantry): Errand | null => { const r = e && recipe(e.recipe); return r && !canCook(p, r) ? e : null; };

/* ---------- On the table ---------- */
/** Dishes that are served cold: no steam. */
export const COLD: ReadonlySet<string> = new Set(['tiramisu', 'guacamole', 'brigadeiros', 'hummus', 'sushi', 'summer-rolls', 'pavlova', 'poke', 'greek-salad', 'mango-sticky-rice']);
export const isHot = (id: string): boolean => !COLD.has(id);
/** How it is eaten where it comes from. */
export const BY: Record<'sticks' | 'spoon' | 'hand', string> = { sticks: 'sushi ramen jiaozi fried-rice bibimbap summer-rolls pancit', spoon: 'borscht pumpkin-soup kimchi-stew green-curry gumbo jollof nasi-goreng mango-sticky-rice tiramisu', hand: 'margherita burger tacos arepas empanadas samosas falafel misir-wat pretzels cinnamon-buns brigadeiros souvlaki hummus guacamole' };
export type Tool = keyof typeof BY | 'fork';
export const toolOf = (id: string): Tool => (Object.keys(BY) as (keyof typeof BY)[]).find((k) => BY[k].split(' ').includes(id)) ?? 'fork';
/** What one portion of everything in it costs. */
export const costOf = (r: Recipe): number => Math.ceil(r.needs.reduce((a, id) => { const i = ingredient(id)!; return a + i.price / i.pack; }, 0) - 1e-9);
const THANKS = [4, 6, 9]; const NEW = 8;
/** Coins for a dish: never less than what went into it. A new one brings more, and a star. */
export const thanks = (r: Recipe, stars: number, first: boolean): { coins: number; stars: number } => ({ coins: Math.max(THANKS[r.level - 1] ?? 4, costOf(r)) + Math.min(3, Math.max(1, stars)) - 1 + (first ? NEW : 0), stars: first ? 1 : 0 });

/** Something to celebrate: `region`, or `n` different dishes. `item`: a real thing for her kitchen. */
export interface Milestone { region?: string; n?: number; coins: number; stars: number; item?: string; col?: number }
export const STOPS: readonly Milestone[] = [{ n: 10, coins: 20, stars: 1, item: 'cook-book' }, { n: 25, coins: 40, stars: 1, item: 'cook-mixer' }, { n: RECIPES.length, coins: 100, stars: 3, item: 'cook-pans' }];
export function reached(before: Readonly<Record<string, number>>, r: Recipe): Milestone[] {
  if (before[r.id] || r.book) return []; const had = Object.keys(before).filter((id) => !recipe(id)?.book); const n = had.length + 1; const out: Milestone[] = []; if (!had.some((id) => recipe(id)?.region === r.region)) out.push({ region: r.region, coins: 10, stars: 0 }); return [...out, ...STOPS.filter((s) => s.n === n)];
}
export interface Served { pantry: Pantry; cooked: Record<string, number>; first: boolean; coins: number; stars: number; won: Milestone[] }
/** The dish is done: only now the ingredients are gone. `coins` and `stars` are for the dish itself; what was won comes on top. */
export function served(s: { pantry: Pantry; cooked: Record<string, number> }, r: Recipe, stars: number): Served { const first = !s.cooked[r.id]; return { pantry: useUp(s.pantry, r.needs), cooked: { ...s.cooked, [r.id]: (s.cooked[r.id] ?? 0) + 1 }, first, ...thanks(r, stars, first), won: reached(s.cooked, r) }; }

/* ---------- From the garden and the fields ---------- */
/** What she picked, put away as food. Null for flowers. */
export function homegrown(p: Pantry, crop: string, n = 2): Pantry | null { return CROPS.some((c) => c.id === crop) ? ((q) => (q === p ? null : q))(pickCrop(p, crop, n)) : null; }
