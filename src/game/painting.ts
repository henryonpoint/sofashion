import { CLASS_IDS, type ClassId, type Works } from './works';

/** Her own paintings: six places in the save, each a small picture with a hard limit. The things on the wall are own-art-1 to own-art-6 (tools/more_mallshops.py). */
export const SLOTS = 6; export const ART_MOST = 24_000; export const ART_W = 256; export const ART_H = 320; export const ART_COST = 12; export const FRAMES = 6;
export const noPaintings = (): string[] => Array<string>(SLOTS).fill('');
/** Paintings from a save: always six, and only real pictures that are small enough. */
export const fitPaintings = (v: unknown): string[] => { const l = Array.isArray(v) ? v as unknown[] : []; return noPaintings().map((_, i) => { const p = l[i]; return typeof p === 'string' && /^data:image\/(jpeg|webp|png);base64,/.test(p) && p.length <= ART_MOST ? p : ''; }); };
export const artItem = (slot: number): string => `own-art-${slot + 1}`;
/** What came out of a class, framed for home: own-work-drape, own-work-dye and so on (tools/college_items.py). They come after the six paintings. */
export const workItem = (id: ClassId): string => `own-work-${id}`; export const PICTURES = SLOTS + CLASS_IDS.length;
/** Which of her pictures is on this thing: 0 to 5 a painting, then the twelve classes. -1 for everything else. */
export const slotOf = (item: string): number => { const m = /^own-art-([1-6])$/.exec(item); if (m) return +m[1]! - 1; const k = item.startsWith('own-work-') ? CLASS_IDS.indexOf(item.slice(9) as ClassId) : -1; return k < 0 ? -1 : SLOTS + k; };
export const pictureOf = (s: { paintings: readonly string[]; framed: Works }, slot: number): string => (slot < SLOTS ? s.paintings[slot] : s.framed[CLASS_IDS[slot - SLOTS]!]) ?? '';
/** The first empty place, or -1 when all six are painted. */
export const freeSlot = (l: readonly string[]): number => { for (let i = 0; i < SLOTS; i++) if (!l[i]) return i; return -1; };
export const withPainting = (l: readonly string[], slot: number, pic: string): string[] => fitPaintings(noPaintings().map((_, i) => (i === slot ? pic : l[i] ?? '')));
/** What this device has fills what an online world left out for size. */
export const mended = (here: unknown, there: unknown): string[] => { const a = fitPaintings(here); return fitPaintings(there).map((p, i) => p || a[i]!); };
