/** The five photo sets of the silk hall: painted scenery with a few real things in front. All of it stands 3.8 wide and 3.1 high, middle of the floor at 0,0, the picture at the back. */
import type { Part } from '../../../game/types';
import { B, C, D, F, O, S, T } from '../../rides/kit';
import type { Scene } from './looks';

const GOLD = '#f0c05a'; const TAU = Math.PI * 2;
const back = (sky: string, low: string, h = 1.1): Part[] => [B(4.4, 3.2, 0.03, 0, 0, -0.5, sky), B(4.4, h, 0.02, 0, 0, -0.48, low)];
const petals = (x: number, y: number, z: number, r: number, c: string, mid = GOLD): Part[] => [...Array.from({ length: 5 }, (_, i): Part => S(r, r, r * 0.4, x + Math.sin(i * TAU / 5) * r, y + Math.cos(i * TAU / 5) * r - r, z, c, 6)), S(r * 0.5, r * 0.5, r * 0.4, x, y - r * 0.5, z + r * 0.3, mid, 5)];
const hill = (x: number, w: number, h: number, c: string, z = -0.46): Part => D(w, h, 0.02, x, 0.6, z, c, 22);
const paper = (x: number, y: number, z: number, r: number, c: string): Part[] => [S(r, r * 1.12, r, x, y, z, c, 14, { g: 'glow' }), C(r * 0.5, 0.03, x, y - 0.015, z, '#4a2c2a', 10), C(r * 0.5, 0.03, x, y + r * 2.2, z, '#4a2c2a', 10), C(0.006, 0.4, x, y + r * 2.2, z, '#4a2c2a', 4)];
const floor = (c: string, c2: string, n = 9): Part[] => [B(4.4, 0.02, 1.9, 0, 0.001, 0.45, c), ...Array.from({ length: n }, (_, i): Part => B(4.4, 0.003, 0.02, 0, 0.021, -0.4 + i * 1.8 / n, c2))];
/** A curved tiled roof edge seen from the front: rows of round tiles, painted ends. */
const eave = (y: number, tile: string, end: string, beam: string, w = 4.3): Part[] => [B(w, 0.5, 0.03, 0, y - 0.05, -0.2, tile), ...Array.from({ length: 23 }, (_, i): Part => { const x = (i / 22 - 0.5) * w; const up = (x / (w / 2)) ** 2 * 0.2; return C(0.07, 0.62, x, y + up, 0.34, tile, 8, { e: [-52, 0, 0] }); }), ...Array.from({ length: 23 }, (_, i): Part => { const x = (i / 22 - 0.5) * w; return C(0.068, 0.02, x, y - 0.01 + (x / (w / 2)) ** 2 * 0.2, 0.37, end, 10, { e: [90, 0, 0] }); }), B(w, 0.14, 0.12, 0, y - 0.2, 0.05, beam), ...Array.from({ length: 12 }, (_, i): Part => B(0.09, 0.09, 0.3, (i / 11 - 0.5) * (w - 0.3), y - 0.08, 0.12, i % 2 ? '#3f9a86' : '#d9584c'))];

