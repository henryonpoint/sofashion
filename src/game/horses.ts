import data from '../data/horses.json';
import type { SaveFile } from './save';

/** Her horses. Rules only: how they look is in `src/view/horse`, how they step in `src/view/horse/gait.ts`. */
export interface Breed { id: string; name: string; price: number; size: number; /** Speeds in metres a second. */ walk: number; trot: number; canter: number; text: string }
export interface Coat { id: string; name: string; /** Body, dark parts (legs, nose), mane and tail. */ a: string; b: string; mane: string; points: number; belly: number; dapple?: number; roan?: number; patch?: number; seed?: number; spots?: number; nose: string; hoof: string; eye: string }
export const BREEDS = data.breeds as readonly Breed[];
export const COATS = data.coats as readonly Coat[];
/** Tints for mane and tail; the first, an empty one, is the horse's own. */
export const HAIR = data.hair as readonly string[];
export const RIBBONS = data.ribbons as readonly string[];
export const MARKS = ['none', 'star', 'stripe', 'blaze', 'snip', 'wide'] as const;
export const SOCKS = ['none', 'one', 'hind', 'two', 'low', 'four', 'high'] as const;
export const MANES = ['short', 'long', 'plaits', 'buttons', 'braid'] as const;
export const TAILS = ['short', 'long', 'braid'] as const;
/** Something in the mane and tail. */
export const TOUCHES = ['none', 'bow', 'flowers'] as const;
export const SADDLES = ['none', 'english', 'western'] as const;
export const PRINTS = ['plain', 'quilt', 'stripe', 'gingham', 'floral', 'suede', 'dots', 'tartan'] as const;
export const BRIDLES = ['none', 'halter', 'english', 'western'] as const;
export const OVERS = ['none', 'blanket', 'rug', 'garland'] as const;
export const LEATHERS = ['#6b3a22', '#a8683a', '#2e2428', '#f1e6d8', '#4a2f4a', '#7d2f36'] as const;
export interface HorseLook {
  breed: string; coat: string; mark: (typeof MARKS)[number]; socks: (typeof SOCKS)[number];
  mane: (typeof MANES)[number]; tail: (typeof TAILS)[number]; hair: string; touch: (typeof TOUCHES)[number]; ribbon: string;
  saddle: (typeof SADDLES)[number]; leather: string; bridle: (typeof BRIDLES)[number];
  pad: (typeof PRINTS)[number]; padA: string; padB: string;
  boots: string; bonnet: string; over: (typeof OVERS)[number]; overA: string; overB: string; overPrint: (typeof PRINTS)[number]; plate: boolean;
}
export const PLAIN: HorseLook = { breed: 'riding', coat: 'bay', mark: 'star', socks: 'hind', mane: 'long', tail: 'long', hair: '', touch: 'none', ribbon: '#e0405e', saddle: 'none', leather: '#6b3a22', bridle: 'none', pad: 'quilt', padA: '#fff6ec', padB: '#2f4a7a', boots: '', bonnet: '', over: 'none', overA: '#2f4a7a', overB: '#fff6ec', overPrint: 'tartan', plate: false };
export const breedOf = (id: string): Breed => BREEDS.find((b) => b.id === id) ?? BREEDS[0]!;
export const coatOf = (id: string): Coat => COATS.find((c) => c.id === id) ?? COATS[0]!;

/** One of hers. `love` grows with care and rides, up to 5 hearts, and never goes down. `dust` is what the last ride left on the coat, 0 to 1: something nice to brush off, never a worry. */
export interface Horse { id: string; name: string; look: HorseLook; love: number; dust: number }
export const MAX_HORSES = 4;
/** The gentle one at the stable. She may become hers for free, once they are friends. */
export const GENTLE: HorseLook = { ...PLAIN, breed: 'cob', coat: 'palomino', mark: 'star', socks: 'hind', mane: 'long', tail: 'long', bridle: 'halter', ribbon: '#3f7a5a' };
/** What she does for the gentle one before they are friends. Each once, in any order. */
export const CARE = ['brush', 'treat', 'wash', 'braid'] as const;
export type Care = (typeof CARE)[number];
export const befriended = (done: readonly string[]): number => CARE.filter((c) => done.includes(`horse:${c}`)).length;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const pick = <T extends string>(v: unknown, of: readonly T[], or: T): T => (of.includes(v as T) ? (v as T) : or);
const HEX = /^#[0-9a-f]{6}$/i; const col = (v: unknown, or: string): string => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : or); const maybe = (v: unknown): string => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : '');
const share = (v: unknown, most = 1): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(most, Math.max(0, v)) : 0);
export const fitLook = (v: unknown): HorseLook => { const l = isObj(v) ? v : {}; const P = PLAIN; return {
  breed: pick(l.breed, BREEDS.map((b) => b.id), P.breed), coat: pick(l.coat, COATS.map((c) => c.id), P.coat), mark: pick(l.mark, MARKS, P.mark), socks: pick(l.socks, SOCKS, P.socks), mane: pick(l.mane, MANES, P.mane), tail: pick(l.tail, TAILS, P.tail), hair: maybe(l.hair), touch: pick(l.touch, TOUCHES, P.touch), ribbon: col(l.ribbon, P.ribbon),
  saddle: pick(l.saddle, SADDLES, P.saddle), leather: col(l.leather, P.leather), bridle: pick(l.bridle, BRIDLES, P.bridle), pad: pick(l.pad, PRINTS, P.pad), padA: col(l.padA, P.padA), padB: col(l.padB, P.padB), boots: maybe(l.boots), bonnet: maybe(l.bonnet), over: pick(l.over, OVERS, P.over), overA: col(l.overA, P.overA), overB: col(l.overB, P.overB), overPrint: pick(l.overPrint, PRINTS, P.overPrint), plate: l.plate === true }; };
