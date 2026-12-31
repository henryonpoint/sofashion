import * as THREE from 'three';
import type { Part, Season } from '../../../game/types';
import { toyTown } from '../../../view/material';
import { mold, blend } from '../../drive/mesh';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { mtFolk } from '../folk';
import { BARN } from './scene';

/** The little band of the barn dance: a fiddler and a guitar player on bales in the back, and dusk in the windows behind them. */
const { sin, abs } = Math; const X = BARN.x; const BACK = BARN.z - BARN.d + 0.1; const SEAT = 1.27; /** How much lower they are than standing. */ const LOW = 0.36; const wood = '#b5622f';
const FIDDLE: Part[] = [{ s: 'ball', d: [0.095, 0.105, 0.035], p: [0, 0, 0], c: wood, n: 12 }, { s: 'ball', d: [0.075, 0.08, 0.034], p: [0, 0.12, 0], c: wood, n: 12 }, { s: 'cyl', d: [0.016, 0.24, 0.016], p: [0, 0.17, 0.02], c: '#4a2c22', n: 6 }, { s: 'box', d: [0.03, 0.1, 0.008], p: [0, -0.06, 0.036], c: '#4a2c22' }];
const BOW: Part[] = [{ s: 'cyl', d: [0.007, 0.56, 0.007], p: [0, -0.1, 0], c: '#6b4030', n: 5 }, { s: 'box', d: [0.006, 0.5, 0.004], p: [0.02, -0.07, 0], c: '#fff6e4' }];
const GUITAR: Part[] = [{ s: 'ball', d: [0.17, 0.15, 0.055], p: [0, 0, 0], c: '#e0a052', n: 14 }, { s: 'ball', d: [0.13, 0.12, 0.054], p: [0, 0.18, 0], c: '#e0a052', n: 14 }, { s: 'ball', d: [0.05, 0.05, 0.012], p: [0, 0.09, 0.054], c: '#4a2c22', n: 10 }, { s: 'box', d: [0.045, 0.5, 0.025], p: [0, 0.26, 0.03], c: '#6b4030' }, { s: 'box', d: [0.07, 0.11, 0.025], p: [0, 0.76, 0.03], c: '#4a2c22' }];
export class Band {
  readonly l: Person[] = []; private own: THREE.Object3D[] = []; private on = false; private pane: THREE.Mesh;
  constructor(readonly g: Play) {
    const sky = ['#ffd08a', '#ffb07c', '#f58d86', '#c9759f', '#8a66ac', '#5f5598']; this.pane = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; for (const s of [-1, 1]) { const x = X + s * 2.3; const z = BACK + 0.142; for (let i = 0; i < 12; i++) { const y = 1.62 + i * 0.085; const k = i / 11 * 4.99; const f = Math.floor(k); m.quad([x - 0.53, y, z], [x + 0.53, y, z], [x + 0.53, y + 0.085, z], [x - 0.53, y + 0.085, z], blend(sky[f]!, sky[f + 1]!, k - f), 'glow'); } for (const [a, h, c] of [[-0.25, 0.42, '#6b5688'], [0.2, 0.33, '#57487a']] as const) m.tri([x + a - 0.28, 1.62, z + 0.004], [x + a + 0.33, 1.62, z + 0.004], [x + a, 1.62 + h, z + 0.004], c); m.box(0.07, 1.03, 0.03, x, 1.61, z, '#fff3e2'); m.box(1.08, 0.07, 0.03, x, 2.1, z, '#fff3e2'); } }).geometry(), toyTown)); this.pane.visible = false;
  }
  open(season: Season, beat: () => number): void {
    this.on = true; this.pane.visible = true; const { g } = this; const { w } = g; for (const [x, y, z, r, c] of [[X, 3, -8.2, 7, '#e09a55'], [X, 2.7, -10.6, 5, '#b8703c']] as const) w.extraLamps.push({ at: new THREE.Vector3(x, y, z), r, col: c });
    [1, 0].forEach((fiddle) => { const s = fiddle ? -1 : 1; const at: [number, number] = [X + s * 1.32, BACK + 0.62]; const f = mtFolk(season, { spot: 'dance', guy: !fiddle, old: !fiddle }); g.join(f.look, f.outfit, at, s * -8, (q) => {
      if (!this.on) { w.remove(q); return; } this.l.push(q); q.sit([at[0], SEAT, at[1]], s * -8, 'idle'); const add = (p: Part[]): THREE.Group => { const o = g.make(p, q.doll.group); this.own.push(o); return o; }; const it = add(fiddle ? FIDDLE : GUITAR); const bow = fiddle ? add(BOW) : null;
      if (fiddle) { it.rotation.set(-1.15, 0, 0.5, 'ZXY'); } else it.rotation.set(-0.12, 0, -1.2);
      q.doll.tune = (p, t) => { const b = beat() * Math.PI; const k = sin(b * 2); p.r.head = [0.06 + abs(sin(b)) * 0.05, sin(t * 0.9) * 0.14, s * -0.05 + sin(b) * 0.05]; p.r.chest = [0.02, sin(b) * 0.05, sin(b) * 0.03]; const [L, R] = p.arm; if (fiddle) { L.h = [0.2, 0.98, 0.33]; L.e = [0.7, -0.9, -0.2]; R.h = [0.10 + k * 0.06, 1.0 - k * 0.03, 0.3]; R.e = [1, -0.1, -0.3]; } else { L.h = [0.36, 0.9, 0.2]; L.e = [0.9, -0.6, -0.3]; R.h = [0.05, 0.72 + k * 0.04, 0.26]; R.e = [1, -0.2, -0.4]; } for (const a of p.arm) { a.f = [-0.5, 0.1, 0.8]; a.n = [0, -0.4, -0.9]; } if (bow) { bow.position.set(-0.02 + k * 0.05, 1.02 - LOW + k * 0.02, 0.33); bow.rotation.set(0.1, 0, 1.25); } };
      if (fiddle) it.position.set(0.09, 1.0 - LOW, 0.2); else it.position.set(-0.04, 0.72 - LOW, 0.17);
    }); });
  }
  close(): void { this.on = false; this.pane.visible = false; const { g } = this; g.w.extraLamps.length = 0; for (const o of this.own) g.drop(o); this.own = []; for (const q of this.l) { q.doll.tune = null; g.w.remove(q); } this.l.length = 0; }
}