const court = (): Part[] => [...back('#9cc9e6', '#e8d6b4', 0.7), hill(-0.85, 1.3, 0.9, '#a9c6cf'), hill(0.55, 1.6, 1.15, '#b9d2d8', -0.47), ...floor('#e6d6bd', '#d3bf9f'),
  // a low wall of warm stones under tiles, with a flowered band
  B(4.3, 1.02, 0.14, 0, 0, -0.32, '#f1dcc0'), ...Array.from({ length: 26 }, (_, i): Part => S(0.13, 0.085, 0.03, -2 + (i % 13) * 0.335 + (i > 12 ? 0.16 : 0), 0.1 + Math.floor(i / 13) * 0.24, -0.25, ['#c98f6a', '#b97f62', '#d8a884'][i % 3]!, 8)), ...Array.from({ length: 7 }, (_, i) => petals(-1.86 + i * 0.62, 0.8, -0.24, 0.055, i % 2 ? '#e9708a' : '#f0a860')).flat(), ...Array.from({ length: 23 }, (_, i): Part => C(0.075, 0.3, -2.1 + i * 0.19, 1.05, -0.2, '#4a5568', 8, { e: [-62, 0, 0] })), B(4.3, 0.07, 0.12, 0, 1.12, -0.36, '#3a4456'),
  // round red pillar, painted eave, plum tree
  ...[-1.86, 1.86].flatMap((x): Part[] => [C(0.13, 2.7, x, 0.12, 0.05, '#b8443c', 16), C(0.19, 0.14, x, 0, 0.05, '#d8d2c6', 14), C(0.135, 0.2, x, 2.42, 0.05, '#3f9a86', 16), C(0.14, 0.04, x, 2.36, 0.05, GOLD, 16)]), ...eave(2.72, '#4a5568', '#6a778e', '#3f9a86'),
  T(0.05, [[1.5, 0, -0.1], [1.36, 0.7, -0.12], [1.5, 1.3, -0.1], [1.22, 1.9, -0.06]], '#6b4638', 7), T(0.024, [[1.45, 1.2, -0.1], [1.05, 1.62, -0.04], [0.72, 1.72, -0.04]], '#6b4638', 5), T(0.02, [[1.4, 0.95, -0.1], [1.66, 1.3, -0.05], [1.74, 1.7, -0.05]], '#6b4638', 4), ...([[1.24, 1.95], [1.05, 1.7], [0.82, 1.78], [0.68, 1.68], [1.4, 1.62], [1.7, 1.5], [1.76, 1.78], [1.32, 1.42], [1.5, 1.9], [0.94, 1.56]] as const).flatMap(([x, y], i) => petals(x, y, 0.0, 0.05, i % 3 ? '#ffb3c8' : '#ff8fae'))];

const garden = (): Part[] => [...back('#f0b9a4', '#b9cf9a', 0.9), hill(-0.65, 1.5, 1.0, '#c3b6cf'), D(0.62, 1.45, 0.02, 0.75, 0.5, -0.47, '#b3a8c8', 4), S(0.24, 0.24, 0.02, -1.25, 2.1, -0.46, '#f79a78', 24), ...floor('#efe6d2', '#dccfb4', 12),
  // raked gravel, three stones with moss, a stone lantern, a clipped pine and a maple
  O(0.42, 0.012, -1.3, 0.03, 0.1, '#d3c5a6', 24, { e: [90, 0, 0] }), O(0.54, 0.012, -1.3, 0.03, 0.1, '#d3c5a6', 26, { e: [90, 0, 0] }), S(0.3, 0.26, 0.22, -1.36, -0.03, 0.08, '#8f8c98', 10), S(0.18, 0.13, 0.16, -1.05, -0.02, 0.16, '#a5a2ac', 9), S(0.22, 0.05, 0.15, -1.38, 0.43, 0.08, '#86b06a', 9),
  C(0.17, 0.08, 1.42, 0, 0, '#a5a2ac', 8), C(0.07, 0.5, 1.42, 0.08, 0, '#b5b2bc', 8), C(0.19, 0.07, 1.42, 0.56, 0, '#a5a2ac', 6), B(0.24, 0.22, 0.24, 1.42, 0.63, 0, '#b5b2bc'), B(0.13, 0.14, 0.25, 1.42, 0.67, 0.005, '#ffe0a0', { g: 'glow' }), { s: 'cone', d: [0.34, 0.2], p: [1.42, 0.85, 0], c: '#8f8c98', n: 6 }, S(0.05, 0.06, 0.05, 1.42, 1.03, 0, '#a5a2ac', 8),
  T(0.045, [[-1.75, 0, -0.2], [-1.6, 0.6, -0.2], [-1.85, 1.1, -0.18], [-1.55, 1.6, -0.18]], '#6b4638', 7), ...([[-1.5, 1.62, 0.4], [-1.86, 1.16, 0.3], [-1.3, 1.2, 0.26], [-1.62, 1.95, 0.26]] as const).map(([x, y, r]): Part => D(r, r * 0.42, 0.2, x, y, -0.16, '#4f8a62', 14)),
  T(0.04, [[1.95, 0, -0.25], [1.85, 1.1, -0.25], [1.6, 1.9, -0.22], [1.0, 2.4, -0.2]], '#5a3a34', 7), ...Array.from({ length: 22 }, (_, i): Part => { const a = i * 2.4; const r = 0.12 + (i % 7) * 0.1; return F('star', 0.2, 0.2, 0.012, 1.5 + Math.cos(a) * r * 1.1, 2.3 + Math.sin(a) * r * 0.62, -0.1 + (i % 3) * 0.05, ['#e0503c', '#f07f4a', '#c93a44'][i % 3]!, 2, { e: [0, 0, i * 40] }); }),
  // open house front: dark beam and paper edge
  B(4.3, 0.16, 0.12, 0, 2.86, 0.1, '#6b4030'), B(0.1, 2.9, 0.1, -2.05, 0, 0.12, '#6b4030'), B(0.1, 2.9, 0.1, 2.05, 0, 0.12, '#6b4030')];

