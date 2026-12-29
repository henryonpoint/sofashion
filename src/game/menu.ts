/** Her menu: the signature dishes she creates as head chef. A dish is a few words and small whole numbers (millimetres from the middle of the plate, degrees), never geometry. Nothing here can go wrong: every mix is beautiful. */
export type Course = 'savory' | 'sweet';
/** One thing on the plate. x and z in millimetres (x right, z towards her), t is the turn in degrees. Later ones lie on top of earlier ones. */
export interface Bit { k: string; x: number; z: number; t: number }
export type How = 'pool' | 'brush' | 'swirl' | 'dots';
/** Sauce she has drawn: x, z, x, z … in millimetres. */
export interface Line { how: How; c: string; p: number[] }
export interface Creation {
  id: string; /** Two words by id, see WORDS. */ name: [string, string]; plate: string; base: string; main: string; sauce: string; /** One to three. */ garnish: string[];
  bits: Bit[]; lines: Line[]; /** On tonight: guests in the dining room get it. */ on: boolean;
}
export interface Choice { id: string; name: string; /** Neither: goes with both. */ course?: Course; /** What it is made of, for guests with a wish. */ food?: 'veg' | 'fish' | 'meat'; col?: string }

export const MAX_MENU = 12; export const MAX_BITS = 48; export const MAX_LINES = 12; const MAX_POINTS = 40; const EDGE = 128;

