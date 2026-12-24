/** Rules of cake decorating. Every cake is a good cake. */
export const SHAPES = [{ id: 'round', name: 'Round' }, { id: 'heart', name: 'Heart' }, { id: 'square', name: 'Square' }, { id: 'flower', name: 'Flower' }] as const;
export type CakeShape = typeof SHAPES[number]['id'];
export const SPONGES = ['#f7d58f', '#7a4632', '#ff9fb4', '#a9cf7a', '#d8475a', '#8d74b8'];
export const FROSTS = ['#fff8f0', '#ff9fc4', '#8a5240', '#a5ecd4', '#cdb1ff', '#ffe27a', '#8fd3ff', '#ff8a73'];
export const PIPES = [{ id: 'none', name: 'Plain' }, { id: 'kiss', name: 'Kisses' }, { id: 'pearl', name: 'Pearls' }, { id: 'shell', name: 'Shells' }, { id: 'ruffle', name: 'Ruffle' }, { id: 'rose', name: 'Roses' }] as const;
export type PipeId = typeof PIPES[number]['id'];
export const TOPS = [
  { id: 'strawberry', name: 'Strawberry' }, { id: 'cherry', name: 'Cherry' }, { id: 'blueberry', name: 'Blueberries' }, { id: 'sprinkles', name: 'Sprinkles' }, { id: 'heart', name: 'Heart' }, { id: 'star', name: 'Star' },
  { id: 'macaron', name: 'Macaron' }, { id: 'flower', name: 'Flower' }, { id: 'candle', name: 'Candle' }, { id: 'choc', name: 'Chocolate' }, { id: 'lemon', name: 'Lemon' }, { id: 'bow', name: 'Bow' },
] as const;
export type TopId = typeof TOPS[number]['id'];
/** Where a topping sits on the cake, which way the cake faces there, and a number that varies it a little. */
export interface Topping { id: TopId; at: [number, number, number]; n: [number, number, number]; seed: number }
export interface Cake { shape: CakeShape; sponge: number; frost: number; pipe: PipeId; pipeCol: number; tops: Topping[] }
export const MAX_TOPS = 60;
export const NEW_CAKE: Cake = { shape: 'round', sponge: 0, frost: -1, pipe: 'none', pipeCol: 0, tops: [] };
/** Add one topping. When the cake is full the oldest one makes room, so a tap always does something. */
export const addTop = (c: Cake, t: Topping): Cake => ({ ...c, tops: [...c.tops, t].slice(-MAX_TOPS) });
export const undoTop = (c: Cake): Cake => ({ ...c, tops: c.tops.slice(0, -1) });
/** Another shape has other edges, so toppings that would float in the air come off. */
export const setShape = (c: Cake, shape: CakeShape): Cake => (shape === c.shape ? c : { ...c, shape, tops: [] });

export type Mood = 'wow' | 'laugh' | 'love';
export interface Review { mood: Mood; pics: string[]; coins: number; stars: number }
export const PAY = 14;
/** What the baker thinks: always good, but she does notice what was made. */
export function review(c: Cake): Review {
  const kinds = new Set(c.tops.map((t) => t.id)); const n = c.tops.length; const coins = PAY + Math.min(6, kinds.size) * 2; const fav = [...kinds].map((k) => [k, c.tops.filter((t) => t.id === k).length] as const).sort((a, b) => b[1] - a[1])[0];
  const out = (mood: Mood, ...pics: string[]): Review => ({ mood, pics, coins, stars: 1 });
  if (c.tops.filter((t) => t.id === 'candle').length >= 5) return out('wow', 's-candle', 's-wow');
  if (n >= 40) return out('laugh', 's-cake', 'laugh');
  if (fav && fav[1] >= 6 && kinds.size === 1) return out('laugh', `s-${fav[0]}`, `s-${fav[0]}`, `s-${fav[0]}`);
  if (kinds.size >= 5) return out('wow', 's-wow', 'star');
  if (c.shape === 'heart') return out('love', 'heart', 's-cake');
  if (!n) return out('love', 's-wow', 's-cake');
  return out('love', `s-${fav![0]}`, 'heart');
}
