import * as THREE from 'three';
import { colorsOf, toItem, type PieceDraft } from '../game/pieces';
import type { ItemDef } from '../game/types';
import { buildProp, ITEMS, slotsOf } from './build';
import { studioLight } from './swatch';
import { snap } from './wearpic';

/** A design of hers, or something with a name that has no picture in the big sheets: a plate she painted. */
export type Drawn = PieceDraft | { item: string }; const lookOf = (p: Drawn): { def: ItemDef; col: string[] } => ('item' in p ? { def: ITEMS[p.item]!, col: slotsOf(ITEMS[p.item], 0) } : { def: toItem({ ...p, id: 'pc-draft', name: '' }), col: colorsOf(p) });
/** Pictures of furniture she designed, or is still designing, and of plates she painted. Drawn off screen one at a time and kept in memory only. */
let renderer: THREE.WebGLRenderer | null = null; const kept = new Map<string, string>(); const waiting = new Map<string, { p: Drawn; S: number; tell: Set<(u: string) => void> }>(); let busy = false;
export const drawPiecesWith = (r: THREE.WebGLRenderer): void => { renderer = r; };
export const pieceKey = (p: Drawn, S = 128): string => 'item' in p ? `${p.item} ${S}` : JSON.stringify([p.kind, p.w, p.h, p.d, p.o, p.dye, S]);
export const keptPiece = (key: string): string | undefined => kept.get(key);
export function piecePicture(r: THREE.WebGLRenderer, p: Drawn, S: number): string {
  const { def, col } = lookOf(p); const o = buildProp({ parts: def.parts, col }); const scene = new THREE.Scene(); scene.add(o); const box = new THREE.Box3().setFromObject(o); const mid = box.getCenter(new THREE.Vector3());
  const dir = (def.place === 'wall' ? new THREE.Vector3(0.28, 0.1, 1) : def.place === 'rug' ? new THREE.Vector3(0.1, 1.3, 1) : new THREE.Vector3(0.6, 0.42, 1)).normalize(); const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60); cam.position.copy(mid).addScaledVector(dir, 12); cam.lookAt(mid); cam.updateMatrixWorld(true);
  // Close enough to fill the picture: measured on the corners of its box, a little tighter for round things.
  let far = 0; const t = Math.tan(10 * Math.PI / 180); const v = new THREE.Vector3(); for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse); far = Math.max(far, Math.max(Math.abs(v.x), Math.abs(v.y)) / t + v.z + 12); } cam.position.copy(mid).addScaledVector(dir, far * 0.99); cam.updateMatrixWorld(true);
  const back = studioLight(); let c: HTMLCanvasElement; try { c = snap(r, scene, cam, S, S); } finally { back(); o.traverse((m) => (m as THREE.Mesh).geometry?.dispose()); } return c.toDataURL('image/webp', 0.9);
}
/** Asks for a picture and says when it is ready. Gives back a way to stop waiting. */
export function askPiece(p: Drawn, S: number, tell: (u: string) => void): () => void {
  const key = pieceKey(p, S); let w = waiting.get(key); if (!w) { w = { p, S, tell: new Set() }; waiting.set(key, w); } w.tell.add(tell); if (!busy) void next();
  return () => { const q = waiting.get(key); q?.tell.delete(tell); if (q && !q.tell.size) waiting.delete(key); };
}
async function next(): Promise<void> {
  busy = true; await new Promise((f) => setTimeout(f, 16));
  for (let e = waiting.entries().next().value; e && renderer; e = waiting.entries().next().value) {
    const [key, w] = e; waiting.delete(key); let u = kept.get(key) ?? ''; if (!u) { try { u = piecePicture(renderer, w.p, w.S); } catch { /* no picture then */ } } if (u) { kept.set(key, u); if (kept.size > 160) kept.delete(kept.keys().next().value!); for (const f of w.tell) f(u); }
    await new Promise((f) => setTimeout(f, 8));
  }
  busy = false;
}