export const PLATES: readonly Choice[] = [{ id: 'moon', name: 'Moon' }, { id: 'night', name: 'Night' }, { id: 'pearl', name: 'Pearl' }, { id: 'stone', name: 'Stone' }, { id: 'rose', name: 'Rose' }, { id: 'leaf', name: 'Leaf' }, { id: 'sun', name: 'Sun' }, { id: 'petal', name: 'Petal' }, { id: 'ink', name: 'Ink' }, { id: 'lake', name: 'Lake' }];
export const BASES: readonly Choice[] = [
  { id: 'pea', name: 'Pea silk', course: 'savory', col: '#8fc257' }, { id: 'corn', name: 'Corn silk', course: 'savory', col: '#f7cd55' }, { id: 'potato', name: 'Potato clouds', course: 'savory' }, { id: 'golden', name: 'Golden rice', course: 'savory' }, { id: 'midnight', name: 'Midnight rice', course: 'savory' }, { id: 'ruby', name: 'Ruby slices', course: 'savory' }, { id: 'nest', name: 'Noodle nest', course: 'savory' }, { id: 'leaves', name: 'Garden leaves', course: 'savory' },
  { id: 'soil', name: 'Chocolate crumbs', course: 'sweet' }, { id: 'sponge', name: 'Almond cake', course: 'sweet' }, { id: 'vanilla', name: 'Vanilla cream', course: 'sweet', col: '#fbeccd' }, { id: 'jelly', name: 'Berry jelly', course: 'sweet' },
];
export const MAINS: readonly Choice[] = [
  { id: 'scallop', name: 'Scallops', course: 'savory', food: 'fish' }, { id: 'salmon', name: 'Salmon', course: 'savory', food: 'fish' }, { id: 'prawn', name: 'Prawns', course: 'savory', food: 'fish' }, { id: 'filet', name: 'Filet', course: 'savory', food: 'meat' },
  { id: 'mushroom', name: 'King mushroom', course: 'savory', food: 'veg' }, { id: 'carrot', name: 'Glazed carrots', course: 'savory', food: 'veg' }, { id: 'parcel', name: 'Little parcels', course: 'savory', food: 'veg' }, { id: 'yolk', name: 'Sun egg', course: 'savory', food: 'veg' },
  { id: 'moonball', name: 'Chocolate moon', course: 'sweet', food: 'veg' }, { id: 'mirror', name: 'Mirror cake', course: 'sweet', food: 'veg' }, { id: 'roseapple', name: 'Apple rose', course: 'sweet', food: 'veg' }, { id: 'pear', name: 'Ruby pear', course: 'sweet', food: 'veg' }, { id: 'cloud', name: 'Meringue cloud', course: 'sweet', food: 'veg' }, { id: 'globe', name: 'Sugar globe', course: 'sweet', food: 'veg' },
];
export const SAUCES: readonly Choice[] = [
  { id: 'beet', name: 'Ruby beet', col: '#b01644' }, { id: 'herb', name: 'Herb', col: '#3f8a35' }, { id: 'saffron', name: 'Saffron', col: '#f5a81c' }, { id: 'coral', name: 'Coral', col: '#f2714a' }, { id: 'violet', name: 'Blackcurrant', col: '#6b2a78' }, { id: 'amber', name: 'Caramel', col: '#c4731f' }, { id: 'dark', name: 'Dark', col: '#4a2418' }, { id: 'white', name: 'Coconut', col: '#fff6e6' }, { id: 'berry', name: 'Raspberry', col: '#e0234e' }, { id: 'blue', name: 'Butterfly pea', col: '#4668c9' },
];
export const GARNISHES: readonly Choice[] = [
  { id: 'viola', name: 'Violas' }, { id: 'marigold', name: 'Marigold' }, { id: 'round', name: 'Round leaves' }, { id: 'sprig', name: 'Baby herbs' }, { id: 'frond', name: 'Fennel' }, { id: 'radish', name: 'Radish' }, { id: 'pearls', name: 'Pearls' }, { id: 'gem', name: 'Jelly gems' }, { id: 'lace', name: 'Lace crisp' }, { id: 'ribbon', name: 'Cucumber ribbon' }, { id: 'truffle', name: 'Truffle' }, { id: 'foam', name: 'Foam' }, { id: 'spun', name: 'Sugar nest' }, { id: 'curl', name: 'Chocolate curl' }, { id: 'raspberry', name: 'Raspberry' }, { id: 'blueberry', name: 'Blueberry' }, { id: 'star', name: 'Gold star' }, { id: 'leafgold', name: 'Gold leaf' },
];
/** Dust falls from her fingers: a handful of specks around a point. */
export const DUSTS: readonly Choice[] = [{ id: 'd-gold', name: 'Gold dust' }, { id: 'd-snow', name: 'Snow sugar' }, { id: 'd-petal', name: 'Petals' }, { id: 'd-seed', name: 'Seeds' }];
/** Two words make a name. */
export const WORDS: { first: readonly string[]; last: readonly string[] } = {
  first: ['Moonlit', 'Golden', 'Secret', 'Velvet', 'Midnight', 'Sunday', 'Tiny', 'Dreamy', 'Starry', 'Rosy', 'Silver', 'Wild', 'Lucky', 'Grand', 'First', 'Sleepy'],
  last: ['Garden', 'Comet', 'Wave', 'Kiss of spring', 'Forest', 'Treasure', 'Opera', 'Lagoon', 'Sunrise', 'Cloud', 'Jewel', 'Waltz', 'Island', 'Bouquet', 'Postcard', 'Secret'],
};
export const titleOf = (d: Named): string => `${d.name[0]} ${d.name[1]}`; type Named = { name: readonly [string, string] };

/** How much room each thing takes: radius and height in millimetres, and 1 when others can lie flat on it. */
export const FORM: Record<string, readonly [number, number, number]> = {
  quenelle: [19, 17, 0], rice: [40, 13, 1], dark: [40, 13, 1], slice: [23, 1.6, 1], nest: [36, 20, 0], frill: [22, 11, 0], crumbs: [34, 7, 1], slab: [36, 15, 1], disc: [44, 7, 1],
  scallop: [17, 17, 1], salmon: [30, 21, 1], prawn: [20, 15, 0], filet: [21, 17, 1], mushroom: [18, 14, 1], carrot: [14, 13, 0], parcel: [18, 14, 0], yolk: [19, 15, 0], moonball: [27, 46, 0], mirror: [31, 31, 0], roseapple: [27, 27, 0], pear: [22, 58, 0], cloud: [27, 34, 0], globe: [27, 45, 0],
  viola: [10, 5, 0], marigold: [8, 3, 0], round: [11, 5, 0], sprig: [8, 14, 0], frond: [15, 9, 0], radish: [11, 2.5, 0], pearls: [8, 5, 0], gem: [6, 9, 0], lace: [18, 26, 0], ribbon: [12, 15, 0], truffle: [11, 2, 0], foam: [14, 9, 0], spun: [21, 21, 0], curl: [14, 11, 0], raspberry: [8, 13, 0], blueberry: [6, 10, 0], star: [8, 4, 0], leafgold: [8, 3, 0],
  'd-gold': [22, 0, 0], 'd-snow': [22, 0, 0], 'd-petal': [22, 0, 0], 'd-seed': [22, 0, 0],
};
/** Which things a base or a main puts on the plate. A base without any is a sauce of its own: silk, drawn with a spoon. */
const LAID: Record<string, string> = { potato: 'quenelle', golden: 'rice', midnight: 'dark', ruby: 'slice', nest: 'nest', leaves: 'frill', soil: 'crumbs', sponge: 'slab', jelly: 'disc' };
const SETS: Record<string, number> = { scallop: 3, prawn: 3, mushroom: 3, parcel: 3, carrot: 4, filet: 2 };
export const silk = (base: string): boolean => !LAID[base];
/** The color of any sauce or silk. */
export const inkOf = (c: string): string => [...SAUCES, ...BASES].find((q) => q.id === c)?.col ?? '#c4731f';

