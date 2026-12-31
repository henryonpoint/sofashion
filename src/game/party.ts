import type { FestStep, Holiday } from './holidays';
import type { SaveFile } from './save';
import { friendsOf, MAX_GUESTS, type Plan } from './social';
import type { Placed, Spot2, TimeOfDay } from './types';

/**
 * Parties at home: what kinds there are, who fits in, what is on the table, and the rules of the games. Nothing in here draws or waits.
 * A party can always be given for nothing, nobody loses a game, and the mood only ever goes up.
 */
/** Moments and games. The first seven belong to a kind of party, the others are there at every party. */
export type GameId = 'wish' | 'toast' | 'movie' | 'masks' | 'sing' | 'runway' | 'parcel' | 'dance' | 'cushions' | 'charades' | 'limbo' | 'serve' | 'photo';
export const GAMES: Record<GameId, { pic: string; name: string }> = {
  wish: { pic: 'pt-wish', name: 'Candles' }, toast: { pic: 'pt-toast', name: 'Cheers' }, movie: { pic: 'pt-reel', name: 'Movie' }, masks: { pic: 's-mask', name: 'Masks' }, sing: { pic: 's-mic', name: 'Sing' }, runway: { pic: 't-runway', name: 'Runway' }, parcel: { pic: 'gift', name: 'Presents' },
  dance: { pic: 'dance', name: 'Dance' }, cushions: { pic: 'pt-cushion', name: 'Cushions' }, charades: { pic: 'pt-charades', name: 'Charades' }, limbo: { pic: 'pt-limbo', name: 'Limbo' }, serve: { pic: 'pt-drinks', name: 'Drinks' }, photo: { pic: 'camera', name: 'Photo' },
};
/** What everybody can play at any party. */
export const ALWAYS: readonly GameId[] = ['cushions', 'charades', 'limbo'];

export interface PartyTheme {
  id: string; name: string; pic: string; /** What to wear, in words and as a style of the wardrobe. */ dress: string; style: string; /** One of the six tunes. */ tune: number; /** Evening parties turn the light down. */ time?: TimeOfDay;
  /** The special moment comes first. */ special: GameId[]; /** Coins for more decorations. The simple version is always free. */ more: number; /** Needs a garden, terrace or balcony. */ out?: boolean;
  /** Colors as sets of the holiday things, a few to choose from. */ cols: Holiday['palettes']; steps: (FestStep & { more?: boolean })[];
  /** Strings of small lights over the room, and their colors. */ lights?: string[]; brings: 'gift' | 'drink' | 'flowers'; /** The big thing in the middle: a cake, a screen, a strip to walk on. */ big?: 'cake' | 'screen' | 'runway' | 'mats';
}
const pal = (id: string, name: string, dots: string[], party: number, table: number, cloth: number, rose: number, candle: number, more: Record<string, number> = {}): Holiday['palettes'][number] => ({ id, name, dots, col: { 'hol-party': party, 'hol-table': table, 'hol-cloth': cloth, 'hol-rose': rose, 'hol-candle': candle, 'hol-gift': party % 7, ...more } });
const GOLD = pal('gold', 'Gold', ['#e6c77f', '#fbf6ec', '#d6d8dc'], 0, 1, 14, 2, 0, { 'hol-star': 4 }); const SILVER = pal('silver', 'Silver', ['#e4e9ee', '#aebccb', '#ffffff'], 1, 1, 2, 1, 2, { 'hol-star': 3 });
const BLUSH = pal('blush', 'Blush', ['#f3d2ca', '#e2b09a', '#fbf1ea'], 2, 2, 3, 1, 3, { 'hol-star': 2, 'hol-summer': 1, 'hol-cake': 0 }); const BLACK = pal('black', 'Black tie', ['#3a3737', '#e6c77f', '#fbf6ec'], 3, 1, 12, 0, 4, { 'hol-star': 4 });
const SAGE = pal('sage', 'Sage', ['#b7c7a0', '#fbf6ec', '#6f8f62'], 4, 4, 5, 2, 7, { 'hol-summer': 3, 'hol-star': 0 }); const SUNNY = pal('sunny', 'Sunny', ['#f5e2a0', '#f0b7c3', '#fbf6ec'], 6, 10, 10, 4, 3, { 'hol-summer': 3, 'hol-star': 0 }); const BLUE = pal('blue', 'Blue', ['#6f9fc4', '#f7f9fb', '#c8333f'], 5, 5, 6, 2, 5, { 'hol-summer': 2, 'hol-star': 5 });
const TOPS = (...try_: string[]): (FestStep & { more?: boolean })[] => [{ at: 'coffee', try: try_ }, { at: 'shelf', try: try_, n: 2 }, { at: 'mantel', try: try_ }, { at: 'shelf', try: [...try_].reverse(), n: 2, more: true }];

