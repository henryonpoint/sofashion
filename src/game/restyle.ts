/** Restyling: her own colors, materials and prints for a piece of furniture, a wall, a floor or curtains. No three, no React. */
import type { Dye, Finish, ItemDef, Own, Part, Placed, RoomState, Slot, SurfaceChoice } from './types';

export type { Dye, Own, Slot };
/** The shader in view/material.ts reads the place in this list, from 1. Only ever add at the end. */
export const FINISHES: readonly Finish[] = ['woodx', 'woody', 'woodz', 'marble', 'travertine', 'boucle', 'linen', 'velvet', 'cane', 'metal', 'gloss', 'leather', 'tile', 'fluted', 'plush', 'stripe', 'gingham', 'floral', 'leopard', 'checker', 'smoke', 'dots', 'plaid', 'zebra', 'cabana', 'damask', 'houndstooth', 'riverstone'];
export const SLOTS: readonly Slot[] = ['a', 'b', 'c', 'd'];
/** A color in a colorway may name what it is made of: "#cda275/wood". The color alone. */
export const bare = (c: string): string => { const i = c.indexOf('/'); return i < 0 ? c : c.slice(0, i); };
/** The material a colorway names for a slot. */
export const finishIn = (c?: string): Stuff | undefined => { const i = c ? c.indexOf('/') : -1; return i < 0 ? undefined : (c!.slice(i + 1) as Stuff); };
export type Stuff = NonNullable<Dye['f']>;
/** Everything she can choose from. A material may bring its own color, such as brass. */
export const MATERIALS: readonly { id: string; f: Stuff; name: string; soft: boolean; print?: true; c?: string }[] = [
  { id: 'plain', f: 'plain', name: 'Plain', soft: true }, { id: 'linen', f: 'linen', name: 'Linen', soft: true }, { id: 'velvet', f: 'velvet', name: 'Velvet', soft: true }, { id: 'boucle', f: 'boucle', name: 'Bouclé', soft: true }, { id: 'leather', f: 'leather', name: 'Leather', soft: true }, { id: 'plush', f: 'plush', name: 'Plush', soft: true },
  { id: 'stripe', f: 'stripe', name: 'Stripe', soft: true, print: true }, { id: 'cabana', f: 'cabana', name: 'Cabana', soft: true, print: true }, { id: 'gingham', f: 'gingham', name: 'Gingham', soft: true, print: true }, { id: 'plaid', f: 'plaid', name: 'Plaid', soft: true, print: true }, { id: 'houndstooth', f: 'houndstooth', name: 'Houndstooth', soft: true, print: true },
  { id: 'dots', f: 'dots', name: 'Polka dot', soft: true, print: true }, { id: 'floral', f: 'floral', name: 'Floral', soft: true, print: true }, { id: 'damask', f: 'damask', name: 'Damask', soft: true, print: true }, { id: 'leopard', f: 'leopard', name: 'Leopard', soft: true, print: true }, { id: 'zebra', f: 'zebra', name: 'Zebra', soft: true, print: true }, { id: 'checker', f: 'checker', name: 'Checker', soft: true, print: true },
  { id: 'wood', f: 'wood', name: 'Wood', soft: false }, { id: 'brass', f: 'metal', name: 'Brass', soft: false, c: '#d9b36a' }, { id: 'chrome', f: 'metal', name: 'Chrome', soft: false, c: '#d6d8dc' }, { id: 'gloss', f: 'gloss', name: 'Lacquer', soft: false }, { id: 'marble', f: 'marble', name: 'Marble', soft: false }, { id: 'travertine', f: 'travertine', name: 'Travertine', soft: false },
  { id: 'cane', f: 'cane', name: 'Cane', soft: false }, { id: 'fluted', f: 'fluted', name: 'Fluted', soft: false }, { id: 'tile', f: 'tile', name: 'Tile', soft: false }, { id: 'riverstone', f: 'riverstone', name: 'River stone', soft: false },
];
const PRINTS = new Set<string>(MATERIALS.filter((m) => m.print).map((m) => m.f));
/** Prints have a second color and a size. */
export const isPrint = (f?: string): boolean => !!f && PRINTS.has(f);
/** Her own fabric has a size, but no second color. */
export const isSized = (f?: string): boolean => isPrint(f) || !!f?.startsWith('mine-');

