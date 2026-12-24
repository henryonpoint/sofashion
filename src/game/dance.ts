/** Rules of the dance floor: arrows come up, she steps. Missing one costs nothing. */
export type Dir = 0 | 1 | 2 | 3; // left, down, up, right
export interface Note { t: number; dir: Dir; /** How high the tune is here. */ p: number }
export const BEAT = 60 / 118; export const LEAD = 1.9;
/** The easy start of a song, then a little more. All in beats, four to a bar; x is a rest. */
const BARS = ['0...', '3...', '1.2.', '0.3.', '0.3.', '1.2.', '0123', 'x...', '2.1.', '30.3', '0.21', '3210', '1.12', '0330', '1221', '0.3.', '0123', '3210', '00.3', '2.x.'];
const TUNE = [0, 2, 4, 7, 9, 7, 4, 2, 4, 7, 9, 12, 9, 7, 4, 0];
export function song(rnd: () => number = Math.random): Note[] {
  // Swapping sides makes every round a bit different without making it harder.
  const flip = rnd() < 0.5; const out: Note[] = [];
  BARS.forEach((bar, b) => [...bar].forEach((c, i) => { if (c < '0' || c > '3') return; const d = Number(c); out.push({ t: LEAD + (b * 4 + i) * BEAT, dir: (flip ? 3 - d : d) as Dir, p: TUNE[(b * 4 + i) % 16]! + (b % 4 === 2 ? 2 : 0) }); })); return out;
}
export const songSecs = LEAD + BARS.length * 4 * BEAT + 0.6;
export type Hit = 'wow' | 'nice' | 'free';
/** Early or late still counts; a press with nothing near is simply a dance move. */
export function press(notes: Note[], done: ReadonlySet<number>, t: number, dir: Dir): { hit: Hit; i: number } {
  let i = -1; let d = 0.34; notes.forEach((n, k) => { const e = Math.abs(n.t - t); if (n.dir === dir && !done.has(k) && e < d) { d = e; i = k; } }); return { hit: i < 0 ? 'free' : d < 0.13 ? 'wow' : 'nice', i };
}
/** Everybody gets a good prize; more steps get a little more. */
export const dancePay = (hits: number, of: number): { coins: number; stars: number } => ({ coins: 12 + Math.round(12 * Math.min(1, of ? hits / of : 0)), stars: 1 });
