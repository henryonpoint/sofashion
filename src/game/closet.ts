import { CLOTHES, START_OUTFIT, type Garment, type Outfit, type Slot, type Worn } from './outfit';

/** The rules of the wardrobe, the clothes shop and dressing someone up. Nothing here changes the save. */
export const SLOTS: Slot[] = ['top', 'bottom', 'dress', 'coat', 'shoes', 'hat', 'glasses', 'bag', 'jewelry', 'clip'];
export type Has = (id: string, price: number) => boolean;
const look = (id: string, all: readonly Garment[]): Garment | undefined => all.find((g) => g.id === id);
const copy = (o: Outfit): Outfit => ({ ...o });

/** Put something on, or take it off. Taking off a dress brings back the top and bottom from `before`; she always has clothes on. */
export function change(o: Outfit, slot: Slot, w: Worn | null, before: Outfit = START_OUTFIT): Outfit {
  const n = copy(o); if (w) n[slot] = w; else delete n[slot];
  if (slot === 'dress' && w) { delete n.top; delete n.bottom; }
  if ((slot === 'top' || slot === 'bottom') && w) delete n.dress;
  // A hat and a hair clip would sit in the same place.
  if (slot === 'hat' && w) delete n.clip; if (slot === 'clip' && w) delete n.hat;
  if (!n.dress) { n.top ??= before.top ?? START_OUTFIT.top!; n.bottom ??= before.bottom ?? START_OUTFIT.bottom!; }
  return n;
}
export const worn = (o: Outfit): Worn[] => SLOTS.flatMap((s) => (o[s] ? [o[s]] : []));
/** What she is trying on but does not own. */
export const unpaid = (o: Outfit, has: Has, all: readonly Garment[] = CLOTHES): Garment[] => worn(o).flatMap((w) => { const g = look(w.id, all); return g && !has(g.id, g.price) ? [g] : []; });
export const total = (l: readonly Garment[]): number => l.reduce((n, g) => n + g.price, 0);
/** What she walks out in: everything that is hers stays on, and the rest goes back to how she came in. */
export function settle(tried: Outfit, before: Outfit, has: Has, all: readonly Garment[] = CLOTHES): Outfit {
  const n: Outfit = {}; const mine = (w: Worn | undefined): w is Worn => { const g = w && look(w.id, all); return !!g && has(g.id, g.price); };
  for (const s of SLOTS) { const w = tried[s]; if (!w) continue; if (mine(w)) n[s] = w; else if (before[s]) n[s] = before[s]; }
  if (n.top || n.bottom) { if (n.dress && !mine(tried.dress)) delete n.dress; else if (n.dress) { delete n.top; delete n.bottom; } } else if (!n.dress && before.dress) n.dress = before.dress;
  if (!n.dress) { n.top ??= before.top ?? START_OUTFIT.top!; n.bottom ??= before.bottom ?? START_OUTFIT.bottom!; }
  if (n.hat && n.clip) { if (tried.hat && mine(tried.hat)) delete n.clip; else delete n.hat; }
  return n;
}
export const same = (a: Outfit, b: Outfit): boolean => SLOTS.every((s) => a[s]?.id === b[s]?.id && a[s]?.col === b[s]?.col);

/** Steps back and forward while the panel is open. */
export class Steps {
  private list: Outfit[]; private i = 0;
  constructor(first: Outfit) { this.list = [first]; }
  get now(): Outfit { return this.list[this.i]!; }
  get back(): boolean { return this.i > 0; }
  get forward(): boolean { return this.i < this.list.length - 1; }
  push(o: Outfit): void { if (same(o, this.now)) return; this.list = [...this.list.slice(0, this.i + 1), o].slice(-60); this.i = this.list.length - 1; }
  move(by: -1 | 1): Outfit { this.i = Math.min(this.list.length - 1, Math.max(0, this.i + by)); return this.now; }
}

