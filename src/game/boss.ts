import { KINDS, sizeOf, type Kind } from './company';
import { other } from './work';

/** What she decides as the boss, and what comes of it. Rules only: every choice is a good one, and nothing is ever lost. */
export interface WorkDef { id: Work; name: string; pic: string; /** The size of company it takes: 0 from the first day. */ size: number }
export const WORK_IDS = ['product', 'sign', 'meeting', 'advert', 'samples', 'branch', 'hire', 'cause', 'call', 'party'] as const;
export type Work = (typeof WORK_IDS)[number];
/** Every kind of work, in the order she meets them for the first time. */
export const WORKS: readonly WorkDef[] = [
  { id: 'product', name: 'New product', pic: 'bz-product', size: 0 }, { id: 'sign', name: 'Big contract', pic: 'bz-sign', size: 0 }, { id: 'meeting', name: 'Wild ideas', pic: 'bz-meeting', size: 0 }, { id: 'advert', name: 'New poster', pic: 'bz-advert', size: 0 },
  { id: 'samples', name: 'Try samples', pic: 'bz-samples', size: 0 }, { id: 'branch', name: 'New branch', pic: 'bz-branch', size: 1 }, { id: 'hire', name: 'Dream jobs', pic: 'bz-hire', size: 0 }, { id: 'cause', name: 'Good cause', pic: 'bz-cause', size: 1 },
  { id: 'call', name: 'Video call', pic: 'bz-call', size: 1 }, { id: 'party', name: 'Team party', pic: 'bz-party', size: 1 },
];
export const workDef = (id: Work): WorkDef => WORKS.find((q) => q.id === id)!;

/** Colors for products and packages. */
export const PAINTS = ['#f04e8c', '#ff8a7a', '#f6b53d', '#ffe08a', '#3fa66b', '#a8d8b9', '#2f9fb0', '#8fcdf2', '#3b56c9', '#8a63d2', '#d4bdf5', '#fff4e6', '#c98d5e', '#7a4a3a', '#2f2b45', '#d62f45'] as const;
/** Prints for the big color of a product. The first is none; the rest are finishes the furniture has too. */
export const PRINTS = ['plain', 'gloss', 'metal', 'dots', 'stripe', 'checker', 'floral', 'leopard', 'zebra', 'gingham'] as const;
export const SHAPES = 3; export const PACKS = 4;
/** One design: which of the three shapes of its trade, how tall and wide she pulled it, two colors, a print and the package. */
export interface Good { kind: Kind; shape: number; tall: number; wide: number; a: number; b: number; print: number; pack: number }
export const goodName = (g: Pick<Good, 'kind' | 'shape'>): string => NAMES[g.kind][g.shape] ?? '';
const NAMES: Record<Kind, readonly string[]> = { fashion: ['Handbag', 'Sunglasses', 'Sneaker'], beauty: ['Lipstick', 'Perfume', 'Compact'], sweets: ['Donut', 'Cupcake', 'Lollipop'], games: ['Handheld', 'Robot', 'Rocket'], travel: ['Suitcase', 'Balloon', 'Camera'], green: ['Plant', 'Watering can', 'Birdhouse'], pets: ['Bowl', 'Pet bed', 'Collar'], homes: ['Lamp', 'Armchair', 'Clock'] };
/** The wild things a product can learn to do in the big meeting. */
export const FEATS = ['wings', 'wheels', 'balloons', 'legs', 'disco', 'bubbles', 'horn', 'umbrella'] as const;
export type Feat = (typeof FEATS)[number];
/** Something that was really built: a product with one or two wild ideas in it. */
export interface Idea { good: Good; feats: Feat[] }
/** Where she can open a branch: a number in this list is saved, so only add to the end. Latitude and longitude in degrees. */
export const CITIES: readonly { name: string; at: [number, number]; pic: string }[] = [
  { name: 'Paris', at: [48.9, 2.3], pic: 'f-eiffel' }, { name: 'New York', at: [40.7, -74], pic: 'k-tower' }, { name: 'Tokyo', at: [35.7, 139.7], pic: 'flower' }, { name: 'Rio', at: [-22.9, -43.2], pic: 'summer' }, { name: 'Cairo', at: [30, 31.2], pic: 'f-pyramid' }, { name: 'Sydney', at: [-33.9, 151.2], pic: 'wave' },
  { name: 'Nairobi', at: [-1.3, 36.8], pic: 'bird' }, { name: 'Mumbai', at: [19, 72.8], pic: 'f-palace' }, { name: 'Reykjavik', at: [64.1, -21.9], pic: 'winter' }, { name: 'Mexico City', at: [19.4, -99.1], pic: 'cactus' }, { name: 'London', at: [51.5, -0.1], pic: 'autumn' }, { name: 'Honolulu', at: [21.3, -157.9], pic: 'surf' },
];
/** Jobs people dream of. A number in this list is saved, so only add to the end. */
export const POSTS: readonly { name: string; pic: string }[] = [
  { name: 'Head of naps', pic: 'sleep' }, { name: 'Confetti chief', pic: 'k-party' }, { name: 'Plant whisperer', pic: 'plant' }, { name: 'Cake taster', pic: 'cake' }, { name: 'Elevator DJ', pic: 'k-mirrorball' },
  { name: 'Duck trainer', pic: 't-duck' }, { name: 'Bubble boss', pic: 't-bubbles' }, { name: 'Paper pilot', pic: 'k-plane' }, { name: 'Joke expert', pic: 'laugh' }, { name: 'Yarn director', pic: 'yarn' },
];
export const CAUSES = ['trees', 'animals', 'books'] as const;
export type Cause = (typeof CAUSES)[number];