export const THEMES: readonly PartyTheme[] = [
  { id: 'birthday', name: 'Birthday', pic: 'f-birthday', dress: 'Party dress', style: 'party', tune: 0, special: ['wish', 'parcel'], more: 20, cols: [BLUSH, SUNNY, BLACK], brings: 'gift', big: 'cake', steps: [{ at: 'floor', try: ['hol-balloon-arch', 'hol-balloons'] }, { at: 'over', try: ['hol-pennants'] }, { at: 'tree', try: ['hol-balloons'], n: 2 }, { at: 'rug', try: ['hol-confetti'], more: true }, { at: 'hang', try: ['hol-balloon-sky'], more: true }, { at: 'sofa', try: ['hol-cushion-bow'], n: 2, more: true }, ...TOPS('hol-roses', 'hol-present')] },
  { id: 'housewarming', name: 'Housewarming', pic: 'key', dress: 'Easy chic', style: 'chic', tune: 1, special: ['toast', 'parcel'], more: 20, cols: [SAGE, BLUSH, BLUE], brings: 'flowers', lights: ['#ffe2a8'], steps: [{ at: 'over', try: ['hol-bunting'] }, { at: 'tree', try: ['hol-balloons'] }, { at: 'wall', try: ['hol-paper-fans'] }, { at: 'sofa', try: ['hol-cushion'], n: 2 }, { at: 'floor', try: ['hol-lanterns'], more: true }, { at: 'sill', try: ['hol-window-candle'], n: 3, more: true }, ...TOPS('hol-roses', 'hol-pillars', 'hol-lemonade')] },
  { id: 'disco', name: 'Disco night', pic: 'k-mirrorball', dress: 'Glitter', style: 'party', tune: 2, time: 'night', special: ['dance', 'toast'], more: 25, cols: [SILVER, GOLD, BLUSH], brings: 'drink', steps: [{ at: 'hang', try: ['hol-disco-trio', 'hol-disco'] }, { at: 'over', try: ['hol-starline'] }, { at: 'wall', try: ['party-lights'] }, { at: 'floor', try: ['hol-disco-pile'] }, { at: 'tree', try: ['hol-balloons'], more: true }, { at: 'rug', try: ['hol-confetti'], more: true }, ...TOPS('hol-lemonade')] },
  { id: 'garden', name: 'Garden party', pic: 't-picnic', dress: 'Summer dress', style: 'romantic', tune: 3, time: 'sunset', out: true, special: ['limbo', 'toast'], more: 20, cols: [SUNNY, SAGE, BLUE], brings: 'flowers', lights: ['#ffe2a8', '#fff1c8'], steps: [{ at: 'floor', try: ['hol-lanterns'], n: 2 }, { at: 'tree', try: ['hol-balloons'] }, { at: 'table', try: ['hol-lemonade'] }, { at: 'floor', try: ['hol-balloon-arch'], more: true }, { at: 'rug', try: ['hol-confetti'], more: true }, ...TOPS('hol-tulips', 'hol-lemonade', 'hol-pillars')] },
  { id: 'movie', name: 'Movie night', pic: 't-popcorn', dress: 'Soft and warm', style: 'cozy', tune: 5, time: 'night', special: ['movie', 'charades'], more: 15, cols: [BLUE, BLACK, BLUSH], brings: 'drink', lights: ['#ffd9a0'], big: 'screen', steps: [{ at: 'sofa', try: ['hol-cushion', 'hol-cushion-bow'], n: 2 }, { at: 'floor', try: ['hol-lanterns'] }, { at: 'bed', try: ['hol-throw'] }, { at: 'tree', try: ['hol-balloons'], more: true }, { at: 'sill', try: ['hol-window-candle'], n: 4, more: true }, ...TOPS('hol-pillars', 'hol-tapers')] },
  { id: 'slumber', name: 'Slumber party', pic: 'sleep', dress: 'Pajamas', style: 'cozy', tune: 5, time: 'night', special: ['masks', 'movie'], more: 15, cols: [BLUSH, SILVER, SUNNY], brings: 'gift', lights: ['#ffd0e2', '#ffe2a8'], big: 'mats', steps: [{ at: 'hang', try: ['hol-paper-stars', 'hol-paper-star'] }, { at: 'sofa', try: ['hol-cushion', 'hol-cushion-bow'], n: 2 }, { at: 'bed', try: ['hol-throw'] }, { at: 'wall', try: ['hol-paper-fans'], more: true }, { at: 'tree', try: ['hol-balloons'], more: true }, ...TOPS('hol-pillars', 'hol-rose-box')] },
  { id: 'dinner', name: 'Dinner party', pic: 'dining', dress: 'Evening', style: 'evening', tune: 4, time: 'sunset', special: ['toast', 'charades'], more: 20, cols: [GOLD, BLACK, SAGE], brings: 'flowers', steps: [{ at: 'setting', try: ['hol-setting'] }, { at: 'table', try: ['hol-tapers', 'hol-candelabra', 'hol-roses'] }, { at: 'over', try: ['hol-rose-garland'] }, { at: 'sill', try: ['hol-window-candle'], n: 3 }, { at: 'floor', try: ['hol-lanterns'], more: true }, { at: 'hang', try: ['hol-paper-star'], more: true }, ...TOPS('hol-tapers', 'hol-roses')] },
  { id: 'games', name: 'Game night', pic: 'pt-dice', dress: 'Sneakers', style: 'street', tune: 0, special: ['charades', 'cushions'], more: 15, cols: [SUNNY, BLUE, SAGE], brings: 'drink', steps: [{ at: 'over', try: ['hol-bunting'] }, { at: 'wall', try: ['party-lights'] }, { at: 'tree', try: ['hol-balloons'] }, { at: 'sofa', try: ['hol-cushion'], n: 2 }, { at: 'hang', try: ['pompoms', 'hol-balloon-sky'], more: true }, { at: 'rug', try: ['hol-confetti'], more: true }, ...TOPS('hol-lemonade', 'party-hats')] },
  { id: 'karaoke', name: 'Karaoke night', pic: 's-mic', dress: 'Rock star', style: 'rocker', tune: 1, time: 'night', special: ['sing', 'dance'], more: 20, cols: [BLACK, SILVER, BLUSH], brings: 'drink', steps: [{ at: 'hang', try: ['hol-disco', 'hol-disco-trio'] }, { at: 'wall', try: ['party-lights'], n: 2 }, { at: 'over', try: ['hol-starline'] }, { at: 'tree', try: ['hol-balloons'] }, { at: 'floor', try: ['hol-disco-pile'], more: true }, { at: 'rug', try: ['hol-confetti'], more: true }, ...TOPS('hol-lemonade')] },
  { id: 'holiday', name: 'Holiday party', pic: 'f-christmas', dress: 'Festive', style: 'party', tune: 5, special: ['parcel', 'toast'], more: 20, cols: [GOLD], brings: 'gift', steps: [] },
  { id: 'fashion', name: 'Fashion show', pic: 't-runway', dress: 'Your best look', style: 'chic', tune: 2, special: ['runway', 'toast'], more: 25, cols: [BLACK, BLUSH, SILVER], brings: 'flowers', big: 'runway', steps: [{ at: 'over', try: ['hol-starline'] }, { at: 'tree', try: ['hol-balloons'], n: 2 }, { at: 'wall', try: ['hol-bow'] }, { at: 'floor', try: ['hol-disco-pile'], more: true }, { at: 'hang', try: ['hol-disco'], more: true }, ...TOPS('hol-roses', 'hol-lemonade')] },
];
export const theme = (id: string | undefined): PartyTheme => THEMES.find((t) => t.id === id) ?? THEMES[0]!;

