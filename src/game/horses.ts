import data from '../data/horses.json';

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
export const PRINTS = ['plain', 'quilt', 'stripe', 'gingham', 'floral', 'desert', 'dots', 'tartan'] as const;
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
