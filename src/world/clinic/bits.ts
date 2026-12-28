import * as THREE from 'three';
import type { Part } from '../../game/types';
import { buildProp } from '../../view/build';
import type { Body, Hit } from './body';

const M = new THREE.Matrix4(); const L = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const S = new THREE.Vector3(); const E = new THREE.Euler();
interface Bit { bone: number; p: THREE.Vector3; r: number; k: number; to: number; s: number; col: THREE.Color; world: THREE.Vector3; /** Seconds of care it still needs. */ need: number }
/** Many little things on somebody: cat hair, foam, itchy dots. They move with the body, come and go softly, and cost one draw. */
export class Bits {
  readonly list: Bit[] = []; private mesh: THREE.InstancedMesh; private frames = new Map<number, THREE.Matrix4>();
  constructor(private body: Body, root: THREE.Object3D, kind: 'hair' | 'foam' | 'dot', private most = 160, private care = 0) {
    const part: Part = kind === 'hair' ? { s: 'tube', d: [0.0016], pts: [[-0.014, 0, 0.001], [-0.006, 0.005, 0.004], [0.004, -0.002, 0.004], [0.014, 0.003, 0.001]], c: '#ffffff', n: 2 } : { s: 'ball', d: kind === 'foam' ? [1, 1, 1] : [1, 1, 0.35], p: [0, -1, 0], c: '#ffffff', n: 12 };
    const o = buildProp({ parts: [part] }); const m = o.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; this.mesh = new THREE.InstancedMesh(m.geometry, m.material, most); this.mesh.count = 0; this.mesh.frustumCulled = false; const g = this.mesh.geometry; const c = g.getAttribute('color'); if (kind === 'hair') for (let i = 0; i < c.count; i++) c.setXYZ(i, 0.86, 0.58, 0.30); else if (kind === 'dot') for (let i = 0; i < c.count; i++) c.setXYZ(i, 0.94, 0.50, 0.44); root.add(this.mesh);
  }
  private frame(b: number): THREE.Matrix4 { let m = this.frames.get(b); if (!m) { m = new THREE.Matrix4(); this.frames.set(b, m); this.body.frame(b, m); } return m; }
  add(h: Hit, bone: number, r: number): void { if (this.list.length >= this.most) return; this.frames.clear(); const p = h.at.clone().applyMatrix4(M.copy(this.frame(bone)).invert()); this.list.push({ bone, p, r, k: 0, to: 1, s: Math.random() * 6.28, col: new THREE.Color(), world: h.at.clone(), need: this.care }); }
  /** How many are near a place in the world, and what becomes of them. */
  near(p: THREE.Vector3, r: number, to: number): number { let n = 0; for (const b of this.list) if (b.to !== to && b.world.distanceTo(p) < r) { b.to = to; n++; } return n; }
  get left(): number { return this.list.filter((b) => b.to > 0.5).length; }
  /** One that is still there. */
  some(i: number): THREE.Vector3 | null { const l = this.list.filter((b) => b.to > 0.5); return l.length ? l[i % l.length]!.world : null; }
  step(dt: number): void {
    this.frames.clear(); let n = 0; for (const b of this.list) { b.k += (b.to - b.k) * Math.min(1, dt * 7); b.world.copy(b.p).applyMatrix4(this.frame(b.bone)); if (b.k < 0.03) continue; const r = b.r * b.k; Q.setFromEuler(E.set(0, 0, b.s)); L.compose(b.world, Q, S.setScalar(r)); this.mesh.setMatrixAt(n++, L); } this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; for (let i = this.list.length - 1; i >= 0; i--) if (this.list[i]!.to <= 0 && this.list[i]!.k < 0.03) this.list.splice(i, 1);
  }
  free(): void { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.dispose(); }
}
