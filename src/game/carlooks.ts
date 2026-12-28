import { carDef, CHARMS, FACES, GLOWS, HORNS, lookOf, SEATS, WHEELS, type CarLook } from './cars';

/** Ready-made looks for cars, by taste, and surprises that always go together. Only rules: no pictures here. */
export type Dress = Omit<CarLook, 'plate' | 'down'>;
export interface Taste { id: string; name: string; /** A picture in src/ui/art. */ pic: string; looks: readonly Dress[] }
type Row = [colors: string, finish: CarLook['finish'], wheel: CarLook['wheel'], wrap: CarLook['wrap'], seat: CarLook['seat'], extra: CarLook['extra'], charm: CarLook['charm'], face: CarLook['face'], stickers?: CarLook['stickers'], glow?: CarLook['glow']];
/** Colors in a row: body, second, rims, wrap, seats, plate. */
const four = (id: string, name: string, pic: string, horn: CarLook['horn'], rows: Row[]): Taste => ({ id, name, pic, looks: rows.map(([cs, finish, wheel, wrap, seat, extra, charm, face, stickers = {}, glow = 'none']) => { const c = cs.split(' ').map((q) => `#${q}`) as [string, string, string, string, string, string]; return { a: c[0], b: c[1], rim: c[2], wrapCol: c[3], seatCol: c[4], plateCol: c[5], finish, wheel, wrap, seat, extra, charm, face, horn, stickers, glow }; }) });

