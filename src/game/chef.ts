import data from '../data/chef.json';
import { arrange, type Creation, type Layout } from './menu';

/** Who sits at a table tonight. */
export type Table = 'friends' | 'elders' | 'family' | 'critic' | 'party' | 'kids' | 'film' | 'sweet';
export interface Ticket {
  id: string; who: Table; /** Their picture on the ticket. */ pic: string; /** An evening to remember, on golden paper. */ special?: boolean; /** Stars by the door before this one comes. */ stars: number; /** What they are in the mood for. */ mood: string[];
  plate: string; base: string; main: string; sauce: string; garnish: string[]; how: string; /** What she does by hand before the plate. */ steps: string[];
}
export const TICKETS = data.tickets as Ticket[];
/** Every hands-on step with its picture. */
export const STEPS = data.steps as Record<string, string>;
/** The way from the first pan to the bell. */
export const wayOf = (t: Ticket): string[] => [...t.steps, 'plate', 'wipe', 'bell'];
/** The plate as it goes out. */
export const dishOf = (t: Ticket): Pick<Creation, 'plate' | 'base' | 'main' | 'sauce' | 'garnish' | 'bits' | 'lines'> => ({ plate: t.plate, base: t.base, main: t.main, sauce: t.sauce, garnish: [...t.garnish], ...arrange(t, t.how as Layout, 7) });
/** Special evenings come about every third time, once she has a star. */
const GAP = 2; const REST = 4;
/** Up to three tickets on the rail. `past` holds the last ones, newest last: none of them hangs there, unless there is nothing else. A golden ticket hangs first. */
export function rail(stars: number, past: readonly string[], roll: () => number = Math.random): Ticket[] {
  const pick = (l: Ticket[]): Ticket | undefined => l.splice(Math.min(l.length - 1, Math.floor(roll() * l.length)), 1)[0]; const open = TICKETS.filter((t) => t.stars <= stars); const recent = past.slice(-REST);
  const since = [...past].reverse().findIndex((id) => TICKETS.find((t) => t.id === id)?.special); const golden = open.filter((t) => t.special && !past.slice(-9).includes(t.id)); const out: Ticket[] = [];
  if (golden.length && (since < 0 || since >= GAP)) out.push(pick(golden)!);
  const plain = open.filter((t) => !t.special && !recent.includes(t.id)); const news = plain.filter((t) => t.stars > 0 && !past.includes(t.id)); const first = news.length ? pick(news) : undefined; if (first) { plain.splice(plain.indexOf(first), 1); out.push(first); }
  while (out.length < 3 && plain.length) { const wants = plain.filter((t) => !out.some((o) => o.who === t.who || o.main === t.main)); const t = pick(wants.length ? wants : [...plain])!; plain.splice(plain.indexOf(t), 1); out.push(t); }
  return out;
}
/** What a table pays. */
export const paysOf = (t: Ticket): number => 18 + t.steps.length * 4 + (t.special ? 10 : 0);
