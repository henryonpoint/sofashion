import type { Part, Vec3 } from '../../game/types';
import { ITEMS } from '../../view/build';

/** Small things for a party, made of parts. Sizes in metres; everything stands on y = 0 unless it is worn or held. */
const P2 = Math.PI * 2; const on = (n: number, r: number, f: (x: number, z: number, i: number) => Part): Part[] => Array.from({ length: n }, (_, i) => f(Math.cos(i / n * P2) * r, Math.sin(i / n * P2) * r, i));

/** The birthday cake of the holiday things, without its flames: those are put out one by one. */
export const cake = (): Part[] => (ITEMS['hol-cake']?.parts ?? []).filter((p) => !/glow|halo/.test(p.g ?? '')).map(({ g: _, ...p }) => p);
/** Its colors: sponge and cream, roses, gold, plate. */
export const CAKE = ['#fbf4e6', '#f0b7c3', '#e6c77f', '#fdfaf4'];
export const FLAMES: Vec3[] = [[0, 0.369, 0.055], [0.043, 0.369, 0.034], [0.054, 0.369, -0.012], [0.024, 0.369, -0.05], [-0.024, 0.369, -0.05], [-0.054, 0.369, -0.012], [-0.043, 0.369, 0.034]];
export const FLAME: Part[] = [{ s: 'ball', d: [0.0095, 0.022, 0.0095], p: [0, 0.006, 0], c: '#ffc766', n: 7, g: 'glow' }, { s: 'ball', d: [0.005, 0.012, 0.005], p: [0, 0.002, 0.005], c: '#fff6d8', n: 6, g: 'glow' }];

