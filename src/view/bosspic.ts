import * as THREE from 'three';
import { studioLight } from './swatch';
import { snap } from './wearpic';

/** A little picture of something made of parts, on nothing. The thing itself is thrown away afterwards unless `keep`. */
export function pictureOf(r: THREE.WebGLRenderer, o: THREE.Object3D, S = 150, yaw = -26, keep = false): string {
  const scene = new THREE.Scene(); const home = o.parent; scene.add(o); o.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(o); const mid = box.getCenter(new THREE.Vector3()); const a = -yaw * Math.PI / 180; const dir = new THREE.Vector3(Math.sin(a), 0.32, Math.cos(a)).normalize();
  const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60); cam.position.copy(mid).addScaledVector(dir, 12); cam.lookAt(mid); cam.updateMatrixWorld(true); let far = 0; const t = Math.tan(10 * Math.PI / 180); const v = new THREE.Vector3();
  for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse); far = Math.max(far, Math.max(Math.abs(v.x), Math.abs(v.y)) / t + v.z + 12); } cam.position.copy(mid).addScaledVector(dir, far * 0.98); cam.updateMatrixWorld(true);
  const back = studioLight(); try { return snap(r, scene, cam, S, S).toDataURL('image/webp', 0.9); } finally { back(); if (keep) { if (home) home.add(o); else o.removeFromParent(); } else o.traverse((m) => (m as THREE.Mesh).geometry?.dispose()); }
}
