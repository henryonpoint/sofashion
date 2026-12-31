import * as THREE from 'three';
import { toyTown } from '../../../view/material';
import { dice, Mold, mold } from '../../drive/mesh';
import type { Play } from '../../play';
import { plant, season, type P3 } from '../nature';
import { log } from './build';
import { ground, path } from './land';

/** Four flowers to find on the way up, and elk far away on the hill. */
export const BLOOMS: [id: string, label: string, x: number, z: number][] = [['ms-lupine', 'Lupine', -36, -2.3], ['ms-brushf', 'Paintbrush', -41.5, -2.5], ['ms-balsam', 'Sunflower', -47, -2.3], ['ms-aster', 'Aster', -52.2, -2.6]];
export const HERD: P3 = [-29.5, 0, -58];
const flower = (m: Mold, i: number, x: number, y: number, z: number, k: number): void => {
  const h = (i === 2 ? 0.42 : 0.55) * k; m.box(0.018, h, 0.018, x, y, z, '#5c9a4a', { kind: 'sway' }); for (const s of [-1, 1]) m.ball(0.075 * k, 0.02, 0.035, x + s * 0.06 * k, y + h * 0.35, z + 0.02, '#6fae57', 5, { kind: 'sway' });
  if (i === 0) for (let q = 0; q < 6; q++) for (let r = 0; r < 4; r++) { const a = r * 1.57 + q * 0.7; const e = 0.05 * k * (1 - q / 8); m.ball(0.03 * k, 0.026 * k, 0.03 * k, x + Math.sin(a) * e, y + h * (0.62 + q * 0.085), z + Math.cos(a) * e, q > 3 ? '#b6a9f4' : r % 2 ? '#7d6cdc' : '#6654c8', 5, { kind: 'sway' }); }
  else if (i === 1) for (let q = 0; q < 9; q++) { const a = q * 2.4; const e = 0.055 * k * (1 - q / 14); m.ball(0.02 * k, 0.055 * k, 0.02 * k, x + Math.sin(a) * e, y + h * (0.72 + q * 0.04), z + Math.cos(a) * e, q % 3 ? '#ee4f3c' : '#ff8250', 5, { kind: 'sway' }); }
  else { const n = i === 2 ? 11 : 13; const [r, c] = i === 2 ? [0.1 * k, '#ffd23f'] : [0.07 * k, '#ab8ef0']; for (let q = 0; q < n; q++) { const a = q / n * 2 * Math.PI; const w = Math.PI / n * 0.9; const P = (e: number, d: number): P3 => [x + Math.sin(a + d) * e, y + h + Math.cos(a + d) * e * 0.9, z + 0.05]; m.tri(P(r * 0.3, 0), P(r, w), P(r, -w), q % 2 ? c : i === 2 ? '#ffe070' : '#c4aff7', 'sway', [0, 0.4, 0.9], [0, 0.4, 0.9], [0, 0.4, 0.9]); } m.ball(r * 0.36, r * 0.36, 0.025, x, y + h, z + 0.05, i === 2 ? '#a8692c' : '#ffd65a', 7, { kind: 'sway' }); }
};
const elk = (m: Mold, x: number, z: number, ry: number, down: boolean, bull: boolean): void => { const o = new Mold(); o.fade = 0; const [B, D, L] = ['#b98a5c', '#6f4a36', '#efdcc0']; o.ball(0.3, 0.32, 0.62, 0, 1.12, 0, B, 9); o.ball(0.2, 0.2, 0.14, 0, 1.2, -0.52, L, 7); for (const s of [-1, 1]) for (const e of [0.38, -0.4]) log(o, [s * 0.15, 0, e], [s * 0.15, 0.98, e * 0.95], 0.055, D, 5); const H: P3 = down ? [0, 0.42, 1.18] : [0, 1.86, 0.86]; log(o, [0, 1.25, 0.42], H, 0.15, D, 7); o.ball(0.11, 0.12, 0.2, H[0], H[1] + 0.02, H[2] + 0.12, B, 7); o.ball(0.06, 0.06, 0.06, H[0], H[1] - 0.02, H[2] + 0.3, '#3e2c28', 6); for (const s of [-1, 1]) { o.ball(0.04, 0.1, 0.05, s * 0.13, H[1] + 0.13, H[2] - 0.02, B, 5); o.ball(0.018, 0.02, 0.018, s * 0.1, H[1] + 0.05, H[2] + 0.2, '#241a1c', 5); if (bull) { const k = down ? 0.7 : 1; log(o, [s * 0.07, H[1] + 0.1, H[2]], [s * 0.34 * k, H[1] + 0.55 * k, H[2] - 0.25], 0.026, '#d9c3a0', 5); log(o, [s * 0.34 * k, H[1] + 0.55 * k, H[2] - 0.25], [s * 0.3 * k, H[1] + 0.95 * k, H[2] - 0.32], 0.022, '#d9c3a0', 5); for (const e of [0.25, 0.55, 0.85]) log(o, [s * (0.07 + 0.27 * e), H[1] + 0.1 + 0.45 * e, H[2] - 0.25 * e], [s * (0.1 + 0.27 * e), H[1] + 0.32 + 0.45 * e, H[2] + 0.14 - 0.2 * e], 0.018, '#e8d6b6', 4); } } m.stamp(o, x, ground(x, z), z, ry); };
export class Wild {
  readonly spots: THREE.Mesh[] = []; private herd: THREE.Mesh | null = null;
  constructor(readonly g: Play, readonly to: THREE.Object3D) { if (season() !== 'winter') BLOOMS.forEach(([, , x, z], i) => { const d = dice(i + 4); const o = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; for (let q = 0; q < 9; q++) flower(m, i, (d() - 0.5) * 1.3, 0, (d() - 0.5) * 0.6, 0.85 + d() * 0.45); }).geometry(), toyTown), to); o.position.set(x, path(x), z); this.spots.push(o); }); }
  /** They are there when somebody looks. */
  elks(on: boolean): void { if (on && !this.herd) { const m = new Mold(); m.fade = 0; const [x, , z] = HERD; elk(m, x, z, 1.2, false, true); elk(m, x + 2.4, z + 1.6, -1.0, true, false); elk(m, x - 2.6, z + 1.2, 1.9, true, false); elk(m, x + 1.2, z - 3, -0.5, false, false); elk(m, x - 0.9, z + 2.8, 1.5, false, false); this.herd = plant(this.g, m, this.to); } if (this.herd) this.herd.visible = on; }
}
