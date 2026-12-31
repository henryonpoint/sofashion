import { PALETTE, partner } from './restyle';
import { CLOTHES, garment, isOwn, wear, type Garment, type Outfit, type Slot } from './outfit';

/** Clothes she designs herself: a shape she owns, a fabric, two colors and maybe a small picture on the chest. */
export interface Design { id: string; /** The sewn shape. */ cut: string; /** A number of FABRICS. */ fab: number; a: string; b: string; /** A number of MOTIFS. 0: none. */ motif: number; name: string }
export type Draft = Omit<Design, 'id' | 'name'>;
export const MAX_DESIGNS = 40; export const MAX_NAME = 24;
export const KINDS: readonly Slot[] = ['top', 'bottom', 'dress', 'coat', 'shoes', 'bag', 'hat'];
/** Fabrics she can choose, in the order they are shown. `n` is the number of the list P in tools/clothes.py. `one`: it has no use for a second color. */
export const FABRICS: readonly { n: number; name: string; word: string; one?: true }[] = [
  { n: 0, name: 'Plain', word: '', one: true }, { n: 14, name: 'Satin', word: 'satin', one: true }, { n: 15, name: 'Leather', word: 'leather', one: true }, { n: 1, name: 'Denim', word: 'denim', one: true }, { n: 2, name: 'Knit', word: 'knit', one: true }, { n: 3, name: 'Rib', word: 'ribbed', one: true }, { n: 10, name: 'Cable', word: 'cable', one: true }, { n: 19, name: 'Corduroy', word: 'corduroy', one: true }, { n: 8, name: 'Wool', word: 'wool', one: true }, { n: 16, name: 'Tweed', word: 'tweed' }, { n: 9, name: 'Sequins', word: 'sequin', one: true },
  { n: 22, name: 'Breton', word: 'breton' }, { n: 4, name: 'Stripes', word: 'striped' }, { n: 17, name: 'Pinstripe', word: 'pinstripe' }, { n: 6, name: 'Gingham', word: 'gingham' }, { n: 11, name: 'Plaid', word: 'plaid' }, { n: 24, name: 'Windowpane', word: 'windowpane' }, { n: 20, name: 'Argyle', word: 'argyle' }, { n: 5, name: 'Dots', word: 'dotted' }, { n: 7, name: 'Flowers', word: 'floral' }, { n: 23, name: 'Tiny flowers', word: 'ditsy' }, { n: 18, name: 'Leopard', word: 'leopard' }, { n: 21, name: 'Tie-dye', word: 'tie-dye' }, { n: 27, name: 'Marble', word: 'marble' }, { n: 25, name: 'Crochet', word: 'crochet' }, { n: 26, name: 'Color block', word: 'color block' },
  { n: 33, name: 'Velvet', word: 'velvet', one: true }, { n: 35, name: 'Metallic', word: 'metallic', one: true }, { n: 28, name: 'Fair Isle', word: 'Fair Isle' }, { n: 29, name: 'Houndstooth', word: 'houndstooth' }, { n: 32, name: 'Big flowers', word: 'garden' }, { n: 30, name: 'Paisley', word: 'paisley' }, { n: 31, name: 'Zebra', word: 'zebra' }, { n: 34, name: 'Brush strokes', word: 'painted' }, { n: 36, name: 'Lemons', word: 'lemon' }, { n: 37, name: 'Tiles', word: 'tile' }, { n: 38, name: 'Linen', word: 'linen', one: true }, { n: 40, name: 'Plum blossom', word: 'blossom' }, { n: 41, name: 'Brocade', word: 'brocade' }, { n: 42, name: 'Hemp leaf', word: 'hemp leaf' }, { n: 45, name: 'Batik', word: 'batik' },
];
export const fabric = (n: number): (typeof FABRICS)[number] => FABRICS.find((f) => f.n === n) ?? FABRICS[0]!;
export const MOTIFS = ['None', 'Heart', 'Star', 'Flower', 'Bow', 'Moon', 'Cherries', 'Smile'] as const;
export const hasMotif = (s: Slot): boolean => s === 'top' || s === 'dress';

