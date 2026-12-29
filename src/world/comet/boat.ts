import * as THREE from 'three';
import type { Part } from '../../game/types';
import { buildProp } from '../../view/build';
import { toyGlow, toyMade } from '../../view/material';

const { sin, cos, PI, max, min } = Math; const GOLD = '#f0c26a'; const NAVY = '#2b3170'; const VELVET = '#d65f7e';
const tube = (pts: [number, number, number][], d: number, c: string, n = 6): Part => ({ s: 'tube', d: [d], pts, c, n, f: 'metal' });
/** The line of the boat: half its width, its keel and its rim at t from 0 (stern) to 1 (bow). x is the length. */
const L = 3.1; const line = (t: number): [number, number, number, number] => { const e = 2 * t - 1; return [(t - 0.5) * L, 0.5 * (1 - Math.abs(e) ** 2.6) ** 0.8, -0.1 + 0.34 * Math.abs(e) ** 3, 0.26 + 0.5 * Math.abs(e) ** 3.2 + (e > 0 ? 0.1 * e ** 4 : 0)]; };
function hull(): THREE.BufferGeometry {
  const pos: number[] = []; const col: number[] = []; const idx: number[] = []; const N = 26; const M = 9; const c = new THREE.Color(); const skin = (inner: boolean): void => {
    const from = pos.length / 3; for (let i = 0; i <= N; i++) { const [x, w, k, r] = line(i / N); for (let j = 0; j < M; j++) { const a = (j / (M - 1) - 0.5) * PI; const q = inner ? 0.9 : 1; const y = k + (inner ? 0.05 : 0) + (r - k - (inner ? 0.05 : 0)) * (1 - cos(a)) ** 0.8; pos.push(x * (inner ? 0.97 : 1), y, sin(a) * w * q); c.set(inner ? '#c98f63' : NAVY); if (inner) c.multiplyScalar(0.62 + 0.38 * min(1, (y + 0.1) / 0.45)); col.push(c.r, c.g, c.b, 0); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const p = from + i * M + j; if (inner) idx.push(p, p + 1, p + M, p + 1, p + M + 1, p + M); else idx.push(p, p + M, p + 1, p + 1, p + M, p + M + 1); }
  }; skin(false); skin(true); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** The little boat of the restaurant, her nose towards +x: midnight blue and gold, a velvet bench, a star that shines in front. On ice she has golden runners. */
export function boat(ice: boolean): THREE.Group {
  const rim = (s: number): Part => tube(Array.from({ length: 13 }, (_, i) => { const [x, w, , r] = line(i / 12); return [x, r + 0.01, s * w] as [number, number, number]; }), 0.022, GOLD, 12); const band = (s: number): Part => tube(Array.from({ length: 11 }, (_, i) => { const [x, w, k, r] = line(0.05 + i * 0.09); return [x, r - (r - k) * 0.24, s * w * 0.985] as [number, number, number]; }), 0.009, GOLD, 10);
  const bench = (x: number, w: number): Part[] => [{ s: 'box', d: [0.36, 0.1, w], p: [x, 0.24, 0], c: VELVET, r: 0.04, f: 'velvet' }, { s: 'box', d: [0.09, 0.3, w], p: [x - 0.2, 0.29, 0], e: [0, 0, 9], c: VELVET, r: 0.04, f: 'velvet' }];
  const parts: Part[] = [rim(1), rim(-1), band(1), band(-1), ...bench(0.1, 0.74), ...bench(-0.72, 0.66),
    tube([[1.5, 0.8, 0], [1.62, 1.0, 0], [1.6, 1.2, 0], [1.48, 1.26, 0], [1.42, 1.17, 0]], 0.022, GOLD, 8), { s: 'flat', shape: 'star', d: [0.24, 0.24, 0.07], p: [1.42, 1.02, 0], c: '#ffe7a6', g: 'glow', n: 2 }, tube([[-1.5, 0.74, 0], [-1.64, 0.92, 0], [-1.56, 1.02, 0], [-1.48, 0.95, 0]], 0.02, GOLD, 6),
    ...[0.18, 0.36, 0.54, 0.72].flatMap((t): Part[] => { const [x, w, , r] = line(t); return [1, -1].map((s): Part => ({ s: 'ball', d: [0.026, 0.026, 0.026], p: [x, r + 0.045, s * w], c: '#ffeab4', g: 'glow', n: 6 })); }),
    ...(ice ? [1, -1].flatMap((s): Part[] => [tube([[-1.2, -0.24, s * 0.3], [0.7, -0.24, s * 0.3], [1.35, -0.16, s * 0.3], [1.6, 0.08, s * 0.3], [1.5, 0.24, s * 0.3], [1.38, 0.18, s * 0.3]], 0.022, GOLD, 12), ...[-0.75, 0.1, 0.8].map((x): Part => tube([[x, -0.24, s * 0.3], [x + 0.06, 0.05, s * 0.28]], 0.016, GOLD, 2))]) : [])];
  const o = buildProp({ parts }); o.add(new THREE.Mesh(hull(), toyMade)); return o;
}
/** Where people sit in it, in the boat's own space. */
export const SEATS: [number, number, number][] = [[0.14, 0.37, 0], [-0.68, 0.37, 0.17], [-0.68, 0.37, -0.17]];

/** The restaurant as it is seen from the lake: a crown of glass full of light, with its terrace and lanterns. */
export function pavilion(): THREE.Group {
  const R = 4.6; const side: [number, number][] = [[R, 0.25], [R, 3.2], [R * 0.95, 4.0], [R * 0.78, 4.9], [R * 0.5, 5.6], [R * 0.2, 5.95], [0.02, 6.05]]; const N = 40; const pos: number[] = []; const col: number[] = []; const idx: number[] = []; const c = new THREE.Color(); const m = side.length;
  const shade = [['#f7c987', '#dd9a68'], ['#e39a62', '#bf6d5f'], ['#c8716a', '#9a5278'], ['#9a5488', '#6e4790'], ['#6c478f', '#4d3d8a'], ['#4c3c88', '#3e3680'], ['#3e3680', '#353076']] as const;
  for (let i = 0; i <= N; i++) { const a = -PI / 2 + PI * i / N; side.forEach(([r, y], j) => { pos.push(sin(a) * r, y, cos(a) * r); c.set(shade[j]![0]).lerp(new THREE.Color(shade[j]![1]), Math.abs(i / N - 0.5) * 2); col.push(c.r, c.g, c.b, 1); }); } for (let i = 0; i < N; i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j; idx.push(p, p + m, p + 1, p + 1, p + m, p + m + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals();
  const at = (a: number, r: number, y: number): [number, number, number] => [sin(a) * r, y, cos(a) * r]; const p: Part[] = [];
  for (let i = 0; i <= 12; i++) { const a = -PI / 2 + PI * i / 12; p.push(tube(side.map(([r, y]) => at(a, r + 0.03, y)), 0.045, '#a8743c', 8)); if (i < 12) { const b = a + PI / 24; const w = PI / 24; p.push(tube(Array.from({ length: 7 }, (_, k) => { const t = PI * k / 6; return at(b + cos(t) * w, R + 0.04, 2.35 + sin(t) * 0.62); }), 0.028, '#b9844a', 6)); } }
  for (const [y, r] of [[0.25, R], [3.2, R], [4.9, R * 0.78]] as const) p.push(tube(Array.from({ length: 25 }, (_, i) => at(-PI / 2 + PI * i / 24, r + 0.05, y)), 0.05, GOLD, 24));
  // Tables and people inside are only soft shapes; the hanging stars twinkle above them.
  for (let i = 0; i < 6; i++) { const a = -1.18 + i * 0.47; const s = (x: number, y: number, d: [number, number], c: string, z = 0.03): Part => ({ s: 'ball', d: [d[0], d[1], 0.05], p: at(a + x / R, R + z, y), c, n: 9 }); p.push(s(0, 0.55, [0.36, 0.3], '#e8b086', 0.02), s(0, 0.98, [0.07, 0.09], '#fff6cf', 0.05), s(-0.46, 0.75, [0.17, 0.27], '#c27c62'), s(-0.44, 1.16, [0.17, 0.18], '#b06c5c'), s(0.46, 0.75, [0.17, 0.27], '#c27c62'), s(0.44, 1.16, [0.17, 0.18], '#b06c5c'), ...(i % 2 ? [s(0.47, 1.36, [0.08, 0.08], '#b06c5c')] : [s(-0.56, 1.0, [0.1, 0.26], '#b06c5c', 0.01)])); }
  for (let i = 0; i < 70; i++) { const u = (i * 0.618) % 1; const a = -1.2 + u * 2.4; const y = 2.35 + u * 1.5 + (((i * 0.7548) % 1) - 0.5) * (0.4 + (1 - u) * 1.1); p.push({ s: 'ball', d: [0.045, 0.045, 0.03], p: at(a, (y > 3.2 ? R * (1 - (y - 3.2) * 0.12) : R) + 0.06, y), c: '#fffbe2', g: 'glow', n: 4 }); }
  p.push({ s: 'flat', shape: 'star', d: [1.0, 1.0, 0.2], p: [0, 6.75, 0], c: '#ffe7a6', g: 'glow', n: 2, e: [0, 0, -12] }, ...[0, 1, 2].map((i) => tube([[-0.45, 6.85 + i * 0.12, 0], [-1.1, 7.0 + i * 0.22, 0], [-1.8, 7.0 + i * 0.3, 0], [-2.5 + i * 0.3, 6.82 + i * 0.34, 0]], 0.04, GOLD, 6)));
  // The deck around it, a landing in front, lanterns.
  p.push({ s: 'cyl', d: [R + 1.0, 0.22], p: [0, 0, 0], c: '#c9976f', n: 44, r: 0 }, tube(Array.from({ length: 33 }, (_, i) => at(-PI / 2 + PI * i / 32, R + 1.0, 0.24)), 0.05, GOLD, 32), { s: 'box', d: [1.7, 0.2, 2.4], p: [2.0, 0, R + 1.3], c: '#cf9f79', r: 0 });
  for (let i = 0; i <= 10; i++) { const a = -PI / 2 + PI * i / 10; const [x, , z] = at(a, R + 0.95, 0); p.push({ s: 'cyl', d: [0.03, 0.8], p: [x, 0.2, z], c: GOLD, n: 6 }, { s: 'ball', d: [0.1, 0.13, 0.1], p: [x, 1.05, z], c: '#ffeab4', g: 'glow', n: 7 }); }
  for (const x of [1.2, 2.8]) p.push({ s: 'cyl', d: [0.035, 1.3], p: [x, 0.2, R + 2.35], c: GOLD, n: 6 }, { s: 'box', d: [0.24, 0.3, 0.24], p: [x, 1.4, R + 2.35], c: '#ffe3a4', g: 'glow', r: 0 }, { s: 'cone', d: [0.22, 0.18], p: [x, 1.7, R + 2.35], c: GOLD, n: 4, e: [0, 45, 0] });
  const o = buildProp({ parts: p }); o.add(new THREE.Mesh(g, toyGlow)); return o;
}
/** Throws the shapes away. */
export const sink = (o: THREE.Object3D): void => { o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); o.removeFromParent(); };
export const bob = (o: THREE.Object3D, t: number, ice: boolean): void => { o.position.y = ice ? 0 : sin(t * 1.7) * 0.018; o.rotation.z = ice ? 0 : sin(t * 1.3) * 0.018; o.rotation.x = ice ? 0 : max(-1, sin(t * 0.9)) * 0.02; };
