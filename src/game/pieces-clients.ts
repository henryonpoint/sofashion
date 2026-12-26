/** Neighbors who ask for furniture, how they like what she designed, and the names of collections. No three, no React. */
import type { PieceDraft, PieceKind } from './pieces';
import type { Finish } from './types';

export type Feel = 'cozy' | 'fancy' | 'natural' | 'playful' | 'calm' | 'round';
export const FEELS: readonly { id: Feel; name: string; pic: string }[] = [{ id: 'cozy', name: 'cozy', pic: 'ws-cozy' }, { id: 'fancy', name: 'fancy', pic: 'ws-fancy' }, { id: 'natural', name: 'natural', pic: 'ws-natural' }, { id: 'playful', name: 'playful', pic: 'ws-playful' }, { id: 'calm', name: 'calm', pic: 'ws-calm' }, { id: 'round', name: 'round and soft', pic: 'ws-round' }];
/** `at`: hue from, to. `s`, `v`: how strong and how bright it must be. */
export const TINTS: readonly { id: string; name: string; c: string; hue?: readonly [number, number]; pale?: true; wood?: true }[] = [{ id: 'green', name: 'green', c: '#6f9a5f', hue: [70, 172] }, { id: 'pink', name: 'pink', c: '#e79aa8', hue: [318, 372] }, { id: 'blue', name: 'blue', c: '#4d7fb8', hue: [172, 252] }, { id: 'red', name: 'red', c: '#a8263a', hue: [335, 374] }, { id: 'rust', name: 'rust orange', c: '#d4693a', hue: [10, 34] }, { id: 'gold', name: 'golden yellow', c: '#e2ab3e', hue: [34, 62] }, { id: 'cream', name: 'creamy white', c: '#f7efe0', pale: true }, { id: 'wood', name: 'warm wood', c: '#a76f42', wood: true }];
const FOR: readonly { name: string; pic: string; kinds: string }[] = [
  { name: 'for reading', pic: 'ws-read', kinds: 'armchair sofa lamp shelf stool' }, { name: 'for having guests', pic: 'ws-guests', kinds: 'sofa table chair coffee cabinet' }, { name: 'for long naps', pic: 'ws-nap', kinds: 'bed sofa rug lamp' }, { name: 'for big breakfasts', pic: 'ws-meal', kinds: 'table chair stool cabinet' }, { name: 'for lots of plants', pic: 'ws-show', kinds: 'shelf stool cabinet coffee' }, { name: 'for playing records', pic: 'ws-song', kinds: 'cabinet armchair rug lamp coffee shelf' }, { name: 'for getting ready', pic: 'mirror', kinds: 'mirror stool lamp' }];