/** Every taste twice: its four looks, then their colors on each other's wheels, wraps and extras. */
const taste = (...a: Parameters<typeof four>): Taste => { const t = four(...a); return { ...t, looks: [...t.looks, ...t.looks.map((d, i) => { const k = t.looks[(i + 2) % 4]!; return { ...k, a: d.a, b: d.b, rim: d.rim, wrapCol: d.wrapCol, seatCol: d.seatCol, plateCol: d.plateCol, finish: d.finish }; })] }; };
export const TASTES: readonly Taste[] = [
  taste('coastal', 'Coastal', 'surf', 'toot', [
    ['a9d6de fffaf0 fffaf0 fffaf0 e8d9c0 fffaf0', 'gloss', 'disc', 'side', 'linen', 'surfboard', 'none', 'round'],
    ['fffaf0 6fa8c4 e9dcc6 6fa8c4 6fa8c4 ffffff', 'pearl', 'classic', 'side', 'stripe', 'rack', 'star', 'round', { door: 'sun' }],
    ['f6c9a4 fffaf0 fffaf0 ec9560 efe4d2 fffaf0', 'matte', 'chunky', 'none', 'linen', 'surfboard', 'flower', 'sleepy', { hood: 'sun' }],
    ['3f7f93 fff1dc d9b36a fff1dc e3d3bc fff1dc', 'gloss', 'spoke', 'racing', 'leather', 'none', 'none', 'round'],
  ]),
  taste('rock', 'Rock', 'guitar', 'beep', [
    ['23222a c8333f d6d8dc c8333f 23222a d6d8dc', 'matte', 'star', 'flames', 'leather', 'none', 'dice', 'cat'],
    ['8e2130 1c1b22 d6d8dc 1c1b22 1c1b22 fffaf0', 'metal', 'sport', 'racing', 'leopard', 'none', 'star', 'cat', { back: 'bolt' }],
    ['f3efe8 23222a 23222a 23222a c8333f 23222a', 'gloss', 'star', 'checker', 'leather', 'none', 'dice', 'round', { door: 'lips' }],
    ['5b3a6e 1c1b22 e2b09a e2b09a 1c1b22 e2b09a', 'glitter', 'sport', 'leopard', 'velvet', 'none', 'dice', 'cat', { hood: 'bolt' }, 'violet'],
  ]),
  taste('preppy', 'Preppy', 'crown', 'bell', [
    ['1f4a3c fff6e8 d9b36a fff6e8 b18150 fff6e8', 'gloss', 'spoke', 'racing', 'leather', 'rack', 'none', 'round'],
    ['1c2f4f fff6e8 fff6e8 e58fa0 e58fa0 fff6e8', 'gloss', 'classic', 'side', 'stripe', 'none', 'none', 'round', { door: 'crown' }],
    ['f7dcd8 1f4a3c fffaf0 1f4a3c 1f4a3c fffaf0', 'pearl', 'classic', 'gingham', 'gingham', 'bow', 'none', 'lashes'],
    ['f5e2a0 fffaf0 1c2f4f fffaf0 1c2f4f 1c2f4f', 'gloss', 'spoke', 'side', 'linen', 'none', 'star', 'round', { back: 'daisy' }],
  ]),
  taste('retro', 'Retro', 'm-record', 'melody', [
    ['ec9560 fff3dc 8a5a36 fff3dc 8a5a36 fff3dc', 'gloss', 'disc', 'side', 'plush', 'none', 'flower', 'round', { door: 'daisy', back: 'peace' }],
    ['9ed3bd fff6ec d6d8dc fff6ec d95d78 fff6ec', 'gloss', 'classic', 'side', 'leather', 'none', 'dice', 'round'],
    ['c0922c 8e4a2c fff3dc fff3dc fff3dc 8e4a2c', 'matte', 'disc', 'racing', 'floral', 'rack', 'none', 'sleepy', { back: 'rainbow' }],
    ['a9c8de fffaf0 d6d8dc e58fa0 e58fa0 fffaf0', 'chrome', 'classic', 'none', 'stripe', 'none', 'cherry', 'round', { hood: 'cherry' }],
  ]),
  taste('glam', 'Glam', 'k-gem', 'french', [
    ['fdf6ee d9b36a d9b36a d9b36a 8e2130 fdf6ee', 'pearl', 'spoke', 'marble', 'velvet', 'none', 'disco', 'lashes'],
    ['e79aa8 fdf6ee e2b09a fdf6ee fdf6ee e2b09a', 'glitter', 'heart', 'none', 'velvet', 'bow', 'disco', 'lashes', { back: 'lips' }, 'pink'],
    ['1f4a3c d9b36a d9b36a d9b36a efe4d2 d9b36a', 'metal', 'spoke', 'side', 'velvet', 'none', 'none', 'cat'],
    ['2b2828 e2b09a e2b09a e2b09a e79aa8 e2b09a', 'pearl', 'star', 'leopard', 'leopard', 'none', 'star', 'lashes', {}, 'gold'],
  ]),
  taste('midnight', 'Midnight', 'moon', 'toot', [
    ['1c2454 8a78c8 d6d8dc cdbdf2 8a78c8 1c2454', 'glitter', 'star', 'stars', 'velvet', 'none', 'moon', 'sleepy', { door: 'moon' }, 'violet'],
    ['141428 3d6ea5 6f9fc4 6f9fc4 3d6ea5 d6d8dc', 'metal', 'sport', 'racing', 'leather', 'none', 'star', 'cat', {}, 'blue'],
    ['3b2a5e f5e2a0 f5e2a0 f5e2a0 5b3a6e f5e2a0', 'pearl', 'star', 'stars', 'plush', 'lights', 'moon', 'star', { hood: 'moon' }, 'gold'],
    ['25455a bfe0e6 bfe0e6 bfe0e6 e4d8ec bfe0e6', 'metal', 'disc', 'clouds', 'velvet', 'none', 'moon', 'sleepy', {}, 'blue'],
  ]),
  taste('picnic', 'Picnic', 's-strawberry', 'bell', [
    ['d95555 fff9ed fff9ed fff9ed fff9ed fff9ed', 'gloss', 'classic', 'gingham', 'gingham', 'rack', 'cherry', 'round', { back: 'cherry' }],
    ['b7c7a0 fff9ed b18150 fff9ed d95d78 fff9ed', 'matte', 'spoke', 'flowers', 'floral', 'rack', 'flower', 'lashes'],
    ['f5e2a0 fff9ed fff9ed ffffff 8c9f6c fff9ed', 'gloss', 'flower', 'flowers', 'gingham', 'garland', 'flower', 'round', { door: 'daisy' }],
    ['e8b8c0 fff9ed b18150 c8333f c8333f fff9ed', 'gloss', 'classic', 'hearts', 'gingham', 'tent', 'cherry', 'sleepy', { hood: 'butterfly' }],
  ]),
  taste('disco', 'Disco', 'disco', 'melody', [
    ['c58bff ff8fc4 d6d8dc ffe14d ff8fc4 d6d8dc', 'glitter', 'star', 'stars', 'plush', 'lights', 'disco', 'star', { door: 'music' }, 'rainbow'],
    ['d6d8dc 8a5fd0 8a5fd0 8a5fd0 8a5fd0 ffffff', 'chrome', 'star', 'none', 'velvet', 'lights', 'disco', 'star', {}, 'rainbow'],
    ['ff7fa8 ffb26b ffe08a ffe08a ffb26b ffe08a', 'metal', 'flower', 'racing', 'plush', 'none', 'disco', 'lashes', { back: 'rainbow' }, 'gold'],
    ['2f8a9c ff8fc4 ff8fc4 ff8fc4 ff8fc4 fff6ec', 'glitter', 'disc', 'checker', 'plush', 'lights', 'disco', 'star', { hood: 'smile' }, 'pink'],
  ]),
  taste('sweet', 'Sweet', 's-cupcake', 'duck', [
    ['ffc4d6 fff6ec fff6ec ff7fa8 fff6ec fff6ec', 'gloss', 'heart', 'hearts', 'plush', 'bow', 'cherry', 'lashes', { door: 'heart' }],
    ['cfe9dd ffd0dd fff6ec fff6ec ffd0dd fff6ec', 'pearl', 'flower', 'clouds', 'plush', 'none', 'paw', 'round', { door: 'cat' }],
    ['e4d8f4 fff6ec f5e2a0 fff6ec f7dcd8 fff6ec', 'pearl', 'heart', 'clouds', 'plush', 'none', 'star', 'sleepy', { hood: 'rainbow' }],
    ['fff1c9 ffb9cc ffb9cc ffb9cc ffb9cc fff6ec', 'gloss', 'flower', 'gingham', 'gingham', 'garland', 'paw', 'lashes', { back: 'bow' }],
  ]),
  taste('mountain', 'Mountain', 'winter', 'toot', [
    ['66773f efe4d2 2b2828 efe4d2 b18150 efe4d2', 'matte', 'chunky', 'none', 'leather', 'rack', 'none', 'round'],
    ['f7f1e6 a9482a 2b2828 a9482a a9482a f7f1e6', 'matte', 'chunky', 'side', 'plush', 'skis', 'paw', 'round'],
    ['b5533c f3dcb8 2b2828 f3dcb8 8a5a36 f3dcb8', 'gloss', 'chunky', 'racing', 'plush', 'tent', 'none', 'round', { back: 'sun' }],
    ['2f5d62 f7f1e6 d6d8dc f7f1e6 c8333f f7f1e6', 'gloss', 'spoke', 'none', 'gingham', 'tree', 'star', 'round'],
  ]),
];

