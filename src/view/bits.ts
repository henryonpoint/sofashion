import * as THREE from 'three';

type Kind = 'steam' | 'heart' | 'star' | 'dot';
interface Bit { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; life: number; s: number; fall: number; c: THREE.Color }
const MAX = 48;
const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); const e = new THREE.Euler(); const v = new THREE.Vector3(); const k3 = new THREE.Vector3();

function heart(): THREE.Shape {
  const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.25, -0.25, -0.55, -0.05, -0.5, 0.22); s.bezierCurveTo(-0.46, 0.5, -0.12, 0.52, 0, 0.26);
  s.bezierCurveTo(0.12, 0.52, 0.46, 0.5, 0.5, 0.22); s.bezierCurveTo(0.55, -0.05, 0.25, -0.25, 0, -0.5); return s;
}
function star(): THREE.Shape { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 0.25 : 0.52; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return s; }

/** Little bits that float away: steam, hearts, stars and confetti. At most one draw per kind, and none while nothing is flying. */
export class Puffs {
  readonly group = new THREE.Group();
  private all = new Map<Kind, { mesh: THREE.InstancedMesh; bits: Bit[] }>();
  private kind(k: Kind): { mesh: THREE.InstancedMesh; bits: Bit[] } {
    let a = this.all.get(k);
    if (!a) {
      const g = k === 'steam' ? new THREE.SphereGeometry(0.5, 10, 7) : k === 'dot' ? new THREE.CircleGeometry(0.5, 12) : new THREE.ShapeGeometry(k === 'heart' ? heart() : star(), 6);
      const mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: k === 'steam' ? 0.42 : 1, side: THREE.DoubleSide, depthWrite: k !== 'steam' }), MAX);
      mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.count = 0; mesh.setColorAt(0, new THREE.Color('#ffffff')); a = { mesh, bits: [] }; this.all.set(k, a); this.group.add(mesh);
    }
    return a;
  }
  /** Send up `n` bits from a point. `size` is in metres. */
  add(k: Kind, x: number, y: number, z: number, n = 3, size = 0.08, cols: string[] = [{ steam: '#ffffff', heart: '#ff5a92', star: '#ffc94d', dot: '#ff8fb8' }[k]]): void {
    const { bits } = this.kind(k); const R = (r: number): number => (Math.random() - 0.5) * r;
    for (let i = 0; i < n && bits.length < MAX; i++) bits.push({ x: x + R(size * 1.4), y: y + R(size), z: z + R(size), vx: R(0.25), vy: 0.22 + Math.random() * 0.2, vz: R(0.1), t: -i * 0.09, life: 1.1 + Math.random() * 0.6, s: size * (0.7 + Math.random() * 0.6), fall: 0, c: new THREE.Color(cols[i % cols.length]) });
  }
  /** A burst that flies out and falls. */
  party(x: number, y: number, z: number, n = 30): void {
    const cols = ['#ff5a92', '#ffc94d', '#9be8cc', '#9a72e8', '#8fd3ff'];
    for (let i = 0; i < n; i++) { const k: Kind = i % 5 === 0 ? 'star' : i % 5 === 1 ? 'heart' : 'dot'; const { bits } = this.kind(k); if (bits.length >= MAX) continue; const a = Math.random() * 6.28; const s = 0.5 + Math.random() * 0.9; bits.push({ x, y, z, vx: Math.cos(a) * s, vy: 1.6 + Math.random() * 1.2, vz: Math.sin(a) * s * 0.5 + 0.2, t: 0, life: 1.7 + Math.random() * 0.6, s: k === 'dot' ? 0.05 : 0.09, fall: 3.2, c: new THREE.Color(cols[i % 5]) }); }
  }
  update(dt: number): void {
    for (const [k, { mesh, bits }] of this.all) {
      let n = 0;
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]!; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } if (b.t < 0) continue;
        b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        const u = b.t / b.life; const s = b.s * Math.min(1, u * 6) * (k === 'steam' ? 0.6 + u : 1) * Math.min(1, (1 - u) * 3);
        q.setFromEuler(e.set(-0.25, k === 'steam' ? 0 : Math.sin(b.t * 5 + i) * 0.7, k === 'steam' ? 0 : Math.sin(b.t * 3 + i) * 0.3));
        mesh.setMatrixAt(n, m.compose(v.set(b.x + Math.sin(b.t * 4 + i) * 0.015, b.y, b.z), q, k3.setScalar(Math.max(0.0001, s)))); mesh.setColorAt(n, b.c); n++;
      }
      mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  dispose(): void { for (const { mesh } of this.all.values()) { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); mesh.dispose(); } this.all.clear(); this.group.removeFromParent(); }
}