export interface Wish { n: number; kind: PieceKind; tint: string; feel: Feel; use: number; /** For the person: what they look like. */ seed: number }
const mix = (n: number): number => { let t = (n + 0x6d2b79f5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** What the n-th client asks for. Always the same for the same n, and never the same sort of thing twice in a row. */
export function wishOf(n: number): Wish {
  const r = (k: number): number => mix(n * 131 + k * 17 + 3); const u = n === 0 ? 0 : (n * 3 + Math.floor(r(1) * 2)) % FOR.length; const l = FOR[u]!.kinds.split(' ') as PieceKind[]; const kind = n === 0 ? 'armchair' : l[(Math.floor(r(2) * l.length) + n) % l.length]!;
  const soft = ['sofa', 'armchair', 'chair', 'bed', 'stool', 'rug'].includes(kind); const feels: Feel[] = soft ? ['cozy', 'fancy', 'playful', 'calm', 'round'] : ['fancy', 'natural', 'playful', 'calm', 'round']; const tints = TINTS.filter((t) => (soft ? !t.wood : t.id !== 'red'));
  return { n, kind, tint: n === 0 ? 'green' : tints[Math.floor(r(3) * tints.length)]!.id, feel: n === 0 ? 'cozy' : feels[Math.floor(r(4) * feels.length)]!, use: u, seed: Math.floor(r(5) * 1e6) };
}
export const useOf = (w: Wish): { name: string; pic: string } => FOR[w.use]!;
const NAMES: Record<PieceKind, string> = { sofa: 'sofa', armchair: 'armchair', chair: 'chair', table: 'dining table', coffee: 'coffee table', bed: 'bed', cabinet: 'cabinet', shelf: 'shelf', lamp: 'lamp', stool: 'stool or bench', rug: 'rug', mirror: 'mirror' };
/** "Something cozy and green: an armchair for reading". */
export const inWords = (w: Wish): string => `${/^[aeiou]/.test(NAMES[w.kind]) ? 'An' : 'A'} ${NAMES[w.kind]} ${useOf(w).name}, ${FEELS.find((f) => f.id === w.feel)!.name} and ${TINTS.find((t) => t.id === w.tint)!.name}`;

function hsv(c: string): [number, number, number] { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as [number, number, number]; const v = Math.max(r, g, b); const d = v - Math.min(r, g, b); const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, v ? d / v : 0, v]; }
/** The parts that show most have this color somewhere. */
export function hasTint(p: PieceDraft, id: string): boolean {
  const t = TINTS.find((q) => q.id === id); if (!t) return false; const parts = p.dye.slice(0, p.kind === 'mirror' ? 1 : p.kind === 'chair' || p.kind === 'bed' || p.kind === 'rug' ? 3 : 2);
  if (t.wood) return parts.some((q) => q.f === 'wood'); return parts.flatMap((q) => [q.c!, ...(q.c2 ? [q.c2] : [])]).some((c) => { const [h, s, v] = hsv(c); if (t.pale) return s < 0.22 && v > 0.84; const [a, b] = t.hue!; return s > 0.16 && v > 0.15 && ((h >= a && h <= b) || (h + 360 >= a && h + 360 <= b)); });
}
const SOFT: readonly string[] = ['boucle', 'plush', 'velvet']; const PRINT: readonly (Finish | string)[] = ['stripe', 'gingham', 'floral', 'leopard', 'checker', 'dots', 'plaid', 'zebra', 'cabana', 'houndstooth'];
/** What a design feels like. A design can be several things at once. */
export function feelsOf(p: PieceDraft): Set<Feel> {
  const s = new Set<Feel>(); const v = Object.values(p.o); const has = (l: string): boolean => l.split(' ').some((q) => v.includes(q)); const f = p.dye.slice(0, 2).map((q) => q.f ?? 'plain'); const any = (l: readonly string[]): boolean => f.some((q) => l.includes(q)); const all = p.dye.map((q) => q.f ?? 'plain');
  if (any(SOFT) || has('puffy fluffy quilt pair ball throw skirt rolls')) s.add('cozy'); if (any(['velvet', 'marble', 'damask', 'metal']) || has('tuft channel fringe rays crown bow scallop camel turned tulip urn canopy line ring medal pleat')) s.add('fancy');
  if (all.some((q) => q === 'wood' || q === 'cane' || q === 'linen' || q === 'travertine') || has('cane woven slats')) s.add('natural'); if (f.some((q) => PRINT.includes(q) || q.startsWith('mine-')) || has('ball balls wave scallop flower cloud shapes arcs check mushroom wire twist') || new Set(p.dye.slice(0, 3).map((q) => Math.round(hsv(q.c!)[0] / 40))).size > 2) s.add('playful');
  if (!f.some((q) => PRINT.includes(q)) && p.dye.slice(0, 2).every((q) => hsv(q.c!)[1] < 0.45) && !has('fringe rays crown bow tuft canopy')) s.add('calm'); if (has('curved wrap round oval pill pebble bean cloud flower pouf globe dome arch bun ball balls pedestal tulip drum shell mushroom soft puffy')) s.add('round');
  return s;
}
/** How much a client loves it: 1 to 3 hearts, never none. */
export function judge(p: PieceDraft, w: Wish): { hearts: 1 | 2 | 3; tint: boolean; feel: boolean; coins: number } { const tint = hasTint(p, w.tint); const feel = feelsOf(p).has(w.feel); const hearts = (1 + +tint + +feel) as 1 | 2 | 3; return { hearts, tint, feel, coins: [0, 8, 14, 20][hearts]! }; }

export const COLLECTIONS: readonly string[] = ['Sunday morning', 'Garden party', 'Golden hour', 'City weekend', 'By the sea', 'Midnight tea', 'First snow', 'Peach season'];
/** Clients she has helped, and shows she has given, are counted in the list of done things. */
export const served = (done: readonly string[]): number => done.filter((d) => d.startsWith('ws:c')).length;
export const showKey = (ids: readonly string[]): string => `ws:l:${[...ids].sort().join('+')}`;
