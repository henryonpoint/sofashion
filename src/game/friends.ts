import favours from '../data/favours.json';
import palFavours from '../data/palfavours.json';
import secrets from '../data/secrets.json';
import vibes from '../data/vibes.json';
import whereabouts from '../data/whereabouts.json';
import wishes from '../data/wishes.json';
import { kit } from './guys';
import { fitLook, START, type Look } from './look';
import { CLOTHES, fitOutfit, garment, START_OUTFIT, type Garment, type Outfit, type Slot } from './outfit';
import type { Pal, Plan, Vibe } from './social';
import type { Beat, FavourDef, FavourStep, NeighbourDef, Season, SecretDef, TimeOfDay, Whereabouts, When, WishDef } from './types';

export const FAVOURS = favours as unknown as FavourDef[];
export const WISHES = wishes as unknown as WishDef[];
export const SECRETS = secrets as SecretDef[];
export const WHERE = whereabouts as unknown as Whereabouts[];
export const favourOf = (id: string): FavourDef | undefined => { const [kind, who] = id.split('@') as [string, string?]; return who ? palFavour(kind, who) : FAVOURS.find((f) => f.id === id); };

/* ---------- Chance that is the same all day ---------- */
export function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
/** The local date, like 2030-05-01. */
export const dateOf = (d = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* ---------- Friendship ---------- */
/** Points needed for 1, 2, 3, 4 and 5 hearts. */
export const HEARTS = [1, 4, 8, 13, 19];
export const hearts = (points = 0): number => HEARTS.filter((n) => points >= n).length;
/** Chats that count per person and day. More chats are still fun, they just do not add up. */
export const CHATS = 2;
export const FAVOUR_POINTS = 4;

/* ---------- Who is where ---------- */
export const ROOM_FOR = 5;
/** Everyone's spot for this time, season and day. No place gets more than ROOM_FOR people. */
export function cast(time: TimeOfDay, season: Season, day: string, all: Whereabouts[] = WHERE): Map<string, Whereabouts> {
  const out = new Map<string, Whereabouts>(); const full = new Map<string, number>(); const who = [...new Set(all.map((w) => w.who))];
  const fits = (w: Whereabouts): boolean => (!w.time || w.time.includes(time)) && (!w.season || w.season.includes(season));
  const of = (p: string): Whereabouts[] => all.filter((w) => w.who === p && fits(w)).sort((a, b) => hash(day + p + a.place + time) - hash(day + p + b.place + time));
  const put = (w: Whereabouts): void => { out.set(w.who, w); full.set(w.place, (full.get(w.place) ?? 0) + 1); }; const tail = (p: string): Whereabouts[] => all.filter((w) => w.with === p && fits(w));
  // People with one possible place choose first. Whoever goes along with someone needs room there too.
  for (const p of who.filter((p) => !all.some((w) => w.who === p && w.with)).sort((a, b) => of(a).length - of(b).length)) {
    const w = of(p).find((q) => (full.get(q.place) ?? 0) + new Set(tail(p).map((x) => x.who)).size < ROOM_FOR); if (!w) continue; put(w); for (const x of tail(p)) if (x.place === w.place && !out.has(x.who)) put(x);
  }
  return out;
}

/* ---------- Friends she made herself ---------- */
/** What a vibe means: how such a friend moves, greets, talks, and where they like to be. */
export interface VibeDef { pic: string; text: string; hello: string; pace: number; style: string; places: string[]; favours: string[]; habit: NeighbourDef['habit']; mumbles: string[][]; talks: Beat[][]; close: Beat[][] }
export const VIBE = vibes as unknown as Record<Vibe, VibeDef>;
export const PAL_FAVOURS = palFavours as unknown as Record<string, Omit<FavourDef, 'id' | 'who'>>;
/** Anyone in town. `outfit`: she chose their clothes; everybody else dresses by rule. */
export interface Who extends NeighbourDef { outfit?: Outfit; vibe?: Vibe }
/** A favor one of her own friends asks, under an id like "shells@pal-2". */
function palFavour(kind: string, who: string): FavourDef | undefined { const f = PAL_FAVOURS[kind]; return f && { ...f, id: `${kind}@${who}`, who, steps: f.steps.map((s) => ('who' in s && s.who ? { ...s, who } : s)) }; }
/** One of their favors for a day. */
export const palAsks = (p: Pick<Pal, 'id' | 'vibe'>, day: string): string => { const l = VIBE[p.vibe].favours; return `${l[hash(day + p.id) % l.length]!}@${p.id}`; };
/** A whole neighbour made from what she designed. */
export function palDef(p: Pal): Who {
  const v = VIBE[p.vibe]; const outfit = fitOutfit(p.outfit); const cols = (['coat', 'dress', 'top', 'bottom', 'shoes'] as const).flatMap((s) => { const w = outfit[s]; const c = w && garment.get(w.id)?.cols[w.col]?.[0]; return c ? [c] : []; });
  return { id: p.id, name: p.name || 'My friend', look: { ...p.look }, wear: { style: v.style, cols: cols.length ? cols : ['#ff8fb8'] }, habit: v.habit, pace: v.pace, mumbles: v.mumbles, talks: v.talks, close: v.close, outfit, vibe: p.vibe };
}
/** Everybody's spot now: the neighbours, and her own friends in places that suit them, near where others like to stand. */
export function town(s: { time: TimeOfDay; season: Season; pals: readonly Pal[]; plan?: Plan | null }, day = dateOf()): Map<string, Whereabouts> {
  const out = cast(s.time, s.season, day); const full = new Map<string, number>(); for (const w of out.values()) full.set(w.place, (full.get(w.place) ?? 0) + 1);
  for (const p of s.pals) {
    const by = (l: string[]): string[] => [...l].sort((a, b) => hash(day + p.id + a + s.time) - hash(day + p.id + b + s.time)); const likes = VIBE[p.vibe].places; const all = [...new Set(WHERE.map((w) => w.place))].filter((q) => !likes.includes(q));
    const place = [...by(likes), ...by(all)].find((q) => (full.get(q) ?? 0) < ROOM_FOR); if (!place) continue; full.set(place, (full.get(place) ?? 0) + 1);
    const spots = WHERE.filter((w) => w.place === place && !w.body); const h = hash(p.id + place + day); const w = spots.length ? spots[h % spots.length]! : null; const side = h % 2 ? 1.1 : -1.1;
    out.set(p.id, { who: p.id, place, at: w ? [w.at[0] + side, w.at[1] + 0.3] : [side, 0.8], roam: Math.min(2, w?.roam ?? 1.4) });
  }
  // Whoever she has agreed something with is there.
  if (s.plan && s.plan.kind !== 'party') for (const who of s.plan.who) if (out.has(who)) out.set(who, { who, place: s.plan.place, at: [0, 0] });
  return out;
}

/* ---------- Clothes for neighbours, by rule so new clothes are used without changing anyone ---------- */
const rgb = (h: string): [number, number, number] => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const apart = (a: string, b: string): number => { const [p, q] = [rgb(a), rgb(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 441; };
const OUTDOORS = ['street', 'campus', 'field', 'park', 'beach', 'avenue', 'neighborhood', 'country', 'cafeup', 'petgarden', 'funpark', 'fr-country', 'fr-versailles', 'fr-eiffel', 'fr-champs', 'fr-parc', 'fr-louvre', 'fr-quarter', 'it-village', 'as-neon', 'as-night', 'as-harbor', 'as-garden', 'as-island', 'as-mountain', 'mt-slopes', 'mt-village', 'mt-ranch', 'mt-geyser', 'mt-valley'];
export function dressFor(who: Pick<Who, 'id' | 'wear' | 'kits' | 'outfit'>, season: Season, place: string, clothes: Garment[] = CLOTHES, day = dateOf()): Outfit {
  if (who.kits) {
    const all = place === 'beach' && season === 'summer' ? who.kits.beach : season === 'winter' && OUTDOORS.includes(place) ? who.kits.winter : who.kits.any;
    // No thick knits in summer, and shorts and sandals only in summer or by the sea.
    const l = all === who.kits.any ? all.filter((k) => k.every((x) => { const g = garment.get(x.split(':')[0]!)!; return season === 'summer' ? !g.warm : !g.beach || place === 'beach'; })) : all; return kit((l.length ? l : all)[hash(day + who.id) % (l.length || all.length)]!);
  }
  const o: Outfit = {}; const cols = who.wear.cols; const likes = who.wear.likes ?? [];
  const best = (slot: Slot, want: string, ok: (g: Garment) => boolean = (g) => !g.warm && !g.beach): boolean => {
    let top = -Infinity; for (const g of clothes) if (g.slot === slot && ok(g)) g.cols.forEach((c, i) => {
      const s = (g.styles.includes(who.wear.style) ? 0.5 : 0) - apart(c[0]!, want) * 1.6 + (hash(who.id + g.id) % 100) / 260; if (s > top) { top = s; o[slot] = { id: g.id, col: i }; }
    });
    return top > -Infinity;
  };
  const a = cols[0]!; const b = cols[1] ?? a; const c = cols[2] ?? b;
  // She chose these clothes herself. Only a winter coat is added when it snows.
  if (who.outfit) { Object.assign(o, who.outfit); if (season === 'winter' && OUTDOORS.includes(place) && !o.coat) best('coat', a, (g) => !g.beach); return o; }
  const swim = place === 'beach' && season === 'summer' && (best('dress', a, (g) => !!g.beach) || best('top', a, (g) => !!g.beach));
  if (!o.dress && !o.top && likes.includes('dress')) best('dress', a);
  if (!o.dress) { if (!o.top) best('top', a); if (!swim || !best('bottom', b, (g) => !!g.beach)) best('bottom', b); }
  if (!(place === 'beach' && season === 'summer' && best('shoes', c, (g) => !!g.beach))) if (!(season === 'winter' && best('shoes', c, (g) => !!g.warm))) best('shoes', c);
  const out = place === 'street' || place === 'park' || place === 'beach';
  if (season === 'winter' && out) { best('coat', a, (g) => !g.beach); best('hat', b, (g) => !!g.warm); }
  else if (season === 'autumn' && out && (likes.includes('coat') || hash(who.id) % 2)) best('coat', a, (g) => !g.beach);
  if (!o.hat && (likes.includes('hat') || (season === 'summer' && out && hash(who.id) % 3 === 0))) best('hat', b, (g) => !g.warm && (place === 'beach' || !g.beach));
  for (const s of ['glasses', 'bag', 'jewelry', 'clip'] as const) if (likes.includes(s)) best(s, c);
  if (o.dress) { delete o.top; delete o.bottom; } else { o.top ??= START_OUTFIT.top!; o.bottom ??= START_OUTFIT.bottom!; }
  o.shoes ??= START_OUTFIT.shoes!;
  return o;
}
export function lookOf(n: Pick<NeighbourDef, 'id' | 'look' | 'restyle'>, day: string): Look {
  const l = fitLook({ ...START, ...n.look }); if (n.restyle) { l.hair = hash(day + n.id) % 12; l.hairCol = 14 + (hash(n.id + day) % 7); } return l;
}

/* ---------- Colours by name ---------- */
export function colourName(hex: string): string {
  const [r, g, b] = rgb(hex).map((v) => v / 255) as [number, number, number]; const hi = Math.max(r, g, b); const lo = Math.min(r, g, b); const l = (hi + lo) / 2; const d = hi - lo; const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (l < 0.27) return 'black'; if (l > 0.9 && d < 0.1) return 'white'; if (s < 0.14) return l > 0.8 ? 'white' : 'grey';
  const h = (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  if (h >= 315 && l > 0.6) return 'pink'; if ((h < 15 || h >= 315) && l > 0.74) return 'pink'; if (h < 14 || h >= 340) return 'red'; if (h < 38) return l < 0.45 ? 'brown' : 'orange'; if (h < 66) return 'yellow'; if (h < 190) return 'green'; if (h < 248) return 'blue'; return 'purple';
}
/** Colours of the clothes that show: a coat hides the top. */
export function colours(o: Outfit): string[] {
  const l: string[] = []; for (const s of ['coat', 'dress', 'top', 'bottom', 'shoes', 'hat', 'bag'] as const) { if (s === 'top' && o.coat) continue; const w = o[s]; const c = w && garment.get(w.id)?.cols[w.col]?.[0]; if (c) l.push(colourName(c)); } return [...new Set(l)];
}

/* ---------- Wishes ---------- */
export interface Now { place: string; kind: 'room' | 'street'; time: TimeOfDay; season: Season; pose: string; sitting: boolean; wear: string[]; n: Record<string, number> }
export function met(w: When, now: Now): boolean {
  return (!w.place || w.place === now.place) && (!w.kind || w.kind === now.kind) && (!w.time || w.time === now.time) && (!w.season || w.season === now.season)
    && (!w.pose || w.pose === now.pose) && (!w.sit || now.sitting) && (!w.wear || now.wear.includes(w.wear)) && (!w.count || (now.n[w.count[0]] ?? 0) >= w.count[1]);
}
/** Three wishes for a day, each of a different kind, leaving out what is already true, and what needs a car when she has none. */
export function wishesFor(day: string, skip: (w: WishDef) => boolean = () => false, car = false): string[] {
  const l = WISHES.filter((w) => car || !w.car).sort((a, b) => hash(day + a.id) - hash(day + b.id)); const out: WishDef[] = [];
  for (const pass of [0, 1]) for (const w of l) if (out.length < 3 && !out.includes(w) && (pass || (!skip(w) && !out.some((o) => o.group === w.group)))) out.push(w);
  return out.map((w) => w.id);
}
export const WISH_COINS = 10;

/* ---------- Favours ---------- */
/** What someone could ask for now. New ones first; when all are done they come round again, for coins only. */
export function open(done: readonly string[], who?: string): FavourDef[] {
  const left = FAVOURS.filter((f) => !done.includes(`favour:${f.id}`)); return (left.length ? left : FAVOURS).filter((f) => !who || f.who === who);
}
/** Where a step happens, given everyone's spot. null: anywhere. */
export function stepPlace(s: FavourStep, spots: Map<string, Whereabouts>): string | null {
  if (s.do === 'wear') return null; if (s.do === 'find') return s.place; if (s.do === 'photo' && !s.who) return s.place ?? null; return spots.get(s.who!)?.place ?? null;
}
/** What the player carries at a step, as pictures. */
export function carrying(f: FavourDef, step: number): string | null {
  let c: string | null = null; if (f.steps[0]?.do === 'talk' && f.steps[0].gives) c = f.steps[0].gives;
  f.steps.slice(0, step).forEach((s) => { if (s.do === 'talk') { if (s.gives) c = null; if (s.gets) c = s.gets; } if (s.do === 'find') c = s.pic; }); return c;
}

/* ---------- Chats ---------- */
export interface Line { me: boolean; pose: string; pics: string[] }
export function line(s: string): Line { const [w, p, ...pics] = s.split(' ') as [string, string, ...string[]]; return { me: w === 'm', pose: p === '-' ? '' : p, pics }; }
/** Every line in a chat, choices included. */
export const linesOf = (b: Beat[]): Line[] => b.flatMap((x) => (typeof x === 'string' ? [line(x)] : x.or.flat().map(line)));
/** "coffee?" is a cup and a question mark; "coffee!" is just the cup. Words without a picture stay words. */
export function bitesize(pics: string[], has: (k: string) => boolean): string[] {
  return pics.flatMap((p) => { if (has(p)) return [p]; const m = /^([a-z-]+)([?!.]+)$/.exec(p); return m && has(m[1]!) ? (m[2]!.includes('?') ? [m[1]!, 'question'] : [m[1]!]) : [p]; });
}
