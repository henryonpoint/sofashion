import { sew } from '../src/view/wear';
// Development only: draws any look, outfit and pose from several angles into one picture. See tools/doll-shot.cjs.
import * as THREE from 'three';
import { randomLook, START, type Look } from '../src/game/look';
import { CLOTHES, garment, isOwn, START_OUTFIT, type Outfit, type Slot } from '../src/game/outfit';
import { Doll, type Pose } from '../src/view/doll';
import { paint, setLight, toy, world } from '../src/view/material';
import { wearPicture } from '../src/view/wearpic';
import { keepDesigns, type Design } from '../src/game/design';
const base = document.createElement('base'); base.href = '/'; document.head.append(base); THREE.ColorManagement.enabled = false;
const canvas = document.getElementById('c') as HTMLCanvasElement;
const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
export interface Shot { look?: Partial<Look>; wear?: string[]; col?: number; pose?: Pose; /** What she did for the second before. */ from?: Pose; at?: number; turn?: number; frame?: [h: number, y: number, x?: number]; seated?: boolean; time?: 'day' | 'sunset' | 'night'; light?: boolean; /** The detailed set of clothes. */ fine?: boolean; seat?: boolean; speed?: number; up?: number; give?: boolean; bare?: boolean }
const outfitOf = (ids?: string[], col = 0): Outfit => { if (!ids) return START_OUTFIT; let o: Outfit = {}; for (const id of ids) { if (isOwn(id)) { o[garment.get(id)!.slot] = { id, col: 0 }; continue; } const [n, k] = id.split(':') as [string, string?]; const g = CLOTHES.find((x) => x.id === n); if (!g) throw new Error(`no ${n}`); o[g.slot as Slot] = { id: n, col: k ? +k : Math.min(col, g.cols.length - 1) }; } if (!o.dress) o = { top: START_OUTFIT.top, bottom: START_OUTFIT.bottom, ...o }; return o; };
const cache = new Map<string, Doll>();
/** Designs to try: make([{ cut: 'plain-tee', fab: 18, a: '#…', b: '#…', motif: 1 }]) and then wear 'own:1'. tools/doll-shot.cjs does it with MAKE='[…]'. */
const make = (l: Partial<Design>[]): void => { for (const x of cache.values()) x.dispose(); cache.clear(); keepDesigns(l.map((d, i) => ({ id: `own:${i + 1}`, cut: 'plain-tee', fab: 0, a: '#ffffff', b: '#d95d78', motif: 0, name: 'Test', ...d }))); };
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
const piece = (id: string, col: number, S: number): Promise<string> => wearPicture(r, CLOTHES.find((x) => x.id === id)!, col, S, 3);
Object.assign(window, { draw, piece, make, Doll, THREE, r, setLight, START, START_OUTFIT, randomLook: () => randomLook(START), CLOTHES, ready: true });