/* ---------- Surprise me ---------- */
export function hsl(hex: string): [h: number, s: number, l: number] {
  const n = parseInt(hex.slice(1), 16); const r = (n >> 16) / 255; const g = ((n >> 8) & 255) / 255; const b = (n & 255) / 255; const hi = Math.max(r, g, b); const lo = Math.min(r, g, b); const d = hi - lo; const l = (hi + lo) / 2;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, !d ? 0 : d / (1 - Math.abs(2 * l - 1)), l];
}
/** White, black, beige, brown and denim go with everything. */
export function neutral(hex: string): boolean { const [h, s, l] = hsl(hex); return l > 0.93 || l < 0.2 || s < 0.2 || (h > 195 && h < 235 && s < 0.6 && l < 0.86) || (h > 15 && h < 48 && s < 0.62 && l < 0.86); }
/** How well colours sit together: a family or one accent is lovely, many bright colours are not. */
export function harmony(cols: readonly string[]): number {
  const hues = cols.filter((c) => !neutral(c)).map((c) => hsl(c)[0]); let score = 0; const kinds: number[] = [];
  for (const h of hues) { const near = kinds.findIndex((k) => { const d = Math.abs(k - h) % 360; return Math.min(d, 360 - d) < 28; }); if (near < 0) kinds.push(h); }
  score += kinds.length === 0 ? 0.5 : kinds.length === 1 ? 2.5 : kinds.length === 2 ? 0.5 : -2.5 * (kinds.length - 2);
  if (kinds.length === 2) { const d = Math.abs(kinds[0]! - kinds[1]!) % 360; const g = Math.min(d, 360 - d); score += g < 65 || g > 150 ? 0.8 : -0.8; }
  return score;
}
export interface Wish { style?: string; season?: string; rand?: () => number }
/** A whole outfit that goes together, made only from `pool`. Anything missing from the pool is filled from the starting clothes. */
export function surprise(pool: readonly Garment[], { style, season, rand = Math.random }: Wish = {}): Outfit {
  const cold = season === 'winter' || season === 'autumn'; const of = (s: Slot): Garment[] => pool.filter((g) => g.slot === s); const any = <T,>(l: readonly T[]): T | undefined => l[Math.floor(rand() * l.length)];
  const allowed = (g: Garment, first: Garment | undefined): boolean => !(g.warm && first?.beach) && !(g.beach && first?.warm);
  // Swimwear is for picking herself, or when beach clothes were asked for.
  if (style !== 'beach') pool = pool.filter((g) => !g.id.includes('swim'));
  let best: { o: Outfit; score: number } | null = null;
  for (let tries = 0; tries < 60; tries++) {
    const picks: Garment[] = []; const add = (s: Slot, chance: number): void => {
      if (rand() > chance) return; const first = picks[0]; let l = of(s).filter((g) => picks.every((p) => allowed(g, p)) && !((season === 'winter' || season === 'autumn') && g.beach) && !(season === 'summer' && g.warm));
      const liked = l.filter((g) => (style ? g.styles.includes(style) : !first || g.styles.some((x) => first.styles.includes(x)))); if (liked.length) l = liked; const g = any(l); if (g) picks.push(g);
    };
    if (of('dress').length && (rand() < 0.4 || !of('top').length)) add('dress', 1); if (!picks.length) { add('top', 1); add('bottom', 1); }
    add('shoes', 1); add('coat', season === 'winter' ? 0.95 : cold ? 0.6 : season === 'summer' ? 0 : 0.25); add('bag', 0.6); if (rand() < 0.4) add('hat', 1); else add('clip', 0.5); add('glasses', season === 'summer' ? 0.4 : 0.2); add('jewelry', 0.5);
    const o: Outfit = {}; const cols: string[] = [];
    for (const g of picks) { // the colour that suits what is already on
      let c = 0; let q = -Infinity; g.cols.forEach((k, i) => { const v = harmony([...cols, k[0]!]) + rand() * 1.2; if (v > q) { q = v; c = i; } }); o[g.slot] = { id: g.id, col: c }; cols.push(g.cols[c]![0]!);
    }
    const first = picks[0]; const shared = first ? picks.filter((g) => g.styles.some((x) => (style ? x === style : first.styles.includes(x)))).length / picks.length : 0;
    const score = harmony(cols) + shared * 2.5 + rand(); if (!best || score > best.score) best = { o, score };
  }
  const o = best!.o; if (!o.dress) { o.top ??= START_OUTFIT.top!; o.bottom ??= START_OUTFIT.bottom!; } o.shoes ??= START_OUTFIT.shoes!; return o;
}

