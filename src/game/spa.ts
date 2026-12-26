/** The mask bar of the spa: what goes into the bowl, and how much of a face is covered. Places on the face are in the head's own units: x to the side, y up, eyes near -0.02. */
export const STUFF = [{ id: 'avocado', name: 'Avocado', c: '#a9c97a' }, { id: 'honey', name: 'Honey', c: '#f3c35f' }, { id: 'berry', name: 'Berry', c: '#e58fb0' }, { id: 'sea', name: 'Sea clay', c: '#8fc6cf' }, { id: 'lavender', name: 'Lavender', c: '#b9a2e6' }, { id: 'cocoa', name: 'Cocoa', c: '#8a5a44' }] as const;
export const CREAM = '#fbf3e4';
export const HOLES: [x: number, y: number, rx: number, ry: number][] = [[-0.0775, -0.022, 0.05, 0.036], [0.0775, -0.022, 0.05, 0.036], [0, -0.097, 0.04, 0.02]];
export const OVAL: [x: number, y: number, rx: number, ry: number] = [0, -0.03, 0.142, 0.142];
const within = ([x, y, rx, ry]: readonly number[], u: number, v: number): boolean => ((u - x!) / rx!) ** 2 + ((v - y!) / ry!) ** 2 < 1;
export const onFace = (x: number, y: number): boolean => within(OVAL, x, y) && !HOLES.some((h) => within(h, x, y));
/** Remembers where cream has been spread. */
export class Cover {
  private cells: [number, number, boolean][] = []; private n = 0;
  constructor(step = 0.014) { for (let x = -0.15; x < 0.15; x += step) for (let y = -0.18; y < 0.13; y += step) if (onFace(x, y)) this.cells.push([x, y, false]); }
  /** One dab of the brush. Gives back how much is covered by now, 0-1. */
  dab(x: number, y: number, r: number): number { for (const c of this.cells) if (!c[2] && Math.hypot(c[0] - x, c[1] - y) < r) { c[2] = true; this.n++; } return this.full; }
  get full(): number { return this.n / this.cells.length; }
}
/** A mask that comes off from the top: where a point ends up when it has been pulled down by `k` (0-1). It rolls over at the line and hangs down in front. */
export function peel(y: number, z: number, k: number, top = 0.115, low = -0.175, R = 0.016): [number, number] {
  const line = top - (top - low) * k * 1.08; const d = y - line; if (d <= 0) return [y, z]; const a = Math.min(Math.PI, d / R); const rest = Math.max(0, d - Math.PI * R); return [line + R * Math.sin(a) - rest, z + (0.172 - z) * Math.min(1, d / 0.05) + R * (1 - Math.cos(a))];
}
export const verdict = (kinds: number): { word: string; coins: number } => ({ word: kinds > 3 ? 'Everything glow!' : kinds > 1 ? 'Glowing!' : 'Soft and smooth!', coins: 12 });