/** Things of a holiday that look like grown-up drinks: at a party there is lemonade. */
const SODA = /coupe|ice-bucket/;
/** How a party is laid over a room: the same way as a holiday. The holiday party borrows the holiday that is coming up. */
export function festFor(t: PartyTheme, col: number, big: boolean, coming?: Holiday): Holiday {
  if (t.id === 'holiday' && coming) return { ...coming, id: 'party', palettes: [coming.palettes[col % coming.palettes.length]!], steps: coming.steps.filter((s) => big || !['bed', 'night'].includes(s.at)).map((s) => ({ ...s, try: [...new Set(s.try.map((i) => (SODA.test(i) ? 'hol-lemonade' : i)))], ...(s.n && { n: Math.min(s.n, big ? 4 : 2) }) })) };
  return { id: 'party', name: t.name, pic: t.pic, season: 'summer', palettes: [t.cols[col % t.cols.length]!], steps: t.steps.filter((s) => big || !s.more) };
}

// ---------- Who comes ----------
/** Small homes are lovely with a few people in them. */
const ROOM: Record<string, number> = { dorm: 3, tokyo: 3, houseboat: 4, greenhouse: 4, cabin: 5, paris: 5 };
export const roomFor = (home: string): number => Math.min(MAX_GUESTS, ROOM[home] ?? MAX_GUESTS);
/** Homes with a garden, terrace, deck or balcony. A test keeps this in step with the homes themselves. */
export const OUTSIDE: readonly string[] = ['loft', 'cottage', 'penthouse', 'beachhouse', 'bungalow', 'greenhouse', 'paris', 'houseboat', 'cabin', 'villa', 'champs', 'versailles', 'it-villa', 'as-sky', 'as-house', 'mt-house'];
export const themesFor = (home: string): PartyTheme[] => THEMES.filter((t) => !t.out || OUTSIDE.includes(home));
/** Whoever has not met anybody yet meets these three at her first party. */
export const NEW_FACES: readonly string[] = ['juno', 'milo', 'pippa'];
export const guestsFrom = (s: Pick<SaveFile, 'friends' | 'pals'>): string[] => { const l = friendsOf(s); return l.length ? l : [...NEW_FACES]; };

