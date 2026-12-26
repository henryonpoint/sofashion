import type { Own } from './types';

/** Her own plush: a shape, an extra, and a fabric and color for the body and for the details. The things themselves are in items-own.json (tools/more_mallshops.py). */
export const SHAPES = ['bear', 'bunny', 'cat', 'whale', 'duck'] as const; export const EXTRAS = ['', 'bow', 'scarf', 'crown'] as const;
export const CLOTHS = ['plush', 'boucle', 'velvet', 'gingham', 'dots', 'stripe', 'plaid', 'floral', 'leopard', 'houndstooth'] as const;
export const COLORS = ['#fff6ea', '#e9c9a6', '#b98254', '#6b4a3a', '#f0b6c2', '#e5738f', '#d9795c', '#f0c04e', '#b7c9a8', '#4f9a92', '#a9c8e6', '#4a6fb0', '#cdb7e6', '#7a5a9e', '#3b3646'] as const;
export interface PlushPlan { shape: (typeof SHAPES)[number]; extra: (typeof EXTRAS)[number]; cloth: (typeof CLOTHS)[number]; body: string; detail: string; accent: string }
export const NEW_PLUSH: PlushPlan = { shape: 'bear', extra: 'bow', cloth: 'plush', body: '#f0b6c2', detail: '#fff6ea', accent: '#4f9a92' };
export const PLUSH_COST = 15; export const FILL = 6; export const STITCHES = 5;
export const plushItem = (p: PlushPlan): string => `own-plush-${p.shape}${p.extra ? `-${p.extra}` : ''}`;
/** How she colored it, in the words every thing at home understands. Prints get the detail color as their second one. */
export const plushOwn = (p: PlushPlan): Own => { const print = CLOTHS.indexOf(p.cloth) > 2; return { a: { c: p.body, f: p.cloth, ...(print && p.detail !== p.body ? { c2: p.detail } : {}), ...(print ? { k: 1 as const } : {}) }, b: { c: p.detail, f: 'plush' }, c: { c: p.accent } }; };
export const surprise = (r: () => number = Math.random): PlushPlan => { const of = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!; const body = of(COLORS); return { shape: of(SHAPES), extra: of(EXTRAS), cloth: of(CLOTHS), body, detail: of(COLORS.filter((c) => c !== body)), accent: of(COLORS.filter((c) => c !== body)) }; };
