import talk from '../data/calls.json';
import { hash, hearts } from './friends';
import { CLOTHES, garment, type Garment, type Outfit } from './outfit';
import { RECIPES } from './pantry';
import { isPal, type Plan } from './social';
import type { Beat, NeighbourDef, Season } from './types';

/** Rules for calling, meeting up and visiting. Everybody here lives in the game. Nobody is ever cross, and nothing runs out. */

/* ---------- What friendship brings ---------- */
export interface Perk { hearts: number; pic: string; text: string }
export const PERKS: readonly Perk[] = [
  { hearts: 1, pic: 'fr-call', text: 'Call and meet' }, { hearts: 2, pic: 's-hug', text: 'Special hello' }, { hearts: 3, pic: 'gift', text: 'A gift' }, { hearts: 4, pic: 'twins', text: 'Match outfits' }, { hearts: 5, pic: 'kt-eat', text: 'Favorite dish' },
];
export const unlocked = (points: number | undefined, h: number): boolean => hearts(points) >= h;
/** How two people say hello. From 2 hearts on it is their own thing. */
export type Greeting = 'wave' | 'hug' | 'shake';
export const greetingOf = (id: string, points?: number): Greeting => (!unlocked(points, 2) ? 'wave' : hash(`hello${id}`) % 2 ? 'hug' : 'shake');
/** The dish they bring along from 5 hearts. */
export const dishOf = (id: string): string => RECIPES[hash(`dish${id}`) % RECIPES.length]!.id;
/** A present for her closet at 3 hearts: something from the shops in the friend's own style that she does not have yet. */
export function giftOf(who: Pick<NeighbourDef, 'id' | 'wear'>, owned: readonly string[], clothes: readonly Garment[] = CLOTHES): Garment | null {
  const l = clothes.filter((g) => g.price > 0 && g.price <= 120 && !owned.includes(g.id)); const near = l.filter((g) => g.styles.includes(who.wear.style)); const from = near.length ? near : l; return from.length ? from[hash(`gift${who.id}`) % from.length]! : null;
}
const rgb = (h = '#ffffff'): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mainCol = (o: Outfit): string | undefined => { const w = o.dress ?? o.top; return w && garment.get(w.id)?.cols[w.col]?.[0]; };
/** What a friend wears to match her: the same clothes, or for the guys the outfit closest in color. */
export function matching(kits: Outfit[] | null, hers: Outfit): Outfit {
  if (!kits?.length) return { ...hers }; const a = rgb(mainCol(hers)); const far = (o: Outfit): number => rgb(mainCol(o)).reduce((n, v, i) => n + (v - a[i]!) ** 2, 0); return [...kits].sort((p, q) => far(p) - far(q))[0]!;
}

/* ---------- Calls ---------- */
/** Calls that count for friendship in a day. More are just as nice. */
export const CALLS = 3;
/** Friend points for a call. `n` is what she did today. */
export const callPoints = (n: Record<string, number>, who: string): number => ((n[`call:${who}`] ?? 0) === 0 && (n.calls ?? 0) < CALLS ? 1 : 0);
/** Friend points for time together, once a day for each friend. */
export const OUT_POINTS = 2;
export const outPoints = (n: Record<string, number>, who: string): number => (n[`out:${who}`] ? 0 : OUT_POINTS);
/** Where they pick up. Mostly at home; now and then out and about. */
export const SCENES = ['room', 'kitchen', 'vanity', 'cafe', 'rooftop', 'pigeons', 'salon', 'subway'] as const; export type Scene = typeof SCENES[number];
export const sceneFor = (who: string, day: string, n: number): Scene => { const h = hash(`${day}${who}scene${n}`); return h % 10 < 3 ? 'room' : SCENES[1 + (h >>> 4) % (SCENES.length - 1)]!; };
/** What is said on the phone: a hello, a chat or two, all in pictures. Close friends talk longer. */
export function callTalk(who: Pick<NeighbourDef, 'id' | 'talks' | 'close'>, points: number | undefined, day: string, n: number): Beat[] {
  const h = hash(day + who.id); const chats = talk.chats as unknown as Beat[][]; const close = unlocked(points, 3); const own = close ? [...who.close, ...who.talks] : who.talks;
  const hi = (talk.hello as string[][])[(h + n) % talk.hello.length]!; const a = chats[(h + n) % chats.length]!; const b = own[((h >>> 5) + n) % own.length]!; return [...hi, ...a, ...(close ? b : [])];
}
export const byeTalk = (who: string, day: string, n: number): Beat[] => (talk.bye as string[][])[(hash(day + who) + n) % talk.bye.length]!;