const lights = (): Part[] => [...back('#232a5c', '#1a1f44', 0.6), ...Array.from({ length: 30 }, (_, i): Part => S(0.012, 0.012, 0.01, -1.95 + (i * 0.731) % 3.9, 1.5 + (i * 0.417) % 1.55, -0.47, '#fff6d8', 5, { g: 'glow' })), ...floor('#5a4668', '#4a3858'),
  // three flowers of fireworks standing in the sky
  ...([[-1.05, 2.3, 0.62, '#ff8fb8'], [0.95, 2.5, 0.54, '#ffd66e'], [0.1, 1.98, 0.4, '#8fe0ff']] as const).flatMap(([x, y, r, c]): Part[] => [...Array.from({ length: 14 }, (_, i): Part => { const a = i * TAU / 14; return T(0.01, [[x + Math.sin(a) * r * 0.25, y + Math.cos(a) * r * 0.25, -0.46], [x + Math.sin(a) * r, y + Math.cos(a) * r, -0.46]], c, 0, { g: 'glow' }); }), ...Array.from({ length: 14 }, (_, i): Part => { const a = i * TAU / 14; return S(0.024, 0.024, 0.01, x + Math.sin(a) * r, y + Math.cos(a) * r - 0.024, -0.45, '#fffbe8', 5, { g: 'glow' }); }), { s: 'halo', d: [r * 1.2, r * 1.2], p: [x, y, -0.44], c, n: 16, g: 'halo' }]),
  // stalls with striped roofs, strings of lanterns
  ...[-1.5, 1.5].flatMap((x, k): Part[] => [B(1.05, 0.62, 0.3, x, 0, -0.22, k ? '#a5503c' : '#2f6f86'), B(1.1, 0.04, 0.36, x, 0.62, -0.2, '#e6c08a'), B(1.0, 0.5, 0.03, x, 0.68, -0.4, '#ffdf9a', { g: 'glow' }), ...Array.from({ length: 6 }, (_, i): Part => B(0.185, 0.3, 0.03, x - 0.46 + i * 0.185, 1.24, -0.12, i % 2 ? '#fff3e0' : k ? '#e0503c' : '#3f8fb0', { e: [-24, 0, 0] })), ...Array.from({ length: 4 }, (_, i): Part => S(0.07, 0.07, 0.07, x - 0.33 + i * 0.22, 0.66, -0.18, ['#ff8f6e', '#ffd66e', '#ff8fb8', '#9fe0b0'][i]!, 8))]),
  T(0.008, [[-2.1, 1.9, 0], [-1, 1.62, 0.05], [0, 1.95, 0.02], [1, 1.62, 0.05], [2.1, 1.9, 0]], '#2a2038', 16), ...([[-1.75, 1.5], [-1.3, 1.36], [-0.82, 1.4], [0.82, 1.4], [1.3, 1.36], [1.75, 1.5]] as const).flatMap(([x, y], i) => paper(x, y, 0.04, 0.11, i % 2 ? '#ffb05e' : '#ff7f5e'))];