/** A whole number, and never minus zero. */
const near = (n: number): number => Math.round(n) || 0;
/** Always the same "chance" for the same numbers, so a dish looks the same every time it is made. */
export const luck = (a: number, b = 0): number => { const s = Math.sin(a * 12.9898 + b * 78.233 + 3.1) * 43758.5453; return s - Math.floor(s); };

/** How high the food is at a point, in millimetres over the plate, counting the things in `bits`; `y` holds their own heights. `r` is how wide the thing is that comes to lie there. */
export function topAt(bits: readonly Bit[], y: readonly number[], x: number, z: number, r = 0, n = bits.length): number {
  let top = 0; for (let i = 0; i < n; i++) { const b = bits[i]!; const f = FORM[b.k]; if (!f || !f[1]) continue; const R = f[0] + r * 0.45; const d = Math.hypot(b.x - x, b.z - z) / R; if (d >= 1) continue; top = Math.max(top, y[i]! + f[1] * (f[2] ? (d < 0.86 ? 1 : (1 - d) / 0.14) : Math.sqrt(1 - d * d) * 0.94)); } return top;
}
/** Where everything comes to rest, in the order it was put there. */
export function rest(bits: readonly Bit[]): number[] { const y: number[] = []; bits.forEach((b, i) => { y.push(topAt(bits, y, b.x, b.z, Math.min(FORM[b.k]?.[0] ?? 8, 9), i)); }); return y; }

