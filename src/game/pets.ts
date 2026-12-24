import data from '../data/pets.json';

export type PetKind = 'cat' | 'dog';
/** `wear` holds "id:colour". `along` pets come with her; the others stay home. */
export interface Pet { id: string; kind: PetKind; name: string; col: number; wear: string[]; ear: number; tail: number; along: boolean }
export interface Coat { id: string; a: string; b?: string; c?: string; light: string; eye: string; nose: string; patch?: number[]; belly?: number; muzzle?: number; socks?: number; blaze?: number; stripe?: number; points?: number; saddle?: number; mask?: number; brow?: number; earc?: number; tip?: number; seed?: number }
export interface Wear { id: string; name: string; at: 'neck' | 'head' | 'eyes' | 'body'; price: number; cols: string[][] }

export const MAX_PETS = data.max; export const MAX_ALONG = data.along; export const PET_NAMES = data.names;
export const KINDS: Record<PetKind, { ears: string[]; tails: string[]; coats: Coat[] }> = { cat: data.cat, dog: data.dog };
export const WEAR = data.wear as Wear[];
const wearById = new Map(WEAR.map((w) => [w.id, w]));
export const splitWear = (s: string): [Wear, number] | null => { const [id = '', c = '0'] = s.split(':'); const w = wearById.get(id); const n = Number(c); return w && Number.isInteger(n) && w.cols[n] ? [w, n] : null; };
/** The first pet is a gift. */
export const petPrice = (have: number): number => (have ? data.price : 0);

const at = (v: unknown, n: number): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < n ? v : 0);
/** Make a stored pet safe to draw. Older saves had no ears, tail or `along`. */
export function fitPet(v: unknown): Pet | null {
  if (typeof v !== 'object' || v === null) return null; const p = v as Record<string, unknown>;
  if (typeof p.id !== 'string' || !p.id || (p.kind !== 'cat' && p.kind !== 'dog')) return null; const k = KINDS[p.kind];
  let wear: string[] = []; if (Array.isArray(p.wear)) for (const w of p.wear) if (typeof w === 'string' && splitWear(w)) wear = putOn(wear, w);
  return { id: p.id, kind: p.kind, name: typeof p.name === 'string' ? p.name.slice(0, 16) : '', col: at(p.col, k.coats.length), wear, ear: at(p.ear, k.ears.length), tail: at(p.tail, k.tails.length), along: p.along !== false };
}
export function fitPets(v: unknown): Pet[] {
  const seen = new Set<string>(); let along = 0; const out: Pet[] = [];
  for (const x of Array.isArray(v) ? v : []) { const p = fitPet(x); if (!p || seen.has(p.id) || out.length >= MAX_PETS) continue; seen.add(p.id); if (p.along && ++along > MAX_ALONG) p.along = false; out.push(p); }
  return out;
}
/** Put one thing on. Only one thing fits in each spot; the same thing in the same colour comes off again. */
export function putOn(list: readonly string[], item: string): string[] {
  const w = splitWear(item); if (!w) return [...list]; if (list.includes(item)) return list.filter((x) => x !== item);
  return [...list.filter((x) => splitWear(x)?.[0].at !== w[0].at), item];
}
/** Choose who comes along. The longest-serving companion stays home when there are too many. */
export function takeAlong(pets: readonly Pet[], id: string, on: boolean): Pet[] {
  const n = pets.map((p) => (p.id === id ? { ...p, along: on } : p)); const out = n.filter((p) => p.along && p.id !== id);
  if (on && out.length >= MAX_ALONG) { const drop = out[0]!.id; return n.map((p) => (p.id === drop ? { ...p, along: false } : p)); }
  return n;
}
