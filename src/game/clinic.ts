import data from '../data/clinic.json';

/** Who comes in. Every trouble says which of these it suits. */
export type Kind = 'kid' | 'adult' | 'elder' | 'singer' | 'plush' | 'dog';
export interface Trouble {
  id: string; pic: string; /** How far she must have come before it shows up: a place in TITLES. */ rank: number; who: Kind[]; /** Once in a while only. */ special?: boolean;
  /** What the patient does about it all the time. */ act: string; /** What can be seen on them. */ sign?: string; /** The bubble when they come in. */ says: string[];
  /** Hands-on steps, "tool:where:what". */ steps: string[];
}
export const TROUBLES = data.troubles as Trouble[];
export const TOOLS = data.tools as Record<string, string>;
export type Tool = string;
export const toolOf = (step: string): Tool => step.split(':')[0]!;
export const argsOf = (step: string): string[] => step.split(':').slice(1);

/** One visit: what is wrong and who has it. `known` is somebody from town. */
export interface Visit { trouble: Trouble; kind: Kind; known: boolean }
/** Every fifth patient or so is somebody special. */
const SPECIAL = 5; const REST = 6;
/** Who comes next. `past` holds the troubles so far, oldest first: none of the last few comes again, and new kinds come first after a new title. */
export function nextVisit(rank: number, past: readonly string[], roll: () => number = Math.random): Visit {
  const pick = <T,>(l: readonly T[]): T => l[Math.min(l.length - 1, Math.floor(roll() * l.length))]!;
  const open = TROUBLES.filter((t) => t.rank <= rank); const since = [...past].reverse().findIndex((id) => TROUBLES.find((t) => t.id === id)?.special); const gap = since < 0 ? past.length : since;
  const special = open.filter((t) => t.special && !past.slice(-SPECIAL * 2).includes(t.id)); let l = open.filter((t) => !t.special && !past.slice(-REST).includes(t.id));
  if (gap >= SPECIAL - 1 && special.length) l = special; else { const fresh = l.filter((t) => t.rank && !past.includes(t.id)); if (fresh.length && roll() < 0.6) l = fresh; }
  const trouble = pick(l); const kind = pick(trouble.who); return { trouble, kind, known: kind === 'adult' && roll() < 0.4 };
}
/** Three tools to choose from, the right one among them. */
export function offer(step: string, roll: () => number = Math.random, from: readonly string[] = Object.keys(TOOLS)): Tool[] {
  const right = toolOf(step); const rest = from.filter((t) => t !== right && t !== 'stitch' && !(SAME[right] ?? []).includes(t)); const out = [right];
  while (out.length < 3) { const t = rest[Math.min(rest.length - 1, Math.floor(roll() * rest.length))]!; if (!out.includes(t)) out.push(t); else rest.splice(rest.indexOf(t), 1); }
  const i = Math.min(2, Math.floor(roll() * 3)); [out[0], out[i]] = [out[i]!, out[0]!]; return out;
}
/** Tools that would do just as well, so they are not offered as something else. */
const SAME: Record<string, string[]> = { cream: ['wipe', 'soap', 'ice'], wipe: ['soap', 'cream'], soap: ['cream', 'wipe'], ice: ['cream', 'warm'], warm: ['ice', 'cream', 'stretch'], stretch: ['balance', 'warm'], balance: ['stretch'], listen: ['temp', 'ears'], ears: ['listen'], temp: ['listen'], follow: ['scope', 'eyes'], eyes: ['follow'], scope: ['follow'] };
/** What a visit pays: a little more for every step. */
export const payOf = (t: Trouble): number => 14 + t.steps.length * 4 + (t.special ? 8 : 0);

// ---------- thank-you cards ----------
export const MAX_THANKS = 12;
let cards: string[] = [];
/** Called when the save is opened and when a card is added. */
export function keepThanks(l: readonly string[]): void { cards = [...l]; }
/** The cards she has kept, oldest first: small pictures for the board in her office. */
export const thanks = (): string[] => [...cards];
/** One more card; the oldest makes room. */
export const withCard = (l: readonly string[], card: string): string[] => [...l, card].slice(-MAX_THANKS);

// ---------- the fizzy drink ----------
export const DROPS = ['#ff6f91', '#ffcf4d', '#6fc3f2'] as const;
/** The color of so many drops of red, yellow and blue. They mix as paint does: yellow and blue make green. */
export function fizz(n: readonly number[]): string {
  const [r = 0, y = 0, b = 0] = n; const all = r + y + b; if (!all) return '#e9f7fb';
  const at: [number[], number][] = [[[255, 111, 145], r * r], [[255, 207, 77], y * y], [[111, 195, 242], b * b], [[255, 150, 80], r * y * 2], [[178, 134, 236], r * b * 2], [[124, 205, 130], y * b * 2]];
  const c = [0, 1, 2].map((i) => Math.round(at.reduce((s, [q, k]) => s + q[i]! * k, 0) / (all * all))); return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
/** Drinks people like, as drops of red, yellow and blue. */
export const WISHES: readonly (readonly [number, number, number])[] = [[1, 1, 0], [1, 0, 1], [0, 1, 1], [2, 1, 0], [0, 2, 1], [1, 0, 2]];
/** How close a mix is to a wish, 0 to 1. Every drink works; a close one sparkles more. */
export function taste(n: readonly number[], wish: readonly number[]): number { const a = n.reduce((s, x) => s + x, 0) || 1; const b = wish.reduce((s, x) => s + x, 0) || 1; return 1 - n.reduce((s, x, i) => s + Math.abs(x / a - (wish[i] ?? 0) / b), 0) / 2; }
