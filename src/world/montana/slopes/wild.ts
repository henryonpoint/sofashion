import * as THREE from 'three';
import { toyTown } from '../../../view/material';
import { blend, dice, Mold, mold } from '../../drive/mesh';
import type { Play } from '../../play';
import { plant, season, type P3 } from '../nature';
import { log } from './build';
import { ground, path } from './land';

/** Four flowers to find on the way up, and elk far away on the hill. */
export const BLOOMS: [id: string, label: string, x: number, z: number][] = [['ms-lupine', 'Lupine', -36, -2.3], ['ms-brushf', 'Paintbrush', -41.5, -2.5], ['ms-balsam', 'Sunflower', -47, -2.3], ['ms-aster', 'Aster', -52.2, -2.6]];
export const HERD: P3 = [-37.5, 0, -93];
const flower = (m: Mold, i: number, x: number, y: number, z: number, k: number): void => {
  const h = (i === 2 ? 0.42 : 0.55) * k; m.box(0.018, h, 0.018, x, y, z, '#5c9a4a', { kind: 'sway' }); for (const s of [-1, 1]) m.ball(0.075 * k, 0.02, 0.035, x + s * 0.06 * k, y + h * 0.35, z + 0.02, '#6fae57', 5, { kind: 'sway' });
  if (i === 0) for (let q = 0; q < 6; q++) for (let r = 0; r < 4; r++) { const a = r * 1.57 + q * 0.7; const e = 0.05 * k * (1 - q / 8); m.ball(0.03 * k, 0.026 * k, 0.03 * k, x + Math.sin(a) * e, y + h * (0.62 + q * 0.085), z + Math.cos(a) * e, q > 3 ? '#b6a9f4' : r % 2 ? '#7d6cdc' : '#6654c8', 5, { kind: 'sway' }); }
  else if (i === 1) for (let q = 0; q < 9; q++) { const a = q * 2.4; const e = 0.055 * k * (1 - q / 14); m.ball(0.02 * k, 0.055 * k, 0.02 * k, x + Math.sin(a) * e, y + h * (0.72 + q * 0.04), z + Math.cos(a) * e, q % 3 ? '#ee4f3c' : '#ff8250', 5, { kind: 'sway' }); }
  else { const n = i === 2 ? 11 : 13; const [r, c] = i === 2 ? [0.1 * k, '#ffd23f'] : [0.07 * k, '#ab8ef0']; for (let q = 0; q < n; q++) { const a = q / n * 2 * Math.PI; const w = Math.PI / n * 0.9; const P = (e: number, d: number): P3 => [x + Math.sin(a + d) * e, y + h + Math.cos(a + d) * e * 0.9, z + 0.05]; m.tri(P(r * 0.3, 0), P(r, w), P(r, -w), q % 2 ? c : i === 2 ? '#ffe070' : '#c4aff7', 'sway', [0, 0.4, 0.9], [0, 0.4, 0.9], [0, 0.4, 0.9]); } m.ball(r * 0.36, r * 0.36, 0.025, x, y + h, z + 0.05, i === 2 ? '#a8692c' : '#ffd65a', 7, { kind: 'sway' }); }
};
/** A soft body along a line: at each point its middle, half width and half height. The belly is paler. */
const flesh = (o: Mold, l: readonly [P3, number, number][], top: string, low: string, n = 10): void => {
  const at = (i: number, a: number): P3 => { const [c, w, h] = l[i]!; const [p, q] = [l[Math.max(0, i - 1)]![0], l[Math.min(l.length - 1, i + 1)]![0]]; const [dy, dz] = [q[1] - p[1], q[2] - p[2]]; const e = Math.hypot(dy, dz) || 1; const u = Math.cos(a) * h; return [c[0] + Math.sin(a) * w, c[1] + u * dz / e, c[2] - u * dy / e]; };
  const N = (i: number, a: number): P3 => { const v = at(i, a); const c = l[i]![0]; const k = 1 / (Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]) || 1); return [(v[0] - c[0]) * k, (v[1] - c[1]) * k, (v[2] - c[2]) * k]; };
  for (let i = 0; i + 1 < l.length; i++) for (let j = 0; j < n; j++) { const [a, b] = [j / n * 2 * Math.PI, (j + 1) / n * 2 * Math.PI]; const c = blend(low, top, Math.min(1, Math.max(0, 0.75 + Math.cos((a + b) / 2) * 0.9))); o.tri(at(i, a), at(i, b), at(i + 1, b), c, undefined, N(i, a), N(i, b), N(i + 1, b)).tri(at(i, a), at(i + 1, b), at(i + 1, a), c, undefined, N(i, a), N(i + 1, b), N(i + 1, a)).tri(at(i, b), at(i, a), at(i + 1, b), c, undefined, N(i, b), N(i, a), N(i + 1, b)).tri(at(i + 1, b), at(i, a), at(i + 1, a), c, undefined, N(i + 1, b), N(i, a), N(i + 1, a)); }
};
const elk = (m: Mold, x: number, z: number, ry: number, down: boolean, bull: boolean, k = 1): void => {
  const o = new Mold(); o.fade = 0; const [B, D, L] = ['#b88a5e', '#6b4733', '#ecd8ba']; const [Y, Z] = down ? [0.36, 1.3] : [1.78, 0.98];
  flesh(o, [[[0, 1.2, -0.72], 0.02, 0.02], [[0, 1.2, -0.68], 0.17, 0.2], [[0, 1.17, -0.48], 0.26, 0.29], [[0, 1.12, -0.15], 0.27, 0.29], [[0, 1.12, 0.2], 0.28, 0.32], [[0, 1.16, 0.46], 0.24, 0.31], [[0, 1.22, 0.62], 0.13, 0.2], [[0, 1.24, 0.7], 0.02, 0.02]], B, '#8a6243'); o.ball(0.15, 0.18, 0.06, 0, 1.22, -0.7, L, 8); o.ball(0.035, 0.09, 0.035, 0, 1.2, -0.76, '#d8bf98', 5);
  flesh(o, down ? [[[0, 1.24, 0.44], 0.17, 0.25], [[0, 1.05, 0.78], 0.14, 0.2], [[0, 0.76, 1.03], 0.115, 0.15], [[0, 0.5, 1.2], 0.095, 0.12]] : [[[0, 1.2, 0.42], 0.18, 0.27], [[0, 1.42, 0.66], 0.15, 0.22], [[0, 1.62, 0.79], 0.12, 0.16], [[0, 1.8, 0.88], 0.095, 0.12]], D, '#4f3428');
  const dy = down ? -0.55 : -0.3; flesh(o, [[[0, Y + 0.06, Z - 0.14], 0.03, 0.03], [[0, Y + 0.05, Z - 0.08], 0.1, 0.115], [[0, Y, Z + 0.03], 0.1, 0.11], [[0, Y + dy * 0.14, Z + 0.16], 0.066, 0.075], [[0, Y + dy * 0.27, Z + 0.28], 0.052, 0.058], [[0, Y + dy * 0.32, Z + 0.32], 0.01, 0.01]], '#a87a52', '#7a5540', 9); o.ball(0.036, 0.03, 0.028, 0, Y + dy * 0.29, Z + 0.31, '#33241f', 6);
  for (const s of [-1, 1]) {
    for (const f of [1, -1]) { const q = f > 0 ? 0.42 : -0.5; const c = s * 0.14; flesh(o, f > 0 ? [[[c, 1.14, q], 0.08, 0.13], [[c, 0.86, q + 0.01], 0.07, 0.085], [[c, 0.6, q + 0.02], 0.045, 0.05], [[c, 0.5, q + 0.02], 0.046, 0.05], [[c, 0.1, q], 0.03, 0.034], [[c, 0.07, q + 0.01], 0.042, 0.05], [[c, 0, q + 0.02], 0.046, 0.06]] : [[[c, 1.18, q + 0.02], 0.1, 0.19], [[c, 0.92, q + 0.03], 0.085, 0.14], [[c, 0.68, q - 0.04], 0.05, 0.065], [[c, 0.56, q - 0.09], 0.042, 0.05], [[c, 0.1, q - 0.02], 0.03, 0.034], [[c, 0.07, q - 0.01], 0.042, 0.05], [[c, 0, q], 0.046, 0.06]], '#6e4c38', '#6e4c38', 6); }
    const h: P3 = [s * 0.13, Y + 0.17, Z - 0.09]; o.ball(0.07, 0.045, 0.03, h[0] + s * 0.03, h[1], h[2], '#8f6547', 6); o.ball(0.018, 0.022, 0.018, s * 0.088, Y + 0.045, Z + 0.07, '#1f1716', 6);
    if (bull) { const A: P3 = [s * 0.06, Y + 0.13, Z - 0.05]; const pts: P3[] = [A, [s * 0.2, Y + 0.34, Z - 0.17], [s * 0.36, Y + 0.6, Z - 0.3], [s * 0.4, Y + 0.88, Z - 0.42], [s * 0.3, Y + 1.12, Z - 0.5]]; for (let i = 0; i < 4; i++) log(o, pts[i]!, pts[i + 1]!, 0.026 - i * 0.004, '#cbb088', 5); for (let i = 0; i < 4; i++) { const a = pts[i]!; const b = i ? a : [s * 0.1, Y + 0.19, Z - 0.08] as P3; log(o, b, [b[0] + s * 0.03, b[1] + 0.2, b[2] + 0.24 - i * 0.02], 0.016, '#e6d4b2', 4); } }
  } m.stamp(o, x, ground(x, z), z, ry, k, k, k); };
export class Wild {
  readonly spots: THREE.Mesh[] = []; private herd: THREE.Mesh | null = null;
  constructor(readonly g: Play, readonly to: THREE.Object3D) { if (season() !== 'winter') BLOOMS.forEach(([, , x, z], i) => { const d = dice(i + 4); const o = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; for (let q = 0; q < 9; q++) flower(m, i, (d() - 0.5) * 1.3, 0, (d() - 0.5) * 0.6, 0.85 + d() * 0.45); }).geometry(), toyTown), to); o.position.set(x, path(x), z); this.spots.push(o); }); }
  /** They are there when somebody looks. */
  elks(on: boolean): void { if (on && !this.herd) { const m = new Mold(); m.fade = 0; const [x, , z] = HERD; elk(m, x, z, 1.15, false, true); elk(m, x + 2.3, z + 1.8, -1.2, true, false, 0.9); elk(m, x - 2.6, z + 0.6, 1.9, true, false, 0.9); elk(m, x + 1.9, z - 2.6, -0.7, false, false, 0.88); elk(m, x - 0.7, z + 2.9, 1.35, false, false, 0.62); this.herd = plant(this.g, m, this.to); } if (this.herd) this.herd.visible = on; }
}