/** Ways to put things on a plate. */
export const LAYOUTS = ['moon', 'heart', 'wave', 'wreath', 'isle'] as const; export type Layout = (typeof LAYOUTS)[number];
export type Recipe = Named & Pick<Creation, 'plate' | 'base' | 'main' | 'sauce' | 'garnish'>;
/** A first plating that is already lovely. She changes whatever she likes. */
export function arrange(d: Omit<Recipe, 'name'>, how: Layout = 'moon', seed = 1): { bits: Bit[]; lines: Line[] } {
  const bits: Bit[] = []; const lines: Line[] = []; const R = (i: number): number => luck(i, seed); const put = (k: string, x: number, z: number, t = Math.round(R(bits.length) * 360)): void => { bits.push({ k, x: near(x), z: near(z), t: ((near(t) % 360) + 360) % 360 }); };
  const line = (l: How, c: string, p: [number, number][]): void => { lines.push({ how: l, c, p: p.flatMap(([x, z]) => [near(x), near(z)]) }); };
  const arc = (r: number, from: number, to: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => { const a = (from + (to - from) * i / Math.max(1, n - 1)) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const n = SETS[d.main] ?? 1; const big = (FORM[d.main]?.[0] ?? 20) > 24;
  // The middle of the food, and the places where the main thing lies.
  const mid: [number, number] = how === 'isle' ? [-24, -6] : how === 'moon' ? (n > 1 ? [0, 0] : [-30, -4]) : [0, 0];
  let main: [number, number][]; if (n === 1) main = [mid]; else if (how === 'moon') main = arc(50, 150, 270, n); else if (how === 'wave') main = Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; return [u * (n > 3 ? 56 : 46), Math.sin(u * 2.4) * 16]; }); else if (how === 'wreath') main = arc(44, -90, 270 - 360 / n, n); else main = arc(n > 3 ? 27 : 20, 100, 100 + 360 - 360 / n, n).map(([x, z]) => [x + mid[0], z + mid[1]]);
  // ---------- the base ----------
  const laid = LAID[d.base];
  if (!laid) { if (how === 'moon' && n > 1) line('brush', d.base, arc(52, 118, 318, 12)); else if (how === 'wave') line('brush', d.base, Array.from({ length: 12 }, (_, i) => { const u = i / 11 * 2 - 1; return [u * 80, Math.sin(u * 2.4) * 18] as [number, number]; })); else if (how === 'wreath') line('brush', d.base, arc(46, -60, 250, 16)); else if (how === 'isle') line('brush', d.base, Array.from({ length: 9 }, (_, i) => [mid[0] - 24 + i * 15, mid[1] + 16 - i * 5.5 + Math.sin(i * 0.8) * 5] as [number, number])); else line('pool', d.base, [mid]); }
  else if (laid === 'slice') { for (const [i, [x, z]] of (how === 'moon' || how === 'wave' ? arc(46, 130, 300, 8) : arc(33, 0, 315, 8)).entries()) put(laid, x + (how === 'isle' ? mid[0] : 0), z + (how === 'isle' ? mid[1] : 0), i * 40); if (how !== 'moon' && how !== 'wave' && how !== 'wreath') put(laid, mid[0], mid[1]); }
  else if (laid === 'quenelle') { const at = how === 'moon' && n > 1 ? arc(50, 120, 300, 4) : how === 'wreath' ? arc(45, -30, 210, 3) : how === 'wave' ? [[-68, 20], [0, -24], [66, -6]] as [number, number][] : arc(big ? 40 : 38, 20, 160, 3).map(([x, z]) => [x + mid[0], z + mid[1] - 6] as [number, number]); at.forEach(([x, z], i) => put(laid, x, z, Math.atan2(x, z) * 180 / Math.PI + 90 + (i - 1) * 8)); }
  else if (laid === 'frill') { for (const [x, z] of (how === 'moon' ? arc(48, 120, 310, 6) : arc(28, 0, 288, 5).map(([a, b]) => [a + mid[0], b + mid[1]] as [number, number]))) put(laid, x, z); if (how !== 'moon') put(laid, ...mid); }
  else if (laid === 'crumbs') { if (how === 'moon' || how === 'wave') for (const [x, z] of arc(44, 150, 280, 3)) put(laid, x, z); else put(laid, ...mid); }
  else put(laid, how === 'moon' && n > 1 ? -22 : mid[0], how === 'moon' && n > 1 ? -8 : mid[1]);
  // ---------- the main thing ----------
  if (laid && !['slice', 'frill', 'crumbs', 'quenelle'].includes(laid) && n > 1) { const c = bits[bits.length - 1]!; main = arc(n > 3 ? 21 : 19, 100, 100 + 360 - 360 / n, n).map(([x, z]) => [x + c.x, z + c.z]); }
  main.forEach(([x, z], i) => put(d.main, x, z, n === 1 ? 24 : d.main === 'carrot' ? -28 + i * 9 : d.main === 'prawn' ? Math.atan2(x, z) * 180 / Math.PI + 200 : 20 + i * 47));
  // ---------- the sauce ----------
  if (how === 'moon') { const p = arc(76, 20, 86, 5); line('dots', d.sauce, p); } else if (how === 'wave') line('swirl', d.sauce, Array.from({ length: 26 }, (_, i) => { const u = i / 25; return [-78 + u * 156, 30 - u * 6 + Math.sin(u * 19) * 9] as [number, number]; })); else if (how === 'wreath') line('dots', d.sauce, arc(76, 0, 324, 10)); else if (how === 'isle') line('swirl', d.sauce, Array.from({ length: 30 }, (_, i) => { const a = i * 0.46; const r = 4 + i * 0.85; return [42 + Math.cos(a) * r, 26 + Math.sin(a) * r] as [number, number]; })); else line('dots', d.sauce, arc(72, 25, 155, 7));
  // ---------- the finishing touches ----------
  const l = d.garnish.length ? d.garnish : ['sprig']; const spots: [number, number][] = [];
  for (const [i, [x, z]] of main.entries()) if (n > 1 || i === 0) spots.push([x + (R(i + 50) - 0.5) * 8, z + 5 - R(i + 60) * 8]);
  /** Things grow in little groups, never evenly like the numbers on a clock. */
  const bunch = (...at: [number, number][]): [number, number][] => at.flatMap(([r, a], i) => Array.from({ length: i % 2 ? 2 : 3 }, (_, k) => { const b = (a + (k - 1) * 15 + (R(i * 7 + k) - 0.5) * 8) * Math.PI / 180; const q = r + (k === 1 ? 5 : -5) + (R(i + k * 3 + 30) - 0.5) * 6; return [Math.cos(b) * q, Math.sin(b) * q] as [number, number]; }));
  const around = how === 'moon' ? bunch([52, 128], [50, 205], [55, 262], [57, 318]) : how === 'wave' ? Array.from({ length: 7 }, (_, i) => { const u = i / 6 * 2 - 1; return [u * 74, Math.sin(u * 2.4 + 0.5) * 24] as [number, number]; }) : how === 'wreath' ? bunch([46, -62], [45, 52], [46, 172]) : bunch([big ? 43 : 38, -28], [big ? 42 : 36, 118], [big ? 44 : 39, 206]).map(([x, z]) => [x + mid[0], z + mid[1]] as [number, number]);
  spots.push(...around); const giant = (k: string): boolean => (FORM[k]?.[0] ?? 0) > 15 || k === 'foam'; const used: Record<string, number> = {};
  spots.forEach(([x, z], i) => { let k = l[i % l.length]!; if (giant(k) && (used[k] ?? 0) >= 1) k = l.find((q) => !giant(q)) ?? ''; if (!k) return; used[k] = (used[k] ?? 0) + 1; put(k, x, z); if (k === 'pearls' || k === 'blueberry' || k === 'gem') put(k, x + 9 + R(i) * 5, z + 6 - R(i + 9) * 5); });
  return { bits: bits.slice(0, MAX_BITS), lines };
}