// ---------- What is on the table ----------
export const FOODS = ['cooked', 'potluck', 'snacks'] as const; export type FoodKind = (typeof FOODS)[number];
export const SNACK_COINS = 15; const SNACKS = ['margherita', 'pretzels', 'guacamole', 'samosas', 'brigadeiros', 'summer-rolls']; const POTLUCK = ['tacos', 'sushi', 'samosas', 'paella', 'empanadas', 'falafel', 'cinnamon-buns', 'greek-salad', 'jollof', 'mango-sticky-rice', 'souvlaki', 'apple-pie', 'pierogi', 'jiaozi', 'arepas', 'pavlova'];
/** Up to four dishes: what she cooked most, or what guests bring, or what was ordered. `seed` changes it from party to party. */
export function menu(kind: FoodKind, cooked: Record<string, number>, guests: number, seed: number): string[] {
  const from = (l: readonly string[], n: number): string[] => Array.from({ length: Math.min(n, l.length) }, (_, i) => l[(seed * 5 + i * 3) % l.length]!).filter((x, i, a) => a.indexOf(x) === i);
  const hers = Object.keys(cooked).sort((a, b) => cooked[b]! - cooked[a]! || a.localeCompare(b)); if (kind === 'cooked' && hers.length) return hers.slice(0, 4); return kind === 'snacks' ? from(SNACKS, 3) : from(POTLUCK, Math.max(1, Math.min(4, guests)));
}
export interface PartyPlan { home: string; theme: string; col: number; big: boolean; food: FoodKind; who: string[] }
/** Coins for a party. Playing for free it costs nothing at all. */
export const priceOf = (p: Pick<PartyPlan, 'theme' | 'big' | 'food'>, free: boolean): number => (free ? 0 : (p.big ? theme(p.theme).more : 0) + (p.food === 'snacks' ? SNACK_COINS : 0));
/** A party that is ready with one tap: a kind she has not given yet, the friends she likes best, and food that costs nothing. */
export function firstPlan(s: Pick<SaveFile, 'friends' | 'pals' | 'parties' | 'cooked'>, home: string): PartyPlan {
  const l = themesFor(home); const t = l.find((x) => !s.parties[x.id]) ?? [...l].sort((a, b) => (s.parties[a.id] ?? 0) - (s.parties[b.id] ?? 0))[0]!;
  return { home, theme: t.id, col: 0, big: false, food: Object.keys(s.cooked).length > 1 ? 'cooked' : 'potluck', who: guestsFrom(s).slice(0, Math.min(4, roomFor(home))) };
}
/** Another home: the kind of party and the number of guests follow. */
export function moveTo(p: PartyPlan, home: string): PartyPlan { const l = themesFor(home); return { ...p, home, theme: l.some((t) => t.id === p.theme) ? p.theme : l[0]!.id, who: p.who.slice(0, roomFor(home)) }; }
export function toggle(p: PartyPlan, id: string): PartyPlan { const on = p.who.includes(id); return on ? { ...p, who: p.who.filter((x) => x !== id) } : p.who.length >= roomFor(p.home) ? p : { ...p, who: [...p.who, id] }; }
/** In the save a party is a plan like any other: kind, colors and size share one short text. */
export const toPlan = (p: PartyPlan): Plan => ({ kind: 'party', who: p.who, place: p.home, theme: `${p.theme}:${p.col}:${p.big ? 'big' : 'small'}`, food: [p.food] });
export function fromPlan(p: Plan, s: Pick<SaveFile, 'friends' | 'pals'>): PartyPlan {
  const [id, col, big] = (p.theme ?? '').split(':'); const ok = guestsFrom(s); const who = p.who.filter((x) => ok.includes(x)).slice(0, roomFor(p.place)); const t = themesFor(p.place).find((x) => x.id === id) ?? THEMES[0]!;
  return { home: p.place, theme: t.id, col: Math.max(0, Math.floor(+(col ?? 0)) || 0) % 9, big: big === 'big', food: FOODS.find((f) => f === p.food?.[0]) ?? 'potluck', who: who.length ? who : ok.slice(0, 2) };
}

