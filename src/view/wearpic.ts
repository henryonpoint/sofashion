import * as THREE from 'three';
import { FABRICS, MOTIFS } from '../game/design';
import { START } from '../game/look';
import { type Garment, type Slot } from '../game/outfit';
import { BONES, LONG, sew, wearMat } from './wear';

/** Small pictures of clothes made while playing: her own designs, other colors, and squares of fabric. Drawn off screen, kept in memory only. */
const VIEW: Record<Slot, [turn: number, up: number]> = { shoes: [0.75, 0.35], hat: [0.35, 0.1], glasses: [0.3, 0.06], bag: [0, 0.08], clip: [0, 0.1], jewelry: [0.3, 0.25], bottom: [0.25, 0.08], top: [0.2, 0.06], dress: [0.2, 0.06], coat: [0.2, 0.06] };
/** By sewn shape. */
const TURN: Record<string, number> = { 'round-fan': -1.3, 'braid-ribbon': Math.PI - 0.3, 'jasmine-garland': Math.PI - 0.5, 'folded-flower-pins': -0.9, 'tiny-bag': -0.3, 'knot-bag': -1.2, 'court-fan': -1.3, 'court-ribbon': 0.2, 'market-basket': -2.3, 'macaron-bag': -0.6, 'soiree-gown': Math.PI - 0.3, 'evening-clutch': 1.35, backpack: Math.PI - 0.25, tote: -2.35, 'maple-tote': -2.35, 'leather-backpack': Math.PI - 0.25, 'claw-clip': Math.PI - 0.2, 'side-bow': 0.95, barrettes: 0.5, 'shoulder-purse': -0.45, 'hair-bow': 0.25,
  'baguette-bag': -2.3, 'hobo-bag': -2.3, 'leather-tote': -2.3, 'gym-bag': -2.2, 'net-bag': -2.3, 'puffy-tote': -2.3, 'little-backpack': Math.PI - 0.25, 'top-handle-bag': 1.35, 'pearl-bag': 1.35, 'shell-clutch': 1.35, 'flower-claw': Math.PI - 0.2, 'silk-ribbon': Math.PI - 0.2, 'tortoise-barrette': Math.PI - 0.2,
  'folding-fan': -1.3, 'paper-umbrella': -1.3, 'silk-pouch': -1.2, 'blossom-hair-stick': 1.9, 'silk-scrunchie': Math.PI - 0.2 };
/** Pairs move together, and long straps run out of the picture. */
const PULL: Record<string, number> = { 'trailing-ribbons': 0.15, 'zori-and-tabi': 0.03, 'wooden-geta': 0.05, 'silk-flats': 0.05, 'evening-gloves': 0.27, 'lace-gloves': 0.27, 'hoop-earrings': 0.19, 'huggie-hoops': 0.19, 'statement-drops': 0.19, 'pearl-drops': 0.19, 'pearl-clips': 0.1, barrettes: 0.13, 'ballet-flats': 0.05, sandals: 0.05, sneakers: 0.02, 'canvas-lows': 0.02, 'high-tops': 0.02,
  'big-hoops': 0.165, 'ear-cuffs': 0.205, 'chandelier-earrings': 0.19, 'bow-earrings': 0.185, 'pearl-hoops': 0.18, 'star-clips': 0.09, 'butterfly-clips': 0.09, 'little-bows': 0.15, 'jade-tassel-drops': 0.19 }; const TOP: Record<string, number> = { 'tiny-bag': 0.70, 'market-basket': 0.74, 'macaron-bag': 0.76, tote: 0.845, 'maple-tote': 0.845, 'shoulder-purse': 0.765, 'bucket-bag': 0.74, 'saddle-bag': 0.74, 'heart-bag': 0.74, 'camera-bag': 0.74, 'phone-pouch': 0.76, 'school-satchel': 0.74 };

