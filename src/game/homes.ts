import type { SaveFile } from './save';
import type { RoomDef } from './types';

/** Every home she can have, in the order of the pictures. Bought once with `home:<id>`, and kept for good. */
export interface HomeDef { id: string; name: string; price: number; icon: string; /** Its door in the street, on the beach in the countryside or in the neighborhood. */ door: string; /** Where she steps out, if that is another door than the one in town. */ out?: string; /** Never for sale: it comes with being a sister of Starlight House. */ sisters?: true }
export const HOMES: readonly HomeDef[] = [
  { id: 'home', name: 'Apartment', price: 0, icon: 'h-home', door: 'street.home' },
  { id: 'dorm', name: 'Dorm room', price: 0, icon: 'h-dorm', door: 'street.dorm', out: 'campus.dorm' },
  { id: 'loft', name: 'Loft', price: 150, icon: 'h-loft', door: 'street.home' },
  { id: 'cottage', name: 'Cottage', price: 250, icon: 'h-cottage', door: 'country.house' },
  { id: 'penthouse', name: 'Penthouse', price: 400, icon: 'h-penthouse', door: 'street.home' },
  { id: 'beachhouse', name: 'Beach house', price: 400, icon: 'h-beach', door: 'beach.house' },
  { id: 'nyloft', name: 'New York loft', price: 500, icon: 'h-nyloft', door: 'street.home' },
  { id: 'bungalow', name: 'Bungalow', price: 600, icon: 'h-bungalow', door: 'neighborhood.bungalow' },
  { id: 'family', name: 'Family house', price: 800, icon: 'h-family', door: 'neighborhood.family' },
  { id: 'greenhouse', name: 'Greenhouse', price: 60, icon: 'h-greenhouse', door: 'country.house' },
  { id: 'tokyo', name: 'Tokyo flat', price: 110, icon: 'h-tokyo', door: 'street.home' },
  { id: 'paris', name: 'Paris apartment', price: 450, icon: 'h-paris', door: 'fr-quarter.home' },
  { id: 'brownstone', name: 'Brownstone', price: 550, icon: 'h-brownstone', door: 'street.home' },
  { id: 'houseboat', name: 'Houseboat', price: 180, icon: 'h-houseboat', door: 'beach.house' },
  { id: 'cabin', name: 'Cabin in the snow', price: 300, icon: 'h-cabin', door: 'country.house' },
  { id: 'villa', name: 'Villa by the sea', price: 700, icon: 'h-villa', door: 'beach.house' },
  { id: 'champs', name: 'Grand apartment', price: 350, icon: 'h-champs', door: 'fr-champs.home' },
  { id: 'versailles', name: 'Palace wing', price: 900, icon: 'h-versailles', door: 'fr-versailles.home' },
  { id: 'starlight', name: 'Starlight room', price: 0, icon: 'h-starlight', door: 'sorority.room', sisters: true },
  { id: 'it-villa', name: 'White villa', price: 750, icon: 'h-riviera', door: 'it-village.home' },
  { id: 'as-sky', name: 'Harbor apartment', price: 500, icon: 'h-as-sky', door: 'as-harbor.home' },
  { id: 'as-house', name: 'Garden house', price: 650, icon: 'h-as-house', door: 'as-garden.home' },
  { id: 'mt-house', name: 'Mountain house', price: 700, icon: 'h-mt-house', door: 'mt-village.home' },
];
/** Homes got new furniture to move in with. Where she lived before that, untouched rooms and unopened boxes stay as they were. The dorm has two earlier versions: `cozy:dorm` marks the second. */
export const livedIn = (id: string, done: readonly string[]): boolean => done.includes(`moved:${id}`) && !done.includes(`new:${id}`);
export const asBefore = (r: RoomDef, id: string, done: readonly string[], before: Record<string, Pick<RoomDef, 'start' | 'boxes'>>): RoomDef => { const b = livedIn(id, done) ? (done.includes(`cozy:${id}`) ? before[`${r.id}-cozy`] : undefined) ?? before[r.id] : undefined; return b ? { ...r, ...b } : r; };
export const homeKey = (id: string): string => `home:${id}`;
export const isMine = (h: HomeDef, s: Pick<SaveFile, 'free' | 'owned'>): boolean => (h.price === 0 && !h.sisters) || s.free || s.owned.includes(homeKey(h.id));
/** Homes she can walk into now. The apartment and the dorm room are always among them. */
export const myHomes = (s: Pick<SaveFile, 'free' | 'owned'>): HomeDef[] => HOMES.filter((h) => isMine(h, s));
/** The homes behind one door outside: with more than one of them she picks. */
export const behind = (door: string, s: Pick<SaveFile, 'free' | 'owned'>): HomeDef[] => myHomes(s).filter((h) => h.door === door);
/** The homes in the chooser stand in seven groups: in the city, by the water, in the country, in France, in Italy, in Lantern Bay, and in Montana. */
export const GROUPS = ['city', 'water', 'country', 'france', 'italy', 'asia', 'montana'] as const;
export type HomeGroup = (typeof GROUPS)[number];
export const groupOf = (door: string): HomeGroup => (door.startsWith('fr-') ? 'france' : door.startsWith('it-') ? 'italy' : door.startsWith('as-') ? 'asia' : door.startsWith('mt-') ? 'montana' : door.startsWith('street') || door.startsWith('sorority') ? 'city' : door.startsWith('beach') ? 'water' : 'country');
/** France is a plane ride away: its places start with `fr-`, and some homes have their door there. */
export const inFrance = (id: string): boolean => regionOf(id) === 'france';
/** Which part of the world a place, or the door of a home, is in. A plane flies between them. */
export type Region = 'home' | 'france' | 'italy' | 'asia' | 'montana';
export function regionOf(id: string): Region { const d = HOMES.find((h) => h.id === id)?.door ?? id; return d.startsWith('fr-') ? 'france' : d.startsWith('it-') ? 'italy' : d.startsWith('as-') ? 'asia' : d.startsWith('mt-') ? 'montana' : 'home'; }
