import * as THREE from 'three';
import type { Part } from '../../game/types';
import { buildProp } from '../../view/build';
import { PLACES, type Place, type World } from '../world';

const B = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, r = 0): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r });
/** A folding sign with a little pink car on it, leaning as such signs do. */
const board: Part[] = [
  ...[-1, 1].flatMap((s): Part[] => [{ ...B(0.72, 1.02, 0.045, 0, 0.02, s * 0.17, '#5b3aa8', 0.05), e: [s * -9, 0, 0] }]), { ...B(0.6, 0.84, 0.02, 0, 0.13, 0.195, '#fff4e4', 0.04), e: [-9, 0, 0] },
  ...([[0.4, 0.1, 0, 0.42, '#ff6f9f', 0.045], [0.25, 0.1, -0.02, 0.5, '#ff6f9f', 0.04], [0.09, 0.055, -0.075, 0.515, '#bfeaff', 0.01], [0.09, 0.055, 0.035, 0.515, '#bfeaff', 0.01]] as const).map(([w, h, x, y, c, r]): Part => ({ ...B(w, h, 0.03, x, y, 0.205 - (y - 0.13) * 0.16, c, r), e: [-9, 0, 0] })),
  ...[-0.12, 0.12].map((x): Part => ({ s: 'cyl', d: [0.05, 0.04], p: [x, 0.42, 0.165], e: [81, 0, 0], c: '#3c3550', n: 14 })), { s: 'flat', d: [0.13, 0.12, 0.02], p: [0, 0.72, 0.112], e: [-9, 0, 0], shape: 'heart', c: '#ffc62e', n: 3 },
  ...[-0.16, 0.16].map((x): Part => ({ s: 'flat', d: [0.09, 0.09, 0.02], p: [x, 0.74, 0.108], e: [-9, 0, 0], shape: 'star', c: '#ff6f9f', n: 2 })), { s: 'box', d: [0.02, 0.02, 0.4], p: [0.33, 0.3, 0], c: '#ffc62e', r: 0 }, { s: 'box', d: [0.02, 0.02, 0.4], p: [-0.33, 0.3, 0], c: '#ffc62e', r: 0 },
];
/** As long as she has no car, one sign downtown shows the way to the showroom. That is all. */
export function invite(_w: World, p: Place): void {
  if (p.def.id !== 'street' || !PLACES.includes('motors')) return; const at: [number, number] = [-3.5, 1.95];
  const o = buildProp({ parts: board }); o.position.set(at[0], 0, at[1]); o.rotation.y = -0.16; p.built.root.add(o); p.leave(() => o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }));
  p.grid.block(at[0], at[1], 0.7, 0.4); p.tap({ id: 'carsign', label: 'Car showroom', icon: 'c-mini', at: [at[0], 0, at[1]], box: [0.9, 1.1, 0.6], stand: [at[0] - 0.75, at[1] - 0.5], act: 'go:motors' });
}