/* ---------- When friends call her ---------- */
/** Seconds of quiet, free play before the phone rings, and between two rings. */
export const RING_EVERY = 330; export const RINGS = 8;
export interface Moment { /** Seconds of free play since the last ring. */ free: number; /** Rings today. */ rings: number; /** Something is agreed already, or she has company. */ plan: boolean; /** A panel, a chat, a game, cooking or decorating. */ busy: boolean }
export const mayRing = (m: Moment): boolean => !m.busy && !m.plan && m.rings < RINGS && m.free >= RING_EVERY + (m.rings % 3) * 60;
export interface Ring { who: string; how: 'call' | 'text'; idea: 'chat' | 'meet' | 'visit' | 'photo'; place?: string }
/** Who calls and why. `friends`: closest first. */
export function ringOf(friends: readonly string[], here: readonly string[], place: string, day: string, n: number, season: Season): Ring | null {
  const l = friends.filter((f) => !here.includes(f)); if (!l.length) return null; const h = hash(`${day}ring${n}`); const who = l[h % Math.min(l.length, 6)]!; const idea = (['meet', 'photo', 'visit', 'chat', 'meet'] as const)[(h >>> 4) % 5]!; const at = MEETS.filter((m) => m.id !== place && ideasFor(m.id, season, day).length);
  return { who, how: idea === 'photo' || (h >>> 7) % 2 ? 'text' : 'call', idea, ...((idea === 'meet' || idea === 'photo') && { place: at[(h >>> 9) % at.length]!.id }) };
}