export interface Swatch { c: string; name: string }
const family = (name: string, list: string): { name: string; colors: Swatch[] } => ({ name, colors: list.split(', ').map((q) => ({ c: q.slice(0, 7), name: q.slice(8) })) });
/** The paint box, in families. */
export const PALETTE: readonly { name: string; colors: Swatch[] }[] = [
  family('Whites', '#fffdf8 White, #f7f1e6 Ivory, #efe4d2 Cream, #e3d3bc Oat, #cfbda3 Sand, #b8a48c Taupe'),
  family('Browns', '#d2ab7c Honey, #b18150 Oak, #8a5a36 Walnut, #6b4429 Chestnut, #4a2e20 Cocoa, #33211a Espresso'),
  family('Reds', '#f7dcd8 Shell, #efb8b8 Blush, #e58fa0 Rose, #d95d78 Raspberry, #c8333f Cherry, #8e2130 Burgundy, #5f1526 Wine'),
  family('Oranges', '#f6c9a4 Peach, #ec9560 Apricot, #d4693a Terracotta, #a9482a Rust, #f5e2a0 Butter, #ecc04f Marigold, #c0922c Ochre'),
  family('Greens', '#dfe6cf Mist, #b7c7a0 Sage, #8c9f6c Moss, #66773f Olive, #3f6b4f Fern, #1f4a3c Emerald, #9ed3bd Mint, #2f8a7c Teal'),
  family('Blues', '#dbe8f0 Ice, #a9c8de Sky, #6f9fc4 Cornflower, #3d6ea5 Denim, #274a8f Cobalt, #1c2f4f Navy'),
  family('Purples', '#e4d8ec Lilac, #bda4d3 Lavender, #8a67ad Violet, #5b3a6e Plum'),
  family('Greys', '#e7e5e2 Pearl, #bdb9b6 Dove, #8a8684 Stone, #55504f Slate, #2b2828 Charcoal, #141213 Black'),
  family('Metals', '#d9b36a Brass, #e2b09a Rose gold, #d6d8dc Chrome, #8c6a44 Bronze'),
];
export const CREAM = '#fff9ed';
const light = (c: string): number => (parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11) / 255;
/** A second color that shows on the first one. */
export const partner = (c: string): string => (light(c) > 0.78 ? '#8a5a36' : CREAM);
export const nearColors = (a: string, b: string): boolean => [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0) < 70;

