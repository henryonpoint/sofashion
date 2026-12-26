import type { Season } from './types';

/** A bouquet: the stems in the order she took them, then paper and ribbon. Nothing here can go wrong. */
export type BloomKind = 'rose' | 'tulip' | 'daisy' | 'sun' | 'peony' | 'spike' | 'lily' | 'berry' | 'mist' | 'gum' | 'fern' | 'pine';
export interface Stem { id: string; name: string; kind: BloomKind; c: string; c2: string; /** Left out: all year. */ when?: Season[]; green?: boolean }
const S = (id: string, name: string, kind: BloomKind, c: string, c2: string, when?: Season[], green = false): Stem => ({ id, name, kind, c, c2, ...(when ? { when } : {}), ...(green ? { green } : {}) });
export const STEMS: readonly Stem[] = [
  S('red', 'Red rose', 'rose', '#d92b48', '#f0566d'), S('blush', 'Pink rose', 'rose', '#ffb3c6', '#ffd9e2'), S('cream', 'Cream rose', 'rose', '#fff0d2', '#ffffff'),
  S('tulip', 'Tulip', 'tulip', '#ff6f9c', '#ff9dbb', ['spring']), S('goldtulip', 'Yellow tulip', 'tulip', '#ffc62e', '#ffe08a', ['spring']), S('daff', 'Daffodil', 'daisy', '#ffe36b', '#ff9d2e', ['spring']), S('hyacinth', 'Hyacinth', 'spike', '#8f7cf0', '#b6a8ff', ['spring', 'winter']), S('peony', 'Peony', 'peony', '#ff9dbb', '#ffd0de', ['spring', 'summer']), S('orchid', 'Lilac lily', 'lily', '#c79bff', '#ffd95e', ['spring']),
  S('sun', 'Sunflower', 'sun', '#ffb81f', '#6b4024', ['summer', 'autumn']), S('daisy', 'Daisy', 'daisy', '#ffffff', '#ffc62e', ['summer']), S('lavender', 'Lavender', 'spike', '#a070e0', '#c8a4ff', ['summer']), S('hydra', 'Hydrangea', 'peony', '#7fa8f5', '#b7d0ff', ['summer']), S('coral', 'Coral lily', 'lily', '#ff8a6b', '#fff0b0', ['summer']),
  S('dahlia', 'Dahlia', 'peony', '#e2662e', '#f79a5a', ['autumn']), S('aster', 'Aster', 'daisy', '#9a5fc8', '#ffd447', ['autumn']), S('mum', 'Bronze mum', 'peony', '#c9973a', '#f0c869', ['autumn']), S('orange', 'Orange berries', 'berry', '#f0802e', '#ffb06a', ['autumn']), S('rust', 'Rust lily', 'lily', '#b8432f', '#f5b832', ['autumn']),
  S('amaryllis', 'Red lily', 'lily', '#e0283f', '#ffe08a', ['winter']), S('anemone', 'Anemone', 'daisy', '#ffffff', '#33284a', ['winter']), S('holly', 'Red berries', 'berry', '#d81f35', '#ff6b6b', ['winter']), S('snowtulip', 'White tulip', 'tulip', '#ffffff', '#f2f0ff', ['winter']),
  S('mist', 'Baby’s breath', 'mist', '#ffffff', '#7fae83', undefined, true), S('gum', 'Silver leaf', 'gum', '#8fb8a4', '#b4d2c2', undefined, true), S('fern', 'Fern', 'fern', '#4f9a5f', '#74bd7c', ['spring', 'summer', 'autumn'], true), S('pine', 'Pine', 'pine', '#3f7f5c', '#6a4a34', ['winter'], true),
];
export const stem = (id: string): Stem => STEMS.find((s) => s.id === id) ?? STEMS[0]!;
export const inSeason = (s: Season): Stem[] => STEMS.filter((q) => !q.when || q.when.includes(s));
export const PAPERS: readonly { name: string; c: string; c2: string }[] = [{ name: 'Brown paper', c: '#d2a878', c2: '#fff6ea' }, { name: 'Pink', c: '#ff9dbb', c2: '#ffe3ec' }, { name: 'Mint', c: '#8fd0c0', c2: '#eefaf5' }, { name: 'White', c: '#fffaf2', c2: '#e6f0e4' }, { name: 'Lilac', c: '#b79be8', c2: '#efe6ff' }, { name: 'Black', c: '#3a3348', c2: '#ffd6e2' }];
export const RIBBONS: readonly { name: string; c: string }[] = [{ name: 'Red', c: '#d92b48' }, { name: 'Pink', c: '#ff5a92' }, { name: 'Gold', c: '#f0b43e' }, { name: 'Green', c: '#2f7d5b' }, { name: 'Blue', c: '#4f7fe0' }, { name: 'Cream', c: '#fff0dc' }];
export const MOST = 15;
export interface Bouquet { stems: string[]; paper: number; ribbon: number }
export const EMPTY: Bouquet = { stems: [], paper: -1, ribbon: -1 };
export const addStem = (b: Bouquet, id: string): Bouquet => (b.stems.length >= MOST ? b : { ...b, stems: [...b.stems, id] });
export const undoStem = (b: Bouquet): Bouquet => ({ ...b, stems: b.stems.slice(0, -1) });
/** Where stem number i leans: turned by the golden angle and a little further out each time, so the bunch is round at every size and nothing that is in it moves. */
export const lean = (i: number): { a: number; t: number } => ({ a: i * 2.39996 + 0.6, t: Math.min(66, 17.5 * Math.sqrt(i)) });

