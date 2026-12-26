import type { Part, Vec3 } from './types';

/** Pick and mix: eight jars, three things to fill, and where every piece comes to lie. */
export const CANDIES = [
  { id: 'gum', name: 'Gumballs', cols: ['#ff5a7a', '#ffd34d', '#4fc3b0', '#6fa8f5'] }, { id: 'heart', name: 'Hearts', cols: ['#ff3f6f', '#ff8fb0'] }, { id: 'star', name: 'Stars', cols: ['#ffd34d', '#ff9d4d'] }, { id: 'drop', name: 'Sour drops', cols: ['#7ed957', '#b7f07a'] },
  { id: 'bean', name: 'Jelly beans', cols: ['#b57bff', '#ff8fd0', '#ffc46b'] }, { id: 'mint', name: 'Mint swirls', cols: ['#ffffff', '#ff4f5f'] }, { id: 'fudge', name: 'Fudge', cols: ['#7a4630', '#a96a45'] }, { id: 'ring', name: 'Rings', cols: ['#4fd0e0', '#ff7ac0'] },
] as const;
export type Pack = 'bag' | 'box' | 'jar'; export const PACKS: readonly Pack[] = ['bag', 'box', 'jar']; export const SCOOP = 4; export const ROOM: Record<Pack, number> = { bag: 28, box: 28, jar: 36 };
/** Jars left and right of the scale; where the middle of each is, from the middle of the counter. */
export const JARS: readonly Vec3[] = CANDIES.map((_, i): Vec3 => { const s = i < 4 ? -1 : 1; const j = i % 4; const back = j < 2; return [s * (0.68 + (j % 2) * 0.3), back ? 1.06 : 0.86, back ? -0.24 : 0.22]; });
const golden = 2.39996;
/** Where piece n lies in a bag (a heap over the edge), a heart box (side by side, in two layers) or a jar (from the bottom up). */
export function lies(pack: Pack, n: number): Vec3 {
  if (pack === 'box') { const layer = Math.floor(n / 14); const rows = [[-0.105, -0.05, 0.05, 0.105], [-0.12, -0.06, 0, 0.06, 0.12], [-0.075, 0, 0.075], [-0.032, 0.032]]; let k = n % 14; let r = 0; while (k >= rows[r]!.length) k -= rows[r++]!.length; return [rows[r]![k]! * (layer ? 0.88 : 1), 0.05 + layer * 0.034, -0.075 + r * 0.054]; }
  if (pack === 'jar') { const layer = Math.floor(n / 6); const k = n % 6; const a = k * 1.2566 + layer * 0.6; return k === 5 ? [0, 0.012 + layer * 0.038, 0] : [Math.sin(a) * 0.066, 0.012 + layer * 0.038, Math.cos(a) * 0.066]; }
  const sizes = [11, 9, 5, 3]; let k = n; let l = 0; while (l < 3 && k >= sizes[l]!) k -= sizes[l++]!; const m = sizes[l]!; const R = [0.076, 0.056, 0.036, 0.016][l]!; const r = R * Math.sqrt((k + 0.6) / m) * 1.1; const a = k * golden + l; return [Math.sin(a) * r, 0.178 + l * 0.032, Math.cos(a) * r];
}
/** One piece of candy, standing on y = 0. */
export function piece(kind: number, i: number, at: Vec3 = [0, 0, 0]): Part[] {
  const c = CANDIES[kind]!; const col = c.cols[i % c.cols.length]!; const [x, y, z] = at; const t = (i * 47) % 180; const p = (dy = 0): Vec3 => [x, y + dy, z];
  switch (c.id) {
    case 'heart': return [{ s: 'flat', d: [0.052, 0.048, 0.024], p: p(0.022), shape: 'heart', c: col, n: 4, e: [-52, t - 90, 0] }]; case 'star': return [{ s: 'flat', d: [0.058, 0.058, 0.022], p: p(0.022), shape: 'star', c: col, n: 1, e: [-56, t, 0] }];
    case 'drop': return [{ s: 'cone', d: [0.024, 0.044], p: p(), c: col, n: 10 }]; case 'bean': return [{ s: 'ball', d: [0.031, 0.018, 0.019], p: p(), c: col, n: 9, e: [0, t, 14] }];
    case 'mint': return [{ s: 'cyl', d: [0.026, 0.017], p: p(0.006), c: '#ffffff', n: 14, e: [26, t, 0] }, { s: 'torus', d: [0.014, 0.0055], p: p(0.024), c: '#ff4f5f', n: 9, e: [64, t, 0] }]; case 'fudge': return [{ s: 'box', d: [0.038, 0.032, 0.038], p: p(), c: col, r: 0.005, e: [8, t, 0] }];
    case 'ring': return [{ s: 'torus', d: [0.021, 0.0095], p: p(0.016), c: col, n: 11, e: [62, t, 0] }]; default: return [{ s: 'ball', d: [0.024], p: p(), c: col, n: 10 }];
  }
}
export function packParts(pack: Pack, shut = false): Part[] {
  if (pack === 'bag') return [{ s: 'cyl', d: [0.075, 0.19, 0.098], p: [0, 0, 0], c: '#fff4f0', n: 18 }, { s: 'box', d: [0.018, 0.186, 0.004], p: [0, 0.001, 0.0885], c: '#ff8fae', e: [7, 0, 0], ring: 9 }, { s: 'torus', d: [0.098, 0.005], p: [0, 0.19, 0], c: '#e8384f', n: 22, e: [90, 0, 0] }, { s: 'cyl', d: [0.09, 0.004], p: [0, 0.1885, 0], c: '#e9b3c0', n: 18 }, ...(shut ? [{ s: 'flat' as const, d: [0.11, 0.075, 0.03], p: [0, 0.15, 0.105] as Vec3, shape: 'bow', c: '#e8384f', n: 4 }] : [])];
  if (pack === 'box') return [{ s: 'flat', d: [0.36, 0.33, 0.055], p: [0, 0.028, 0.01], shape: 'heart', c: '#e8384f', n: 9, e: [90, 0, 0] }, { s: 'flat', d: [0.315, 0.288, 0.012], p: [0, 0.052, 0.01], shape: 'heart', c: '#fff0f4', n: 9, e: [90, 0, 0] }, ...(shut ? [{ s: 'flat' as const, d: [0.13, 0.09, 0.03], p: [0, 0.12, 0.14] as Vec3, shape: 'bow', c: '#ffd34d', n: 4, e: [-35, 0, 0] as Vec3 }] : [])];
  return [{ s: 'cyl', d: [0.105, 0.012], p: [0, 0, 0], c: '#e4f6ff', n: 22 }, { s: 'cyl', d: [0.105, 0.25], p: [0, 0.002, 0], c: '#e4f6ff', n: 22, g: 'glass' }, { s: 'torus', d: [0.105, 0.007], p: [0, 0.25, 0], c: '#2fa79a', n: 22, e: [90, 0, 0] }, ...(shut ? [{ s: 'cyl' as const, d: [0.11, 0.035], p: [0, 0.25, 0] as Vec3, c: '#2fa79a', n: 22 }, { s: 'flat' as const, d: [0.12, 0.08, 0.03], p: [0, 0.2, 0.115] as Vec3, shape: 'bow', c: '#e8384f', n: 4 }] : [])];
}
/** The scale decides: a coin a scoop on top of the wrapping. Tasting is free. */
export const price = (pieces: number): number => (pieces ? 4 + Math.ceil(pieces / SCOOP) : 0);
