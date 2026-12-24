import * as THREE from 'three';
import type { Guide } from '../game/placement';

/** Thin lines in the room that show what a thing being moved lines up with. Two meshes at most, kept and reused. */
export class Guides {
  readonly root = new THREE.Group(); private geo = new THREE.BoxGeometry(1, 1, 1); private mat = new THREE.MeshBasicMaterial({ color: '#ff5a92', transparent: true, opacity: 0, depthTest: false }); private list: THREE.Mesh[] = []; private on = false;
  private a = new THREE.Vector3(); private b = new THREE.Vector3();
  constructor() { for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(this.geo, this.mat); m.visible = false; m.renderOrder = 6; this.list.push(m); this.root.add(m); } }
  set(l: readonly Guide[]): void { this.on = l.length > 0; if (!this.on) return; this.list.forEach((m, i) => { const g = l[i]; m.visible = !!g; if (!g) return; this.a.set(...g.a); this.b.set(...g.b); m.position.copy(this.a).add(this.b).multiplyScalar(0.5); const s = 0.016; m.scale.set(Math.max(s, Math.abs(this.a.x - this.b.x)), Math.max(s, Math.abs(this.a.y - this.b.y)), Math.max(s, Math.abs(this.a.z - this.b.z))); }); }
  update(dt: number): void { const o = this.mat.opacity; this.mat.opacity = o + ((this.on ? 0.85 : 0) - o) * (1 - Math.exp(-dt * 18)); if (!this.on && this.mat.opacity < 0.02) for (const m of this.list) m.visible = false; }
  dispose(): void { this.geo.dispose(); this.mat.dispose(); this.root.removeFromParent(); }
}