export function fitHorse(v: unknown): Horse | null { return isObj(v) && typeof v.id === 'string' && /^horse:\d+$/.test(v.id) ? { id: v.id, name: typeof v.name === 'string' ? v.name.slice(0, 16) : '', look: fitLook(v.look), love: Math.floor(share(v.love, 5)), dust: share(v.dust) } : null; }
export function fitHorses(v: unknown): Horse[] { const out: Horse[] = []; for (const q of Array.isArray(v) ? v : []) { const h = fitHorse(q); if (h && out.length < MAX_HORSES && !out.some((o) => o.id === h.id)) out.push(h); } return out; }
export const nextHorse = (l: readonly Horse[]): string => `horse:${Math.max(0, ...l.map((h) => Number(h.id.slice(6)))) + 1}`;
/** The one she rides now. */
export const myHorse = (s: Pick<SaveFile, 'horses' | 'horse'>): Horse | null => s.horses.find((h) => h.id === s.horse) ?? s.horses[0] ?? null;
/** Without what she typed, for the online save, and put back from what this device knows. */
export const namelessHorse = (h: Horse): Horse => ({ ...h, name: '' });
export const renamedHorses = (l: unknown, mine: readonly Horse[]): Horse[] => fitHorses(l).map((h) => ({ ...h, name: mine.find((m) => m.id === h.id)?.name ?? '' }));
/** Ready to ride: a saddle and a bridle on, and no rug under them. */
export const tacked = (l: HorseLook): HorseLook => { const saddle = l.saddle === 'none' ? 'english' : l.saddle; return { ...l, saddle, bridle: l.bridle === 'none' || l.bridle === 'halter' ? saddle : l.bridle, over: l.over === 'garland' ? 'garland' : 'none' }; };
/** Whole outfits for a horse; coat and breed stay as they are. */
export const HORSE_LOOKS: readonly { name: string; look: Partial<HorseLook> }[] = [
  { name: 'Classic', look: { mane: 'buttons', tail: 'long', touch: 'none', saddle: 'english', bridle: 'english', leather: '#6b3a22', pad: 'quilt', padA: '#fff6ec', padB: '#2f4a7a', boots: '', bonnet: '', over: 'none' } },
  { name: 'Navy show', look: { mane: 'buttons', tail: 'braid', touch: 'none', ribbon: '#2f4a7a', saddle: 'english', bridle: 'english', leather: '#2e2428', pad: 'quilt', padA: '#2f4a7a', padB: '#e9c98a', boots: '#2f4a7a', bonnet: '#2f4a7a', over: 'none' } },
  { name: 'Berry', look: { mane: 'long', tail: 'long', touch: 'bow', ribbon: '#7d2f4a', saddle: 'english', bridle: 'english', leather: '#6b3a22', pad: 'quilt', padA: '#7d2f4a', padB: '#f3b6c6', boots: '#7d2f4a', bonnet: '', over: 'none' } },
  { name: 'Suede ranch', look: { mane: 'long', tail: 'long', touch: 'none', saddle: 'western', bridle: 'western', leather: '#a8683a', pad: 'suede', padA: '#8a5a3c', padB: '#f3dcc0', boots: '', bonnet: '', over: 'none' } },
  { name: 'Meadow', look: { mane: 'plaits', tail: 'long', touch: 'flowers', ribbon: '#3f7a5a', saddle: 'western', bridle: 'western', leather: '#a8683a', pad: 'floral', padA: '#dfe8d2', padB: '#e59a86', boots: '', bonnet: '', over: 'garland' } },
  { name: 'Sage', look: { mane: 'braid', tail: 'braid', touch: 'none', ribbon: '#3f7a5a', saddle: 'english', bridle: 'english', leather: '#a8683a', pad: 'gingham', padA: '#fff6ec', padB: '#8fae8a', boots: '#8fae8a', bonnet: '#8fae8a', over: 'none' } },
  { name: 'Cozy', look: { saddle: 'none', bridle: 'halter', touch: 'none', over: 'rug', overA: '#7d2f36', overB: '#f3e2c8', overPrint: 'tartan', boots: '', bonnet: '' } },
  { name: 'Free', look: { saddle: 'none', bridle: 'none', mane: 'long', tail: 'long', touch: 'none', over: 'none', boots: '', bonnet: '' } }
];