// ---------- Where everybody stands ----------
type Free = (x: number, z: number) => boolean;
export interface Area { x0: number; z0: number; x1: number; z1: number }
/** Free floor for standing: not in a doorway, not too close together, nearest to `at` first. */
export function standing(free: Free, a: Area, doors: readonly Spot2[], n: number, at: Spot2, gap = 0.72, taken: readonly Spot2[] = [], far = 9): Spot2[] {
  const l: { p: Spot2; d: number }[] = []; for (let x = a.x0 + 0.3; x <= a.x1 - 0.3; x += 0.125) for (let z = a.z0 + 0.35; z <= a.z1 - 0.3; z += 0.125) { const d = Math.hypot(x - at[0], z - at[1]); if (d < far && free(x, z) && doors.every((q) => Math.hypot(q[0] - x, q[1] - z) > 0.75)) l.push({ p: [x, z], d }); }
  l.sort((p, q) => p.d - q.d); const out: Spot2[] = []; for (const { p } of l) { if (out.length >= n) break; if ([...out, ...taken].every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= gap - 1e-9)) out.push(p); } return out;
}
/** Places for `n` people around a point so that the camera, which looks from the front, sees every face: nobody right in front of anybody, and with `open` nobody between it and the thing in the middle. The first place is the best one. */
export function faces(free: Free, a: Area, doors: readonly Spot2[], n: number, at: Spot2, open = 0, near = 0): Spot2[] {
  const l: Spot2[] = []; const S = 0.15; for (let x = at[0] - 2.4; x <= at[0] + 2.4; x += S) for (let z = at[1] - 1.8; z <= at[1] + 1.5; z += S) if (x > a.x0 + 0.25 && x < a.x1 - 0.25 && z > a.z0 + 0.25 && z < a.z1 - 0.2 && free(x, z)) l.push([x, z]);
  const out: Spot2[] = []; const d2 = (p: Spot2, q: Spot2): number => Math.hypot(p[0] - q[0], p[1] - q[1]);
  for (let i = 0; i < n; i++) { let best: Spot2 | null = null; let q = Infinity; for (const p of l) { if (out.some((o) => d2(o, p) < 0.5) || d2(p, at) < near) continue; let c = Math.hypot((p[0] - at[0]) * 0.8, p[1] - at[1]) + (doors.some((o) => d2(o, p) < 0.7) ? 2 : 0) + (i ? 0 : open ? Math.abs(p[0] - at[0]) * 1.5 : Math.max(0, at[1] + 0.3 - p[1])); if (open && p[1] > at[1] + 0.05 && Math.abs(p[0] - at[0]) < open) c += 4; for (const o of out) { const dx = Math.abs(o[0] - p[0]); if (dx < 0.56) c += (0.56 - dx) * 4; } if (c < q) { q = c; best = p; } } if (!best) break; out.push(best); }
  return out;
}
/** One good place in the open: apart from everybody (`taken`, and she comes first), never between the camera and her, and not in front of somebody else. `at` draws people to a point, `far` keeps them near it. */
export function airy(free: Free, areas: readonly Area[], doors: readonly Spot2[], taken: readonly Spot2[], o: { at?: Spot2; far?: number; pull?: number; rand?: () => number } = {}): Spot2 | null {
  let best: Spot2 | null = null; let q = Infinity; areas.forEach((a, n) => { for (let x = a.x0 + 0.35; x <= a.x1 - 0.35; x += 0.2) for (let z = a.z0 + 0.4; z <= a.z1 - 0.35; z += 0.2) {
    const d = o.at ? Math.hypot(x - o.at[0], z - o.at[1]) : 0; if (d > (o.far ?? 99) || !free(x, z) || doors.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.8)) continue;
    let c = d * (o.pull ?? 0.5) + (o.rand?.() ?? 0) * 1.2 + (n ? 0.5 : 0); let near = 9; taken.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - z); near = Math.min(near, e); c += Math.max(0, 1.3 - e) * 3; const side = Math.abs(p[0] - x); if (side < 0.55 && Math.abs(z - p[1]) < 2.6 && (i || z > p[1])) c += (i ? 3 : 9) * (1 - side / 0.8); }); if (near >= 0.6 && c < q) { q = c; best = [x, z]; }
  } }); return best;
}
/** The middle of the biggest open piece of floor, where people dance. */
export function openest(free: Free, a: Area, doors: readonly Spot2[] = []): { at: Spot2; r: number } {
  let best: { at: Spot2; r: number; q: number } | null = null; const cx = (a.x0 + a.x1) / 2; for (let x = a.x0 + 0.375; x < a.x1; x += 0.25) for (let z = a.z0 + 0.375; z < a.z1; z += 0.25) {
    if (!free(x, z)) continue; let q = 0; for (let i = -6; i <= 6; i++) for (let j = -5; j <= 5; j++) { const u = x + i * 0.25; const v = z + j * 0.25; if (Math.hypot(i, j) * 0.25 <= 1.5 && u > a.x0 && u < a.x1 && v > a.z0 && v < a.z1 && free(u, v)) q++; }
    q -= Math.abs(x - cx) * 0.6 + doors.reduce((m, d) => m + 6 * Math.max(0, 1 - Math.hypot(d[0] - x, d[1] - z)), 0); if (!best || q > best.q) best = { at: [x, z], r: Math.sqrt(Math.max(1, q) * 0.0625 / Math.PI), q };
  } return best ?? { at: [cx, (a.z0 + a.z1) / 2], r: 0.5 };
}