const still = (): THREE.ShaderMaterial => { const mat = wearMat(false); const b = mat.uniforms.bones!.value as Float32Array; for (let i = 0; i < BONES; i++) { b[i * 12] = 1; b[i * 12 + 5] = 1; b[i * 12 + 10] = 1; } return mat; };
/** Draws a scene on a clear background without touching what is on screen. */
export function snap(r: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera, w: number, h: number): HTMLCanvasElement {
  const t = new THREE.WebGLRenderTarget(w, h, { samples: 4 }); const clear = r.getClearColor(new THREE.Color()); const alpha = r.getClearAlpha(); const was = r.getRenderTarget(); const auto = r.autoClear; const cut = r.getScissorTest();
  r.setRenderTarget(t); r.setScissorTest(false); r.setClearColor('#000000', 0); r.autoClear = false; r.clear(); r.render(scene, cam); const px = new Uint8Array(w * h * 4); r.readRenderTargetPixels(t, 0, 0, w, h, px); r.setRenderTarget(was); r.setClearColor(clear, alpha); r.autoClear = auto; r.setScissorTest(cut); t.dispose();
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; const im = x.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const a = ((h - 1 - y) * w + i) * 4; const b = (y * w + i) * 4; const k = px[a + 3]!; if (!k) continue; const m = 255 / k; for (let j = 0; j < 3; j++) im.data[b + j] = px[a + j]! * m; im.data[b + 3] = k; }
  x.putImageData(im, 0, 0); return c;
}
const url = (from: HTMLCanvasElement, x: number, y: number, w: number, S: number): string => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(from, x, y, w, w, 0, 0, S, S); return c.toDataURL('image/webp', 0.9); };

/** One garment on its own, fitted to a square. */
export async function wearPicture(r: THREE.WebGLRenderer, g: Garment, col: number, S = 96, k = 2): Promise<string> {
  const cut = g.cut ?? g.id; const { geo } = await sew({ [g.slot]: { id: g.id, col } }, START, { alone: true }); const mat = still(); const [turn, up] = VIEW[g.slot];
  const scene = new THREE.Scene(); const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.rotation.y = TURN[cut] ?? turn; scene.add(m); m.updateMatrixWorld(true);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40); cam.position.set(0, 10 * Math.sin(up), 10 * Math.cos(up)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
  const box = new THREE.Box3(); const p = geo.getAttribute('position'); const pull = PULL[cut] ?? 0; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * pull); const top = TOP[cut] ?? 9; const q = new THREE.Vector3(); for (let i = 0; i < p.count; i++) if (p.getY(i) < top) box.expandByPoint(q.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse));
  const c = box.getCenter(new THREE.Vector3()); const h = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) / 2 * 1.07; cam.left = c.x - h; cam.right = c.x + h; cam.top = c.y + h; cam.bottom = c.y - h; cam.updateProjectionMatrix();
  const n = S * k; const out = snap(r, scene, cam, n, n); geo.dispose(); mat.dispose(); return url(out, 0, 0, n, S);
}

/* ---------- Kept pictures, one drawn at a time ---------- */
const kept = new Map<string, string>(); const waiting = new Map<string, { g: Garment; col: number; tell: Set<(u: string) => void> }>(); let busy = false; let renderer: THREE.WebGLRenderer | null = null;
/** The page's own renderer, handed over once at the start. */
export const drawWith = (r: THREE.WebGLRenderer): void => { renderer = r; };
export const picKey = (g: Garment, col: number): string => JSON.stringify([g.cut ?? g.id, g.fab, g.motif, g.bare, g.cols[col] ?? g.cols[0]]);
export const keptPicture = (key: string): string | undefined => kept.get(key);
/** Asks for a picture and says when it is ready. Gives back a way to stop waiting. */
export function askPicture(key: string, g: Garment, col: number, tell: (u: string) => void): () => void {
  let w = waiting.get(key); if (!w) { w = { g, col, tell: new Set() }; waiting.set(key, w); } w.tell.add(tell); if (!busy) void next();
  return () => { const q = waiting.get(key); q?.tell.delete(tell); if (q && !q.tell.size) waiting.delete(key); };
}
async function next(): Promise<void> {
  busy = true; await new Promise((f) => setTimeout(f, 20));
  for (let e = waiting.entries().next().value; e && renderer; e = waiting.entries().next().value) {
    const [key, w] = e; const u = await wearPicture(renderer, w.g, w.col).catch(() => ''); waiting.delete(key); if (u) { kept.set(key, u); if (kept.size > 90) kept.delete(kept.keys().next().value!); for (const f of w.tell) f(u); }
    await new Promise((f) => setTimeout(f, 12));
  }
  busy = false;
}

