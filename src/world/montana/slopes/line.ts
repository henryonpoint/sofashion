import * as THREE from 'three';
import { toyTown } from '../../../view/material';
import { Mold } from '../../drive/mesh';
import type { Play } from '../../play';
import { Crowd, holder, type Seat } from '../../rides/kit';
import { Glow, plant } from '../nature';
import { chairs } from './air';
import { IRON, LIFT, log } from './build';
import { ground } from './land';

/** The chairs that come round at the foot of the mountain and go up over the trees. */
export class Line {
  private rest: THREE.InstancedMesh; private hold: THREE.Object3D[] = []; private crowd: Crowd; private s = 0; private glow = new Glow();
  constructor(g: Play, to: THREE.Object3D) {
    const [x, z0] = [LIFT[0], LIFT[1] - 0.9]; const m = new Mold(); m.fade = 0; const n = 9; for (let i = 0; i < n; i++) { const z = -26 - i * 24; const y = ground(x, z); m.cyl(0.24, 0.16, this.y(z) + 0.5 - y, x, y - 0.2, z, '#3f6f76', 7); m.box(3.6, 0.22, 0.2, x, this.y(z) + 0.34, z, '#3f6f76', { under: true }); this.glow.add(x, this.y(z) + 0.2, z + 0.3, 3); }
    for (const s of [-1, 1]) for (let z = z0; z > -226; z -= 12) log(m, [x + s * 1.24, this.y(z), z], [x + s * 1.24, this.y(z - 12), z - 12], 0.028, IRON, 4); plant(g, m, to); this.glow.done(g, to);
    const k = 12; this.rest = g.add(new THREE.InstancedMesh(chairs().geometry(), toyTown, k), to); this.rest.frustumCulled = false; for (let i = 0; i < k; i++) this.hold.push(holder(g, to)); this.crowd = new Crowd(g, this.hold.flatMap((on, i): Seat[] => (i % 3 === 2 ? [] : [{ on, p: [-0.5, -2.36, -0.02], ry: 0, who: null }, { on, p: [0.45, -2.36, -0.02], ry: 0, who: null }])), [x, 12, -90], 130);
  }
  private y(z: number): number { const d = -6.3 - z; return 3.5 + Math.min(5.2, Math.max(0, d) * 0.3) + ground(LIFT[0], Math.min(z, -8)) * Math.min(1, Math.max(0, d) / 12); }
  step(dt: number, on: boolean): void {
    if (!on) return; this.s += dt * 1.5; const [x, z0] = [LIFT[0], LIFT[1] - 0.9]; const far = 170; const L = far * 2; this.hold.forEach((o, i) => { const s = (this.s + i * L / 12) % L; const up = s < far; const d = up ? s : L - s; const turn = Math.max(0, 1 - d / 1.6); const e = up ? -1 : 1; const z = z0 - d; o.position.set(x + e * 1.24 * Math.sqrt(1 - turn * turn), this.y(z), z + turn * 1.24); o.rotation.y = (up ? Math.PI : 0) + (up ? 1 : -1) * turn * Math.PI / 2; o.updateMatrix(); this.rest.setMatrixAt(i, o.matrix); }); this.rest.instanceMatrix.needsUpdate = true; this.crowd.step();
  }
}