/** One garment for each sewn shape she may use, the plainest one of that shape first. */
export function shapes(owned: (g: Garment) => boolean): Garment[] {
  const seen = new Set<string>(); const out: Garment[] = [];
  for (const g of [...CLOTHES.filter((c) => !c.cut), ...CLOTHES.filter((c) => c.cut)]) { const cut = g.cut ?? g.id; if (seen.has(cut) || !KINDS.includes(g.slot) || !owned(g)) continue; seen.add(cut); out.push(g); }
  return out;
}
const byCut = new Map<string, Garment>(); for (const g of [...CLOTHES.filter((c) => c.cut), ...CLOTHES.filter((c) => !c.cut)]) byCut.set(g.cut ?? g.id, g);
/** The garment a shape was first made for. */
export const shapeOf = (cut: string): Garment | undefined => byCut.get(cut);
/** Whether her second color shows anywhere. */
export const twoTone = (d: Draft): boolean => !fabric(d.fab).one || d.motif > 0 || (shapeOf(d.cut)?.cols[0]!.length ?? 1) > 1;

export function toGarment(d: Design): Garment {
  const s = shapeOf(d.cut)!; const more = Math.max(2, s.cols[0]!.length) - 1;
  return { id: d.id, name: d.name, slot: s.slot, styles: s.styles, price: 0, cols: [[d.a, ...Array<string>(more).fill(d.b)]], cut: d.cut, fab: d.fab, bare: true, ...(d.motif && hasMotif(s.slot) ? { motif: d.motif } : {}), ...(s.warm ? { warm: true as const } : {}), ...(s.beach ? { beach: true as const } : {}) };
}
/** Puts her designs in the same list as everything else that can be worn. Call it whenever they change. */
export function keepDesigns(list: readonly Design[]): void { for (const id of [...garment.keys()]) if (isOwn(id)) garment.delete(id); for (const d of list) garment.set(d.id, toGarment(d)); }
export const ownClothes = (list: readonly Design[]): Garment[] => list.flatMap((d) => garment.get(d.id) ?? []).reverse();
/** A name nobody else in the list has: "Mint satin top 2". */
export function freshName(list: readonly Design[], d: Draft, but = ''): string { const n = nameFor(d); const used = new Set(list.filter((q) => q.id !== but).map((q) => q.name)); for (let i = 1; ; i++) { const s = i === 1 ? n : `${n.slice(0, MAX_NAME - 3)} ${i}`; if (!used.has(s)) return s; } }
export const nextId = (list: readonly Design[]): string => `own:${list.reduce((n, d) => Math.max(n, +d.id.slice(4)), 0) + 1}`;

const HEX = /^#[0-9a-f]{6}$/i;
const cleanName = (v: unknown): string => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, MAX_NAME).trim() : '');
/** Designs from a save. Anything that makes no sense is mended, or left out when its shape does not exist. */
export function fitDesigns(raw: unknown): Design[] {
  const out: Design[] = []; if (!Array.isArray(raw)) return out;
  for (const v of raw as unknown[]) {
    if (out.length >= MAX_DESIGNS) break; if (typeof v !== 'object' || v === null) continue; const r = v as Record<string, unknown>;
    if (typeof r.id !== 'string' || !/^own:[1-9]\d{0,5}$/.test(r.id) || out.some((d) => d.id === r.id)) continue;
    const s = typeof r.cut === 'string' ? shapeOf(r.cut) : undefined; if (!s || !KINDS.includes(s.slot)) continue;
    const a = typeof r.a === 'string' && HEX.test(r.a) ? r.a.toLowerCase() : s.cols[0]![0]!; const b = typeof r.b === 'string' && HEX.test(r.b) ? r.b.toLowerCase() : partner(a);
    const d: Draft = { cut: r.cut as string, fab: FABRICS.some((f) => f.n === r.fab) ? (r.fab as number) : 0, a, b, motif: hasMotif(s.slot) && Number.isInteger(r.motif) && MOTIFS[r.motif as number] ? (r.motif as number) : 0 };
    out.push({ ...d, id: r.id, name: cleanName(r.name) || nameFor(d) });
  }
  return out;
}
export const rename = (d: Design, name: string): Design => ({ ...d, name: cleanName(name) || nameFor(d) });

/** What she wears once a design is gone: something of the same shape that is hers, so she is always dressed. */
export function without(o: Outfit, d: Design, owned: (g: Garment) => boolean): Outfit {
  const slot = garment.get(d.id)?.slot ?? shapeOf(d.cut)?.slot; if (!slot || o[slot]?.id !== d.id) return o;
  const g = shapes(owned).find((s) => (s.cut ?? s.id) === d.cut); return wear(o, slot, g ? { id: g.id, col: 0 } : null);
}