/* ---------- Meeting up ---------- */
/** An idea for the two of them: what to do (an `act` of something in the place) and its picture. */
export interface Idea { act: string; pic: string; season?: Season[] }
export interface Meet { id: string; name: string; pic: string; ideas: Idea[]; /** Friends hold a cup here. */ cup?: true }
const NOT_WINTER: Season[] = ['spring', 'summer', 'autumn']; const i = (act: string, pic: string, season?: Season[]): Idea => ({ act, pic, ...(season && { season }) });
export const MEETS: readonly Meet[] = [
  { id: 'funpark', name: 'Fun park', pic: 'm-ferris', ideas: [i('ride-wheel', 'fp-wheel'), i('ride-coaster', 'fp-coaster'), i('ride-carousel', 'fp-horse'), i('play-rings', 'fp-ring'), i('stand-floss', 's-mx-floss')] },
  { id: 'waterpark', name: 'Water park', pic: 'm-slide', ideas: [i('raft', 'wp-raft'), i('river', 'wp-river'), i('waves', 'wp-wave'), i('bar', 'wp-juice')] },
  { id: 'cafe', name: 'Café', pic: 'coffee', cup: true, ideas: [i('order', 'cafemenu'), i('radio', 'music'), i('books', 'book')] },
  { id: 'park', name: 'Park', pic: 't-park-tree', ideas: [i('swing', 't-swing'), i('ducks', 't-duck', NOT_WINTER), i('picnic', 't-picnic', NOT_WINTER), i('skate', 't-skate', ['winter']), i('band', 'dance'), i('wish', 's-wish')] },
  { id: 'campus', name: 'Campus', pic: 'cu-campus', ideas: [i('pile', 'cu-leaf', ['autumn']), i('frisbee', 'cu-frisbee', NOT_WINTER), i('snowballs', 'cu-ball', ['winter']), i('snowman', 't-snowman', ['winter']), i('squirrels', 'cu-squirrel'), i('photo', 'camera'), i('sing', 's-mic')] },
  { id: 'field', name: 'Game day', pic: 'fd-soccer', ideas: [i('play', 'fd-goal'), i('cheer', 'fd-pom'), i('stands', 'fd-paw'), i('band', 'fd-drum'), i('mascot', 'cu-dean'), i('paint', 'fd-paint')] },
  { id: 'comet', name: 'Star dinner', pic: 'cm-comet', ideas: [i('window', 'cm-dome'), i('piano', 'cm-piano'), i('pond', 'star')] },
  { id: 'club', name: 'Dance club', pic: 'cb-club', ideas: [i('bar', 'cb-juice'), i('wings', 'cb-wings'), i('dj', 'cb-dj')] },
  { id: 'beach', name: 'Beach', pic: 't-surf', ideas: [i('castle', 't-castle', NOT_WINTER), i('volley', 't-ball'), i('surf', 't-surf', NOT_WINTER), i('fire', 't-fire', ['winter']), i('scope', 't-spyglass'), i('ride', 'h-beach')] },
  { id: 'mall', name: 'Mall', pic: 'm-mall', ideas: [i('piano', 'x-piano'), i('balloon', 'x-balloons'), i('clips', 'w-clip')] },
  { id: 'cinema', name: 'Movies', pic: 'm-movie', ideas: [i('popcorn', 't-popcorn'), i('tickets', 's-ticket'), i('photo', 'camera')] },
  { id: 'market', name: 'Food market', pic: 'm-market', ideas: [i('hot', 'gs-taste'), i('organ', 'music'), i('lights', 'gs-lantern')] },
  { id: 'bowling', name: 'Bowling', pic: 'm-bowl', ideas: [i('bowl', 's-pins'), i('shake', 's-shake'), i('shoes', 's-bshoe')] },
  { id: 'karaoke', name: 'Karaoke', pic: 'm-mic', ideas: [i('sing', 's-mic'), i('ball', 'disco'), i('tamb', 'music')] },
  { id: 'spa', name: 'Spa', pic: 'm-spa', ideas: [i('mask', 's-mask'), i('tea', 's-tea'), i('feet', 's-feet')] },
  { id: 'florist', name: 'Flowers', pic: 't-bouquet', ideas: [i('bouquet', 't-bouquet'), i('water', 'can'), i('buckets', 'flower')] },
  { id: 'cafeup', name: 'Roof café', pic: 'm-roof', cup: true, ideas: [i('latte', 's-latteheart'), i('fire', 's-marsh'), i('birds', 'pigeon')] },
  { id: 'bakery', name: 'Bakery', pic: 'm-bake', ideas: [i('cake', 's-cake'), i('case', 's-croissant'), i('oven', 'bread')] },
  { id: 'mallup', name: 'Food court', pic: 'x-tray', ideas: [i('order-noodle', 'x-noodles'), i('booth', 'x-booth'), i('balcony', 'eyes')] },
  { id: 'petgarden', name: 'Pet garden', pic: 'petpaw', ideas: [i('ball', 't-ball'), i('bubbles', 't-bubbles'), i('fountain', 't-fountain')] },
  { id: 'bookshop', name: 'Books', pic: 'book', ideas: [i('stories', 'book'), i('tea', 't-tea'), i('ladder', 's-up')] },
  { id: 'library', name: 'Library', pic: 'x-lb-study', ideas: [i('read', 'x-lb-open'), i('dome', 'star'), i('ladder', 'x-lb-ladder')] },
  { id: 'arcade', name: 'Arcade', pic: 's-claw', ideas: [i('dance', 's-dance'), i('claw', 's-claw'), i('snack', 't-popcorn')] },
  { id: 'boutique', name: 'Boutique', pic: 'hanger', ideas: [i('twirl', 'mirror'), i('shades', 'shades'), i('style', 'mannequin')] },
  { id: 'records', name: 'Records', pic: 'm-record', ideas: [i('listen', 's-mx-phones'), i('strum', 'guitar'), i('spin', 's-mx-record')] },
  { id: 'candy', name: 'Candy', pic: 'm-candy', ideas: [i('floss', 's-mx-floss'), i('mix', 's-mx-bag'), i('lollies', 's-mx-lolly')] },
  { id: 'avenue', name: 'Avenue', pic: 's-avenue', ideas: [i('star', 'star'), i('balloon', 's-balloon'), i('horse', 'crown')] },
  { id: 'neighborhood', name: 'Garden lane', pic: 't-lane', ideas: [i('swing', 't-swing'), i('coffee', 't-coffeecart'), i('flamingos', 'bird')] },
  { id: 'stable', name: 'Horse ride', pic: 'h-horse', ideas: [i('trail', 'h-trail'), i('horse', 'h-brush')] },
  { id: 'country', name: 'Farm', pic: 't-barn', ideas: [i('goat', 't-goat'), i('hay', 't-hay'), i('cow', 't-cow')] },
  { id: 'fr-eiffel', name: 'Eiffel Tower', pic: 'f-eiffel', ideas: [i('boat', 'fe-boat'), i('picnic', 'fe-picnic'), i('ducks', 't-duck')] },
  { id: 'fr-champs', name: 'Champs-Élysées', pic: 'f-arc', ideas: [i('arc', 'fc-spark'), i('terrace', 'coffee'), i('tune', 'dance')] },
  { id: 'fr-parc', name: 'Paris gardens', pic: 'f-fountain', ideas: [i('sail', 'fe-sail'), i('puppets', 'fe-puppet'), i('glace', 'fe-glace')] },
  { id: 'fr-versailles', name: 'Versailles', pic: 'f-palace', ideas: [i('organ', 'fh-organ'), i('maze', 'fh-maze'), i('swans', 'fh-swan')] },
  { id: 'sorority', name: 'Starlight House', pic: 'so-house', ideas: [i('movie', 't-popcorn'), i('photo', 'camera'), i('gerald', 'music'), i('sale', 'so-sale')] },
  { id: 'fr-jazz', name: 'Jazz club', pic: 'f-sax', ideas: [i('piano', 'fq-piano'), i('sax', 'f-sax'), i('dance', 'dance')] },
  { id: 'fr-macarons', name: 'Tea room', pic: 'f-macaron', ideas: [i('tower', 'f-macaron'), i('tea', 's-tea')] },
  { id: 'fr-bistro', name: 'Crêpe kitchen', pic: 'fi-crepe', ideas: [i('crepe', 'fi-crepe'), i('lemonade', 'fi-lemonade')] },
  { id: 'fr-louvre', name: 'Louvre', pic: 'f-pyramid', ideas: [i('play', 'fl-harp'), i('trick', 'camera'), i('wish', 'fl-wish')] },
  { id: 'fr-gallery', name: 'Museum', pic: 'f-canvas', ideas: [i('paint', 's-mx-brush'), i('pose', 'f-gown'), i('dancer', 'fe-dance')] },
  { id: 'fr-country', name: 'French countryside', pic: 'f-lavender', ideas: [i('ride', 'fl-bike'), i('pick', 'f-lavender'), i('swing', 'fl-swing'), i('horse', 'h-horse')] },
  { id: 'fr-quarter', name: 'Montmartre', pic: 'f-mill', ideas: [i('portrait', 'fq-portrait'), i('paint', 'f-canvas'), i('tune', 'fq-accordion')] },
  { id: 'it-village', name: 'Amalfi village', pic: 'i-village', ideas: [i('gelato', 'i-gelato'), i('music', 'music'), i('fountain', 'i-fountain')] },
  { id: 'as-neon', name: 'Neon crossing', pic: 'as-lantern', ideas: [i('cross', 'an-walk'), i('crew', 'an-dance'), i('drinks', 'an-can'), i('screen', 'an-screen')] },
  { id: 'as-arcade', name: 'Claw arcade', pic: 'as-claw', ideas: [i('claw', 'as-claw'), i('photo', 'an-photo'), i('drum', 'an-drum')] },
  { id: 'as-beauty', name: 'Beauty lab', pic: 'as-mask', ideas: [i('mask', 'as-mask'), i('lab', 'an-serum'), i('nails', 'an-nails')] },
  { id: 'as-dress', name: 'Dress house', pic: 'as-robe', ideas: [i('silk', 'ay-kimono'), i('mix', 'ay-turn')] },
  { id: 'as-night', name: 'Night market', pic: 'as-bowl', ideas: [i('boba', 'ab-boba'), i('satay', 'ab-satay'), i('wok', 'ab-wok'), i('lantern', 'ab-lantern')] },
  { id: 'as-noodle', name: 'Noodle bar', pic: 'as-steam', ideas: [i('pull', 'ab-pull'), i('fold', 'ab-dumpling'), i('serve', 'ab-soup')] },
  { id: 'as-harbor', name: 'Harbor', pic: 'as-ferry', ideas: [i('show', 'ah-show'), i('ferry', 'as-ferry'), i('grove', 'ah-tree'), i('drinks', 'ah-coco')] },
  { id: 'as-island', name: 'Green island', pic: 'as-isle', ideas: [i('kite', 'ah-swallow'), i('grill', 'ah-grill'), i('pool', 'ah-pool'), i('look', 'ah-dolphin')] },
  { id: 'as-garden', name: 'Garden valley', pic: 'as-garden', ideas: [i('rake', 'ag-rake'), i('koi', 'ag-koi'), i('dango', 'ag-dango')] },
  { id: 'as-tea', name: 'Tea house', pic: 'as-cup', ideas: [i('whisk', 'as-cup'), i('sweets', 'ag-sweet')] },
  { id: 'as-onsen', name: 'Hot springs', pic: 'as-spring', ideas: [i('pool', 'as-spring'), i('foot', 'ag-foot'), i('milk', 'ag-milk'), i('pingpong', 'ag-pong')] },
  { id: 'as-mountain', name: 'Mountains', pic: 'as-peak', ideas: [i('cable', 'am-cable'), i('pandas', 'am-panda'), i('buns', 'am-bun'), i('sunrise', 'am-sun'), i('glass', 'am-glass')] },
  { id: 'mt-slopes', name: 'Lone Peak', pic: 'mt-ski', ideas: [i('lift', 'ms-chair'), i('smores', 'ms-smore'), i('cocoa', 'ms-cocoa'), i('tube', 'ms-tube', ['winter']), i('zip', 'ms-zip', NOT_WINTER)] },
  { id: 'mt-ranch', name: 'River ranch', pic: 'mt-barn', ideas: [i('raft', 'mr-raft'), i('fish', 'mr-fish'), i('supper', 'mr-pan'), i('dance', 'mr-dance'), i('ride', 'mr-ride')] },
  { id: 'mt-village', name: 'Big Sky', pic: 'mt-lodge', ideas: [i('ride', 'mv-sleigh', ['winter']), i('ride', 'mv-wagon', NOT_WINTER), i('pie', 'mv-pie'), i('rink', 'mv-skate', ['winter'])] },
  { id: 'mt-geyser', name: 'Geysers', pic: 'mt-geyser', ideas: [i('geyser', 'mt-geyser'), i('view', 'mg-spring'), i('mud', 'mg-mud'), i('stars', 'mg-stars')] },
  { id: 'mt-valley', name: 'Bison valley', pic: 'mt-bison', ideas: [i('bus', 'ma-bus', NOT_WINTER), i('bus', 'ma-coach', ['winter']), i('fall', 'ma-fall'), i('picnic', 'ma-picnic'), i('scope', 'ma-scope')] },
];
/** With a car: meet downtown, where it is parked, and drive off together. */
export const ROAD_TRIP: Meet = { id: 'street', name: 'Road trip', pic: 'c-key', ideas: [i('drive', 'c-key')] };
export const meetAt = (id: string): Meet | undefined => (id === ROAD_TRIP.id ? ROAD_TRIP : MEETS.find((m) => m.id === id));
/** One or two little things to suggest today. */
export function ideasFor(place: string, season: Season, day: string, most = 2): Idea[] { return (meetAt(place)?.ideas ?? []).filter((x) => !x.season || x.season.includes(season)).sort((a, b) => hash(day + place + a.act) - hash(day + place + b.act)).slice(0, most); }
/** Friends who come along at once. */
export const MOST = 2;
export const planFor = (kind: 'meet' | 'visit', who: readonly string[], place: string): Plan => ({ kind, who: [...new Set(who)].slice(0, MOST), place });
/** A plan without one friend; none left means no plan. */
export const planWithout = (p: Plan | null, who: string): Plan | null => { if (!p?.who.includes(who)) return p; const l = p.who.filter((x) => x !== who); return l.length ? { ...p, who: l } : null; };

