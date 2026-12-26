import { hasMotif, shapeOf, type Draft } from './design';
import type { Garment } from './outfit';

/** What she can hang on the hoist, the dyes, and the prints (numbers of FABRICS). What she makes is one of her own designs, like everything from the designer. */
export const BLANKS = ['boxy-tee', 'denim-jacket', 'straight-jeans', 'baggy-hoodie', 'mini-skirt', 'cargo-trousers', 'bomber-jacket', 'denim-shorts'] as const;
export const DYES = ['#26375f', '#3f5f9a', '#8fb2dc', '#fbf7ef', '#2a2733', '#ff7a45', '#ffd33d', '#e23d5e', '#ff9dc0', '#8fdcc6', '#2f8f7f', '#7d9a5b', '#8a6fc0', '#cdb7ee', '#8a5636', '#e3cda8'] as const;
export const PRINTS = [1, 0, 21, 34, 4, 20, 6, 11, 5, 7, 31, 29] as const;
export const COST = 10;
export const slotOf = (cut: string): Garment['slot'] => shapeOf(cut)!.slot;
/** Ten coins for the dye and the print (the first one is free), and the piece itself when she has none like it. */
export const priceOf = (cut: string, first: boolean, owned: (g: Garment) => boolean): number => { const g = shapeOf(cut)!; return (first ? 0 : COST) + (owned(g) ? 0 : g.price); };
export const startOf = (cut: string): Draft => ({ cut, fab: slotOf(cut) === 'top' ? 0 : 1, a: slotOf(cut) === 'top' ? '#fbf7ef' : '#8fb2dc', b: '#ff7a45', motif: 0 });
/** Another piece keeps her colors, and the picture where there is room for one. */
export const recut = (d: Draft, cut: string): Draft => ({ ...d, cut, motif: hasMotif(slotOf(cut)) ? d.motif : 0 });
/** A change to it. Two colors never become the same, or a print would be gone. */
export function mixed(d: Draft, q: Partial<Draft>): Draft { const n = { ...d, ...q }; if (n.a === n.b) { if (q.a) n.b = d.a === n.a ? '#fbf7ef' : d.a; else n.a = d.b === n.b ? '#fbf7ef' : d.b; if (n.a === n.b) n.b = '#26375f'; } return n; }
