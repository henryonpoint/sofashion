import * as THREE from 'three';
import type { CarView } from '../../view/cars';
import type { World } from '../world';

/** Her cats and dogs who are out with her ride along: on free seats at the back, turned to the window, or between the front seats. Call once they are here; the car carries them from then on. */
export function petsIn(w: World, v: CarView, model = ''): number {
  const mine = w.pets.mine; if (!mine.length) return 0; w.pets.hold = true; const free = v.seats.slice(1).filter((s) => !s.who); const back = free.filter((s) => s.p[2] < v.seats[0]!.p[2] - 0.2); const seats = [...back, ...free.filter((s) => !back.includes(s))]; const a = v.seats[0]!; const b = v.seats[1] ?? a;
  // In the pickup they stand in the back, in the wind: as high as its floor is.
  if (model === 'pickup') {
    v.group.updateMatrixWorld(true); const ray = new THREE.Raycaster(); const down = new THREE.Vector3(0, -1, 0); mine.forEach((q, i) => { const [x, z] = [(i % 2 ? -0.32 : 0.32) * (mine.length > 1 ? 1 : 0.4), -v.size[0] * 0.24 - Math.floor(i / 2) * 0.5]; ray.set(v.group.localToWorld(new THREE.Vector3(x, 3, z)), down); const h = ray.intersectObject(v.group, true).find((e) => (e.object as THREE.Mesh).isMesh); const y = h ? v.group.worldToLocal(h.point.clone()).y : 0.7; v.group.add(q.doll.group); q.put([x, Math.min(1.1, y), z], (i % 2 ? -1 : 1) * 28); q.rest = 'sit'; q.busyT = 1e9; q.doll.joy = 4; }); return mine.length;
  }
  mine.forEach((q, i) => {
    const s = seats[i]; const o = s ?? a; const side = Math.sign(o.p[0]) || (i % 2 ? -1 : 1); o.on.add(q.doll.group);
    // Close to the window, so that a nose fits out of it.
    if (s) q.put([s.p[0] + side * 0.13, s.p[1] + 0.06, s.p[2] + 0.1], side * 38); else q.put([(a.p[0] + b.p[0]) / 2 + (i % 2 ? 0.12 : -0.05), a.p[1] + 0.02, a.p[2] - 0.34 - i * 0.05], i % 2 ? 25 : -15);
    q.rest = 'sit'; q.busyT = 1e9; q.doll.joy = 4;
  }); return mine.length;
}
