/** What she makes in the shops of the Avenue and at the surf shop: jewelry, scents and surfboards. No three, no React. */
const D36 = (n: number): string => Math.max(0, Math.min(35, Math.round(n))).toString(36);

/* ---------- Jewelry ---------- */
export interface Jewel { kind: number; metal: number; stone: number; cut: number; set: number }
export const KINDS = ['ring', 'necklace', 'tiara'] as const;
export const METALS = [{ name: 'Gold', c: '#f5b93c' }, { name: 'Silver', c: '#dfe6f2' }, { name: 'Rose gold', c: '#f0a28e' }] as const;
export const STONES = [{ name: 'Diamond', c: '#dff6ff' }, { name: 'Ruby', c: '#f0285f' }, { name: 'Emerald', c: '#17b877' }, { name: 'Sapphire', c: '#2f6df0' }, { name: 'Amethyst', c: '#a259f0' }, { name: 'Topaz', c: '#ffb52e' }, { name: 'Pink stone', c: '#ff8fc0' }] as const;
export const CUTS = ['round', 'heart', 'drop', 'square', 'star'] as const;
export const SETS = ['solo', 'halo', 'row', 'vine'] as const;
export const NEW_JEWEL: Jewel = { kind: 0, metal: 0, stone: 6, cut: 1, set: 1 };
/** Something from the wardrobe that looks just like it: the same kind, metal and stone. Rings only go in her case. */
export function wearable(j: Jewel): { slot: 'clip' | 'jewelry'; id: string; col: number } | null {
  const key = `${j.metal}${j.stone}`; const at = (m: Record<string, number>, slot: 'clip' | 'jewelry', id: string): ReturnType<typeof wearable> => (m[key] === undefined ? null : { slot, id, col: m[key]! });
  if (j.kind === 2) return at({ 10: 0, '01': 1, '02': 2, 26: 3, 13: 4 }, 'clip', 'tiara');
  if (j.kind !== 1) return null;
  return j.set === 2 ? at({ 10: 0, '06': 1, 13: 2, '02': 3 }, 'jewelry', 'tennis-necklace') : at({ 13: 1, 26: 2, '02': 3, '01': 4 }, 'jewelry', 'lariat');
}
export const packJewel = (j: Jewel): string => [j.kind, j.metal, j.stone, j.cut, j.set].map(D36).join('');
export function openJewel(s: string): Jewel | null { const n = [...s].map((x) => parseInt(x, 36)); const [kind, metal, stone, cut, set] = n as [number, number, number, number, number]; return n.length === 5 && kind < KINDS.length && metal < METALS.length && stone < STONES.length && cut < CUTS.length && set < SETS.length ? { kind, metal, stone, cut, set } : null; }

/* ---------- Scents ---------- */
export interface Scent { notes: number[]; bottle: number; top: number; bow: number }
export const NOTES = [{ id: 'rose', name: 'Rose', c: '#ff6f9f' }, { id: 'citrus', name: 'Citrus', c: '#ffc93c' }, { id: 'vanilla', name: 'Vanilla', c: '#ffe7b0' }, { id: 'rain', name: 'Rain', c: '#6fc3f7' }, { id: 'lavender', name: 'Lavender', c: '#a583f2' }, { id: 'mint', name: 'Mint', c: '#6fdcb4' }, { id: 'peach', name: 'Peach', c: '#ff9f6e' }, { id: 'cherry', name: 'Cherry', c: '#e8325f' }] as const;
export const BOTTLES = ['round', 'square', 'tall', 'drop'] as const; export const TOPS = ['ball', 'crown', 'star', 'flower'] as const;
export const BOWS = ['#ff5a92', '#fff4f8', '#f2b63c', '#5a9bf0', '#8b5ae0', '#3fae82'] as const;
export const MAX_NOTES = 6; export const NEW_SCENT: Scent = { notes: [], bottle: 0, top: 0, bow: 0 };
export const addNote = (s: Scent, n: number): Scent => ({ ...s, notes: [...s.notes, n].slice(-MAX_NOTES) });
export const lessNote = (s: Scent): Scent => ({ ...s, notes: s.notes.slice(0, -1) });
const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Its two main colors: everything mixed, and the last note swirling through. Clear water while nothing is in it. */
export function liquid(s: Scent): [string, string] {
  if (!s.notes.length) return ['#e6f7ff', '#ffffff']; const all = s.notes.map((n) => rgb(NOTES[n]!.c)); const mix = [0, 1, 2].map((i) => all.reduce((a, q) => a + q[i]!, 0) / all.length);
  // Mixed colors turn dull; pull them away from grey again.
  const mid = (mix[0]! + mix[1]! + mix[2]!) / 3; const hex = mix.map((v) => Math.round(Math.max(0, Math.min(255, mid + (v - mid) * 1.45))).toString(16).padStart(2, '0')).join(''); return [`#${hex}`, NOTES[s.notes.at(-1)!]!.c];
}
export const packScent = (s: Scent): string => [s.bottle, s.top, s.bow, ...s.notes].map(D36).join('');
export function openScent(t: string): Scent | null { const [bottle, top, bow, ...notes] = [...t].map((x) => parseInt(x, 36)) as [number, number, number, ...number[]]; return bottle < BOTTLES.length && top < TOPS.length && bow < BOWS.length && notes.length <= MAX_NOTES && notes.every((n) => n < NOTES.length) ? { notes, bottle, top, bow } : null; }

