/** What is on, what the counter sells, and what she takes with her into the dark. */
export const SHOWS = [{ id: 'rain', name: 'Two umbrellas', pic: 's-film-rain' }, { id: 'gem', name: 'The sparkle job', pic: 's-film-gem' }, { id: 'moon', name: 'Moonlight encore', pic: 's-film-moon' }, { id: 'ghost', name: 'Midnight crumbs', pic: 's-film-ghost' }, { id: 'dress', name: 'The last stitch', pic: 's-film-dress' }] as const;
export type ShowId = (typeof SHOWS)[number]['id'];
export const show = (id: ShowId): (typeof SHOWS)[number] => SHOWS.find((s) => s.id === id)!;
export interface Flavor { name: string; pic: string; price: number; cols: string[] }
export const FLAVORS: Flavor[] = [{ name: 'Butter', pic: 's-corn-butter', price: 0, cols: ['#ffe89a', '#fff3cf', '#ffdc78'] }, { name: 'Caramel', pic: 's-corn-caramel', price: 5, cols: ['#d98a3a', '#e8a552', '#c9742c'] }, { name: 'Strawberry', pic: 's-corn-berry', price: 5, cols: ['#ff8fb4', '#ffb3cc', '#ff6f9e'] }, { name: 'Chocolate', pic: 's-corn-choc', price: 5, cols: ['#7a4630', '#96603f', '#fff0dc'] }, { name: 'Rainbow', pic: 's-corn-rainbow', price: 8, cols: ['#ff8fb4', '#8fd8ff', '#ffe27a', '#a8e8b8', '#cbb0ff'] }];
export interface Drink { name: string; pic: string; price: number; col: string }
export const DRINKS: Drink[] = [{ name: 'Lemonade', pic: 's-sip-lemon', price: 0, col: '#ffe36a' }, { name: 'Cherry fizz', pic: 's-sip-cherry', price: 5, col: '#ff5a7e' }, { name: 'Blue fizz', pic: 's-sip-blue', price: 5, col: '#5ac8f5' }, { name: 'Hot cocoa', pic: 's-sip-cocoa', price: 6, col: '#8a5236' }];
export interface Snack { flavor: number; drink: number | null; /** How much popcorn is left, 0 to 1. */ left: number }
/** What a snack costs. Butter popcorn and lemonade are on the house. */
export const cost = (flavor: number, drink: number | null): number => (FLAVORS[flavor]?.price ?? 0) + (drink === null ? 0 : DRINKS[drink]?.price ?? 0);

/** Her evening: the film on her ticket and the snack in her hands. It goes with her from the lobby to her seat and is not saved. */
export const night: { film: ShowId | null; snack: Snack | null } = { film: null, snack: null };
/** Without a ticket: the next film she has not seen, and after the last one the first again. */
export function upNext(seen: (id: ShowId) => boolean, last: ShowId | null = null): ShowId { const at = SHOWS.findIndex((s) => s.id === last); const round = SHOWS.map((_, i) => SHOWS[(at + 1 + i) % SHOWS.length]!.id); return round.find((id) => !seen(id)) ?? round[0]!; }
/** Coins and stars after a film: more the first time. */
export const thanks = (first: boolean): { coins: number; stars: number } => (first ? { coins: 12, stars: 1 } : { coins: 5, stars: 0 });
/** One handful of popcorn. */
export const munch = (s: Snack): Snack => ({ ...s, left: Math.max(0, Math.round((s.left - 0.08) * 100) / 100) });

/** Where kernel number `i` comes to rest in the bucket: rings from the middle out, layer on layer, with a heap on top. */
export function heap(i: number, r0 = 0.1, r1 = 0.145, high = 0.2): [x: number, y: number, z: number] {
  let left = i; let layer = 0; const size = 0.034; for (;;) { const y = layer * size * 0.8; const over = Math.max(0, y - high); const r = over ? r1 + 0.012 - over * 1.15 : r0 + (r1 - r0) * (y / high); if (r < 0.02) return [0, y, 0]; const n = Math.max(1, Math.floor((r * r) / (size * size) * 0.8)); if (left < n) { const a = left * 2.4 + layer * 1.3; const d = r * Math.sqrt((left + 0.5) / n); return [Math.cos(a) * d, y, Math.sin(a) * d]; } left -= n; layer++; }
}