const moon = (): Part[] => [...back('#a9cfc2', '#c9dcc0', 0.5),
  // through the round gate: bamboo, a rock, water
  hill(-0.3, 1.0, 1.1, '#b5d0c6'), ...([-0.75, -0.5, -0.32, 0.42, 0.64, 0.86] as const).flatMap((x, i): Part[] => [C(0.032, 2.9, x, 0.1, -0.4 + (i % 2) * 0.03, i % 2 ? '#6fa85a' : '#86bb68', 8), ...[0.55, 1.05, 1.55, 2.05].map((y): Part => C(0.037, 0.02, x, y + i * 0.05, -0.4 + (i % 2) * 0.03, '#d8e6a8', 8)), ...[1.2, 1.75, 2.2].flatMap((y, k): Part[] => [F('leaf', 0.07, 0.34, 0.008, x + 0.13, y + i * 0.03, -0.34, '#5f9a50', 2, { e: [0, 0, 118 + k * 9] }), F('leaf', 0.07, 0.3, 0.008, x - 0.12, y + 0.08, -0.34, '#7ab562', 2, { e: [0, 0, -122] })])]),
  ...floor('#c9bfb2', '#b5a99a'),
  // the white wall around it
  { s: 'torus', d: [1.46, 0.34], p: [0, 1.42, -0.16], c: '#fbf4e8', n: 44, sc: [1, 1, 0.19] }, ...[-1.32, 1.32].flatMap((x): Part[] => [B(0.66, 0.8, 0.12, x, 2.4, -0.17, '#fbf4e8'), B(0.66, 0.42, 0.12, x, 0, -0.17, '#fbf4e8')]), B(1.1, 3.2, 0.13, -2.05, 0, -0.17, '#fbf4e8'), B(1.1, 3.2, 0.13, 2.05, 0, -0.17, '#fbf4e8'), B(4.4, 0.6, 0.13, 0, 2.66, -0.17, '#fbf4e8'), O(1.14, 0.05, 0, 1.42, -0.06, '#6f6a72', 44), ...eave(2.9, '#59606e', '#7a8290', '#6f4a3a'),
  // peonies in a blue and white pot, a red lantern
  L2(-1.55, [[0.001, 0], [0.13, 0], [0.22, 0.16], [0.2, 0.3], [0.15, 0.36]], '#f4f8fb'), O(0.205, 0.012, -1.55, 0.2, 0.12, '#3f6fb0', 18, { e: [90, 0, 0] }), O(0.16, 0.012, -1.55, 0.08, 0.12, '#3f6fb0', 18, { e: [90, 0, 0] }), ...([[-1.7, 0.66, '#e9607e'], [-1.4, 0.72, '#ff9fb8'], [-1.56, 0.92, '#d9405e']] as const).flatMap(([x, y, c]): Part[] => [T(0.012, [[-1.55, 0.34, 0.12], [x, y - 0.1, 0.14]], '#4f8a4a', 2), S(0.13, 0.1, 0.12, x, y - 0.1, 0.14, c, 10), S(0.09, 0.09, 0.09, x, y - 0.05, 0.19, '#ffd3de', 9), F('leaf', 0.12, 0.2, 0.01, x + 0.12, y - 0.16, 0.12, '#5f9a50', 2, { e: [0, 0, -60] })]),
  ...paper(1.6, 1.85, 0.12, 0.2, '#f0503f'), C(0.02, 0.24, 1.6, 1.58, 0.12, '#f0b83c', 6)];
function L2(x: number, pts: number[][], c: string): Part { return { s: 'lathe', d: [20], p: [x, 0, 0.12], pts, c }; }

