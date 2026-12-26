import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { dateOf, dressFor, lookOf, town, WHERE } from '../game/friends';
import type { Look } from '../game/look';
import type { Outfit } from '../game/outfit';
import type { Grid } from '../game/grid';
import type { Part, Spot2 } from '../game/types';
import { store } from '../store';
import { calm } from '../view/calm';
import { backroom } from './backroom';
import { near, reach } from './bits';
import { plated, whole } from './food';
import type { House } from './house';
import { neighbour } from './neighbours';
import type { Person } from './person';
import type { Place, World } from './world';

/** A paper bag, 0.3 m wide, with a baguette and greens looking out. */
const BAG: Part[] = [
  { s: 'box', d: [0.27, 0.3, 0.17], c: '#dcb07a', r: 0.012 }, { s: 'box', d: [0.282, 0.05, 0.182], p: [0, 0.27, 0], c: '#c99a60', r: 0.012 }, { s: 'box', d: [0.245, 0.01, 0.145], p: [0, 0.316, 0], c: '#8a5f36', r: 0 },
  { s: 'flat', shape: 'heart', d: [0.1, 0.1, 0.008], p: [0, 0.1, 0.088], c: '#fff4e0' }, { s: 'cap', d: [0.032, 0.36], p: [0.075, 0.16, -0.025], e: [0, 0, -14], c: '#e0a04e', n: 10 }, ...[0, 1, 2].map((i): Part => ({ s: 'box', d: [0.05, 0.008, 0.05], p: [0.115 + i * 0.017, 0.375 + i * 0.05, -0.02], e: [0, 0, -40], c: '#c07c30', r: 0.003 })),
  ...[-0.095, -0.06, -0.03].map((x, i): Part => ({ s: 'ball', d: [0.03, 0.1, 0.022], p: [x, 0.29, -0.03 + i * 0.012], e: [8, i * 50, 16 - i * 14], c: i % 2 ? '#7fc96f' : '#4fae5c', n: 8 })),
];
/** Two or three things from a list that look out of the bag on top. */
const peek = (ids: readonly string[]): string[] => [...new Set(ids)].slice(0, 3);
export interface Guest { q: Person; /** A neighbor's id, or nobody she knows. */ id: string }

/** What the kitchen code builds with, and waiting in seconds. Nothing waited for happens once she has left. */
export function kitOf(w: World, p: Place) { const k = backroom(w, p); return { ...k, /** A dish or something to eat, freed with the rest. */ food: (parts: Part[], to: THREE.Object3D = p.built.root): THREE.Group => k.keep(plated(parts), to), pause: (secs: number): Promise<void> => new Promise((r) => k.later(secs, r)) }; }
export type Kit = ReturnType<typeof kitOf>;
/** All floor someone can walk to from here, looked up once. */
export function around(g: Grid, from: Spot2): (x: number, z: number) => boolean {
  const at = (x: number, z: number): number => Math.floor((z - g.z0) / g.cell) * g.nx + Math.floor((x - g.x0) / g.cell); const start = near(g, from); const seen = new Set([at(...start)]); const l = [at(...start)];
  for (let n = 0; n < l.length; n++) { const i = l[n]! % g.nx; const j = Math.floor(l[n]! / g.nx); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const k = (j + b) * g.nx + i + a; if (i + a < 0 || j + b < 0 || i + a >= g.nx || j + b >= g.nz || seen.has(k) || !g.free(g.x0 + (i + a + 0.5) * g.cell, g.z0 + (j + b + 0.5) * g.cell)) continue; seen.add(k); l.push(k); } }
  return (x, z) => seen.has(at(x, z));
}

