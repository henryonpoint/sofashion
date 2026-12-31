import { fitWorks, type Works } from './works';
import { fitWild, type WildAlbum } from './wild';
import { fitLoans, newLoans, type Loans } from './loans';
import { fitPaintings, noPaintings } from './painting';
import { MAX_LIKED, MAX_RECENT } from './catalog';
import { emptyGarden, fitGarden, type Garden } from './farm';
import { keepThanks, MAX_THANKS } from './clinic';
import { fitDesigns, keepDesigns, type Design } from './design';
import { fitPieces, keepPieces, swept, type Piece } from './pieces';
import { fitCars, type Car } from './cars';
import { fitHorses, type Horse } from './horses';
import { fitCompany, type Company } from './company';
import { fitDesk, newDesk, type Desk as BossDesk } from './boss';
import { fitJournal, type JournalPage } from './journal';
import { fitMenu, type Creation } from './menu';
import { fitUni, newUni, type Uni } from './campus';
import { fitMixes, type Mix } from './mixes';
import { fitPals, fitPlan, type Pal, type Plan } from './social';
import { FIRST, fitCooked, fitErrand, fitPantry, type Errand, type Pantry } from './pantry';
import { fitLook, START, type Look } from './look';
import { firstOutfit, fitOutfit, START_OUTFIT, type Outfit } from './outfit';
import { fitPets, type Pet } from './pets';
import { fitChoice, fitPlaced } from './restyle';
import type { RoomState, Season, SurfaceChoice, TimeOfDay, Today } from './types';

export const SAVE_VERSION = 5;
export const MAX_PEOPLE = 12;
export const MAX_OUTFITS = 12;
export const MAX_PHOTOS = 12;
export type { Pet };
export const MAX_COVERS = 24;
export const MAX_FABRICS = 12;
/** `own`: what she had on before she put on work clothes from a locker, so it comes back exactly. */
export interface Someone { name: string; look: Look; pic: string; outfit: Outfit; saved: Outfit[]; own?: Outfit }
/** `cur` is the person being played. `made` is false until the first person is finished. */
export interface SaveFile {
  v: number; sound: boolean; music: boolean; made: boolean; cur: number; people: Someone[];
  /** Free Play: everything is open and costs nothing. */
  free: boolean;
  coins: number; stars: number;
  /** Things bought: clothes, furniture and homes, by id. */
  owned: string[];
  /** Secrets, finished favours and other one-time things. */
  done: string[];
  /** Rooms she has decorated, by room id. */
  rooms: Record<string, RoomState>;
  pets: Pet[];
  place: string; time: TimeOfDay; season: Season;
  /** Friend points by neighbour. */
  friends: Record<string, number>;
  /** The favour she is doing now. */
  favour: { id: string; step: number; n: number } | null;
  today: Today;
  /** Small pictures she took. */
  album: string[];
  /** Stars earned at work: they move her up in the tower. */
  work: number;
  /** Patients she has looked after at the hospital: they move her up there. */
  doctor: number;
  /** Tables she has cooked for as head chef. */
  chef: number;
  /** Sets she has played as the DJ of the club. */
  sets: number;
  /** Tracks she made herself for the club, 6 at most. */
  mixes: Mix[];
  /** Her raked gravel in the garden valley, one short line (src/world/asia/garden/pattern.ts reads it). */
  sand: string;
  /** Her time at the university. */
  uni: Uni;
  /** Pictures of what came out of her classes, for the Old Hall. */
  /** Pictures of the animals of Bison valley. */ wild: WildAlbum;
  works: Works; /** The ones she took home in a frame. They stay as they were, also when she takes the class again. */ framed: Works;
  /** Picture books from the library that are at her home, and her library card. */
  loans: Loans;
  /** Her signature dishes, 12 at most. */
  menu: Creation[];
  /** Which chef's jacket she wears in her kitchen. */
  whites: number;
  /** Thank-you cards from patients: small pictures, newest last. */
  thanks: string[];
  /** The corporation she runs, once she has founded it. */
  company: Company | null;
  /** Which way her portrait at the office is painted. */
  portrait: number;
  /** What she has decided there and what came of it. */
  boss: BossDesk;
  /** Small pictures she made at work, newest last: magazine covers and fabric tiles. */
  covers: string[]; fabrics: string[];
  /** Her own paintings from the art shop, six places; '' is an empty one. */
  paintings: string[];
  /** Furniture with a heart, and what she used last. */
  liked: string[]; recent: string[];
  /** Clothes she designed herself. Everyone she plays may wear them. */
  designs: Design[];
  /** Furniture she designed in the studio. */
  pieces: Piece[];
  /** What grows in the cottage garden. */
  garden: Garden;
  /** Her sticker journal from the book shop. */
  journal: JournalPage[];
  /** Food at home, in portions; how often she has made each dish; and the shopping run she is on. */
  pantry: Pantry; cooked: Record<string, number>; errand: Errand | null;
  /** Friends she designed, what is agreed with friends right now, and how many parties of each theme there were. */
  pals: Pal[]; plan: Plan | null; parties: Record<string, number>;
  /** Her cars, and the one she drives now. */
  cars: Car[]; car: string;
  /** Her horses, and the one she rides now. */
  horses: Horse[]; horse: string;
}

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
export const newPerson = (look: Look = { ...START }): Someone => ({ name: '', look, pic: '', outfit: { ...START_OUTFIT }, saved: [] });
/** A new game starts with both free homes in their newest furniture (see game/homes.ts). */
const BEGIN = ['new:home', 'new:dorm'];
export const fresh = (): SaveFile => ({
  v: SAVE_VERSION, sound: true, music: true, made: false, cur: 0, people: [newPerson()], free: false, coins: 60, stars: 0,
  owned: [], done: [...BEGIN], rooms: {}, pets: [], place: 'home', time: 'day', season: 'summer', work: 0, doctor: 0, chef: 0, sets: 0, mixes: [], sand: '', uni: newUni(), wild: {}, works: {}, framed: {}, loans: newLoans(), menu: [], whites: 0, thanks: [], company: null, boss: newDesk(), portrait: 0, covers: [], fabrics: [], paintings: noPaintings(), liked: [], recent: [],
  designs: [], pieces: [], garden: emptyGarden(), journal: [], pantry: { ...FIRST }, cooked: {}, errand: null, pals: [], plan: null, parties: {}, cars: [], car: '', horses: [], horse: '', friends: {}, favour: null, today: { date: '', wishes: [], done: [], n: {} }, album: [],
});

