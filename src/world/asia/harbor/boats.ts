import * as THREE from 'three';
import { toyTown } from '../../../view/material';
import { face, pane } from '../../drive/kit';
import { blend, mold, type Mold } from '../../drive/mesh';
import type { Play } from '../../play';
import { lantern, PI, type P3 } from './kit';

const GREEN = '#2f9a78'; const DEEP = '#1f7a66'; const WHITE = '#fffaf0'; const WOOD = '#c98f5a'; const DARK = '#7d5138';
/** Rounded planks from bow to stern: how wide at x. */
const shell = (L: number, W: number) => (x: number): number => W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / L, 3)), 0.55);
/** A band around the boat between two heights, `out` wide. */
function band(m: Mold, f: (x: number) => number, L: number, y0: number, y1: number, col: string, o: { in0?: number; n?: number; kind?: 'plain' | 'pane'; up?: (x: number) => number } = {}): void {
  const n = o.n ?? 18; const e = o.in0 ?? 1; const up = o.up ?? (() => 0); for (let i = 0; i < n; i++) { const [a, b] = [-L * Math.cos(i / n * PI), -L * Math.cos((i + 1) / n * PI)]; const [p, q] = [f(a), f(b)]; m.quad([a * (0.96 + 0.04 * e), y0, p * e], [b * (0.96 + 0.04 * e), y0, q * e], [b, y1 + up(b), q], [a, y1 + up(a), p], col, o.kind); m.quad([b * (0.96 + 0.04 * e), y0, -q * e], [a * (0.96 + 0.04 * e), y0, -p * e], [a, y1 + up(a), -p], [b, y1 + up(b), -q], col, o.kind); }
}
const deck = (m: Mold, f: (x: number) => number, L: number, y: number, col: string, k = 1, n = 18, under = false): void => { for (let i = 0; i < n; i++) { const [a, b] = [-L * Math.cos(i / n * PI), -L * Math.cos((i + 1) / n * PI)]; const [p, q] = [f(a) * k, f(b) * k]; m.up([a, y, -p], [b, y, -q], [b, y, q], [a, y, p], col); if (under) m.quad([a, y - 0.05, p], [a, y - 0.05, -p], [b, y - 0.05, -q], [b, y - 0.05, q], blend(col, '#6f6a90', 0.35)); } };
/** Two decks: where feet and seats are, measured from the water. */
export const UP = 2.62; export const LONG = 6.6; const L = LONG; const W = 1.75;
/** The harbor ferry: the same at both ends, so it never has to turn round. Green below, cream above. */
export const ferry = (): Mold => mold((m) => {
  m.fade = 0; const f = shell(L, W); const sheer = (x: number): number => 0.16 * (x / L) ** 2; band(m, f, L, -0.3, 0.62, GREEN, { in0: 0.86, up: sheer }); band(m, (x) => f(x) + 0.05, L + 0.05, 0.56, 0.68, WHITE, { up: sheer }); band(m, (x) => f(x) + 0.012, L, 0.0, 0.07, '#f3d8a0'); deck(m, f, L, 0.6, WOOD);
  // Lower deck: a green wall with a row of windows.
  const l = L * 0.8; const f1 = shell(l, W * 0.9); band(m, f1, l, 0.6, 1.25, DEEP); band(m, f1, l, 1.25, 1.98, '#ffe2a0', { kind: 'pane' }); band(m, f1, l, 1.98, 2.3, GREEN); for (let i = 0; i < 12; i++) { const x = (i - 5.5) * l * 0.155; for (const s of [-1, 1]) m.box(0.11, 0.74, 0.08, x, 1.25, s * (f1(x) + 0.005), WHITE); } for (const x of [-2.4, 0, 2.4]) for (const s of [-1, 1]) { m.cyl(0.24, 0.24, 0.1, 0, 0, 0, WHITE, 1, { cap: false }); const F = face(s > 0 ? 0 : 180, f1(x) + 0.02, x, 0); for (let i = 0; i < 10; i++) { const [a, b] = [i / 10 * 2 * PI, (i + 1) / 10 * 2 * PI]; m.fine.quad(F(Math.sin(b) * 0.13, 0.95 + Math.cos(b) * 0.13, 0.04), F(Math.sin(a) * 0.13, 0.95 + Math.cos(a) * 0.13, 0.04), F(Math.sin(a) * 0.24, 0.95 + Math.cos(a) * 0.24, 0.04), F(Math.sin(b) * 0.24, 0.95 + Math.cos(b) * 0.24, 0.04), i % 5 < 2 ? '#ff7a5f' : WHITE); } }
  // Upper deck: open to the breeze, a thin rail and wooden benches.
  const u = L * 0.93; const f2 = shell(u, W * 1.02); deck(m, f2, u, UP, '#d9a76c', 1, 18, true); band(m, f2, u, UP - 0.2, UP + 0.02, WHITE); band(m, f2, u, UP + 0.02, UP + 0.24, GREEN); band(m, f2, u, UP + 0.66, UP + 0.72, WHITE); for (let i = 0; i < 17; i++) { const x = -u * Math.cos((i + 0.5) / 17 * PI) * 0.99; for (const s of [-1, 1]) m.box(0.035, 0.5, 0.035, x, UP + 0.2, s * f2(x), WHITE, { skip: 'tb' }); }
  // A roof on slim posts, with a string of lamps under its edge; the wheelhouse at both ends; one funnel.
  const r = L * 0.68; const f3 = shell(r, W * 1.08); for (const x of [-3.7, -1.85, 1.85, 3.7]) for (const s of [-1, 1]) m.box(0.07, 1.94, 0.07, x, UP, s * (f2(x) - 0.12), WHITE, { skip: 'tb' }); band(m, f3, r, UP + 1.92, UP + 2.06, WHITE); band(m, (x) => f3(x) * 0.98, r * 0.98, UP + 2.06, UP + 2.14, GREEN); deck(m, f3, r, UP + 2.12, '#e7efe4', 0.99, 14); deck(m, f3, r, UP + 1.92, '#f6ead6', 0.98, 14, true);
  for (const s of [-1, 1]) { m.box(1.1, 0.75, 1.5, s * 2.9, UP + 2.12, 0, WHITE, { top: GREEN }); m.box(1.26, 0.08, 1.66, s * 2.9, UP + 2.87, 0, GREEN, { under: true }); for (const e of [0, 90, 180, 270]) { const F = face(e, e % 180 ? 0.55 : 0.75, s * 2.9, 0); const h = e % 180 ? 0.6 : 0.42; pane(m, F, -h, h, UP + 2.4, UP + 2.74, 0.015, '#bfe6f2', 'pane'); } m.cyl(0.03, 0.02, 1.1, s * 2.9, UP + 2.92, 0, WHITE, 5); }
  m.cyl(0.4, 0.36, 1.15, 0, UP + 2.12, 0, GREEN, 12, { capCol: '#4a4258' }); m.cyl(0.41, 0.4, 0.2, 0, UP + 2.82, 0, WHITE, 12, { cap: false }); m.cyl(0.42, 0.42, 0.1, 0, UP + 3.2, 0, '#3d5a5a', 12, { cap: false });
  for (const x of [-3.1, -1.6, 1.6, 3.1]) for (const z of [-0.95]) { m.box(0.95, 0.06, 0.4, x, UP + 0.42, z, WOOD, { under: true }); m.box(0.95, 0.34, 0.05, x, UP + 0.5, z - 0.2, WOOD); for (const e of [-0.4, 0.4]) m.box(0.05, 0.42, 0.34, x + e, UP, z, DARK); }
  for (let i = 0; i < 14; i++) { const x = (i - 6.5) * 0.62; m.ball(0.05, 0.06, 0.05, x, UP + 1.87, f3(x) - 0.03, '#ffe2a0', 5, { kind: 'neon' }); }
  for (const s of [-1, 1]) m.cyl(0.02, 0.02, 0.9, s * (L - 0.5), 0.7, 0, WHITE, 5);
});
/** A sail with bamboo ribs, like a big fan. Outline from the foot up: [height, front edge, back edge]. */
function sail(m: Mold, x: number, y: number, k: number, lean: number, cols: [string, string], z = 0): void {
  const rows: [number, number, number][] = [[0, -0.9, 1.5], [0.7, -1.02, 1.72], [1.4, -1.1, 1.86], [2.1, -1.12, 1.9], [2.8, -1.05, 1.76], [3.45, -0.84, 1.38], [4.0, -0.42, 0.72]]; const P = (r: readonly [number, number, number], t: number): P3 => { const u = r[1] + (r[2] - r[1]) * t; return [x + (u + r[0] * lean) * k, y + (r[0] + t * (0.5 + r[0] * 0.2)) * k, z + Math.sin(t * PI) * 0.34 * k]; };
  for (let i = 0; i < rows.length - 1; i++) { const n = 5; for (let j = 0; j < n; j++) { const q: [P3, P3, P3, P3] = [P(rows[i]!, j / n), P(rows[i]!, (j + 1) / n), P(rows[i + 1]!, (j + 1) / n), P(rows[i + 1]!, j / n)]; const c = blend(cols[i % 2]!, '#ffb09a', j / n * 0.3); m.quad(...q, c, 'sway'); m.quad(q[3], q[2], q[1], q[0], blend(c, '#6a2a4a', 0.22), 'sway'); } }
  for (const r of rows) for (let j = 0; j < 4; j++) { const [a, b] = [P(r, j / 4), P(r, (j + 1) / 4)]; for (const e of [0.03, -0.03]) { const l: [P3, P3, P3, P3] = [[a[0], a[1] - 0.035 * k, a[2] + e], [b[0], b[1] - 0.035 * k, b[2] + e], [b[0], b[1] + 0.035 * k, b[2] + e], [a[0], a[1] + 0.035 * k, a[2] + e]]; if (e > 0) m.quad(...l, '#7a4632', 'sway'); else m.quad(l[1], l[0], l[3], l[2], '#7a4632', 'sway'); } }
}
/** An old sailing junk with three red sails. It looks to the right. */
export const junk = (): Mold => mold((m) => {
  m.fade = 0; const J = 5.2; const f = (x: number): number => 1.35 * Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(x + 0.4) / (J + 0.6), 2.6)), 0.6); const sheer = (x: number): number => (x < 0 ? 1.15 * (x / J) ** 2 : 0.62 * (x / J) ** 2); band(m, f, J, -0.3, 0.62, '#a5663f', { in0: 0.72, up: sheer }); band(m, (x) => f(x) + 0.04, J + 0.04, 0.5, 0.66, '#d8a45c', { up: sheer }); band(m, (x) => f(x) * 0.9 + 0.01, J * 0.985, 0.18, 0.26, '#8a5236', { up: (x) => sheer(x) * 0.6 }); deck(m, f, J * 0.96, 0.55, WOOD, 0.94);
  m.box(2.2, 0.95, 1.8, -3.1, 0.75, 0, '#b8754a', { top: '#d8a45c' }); m.box(2.45, 0.09, 2.05, -3.1, 1.7, 0, '#8f3f36', { under: true }); for (const s of [0, 180]) for (const u of [-0.65, 0, 0.65]) pane(m, face(s, 0.9, -3.1, 0), u - 0.2, u + 0.2, 1.05, 1.5, 0.015, '#ffe2a0', 'pane'); m.box(1.3, 0.5, 1.2, 0.5, 0.6, 0, '#b8754a', { top: '#c98f5a' });
  for (const [x, h] of [[2.9, 4.6], [0.2, 6.6], [-3.4, 4.9]] as const) m.cyl(0.09, 0.05, h, x, 0.6, 0.02, DARK, 6); sail(m, 2.8, 1.35, 0.78, 0.1, ['#e04a3f', '#d23c38'], 0.08); sail(m, 0.05, 1.6, 1.22, 0.05, ['#e8503f', '#d6403a'], 0.08); sail(m, -3.6, 2.2, 0.8, -0.03, ['#e04a3f', '#d23c38'], 0.08); m.stamp(lantern('#ffb347', 0.8), -5, 2.05, 0.3); m.stamp(lantern('#ffb347', 0.6), 4.7, 1.5, 0.2);
});
/** A small wooden boat with a round mat roof. */
export const sampan = (roof = '#c9a36a', c = '#5fa8a0'): Mold => mold((m) => {
  m.fade = 0; const J = 2.3; const f = (x: number): number => 0.62 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / (J + 0.35), 2.4)), 0.6); const s = (x: number): number => 0.34 * (x / J) ** 2; band(m, f, J, -0.18, 0.3, c, { in0: 0.7, n: 12, up: s }); band(m, (x) => f(x) + 0.03, J + 0.03, 0.25, 0.34, WHITE, { n: 12, up: s }); deck(m, f, J * 0.96, 0.16, WOOD, 0.95, 12);
  const n = 7; for (let i = 0; i < n; i++) { const [a, b] = [i / n * PI, (i + 1) / n * PI]; const q = (t: number, x: number, k = 1): P3 => [x, 0.3 + Math.sin(t) * 0.72 * k, Math.cos(t) * 0.56 * k]; m.quad(q(a, 0.75), q(a, -0.75), q(b, -0.75), q(b, 0.75), i % 2 ? roof : blend(roof, '#ffffff', 0.12)); m.quad(q(b, 0.75, 0.94), q(b, -0.75, 0.94), q(a, -0.75, 0.94), q(a, 0.75, 0.94), blend(roof, '#4a3a5a', 0.4)); } m.stamp(lantern('#ff9a3f', 0.55), 0.98, 0.95, 0);
});
/** Something that floats: it bobs, and turns a little with the waves. */
export function afloat(g: Play, m: Mold, x: number, y: number, z: number, ry = 0): THREE.Mesh { const o = g.add(new THREE.Mesh(m.geometry(), toyTown)); o.position.set(x, y, z); o.rotation.y = ry; return o; }
export const bob = (o: THREE.Object3D, t: number, y: number, k = 1, seed = o.position.x): void => { o.position.y = y + Math.sin(t * 1.1 + seed) * 0.04 * k; o.rotation.z = Math.sin(t * 0.8 + seed) * 0.012 * k; o.rotation.x = Math.sin(t * 0.67 + seed * 2) * 0.012 * k; };