/** A present with a ribbon and a bow. */
export function present(a: string, b: string, k = 1): Part[] {
  const [w, h, d] = [0.24 * k, 0.17 * (0.8 + (k % 0.3)), 0.2 * k]; return [{ s: 'box', d: [w, h, d], c: a, r: 0.012 }, { s: 'box', d: [w * 1.04, h * 0.26, d * 1.04], p: [0, h * 0.8, 0], c: a, r: 0.01 }, { s: 'box', d: [0.035, h * 1.09, d * 1.06], c: b, r: 0.003 }, { s: 'box', d: [w * 1.06, h * 1.085, 0.035], c: b, r: 0.003 },
    ...[1, -1].map((s): Part => ({ s: 'torus', d: [0.03, 0.011], p: [s * 0.034, h * 1.16, 0], e: [0, 0, s * 24], sc: [1.25, 0.8, 1], c: b, n: 12 })), { s: 'ball', d: [0.017], p: [0, h * 1.14, 0], c: b, n: 8 }];
}
/** A straw with stripes, leaning to the side. */
const straw = (x: number, y: number, z: number, c: string, lean = -14): Part[] => Array.from({ length: 5 }, (_, i): Part => { const a = lean * Math.PI / 180; const k = (i + 0.5) * 0.022; return { s: 'cyl', d: [0.0044, 0.0222], p: [x - Math.sin(a) * k, y + Math.cos(a) * k - 0.0111, z], e: [0, 0, lean], c: i % 2 ? '#ffffff' : c, n: 5 }; });
/** Soft drinks for everybody: cherry soda in a tall glass, lemonade in a jar with a handle, mint soda, a milkshake with cream, cocoa in a mug. */
export function drink(k: number): Part[] {
  const tall = (c: string, pale: string): Part[] => [{ s: 'cyl', d: [0.027, 0.012], c: '#eef4f8', n: 14 }, { s: 'cyl', d: [0.033, 0.1, 0.028], p: [0, 0.01, 0], c, n: 14 }, { s: 'cyl', d: [0.0345, 0.024, 0.033], p: [0, 0.108, 0], c: '#eef4f8', n: 14 }, ...[0, 1].map((i): Part => ({ s: 'box', d: [0.019, 0.017, 0.019], p: [i ? 0.013 : -0.012, 0.123, i ? 0.01 : -0.008], e: [0, 25 + i * 40, 12], c: pale, r: 0.003 }))];
  const n = ((k % 5) + 5) % 5; if (n === 1) return [{ s: 'cyl', d: [0.037, 0.088], c: '#ffd76a', n: 16, r: 0.008 }, { s: 'cyl', d: [0.032, 0.02], p: [0, 0.086, 0], c: '#eef4f8', n: 16 }, { s: 'torus', d: [0.022, 0.005], p: [0.045, 0.048, 0], c: '#eef4f8', n: 12 }, { s: 'cyl', d: [0.021, 0.006], p: [0.024, 0.098, 0.014], e: [90, 0, 0], c: '#ffb52e', n: 12 }, ...straw(-0.01, 0.09, 0, '#38bfa0', 12)];
  if (n === 3) return [{ s: 'cyl', d: [0.03, 0.01], c: '#eef4f8', n: 14 }, { s: 'cyl', d: [0.037, 0.105, 0.026], p: [0, 0.008, 0], c: '#ffc4da', n: 14 }, { s: 'ball', d: [0.034, 0.022, 0.034], p: [0, 0.118, 0], c: '#fffaf0', n: 10 }, { s: 'ball', d: [0.02, 0.018, 0.02], p: [0, 0.137, 0], c: '#fffaf0', n: 8 }, { s: 'ball', d: [0.0105], p: [0.002, 0.157, 0], c: '#d8354a', n: 8 }, ...straw(-0.012, 0.11, 0, '#ff5a92', 16)];
  if (n === 4) return [{ s: 'cyl', d: [0.036, 0.078], c: '#8f6cf0', n: 16, r: 0.006 }, { s: 'torus', d: [0.022, 0.0065], p: [0.043, 0.04, 0], c: '#8f6cf0', n: 12 }, { s: 'cyl', d: [0.031, 0.004], p: [0, 0.076, 0], c: '#7a4a32', n: 14 }, ...on(4, 0.013, (x, z, i): Part => ({ s: 'box', d: [0.014, 0.012, 0.014], p: [x, 0.079, z], e: [0, i * 35, 0], c: '#fffaf0', r: 0.004 }))];
  return n ? [...tall('#a8dc8f', '#e8f8dc'), ...[0, 1, 2].map((i): Part => ({ s: 'ball', d: [0.015, 0.005, 0.009], p: [0.014 + i * 0.008, 0.143 + (i % 2) * 0.007, 0.006 * (i - 1)], e: [0, i * 60, 20], c: '#4fae5c', n: 7 })), ...straw(-0.008, 0.1, 0, '#8f6cf0')] : [...tall('#ff8fae', '#ffd3e0'), { s: 'ball', d: [0.0115], p: [0.015, 0.142, 0.006], c: '#d8354a', n: 8 }, ...straw(-0.008, 0.1, 0, '#ff5a92')];
}
/** The glass at a set table: a tumbler of lemonade with a straw. `at`: beside the plate. */
export const tumbler = (at: readonly [number, number, number]): Part[] => drink(0).filter((p) => p.s !== 'ball').map((p) => ({ ...p, p: [(p.p?.[0] ?? 0) + at[0], (p.p?.[1] ?? 0) + at[1], (p.p?.[2] ?? 0) + at[2]] as Vec3 }));
export const TRAY: Part[] = [{ s: 'cyl', d: [0.17, 0.012], c: '#d9b36a', n: 28, r: 0.004 }, { s: 'torus', d: [0.168, 0.007], p: [0, 0.014, 0], e: [90, 0, 0], c: '#f0d59a', n: 28 }];

