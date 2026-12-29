import * as THREE from 'three';
import type { TimeOfDay } from '../../game/types';
import { store } from '../../store';
import { calm } from '../../view/calm';
import { viewMaterial } from '../../view/openings';
import { paintVista } from '../../view/vista';
import type { Play } from '../play';

const sheet = (w: number, h: number): THREE.PlaneGeometry => { const q = new THREE.PlaneGeometry(w, h); q.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(16).fill(255), 4, true)); return q; };
/** What she sees through the pass: the dining room's glass wall, the lake with the lights of the town in it, and glass stars on threads. */
export function diningView(g: Play): void {
  const W = 1024; const H = 420; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const map = g.keep(new THREE.CanvasTexture(cv)); map.colorSpace = THREE.NoColorSpace; const mat = g.keep(viewMaterial(map)); const m = g.add(new THREE.Mesh(sheet(9.6, 3.94), mat)); m.position.set(0.2, 1.72, -7.4);
  const far = document.createElement('canvas'); let was: TimeOfDay | null = null;
  const paint = (t: TimeOfDay): void => {
    const x = cv.getContext('2d')!; paintVista(far, 'city', t, W, 260, 0.62); x.drawImage(far, 0, 0, W, 260); x.save(); x.translate(0, 520); x.scale(1, -1); x.drawImage(far, 0, 0, W, 260); x.restore();
    const g2 = x.createLinearGradient(0, 260, 0, H); const [a, b] = t === 'night' ? ['#1a2560cc', '#0d1540f2'] : t === 'sunset' ? ['#8f5a94b0', '#3d2f6ee6'] : ['#5fa8c8b0', '#2f7a9ce0']; g2.addColorStop(0, a!); g2.addColorStop(1, b!); x.fillStyle = g2; x.fillRect(0, 260, W, H - 260);
    for (let i = 0; i < 150; i++) { const u = (i * 377) % W; const v = 264 + ((i * 71) % 150); x.globalAlpha = 0.10 + ((i * 13) % 10) / 26; x.fillStyle = t === 'day' ? '#ffffff' : i % 3 ? '#ffd58c' : '#ffb2c8'; x.fillRect(u, v, 8 + (v - 264) * 0.30, 1.6); } x.globalAlpha = 1;
    x.fillStyle = '#6b4a34'; for (let i = 0; i <= 8; i++) x.fillRect(i * W / 8 - 3, 0, 6, H); x.fillStyle = '#e0b45c'; for (let i = 0; i <= 8; i++) x.fillRect(i * W / 8 - 1, 0, 2, H); x.fillRect(0, 40, W, 2.5); x.fillStyle = '#2b1f30'; x.globalAlpha = 0.18; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
  };
  g.p.each(() => { const t = store.get().time; if (t === was) return; if (was) map.dispose(); was = t; paint(t); map.needsUpdate = true; });
  const n = 46; const geo = g.keep(new THREE.OctahedronGeometry(0.032, 0)); const gold = g.keep(new THREE.MeshBasicMaterial({ color: '#ffe3a2', toneMapped: false })); const stars = new THREE.InstancedMesh(geo, gold, n); const o = new THREE.Object3D(); const at = Array.from({ length: n }, (_, i) => [0.2 + ((i * 0.618) % 1 - 0.5) * 5.4, 1.75 + ((i * 0.38) % 1) * 1.1, -4.4 - ((i * 0.271) % 1) * 2.4] as const);
  const set = (t: number): void => { at.forEach(([x, y, z], i) => { o.position.set(x, y + Math.sin(t * 0.6 + i) * 0.012, z); o.rotation.y = t * 0.5 + i; o.scale.set(0.8, 1.35, 0.8).multiplyScalar(0.7 + ((i * 7) % 10) / 14); o.updateMatrix(); stars.setMatrixAt(i, o.matrix); }); stars.instanceMatrix.needsUpdate = true; }; set(0); stars.frustumCulled = false; g.root.add(stars); g.p.leave(() => { stars.removeFromParent(); stars.dispose(); });
  g.p.each((_, t) => { if (!calm()) set(t); });
}
