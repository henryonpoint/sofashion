import data from '../data/clothes.json';
import { palettes, type Look } from './look';

/** One thing to wear. `col` is a position in its own colour list. */
export type Slot = 'top' | 'bottom' | 'dress' | 'coat' | 'shoes' | 'hat' | 'glasses' | 'bag' | 'jewelry' | 'clip';
export interface Worn { id: string; col: number }
export type Outfit = Partial<Record<Slot, Worn>>;
export interface Garment {
  id: string; name: string; slot: Slot;
  /** Style names used by the filter. */
  styles: string[];
  /** Coins in the shop. 0: everyone owns it from the start. */
  price: number;
  /** Each colour choice is one or more hex colours for the parts of the garment. */
  cols: string[][];
  warm?: true; beach?: true;
  /** The sewn shape it uses (public/doll/<cut>.bin). Left out: its own id. So one shape can come in many fabrics. */
  cut?: string;
  /** Fabric for its main cloth, a number of the list P in tools/clothes.py. Left out: the one it was sewn in. */
  fab?: number;
  /** Leave off the little heart or star that was sewn on the chest of this shape. */
  bare?: true;
  /** A small picture on the chest, a number of MOTIFS in design.ts. */
  motif?: number;
}
/** clothes.json, then every clothes-<group>.json, each a list of garments. */
const more = import.meta.glob<Garment[]>('../data/clothes-*.json', { eager: true, import: 'default' });
export const CLOTHES: Garment[] = [...(data as { items: Garment[] }).items, ...Object.entries(more).filter(([k]) => !k.endsWith('-thumbs.json')).sort(([a], [b]) => (a < b ? -1 : 1)).flatMap(([, l]) => l)];
/** Everything that can be worn, by id. Her own designs are in here too, under ids like `own:3` (see design.ts), but not in CLOTHES, so nobody else walks around in them. */
export const garment = new Map(CLOTHES.map((g) => [g.id, g]));
export const isOwn = (id: string): boolean => id.startsWith('own:');
/** Names exactly what someone wears. Her own designs can change under the same id, so they bring everything about them. */
export const outfitKey = (o: Outfit): string => JSON.stringify(Object.entries(o).sort(([p], [q]) => (p < q ? -1 : 1)).map(([s, w]) => (isOwn(w.id) ? [s, { ...garment.get(w.id), name: '' }] : [s, w.id, w.col])));
export const START_OUTFIT: Outfit = data.start as Outfit;

/** A dress replaces a top and bottom, and the other way round. She always has clothes on. */
export function wear(o: Outfit, slot: Slot, w: Worn | null): Outfit {
  const n = { ...o };
  if (w) n[slot] = w; else delete n[slot];
  if (slot === 'dress' && w) { delete n.top; delete n.bottom; }
  if ((slot === 'top' || slot === 'bottom') && w) delete n.dress;
  if (!n.dress) { n.top ??= START_OUTFIT.top!; n.bottom ??= START_OUTFIT.bottom!; }
  return n;
}
export function fitOutfit(raw: unknown): Outfit {
  const src = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>; const out: Outfit = {};
  for (const [slot, v] of Object.entries(src)) {
    const w = v as Partial<Worn> | null; const g = w && typeof w.id === 'string' ? garment.get(w.id) : undefined;
    if (g && g.slot === slot) out[g.slot] = { id: g.id, col: Number.isInteger(w!.col) && g.cols[w!.col!] ? w!.col! : 0 };
  }
  if (!Object.keys(out).length) return { ...START_OUTFIT };
  if (out.dress) { delete out.top; delete out.bottom; return out; }
  return { ...out, top: out.top ?? START_OUTFIT.top!, bottom: out.bottom ?? START_OUTFIT.bottom! };
}

/** Without what would hide her face and hair, for the close-ups. */
export function bare(o: Outfit): Outfit { const n = { ...o }; delete n.hat; delete n.glasses; return n; }
/** Something new from the clothes everyone owns. Anything else she has on goes back to the wardrobe. */
export function randomOutfit(): Outfit {
  const o: Outfit = {}; const pick = (s: Slot): Worn => { const g = CLOTHES.filter((c) => c.slot === s && !c.price); const c = g[Math.floor(Math.random() * g.length)]!; return { id: c.id, col: Math.floor(Math.random() * c.cols.length) }; };
  if (Math.random() < 0.2) o.dress = pick('dress'); else { o.top = pick('top'); o.bottom = pick('bottom'); }
  o.shoes = pick('shoes'); if (Math.random() < 0.25) o.clip = pick('clip');
  return o;
}
const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Before there was a wardrobe, the hoodie, jeans and shoes had colors of their own. This is the first outfit in the nearest colors. */
export function firstOutfit(l: Look): Outfit {
  const near = (id: string, c: string): Worn => { const a = rgb(c); const d = garment.get(id)!.cols.map((q) => { const b = rgb(q[0]!); const m = (a[0]! + b[0]!) / 512; return (2 + m) * (a[0]! - b[0]!) ** 2 + 4 * (a[1]! - b[1]!) ** 2 + (3 - m) * (a[2]! - b[2]!) ** 2; }); return { id, col: d.indexOf(Math.min(...d)) }; };
  return { top: near('star-hoodie', palettes.cloth[l.top]!), bottom: near('cuffed-jeans', palettes.denim[l.bottom]!), shoes: near('high-tops', palettes.cloth[l.shoes]!) };
}