/** An order comes as a picture: which flowers and how many, the paper and the ribbon. */
export interface Order { want: [id: string, n: number][]; paper: number; ribbon: number }
export function makeOrder(season: Season, chance: () => number = Math.random): Order {
  const all = inSeason(season); const pick = (l: Stem[]): Stem => l.splice(Math.floor(chance() * l.length), 1)[0]!; const fl = all.filter((s) => !s.green); const own = fl.filter((s) => s.when); const a = pick(own); fl.splice(fl.indexOf(a), 1);
  return { want: [[a.id, 2 + Math.floor(chance() * 2)], [pick(fl).id, 1 + Math.floor(chance() * 2)], [pick(all.filter((s) => s.green)).id, 1 + Math.floor(chance() * 2)]], paper: Math.floor(chance() * PAPERS.length), ribbon: Math.floor(chance() * RIBBONS.length) };
}
export const has = (b: Bouquet, id: string): number => b.stems.filter((s) => s === id).length;
/** Everything in the picture is there. More flowers are always welcome. */
export const matches = (b: Bouquet, o: Order): boolean => o.want.every(([id, n]) => has(b, id) >= n) && b.paper === o.paper && b.ribbon === o.ribbon;
/** What the customer pays: always something, and more for everything that is as in the picture. */
export function pay(b: Bouquet, o: Order): { coins: number; stars: number } {
  const n = o.want.filter(([id, k]) => has(b, id) >= k).length + (b.paper === o.paper ? 1 : 0) + (b.ribbon === o.ribbon ? 1 : 0); return { coins: 8 + n * 2, stars: matches(b, o) ? 1 : 0 };
}
/** The colors her bouquet has in a vase at home: the two flowers she took most, the smaller ones, and the vase in the color of the paper. */
export function vaseColors(b: Bouquet): { a: string; b: string; c: string; d: string } {
  const n = new Map<string, number>(); for (const s of b.stems) n.set(s, (n.get(s) ?? 0) + (stem(s).green ? 0.01 : 1)); const l = [...n].sort((x, y) => y[1] - x[1]).map(([id]) => stem(id)); const a = l[0] ?? STEMS[1]!; const c = l[1] ?? a; const e = l[2] ?? c;
  return { a: a.c, b: c.c, c: e.green ? '#ffffff' : e.c, d: PAPERS[b.paper]?.c ?? '#fffaf2' };
}
