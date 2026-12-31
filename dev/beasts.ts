// Development only: contact sheets of the wild animals of Montana. window.sheet([{ kind, yaw, v, secs, mood, lie }], width, height, columns)
import * as THREE from 'three';
import { setLight } from '../src/view/material';
import { Kind, type Mood } from '../src/world/montana/valley/beast';
import { Birds } from '../src/world/montana/valley/birds';
import { ANIMALS } from '../src/world/montana/valley/kinds';
THREE.ColorManagement.enabled = false; const r = new THREE.WebGLRenderer({ canvas: document.getElementById('c') as HTMLCanvasElement, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
interface Shot { bird?: 'eagle' | 'perch' | 'blue'; kind: keyof typeof ANIMALS; yaw?: number; up?: number; tall?: number; cy?: number; cz?: number; v?: number; secs?: number; mood?: Mood; lie?: number; far?: boolean; turn?: number }
function sheet(shots: Shot[], W = 400, H = 300, cols = 4): object {
  const rows = Math.ceil(shots.length / cols); r.setPixelRatio(1); r.setSize(W * Math.min(cols, shots.length), H * rows); r.setClearColor('#cfdcae'); r.setScissorTest(false); r.clear(); r.setScissorTest(true); const out: Record<string, unknown> = {}; setLight('day', false);
  shots.forEach((s, i) => { const t0 = performance.now(); const [spec, how] = ANIMALS[s.kind]; const k = new Kind(spec, how, 2, () => 0); out[s.kind] = [Math.round(performance.now() - t0), k.tris]; const b = k.add(0, 0, 0); b.mood = s.mood ?? 'stand'; b.want = s.lie ?? 0; if (s.v) b.walk([[0, 900]], s.v); const scene = new THREE.Scene(); scene.add(k.group); if (s.bird) { const h = new Birds(s.bird, 1); const q = h.put(0, 0, 0, 0); q.beat = s.v ?? 0; for (let j = 0; j < 40; j++) q.update(1 / 60, j / 60); scene.clear(); scene.add(h.group); (globalThis as { H?: Birds }).H = h; }
    const g = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40).rotateX(-Math.PI / 2).scale(0.5, 1, 1), new THREE.MeshBasicMaterial({ color: '#b3c38f' })); g.position.y = -0.005; scene.add(g);
    const cam = new THREE.PerspectiveCamera(14, W / H, 0.5, 100); const f = new THREE.Frustum(); for (let q = 0; q < (s.secs ?? 1.5) * 60; q++) b.update(1 / 60, q / 60); const tall = s.tall ?? 2.4; const d = tall / 2 / Math.tan(7 * Math.PI / 180); const [y, u] = [(s.yaw ?? 90) * Math.PI / 180, (s.up ?? 6) * Math.PI / 180]; const c = new THREE.Vector3(0, s.cy ?? tall * 0.42, b.z + (s.cz ?? 0.2)); g.position.z = b.z; cam.position.set(c.x + Math.sin(y) * Math.cos(u) * d, c.y + Math.sin(u) * d, c.z + Math.cos(y) * Math.cos(u) * d); cam.lookAt(c); cam.updateMatrixWorld(); f.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); k.step(0, 1, cam, f, s.far ? 0.01 : 1e5); if (s.bird) (globalThis as { H?: Birds }).H!.step(0, 1, cam, f, 1e5);
    const [x, yy] = [(i % cols) * W, (rows - 1 - Math.floor(i / cols)) * H]; r.setViewport(x, yy, W, H); r.setScissor(x, yy, W, H); r.render(scene, cam); k.dispose(); }); return out;
}
Object.assign(window, { sheet, ready: true });
