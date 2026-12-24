import data from '../data/clothes.json';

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
}
export const CLOTHES = (data as { items: Garment[] }).items;
export const garment = new Map(CLOTHES.map((g) => [g.id, g]));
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