/** Everything the company has made so far. `sign` is her own signature, as strokes of numbers from 0 to 100: like her name and the `posters`, it never leaves the device. */
export interface Desk { /** The last pieces of work, newest last. */ last: Work[]; /** How often each was done. */ n: Partial<Record<Work, number>>; goods: Good[]; ideas: Idea[]; posters: string[]; cities: number[]; team: number[]; causes: Record<Cause, number>; sign: number[][] }
export const MAX_GOODS = 8; export const MAX_IDEAS = 6; export const MAX_POSTERS = 3; const MAX_TEAM = 12; const MAX_STROKES = 14; const MAX_POINTS = 160;
export const newDesk = (): Desk => ({ last: [], n: {}, goods: [], ideas: [], posters: [], cities: [], team: [], causes: { trees: 0, animals: 0, books: 0 }, sign: [] });

type Raw = Record<string, unknown>; const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v); const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const num = (v: unknown, lo: number, hi: number, or = lo): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or); const int = (v: unknown, hi: number): number => Math.floor(num(v, 0, hi));
export const TALL: readonly [number, number] = [0.78, 1.35];
export const fitGood = (v: unknown): Good | null => (isObj(v) && KINDS.includes(v.kind as Kind) ? { kind: v.kind as Kind, shape: int(v.shape, SHAPES - 1), tall: num(v.tall, ...TALL, 1), wide: num(v.wide, ...TALL, 1), a: int(v.a, PAINTS.length - 1), b: int(v.b, PAINTS.length - 1), print: int(v.print, PRINTS.length - 1), pack: int(v.pack, PACKS - 1) } : null);
const some = <T>(l: (T | null)[]): T[] => l.filter((q): q is T => q !== null);
/** The desk of a saved game. Anything odd is left out; an older save simply starts with a clean desk. */
export function fitDesk(v: unknown): Desk {
  const d = newDesk(); if (!isObj(v)) return d; const n = isObj(v.n) ? v.n : {}; const c = isObj(v.causes) ? v.causes : {};
  return {
    last: list(v.last).filter((q): q is Work => WORK_IDS.includes(q as Work)).slice(-3), n: Object.fromEntries(WORK_IDS.filter((k) => int(n[k], 1e6) > 0).map((k) => [k, int(n[k], 1e6)])),
    goods: some(list(v.goods).map(fitGood)).slice(-MAX_GOODS),
    ideas: some(list(v.ideas).map((q): Idea | null => { const good = isObj(q) ? fitGood(q.good) : null; const feats = isObj(q) ? [...new Set(list(q.feats).filter((f): f is Feat => FEATS.includes(f as Feat)))].slice(0, 2) : []; return good && feats.length ? { good, feats } : null; })).slice(-MAX_IDEAS),
    posters: list(v.posters).filter((q): q is string => typeof q === 'string' && q.startsWith('data:image/') && q.length < 90000).slice(-MAX_POSTERS),
    cities: [...new Set(list(v.cities).filter((q): q is number => Number.isInteger(q) && !!CITIES[q as number]))], team: list(v.team).filter((q): q is number => Number.isInteger(q) && !!POSTS[q as number]).slice(-MAX_TEAM),
    causes: { trees: int(c.trees, 9999), animals: int(c.animals, 9999), books: int(c.books, 9999) }, sign: fitSign(v.sign),
  };
}
/** Her signature, thinned to a size that fits in a save. */
export const fitSign = (v: unknown): number[][] => list(v).map((s) => { const l = list(s).filter((q): q is number => typeof q === 'number' && Number.isFinite(q)).map((q) => Math.round(num(q, 0, 100) * 10) / 10); const pts = Math.floor(l.length / 2); const k = Math.max(1, Math.ceil(pts / MAX_POINTS)); const out: number[] = []; for (let i = 0; i < pts; i += k) out.push(l[i * 2]!, l[i * 2 + 1]!); return out; }).filter((s) => s.length >= 2).slice(0, MAX_STROKES);
/** The copy that leaves the device has no signature and no posters: a picture could show something she wrote. Both come back from her own device when it returns. */
export const unsigned = (d: Desk): Desk => ({ ...d, sign: [], posters: [] });
export const resigned = (d: Desk, mine: Desk): Desk => ({ ...d, sign: mine.sign, posters: mine.posters });