/** Someone comes in by the front door, wherever furniture stands, and goes out again. Also the bag of groceries. */
export function courier(w: World, p: Place, h: House, kit: Kit) {
  let gone = false; p.leave(() => { gone = true; }); const front = h.rooms.find((r) => r.room.door.w > 0);
  /** Who comes: mostly a neighbor who is not somewhere else in this home, sometimes someone new. */
  async function who(known: boolean): Promise<{ look: Partial<Look>; outfit: Outfit; id: string }> {
    if (known || Math.random() < 0.65) {
      const s = store.get(); const day = dateOf(); const busy = new Set([...town(s, day).values()].filter((x) => x.place === p.def.id).map((x) => x.who)); const all = [...new Set(WHERE.map((x) => x.who))].filter((id) => !busy.has(id) && id !== last && !w.life.meeting.with.includes(id));
      const id = all[Math.floor(Math.random() * all.length)]; if (id) try { const n = await neighbour(id); last = id; return { look: lookOf(n, day), outfit: dressFor(n, s.season, 'street'), id }; } catch { /* not on this device: someone else comes */ }
    }
    return { ...kit.guest(Math.random() < 0.5), id: '' };
  }
  /** Free floor she can be reached from: at the front door, else behind an opening of her room, else as near to it as things allow. */
  function way(to: Spot2): Spot2 {
    const g = p.grid; const l: Spot2[] = []; if (front) l.push([front.at.x + front.room.door.x, front.at.z - front.room.d / 2 + 0.55]); const d = h.home.now!;
    for (const q of d.room.gaps ?? []) { const s = q.side === 'left' ? -1 : 1; for (const m of [1.3, 0.2, -0.5]) l.push([d.at.x + s * (d.room.w / 2 + m), d.at.z + (q.z0 + Math.min(q.z1, d.room.d / 2)) / 2]); }
    for (const at of l) { const a = near(g, at); if (Math.hypot(a[0] - at[0], a[1] - at[1]) < 0.7 && reach(g, a, to)) return a; } return near(g, [to[0] + 1.6, to[1] + 0.6], around(g, to));
  }
  const walkTo = (q: Person, to: Spot2, most = 9): Promise<void> => { let there = false; return Promise.race([new Promise<void>((r) => q.go(p.grid, to, () => { there = true; r(); })), kit.pause(most)]).then(() => { if (!there) q.halt(); }); };
  /** Next to her, on whichever side is free. */
  const beside = (q: Person, gap = 0.85): Spot2 => { const { me } = w; const s = q.x <= me.x ? -1 : 1; const g = p.grid; const can = around(g, [q.x, q.z]); const ok = (x: number, z: number): boolean => Math.hypot(x - me.x, z - me.z) > gap - 0.12 && can(x, z); return near(g, [me.x + s * gap, me.z + 0.12], ok); };
  /** In at the door. Null when nobody can come, for example without a network. */
  async function enter(known: boolean, carries: THREE.Object3D | null): Promise<Guest | null> {
    try {
      const x = await who(known); if (gone) return null; const from = way([w.me.x, w.me.z]); if (front && Math.abs(from[0] - front.at.x - front.room.door.x) < 0.8 && Math.abs(from[1] - front.at.z + front.room.d / 2) < 1.4) { front.shell.door = 1; kit.later(1.3, () => { front.shell.door = 0; }); }
      const q = await kit.join(x.look, x.outfit, from, 0); if (!q || gone) return null; q.pace = 3.3; if (carries) { q.doll.give(carries); } return { q, id: x.id };
    } catch { return null; }
  }
  /** A wave, and out the way they came. */
  function leave(q: Person): void {
    const { me } = w; q.stand(); q.face(me.x, me.z); q.act('wave', 1.2); w.say(q, ['hand', 'heart'], 1.3); let out = false; const off = (): void => { if (out || gone) return; out = true; if (p.people.includes(q)) w.remove(q); };
    kit.later(1.2, () => { if (gone || !p.people.includes(q)) return; const to = way([q.x, q.z]); q.go(p.grid, to, () => { if (front && Math.hypot(to[0] - front.at.x - front.room.door.x, to[1] - front.at.z + front.room.d / 2) < 1.4) { front.shell.door = 1; q.faceAngle(180); kit.later(0.35, () => { off(); front.shell.door = 0; }); } else off(); }); kit.later(9, off); });
  }
  const ring = (): void => { if (Math.random() < 0.5) [0, 0.09, 0.32, 0.41].forEach((t) => tone(2100, 2050, 0.28, 0.07, 'triangle', t)); else [[880, 0], [698, 0.32]].forEach(([f, t]) => tone(f!, f!, 0.6, 0.1, 'triangle', t!)); };
  /** The bag comes to her, wherever she goes. True when she has it in her hands. */
  async function meet(bag: THREE.Object3D): Promise<boolean> {
    const { me } = w; await kit.pause(0.7); if (gone) return false; ring(); w.say(me, ['bell', 'kt-bag'], 2); const [g] = await Promise.all([enter(false, bag), kit.pause(0.8)]); if (gone) return false; if (!g) { hand(bag); await kit.pause(0.5); return true; }
    const { q } = g; for (let i = 0; i < 5; i++) { await walkTo(q, beside(q)); if (gone) return false; if (Math.hypot(q.x - me.x, q.z - me.z) < 1.5 && !me.walking) break; }
    // She may be trying on clothes or moving the sofa: whoever brought it waits a little.
    q.face(me.x, me.z); w.say(q, ['kt-bag', 'heart'], 1.8); for (let i = 0; i < 20 && w.busy; i++) { await kit.pause(0.5); if (gone) return false; }
    if (!me.walking && !me.sitting) me.face(q.x, q.z); await kit.pause(0.75); if (gone) return false; q.doll.give(null); sfx.pick(); const free = !w.busy; if (free) hand(bag); await kit.pause(0.5); if (gone) return false; w.say(me, ['heart'], 1.3); leave(q); await kit.pause(1.1); return free;
  }
  const hand = (bag: THREE.Object3D): void => { w.me.doll.give(bag); if (!w.me.sitting && !w.me.walking) w.me.act('hold', 1.6); };

  const food = {
    bag(ids: readonly string[]): THREE.Group { const o = kit.make(BAG); o.removeFromParent(); const hold = new THREE.Group(); peek(ids).forEach((id, i) => { const k = kit.food(whole(id), hold); const b = new THREE.Box3().setFromObject(k); const s = 0.13 / Math.max(0.05, b.max.x - b.min.x, b.max.y - b.min.y); if (b.isEmpty()) return; k.scale.setScalar(Math.min(1.3, s)); k.position.set([-0.015, 0.05, -0.075][i]!, 0.29, [0.04, 0.05, 0.045][i]!); k.rotation.set(0.2, i * 2, i ? 0.25 : -0.2); }); o.add(hold); o.position.set(0.02, -0.14, 0.05); const all = new THREE.Group(); all.add(o); return kit.keep(all, holder); },
    gone(bag: THREE.Object3D): void { if (bag.parent && bag.parent !== holder) { w.me.doll.give(null); } bag.removeFromParent(); kit.drop(bag); },
    /** They hop one after the other in a high arc and are put away. */
    async hop(ids: readonly string[], from: () => [number, number, number], to: THREE.Vector3, land: (at: THREE.Vector3) => void): Promise<void> {
      const T = 0.62; ids.forEach((id, i) => kit.later(0.25 + i * 0.16, () => { if (gone) return; const o = kit.food(whole(id)); const a = from(); sfx.pick(); const s = calm() ? 1 : 1.35; kit.play(T, (k) => { o.position.set(a[0] + (to.x - a[0]) * k, a[1] + (to.y - a[1]) * k + Math.sin(k * Math.PI) * 0.75, a[2] + (to.z - a[2]) * k); o.rotation.set(0, k * 6, k * (calm() ? 0 : 3)); o.scale.setScalar(s * (k < 0.15 ? 0.4 + k * 4 : k > 0.85 ? Math.max(0.05, 1 - (k - 0.85) * 5) : 1)); }, () => { kit.drop(o); if (!gone) land(to); }); }));
      await kit.pause(0.35 + ids.length * 0.16 + T);
    },
  };
  /** Where a bag waits before somebody has it in their hands: not in the picture. */
  const holder = new THREE.Group();
  return { food, meet, enter, leave, walkTo, beside, way };
}
let last = '';
export type Courier = ReturnType<typeof courier>;