/* ---------- Surfboards ---------- */
/** One thing on a board: 0 is a dot of spray paint, the others are stickers. x and y run from 0 to 1. */
export interface Mark { k: number; c: number; x: number; y: number }
export interface Board { shape: number; base: number; pat: number; col: number; marks: Mark[] }
export const SHAPES = [{ name: 'Short board', l: 1.75, w: 0.5 }, { name: 'Long board', l: 2.2, w: 0.54 }, { name: 'Fish', l: 1.6, w: 0.56 }, { name: 'Egg', l: 1.8, w: 0.6 }] as const;
export const PAINTS = ['#fff8ee', '#ff6f91', '#ff9d4d', '#ffd95e', '#5fd0b4', '#4fb4ea', '#8b6cf0', '#35285c'] as const;
export const PATS = ['none', 'stripe', 'sunset', 'waves', 'swirl', 'dots'] as const; export const STICKERS = ['spray', 'flower', 'heart', 'star', 'sun', 'wave', 'palm', 'shell'] as const;
export const NEW_BOARD: Board = { shape: 0, base: 0, pat: 1, col: 1, marks: [] }; export const MAX_MARKS = 220;
export const addMark = (b: Board, m: Mark): Board => ({ ...b, marks: [...b.marks, m].slice(-MAX_MARKS) });
/** Half the width at `t`, 0 the tail and 1 the nose, for a board one metre wide. */
export function edge(shape: number, t: number): number {
  const s = Math.sin(Math.PI * Math.min(1, Math.max(0, t))); const [a, tail, nose] = ([[0.5, 0.2, 0], [0.42, 0.24, 0.12], [0.46, 0.33, 0], [0.45, 0.16, 0.1]] as const)[shape] ?? [0.5, 0.2, 0];
  const ends = tail * Math.max(0, 1 - t * 3) ** 0.7 * Math.min(1, t * 40) + nose * Math.max(0, 1 - (1 - t) * 4) ** 0.6 * Math.min(1, (1 - t) * 26); return Math.min(0.5, 0.5 * s ** a + ends * 0.5 * (1 - s));
}
export const packBoard = (b: Board): string => [b.shape, b.base, b.pat, b.col].map(D36).join('') + b.marks.map((m) => D36(m.k) + D36(m.c) + D36(m.x * 35) + Math.max(0, Math.min(1295, Math.round(m.y * 1295))).toString(36).padStart(2, '0')).join('');
export function openBoard(t: string): Board | null {
  const [shape, base, pat, col] = [...t.slice(0, 4)].map((x) => parseInt(x, 36)) as [number, number, number, number]; if (t.length < 4 || (t.length - 4) % 5 || !(shape < SHAPES.length && base < PAINTS.length && pat < PATS.length && col < PAINTS.length)) return null;
  const marks: Mark[] = []; for (let i = 4; i < t.length; i += 5) { const m = { k: parseInt(t[i]!, 36), c: parseInt(t[i + 1]!, 36), x: parseInt(t[i + 2]!, 36) / 35, y: parseInt(t.slice(i + 3, i + 5), 36) / 1295 }; if (!(m.k < STICKERS.length && m.c < PAINTS.length) || Number.isNaN(m.x + m.y)) return null; marks.push(m); } return { shape, base, pat, col, marks };
}

/* ---------- Kept in the list of things done, so they stay after closing the game ---------- */
/** Adds one to the end and drops the oldest over `max`. */
export const keepIn = (done: readonly string[], what: string, code: string, max: number): string[] => { const mine = done.filter((q) => q.startsWith(`${what}:`) && q !== `${what}:${code}`); const old = new Set(mine.slice(0, Math.max(0, mine.length - max + 1))); return [...done.filter((q) => !old.has(q) && q !== `${what}:${code}`), `${what}:${code}`]; };
export const kept = <T>(done: readonly string[], what: string, open: (s: string) => T | null): T[] => done.flatMap((q) => { const v = q.startsWith(`${what}:`) ? open(q.slice(what.length + 1)) : null; return v ? [v] : []; });
/** Making something always pays the same. */
export const PAY = 12;
