import models from '../data/cars.json';
import type { SaveFile } from './save';

/** Her cars. Rules only: how they look is in `src/view/cars`, driving in `src/game/driving.ts`. */
export interface CarDef {
  id: string; name: string; price: number;
  /** Small picture, `c-<id>` in src/ui/art. */
  icon: string;
  kind: 'car' | 'scooter';
  /** Seats, hers included. */
  seats: number;
  /** Length, height and width in metres. */
  size: [number, number, number];
  /** The roof can fold away. */
  open?: true;
  /** How it drives: top speed in m/s, how fast it picks up, how tightly it turns (all gentle). */
  top: number; zip: number; turn: number;
  /** What the first one looks like. */
  look: Partial<CarLook>;
  /** One short line. */
  text: string;
}
export const FINISHES = ['gloss', 'metal', 'pearl', 'matte', 'glitter', 'chrome'] as const;
export const WHEELS = ['classic', 'spoke', 'star', 'flower', 'heart', 'disc', 'chunky', 'sport'] as const;
export const WRAPS = ['none', 'racing', 'side', 'flowers', 'hearts', 'checker', 'flames', 'clouds', 'leopard', 'gingham', 'stars', 'marble'] as const;
export const STICKERS = ['heart', 'star', 'daisy', 'cherry', 'bolt', 'moon', 'smile', 'rainbow', 'butterfly', 'lips', 'crown', 'cat', 'peace', 'music', 'sun', 'bow'] as const;
export const SEATS = ['leather', 'plush', 'gingham', 'leopard', 'velvet', 'floral', 'stripe', 'linen'] as const;
export const EXTRAS = ['none', 'rack', 'surfboard', 'skis', 'garland', 'tree', 'lights', 'tent', 'bow'] as const;
export const CHARMS = ['none', 'dice', 'disco', 'cherry', 'star', 'paw', 'flower', 'moon'] as const;
export const FACES = ['round', 'sleepy', 'lashes', 'cat', 'star'] as const;
export const HORNS = ['beep', 'toot', 'melody', 'duck', 'bell', 'french'] as const;
export const GLOWS = ['none', 'pink', 'blue', 'violet', 'gold', 'rainbow'] as const;
/** Where a sticker sits. */
export const SPOTS = ['hood', 'door', 'side', 'back'] as const;
export interface CarLook {
  /** Body, and the second color (roof, or the lower half). */
  a: string; b: string; finish: (typeof FINISHES)[number];
  wheel: (typeof WHEELS)[number]; rim: string;
  wrap: (typeof WRAPS)[number]; wrapCol: string;
  stickers: Partial<Record<(typeof SPOTS)[number], (typeof STICKERS)[number]>>;
  seat: (typeof SEATS)[number]; seatCol: string;
  extra: (typeof EXTRAS)[number]; charm: (typeof CHARMS)[number]; face: (typeof FACES)[number]; horn: (typeof HORNS)[number]; glow: (typeof GLOWS)[number];
  /** The license plate: its color, and up to 8 letters. What she types never leaves the device. */
  plateCol: string; plate: string;
  /** The roof is down. */
  down: boolean;
}
export interface Car { id: string; model: string; name: string; look: CarLook }
export const CARS = models as unknown as readonly CarDef[];
export const carDef = (model: string): CarDef => CARS.find((c) => c.id === model) ?? CARS[0]!;
export const MAX_CARS = 24;
export const PLAIN: CarLook = { a: '#ff8fb4', b: '#fff6ec', finish: 'gloss', wheel: 'classic', rim: '#f1eef6', wrap: 'none', wrapCol: '#ffffff', stickers: {}, seat: 'leather', seatCol: '#f0dcc6', extra: 'none', charm: 'none', face: 'round', horn: 'beep', glow: 'none', plateCol: '#fff6ec', plate: '', down: false };
export const lookOf = (model: string): CarLook => ({ ...PLAIN, ...carDef(model).look });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const pick = <T extends string>(v: unknown, of: readonly T[], or: T): T => (of.includes(v as T) ? (v as T) : or);
const col = (v: unknown, or: string): string => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : or);
export const plateText = (v: string): string => v.toUpperCase().replace(/[^A-Z0-9 ♥]/g, '').slice(0, 8);
export function fitCar(v: unknown): Car | null {
  if (!isObj(v) || typeof v.id !== 'string' || !/^car:\d+$/.test(v.id) || !CARS.some((c) => c.id === v.model)) return null; const base = lookOf(v.model as string); const l = isObj(v.look) ? v.look : {}; const s = isObj(l.stickers) ? l.stickers : {};
  return { id: v.id, model: v.model as string, name: typeof v.name === 'string' ? v.name.slice(0, 16) : '', look: {
    a: col(l.a, base.a), b: col(l.b, base.b), finish: pick(l.finish, FINISHES, base.finish), wheel: pick(l.wheel, WHEELS, base.wheel), rim: col(l.rim, base.rim), wrap: pick(l.wrap, WRAPS, base.wrap), wrapCol: col(l.wrapCol, base.wrapCol),
    stickers: Object.fromEntries(SPOTS.filter((k) => STICKERS.includes(s[k] as never)).map((k) => [k, s[k]])) as CarLook['stickers'], seat: pick(l.seat, SEATS, base.seat), seatCol: col(l.seatCol, base.seatCol), extra: pick(l.extra, EXTRAS, base.extra), charm: pick(l.charm, CHARMS, base.charm),
    face: pick(l.face, FACES, base.face), horn: pick(l.horn, HORNS, base.horn), glow: pick(l.glow, GLOWS, base.glow), plateCol: col(l.plateCol, base.plateCol), plate: typeof l.plate === 'string' ? plateText(l.plate) : '', down: !!carDef(v.model as string).open && l.down === true } };
}
export function fitCars(v: unknown): Car[] { const out: Car[] = []; for (const q of Array.isArray(v) ? v : []) { const c = fitCar(q); if (c && !out.some((o) => o.id === c.id) && out.length < MAX_CARS) out.push(c); } return out; }
export const nextCar = (l: readonly Car[]): string => `car:${Math.max(0, ...l.map((c) => Number(c.id.slice(4)))) + 1}`;
/** The one she drives now: `car` in the save, or else her first. */
export const myCar = (s: Pick<SaveFile, 'cars' | 'car'>): Car | null => s.cars.find((c) => c.id === s.car) ?? s.cars[0] ?? null;
/** Without what she typed, for the online save. */
export const unnamed = (c: Car): Car => ({ ...c, name: '', look: { ...c.look, plate: '' } });
/** What she typed, put back from what this device knows. */
export const renamedCars = (l: unknown, mine: readonly Car[]): Car[] => fitCars(l).map((c) => { const q = mine.find((m) => m.id === c.id && m.model === c.model); return q ? { ...c, name: q.name, look: { ...c.look, plate: q.look.plate } } : c; });