/* ---------- Saying goodbye to a friend she made ---------- */
interface Known { friends: Record<string, number>; done: string[]; favour: { id: string; step: number; n: number } | null; plan: Plan | null; today: { date: string; wishes: string[]; done: string[]; n: Record<string, number> } }
/** Forget everything about a friend she made, because their id can be used again. */
export function forget<T extends Known>(s: T, id: string): Pick<Known, 'friends' | 'done' | 'favour' | 'plan' | 'today'> {
  if (!isPal(id)) return s; const { [id]: _, ...friends } = s.friends; const about = (k: string): boolean => k.split(/[:@]/).includes(id);
  return { friends, done: s.done.filter((d) => !about(d)), favour: s.favour && about(s.favour.id) ? null : s.favour, plan: planWithout(s.plan, id), today: { ...s.today, n: Object.fromEntries(Object.entries(s.today.n).filter(([k]) => !about(k))) } };
}

/* ---------- What a visitor says about her home ---------- */
export interface Thing { id: string; item: string; cat: string; styles: string[]; /** Color name of its main part. */ col: string; /** Put there lately. */ fresh: boolean }
export interface Room { things: Thing[]; wall: string; night: boolean; lamps: number; pet: string | null }
export interface Remark { pics: string[]; pose: string; /** The thing it is about. */ at?: string }
const STYLE_PIC: Record<string, string> = { quiet: 's-chic', paris: 'h-paris', midcentury: 'seat', coastal: 'boat', bleached: 'shell', loft: 'h-nyloft', farmhouse: 't-barn', deco: 's-avgem', soft: 's-cloud', cherry: 's-cherry', seventies: 'disco', palazzo: 's-lemon', thrifted: 't-yard', modern: 'star', pastel: 's-macaron', classic: 't-vase', boho: 'plant', cottage: 't-cottage', retro: 's-mx-record', beachy: 't-surf', luxurious: 'crown' };
const CAT_PIC: Record<string, string> = { rest: 'sofa', wall: 't-paint', small: 't-vase', light: 'lamp', green: 'plant', fun: 'music', bath: 'petfoam', kitchen: 'kt-cook', table: 'dining', rug: 's-mx-fabric', holiday: 'gift', party: 'x-balloons', out: 'terrace' };
export const COLOURS = ['black', 'white', 'grey', 'pink', 'red', 'brown', 'orange', 'yellow', 'green', 'blue', 'purple'] as const;
const most = (l: string[]): [string, number] => { const n = new Map<string, number>(); for (const x of l) n.set(x, (n.get(x) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0] ?? ['', 0]; };
/** Honest and kind: what is new, the style, the color, and what it is like to be there. */
export function remarks(r: Room, who: string, day: string): Remark[] {
  const out: Remark[] = []; const t = r.things; const h = hash(day + who); const pic = (c: string): string => CAT_PIC[c] ?? 'star';
  const fresh = t.filter((x) => x.fresh); if (fresh.length) { const f = fresh[h % fresh.length]!; out.push({ pics: ['fr-new', pic(f.cat), 'wow'], pose: 'cheer', at: f.id }); }
  if (t.length < 4) out.push({ pics: ['box', 'laugh'], pose: 'laugh' }, { pics: ['dance', 'home', 'thumbs'], pose: 'dance' });
  else {
    const styles = new Set(t.flatMap((x) => x.styles)); const [style, n] = most(t.flatMap((x) => x.styles)); if (n >= 3 && n / t.length > 0.35) out.push({ pics: [STYLE_PIC[style] ?? 'star', 'heart'], pose: 'cheer' }); else if (styles.size > 6) out.push({ pics: ['silly', 'plus', 'crown', 'heart'].filter((p) => p !== 'plus'), pose: 'laugh' });
    const [col, c] = most([...t.map((x) => x.col), r.wall, r.wall].filter(Boolean)); if (col && c >= 3) out.push({ pics: [`fr-c-${col}`, `fr-c-${col}`, col === 'grey' || col === 'black' ? 'shades' : 'heart'], pose: 'idle' });
    if (t.length > 34) out.push({ pics: ['eyes', 'wow', 'wow'], pose: 'laugh' });
  }
  if (r.night && !r.lamps) out.push({ pics: ['moon', 'lamp', 'question'], pose: 'idle' });
  const nice = t.filter((x) => !x.fresh && ['fun', 'green', 'wall', 'rest', 'small'].includes(x.cat)); if (nice.length) { const f = nice[(h >>> 5) % nice.length]!; out.push({ pics: [pic(f.cat), (h >>> 3) % 2 ? 'heart' : 'thumbs'], pose: 'idle', at: f.id }); }
  if (r.pet) out.push({ pics: [r.pet, 'heart', 'heart'], pose: 'cheer' });
  return out;
}