/* ---------- Names ---------- */
const FUN: Record<string, readonly string[]> = {
  Whites: ['Cloud', 'Oat milk', 'Daydream', 'Vanilla'], Browns: ['Cocoa', 'Latte', 'Maple', 'Cinnamon'], Reds: ['Cherry', 'Lipstick', 'Rosy', 'Big date'], Oranges: ['Apricot', 'Golden hour', 'Honey', 'Peachy'],
  Greens: ['Matcha', 'Garden', 'Pistachio', 'Mint'], Blues: ['Sky high', 'Blue moon', 'Ocean', 'Rainy day'], Purples: ['Lilac', 'Plum', 'Dreamy', 'Twilight'], Greys: ['Midnight', 'City', 'After dark', 'Moonlit'], Metals: ['Treasure', 'Glow', 'Brass', 'Shiny'], Pinks: ['Bubblegum', 'Sorbet', 'Pink lemonade', 'Blushing'],
};
const NOUN: Record<string, string> = { top: 'top', bottom: 'pants', dress: 'dress', coat: 'coat', shoes: 'shoes', bag: 'bag', hat: 'hat' };
const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function familyOf(c: string): string {
  const [r, g, b] = rgb(c) as [number, number, number]; const hi = Math.max(r, g, b); const lo = Math.min(r, g, b); if (r === hi && b >= g && r - g > 45 && r > 175) return 'Pinks';
  let best = 'Greys'; let near = Infinity; if (hi - lo < 14 && hi > 235) return 'Whites'; for (const f of PALETTE) for (const s of f.colors) { const q = rgb(s.c); const d = (r - q[0]!) ** 2 + (g - q[1]!) ** 2 + (b - q[2]!) ** 2; if (d < near && f.name !== 'Metals') { near = d; best = f.name; } } return best;
}
/** A cheerful name, the same each time for the same design: "Bubblegum satin skirt". */
export function nameFor(d: Draft): string {
  const s = shapeOf(d.cut); const last = s?.name.split(' ').at(-1)?.toLowerCase() ?? ''; const noun = last && last.length < 12 ? last : NOUN[s?.slot ?? 'top']!; const l = FUN[familyOf(d.a)]!; const fun = l[(d.fab * 7 + d.motif * 3 + parseInt(d.a.slice(1), 16)) % l.length]!; const word = fabric(d.fab).word;
  const full = [fun, word, noun].filter(Boolean).join(' '); return full.length <= MAX_NAME ? full : [fun, noun].join(' ').slice(0, MAX_NAME);
}

/* ---------- Surprise me ---------- */
const PAIRS: readonly [string, string][] = [['#1c2f4f', '#fff9ed'], ['#f7f1e6', '#c8333f'], ['#efb8b8', '#8e2130'], ['#141213', '#efe4d2'], ['#b7c7a0', '#fffdf8'], ['#d2ab7c', '#33211a'], ['#e4d8ec', '#5b3a6e'], ['#f5e2a0', '#6f9fc4'], ['#8e2130', '#f7dcd8'], ['#a9c8de', '#1c2f4f'], ['#1f4a3c', '#efe4d2'], ['#ff8fb8', '#fffdf8'], ['#d4693a', '#f7f1e6'], ['#fffdf8', '#274a8f'], ['#6b4429', '#f6c9a4'], ['#8a5a36', '#efe4d2'], ['#bda4d3', '#fffdf8'], ['#d95d78', '#f5e2a0']];
export function surpriseDesign(cut: string, rand: () => number = Math.random): Draft {
  const pick = <T,>(l: readonly T[]): T => l[Math.floor(rand() * l.length)]!; const slot = shapeOf(cut)?.slot ?? 'top'; const [a, b] = pick(PAIRS); const small = slot === 'shoes' || slot === 'bag' || slot === 'hat'; const skip = new Set(small ? [10, 21, 22, 26] : slot === 'dress' ? [1, 8, 10] : []);
  const fab = pick(FABRICS.filter((f) => !skip.has(f.n))).n; return { cut, fab, a, b, motif: hasMotif(slot) && fabric(fab).one && fab !== 9 && fab !== 10 && rand() < 0.45 ? 1 + Math.floor(rand() * (MOTIFS.length - 1)) : 0 };
}
/** Where a new design starts: the shape in its own first colors. */
export const startDesign = (g: Garment): Draft => { const a = g.cols[0]![0]!; const b = g.cols[0]![1] ?? partner(a); return { cut: g.cut ?? g.id, fab: FABRICS.some((f) => f.n === g.fab) ? g.fab! : 0, a, b, motif: 0 }; };
