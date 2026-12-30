import type { RoomState } from './types';

/** Picture books from the library: which ones are at her home, and her library card. There are no dates here and nothing is ever late. No three, no React. */
export interface Loans { /** At home now. */ out: string[]; /** Each book she has had at home, once: the stamps on her card. */ read: string[]; /** The color of her card; -1 before she has one. */ card: number; /** How many went through the return slot, and how many evenings with the book club. */ back: number; club: number }
/** Every picture book of the library, in the order of the shelf. `c` is its cover, `mark` the shape on it at home. */
export const BOOKS = [
  { id: 'pop', name: 'Pop-up tales', c: '#c8445a' }, { id: 'dress', name: '100 years of dresses', c: '#f2a7b8' }, { id: 'stars', name: 'Star atlas', c: '#33408a' }, { id: 'flowers', name: 'Flowers', c: '#8fcf9a' }, { id: 'cats', name: 'All about cats', c: '#ffb84d' }, { id: 'sea', name: 'Down in the sea', c: '#2f8fb0' }, { id: 'house', name: 'Who is awake?', c: '#b79be8' }, { id: 'mirror', name: 'Eight mirrors', c: '#fff3dc' }, { id: 'flip', name: "Dean's big day", c: '#6fbfb0' },
  { id: 'ages', name: 'Dressed for the day', c: '#8e2f4f' }, { id: 'homes', name: 'Lift the roof', c: '#4f8fae' }, { id: 'tide', name: 'When the tide turns', c: '#2f9a94' }, { id: 'worlds', name: 'Pocket planets', c: '#2a2358' }, { id: 'cook', name: 'Sunday kitchen', c: '#e8743c' }, { id: 'case', name: 'Dean and the lost bow', c: '#5a4a7a' },
] as const;
export type BookId = (typeof BOOKS)[number]['id'];
export const MAX_LOANS = 4; export const CARDS = ['#8e2f4f', '#2f6b57', '#33508a', '#c97a2e'] as const;
/** The thing that stands at home for a book, and back. */
export const thingOf = (id: string): string => `lib-${id}`; export const bookOf = (item: string): string | null => (item.startsWith('lib-') ? item.slice(4) : null);
export const newLoans = (): Loans => ({ out: [], read: [], card: -1, back: 0, club: 0 });
/** Takes these home, as many as fit. */
export function borrow(l: Loans, ids: readonly string[]): Loans { const take = [...new Set(ids)].filter((id) => known(id) && !l.out.includes(id)).slice(0, MAX_LOANS - l.out.length); return { ...l, out: [...l.out, ...take], read: [...l.read, ...take.filter((id) => !l.read.includes(id))] }; }
export function giveBack(l: Loans, id: string): Loans { return l.out.includes(id) ? { ...l, out: l.out.filter((q) => q !== id), back: l.back + 1 } : l; }
/** A book in one of her homes, in a room or still in a box. */
export const standsIn = (rooms: Record<string, RoomState>, id: string): boolean => Object.values(rooms).some((r) => r.items.some((i) => i.item === thingOf(id) || i.pack?.some((q) => q.item === thingOf(id))));

const IDS = new Set<string>(BOOKS.map((b) => b.id)); const known = (id: unknown): id is string => typeof id === 'string' && IDS.has(id);
const list = (v: unknown, most: number): string[] => (Array.isArray(v) ? [...new Set(v.filter(known))].slice(0, most) : []); const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(9999, Math.floor(v)) : 0);
export const fitLoans = (v: unknown): Loans => { const r = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>; const out = list(r.out, MAX_LOANS); return { out, read: [...new Set([...list(r.read, 99), ...out])], card: typeof r.card === 'number' && CARDS[r.card] ? r.card : -1, back: num(r.back), club: num(r.club) }; };
