import * as THREE from 'three';
import type { Vec3 } from '../game/types';
import { WALL } from '../view/shell';
import type { Decorator } from './decorate';
import type { House } from './house';
import type { World } from './world';

/** What has to be seen: her head and the dish, and which way she looks. `also`: other heads and bodies, that must not be in front either. */
export interface Shot { mid: THREE.Vector3; head: Vec3; dish: Vec3; r: number; ry: number; tall: number; wide: number; also: Vec3[] }
export interface View { yaw: number; pitch: number; clear?: number; /** What is still in front, by room. */ block: { d: Decorator; id: string }[] }
const HEAD = 0.25; const D = Math.PI / 180; const NEAR = 1.9;

/**
 * The best side to look from: nothing between us and her head or the dish. It goes around lamps, shelves, plants and people, and only reports what no side can avoid.
 * `gone`: things that are out of sight. Things that stand elsewhere for now are taken where they are.
 */
export function closeup(w: World, h: House, d: Decorator, s: Shot, gone: (d: Decorator, id: string) => boolean): View {
  const cam = new THREE.Vector3(); const fwd = new THREE.Vector3(); const side = new THREE.Vector3(); const up = new THREE.Vector3(); const at = new THREE.Vector3(); const dir = new THREE.Vector3(); const ray = new THREE.Raycaster(); const lr = new THREE.Ray(); const m = new THREE.Mesh<THREE.BufferGeometry>(); m.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); const v = new THREE.Vector3();
  const c = w.stage.canvas; const far = Math.max(s.tall, s.wide / (c.clientWidth / c.clientHeight)) / (2 * Math.tan(w.cam.fov / 2 * D));
  const near = h.rooms.filter((r) => Math.abs(r.at.x - d.at.x) < (r.room.w + d.room.w) / 2 + 0.5); const m4 = new THREE.Matrix4(); const e = new THREE.Euler(); const one = new THREE.Vector3(1, 1, 1);
  const list = near.flatMap((r) => r.state.items.flatMap((i) => { if (gone(r, i.id)) return []; const q = r.furniture.pose(i); const l = r.furniture.live.get(i.id); const pos = l && l.o.parent === r.furniture.root ? l.o.position.clone() : new THREE.Vector3(q.x, q.y, q.z); m4.compose(pos.add(r.at), new THREE.Quaternion().setFromEuler(e.set(0, q.rot * Math.PI / 2, 0)), one); const box = new THREE.Box3(); const geos: THREE.BufferGeometry[] = []; for (const [k, g] of r.furniture.shapes(i.item, i.col, i.own)) { if (k === 'halo') continue; g.computeBoundingBox(); box.union(g.boundingBox!); geos.push(g); } return [{ d: r, id: i.id, mat: m4.clone(), inv: m4.clone().invert(), box, geos }]; }));
  /** Seen from here: how much is hidden, and by what. */
  const test = (yaw: number, pitch: number): { hide: number; clear: number; block: View['block'] } => {
    const a = yaw * D; const cp = Math.cos(pitch * D); fwd.set(-Math.sin(a) * cp, -Math.sin(pitch * D), -Math.cos(a) * cp); cam.copy(s.mid).addScaledVector(fwd, -far); side.set(Math.cos(a), 0, -Math.sin(a)); up.crossVectors(side, fwd);
    // From far to the side we look through a wall: it is cut away up to a little before her.
    const X = d.room.w / 2 + WALL / 2; const cross = Math.abs(cam.x - d.at.x) > X ? (X * Math.sign(cam.x - d.at.x) + d.at.x - s.mid.x) / (cam.x - s.mid.x) : 1; const cut = cross < 1 && s.mid.z + (cam.z - s.mid.z) * cross < d.at.z + d.room.d / 2 + 0.6; const clear = cut ? NEAR : 16; const from = Math.max(0.2, far - clear);
    let hide = 0; const block = new Map<string, View['block'][number]>();
    const look = (x: number, y: number, z: number, k: number, own: boolean): void => {
      at.set(x, y, z); dir.subVectors(at, cam); const len = dir.length() - 0.03; dir.normalize(); const start = from / dir.dot(fwd); let seen = true;
      if (cut) { const t = (X * Math.sign(cam.x - d.at.x) + d.at.x - cam.x) / dir.x; if (t > start && t < len) seen = false; }
      // Heads and shoulders: hers in front of the dish, and those of whoever eats with her.
      for (const q of own ? [s.head, ...s.also] : s.also) for (const [y0, r] of [[0, HEAD], [-0.42, 0.17]] as const) { v.set(q[0] - cam.x, q[1] + y0 - cam.y, q[2] - cam.z); const t = v.dot(dir); if (t < len && v.addScaledVector(dir, -t).lengthSq() < (r * 0.92) ** 2) seen = false; }
      ray.set(cam, dir); ray.near = start; ray.far = len; for (const i of list) {
        lr.copy(ray.ray).applyMatrix4(i.inv); if (!lr.intersectBox(i.box, v)) continue; m.matrixWorld.copy(i.mat); for (const g of i.geos) { m.geometry = g; const l: THREE.Intersection[] = []; m.raycast(ray, l); if (!l.length) continue; seen = false; block.set(`${i.d.id}/${i.id}`, { d: i.d, id: i.id }); break; }
      }
      if (!seen) hide += k;
    };
    const [hx, hy, hz] = s.head; look(hx, hy, hz, 2, false); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; const o = HEAD * 0.95; const [u, t] = [Math.cos(q) * o, Math.sin(q) * o]; look(hx + side.x * u + up.x * t, hy + up.y * t, hz + side.z * u + up.z * t, 1, false); }
    const [px, py, pz] = s.dish; look(px, py + 0.05, pz, 3, true); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; look(px + Math.cos(q) * s.r * 0.92, py + 0.03, pz + Math.sin(q) * s.r * 0.92, 1, true); }
    return { hide, clear, block: [...block.values()] };
  };
  const all: { yaw: number; pitch: number; k: number }[] = []; for (let yaw = -65; yaw <= 65; yaw += 5) for (let pitch = 10; pitch <= 50; pitch += 5) { const face = Math.cos((s.ry - yaw) * D); all.push({ yaw, pitch, k: Math.abs(yaw) * 0.009 + Math.abs(pitch - 22) * 0.02 + (1 - face) * 0.7 }); } all.sort((a, b) => a.k - b.k);
  let best: View = { yaw: 0, pitch: 20, block: [] }; let low = Infinity; for (const q of all) { if (q.k >= low) break; const t = test(q.yaw, q.pitch); const k = q.k + t.hide * 0.6; if (k < low) { low = k; best = { yaw: q.yaw, pitch: q.pitch, block: t.block, ...(t.clear < 16 ? { clear: t.clear } : null) }; } }
  m.material.dispose(); return best;
}
