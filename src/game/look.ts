import data from '../data/creator.json';

/** A person's whole look: each part is a position in a list, or a slider from -5 to 5. */
export type Look = Record<keyof typeof data.start, number>;
export type Key = keyof Look;
type PalName = keyof typeof data.palettes;
export type Item =
  | { t: 'pick'; k: Key; names: string[] }
  | { t: 'col'; k: Key; pal: PalName; label: string; none?: string }
  | { t: 'slide'; k: Key; label: string; lo: string; hi: string }
  | { t: 'head'; label: string }
  /** Whole looks: one tap sets several choices. */
  | { t: 'set'; id: string; sets: { n: string; l: Partial<Look> }[] };
export type Zoom = 'face' | 'eyes' | 'hair' | 'body' | 'hand';
export interface Section { label: string; zoom: Zoom; items: Item[] }
export interface Tab { id: string; label: string; sections: Section[] }

/** Which hairstyle file someone wears. The guys around town have their own short list. */
export const hairName = (l: Look): string => (l.guy ? files.guys[l.hair] ?? files.guys[0]! : files.hair[l.hair]!);
export const START: Look = data.start;
export const TABS = data.tabs as unknown as Tab[];
export const palettes: Record<PalName, string[]> = data.palettes;
export const files = data.files;
export const SLIDE = 5;

interface Range { lo: number; hi: number; item: Item }
export const RANGES = new Map<Key, Range>();
for (const t of TABS) for (const s of t.sections) for (const i of s.items) {
  if (i.t === 'pick') RANGES.set(i.k, { lo: 0, hi: i.names.length - 1, item: i });
  if (i.t === 'col') RANGES.set(i.k, { lo: i.none ? -1 : 0, hi: palettes[i.pal].length - 1, item: i });
  if (i.t === 'slide') RANGES.set(i.k, { lo: -SLIDE, hi: SLIDE, item: i });
}

/** Keep every good value and replace anything missing or impossible. */
export function fitLook(raw: unknown): Look {
  const src = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const out = { ...START };
  for (const [k, r] of RANGES) { const v = src[k]; if (typeof v === 'number' && Number.isInteger(v) && v >= r.lo && v <= r.hi) out[k] = v; }
  if (src.guy === 1) { out.guy = 1; if (src.beard === 1 || src.beard === 2 || src.beard === 3) out.beard = src.beard; if (out.hair >= files.guys.length) out.hair = 0; }
  return out;
}

/** Each nail design in the two colors that show it off, as on its picture. */
export const NAIL_COLORS: Record<number, Partial<Look>> = { 1: { nails: 10, nailCol2: 8 }, 2: { nails: 0, nailCol2: 8 }, 3: { nails: 14, nailCol2: 4 }, 4: { nails: 1, nailCol2: 0 }, 5: { nails: 14, nailCol2: 8 }, 7: { nails: 7, nailCol2: 4 }, 8: { nails: 15, nailCol2: 0 }, 9: { nails: 8, nailCol2: 9 }, 10: { nails: 8, nailCol2: 9 }, 11: { nails: 14 }, 12: { nails: 10, nailCol2: 8 } };
/** Change one thing, plus whatever is needed to make that choice show. Colors she picked herself are never touched. */
export function choose(l: Look, k: Key, v: number): Look {
  const n = { ...l, [k]: v };
  if (k === 'hairCol2' && !l.fade) n.fade = 2;
  if (k === 'lipCol' && !l.lipFin) n.lipFin = 1;
  if (k === 'blushCol' && !l.blush) n.blush = 1;
  if (k === 'shadowCol' && !l.shadow && l.liner < 5 && l.lash !== 9) n.shadow = 2;
  if (k === 'nailCol2' && !l.nailArt) n.nailArt = 1;
  if (k === 'nailArt' && (l.nails === START.nails || Object.values(NAIL_COLORS).some((c) => c.nails === l.nails && (c.nailCol2 ?? l.nailCol2) === l.nailCol2))) Object.assign(n, NAIL_COLORS[v]);
  return n;
}

const any = (n: number): number => Math.floor(Math.random() * n);
const maybe = (chance: number, v: number, or: number): number => (Math.random() < chance ? v : or);
/** A surprise look. It leans towards natural colours so most results are pretty. */
export function randomLook(from: Look): Look {
  const l = { ...from };
  for (const [k, r] of RANGES) {
    if (r.item.t === 'pick') l[k] = any(r.hi + 1);
    if (r.item.t === 'col') l[k] = any(r.hi + 1);
    if (r.item.t === 'slide') l[k] = Math.round((Math.random() + Math.random() - 1) * 3.4) || 0;
  }
  l.hairCol = maybe(0.75, any(13), 14 + any(8));
  l.eyeCol2 = maybe(0.08, l.eyeCol2, -1);
  l.browCol = -1;
  l.fade = maybe(0.35, l.fade, 0);
  l.freckles = maybe(0.3, l.freckles, 0);
  l.mark = maybe(0.25, l.mark, 0);
  l.sticker = maybe(0.2, l.sticker, 0);
  l.teeth = maybe(0.2, l.teeth, 0);
  l.spark = maybe(0.35, l.spark, 0);
  l.shadow = maybe(0.6, l.shadow, 0);
  l.blush = maybe(0.5, l.blush, 0);
  l.lipFin = maybe(0.5, l.lipFin, 0);
  l.liner = maybe(0.5, l.liner, 0);
  return l;
}
