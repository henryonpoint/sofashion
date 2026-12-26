/** The sticker journal: a few pages, each a paper color with stickers on it. A sticker lies at x, y (0 to 1) with its size and turn. */
export interface Sticker { s: string; x: number; y: number; k: number; r: number }
export interface JournalPage { p: number; l: Sticker[] }
export const MAX_PAGES = 8; export const MAX_STICKERS = 24;
export const PAPERS = ['#fffaf0', '#ffe3ec', '#fff0b8', '#dff3e4', '#dfeefb', '#ece3fb', '#ffdcc2', '#3b4a7a'];
/** Always there. */
export const FREE = ['heart', 'star', 'flower', 'crop-sunflower', 's-bow', 'sun', 'k-rainbow', 's-cloud', 't-wings', 's-strawberry', 's-cherry', 'k-sparkle', 't-duck', 'crop-tulip', 's-balloon', 'k-crown', 't-cocoa', 'treat-donut', 't-icecream', 'k-gem', 'music', 'shell', 'f-valentine', 'treat-cupcake'];
/** Four more for every story she reads to the end. */
export const EARNED = [['moon', 's-moon', 'scarf', 'sleep'], ['yarn', 'cat', 't-kite', 'day-beach'], ['dog', 'bone', 't-picnic', 'thumbs'], ['umbrella', 'whale', 'snowman', 't-splash']];
const num = (v: unknown, a: number, b: number, or: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : or); const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const ALL = new Set([...FREE, ...EARNED.flat()]);
/** Whatever was saved, as pages that can be shown. */
export function fitJournal(v: unknown): JournalPage[] {
  return (Array.isArray(v) ? v : []).filter(isObj).slice(0, MAX_PAGES).map((q) => ({ p: Math.floor(num(q.p, 0, PAPERS.length - 1, 0)), l: (Array.isArray(q.l) ? q.l : []).filter(isObj).filter((s) => ALL.has(s.s as string)).slice(0, MAX_STICKERS).map((s) => ({ s: s.s as string, x: num(s.x, 0, 1, 0.5), y: num(s.y, 0, 1, 0.5), k: num(s.k, 0.6, 2.4, 1), r: num(s.r, -180, 180, 0) })) }));
}
/** The page, or an empty one. */
export const pageAt = (l: readonly JournalPage[], i: number): JournalPage => l[i] ?? { p: i % (PAPERS.length - 1), l: [] };
export function withPage(l: readonly JournalPage[], i: number, q: JournalPage): JournalPage[] { const out = [...l]; while (out.length <= i) out.push(pageAt(l, out.length)); out[i] = q; return out.slice(0, MAX_PAGES); }
export const turnBy = (r: number, by: number): number => ((r + by + 540) % 360) - 180;
