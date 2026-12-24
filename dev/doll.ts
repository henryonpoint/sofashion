// Development only: draws any look, outfit and pose from several angles into one picture. See tools/doll-shot.cjs.
import * as THREE from 'three';
import { randomLook, START, type Look } from '../src/game/look';
import { CLOTHES, START_OUTFIT, type Outfit, type Slot } from '../src/game/outfit';
import { Doll, type Pose } from '../src/view/doll';
import { paint, setLight, toy, world } from '../src/view/material';
import { BONES, sew, wearMat } from '../src/view/wear';
const base = document.createElement('base'); base.href = '/'; document.head.append(base); THREE.ColorManagement.enabled = false;
const canvas = document.getElementById('c') as HTMLCanvasElement;
const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
export interface Shot { look?: Partial<Look>; wear?: string[]; col?: number; pose?: Pose; /** What she did for the second before. */ from?: Pose; at?: number; turn?: number; frame?: [h: number, y: number, x?: number]; seated?: boolean; time?: 'day' | 'sunset' | 'night'; light?: boolean; /** The detailed set of clothes. */ fine?: boolean; seat?: boolean; speed?: number; up?: number; give?: boolean; bare?: boolean }
const outfitOf = (ids?: string[], col = 0): Outfit => { if (!ids) return START_OUTFIT; let o: Outfit = {}; for (const id of ids) { const [n, k] = id.split(':') as [string, string?]; const g = CLOTHES.find((x) => x.id === n); if (!g) throw new Error(`no ${n}`); o[g.slot as Slot] = { id: n, col: k ? +k : Math.min(col, g.cols.length - 1) }; } if (!o.dress) o = { top: START_OUTFIT.top, bottom: START_OUTFIT.bottom, ...o }; return o; };
const cache = new Map<string, Doll>();
async function draw(shots: Shot[], W = 300, H = 420, cols = 5, clear = false): Promise<object> {
  const rows = Math.ceil(shots.length / cols); r.setPixelRatio(1); r.setSize(W * Math.min(cols, shots.length), H * rows); r.setClearColor('#f0e2ea', clear ? 0 : 1); r.setScissorTest(false); r.clear(); r.setScissorTest(true); let most = { calls: 0, tris: 0 };
  for (const [i, s] of shots.entries()) {
    const look = { ...START, ...s.look }; const key = JSON.stringify([look, s.wear, s.col, s.light, s.fine]); let d = cache.get(key); if (!d) { if (cache.size > 12) { for (const x of cache.values()) x.dispose(); cache.clear(); } d = await Doll.make(look, outfitOf(s.wear, s.col), { light: !!s.light }); if (s.fine) (d as unknown as { body: THREE.Mesh }).body.geometry = (await sew(outfitOf(s.wear, s.col), look, { fine: true })).geo; (d as unknown as { seed: number }).seed = 0; cache.set(key, d); }
    const scene = new THREE.Scene(); scene.add(d.group); setLight(s.time ?? 'day', false); if (s.time === 'night') { world.uLampPos.value[0]!.set(-1.2, 2, 1.2, 4); world.uLampCol.value[0]!.set(0.9, 0.65, 0.35); } else world.uLampCol.value[0]!.set(0, 0, 0);
    d.pose = s.pose ?? 'idle'; d.seated = !!s.seated || s.pose === 'sit'; d.speed = d.pose === 'walk' ? s.speed ?? 2.1 : 0; const sit = d.seated && d.pose !== 'lie'; d.group.position.set(0, d.pose === 'lie' ? 0.5 : sit ? 0.46 : 0, 0); d.group.rotation.y = s.turn ?? 0;
    const box = (w: number, h: number, dd: number, y: number, z: number): void => { const m = new THREE.Mesh(paint(new THREE.BoxGeometry(w, h, dd), '#cfe3f5'), toy); m.position.set(0, y, z); const g = new THREE.Group(); g.add(m); g.rotation.y = s.turn ?? 0; scene.add(g); };
    if (sit) box(0.5, 0.46, 0.45, 0.23, -0.10); if (d.pose === 'lie') box(0.9, 0.5, 2, 0.25, 0); if (s.give) { const m = new THREE.Mesh(paint(new THREE.CylinderGeometry(0.03, 0.024, 0.09, 12), '#ffffff'), toy); d.give(m); } else d.give(null);
    const at = s.at ?? 1; const o = d as unknown as { step: number; t0: number }; d.update(0, 0); o.t0 = 0; o.step = 0;
    if (s.from) { // stand (or sit) first, then change
      const end = { p: d.pose, s: d.seated, v: d.speed, g: d.group.position.clone() }; const sat = s.from === 'sit'; d.pose = s.from; d.seated = sat; d.speed = s.from === 'walk' ? 2.1 : 0; d.group.position.set(0, sat ? 0.46 : 0, sat ? 0 : 0.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.turn ?? 0); if (!sit && !sat) d.group.position.copy(end.g);
      d.group.updateMatrixWorld(true); for (let t = -1; t < 0; t += 1 / 60) d.update(1 / 60, t); d.pose = end.p; d.seated = end.s; d.speed = end.v; d.group.position.copy(end.g); d.group.updateMatrixWorld(true);
    }
    for (let t = 0; t < at; t += 1 / 60) d.update(1 / 60, t);
    d.group.updateMatrixWorld(true); d.update(0, at);
    const [fh, fy, fx] = s.frame ?? [1.98, 0.865, 0]; const cam = new THREE.PerspectiveCamera(18, W / H, 0.1, 40); const D = fh / 2 / Math.tan(Math.PI / 20) * 1.0; const e = s.up ?? 0.05; cam.position.set(fx ?? 0, fy + D * Math.sin(e), D * Math.cos(e)); cam.lookAt(fx ?? 0, fy, 0);
    const x = (i % cols) * W; const y = (rows - 1 - Math.floor(i / cols)) * H; r.setViewport(x, y, W, H); r.setScissor(x, y, W, H); r.render(scene, cam); most = { calls: Math.max(most.calls, r.info.render.calls), tris: Math.max(most.tris, r.info.render.triangles) }; d.group.removeFromParent();
  }
  return most;
}
/** One garment on its own, fitted to a square with a clear background. */
const VIEW: Partial<Record<Slot, [turn: number, up: number]>> = { shoes: [0.75, 0.35], hat: [0.35, 0.1], glasses: [0.3, 0.06], bag: [0, 0.08], clip: [0, 0.1], jewelry: [0.3, 0.25], bottom: [0.25, 0.08], top: [0.2, 0.06], dress: [0.2, 0.06], coat: [0.2, 0.06] };
const TURN: Record<string, number> = { backpack: Math.PI - 0.25, tote: -2.35, 'claw-clip': Math.PI - 0.2, 'side-bow': 0.95, barrettes: 0.5, 'shoulder-purse': -0.45, 'hair-bow': 0.25 };
/** Pairs move together, and long straps run out of the picture. */
const PULL: Record<string, number> = { 'hoop-earrings': 0.19, barrettes: 0.13, 'ballet-flats': 0.05, sandals: 0.05, sneakers: 0.02, 'high-tops': 0.02 }; const TOP: Record<string, number> = { tote: 0.845, 'shoulder-purse': 0.765 };
async function piece(id: string, col: number, S: number): Promise<string> {
  const g = CLOTHES.find((x) => x.id === id)!; const { geo } = await sew({ [g.slot]: { id, col } }, START, { alone: true }); const mat = wearMat(); const b = mat.uniforms.bones!.value as Float32Array; for (let i = 0; i < BONES; i++) { b[i * 12] = 1; b[i * 12 + 5] = 1; b[i * 12 + 10] = 1; }
  const scene = new THREE.Scene(); const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.rotation.y = TURN[id] ?? VIEW[g.slot]![0]; scene.add(m); setLight('day', false); world.uLampCol.value[0]!.set(0, 0, 0); m.updateMatrixWorld(true);
  const up = VIEW[g.slot]![1]; const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40); cam.position.set(0, 10 * Math.sin(up), 10 * Math.cos(up)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
  const box = new THREE.Box3(); const p = geo.getAttribute('position'); const pull = PULL[id] ?? 0; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * pull); const top = TOP[id] ?? 9; const q = new THREE.Vector3(); for (let i = 0; i < p.count; i++) if (p.getY(i) < top) box.expandByPoint(q.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse));
  const c = box.getCenter(new THREE.Vector3()); const h = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) / 2 * 1.07; cam.left = c.x - h; cam.right = c.x + h; cam.top = c.y + h; cam.bottom = c.y - h; cam.updateProjectionMatrix();
  r.setPixelRatio(1); r.setSize(S * 3, S * 3); r.setClearColor('#000000', 0); r.setScissorTest(false); r.setViewport(0, 0, S * 3, S * 3); r.clear(); r.render(scene, cam); geo.dispose(); mat.dispose();
  const out = document.createElement('canvas'); out.width = out.height = S; const x = out.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, 0, S, S); return out.toDataURL();
}
Object.assign(window, { draw, piece, Doll, THREE, r, setLight, START, START_OUTFIT, randomLook: () => randomLook(START), CLOTHES, ready: true });
