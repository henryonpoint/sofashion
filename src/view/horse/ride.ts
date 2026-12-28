import * as THREE from 'three';
import type { Doll } from '../doll';
import { toyMaterial } from '../material';
import type { Saddle } from '../poses';
import type { HorseView } from './index';

const N = 9; const mat = toyMaterial({ double: true }); const v = new THREE.Vector3(); const w = new THREE.Vector3(); const s = new THREE.Vector3(1, 1, 1); const q = new THREE.Quaternion(); const m = new THREE.Matrix4();
/** Somebody in the saddle: the doll sits on the moving back, her hands hold the reins, and the reins hang to the bit in a soft curve. */
export class Rider {
  readonly saddle: Saddle; private rein: THREE.Mesh<THREE.BufferGeometry>; private hand = [new THREE.Vector3(), new THREE.Vector3()]; private turn = 0; private roll = 0;
  constructor(readonly horse: HorseView, readonly doll: Doll, leather = '#6b3a22', western = false) {
    this.saddle = { p: 0, walk: 0, trot: 0, canter: 0, air: 0, pitch: 0, roll: 0, girth: horse.girth, one: western, knees: western ? 0 : 0.4 };
    const g = new THREE.BufferGeometry(); const n = N * 2 * 2; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const c = new THREE.Color(leather); const col = new Uint8Array(n * 4); for (let i = 0; i < n; i++) col.set([c.r * 255, c.g * 255, c.b * 255, 0], i * 4); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); const ix: number[] = []; for (let k = 0; k < 2; k++) for (let i = 0; i < N - 1; i++) { const a = (k * N + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); this.rein = new THREE.Mesh(g, mat); this.rein.frustumCulled = false; horse.group.add(this.rein);
    horse.ridden = true; doll.pose = 'sit'; doll.seated = true; doll.drive = { turn: 0, how: 'horse', saddle: this.saddle }; doll.speed = 0;
  }
  /** After the horse has moved. */
  update(dt: number, t: number): void {
    const h = this.horse; const o = this.saddle; const k = 1 - Math.exp(-dt * 6); o.p = h.steps.phase; o.walk = h.steps.mix.walk * Math.min(1, Math.abs(h.speed)); o.trot = h.steps.mix.trot; o.canter = h.steps.mix.canter; o.girth = h.girth;
    h.group.updateMatrixWorld(true); h.seat.matrixWorld.decompose(v, q, w); const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); o.pitch = e.x; this.roll += (e.z - this.roll) * k; o.roll = this.roll; o.air += ((h.hopping ? 1 : 0) - o.air) * (1 - Math.exp(-dt * 9)); this.turn += (Math.max(-1, Math.min(1, h.turn * 0.8)) - this.turn) * k;
    const d = this.doll; d.seated = true; d.pose = 'sit'; d.drive ??= { turn: 0, how: 'horse', saddle: o }; d.drive.turn = this.turn; const g = d.group; if (g.parent && g.parent !== h.group.parent) h.group.parent?.add(g); g.position.copy(v); g.quaternion.copy(q); g.scale.setScalar(g.scale.x); d.update(dt, t); void s;
    // Reins, from the bit to her hands, in the space of the horse.
    m.copy(h.group.matrixWorld).invert(); g.updateMatrixWorld(true); d.wrists(this.hand[0]!, this.hand[1]!); const P = this.rein.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < 2; i++) { const a = h.bit[i]!; const b = this.hand[o.one ? 0 : i]!.applyMatrix4(i && o.one ? ID : m); const side = i ? -1 : 1; const L = a.distanceTo(b); for (let j = 0; j < N; j++) { const u = j / (N - 1); v.lerpVectors(a, b, u); v.y -= Math.sin(u * Math.PI) * (0.030 + 0.05 * L * (o.one ? 2.2 : 0.8)); v.x += side * Math.sin(u * Math.PI) * 0.045; const n = (i * N + j) * 2; P.setXYZ(n, v.x, v.y + 0.0075, v.z); P.setXYZ(n + 1, v.x, v.y - 0.0075, v.z); } } P.needsUpdate = true; this.rein.geometry.computeVertexNormals();
  }
  dispose(): void { this.horse.ridden = false; this.doll.seated = false; this.doll.drive = null; this.doll.group.rotation.set(0, this.doll.group.rotation.y, 0); this.rein.geometry.dispose(); this.rein.removeFromParent(); }
}
const ID = new THREE.Matrix4();
