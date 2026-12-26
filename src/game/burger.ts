/** The burger counter of the food court: a picture of what someone wants, and a stack she builds. Any burger is fine; one like the picture earns more. */
export const LAYERS = ['patty', 'cheese', 'lettuce', 'tomato', 'egg', 'onion', 'sauce', 'pickle'] as const;
export type Layer = (typeof LAYERS)[number];
/** Colour and height (in metres) of each, for the picture and the thing itself. */
export const LOOKS: Record<Layer | 'bun', { c: string; h: number; name: string }> = { bun: { c: '#eeb267', h: 0.03, name: 'Bun' }, patty: { c: '#8a4f35', h: 0.026, name: 'Patty' }, cheese: { c: '#ffc93f', h: 0.009, name: 'Cheese' }, lettuce: { c: '#7ccf6a', h: 0.014, name: 'Lettuce' }, tomato: { c: '#ff5a4f', h: 0.012, name: 'Tomato' }, egg: { c: '#fffaf0', h: 0.012, name: 'Egg' }, onion: { c: '#c79be8', h: 0.01, name: 'Onion' }, sauce: { c: '#e8352f', h: 0.007, name: 'Ketchup' }, pickle: { c: '#5a9b3a', h: 0.01, name: 'Pickles' } };
export const GUESTS = 3; export const TALLEST = 8;
/** What the next customer wants: always something with a patty or an egg, and each time one layer more. */
export function wish(round: number, rnd: () => number = Math.random): Layer[] {
  const l: Layer[] = [rnd() < 0.75 ? 'patty' : 'egg']; while (l.length < 2 + Math.min(3, round)) { const q = LAYERS[Math.floor(rnd() * LAYERS.length)]!; if (q !== l[l.length - 1]) l.push(q); } return l;
}
/** How many layers are right, counted from the bottom, out of the wish. */
export const right = (made: readonly Layer[], want: readonly Layer[]): number => want.filter((q, i) => made[i] === q).length;
/** Three hearts for exactly the picture, two for nearly, one for anything at all. */
export const love = (made: readonly Layer[], want: readonly Layer[]): 1 | 2 | 3 => { const n = right(made, want); return n === want.length && made.length === want.length ? 3 : n * 2 >= want.length ? 2 : 1; };
export const wage = (hearts: readonly number[]): { coins: number; stars: number } => ({ coins: 5 + hearts.reduce((a, b) => a + b, 0) + (hearts.every((h) => h === 3) ? 3 : 0), stars: 1 });
/** Heights of the layers of a burger, and where the top bun sits. */
export function heights(l: readonly Layer[]): { at: number[]; top: number } { let y = LOOKS.bun.h; const at = l.map((k) => { const a = y; y += LOOKS[k].h; return a; }); return { at, top: y }; }