/** Dishes the restaurant has always had. They fill the menu until she has made her own. */
const house = (id: string, name: [string, string], plate: string, base: string, main: string, sauce: string, garnish: string[], how: Layout, seed = 1): Creation => { const d = { plate, base, main, sauce, garnish }; return { id, name, ...d, ...arrange(d, how, seed), on: true }; };
export const HOUSE: readonly Creation[] = [
  house('h-1', ['Moonlit', 'Garden'], 'moon', 'pea', 'scallop', 'saffron', ['viola', 'sprig', 'pearls'], 'moon'), house('h-2', ['Golden', 'Forest'], 'stone', 'potato', 'mushroom', 'dark', ['frond', 'truffle', 'leafgold'], 'heart'),
  house('h-3', ['Rosy', 'Wave'], 'night', 'corn', 'salmon', 'herb', ['radish', 'frond', 'pearls'], 'isle'), house('h-4', ['Wild', 'Bouquet'], 'petal', 'ruby', 'parcel', 'herb', ['marigold', 'round', 'sprig'], 'wreath'),
  house('h-5', ['Starry', 'Comet'], 'ink', 'soil', 'moonball', 'amber', ['star', 'raspberry', 'leafgold'], 'isle'), house('h-6', ['Velvet', 'Jewel'], 'pearl', 'vanilla', 'mirror', 'berry', ['blueberry', 'viola', 'gem'], 'heart'),
];