/* ---------- Dressing someone for a day out ---------- */
export interface Theme { id: string; pic: string; name: string; slots: Slot[]; styles: string[]; words: string[]; flag?: 'warm' | 'beach' }
export const THEMES: Theme[] = [
  { id: 'snow', pic: 'day-snow', name: 'Snow day', flag: 'warm', slots: ['coat', 'hat'], styles: ['cozy', 'winter'], words: ['scarf', 'boot', 'knit', 'sweater', 'mitten', 'puffer', 'beanie', 'earmuff'] },
  { id: 'beach', pic: 'day-beach', name: 'Beach day', flag: 'beach', slots: ['glasses', 'hat'], styles: ['beach', 'beachy', 'summer'], words: ['sandal', 'swim', 'straw', 'shorts', 'sun', 'tote', 'sarong', 'flip'] },
  { id: 'dinner', pic: 'day-dinner', name: 'Dinner with friends', slots: ['dress', 'jewelry', 'bag'], styles: ['glam', 'chic', 'elegant', 'classic', 'party', 'luxe'], words: ['heel', 'satin', 'silk', 'blazer', 'pearl', 'loafer'] },
  { id: 'picnic', pic: 'day-picnic', name: 'Picnic', slots: ['hat', 'bag', 'dress'], styles: ['boho', 'cottage', 'sweet', 'cute', 'floral', 'pastel'], words: ['straw', 'gingham', 'flower', 'sundress', 'overall', 'cardigan'] },
  { id: 'party', pic: 'day-party', name: 'Party', slots: ['jewelry', 'clip', 'dress'], styles: ['glam', 'party', 'retro', 'sparkle'], words: ['sequin', 'sparkle', 'heel', 'disco', 'star', 'glitter', 'platform'] },
  { id: 'rain', pic: 'day-rain', name: 'Rainy day', slots: ['coat', 'hat'], styles: ['cozy', 'sporty'], words: ['rain', 'boot', 'bucket', 'trench', 'hood', 'umbrella'] },
  { id: 'movie', pic: 'day-movie', name: 'Movie night', slots: ['glasses'], styles: ['cozy', 'street', 'casual', 'sporty', 'modern'], words: ['hoodie', 'jeans', 'sneaker', 'tops', 'jogger', 'slipper', 'tee'] },
];
export const suits = (g: Garment, t: Theme): boolean => (!!t.flag && !!g[t.flag]) || t.slots.includes(g.slot) || g.styles.some((s) => t.styles.includes(s)) || t.words.some((w) => g.id.includes(w) || g.name.toLowerCase().includes(w));
export interface Cheer { hearts: 1 | 2 | 3; /** Pieces she loves for this day. */ love: Garment[]; /** The funniest thing about it, or null. */ funny: Garment | null; coins: number }
/** Any answer is fine. More pieces that fit the day only mean more hearts. */
export function judge(o: Outfit, t: Theme, all: readonly Garment[] = CLOTHES): Cheer {
  const on = worn(o).flatMap((w) => { const g = look(w.id, all); return g ? [g] : []; }); const love = on.filter((g) => suits(g, t));
  const odd = t.flag === 'warm' || t.id === 'rain' ? on.find((g) => g.beach) : t.flag === 'beach' ? on.find((g) => g.warm) : undefined;
  return { hearts: love.length >= 3 && !odd ? 3 : love.length >= 1 ? 2 : 1, love, funny: odd ?? null, coins: 10 };
}