const same = (a: Outfit, b: Outfit): boolean => Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, w]) => { const q = b[k as keyof Outfit]; return q?.id === w.id && q.col === w.col; });
/** Each step lifts a save by one version. Never remove a step: old saves must always open. */
const STEPS: Record<number, (s: Raw) => Raw> = {
  // Version 1 described an earlier character whose parts no longer exist.
  1: (s) => ({ sound: s.sound }),
  // Version 3 added the world. Everything new has a starting value below.
  2: (s) => s,
  // Version 4 dressed her in real clothes everywhere. Anyone who never changed keeps the colors chosen for the hoodie, jeans and shoes.
  3: (s) => ({ ...s, people: Array.isArray(s.people) ? s.people.map((p: unknown) => (isObj(p) && same(fitOutfit(p.outfit), START_OUTFIT) ? { ...p, outfit: firstOutfit(fitLook(p.look)) } : p)) : s.people }),
  // Version 5 made her one-room home the dorm room, with everything in it, and gave her a new apartment. Saves from before that room was cozy have no `new:home`.
  4: (s) => {
    const old = words(s.done); if (!isObj(s.rooms) && !Array.isArray(s.done)) return { ...s, done: [...BEGIN] };
    const { home, ...rooms } = isObj(s.rooms) ? s.rooms : {}; const at = typeof s.place === 'string' ? s.place : 'home';
    return { ...s, rooms: home ? { ...rooms, dorm: home } : rooms, place: at.split('.')[0] === 'home' ? 'dorm' : at, done: [...old.filter((d) => d !== 'new:home' && d !== 'moved:home'), 'moved:dorm', ...(old.includes('new:home') ? ['cozy:dorm'] : [])] };
  },
};

const words = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : []);
const pics = (v: unknown, most: number): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.startsWith('data:image/') && x.length < 60000).slice(-most) : []);
const count = (v: unknown, or: number): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(999999, Math.floor(v)) : or);
const counts = (v: unknown): Record<string, number> => (isObj(v) ? Object.fromEntries(Object.entries(v).filter(([, n]) => typeof n === 'number' && Number.isFinite(n) && n >= 0).map(([k, n]) => [k, count(n, 0)])) : {});
const one = <T extends string>(v: unknown, of: readonly T[], or: T): T => (of.includes(v as T) ? (v as T) : or);
export const TIMES: readonly TimeOfDay[] = ['day', 'sunset', 'night'];
export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];
const SURF = ['wall', 'floor', 'window', 'curtain', 'door', 'mood'] as const;
function fitRooms(v: unknown): Record<string, RoomState> {
  const out: Record<string, RoomState> = {};
  if (isObj(v)) for (const [id, r] of Object.entries(v)) {
    if (!isObj(r) || !Array.isArray(r.items) || !SURF.every((k) => isObj(r[k]) && typeof (r[k] as Raw).id === 'string')) continue;
    const items = r.items.filter(isObj).filter((i) => typeof i.id === 'string' && typeof i.item === 'string' && ['x', 'y', 'z', 'rot', 'col'].every((k) => Number.isFinite(i[k])));
    out[id] = { ...(r as unknown as RoomState), ...Object.fromEntries(SURF.map((k) => [k, fitChoice(r[k] as unknown as SurfaceChoice)])), items: (items as unknown as RoomState['items']).map(fitPlaced) };
    const z = r.size; if (!(Array.isArray(z) && z.length === 2 && z.every((n) => Number.isFinite(n) && n > 1 && n < 20))) delete out[id]!.size;
  }
  return out;
}