/* ---------- Surprises ---------- */
/** Pairs that always look good: body, second color, a third for rims and trim. */
export const PAIRS: readonly (readonly [string, string, string])[] = [
  ['#a9cfe6', '#fff6ec', '#d95d78'], ['#8fb8a4', '#fff6ec', '#d9b36a'], ['#f2c14e', '#fff6ec', '#2f5d62'], ['#d8705f', '#f7dcd8', '#fff6ec'], ['#7f6fb5', '#e4d8ec', '#f5e2a0'], ['#2f5d62', '#f6c9a4', '#d9b36a'], ['#f59ab5', '#8e2130', '#fff6ec'], ['#1c2f4f', '#e2b09a', '#fff6ec'],
  ['#efe4d2', '#8a5a36', '#c8333f'], ['#b7c7a0', '#5a4636', '#fff6ec'], ['#c8333f', '#fff6ec', '#2b2828'], ['#fdf6ee', '#6f9fc4', '#ec9560'], ['#e6b7a0', '#7d3b4a', '#fff6ec'], ['#46505a', '#9ed3bd', '#fff6ec'], ['#bda4d3', '#fff6ec', '#5b3a6e'], ['#ec9560', '#3d6ea5', '#fff6ec'],
];
const some = <T,>(l: readonly T[], r: () => number): T => l[Math.min(l.length - 1, Math.floor(r() * l.length))]!;
/** A new look that goes together: one good color pair, and never more than two loud things at once. Letters on the plate stay hers. */
export function surprise(now: CarLook, r: () => number = Math.random): CarLook {
  for (let i = 0; i < 8; i++) {
    const [a, b, c] = some(PAIRS, r); if (a === now.a) continue; const loud = some(['wrap', 'extra', 'glow', 'calm'] as const, r); const soft = some(['side', 'racing', 'none'] as const, r);
    return { ...now, a, b, finish: some(['gloss', 'gloss', 'pearl', 'metal', 'matte', 'glitter'] as const, r), wheel: some(WHEELS, r), rim: r() < 0.5 ? b : c, wrap: loud === 'wrap' ? some(['flowers', 'hearts', 'checker', 'flames', 'clouds', 'gingham', 'stars', 'marble', 'leopard'] as const, r) : soft, wrapCol: b, stickers: r() < 0.45 ? { [some(['door', 'hood', 'back'] as const, r)]: some(['heart', 'star', 'daisy', 'cherry', 'moon', 'sun', 'butterfly', 'bow'] as const, r) } : {},
      seat: some(SEATS, r), seatCol: r() < 0.6 ? c : b, extra: loud === 'extra' ? some(['rack', 'surfboard', 'garland', 'lights', 'tent', 'bow'] as const, r) : 'none', charm: some(CHARMS, r), face: some(FACES, r), horn: some(HORNS, r), glow: loud === 'glow' ? some(GLOWS.slice(1), r) : 'none', plateCol: some(['#fff6ec', b, c], r) };
  }
  return now;
}
/** Puts a ready-made look on a car. The letters on the plate and the roof stay as they are. */
export const dressed = (now: CarLook, d: Dress): CarLook => ({ ...now, ...d, stickers: { ...d.stickers } });
/** The colors each model comes in at the showroom: its own first, then three more that suit it. */
export function shades(model: string): CarLook[] {
  const own = lookOf(model); const n = [...model].reduce((s, c) => s + c.charCodeAt(0), 0); const l = [own];
  for (let i = 0; l.length < 4; i++) { const [a, b] = PAIRS[(n + i * 5) % PAIRS.length]!; if (l.every((q) => q.a !== a)) l.push({ ...own, a, b, ...(own.seat === 'velvet' ? { seatCol: b } : {}) }); }
  return l;
}
export const seatsText = (model: string): string => { const n = carDef(model).seats; return `${n} seats`; };
/** How many coins are missing, 0 when she can have it. */
export const missing = (price: number, s: { coins: number; free: boolean }): number => (s.free ? 0 : Math.max(0, price - s.coins));