// ---------- Which parts a piece has ----------
export interface SlotInfo { slot: Slot; name: string; /** Cloth or cushions, not legs or tops. */ soft: boolean; f: Stuff }
const SOFT = new Set<string>(['boucle', 'linen', 'velvet', 'leather', 'plush', 'stripe', 'gingham', 'floral', 'leopard', 'checker', 'dots', 'plaid', 'zebra', 'cabana', 'damask', 'houndstooth']);
const bulk = (p: Part): number => { const [a = 0.1, b = a, c = a] = p.d; const n = (p.ring ?? 1) * (p.rep?.[0] ?? 1) * (p.mir ? (p.mir === 'xz' ? 4 : 2) : 1); return n * (p.s === 'box' ? a * b + b * c + a * c : p.s === 'ball' || p.s === 'dome' ? 6 * a * b : p.s === 'tube' ? a * 3 : p.s === 'torus' ? a * b * 12 : p.s === 'lathe' ? 0.3 : p.s === 'flat' ? a * b : 3 * a * b); };
const cacheOf = new WeakMap<ItemDef, SlotInfo[]>();
/** The color slots a piece really uses, the biggest first, each with a plain name. */
export function slotsUsed(d: ItemDef, colors?: readonly string[]): SlotInfo[] {
  if (colors) return slotsUsed(d).map((s) => { const f = finishIn(colors['abcd'.indexOf(s.slot)]); return f && f !== s.f ? { ...s, f, soft: SOFT.has(f) || (f === 'plain' && s.soft) } : s; });
  const old = cacheOf.get(d); if (old) return old; const all = new Map<Slot, { n: number; low: number; by: Map<string, number> }>();
  for (const p of d.parts) for (const [c, k] of [[p.c, 1], [p.c2, 0.2]] as const) {
    if (!c || !SLOTS.includes(c as Slot) || p.g === 'halo') continue; const s = all.get(c as Slot) ?? { n: 0, low: 0, by: new Map<string, number>() }; const v = bulk(p) * k; s.n += v; if ((p.p?.[1] ?? 0) < d.size[1] * 0.12 && (p.s === 'cyl' || p.s === 'cone' || p.s === 'cap' || (p.s === 'box' && Math.min(p.d[0]!, p.d[2]!) < 0.12))) s.low += v;
    const f = p.f?.startsWith('wood') ? 'wood' : p.f ?? 'plain'; s.by.set(f, (s.by.get(f) ?? 0) + v); all.set(c as Slot, s);
  }
  const seen = new Map<string, number>(); const cloth = d.seats?.length || d.place === 'rug';
  const list = [...all].sort((a, b) => b[1].n - a[1].n).map(([slot, s], i): SlotInfo => {
    const f = [...s.by].sort((a, b) => b[1] - a[1])[0]![0] as Stuff; const legs = s.low > s.n * 0.5 && d.place === 'floor' && i > 0; const soft = SOFT.has(f) || (f === 'plain' && !!cloth && !legs);
    let name = legs ? 'Legs' : f === 'leather' ? 'Leather' : soft ? (i && cloth ? 'Cushions' : 'Fabric') : f === 'wood' ? 'Wood' : f === 'metal' ? 'Metal' : f === 'marble' || f === 'travertine' ? 'Stone' : i === 0 ? 'Main' : 'Detail'; if (d.place === 'rug') name = i ? 'Pattern' : 'Rug'; if (d.hung) name = 'Frame';
    const n = (seen.get(name) ?? 0) + 1; seen.set(name, n); return { slot, name: n > 1 ? `${name} ${n}` : name, soft, f };
  });
  cacheOf.set(d, list); return list;
}
/** Materials that make sense for this part come first. */
export const stuffFor = (s: Pick<SlotInfo, 'soft'>): typeof MATERIALS => [MATERIALS[0]!, ...MATERIALS.slice(1).filter((m) => m.soft === s.soft), ...MATERIALS.slice(1).filter((m) => m.soft !== s.soft)];

// ---------- Saving ----------
const hex = (v: unknown): string | undefined => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined);
const size = (v: unknown): 1 | 2 | 3 | undefined => (v === 1 || v === 2 || v === 3 ? v : undefined);
const stuff = (v: unknown): Stuff | undefined => (typeof v === 'string' && (v === 'plain' || v === 'wood' || FINISHES.includes(v as Finish) || /^mine-[0-9a-z]{1,12}$/.test(v)) ? (v as Stuff) : undefined);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const only = <T extends object>(o: T): T | undefined => { const e = Object.entries(o).filter(([, v]) => v !== undefined); return e.length ? (Object.fromEntries(e) as T) : undefined; };
/** Keep only what makes sense. Nothing left means nothing was changed. */
export function fitOwn(v: unknown): Own | undefined { if (!isObj(v)) return undefined; const out: Own = {}; for (const k of SLOTS) { const d = v[k]; const q = isObj(d) ? only({ c: hex(d.c), f: stuff(d.f), c2: hex(d.c2), k: size(d.k) } as Dye) : undefined; if (q) out[k] = q; } return only(out); }
export function fitChoice(v: SurfaceChoice): SurfaceChoice { const o = v.own as unknown; const own = isObj(o) ? only({ a: hex(o.a), b: hex(o.b), pat: typeof o.pat === 'string' && /^[a-z0-9]{1,24}$/i.test(o.pat) ? o.pat : undefined, f: stuff(o.f), k: size(o.k) } as NonNullable<SurfaceChoice['own']>) : undefined; const { own: _, ...rest } = v; return own ? { ...rest, own } : rest; }
/** One thing from a save, with a sound `own` or none. */
export function fitPlaced(p: Placed): Placed {
  if ('pack' in p) { const { pack, ...q } = p; const l = (Array.isArray(pack) ? pack : []).filter((i) => isObj(i) && typeof i.item === 'string' && typeof i.id === 'string' && [i.x, i.y, i.z, i.rot, i.col].every((n) => Number.isFinite(n))).slice(0, 60).map(({ pack: _, ...i }) => fitPlaced(i)); return { ...fitPlaced(q), ...(l.length ? { pack: l } : {}) }; }
  if (!('own' in p)) return p; const { own, ...rest } = p; const q = fitOwn(own); return q ? { ...rest, own: q } : rest; }

