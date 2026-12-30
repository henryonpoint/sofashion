import * as THREE from 'three';
import list from '../../data/sorority/rooms.json';
import type { RoomDef } from '../../game/types';
import { store } from '../../store';
import { fillFrame, type Frame } from '../../view/frame';
import { Shell } from '../../view/shell';
import { Vista } from '../../view/vista';
import { walls } from '../house';
import type { Place, World } from '../world';

export type RoomId = 'garden' | 'living' | 'foyer' | 'kitchen' | 'dressing';
/** Where the rooms are: the middle, and how wide. The garden has no walls of its own. */
export const ROOMS = list as unknown as RoomDef[];
const G = { id: 'garden', w: 9.2, d: 5.6, h: 3.5 };
export const midOf = (id: RoomId): number => (id === 'garden' ? ROOMS.find((r) => r.id === 'living')!.at![0] - 4.2 - 0.184 - G.w / 2 : ROOMS.find((r) => r.id === id)!.at![0]);
const spec = (id: RoomId): { w: number; d: number; h: number } => (id === 'garden' ? G : ROOMS.find((r) => r.id === id)!);
export const ALL: RoomId[] = ['garden', 'living', 'foyer', 'kitchen', 'dressing'];

/** The walls, floors and windows of the house, and which room she is in. */
export class House {
  readonly shells = new Map<RoomId, Shell>(); private frames = new Map<string, Frame>(); /** Buttons at the bottom cover this many pixels. */ low = 84;
  constructor(readonly w: World, p: Place) {
    for (const r of ROOMS) { const id = r.id as RoomId; const s = new Shell(r, 'white', 'white', id === 'living'); s.root.position.set(r.at![0], 0, r.at![1]); s.set(r.start); s.look(store.get().time); s.update(1); p.built.root.add(s.root); this.shells.set(id, s); }
    w.rooms = ALL.map((id) => ({ x: midOf(id), z: 0, w: spec(id).w, d: spec(id).d }));
    const garden = { ...G, at: [midOf('garden'), 0] } as unknown as RoomDef; const gap = ROOMS.find((r) => r.id === 'living')!.gaps!.find((g) => g.side === 'left')!;
    const row = [...ALL].map((id) => (id === 'garden' ? { ...garden, gaps: [{ ...gap, side: 'right' }] } as RoomDef : ROOMS.find((r) => r.id === id)!)); const down = row.slice(0, 4);
    for (const [x, z, a, b] of walls(down, p.def.area)) p.grid.block(x, z, a, b, 0, 0.12);
    // Between the kitchen and upstairs there is nothing.
    const k = midOf('kitchen') + spec('kitchen').w / 2; const u = midOf('dressing') - spec('dressing').w / 2; p.grid.block((k + u) / 2, 0, u - k, 7, 0, 0.12);
    const far = new Vista('campus', midOf('garden') - 6, -15, 60, -9, 11, -0.6); p.built.root.add(far.mesh); far.look(store.get().time);
    let time = store.get().time; p.each((dt) => {
      if (store.get().time !== time) { time = store.get().time; far.look(time); for (const s of this.shells.values()) s.look(time); }
      const c = w.cam; const half = Math.tan(c.fov * Math.PI / 360) * c.aspect; const e = c.matrixWorld.elements; const cx = c.position.x + e[8]! / Math.max(0.3, e[10]!) * -c.position.z;
      for (const [id, s] of this.shells) { s.root.visible = Math.abs(midOf(id) - cx) - spec(id).w / 2 < half * (c.position.z + 2.8) + 0.8; if (s.root.visible) s.update(dt); } far.mesh.visible = Math.abs(midOf('garden') - cx) < 14;
    });
    w.fill = (x, sw, sh) => { if (sw >= sh * 0.8) return null; const id = this.at(x); const key = `${id} ${sw} ${sh} ${this.low}`; let f = this.frames.get(key); if (!f) this.frames.set(key, f = fillFrame(spec(id), 62 / sh, (this.low + 12) / sh, w.cam.fov)); return f; };
    p.leave(() => { for (const s of this.shells.values()) s.dispose(); far.dispose(); });
  }
  at(x: number): RoomId { return ALL.reduce((a, b) => (Math.abs(midOf(b) - x) - spec(b).w / 2 < Math.abs(midOf(a) - x) - spec(a).w / 2 ? b : a)); }
  get now(): RoomId { return this.at(this.w.me.doll.group.position.x); }
}
/** The curved stairs in the foyer: 0 is the foot, 1 the top. The same numbers as STAIR in tools/more_sorority.py. */
export const STAIR = { cx: 0.15, cz: -0.15, r: 2.05, from: 118, h: 2.82, n: 17 };
export function onStairs(t: number, side = 0): { at: [number, number, number]; face: number } {
  const a = STAIR.from * (1 - t) * Math.PI / 180; const r = STAIR.r + side; const y = t <= 0 ? 0 : Math.min(STAIR.h, Math.ceil(t * STAIR.n) * STAIR.h / STAIR.n);
  return { at: [STAIR.cx + r * Math.sin(a), y, STAIR.cz - r * Math.cos(a)], face: a * 180 / Math.PI - 90 };
}
export const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
