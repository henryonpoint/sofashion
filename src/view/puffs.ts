import * as THREE from 'three';
import { calm } from './calm';

const MAX = 160;
export interface Burst { n?: number; cols: string[]; up?: number; out?: number; size?: number; life?: number; fall?: number; box?: [number, number, number]; flat?: boolean }
/** Dust, crumbs, bubbles, petals and confetti: one draw for all of them. */
export class Puffs {
  readonly mesh: THREE.InstancedMesh; private bits: { p: THREE.Vector3; v: THREE.Vector3; s: number; t: number; life: number; fall: number; r: number; flat: boolean }[] = []; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private c = new THREE.Color(); private cols: THREE.Color[] = [];
  constructor() {
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: 'varying vec3 c; varying vec3 n; void main(){ c=instanceColor; n=normal; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.0);} ', fragmentShader: 'varying vec3 c; varying vec3 n; void main(){ gl_FragColor=vec4(c*(0.9+0.1*smoothstep(-0.4,0.6,n.y)),1.0);} ' }), MAX);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); this.mesh.count = 0; this.mesh.visible = false; this.mesh.frustumCulled = false;
  }
  burst(at: THREE.Vector3, o: Burst): void {
    const still = calm(); const n = still ? Math.min(4, o.n ?? 12) : o.n ?? 12; const b = o.box ?? [0.1, 0.05, 0.1];
    for (let i = 0; i < n && this.bits.length < MAX; i++) {
      const a = Math.random() * 6.283; const r = (still ? 0.15 : o.out ?? 0.6) * (0.4 + Math.random() * 0.6); const col = o.cols[i % o.cols.length]!;
      this.bits.push({ p: new THREE.Vector3(at.x + (Math.random() - 0.5) * 2 * b[0], at.y + (Math.random() - 0.5) * 2 * b[1], at.z + (Math.random() - 0.5) * 2 * b[2]), v: new THREE.Vector3(Math.cos(a) * r, (still ? 0.15 : o.up ?? 0.6) * (0.5 + Math.random() * 0.7), Math.sin(a) * r), s: (o.size ?? 0.045) * (0.6 + Math.random() * 0.7), t: 0, life: (o.life ?? 0.7) * (0.7 + Math.random() * 0.5), fall: o.fall ?? 0.6, r: Math.random() * 6, flat: !!o.flat }); this.cols.push(new THREE.Color(col));
    }
  }
  update(dt: number): void {
    if (!this.bits.length) { this.mesh.visible = false; return; } let k = 0;
    for (let i = 0; i < this.bits.length; i++) {
      const b = this.bits[i]!; b.t += dt; if (b.t >= b.life) continue; b.v.y -= b.fall * dt * 3; b.v.multiplyScalar(Math.exp(-dt * 1.8)); b.p.addScaledVector(b.v, dt); if (b.p.y < 0.02) { b.p.y = 0.02; b.v.y = 0; }
      const f = b.t / b.life; const s = b.s * Math.min(1, f * 8) * Math.sqrt(1 - f); this.e.set(b.r + b.t * 5, b.r, b.t * 4); this.q.setFromEuler(this.e); this.m.compose(b.p, this.q, new THREE.Vector3(s, b.flat ? s * 0.2 : s, b.flat ? s * 0.7 : s)); this.mesh.setMatrixAt(k, this.m); this.c.copy(this.cols[i]!); this.mesh.setColorAt(k, this.c); this.bits[k] = b; this.cols[k] = this.cols[i]!; k++;
    }
    this.bits.length = k; this.cols.length = k; this.mesh.count = k; this.mesh.visible = k > 0; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor!.needsUpdate = true;
  }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); this.mesh.removeFromParent(); }
}