// ---------- The mood ----------
export const FULL = 100;
/** The mood only goes up. Doing the same again and again still helps, only a little less. */
export const lift = (mood: number, by: number, times = 0): number => Math.min(FULL, mood + by / (1 + times * 0.6));
export type Surprise = 'dog' | 'dark' | 'conga';
export const surpriseOf = (seed: number, themeId: string, guests: number): Surprise => { const l: Surprise[] = themeId === 'garden' ? ['dog', 'conga'] : themeId === 'movie' || themeId === 'slumber' ? ['dog', 'dark'] : ['dog', 'dark', 'conga']; const s = l[seed % l.length]!; return s === 'conga' && guests < 2 ? 'dog' : s; };

// ---------- The games ----------
/** Musical cushions: one cushion less than players. Whoever is left over plays the music next, so nobody ever just waits. */
export interface Round { players: string[]; seats: number; out: string }
export function cushionRound(players: readonly string[], me: string, mine: boolean, rand: () => number = Math.random): Round {
  const others = players.filter((p) => p !== me); const out = !mine && players.includes(me) ? me : others[Math.floor(rand() * others.length)] ?? me; return { players: players.filter((p) => p !== out), seats: Math.max(1, players.length - 2), out };
}
/** Charades: what to guess, and how it is acted: a pose, how long, and how the body moves. */
export type Move = 'hop' | 'sway' | 'spin' | 'stomp' | 'roll' | 'low' | 'glide' | 'shake'; export type Mime = [pose: 'wave' | 'dance' | 'cheer' | 'hold' | 'phone' | 'work' | 'laugh' | 'model' | 'idle' | 'walk', secs: number, move?: Move];
export const RIDDLES: readonly { id: string; pic: string; acts: Mime[] }[] = [
  { id: 'bunny', pic: 'pt-bunny', acts: [['idle', 0.9, 'sway'], ['walk', 1.4, 'stomp']] }, { id: 'surfer', pic: 'surf', acts: [['model', 1.6, 'sway'], ['cheer', 0.8, 'low']] }, { id: 'snowman', pic: 'snowman', acts: [['idle', 1.2], ['hold', 1.2, 'shake']] }, { id: 'guitar', pic: 'guitar', acts: [['work', 1.5, 'sway'], ['cheer', 0.8, 'hop']] },
  { id: 'photo', pic: 'camera', acts: [['phone', 1.2, 'low'], ['phone', 0.8, 'hop']] }, { id: 'sleep', pic: 'sleep', acts: [['idle', 1.6, 'roll'], ['cheer', 1]] }, { id: 'queen', pic: 'crown', acts: [['wave', 1.5, 'glide'], ['model', 1]] }, { id: 'phone', pic: 'phone', acts: [['phone', 1.4, 'sway'], ['laugh', 1]] },
  { id: 'cook', pic: 'ck-whisk', acts: [['work', 1.4, 'shake'], ['hold', 0.9]] }, { id: 'ballet', pic: 'pt-ballet', acts: [['cheer', 1.6, 'spin'], ['model', 0.8]] }, { id: 'whale', pic: 'whale', acts: [['wave', 0.9, 'roll'], ['wave', 0.9, 'low']] }, { id: 'balloon', pic: 's-balloon', acts: [['hold', 1.2, 'glide'], ['cheer', 0.7, 'hop']] },
  { id: 'rocket', pic: 'pt-rocket', acts: [['idle', 0.9, 'low'], ['cheer', 1, 'hop']] }, { id: 'cat', pic: 'cat', acts: [['work', 1, 'low'], ['idle', 1, 'roll']] },
];
/** Something to guess, with two others beside it, in any order. */
export function riddle(used: readonly string[], rand: () => number = Math.random): { it: (typeof RIDDLES)[number]; from: string[] } {
  const left = RIDDLES.filter((r) => !used.includes(r.id)); const l = left.length ? left : [...RIDDLES]; const it = l[Math.floor(rand() * l.length)]!; const rest = RIDDLES.filter((r) => r !== it).map((r) => ({ r, k: rand() })).sort((a, b) => a.k - b.k).slice(0, 2).map((q) => q.r.pic); const at = Math.floor(rand() * 3); return { it, from: [...rest.slice(0, at), it.pic, ...rest.slice(at)] };
}
/** Limbo: the bar in metres, and how far back she has to lean for it, 0 to 1. A little too high just makes the bar wobble. */
export const LIMBO = [1.42, 1.22, 1.04, 0.88] as const; export const leanFor = (bar: number): number => Math.min(0.96, Math.max(0, (1.6 - bar) / 0.75)); export const under = (bar: number, lean: number): 'clean' | 'wobble' => (lean >= leanFor(bar) - 0.03 ? 'clean' : 'wobble');
/** Paper around a present: swiping takes it off, the more the longer the swipe. */
export const LAYERS = 3; export const tear = (left: number, px: number, wide: number): number => Math.max(0, left - Math.min(0.5, px / Math.max(160, wide) * 1.8));