const pavilion = (): Part[] => [...back('#ffb36e', '#8fc0b0', 0.72), S(0.3, 0.3, 0.02, 0, 1.75, -0.47, '#ffb35e', 26), hill(-1.05, 1.1, 0.55, '#8fb8a0'), hill(0.95, 1.2, 0.7, '#7fae98'), ...floor('#a5643c', '#8a4e30'),
  // a gold spire across the water, lotus on it
  ...([[0.62, 0.16], [0.48, 0.2], [0.35, 0.24], [0.22, 0.28]] as const).map(([w, h], i): Part => ({ s: 'cone', d: [w * 0.75, h * 1.5], p: [-1.12, 0.72 + i * 0.2, -0.44], c: i % 2 ? '#c9583c' : '#e9a63c', n: 4, e: [0, 45, 0], sc: [1, 1, 0.1] })), { s: 'cone', d: [0.05, 0.75], p: [-1.12, 1.5, -0.44], c: GOLD, n: 8 },
  ...([[-0.5, 0.42], [0.55, 0.36], [1.0, 0.52]] as const).flatMap(([x, y], k): Part[] => [S(0.2, 0.02, 0.03, x, y - 0.04, -0.42, '#4f9a6e', 12), ...[-50, -25, 0, 25, 50].map((e): Part => F('leaf', 0.09, 0.2, 0.012, x + e * 0.0014, y + 0.07 - Math.abs(e) * 0.0007, -0.41 + (e ? 0 : 0.01), k % 2 ? '#ffd3e0' : '#ff9fc0', 2, { e: [0, 0, -e] }))]),
  // carved posts, a gold fringe and long flower strings
  ...[-1.8, 1.8].flatMap((x): Part[] => [B(0.2, 2.8, 0.2, x, 0.02, 0.05, '#7a2c34'), ...[0.3, 1.1, 1.9].map((y): Part => F('leaf', 0.13, 0.4, 0.02, x, y + 0.2, 0.16, GOLD, 3)), B(0.26, 0.12, 0.26, x, 0.02, 0.05, GOLD), B(0.26, 0.1, 0.26, x, 2.5, 0.05, GOLD)]), B(4.3, 0.24, 0.14, 0, 2.66, 0.05, '#7a2c34'), B(4.3, 0.04, 0.16, 0, 2.64, 0.06, GOLD), ...Array.from({ length: 15 }, (_, i): Part => F('tri', 0.24, 0.26, 0.02, -1.82 + i * 0.26, 2.52, 0.1, i % 2 ? '#e9a63c' : GOLD, 1, { e: [0, 0, 180] })), ...[-1.25, 1.25].flatMap((x): Part[] => [...Array.from({ length: 11 }, (_, i): Part => S(0.035, 0.035, 0.035, x, 1.62 + i * 0.075, 0.12, i % 4 === 3 ? '#ef7f9e' : '#fffbee', 7)), ...petals(x, 1.6, 0.13, 0.05, '#f0a03c', '#e0503c')]),
  // a low table with fruit cut like flowers
  B(0.7, 0.05, 0.42, 1.38, 0.28, 0.3, '#8a4e30'), ...[-1, 1].map((s): Part => B(0.06, 0.28, 0.36, 1.38 + s * 0.28, 0.02, 0.3, '#7a4028')), C(0.2, 0.04, 1.38, 0.33, 0.3, GOLD, 18), S(0.09, 0.09, 0.09, 1.3, 0.36, 0.3, '#f0803c', 10), S(0.08, 0.09, 0.08, 1.46, 0.36, 0.32, '#e0465a', 10), S(0.075, 0.08, 0.075, 1.38, 0.48, 0.28, '#ffd66e', 10)];

/** How each set is lit. */
export const LIGHT: Record<Scene, string> = { court: '#5a5248', garden: '#5a4a40', lights: '#7a5438', moon: '#565248', pavilion: '#5c4a34', street: '#6a4058' };
export const SETS: Record<Exclude<Scene, 'street'>, () => Part[]> = { court, garden, lights, moon, pavilion };