/** The work her company is big enough for. */
export const openWork = (deals: number, free = false): Work[] => { const s = sizeOf(deals, free); return WORKS.filter((q) => q.size <= s).map((q) => q.id); };
/** What is next in the diary. First everything once, in order, so each day brings something new; then anything but the last two. */
export function chooseWork(d: Desk, deals: number, free = false, rnd: () => number = Math.random): Work {
  const open = openWork(deals, free); const last = d.last[d.last.length - 1] ?? null; const fresh = open.find((q) => !d.n[q] && q !== last); if (fresh) return fresh;
  const rest = open.filter((q) => !d.last.slice(-2).includes(q)); return other(rest.length ? rest : open, last, rnd);
}
/** One piece of work is done. */
export const worked = (d: Desk, id: Work): Desk => ({ ...d, last: [...d.last, id].slice(-3), n: { ...d.n, [id]: (d.n[id] ?? 0) + 1 } });
/** The product people talk about: her newest, or one the company starts with. */
export const bestGood = (d: Desk, kind: Kind): Good => d.goods[d.goods.length - 1] ?? firstGood(kind);
export const firstGood = (kind: Kind, shape = 0): Good => { const k = KINDS.indexOf(kind); return { kind, shape, tall: 1, wide: 1, a: [0, 15, 1, 8, 2, 4, 6, 9][k]!, b: [2, 11, 11, 3, 13, 12, 3, 12][k]!, print: 0, pack: k % PACKS }; };
/** Awards for the wall in her office: one for every kind of work she has done three times, bigger ones later. */
export const awards = (d: Desk): { id: Work; level: 1 | 2 | 3 }[] => WORK_IDS.flatMap((id) => { const n = d.n[id] ?? 0; return n >= 3 ? [{ id, level: n >= 15 ? 3 : n >= 7 ? 2 : 1 } as const] : []; });
/** Name ideas, a bit silly, for every kind of company. All made up. */
export const TITLES: Record<Kind, readonly string[]> = {
  fashion: ['Velvet Riot', 'Hem & Haw', 'Sock Republic', 'Bow Department'], beauty: ['Glow Bureau', 'Lash & Order', 'Peach Office', 'Blush Hour'], sweets: ['Sugar Senate', 'Donut Panic', 'Crumb & Co', 'Whisk Society'], games: ['Pixel Pickle', 'Two Thumbs', 'Bonus Level', 'Button Mashers'],
  travel: ['Suitcase Club', 'Window Seat', 'Lost & Fancy', 'Sunny Side'], green: ['Leaf It To Us', 'Moss Boss', 'Fern & Friends', 'Plot Twist'], pets: ['Paw Office', 'Fluff & Co', 'Tail Department', 'Good Boy Group'], homes: ['Cozy Empire', 'Lamp & Order', 'Sofa So Good', 'Cushion Corp'],
};
