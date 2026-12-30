/** The tracks she makes herself at the picture grid: colorful tiles, all in one scale, so nothing can sound wrong. Small in the save, and no words of her own are asked for. */
export const LAYERS = ['beat', 'bass', 'tune', 'voice'] as const; export type Layer = (typeof LAYERS)[number];
/** Rows of each layer, from the top. Sixteen steps of half a beat: two bars. */
export const ROWS: Record<Layer, number> = { beat: 5, bass: 5, tune: 7, voice: 5 }; export const COLS = 16;
export const MAX_MIXES = 6; export const BANDS = 4; export const LEADS = 5; export const COVERS = 8;
/** `g`: four letters 0-f for every row, all layers one after the other. `band` plays the chords, `lead` the tune; `name` is two word numbers; `cover` its picture. */
export interface Mix { id: string; g: string; band: number; lead: number; name: [number, number]; cover: number; /** The one that comes in when she holds the big button to the very end. */ star?: true }
export const FIRST_WORDS = ['Pink', 'Midnight', 'Sugar', 'Cosmic', 'Golden', 'Jelly', 'Turbo', 'Velvet', 'Lemon', 'Secret', 'Fuzzy', 'Electric'] as const;
export const LAST_WORDS = ['Pancake', 'Comet', 'Sneakers', 'Flamingo', 'Thunder', 'Pickle', 'Balloon', 'Disco', 'Tiger', 'Sunrise', 'Noodle', 'Unicorn'] as const;
export const mixName = (m: Mix): string => `${FIRST_WORDS[m.name[0]]} ${LAST_WORDS[m.name[1]]!.toLowerCase()}`;
const ALL = LAYERS.reduce((n, l) => n + ROWS[l], 0);
const start = (l: Layer): number => LAYERS.slice(0, LAYERS.indexOf(l)).reduce((n, q) => n + ROWS[q], 0);
/** A first beat is there already, so that the very first tap sounds like music. */
export const newMix = (id: string, dice: () => number = Math.random): Mix => {
  let m: Mix = { id, g: '0'.repeat(ALL * 4), band: Math.floor(dice() * BANDS), lead: Math.floor(dice() * LEADS), name: [Math.floor(dice() * FIRST_WORDS.length), Math.floor(dice() * LAST_WORDS.length)], cover: Math.floor(dice() * COVERS) };
  for (const c of [0, 2, 4, 6, 8, 10, 12, 14]) m = flip(m, 'beat', 0, c);
  for (const c of [2, 6, 10, 14]) m = flip(m, 'beat', 1, c);
  return m;
};
const bits = (m: Mix, l: Layer, r: number): number => parseInt(m.g.slice((start(l) + r) * 4, (start(l) + r) * 4 + 4), 16);
export const isOn = (m: Mix, l: Layer, r: number, c: number): boolean => !!((bits(m, l, r) >> (15 - c)) & 1);
export function flip(m: Mix, l: Layer, r: number, c: number): Mix { const at = (start(l) + r) * 4; return { ...m, g: m.g.slice(0, at) + (bits(m, l, r) ^ (1 << (15 - c))).toString(16).padStart(4, '0') + m.g.slice(at + 4) }; }
export const clear = (m: Mix, l: Layer): Mix => { const at = start(l) * 4; const n = ROWS[l] * 4; return { ...m, g: m.g.slice(0, at) + '0'.repeat(n) + m.g.slice(at + n) }; };
/** A lucky throw for one layer: it always comes out as something to dance to. */
export function lucky(m: Mix, l: Layer, dice: () => number = Math.random): Mix {
  let q = clear(m, l); const pick = <T>(a: readonly T[]): T => a[Math.floor(dice() * a.length)]!;
  const put = (r: number, cs: readonly number[]): void => { for (const c of cs) if (!isOn(q, l, r, c)) q = flip(q, l, r, c); };
  if (l === 'beat') {
    put(0, pick([[0, 2, 4, 6, 8, 10, 12, 14], [0, 2, 4, 6, 8, 10, 12, 14], [0, 2, 4, 6, 8, 10, 12, 13, 14], [0, 3, 4, 8, 11, 12, 15]])); put(1, [2, 6, 10, 14]);
    put(2, pick([[1, 3, 5, 7, 9, 11, 13, 15], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]]));
    if (dice() < 0.7) put(3, pick([[1, 5, 9, 13], [3, 6, 11, 14], [7, 15]]));
    if (dice() < 0.6) put(4, pick([[3, 5, 11, 13], [0, 3, 6, 8, 11, 14], [6, 7, 14, 15]]));
    return q;
  }
  if (l === 'bass') { for (const c of pick([[0, 3, 6, 8, 11, 14], [1, 3, 5, 7, 9, 11, 13, 15], [0, 2, 3, 6, 8, 10, 11, 14], [0, 3, 5, 8, 11, 13]])) put(c % 8 === 0 ? 4 : pick([4, 4, 4, 0, 2, 1]), [c]); return q; }
  // A tune is an idea and its answer: the second bar begins like the first and ends somewhere else.
  const n = ROWS[l]; const cells = pick(l === 'tune' ? [[0, 1, 3, 4, 6], [0, 3, 4, 6, 7], [0, 2, 3, 5, 6], [0, 1, 2, 4, 6]] : [[2, 3], [4, 6, 7], [1, 3, 6], [6, 7]]);
  let r = Math.floor(n / 2); const walk = cells.map(() => (r = Math.max(0, Math.min(n - 1, r + pick([-2, -1, -1, 0, 1, 1, 2])))));
  cells.forEach((c, i) => { put(walk[i]!, [c]); put(i < cells.length - 1 || l === 'voice' ? walk[i]! : Math.min(n - 1, walk[i]! + 1), [c + 8]); });
  return q;
}
export const empty = (m: Mix): boolean => /^0*$/.test(m.g);
const num = (v: unknown, n: number): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < n ? v : 0);
/** Whatever the save holds, only whole tracks come out of it. */
export function fitMixes(v: unknown): Mix[] {
  if (!Array.isArray(v)) return []; const seen = new Set<string>(); const out: Mix[] = []; const grid = new RegExp(`^[0-9a-f]{${ALL * 4}}$`);
  for (const q of v as (Partial<Record<keyof Mix, unknown>> | null)[]) {
    if (!q || typeof q !== 'object' || typeof q.g !== 'string' || !grid.test(q.g) || typeof q.id !== 'string' || !/^mix-[1-6]$/.test(q.id) || seen.has(q.id)) continue;
    seen.add(q.id); const n: unknown[] = Array.isArray(q.name) ? q.name : [];
    out.push({ id: q.id, g: q.g, band: num(q.band, BANDS), lead: num(q.lead, LEADS), name: [num(n[0], FIRST_WORDS.length), num(n[1], LAST_WORDS.length)], cover: num(q.cover, COVERS), ...(q.star === true && !out.some((m) => m.star) ? { star: true as const } : {}) });
  }
  return out;
}
/** The first free place, or null when all six are used. */
export const freeId = (l: readonly Mix[]): string | null => { for (let i = 1; i <= MAX_MIXES; i++) if (!l.some((m) => m.id === `mix-${i}`)) return `mix-${i}`; return null; };
export const keepMix = (all: readonly Mix[], m: Mix): Mix[] => { const l = m.star ? all.map((q) => (q.star && q.id !== m.id ? plain(q) : q)) : all; return (l.some((q) => q.id === m.id) ? l.map((q) => (q.id === m.id ? m : q)) : [...l, m].slice(0, MAX_MIXES)); };
export const plain = (m: Mix): Mix => { const n = { ...m }; delete n.star; return n; };
