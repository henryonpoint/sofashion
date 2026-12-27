import { CLOTHS } from '../../game/plush';
import type { Own, Part } from '../../game/types';
import data from './gowns.json';

/** Her own gown: a cut, a cloth and two colors, and what is pinned on in six places. The things themselves are in items-fr-gowns.json (tools/fr_mode.py). */
export const CUTS = ['ball', 'bias', 'pouf', 'suit'] as const; export const TRIMS = ['bow', 'rose', 'pearl'] as const; export type Trim = (typeof TRIMS)[number];
export const FABRICS = ['gloss', 'velvet', 'boucle', 'dots', 'stripe', 'floral', 'gingham', 'plaid', 'houndstooth'] as const;
export const DYES = ['#fffaf0', '#f7e3bf', '#f7a8bf', '#ff6f9c', '#e23f52', '#ff9a5c', '#f7c84a', '#a9d8bd', '#3f9a86', '#a9cdf2', '#3f63b5', '#c9b0f2', '#7a4fa8', '#b98a5c', '#3a3552'] as const;
export interface GownPlan { cut: (typeof CUTS)[number]; cloth: (typeof FABRICS)[number]; main: string; second: string; trim: Trim; tint: string }
export const NEW_GOWN: GownPlan = { cut: 'ball', cloth: 'gloss', main: '#f7a8bf', second: '#fffaf0', trim: 'bow', tint: '#e23f52' };
export const SPOTS = data.spots as unknown as Record<GownPlan['cut'], [number, number, number, number, number][]>; export const PINS = 6; export const trimParts = (t: Trim): Part[] => data.trims[t] as unknown as Part[];
export const gownItem = (p: GownPlan, pinned = true): string => `own-gown-${p.cut}${pinned ? `-${p.trim}` : ''}`;
/** Her colors in the words every thing at home understands. A print gets the second color too. */
export const gownOwn = (p: GownPlan): Own => { const print = (CLOTHS as readonly string[]).indexOf(p.cloth) > 2; return { a: { c: p.main, f: p.cloth, ...(print && p.second !== p.main ? { c2: p.second } : {}), ...(print ? { k: 1 as const } : {}) }, b: { c: p.second, f: p.cloth === 'gloss' || p.cloth === 'velvet' ? p.cloth : 'gloss' }, c: { c: p.tint } }; };
export const surpriseGown = (r: () => number = Math.random): GownPlan => { const of = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!; const main = of(DYES); const second = of(DYES.filter((c) => c !== main)); return { cut: of(CUTS), cloth: of(FABRICS), main, second, trim: of(TRIMS), tint: of(DYES.filter((c) => c !== main && c !== second)) }; };
/** The newest gown she has at home, in a room or still in its box: the house shows it in its window. */
export function latestGown(s: { rooms: Record<string, unknown> }): { item: string; own?: Own; col: number } | null {
  let best: { item: string; own?: Own; col: number } | null = null; const look = (l: readonly unknown[]): void => { for (const q of l as { item: string; own?: Own; col?: number; pack?: unknown[] }[]) { if (q.item?.startsWith('own-gown-')) best = { item: q.item, col: q.col ?? 0, ...(q.own ? { own: q.own } : {}) }; if (q.pack) look(q.pack); } };
  for (const r of Object.values(s.rooms)) if (r) look((r as { items: unknown[] }).items); return best;
}
