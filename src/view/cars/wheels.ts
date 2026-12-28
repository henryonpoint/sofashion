import * as THREE from 'three';
import type { WHEELS } from '../../game/cars';
import type { Part } from '../../game/types';
import { Mesher, place, type P2, type P3 } from './mesh';
import { M } from './shader';

const PI = Math.PI; const TAU = PI * 2; const DARK = '#38333f'; const SIDE = '#46404f'; const HUB = '#6d6878';
/** Out of the wheel: +z in here is the outside, which is +x on the car. */
const OUT = new THREE.Matrix4().makeRotationY(PI / 2);
const flat = (shape: string, w: number, x: number, y: number, z: number, turn: number, t = 0.08, n = 3): Part => ({ s: 'flat', d: [w, w, t], p: [x, y, z], e: [0, 0, turn], c: '#ffffff', shape, n });
/** A wheel of radius 1, about 0.64 wide. Each kind has its own shape in the middle, painted in her rim color. */
export function wheel(kind: (typeof WHEELS)[number]): THREE.BufferGeometry {
  const m = new Mesher(); const chunky = kind === 'chunky'; const white = kind === 'classic' || kind === 'spoke' || kind === 'heart'; const r0 = chunky ? 0.6 : kind === 'sport' || kind === 'disc' ? 0.76 : 0.68; const n = chunky ? 20 : 22;
  const prof: P2[] = chunky ? [[r0, -0.3], [0.88, -0.36], [1, -0.28], [1, 0.28], [0.88, 0.36], [r0, 0.32]] : [[r0, -0.28], [0.9, -0.33], [1, -0.2], [1, 0.2], [0.93, 0.325], [r0 + 0.07, 0.335], [r0, 0.29]];
  m.turn(prof, M.tire, (i) => (white && i === 4 ? '#fbf6ec' : i > (chunky ? 2 : 3) ? SIDE : DARK), { n, m: OUT, crease: 50 });
  if (chunky) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; m.parts([{ s: 'box', d: [0.17, 0.12, 0.5], p: [0, 0.96, -0.25], c: '#2f2a36', r: 0 }].map((q) => ({ ...q, p: [0, 0.94, i % 2 ? 0.06 : -0.06] as [number, number, number], d: [0.2, 0.11, 0.58] })) as Part[], M.tire, new THREE.Matrix4().multiplyMatrices(OUT, new THREE.Matrix4().makeRotationZ(a))); }
  const rim = (p: P2[], c: number | ((i: number) => number) = 1, k = n): void => m.turn(p, M.rim, c, { n: k, m: OUT, crease: 35 });
  const dark = (r: number, z: number): void => m.turn([[r, z], [0, z]], M.dark, '#3b3645', { n: 14, m: OUT }); const cap = (r: number, z: number, h: number): void => m.turn([[r, z], [r * 0.8, z + h * 0.7], [0, z + h]], M.chrome, '#f1eff7', { n: 12, m: OUT, crease: 70 });
  const petal = (l: Part[]): void => m.parts(l, M.rim, OUT, 1);
  if (kind === 'classic') { rim([[r0, 0.28], [r0 - 0.06, 0.22], [0.52, 0.2], [0.44, 0.27], [0.3, 0.28]], (i) => (i === 2 ? 0.86 : 1)); cap(0.36, 0.26, 0.14); }
  else if (kind === 'spoke') { rim([[r0, 0.3], [r0 - 0.03, 0.33], [r0 - 0.1, 0.25], [r0 - 0.1, 0.05]]); dark(r0 - 0.09, 0.02); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const b = a + (i % 2 ? 0.5 : -0.5); m.rope([[Math.cos(b) * 0.1, Math.sin(b) * 0.1, i % 2 ? 0.3 : 0.18], [Math.cos(a) * (r0 - 0.07), Math.sin(a) * (r0 - 0.07), 0.2]].map(([x, y, z]): P3 => [z!, y!, -x!]), 0.017, M.chrome, '#f1eff7', { n: 3, cap: false }); } cap(0.13, 0.22, 0.16); }
  else if (kind === 'star') { rim([[r0, 0.28], [r0 - 0.07, 0.24], [r0 - 0.1, 0.08]]); dark(r0 - 0.09, 0.07); petal([flat('star', 1.34, 0, 0, 0.2, 0, 0.16, 2)]); cap(0.14, 0.26, 0.09); }
  else if (kind === 'flower') { rim([[r0, 0.28], [r0 - 0.07, 0.24], [r0 - 0.1, 0.08]]); dark(r0 - 0.09, 0.07); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const q = place([Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.2]); q.multiply(new THREE.Matrix4().makeRotationZ(a)); m.turn([[1, 0], [0.75, 0.28], [0, 0.4]], M.rim, 1, { n: 10, m: new THREE.Matrix4().multiplyMatrices(OUT, q).multiply(new THREE.Matrix4().makeScale(0.225, 0.165, 0.2)), crease: 70 }); } m.turn([[0.2, 0.2], [0.17, 0.32], [0, 0.36]], M.chrome, '#ffd257', { n: 12, m: OUT, crease: 70 }); }
  else if (kind === 'heart') { rim([[r0, 0.28], [r0 - 0.07, 0.24], [r0 - 0.1, 0.08]]); dark(r0 - 0.09, 0.07); petal([0, 1, 2, 3, 4].map((i) => { const a = i * 72; return flat('heart', 0.36, Math.sin(-a * PI / 180) * 0.35, Math.cos(a * PI / 180) * 0.35, 0.19, a, 0.12, 3); })); cap(0.13, 0.19, 0.13); }
  else if (kind === 'disc') { rim([[r0, 0.29], [r0 - 0.03, 0.32], [0.5, 0.36], [0.2, 0.38], [0, 0.38]], 1); for (let i = 0; i < 8; i++) m.parts([{ s: 'box', d: [0.07, 0.24, 0.02], p: [0, 0.4, 0.352], c: '#4a4456', r: 0 }], M.dark, new THREE.Matrix4().multiplyMatrices(OUT, new THREE.Matrix4().makeRotationZ(i / 8 * TAU))); m.turn([[0.16, 0.37], [0.13, 0.41], [0, 0.42]], M.chrome, '#f1eff7', { n: 12, m: OUT }); }
  else if (kind === 'chunky') { rim([[r0, 0.3], [r0 - 0.04, 0.34], [r0 - 0.1, 0.3], [0.44, 0.16], [0.26, 0.2], [0.2, 0.3], [0, 0.31]], (i) => (i > 1 && i < 4 ? 0.82 : 1), 18); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.turn([[0.055, 0], [0, 0.03]], M.dark, HUB, { n: 6, m: new THREE.Matrix4().multiplyMatrices(OUT, place([Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.2])) }); } }
  else { rim([[r0, 0.29], [r0 - 0.025, 0.32], [r0 - 0.07, 0.27], [r0 - 0.07, 0.02]]); dark(r0 - 0.06, 0); m.turn([[0.5, 0.04], [0.5, 0.07], [0, 0.07]], M.chrome, '#cfccd8', { n: 16, m: OUT }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const a = i / 5 * TAU + PI / 2; const p = (r: number, b: number, z: number): P3 => [z, Math.sin(a + b) * r, -Math.cos(a + b) * r]; m.rope([p(0.1, s * 0.5, 0.22), p(0.4, s * 0.16, 0.25), p(r0 - 0.05, s * 0.21, 0.28)], 0.042, M.rim, 1, { n: 4, ry: 0.05, up: [1, 0, 0], cap: false }); } m.turn([[0.19, 0.18], [0.17, 0.29], [0, 0.31]], M.rim, 0.95, { n: 12, m: OUT }); }
  return m.done();
}