// ---------- Copying a style ----------
/** Everything about how a piece looks now, by slot. */
export interface Style { item: string; col: number; own?: Own; full: { soft: boolean; dye: Dye }[] }
export const styleOf = (d: ItemDef, p: Placed, colors: readonly string[]): Style => ({ item: d.id, col: p.col, ...(p.own ? { own: p.own } : {}), full: slotsUsed(d, colors).map((s) => { const o = p.own?.[s.slot]; return { soft: s.soft, dye: { c: o?.c ?? bare(colors['abcd'.indexOf(s.slot)] ?? colors[0]!), f: o?.f ?? s.f, ...(o?.c2 ? { c2: o.c2 } : {}), ...(o?.k ? { k: o.k } : {}) } }; }) });
/** Give a piece the look of another one: cloth goes to cloth, legs to legs. */
export function wearStyle(p: Placed, d: ItemDef, s: Style, colors: (col: number) => readonly string[]): Placed {
  if (d.id === s.item) { const { own: _, ...rest } = p; return { ...rest, col: s.col, ...(s.own ? { own: s.own } : {}) }; }
  const own: Own = {}; const used = { t: 0, f: 0 }; for (const q of slotsUsed(d)) { const k = q.soft ? 't' : 'f'; const list = s.full.filter((f) => f.soft === q.soft); const from = list[Math.min(used[k]++, list.length - 1)]; if (from?.dye.c?.startsWith('#')) own[q.slot] = from.dye; else { const c = colors(p.col)['abcd'.indexOf(q.slot)]; if (p.own?.[q.slot]) own[q.slot] = p.own[q.slot]!; else if (c && !from) continue; } }
  const fit = fitOwn(own); const { own: _, ...rest } = p; return fit ? { ...rest, own: fit } : rest;
}
/** What she changed carries over to a piece that takes its place, where a slot of the same kind exists. */
export function carryOwn(from: ItemDef, to: ItemDef, own?: Own): Own | undefined {
  if (!own) return undefined; const a = slotsUsed(from); const out: Own = {}; const free = new Set(slotsUsed(to));
  for (const s of a) { const o = own[s.slot]; if (!o) continue; const t = [...free].find((q) => q.slot === s.slot && q.soft === s.soft) ?? [...free].find((q) => q.soft === s.soft); if (t) { free.delete(t); out[t.slot] = o; } } return fitOwn(out);
}
const kin = (id: string): string => id.slice(0, id.indexOf('-') + 1);
/** The same piece, or one of the same fitted family (all the kitchen units). */
export const matches = (a: ItemDef, b: ItemDef): boolean => a.id === b.id || (a.cat === b.cat && a.cols === b.cols && kin(a.id) === 'kit-' && kin(b.id) === 'kit-');
export const matching = (r: RoomState, defs: Record<string, ItemDef>, id: string): Placed[] => { const p = r.items.find((i) => i.id === id); const d = p && defs[p.item]; return d ? r.items.filter((i) => defs[i.item] && matches(d, defs[i.item]!)) : []; };
/** A short name for one of her fabrics, made from the picture itself, so it stays right when others come and go. */
export function fabricId(pic: string): string { let a = 7; let b = 11; for (let i = 0; i < pic.length; i++) { const c = pic.charCodeAt(i); a = (a * 31 + c) >>> 0; b = (b * 131 + c) >>> 0; } return (a.toString(36) + b.toString(36)).slice(0, 12); }
