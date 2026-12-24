import { fitLook, START, type Look } from './look';
import { fitOutfit, START_OUTFIT, type Outfit } from './outfit';
import type { RoomState, Season, TimeOfDay } from './types';

export const SAVE_VERSION = 3;
export const MAX_PEOPLE = 12;
export const MAX_OUTFITS = 12;
export const MAX_COVERS = 24;
export const MAX_FABRICS = 12;
export interface Pet { id: string; kind: 'cat' | 'dog'; name: string; col: number; wear: string[] }
export interface Someone { name: string; look: Look; pic: string; outfit: Outfit; saved: Outfit[] }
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
  /** Stars earned at work: they move her up in the tower. */
  work: number;
  /** Small pictures she made at work, newest last: magazine covers and fabric tiles. */
  covers: string[]; fabrics: string[];
}

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
export const newPerson = (look: Look = { ...START }): Someone => ({ name: '', look, pic: '', outfit: { ...START_OUTFIT }, saved: [] });
export const fresh = (): SaveFile => ({
  v: SAVE_VERSION, sound: true, music: true, made: false, cur: 0, people: [newPerson()], free: false, coins: 60, stars: 0,
  owned: [], done: [], rooms: {}, pets: [], place: 'home', time: 'day', season: 'summer', work: 0, covers: [], fabrics: [],
});

/** Each step lifts a save by one version. Never remove a step: old saves must always open. */
const STEPS: Record<number, (s: Raw) => Raw> = {
  // Version 1 described an earlier character whose parts no longer exist.
  1: (s) => ({ sound: s.sound }),
  // Version 3 added the world. Everything new has a starting value below.
  2: (s) => s,
};

const words = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : []);
const pics = (v: unknown, most: number): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.startsWith('data:image/') && x.length < 60000).slice(-most) : []);
const count = (v: unknown, or: number): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(999999, Math.floor(v)) : or);
const one = <T extends string>(v: unknown, of: readonly T[], or: T): T => (of.includes(v as T) ? (v as T) : or);
export const TIMES: readonly TimeOfDay[] = ['day', 'sunset', 'night'];
export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];
const SURF = ['wall', 'floor', 'window', 'curtain', 'door', 'mood'] as const;
function fitRooms(v: unknown): Record<string, RoomState> {
  const out: Record<string, RoomState> = {};
  if (isObj(v)) for (const [id, r] of Object.entries(v)) {
    if (!isObj(r) || !Array.isArray(r.items) || !SURF.every((k) => isObj(r[k]) && typeof (r[k] as Raw).id === 'string')) continue;
    const items = r.items.filter(isObj).filter((i) => typeof i.id === 'string' && typeof i.item === 'string' && ['x', 'y', 'z', 'rot', 'col'].every((k) => Number.isFinite(i[k])));
    out[id] = { ...(r as unknown as RoomState), items: items as unknown as RoomState['items'] };
  }
  return out;
}

export function openSave(text: string | null): SaveFile {
  const base = fresh();
  if (!text) return base;
  try {
    let raw: unknown = JSON.parse(text);
    if (!isObj(raw)) return base;
    let v = typeof raw.v === 'number' ? raw.v : 1;
    while (v < SAVE_VERSION && STEPS[v]) { raw = STEPS[v]!(raw as Raw); v++; }
    const r = raw as Raw;
    const people = (Array.isArray(r.people) ? r.people : []).filter(isObj).slice(0, MAX_PEOPLE).map((p): Someone => ({
      name: typeof p.name === 'string' ? p.name.slice(0, 16) : '', look: fitLook(p.look),
      pic: typeof p.pic === 'string' && p.pic.startsWith('data:image/') ? p.pic : '',
      outfit: fitOutfit(p.outfit), saved: (Array.isArray(p.saved) ? p.saved : []).slice(0, MAX_OUTFITS).map(fitOutfit),
    }));
    if (!people.length) people.push(base.people[0]!);
    const pets = (Array.isArray(r.pets) ? r.pets : []).filter(isObj).filter((p) => typeof p.id === 'string' && (p.kind === 'cat' || p.kind === 'dog'))
      .map((p): Pet => ({ id: p.id as string, kind: p.kind as Pet['kind'], name: typeof p.name === 'string' ? p.name.slice(0, 16) : '', col: count(p.col, 0), wear: words(p.wear) }));
    return {
      v: SAVE_VERSION, sound: r.sound !== false, music: r.music !== false, made: r.made === true, people,
      cur: typeof r.cur === 'number' && people[r.cur] ? r.cur : 0,
      free: r.free === true, coins: count(r.coins, base.coins), stars: count(r.stars, 0), owned: words(r.owned), done: words(r.done), rooms: fitRooms(r.rooms), pets,
      place: typeof r.place === 'string' ? r.place : base.place, time: one(r.time, TIMES, base.time), season: one(r.season, SEASONS, base.season),
      work: count(r.work, 0), covers: pics(r.covers, MAX_COVERS), fabrics: pics(r.fabrics, MAX_FABRICS),
    };
  } catch {
    return base;
  }
}
