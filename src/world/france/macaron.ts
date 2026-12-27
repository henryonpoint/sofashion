import type { Own, Part } from '../../game/types';
import data from './macarons.json';

/** The tower of macarons (tools/fr_macarons.py): four rings, each place [x, y, z, the way it faces]. She fills the side she sees; the far side follows like a mirror. */
export const FLAVORS = data.flavors as [string, string][]; export const NAMES = ['Raspberry', 'Pistachio', 'Lemon', 'Lavender', 'Chocolate', 'Vanilla', 'Orange', 'Blueberry', 'Cherry', 'Mint'] as const; export const TOPS = ['berry', 'heart', 'bow'] as const; export type Top = (typeof TOPS)[number];
export interface Place1 { row: number; at: [number, number, number]; a: number; back: [number, number, number, number] | null }
const turned = (a: number): number => ((a + 540) % 360) - 180;
export const PLACES: Place1[] = (data.rows as [number, number, number, number][][]).flatMap((l, row) => l.map((q) => [...q.slice(0, 3), turned(q[3]!)] as [number, number, number, number]).filter((q) => Math.abs(q[3]) < 90.5).sort((p, q) => p[3] - q[3]).map((q) => { const far = Math.abs(q[3]) > 89; const b = turned(180 - q[3]); return { row, at: [q[0], q[1], q[2]], a: q[3], back: far ? null : [q[0], q[1], -q[2], b] }; }));
export const standParts = data.stand as unknown as Part[]; export const topParts = (t: Top): Part[] => data.tops[t] as unknown as Part[];
const rad = Math.PI / 180;
/** One macaron lying against the cone. */
export function leaning([x, y, z]: readonly number[], a: number, f: number, R = 0.056, n = 15): Part[] {
  const [c, cream] = FLAVORS[f]!; const out = (d: number): [number, number, number] => [x! + Math.sin(a * rad) * Math.cos(20 * rad) * d, y! + 0.02 + Math.sin(20 * rad) * d, z! + Math.cos(a * rad) * Math.cos(20 * rad) * d];
  return ([[-0.03, 0.022, R, R, c], [-0.01, 0.02, R * 0.9, R * 0.9, cream], [0.008, 0.026, R * 0.98, R * 0.72, c]] as const).map(([d, h, r, t, col]) => ({ s: 'cyl', d: [r, h, t], p: out(d), e: [70, a, 0], c: col, n, r: 0.008 }));
}
/** One lying flat. */
export const lying = (x: number, y: number, z: number, f: number, r = 0.05): Part[] => { const [c, cream] = FLAVORS[f]!; return [{ s: 'cyl', d: [r, r * 0.46, r * 0.94], p: [x, y, z], c, n: 12 }, { s: 'cyl', d: [r * 0.9, r * 0.3], p: [x, y + r * 0.42, z], c: cream, n: 12 }, { s: 'cyl', d: [r * 0.96, r * 0.5, r * 0.74], p: [x, y + r * 0.68, z], c, n: 12 }]; };
export const towerParts = (l: readonly (number | null)[]): Part[] => [...standParts, ...l.flatMap((f, i) => { if (f === null) return []; const q = PLACES[i]!; return [...leaning(q.at, q.a, f), ...(q.back ? leaning(q.back, q.back[3], f, 0.056, 8) : [])]; })];
/** The one that goes home has the color she used most in every ring. */
export function towerOwn(l: readonly (number | null)[]): Own { const o: Own = {}; (['a', 'b', 'c', 'd'] as const).forEach((k, row) => { const n = new Map<number, number>(); l.forEach((f, i) => { if (f !== null && PLACES[i]!.row === row) n.set(f, (n.get(f) ?? 0) + 1); }); const best = [...n].sort((p, q) => q[1] - p[1])[0]; if (best) o[k] = { c: FLAVORS[best[0]]![0] }; }); return o; }
/** A whole tower at once: rings, a spiral, or everything mixed. */
export function patterned(r: () => number = Math.random): number[] { const pick = (): number => Math.floor(r() * FLAVORS.length); const c = [pick(), pick(), pick(), pick()]; const kind = Math.floor(r() * 3); const first = PLACES.map((q) => PLACES.findIndex((x) => x.row === q.row)); return PLACES.map((q, i) => (kind === 0 ? c[q.row]! : kind === 1 ? c[(i - first[i]! + q.row) % 3]! : pick())); }
/** A flat box of six with a ribbon, in her hands. */
export const RIBBONS = ['#ff7fa8', '#ffc94d', '#6fbf9f', '#7a9ff0'] as const;
export const boxParts = (l: readonly number[], ribbon: string | null): Part[] => [{ s: 'box', d: [0.36, 0.07, 0.25], p: [0, 0, 0], c: '#fff6e8', r: 0.012 }, { s: 'box', d: [0.33, 0.01, 0.22], p: [0, 0.066, 0], c: '#cfe8d6', r: 0 }, ...l.flatMap((f, i) => lying(-0.105 + (i % 3) * 0.105, 0.07, i < 3 ? -0.052 : 0.052, f, 0.046)), ...(ribbon ? ([{ s: 'box', d: [0.366, 0.03, 0.256], p: [0, 0.02, 0], c: ribbon, r: 0.004 }, { s: 'flat', d: [0.15, 0.11, 0.03], p: [0, 0.04, 0.142], shape: 'bow', c: ribbon, n: 5 }, { s: 'ball', d: [0.02, 0.02, 0.016], p: [0, 0.02, 0.155], c: ribbon, n: 8 }] as Part[]) : [])];