// ---------- The end ----------
export interface Thanks { points: number; coins: number; stars: number; first: boolean }
/** Every guest is a better friend afterwards, however short the party was. */
export function thanks(s: Pick<SaveFile, 'parties'>, themeId: string, guests: number, moments: number): Thanks { const first = !s.parties[themeId]; return { points: 2 + (moments > 1 ? 1 : 0), coins: 8 + guests * 2 + Math.min(5, moments) * 3, stars: first ? 1 : 0, first }; }
export const counted = (parties: Record<string, number>, id: string): Record<string, number> => ({ ...parties, [id]: (parties[id] ?? 0) + 1 });
/** Presents are real things for her home. */
export const PRESENTS: readonly string[] = ['tulips', 'candles', 'succulents', 'terrarium', 'orchid', 'photo-frame', 'mushroom-lamp', 'cloud-lamp', 'hydrangea', 'jewel-box', 'mid-vases', 'deco-vase', 'pp-twist-candles', 'quiet-tray', 'plush-bow', 'pillow-heart', 'pillow-shell', 'pillow-knot', 'throw-knit', 'perfume', 'city-bouquet', 'coral', 'sm-glass-mushroom', 'gem-lamp'];
/** One or two, rather ones she does not have in any room yet. */
export function presents(have: readonly string[], n: number, seed: number): string[] { const l = PRESENTS.filter((p) => !have.includes(p)); const from = l.length >= n ? l : PRESENTS; return Array.from({ length: n }, (_, i) => from[(seed * 7 + i * 5) % from.length]!).filter((x, i, a) => a.indexOf(x) === i); }
export const allItems = (rooms: Record<string, { items: Placed[] }>): string[] => [...new Set(Object.values(rooms).flatMap((r) => r.items.flatMap((i) => [i.item, ...(i.pack ?? []).map((p) => p.item)])))];
