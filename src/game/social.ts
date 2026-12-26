import { fitLook, type Look } from './look';
import { fitOutfit, type Outfit } from './outfit';

/** Friends of her own making, calls, meeting up and parties. Everybody lives in the game: nothing here ever reaches a real person or leaves the device by itself. */
export const VIBES = ['sunny', 'dreamy', 'bold', 'cozy', 'funny', 'classy'] as const;
export type Vibe = typeof VIBES[number];
/** A friend she designed herself. `id` is like "pal-3" and works wherever a neighbour's id does. */
export interface Pal { id: string; name: string; look: Look; outfit: Outfit; vibe: Vibe }
export const MAX_PALS = 8;
export const isPal = (id: string): boolean => /^pal-\d+$/.test(id);
/** A name she typed stays on her device, so elsewhere there may be none. */
export const palName = (p: Pick<Pal, 'name'>): string => p.name || 'My friend';
export function nextPal(l: readonly Pal[]): string { return `pal-${Math.max(0, ...l.map((p) => +p.id.slice(4) || 0)) + 1}`; }

/** What was agreed on the phone. `meet`: they wait at `place`; `visit`: they come to her home; `party`: guests come to her home. One at a time. */
export interface Plan { kind: 'meet' | 'visit' | 'party'; who: string[]; place: string; theme?: string; food?: string[] }
export const MAX_GUESTS = 6;
/** Everyone she can call: whom she has met, and the friends she made. Closest first. */
export const friendsOf = (s: { friends: Record<string, number>; pals: readonly Pal[] }): string[] => [...new Set([...Object.keys(s.friends).filter((id) => !isPal(id) || s.pals.some((p) => p.id === id)), ...s.pals.map((p) => p.id)])].sort((a, b) => (s.friends[b] ?? 0) - (s.friends[a] ?? 0));

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const texts = (v: unknown, most: number): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && x.length < 60))].slice(0, most) : []);
export function fitPals(v: unknown): Pal[] {
  const out: Pal[] = []; for (const p of Array.isArray(v) ? v : []) if (isObj(p) && typeof p.id === 'string' && isPal(p.id) && !out.some((q) => q.id === p.id) && out.length < MAX_PALS) out.push({ id: p.id, name: typeof p.name === 'string' ? p.name.slice(0, 16) : '', look: fitLook(p.look), outfit: fitOutfit(p.outfit), vibe: VIBES.find((x) => x === p.vibe) ?? 'sunny' }); return out;
}
export function fitPlan(v: unknown): Plan | null {
  if (!isObj(v) || (v.kind !== 'meet' && v.kind !== 'visit' && v.kind !== 'party') || typeof v.place !== 'string') return null; const who = texts(v.who, MAX_GUESTS); if (!who.length) return null;
  return { kind: v.kind, who, place: v.place, ...(typeof v.theme === 'string' && { theme: v.theme }), ...(Array.isArray(v.food) && { food: texts(v.food, 12) }) };
}