/* ---------- Squares of fabric and pictures for the chest ---------- */
const chips = new Map<string, string[]>(); const N = 132;
/** A row of cloth squares, all drawn at once. `mark`: show the small pictures instead of the fabrics. */
export function clothChips(a: string, b: string, o: { mark?: boolean; fab?: number } = {}): string[] {
  const key = JSON.stringify([a, b, o]); const old = chips.get(key); if (old) return old; if (!renderer) return []; const list = o.mark ? MOTIFS.map((_, i) => ({ fab: o.fab ?? 0, mark: i })) : FABRICS.map((f) => ({ fab: f.n, mark: 0 }));
  const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = rgb(a); const B = rgb(b); const C = 6; const R = Math.ceil(list.length / C); const scene = new THREE.Scene(); const mat = still(); const S = 20; const half = o.mark ? 0.060 : 0.066; const y0 = LONG + (o.mark ? 0.835 : 0.79);
  list.forEach((q, k) => { // a gently rolling piece of cloth, laid where it would be on her
    const n = S + 1; const pos = new Float32Array(n * n * 3); const nor = new Float32Array(n * n * 3); const at = (i: number, j: number): [number, number, number] => { const x = (i / S - 0.5) * 2 * half; const y = (j / S - 0.5) * 2 * half; return [x, y0 + y, 0.1 + 0.005 * Math.sin(x * 48 + y * 21) - x * x * 1.6]; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = at(i, j); const u = new THREE.Vector3(...at(i + 1, j)).sub(new THREE.Vector3(...p)); const v = new THREE.Vector3(...at(i, j + 1)).sub(new THREE.Vector3(...p)); const w = u.cross(v).normalize(); pos.set(p, (j * n + i) * 3); nor.set([w.x, w.y, w.z], (j * n + i) * 3); }
    const ix: number[] = []; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const e = j * n + i; ix.push(e, e + 1, e + n, e + 1, e + n + 1, e + n); }
    const flat = (v: number[]): THREE.BufferAttribute => { const u = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) u.set(v, i * 4); return new THREE.BufferAttribute(u, 4, true); }; const si = flat([0, 0, 0, 0]); si.normalized = false;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('colA', flat([...A, q.fab])); g.setAttribute('colB', flat([...B, 13])); g.setAttribute('data', flat([255, 255, q.mark * 8, 0])); g.setAttribute('si', si); g.setAttribute('sw', flat([255, 0, 0, 0])); g.setIndex(ix);
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.position.set(k % C * half * 2, -y0 - Math.floor(k / C) * half * 2, 0); scene.add(m);
  });
  const cam = new THREE.OrthographicCamera(-half, half * (2 * C - 1), half, -half * (2 * R - 1), 0.1, 20); cam.position.set(0, 0, 6); cam.updateMatrixWorld(true); const all = snap(renderer, scene, cam, C * N, R * N); scene.traverse((m) => (m as THREE.Mesh).geometry?.dispose()); mat.dispose();
  const out = list.map((_, i) => url(all, i % C * N + 2, Math.floor(i / C) * N + 2, N - 4, 100)); chips.set(key, out); if (chips.size > 16) chips.delete(chips.keys().next().value!); return out;
}