// ---------- keeping them ----------
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const has = (l: readonly Choice[], v: unknown): v is string => l.some((q) => q.id === v);
const whole = (v: unknown, most: number): number | null => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-most, Math.min(most, near(v))) : null);
const HOWS: readonly How[] = ['pool', 'brush', 'swirl', 'dots'];
/** A dish from a save, or null when it makes no sense. */
export function fitCreation(v: unknown): Creation | null {
  if (!isObj(v) || typeof v.id !== 'string' || !/^m-\d{1,6}$/.test(v.id) || !has(PLATES, v.plate) || !has(BASES, v.base) || !has(MAINS, v.main) || !has(SAUCES, v.sauce)) return null;
  const [a, b] = Array.isArray(v.name) ? v.name as unknown[] : []; const name: [string, string] = [WORDS.first.includes(a as string) ? a as string : WORDS.first[0]!, WORDS.last.includes(b as string) ? b as string : WORDS.last[0]!];
  const garnish = [...new Set(Array.isArray(v.garnish) ? v.garnish.filter((g): g is string => has(GARNISHES, g)) : [])].slice(0, 3);
  const bits: Bit[] = []; for (const q of Array.isArray(v.bits) ? v.bits : []) { if (!isObj(q) || typeof q.k !== 'string' || !Object.hasOwn(FORM, q.k)) continue; const x = whole(q.x, EDGE); const z = whole(q.z, EDGE); if (x === null || z === null) continue; bits.push({ k: q.k, x, z, t: ((whole(q.t, 3600) ?? 0) % 360 + 360) % 360 }); if (bits.length >= MAX_BITS) break; }
  const lines: Line[] = []; for (const q of Array.isArray(v.lines) ? v.lines : []) { if (!isObj(q) || !HOWS.includes(q.how as How) || !(has(SAUCES, q.c) || (has(BASES, q.c) && silk(q.c))) || !Array.isArray(q.p)) continue; const p = q.p.slice(0, MAX_POINTS * 2).map((n) => whole(n, EDGE)); if (p.length < 2 || p.length % 2 || p.includes(null)) continue; lines.push({ how: q.how as How, c: q.c, p: p as number[] }); if (lines.length >= MAX_LINES) break; }
  const d = { plate: v.plate, base: v.base, main: v.main, sauce: v.sauce, garnish }; if (!bits.length && !lines.length) Object.assign(d, arrange(d)); return { id: v.id, name, bits, lines, ...d, on: v.on !== false };
}
export function fitMenu(v: unknown): Creation[] { const out: Creation[] = []; for (const q of Array.isArray(v) ? v : []) { const d = fitCreation(q); if (d && !out.some((o) => o.id === d.id)) out.push(d); if (out.length >= MAX_MENU) break; } return out; }
/** A line with no more points than are kept. */
export function thin(p: readonly number[]): number[] { const n = p.length / 2; if (n <= MAX_POINTS) return p.map(near); return Array.from({ length: MAX_POINTS }, (_, i) => { const j = Math.round(i / (MAX_POINTS - 1) * (n - 1)); return [near(p[j * 2]!), near(p[j * 2 + 1]!)]; }).flat(); }
export const nextDish = (menu: readonly Creation[]): string => `m-${menu.reduce((n, d) => Math.max(n, +d.id.slice(2) || 0), 0) + 1}`;
/** The menu with this dish added, or in the place of the one with the same id. Null when it is full. */
export function withDish(menu: readonly Creation[], d: Creation): Creation[] | null { const i = menu.findIndex((q) => q.id === d.id); if (i >= 0) return menu.map((q, j) => (j === i ? d : q)); return menu.length >= MAX_MENU ? null : [...menu, d]; }

export const courseOf = (d: Pick<Creation, 'main'>): Course => MAINS.find((m) => m.id === d.main)?.course ?? 'savory';
export const foodOf = (d: Pick<Creation, 'main'>): NonNullable<Choice['food']> => MAINS.find((m) => m.id === d.main)?.food ?? 'veg';
/** What is served tonight: her dishes that are on, and the restaurant's own where she has none, so there is always something savory and something sweet. */
export function tonight(menu: readonly Creation[]): Creation[] { const own = menu.filter((d) => d.on); const out = [...own]; for (const c of ['savory', 'sweet'] as const) { const n = c === 'savory' ? 3 : 2; const have = own.filter((d) => courseOf(d) === c).length; out.push(...HOUSE.filter((d) => courseOf(d) === c).slice(0, have ? Math.max(0, n - 1 - have) : n)); } return out; }
