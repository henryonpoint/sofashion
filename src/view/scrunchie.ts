import * as THREE from 'three';
import { hairName, type Look } from '../game/look';

/** Where each tied hairstyle is gathered (the rings in tools/hair.py): the middle, the way the hair runs through, how big the ring is, and 1 for a pair, given for her left side. Anyone else wears the scrunchie on the wrist. */
type Tie = [x: number, y: number, z: number, ax: number, ay: number, az: number, size: number, pair?: 1];
const PONY: Tie = [0, 1.625, -0.147, 0, 0.625, -0.781, 1.05];
const TIES: Record<string, Tie> = {
  pony: PONY, bubble: PONY, halfup: [0, 1.581, -0.204, 0, 0.371, -0.928, 0.72], topbun: [0, 1.662, -0.065, 0, 0.977, -0.215, 1.6], messybun: [0, 1.661, -0.055, 0.049, 0.971, -0.233, 1.7], lowbun: [0, 1.322, -0.23, 0, -0.27, -0.963, 1.45], manbun: [0, 1.593, -0.167, 0, 0.73, -0.684, 0.86],
  buns: [0.153, 1.61, -0.035, 0.624, 0.776, -0.095, 1.3, 1], bunstails: [0.163, 1.603, -0.026, 0.667, 0.743, -0.057, 1.2, 1], puffs: [0.193, 1.565, -0.044, 0.797, 0.589, -0.133, 0.98, 1], pigtails: [0.226, 1.361, -0.063, 0.99, 0.099, -0.099, 0.82, 1],
};
/** The ring as it was sewn (RING and RAX in tools/clothes_bay.py). */
const MID = new THREE.Vector3(0, 1.5055, -0.2705); const AXIS = new THREE.Vector3(0, 0.28, -1).normalize();

export const SCRUNCHIE = 'silk-scrunchie';
/** The shape to load for this hairstyle. */
export const scrunchieCut = (look: Look): string => (TIES[hairName(look)] ? SCRUNCHIE : `${SCRUNCHIE}-wrist`);
/** Moves the ring to where the hair is tied. The sewn piece itself stays as it is. */
export function tied<P extends { pos: Float32Array; nrm: Int8Array; h: { parts: number[][] } }>(p: P, look: Look): P {
  const t = TIES[hairName(look)]; if (!t) return p; const q = new THREE.Quaternion().setFromUnitVectors(AXIS, new THREE.Vector3(t[3], t[4], t[5]).normalize()); const pos = new Float32Array(p.pos.length); const nrm = new Int8Array(p.nrm.length); const v = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 3) { v.fromArray(p.pos, i).sub(MID).multiplyScalar(t[6]).applyQuaternion(q); pos[i] = v.x + t[0]; pos[i + 1] = v.y + t[1]; pos[i + 2] = v.z + t[2]; v.set(p.nrm[i]!, p.nrm[i + 1]!, p.nrm[i + 2]!).applyQuaternion(q); nrm[i] = v.x; nrm[i + 1] = v.y; nrm[i + 2] = v.z; }
  return { ...p, pos, nrm, h: { ...p.h, parts: p.h.parts.map((a) => { const b = [...a]; b[2] = t[7] ?? 0; return b; }) } };
}
