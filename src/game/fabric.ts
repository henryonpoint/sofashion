/** Fabric patterns: a small square tile that repeats without a seam. */
export const TILE = 192;
export type Shape = 'dot' | 'heart' | 'star' | 'flower' | 'stripe' | 'leaf' | 'cat' | 'cherry' | 'wave' | 'bow';
export const SHAPES: readonly Shape[] = ['heart', 'flower', 'dot', 'star', 'cat', 'cherry', 'leaf', 'bow', 'stripe', 'wave'];
export interface Stamp { s: Shape; x: number; y: number; c: string; k: number; r: number }
export const DYES = ['#ffffff', '#ffd3e4', '#ff5a92', '#e2475e', '#ff9d4d', '#ffd45e', '#8fdcb8', '#2f9c92', '#8fc9f7', '#3f6fd8', '#b79cf5', '#3b2350'] as const;
/** Everywhere a stamp has to be drawn so that what leaves one edge comes back in on the other. */
export function wraps(x: number, y: number, size: number): [number, number][] {
  const out: [number, number][] = []; for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) if (x + dx > -size && x + dx < TILE + size && y + dy > -size && y + dy < TILE + size) out.push([x + dx, y + dy]); return out;
}
/** One tap can stamp a pair or a whole ring, so a few taps already look designed. */
export function twins(p: { x: number; y: number }, mode: 1 | 2 | 4): { x: number; y: number }[] {
  const m = (v: number): number => ((v % TILE) + TILE) % TILE; const h = TILE / 2;
  if (mode === 1) return [{ x: m(p.x), y: m(p.y) }]; if (mode === 2) return [{ x: m(p.x), y: m(p.y) }, { x: m(p.x + h), y: m(p.y + h) }];
  return [{ x: m(p.x), y: m(p.y) }, { x: m(TILE - p.x), y: m(p.y) }, { x: m(p.x), y: m(TILE - p.y) }, { x: m(TILE - p.x), y: m(TILE - p.y) }];
}