export function openSave(text: string | null): SaveFile {
  const base = fresh(); keepDesigns([]); keepPieces([]); keepThanks([]);
  if (!text) return base;
  try {
    let raw: unknown = JSON.parse(text);
    if (!isObj(raw)) return base;
    let v = typeof raw.v === 'number' ? raw.v : 1;
    while (v < SAVE_VERSION && STEPS[v]) { raw = STEPS[v]!(raw as Raw); v++; }
    const r = raw as Raw;
    const designs = fitDesigns(r.designs); keepDesigns(designs); // before the outfits, which may use them
    const rooms = fitRooms(r.rooms); const pieces = swept(fitPieces(r.pieces), rooms); keepPieces(pieces);
    const people = (Array.isArray(r.people) ? r.people : []).filter(isObj).slice(0, MAX_PEOPLE).map((p): Someone => ({
      name: typeof p.name === 'string' ? p.name.slice(0, 16) : '', look: fitLook(p.look),
      pic: typeof p.pic === 'string' && p.pic.startsWith('data:image/') ? p.pic : '',
      outfit: fitOutfit(p.outfit), saved: (Array.isArray(p.saved) ? p.saved : []).slice(0, MAX_OUTFITS).map(fitOutfit),
      ...(isObj(p.own) ? { own: fitOutfit(p.own) } : {}),
    }));
    if (!people.length) people.push(base.people[0]!);
    const pets = fitPets(r.pets); const thanks = pics(r.thanks, MAX_THANKS); keepThanks(thanks);
    return {
      cars: fitCars(r.cars), car: typeof r.car === 'string' ? r.car : '', horses: fitHorses(r.horses), horse: typeof r.horse === 'string' ? r.horse : '', v: SAVE_VERSION, sound: r.sound !== false, music: r.music !== false, made: r.made === true, people,
      cur: typeof r.cur === 'number' && people[r.cur] ? r.cur : 0,
      free: r.free === true, coins: count(r.coins, base.coins), stars: count(r.stars, 0), owned: words(r.owned), done: words(r.done), rooms, pets,
      place: typeof r.place === 'string' ? r.place : base.place, time: one(r.time, TIMES, base.time), season: one(r.season, SEASONS, base.season),
      friends: counts(r.friends), favour: isObj(r.favour) && typeof r.favour.id === 'string' ? { id: r.favour.id, step: count(r.favour.step, 0), n: count(r.favour.n, 0) } : null,
      today: isObj(r.today) && typeof r.today.date === 'string' ? { date: r.today.date, wishes: words(r.today.wishes), done: words(r.today.done), n: counts(r.today.n) } : base.today,
      album: words(r.album).filter((p) => p.startsWith('data:image/')).slice(-MAX_PHOTOS),
      work: count(r.work, 0), doctor: count(r.doctor, 0), chef: count(r.chef, 0), sets: count(r.sets, 0), mixes: fitMixes(r.mixes), sand: typeof r.sand === 'string' && r.sand.length <= 1200 ? r.sand : '', uni: fitUni(r.uni), wild: fitWild(r.wild), works: fitWorks(r.works), framed: fitWorks(r.framed), loans: fitLoans(r.loans), menu: fitMenu(r.menu), whites: count(r.whites, 0), thanks, company: fitCompany(r.company), boss: fitDesk(r.boss), portrait: count(r.portrait, 0), covers: pics(r.covers, MAX_COVERS), fabrics: pics(r.fabrics, MAX_FABRICS), paintings: fitPaintings(r.paintings), liked: words(r.liked).slice(0, MAX_LIKED), recent: words(r.recent).slice(0, MAX_RECENT), designs, pieces, garden: fitGarden(r.garden), journal: fitJournal(r.journal), pantry: fitPantry(r.pantry), cooked: fitCooked(r.cooked), errand: fitErrand(r.errand), pals: fitPals(r.pals), plan: fitPlan(r.plan), parties: counts(r.parties),
    };
  } catch {
    return base;
  }
}