/** A round floor cushion, to sit on and to play with. */
export const cushion = (c: string, b = '#ffffff'): Part[] => [{ s: 'cyl', d: [0.25, 0.1], c, n: 24, r: 0.045 }, { s: 'torus', d: [0.244, 0.01], p: [0, 0.052, 0], e: [90, 0, 0], c: b, n: 26 }, { s: 'ball', d: [0.022, 0.012, 0.022], p: [0, 0.1, 0], c: b, n: 10 }];
/** A soft mat with a pillow and a blanket turned back, for a slumber party. */
export const mat = (c: string, b: string): Part[] => [{ s: 'box', d: [0.72, 0.085, 1.72], c: '#fbf6ec', r: 0.04 }, { s: 'puff', d: [0.76, 0.11, 1.16], p: [0, 0.03, 0.27], c }, { s: 'box', d: [0.77, 0.03, 0.2], p: [0, 0.12, -0.24], c: b, r: 0.015 }, { s: 'pillow', d: [0.5, 0.13, 0.32], p: [0, 0.13, -0.62], e: [-84, 0, 0], c: b }];
/** Popcorn in a striped box. */
export const CORN: Part[] = [{ s: 'box', d: [0.13, 0.14, 0.1], c: '#ffffff', r: 0.006 }, ...[-0.045, 0, 0.045].map((x): Part => ({ s: 'box', d: [0.022, 0.141, 0.103], p: [x, 0, 0], c: '#ff5a92', r: 0.003 })), ...on(6, 0.04, (x, z, i): Part => ({ s: 'ball', d: [0.026, 0.02, 0.024], p: [x, 0.143 + (i % 2) * 0.012, z * 0.75], c: i % 3 ? '#fff3cf' : '#ffe3a0', n: 7 })), { s: 'ball', d: [0.03, 0.024, 0.026], p: [0, 0.165, 0], c: '#fff8e2', n: 7 }];
/** Limbo: two stands with a striped bar of `w` metres, at height 0 of its own group. */
export const stands = (w: number): Part[] => [-1, 1].flatMap((s): Part[] => [{ s: 'cyl', d: [0.13, 0.03, 0.1], p: [s * w / 2, 0, 0], c: '#8f6cf0', n: 18, r: 0.008 }, { s: 'cyl', d: [0.018, 1.62], p: [s * w / 2, 0.02, 0], c: '#cdb1ff', n: 10 }, { s: 'ball', d: [0.035], p: [s * w / 2, 1.65, 0], c: '#ffd95e', n: 10 }]);
export const bar = (w: number): Part[] => Array.from({ length: 9 }, (_, i): Part => ({ s: 'cyl', d: [0.019, (w + 0.16) / 9], p: [-(w + 0.16) / 2 + (i + 0.5) * (w + 0.16) / 9, -(w + 0.16) / 18, 0], e: [0, 0, -90], c: i % 2 ? '#ffffff' : '#ff5a92', n: 10 }));
/** The strip of a fashion show with a row of small lights to both sides. */
export function catwalk(w: number, d: number, c: string, b: string): Part[] { const n = Math.floor(d / 0.36); return [{ s: 'box', d: [w, 0.022, d], c, r: 0.008 }, ...[-1, 1].flatMap((s): Part[] => [{ s: 'box', d: [0.04, 0.026, d], p: [s * (w / 2 - 0.03), 0, 0], c: b, r: 0.004 }, { s: 'ball', d: [0.02, 0.018, 0.02], p: [s * (w / 2 - 0.03), 0.03, -d / 2 + 0.18], c: '#fff3cf', n: 8, g: 'glow', rep: [n, 0, 0, 0.36] }])]; }
/** A string of small lights from wall to wall. `feet`: poles to hang it on, where there are no walls. */
export function string(w: number, y: number, z: number, sag: number, cols: readonly string[], feet: boolean): Part[] {
  const n = Math.max(5, Math.round(w / 0.36)); const at = (k: number): number[] => [-w / 2 + w * k, y - Math.sin(k * Math.PI) * sag, z]; return [{ s: 'tube', d: [0.0045], c: '#6d6484', pts: Array.from({ length: 9 }, (_, i) => at(i / 8)), n: 3 },
    ...Array.from({ length: n }, (_, i): Part => { const p = at((i + 0.5) / n); return { s: 'ball', d: [0.026, 0.032, 0.026], p: [p[0]!, p[1]! - 0.036, p[2]!], c: cols[i % cols.length]!, n: 8, g: 'glow' }; }), ...(feet ? [-1, 1].map((s): Part => ({ s: 'cyl', d: [0.02, y], p: [s * w / 2, 0, z], c: '#8a6a4a', n: 8 })) : [])];
}
/** A table for the food where a home has no free table top: a linen cloth in soft folds, and a runner in the color of the party. */
export const buffet = (c: string): Part[] => [{ s: 'box', d: [1.0, 0.035, 0.52], p: [0, 0.72, 0], c: '#fbf6ec', r: 0.01 }, { s: 'box', d: [1.0, 0.7, 0.51], p: [0, 0.03, 0], c: '#f7efe2', r: 0.012 }, { s: 'cyl', d: [0.036, 0.69, 0.02], p: [-0.45, 0.03, 0.246], c: '#fbf6ec', n: 8, rep: [9, 0.1125, 0, 0] }, ...[-1, 1].map((k): Part => ({ s: 'cyl', d: [0.036, 0.69, 0.02], p: [k * 0.49, 0.03, -0.18], c: '#fbf6ec', n: 8, rep: [4, 0, 0, 0.12] })), { s: 'box', d: [0.3, 0.004, 0.545], p: [0, 0.754, 0], c, r: 0.001 }, { s: 'box', d: [0.3, 0.42, 0.012], p: [0, 0.336, 0.285], c, r: 0.004 }];
/** Worn on the head, in head units: a party hat, and a face mask with slices of cucumber. */
export const hat = (c: string, b: string): Part[] => [{ s: 'cone', d: [0.075, 0.17], c, n: 18 }, ...[0.03, 0.085].map((y, i): Part => ({ s: 'torus', d: [0.066 - i * 0.026, 0.006], p: [0, y, 0], e: [90, 0, 0], c: b, n: 18 })), { s: 'ball', d: [0.024], p: [0, 0.175, 0], c: b, n: 10 }];
export const slice: Part[] = [{ s: 'cyl', d: [0.022, 0.006], e: [90, 0, 0], c: '#5fa84a', n: 16 }, { s: 'cyl', d: [0.0195, 0.0075], e: [90, 0, 0], c: '#dff3bf', n: 16 }, ...on(5, 0.009, (x, y): Part => ({ s: 'ball', d: [0.002, 0.004, 0.001], p: [x, y, 0.0075], c: '#b8dc8f', n: 5 }))];
export const BOW: Part[] = [{ s: 'ball', d: [0.028, 0.02, 0.012], p: [0.026, 0, 0], e: [0, 0, 20], c: '#ff5a92', n: 9, mir: 'x' }, { s: 'ball', d: [0.011], c: '#ffd95e', n: 8 }];
export const MIC: Part[] = [{ s: 'cyl', d: [0.014, 0.15, 0.021], c: '#2a1a55', n: 10 }, { s: 'cyl', d: [0.023, 0.014], p: [0, 0.148, 0], c: '#ffe06a', n: 12 }, { s: 'ball', d: [0.036], p: [0, 0.155, 0], c: '#d9d3f0', n: 12 }];
export const bouquet = (a: string, b: string): Part[] => [{ s: 'cone', d: [0.075, 0.2], p: [0, -0.18, 0], e: [180, 0, 0], c: '#fff4e0', n: 14 }, ...on(6, 0.045, (x, z, i): Part => ({ s: 'ball', d: [0.032, 0.028, 0.032], p: [x, 0.03 + (i % 2) * 0.015, z], c: i % 2 ? a : b, n: 9 })), { s: 'ball', d: [0.036, 0.032, 0.036], p: [0, 0.055, 0], c: a, n: 9 }, ...on(4, 0.07, (x, z): Part => ({ s: 'ball', d: [0.02, 0.006, 0.02], p: [x, 0.012, z], c: '#6fb86a', n: 7 }))];
