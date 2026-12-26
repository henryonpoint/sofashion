import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { perch } from '../game/holidays';
import { isCooker, isFridge, isHot, toolOf, type Tool } from '../game/kitchen';
import { recipe } from '../game/pantry';
import { footprint } from '../game/placement';
import type { Part, Rot, Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { Puffs } from '../view/bits';
import { calm } from '../view/calm';
import { ITEMS } from '../view/build';
import { dish } from '../view/food-parts';
import { near } from './bits';
import { around, type Courier, type Guest, type Kit } from './courier';
import type { Decorator } from './decorate';
import type { House } from './house';
import type { Place, World } from './world';

const BITES = 5; const PLATE = 0.17;
/** A place to eat: where she sits or stands, which way she looks, and where the dish goes. */
interface Setting { stand: Spot2; seat: Vec3 | null; ry: number; plate: Vec3; table: string }
const TOOLS: Record<Exclude<Tool, 'hand'>, Part[]> = {
  fork: [{ s: 'cap', d: [0.006, 0.13], p: [0, -0.02, 0], c: '#d9d5df', n: 6 }, { s: 'box', d: [0.026, 0.014, 0.006], p: [0, 0.1, 0], c: '#d9d5df', r: 0.003 }, ...[-1, 0, 1].map((x): Part => ({ s: 'cap', d: [0.0032, 0.04], p: [x * 0.01, 0.108, 0], c: '#d9d5df', n: 5 }))],
  spoon: [{ s: 'cap', d: [0.006, 0.14], p: [0, -0.02, 0], c: '#d9d5df', n: 6 }, { s: 'ball', d: [0.018, 0.026, 0.008], p: [0, 0.105, 0], c: '#d9d5df', n: 10 }],
  sticks: [-1, 1].map((x): Part => ({ s: 'cyl', d: [0.0045, 0.2, 0.003], p: [x * 0.011, -0.03, 0], e: [0, 0, x * 3], c: '#a8683f', n: 6 })),
};

/** The plate, and the food on it in portions, so that it gets less with every bite. */
export function portions(parts: readonly Part[]): { plate: Part[]; food: Part[][] } {
  const wide = (p: Part): number => Math.max(p.d[0] ?? 0, ...(p.pts ?? []).map((q) => Math.abs(q[0] ?? 0))) * (['cyl', 'lathe', 'torus', 'ball', 'dome'].includes(p.s) ? 2 : 1); const low = (p: Part): number => p.p?.[1] ?? 0;
  // The first broad, low things are what it is served on.
  const plate: Part[] = []; const rest: Part[] = []; for (const p of parts) (low(p) < 0.03 && wide(p) > 0.2 && p.s !== 'ball' && rest.length < 2 ? plate : rest).push(p); if (!plate.length && rest.length > 1) plate.push(rest.shift()!);
  const size = (p: Part): number => wide(p) * (p.d[1] ?? p.d[0] ?? 0.01); rest.sort((a, b) => low(b) - low(a) || size(a) - size(b)); const food: Part[][] = Array.from({ length: BITES }, () => []); rest.forEach((p, i) => food[Math.min(BITES - 1, Math.floor(i / rest.length * BITES))]!.push(p)); return { plate, food: food.filter((f) => f.length) };
}

/** Eating what she cooked: she carries it to a table, sits down if she can, and sometimes a neighbor comes to share it. */
export function serve(w: World, p: Place, h: House, d: Decorator, kit: Kit, people: Courier): (id: string, first: boolean) => Promise<void> {
  let gone = false; let meal = 0; const { me } = w; const puffs = new Puffs(); w.scene.add(puffs.group); p.leave(() => { gone = true; puffs.dispose(); });
  /** A hot dish on the table. */
  let hot: Vec3 | null = null; let steam = 0; p.each((dt) => { puffs.update(dt); if (hot && (steam -= dt) < 0) { steam = calm() ? 1 : 0.42; puffs.add('steam', hot[0], hot[1] + 0.09, hot[2], 1, 0.1); } });
  /** Tables, islands and counters of a room, with free places on them. */
  function settings(r: Decorator, can: (x: number, z: number) => boolean): { sit: Setting[]; stand: Setting[] } {
    const sit: Setting[] = []; const stand: Setting[] = []; const g = p.grid; const X = r.at.x; const Z = r.at.z; const things = r.state.items;
    const tops = things.flatMap((i) => { const def = ITEMS[i.item]!; const s = def.surfaces?.find((q) => q.y > 0.66 && q.y < 1.04 && q.w * q.d > 0.2); if (!s || i.on || i.wall || def.place !== 'floor' || def.size[1] > 1.1 || isCooker(i.item) || isFridge(i.item)) return []; const q = r.furniture.pose(i); const [hw, hd] = footprint(def, i.rot); return [{ i, y: q.y + s.y, x: q.x, z: q.z, hw: hw / 2, hd: hd / 2, on: things.filter((k) => k.on === i.id).map((k) => { const o = r.furniture.pose(k); const [a, b] = footprint(ITEMS[k.item]!, o.rot as Rot); return { x: o.x, z: o.z, a: a / 2, b: b / 2 }; }) }]; });
    /** The free point on a table closest to a wish. */
    const free = (t: (typeof tops)[number], x: number, z: number): [number, number, number] => {
      let best: [number, number, number] = [x, z, -1]; let score = -9; const m = PLATE - 0.03; const cx = Math.max(0, t.hw - m); const cz = Math.max(0, t.hd - m);
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const u = Math.min(t.x + cx, Math.max(t.x - cx, x + a * 0.08)); const v = Math.min(t.z + cz, Math.max(t.z - cz, z + b * 0.08)); const room = Math.min(0.02, ...t.on.map((k) => Math.max(Math.abs(u - k.x) - k.a, Math.abs(v - k.z) - k.b) - m)); const e = room * 8 - Math.hypot(u - x, v - z); if (e > score) { score = e; best = [u, v, room]; } } return best;
    };
    for (const i of things) {
      const def = ITEMS[i.item]!; if (!def.seats || def.cat !== 'rest' || i.on || def.size[0] > 2.2) continue; const q = r.furniture.pose(i); const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2);
      for (const o of def.seats) {
        if (o.pose === 'lie') continue; const [a, y, b] = perch(def, o); const x = q.x + a * c + b * s; const z = q.z - a * s + b * c; const ry = q.rot * 90 + (o.ry ?? 0); const fx = Math.sin(ry * Math.PI / 180); const fz = Math.cos(ry * Math.PI / 180);
        for (const t of tops) {
          const up = t.y - q.y - y; if (up < 0.16 || up > 0.5) continue; const ex = Math.max(0, Math.abs(x - t.x) - t.hw); const ez = Math.max(0, Math.abs(z - t.z) - t.hd); if (Math.hypot(ex, ez) > 0.55 || (t.x - x) * fx + (t.z - z) * fz < 0.1) continue; const [u, v, room] = free(t, x + fx * 0.46, z + fz * 0.46); if (Math.hypot(u - x, v - z) > 0.85 || (u - x) * fx + (v - z) * fz < 0.12 || room < -0.06) continue;
          const at = near(g, [X + x, Z + z], can); if (Math.hypot(at[0] - X - x, at[1] - Z - z) < 1.1) sit.push({ stand: at, seat: [X + x, q.y + y, Z + z], ry, plate: [X + u, t.y, Z + v], table: i.id === t.i.id ? '' : t.i.id }); break;
        }
      }
    }
    for (const t of tops) for (const [sx, sz, ry] of [[0, -1, 0], [-1, 0, 90], [1, 0, -90], [0, 1, 180]] as const) { const want: Spot2 = [X + t.x + sx * (t.hw + 0.34), Z + t.z + sz * (t.hd + 0.34)]; const at = near(g, want, can); if (Math.hypot(at[0] - want[0], at[1] - want[1]) > 0.35) continue; const [u, v, room] = free(t, t.x + sx * (t.hw - 0.2), t.z + sz * (t.hd - 0.2)); if (room > -0.05) stand.push({ stand: at, seat: null, ry, plate: [X + u, t.y, Z + v], table: t.i.id }); }
    return { sit, stand };
  }
  /** Facing us is nicest, and not far. */
  const best = (l: Setting[]): Setting | undefined => { const k = (s: Setting): number => Math.cos(s.ry * Math.PI / 180) * 1.6 - Math.hypot(s.stand[0] - me.x, s.stand[1] - me.z) * 0.3; return [...l].sort((a, b) => k(b) - k(a))[0]; };

  return (id, first) => eat(id, first, ++meal);
  async function eat(id: string, first: boolean, n: number): Promise<void> {
    const on = (): boolean => !gone && meal === n; const can = around(p.grid, [me.x, me.z]); const i = h.rooms.indexOf(d); const mine = settings(d, can);
    // Her own kitchen first, then the dining room next to it.
    const next = [h.rooms[i - 1], h.rooms[i + 1]].filter((r): r is Decorator => !!r && r.room.kind === 'dining').flatMap((r) => settings(r, can).sit); // Not on somebody's lap.
    const open = (l: Setting[]): Setting[] => l.filter((s) => !p.people.some((q) => q !== me && Math.hypot(q.x - (s.seat?.[0] ?? s.stand[0]), q.z - (s.seat?.[2] ?? s.stand[1])) < 0.45)); const pool = [mine.sit, next, mine.stand].map(open).find((l) => l.length) ?? []; const at = best(pool); const parts = dish(id);
    if (!at) { h.fx.hold({ parts, sc: 1 }, 8); w.say(me, [`r-${id}`, 'yum', 'heart'], 2.4); return; }
    const inHand = kit.make(parts); inHand.removeFromParent(); me.doll.give(inHand); await people.walkTo(me, at.stand, 8); if (!on()) return; if (Math.hypot(me.x - at.stand[0], me.z - at.stand[1]) > 0.5) { me.doll.give(null); kit.drop(inHand); return; } // She changed her mind and went off with it.
    if (at.seat) { me.sit(at.seat, at.ry); tone(300, 180, 0.14, 0.12); } else me.faceAngle(at.ry); me.doll.give(null); kit.drop(inHand);
    const cut = portions(parts); const plate = kit.make(cut.plate); const food = cut.food.map((f) => kit.make(f, plate)); plate.position.set(...at.plate); const from: Vec3 = [me.x + Math.sin(at.ry * Math.PI / 180) * 0.2, 1.05, me.z + Math.cos(at.ry * Math.PI / 180) * 0.2]; sfx.drop();
    kit.play(0.3, (k) => { const e = k * k; plate.position.set(from[0] + (at.plate[0] - from[0]) * k, from[1] + (at.plate[1] - from[1]) * e, from[2] + (at.plate[2] - from[2]) * k); });
    const tool = toolOf(id); const spoon = tool === 'hand' ? null : kit.make(TOOLS[tool]); if (spoon) { spoon.removeFromParent(); spoon.rotation.set(-0.5, 0, 0.5); }
    const eye = new THREE.Vector3(...at.plate); const mid = new THREE.Vector3((at.plate[0] + (at.seat?.[0] ?? me.x)) / 2, at.plate[1] + 0.12, (at.plate[2] + (at.seat?.[2] ?? me.z)) / 2); // With her back to us the food would be hidden: then we look over her shoulder, from the side of the room with more space.
    const behind = Math.cos(at.ry * Math.PI / 180) < -0.5; const view = { at: mid, tall: 2.3, wide: 1.9, pitch: behind ? 34 : 20, yaw: behind ? (at.plate[0] > d.at.x ? -42 : 42) : 0, ease: 3, ...(behind ? { clear: 1.9 } : null) }; w.focus = view; const back = (): void => { if (w.focus === view) w.focus = null; };
    const here = (): boolean => on() && (at.seat ? me.sitting : !me.walking && Math.hypot(me.x - at.stand[0], me.z - at.stand[1]) < 0.4); let over = false; if (isHot(id)) hot = at.plate;
    let guest: Guest | null = null; let share: THREE.Group | null = null;
    const end = (): void => { if (over || gone) return; over = true; if (hot === at.plate) hot = null; back(); if (on()) { me.doll.lookAt(null); me.doll.give(null); if (me.doll.pose === 'hold') me.doll.pose = me.sitting ? 'sit' : 'idle'; } kit.later(here() ? 0.4 : 4, () => { h.fx.burst([at.plate[0], at.plate[1] + 0.05, at.plate[2]], { n: 10, cols: ['#ffffff', '#ffe08a', '#ff9ec4'], up: 1, out: 0.5, size: 0.05, secs: 0.7 }); kit.drop(plate); kit.drop(share); kit.drop(spoon); }); if (guest) thank(guest); };
    // Good smells bring company.
    const come = Math.random() < (first ? 0.55 : 0.35); if (come) {
      await kit.pause(0.6); if (!here()) { end(); return; } sfx.ding(); w.say(me, ['bell', 'question'], 1.4); guest = await Promise.race([people.enter(true, null), kit.pause(5).then(() => null)]); if (!on()) return;
      if (guest) { const { q } = guest; const other = pool.filter((s) => s !== at && s.table === at.table && s.seat && Math.hypot(s.seat[0] - at.seat![0], s.seat[2] - at.seat![2]) > 0.4).sort((a, b) => Math.cos(b.ry * Math.PI / 180) - Math.cos(a.ry * Math.PI / 180) || a.ry - b.ry)[0]; w.say(q, ['yum', 'question'], 1.8); await people.walkTo(q, other?.stand ?? people.beside(q, 0.9), 7); if (!on()) return; if (!here()) { end(); return; }
        if (other?.seat) { q.sit(other.seat, other.ry); mid.x += (other.seat[0] - at.plate[0]) * 0.35; view.tall = 2.7; view.wide = 2.5; } else q.face(at.plate[0], at.plate[2]);
        w.say(me, ['heart'], 1.2); if (other) { const o = kit.make(parts); share = o; sfx.pop(); kit.play(0.45, (k) => { o.position.set(at.plate[0] + (other.plate[0] - at.plate[0]) * k, at.plate[1] + (other.plate[1] - at.plate[1]) * k + Math.sin(k * Math.PI) * 0.3, at.plate[2] + (other.plate[2] - at.plate[2]) * k); o.scale.setScalar(0.4 + k * 0.4); }); } await kit.pause(0.7); }
    } else await kit.pause(0.8);
    for (let b = 0; b < food.length; b++) {
      while (on() && w.busy) await kit.pause(0.3); if (!here()) { end(); return; } me.doll.lookAt(eye); if (spoon) me.doll.give(spoon); me.doll.pose = 'hold'; await kit.pause(0.65); if (!here()) { end(); return; }
      (tool === 'spoon' ? sfx.splash : sfx.tap)(); tone(520 - b * 45, 260, 0.06, 0.09, 'triangle'); kit.drop(food[b]); h.fx.burst([at.plate[0], at.plate[1] + 0.06, at.plate[2]], { n: 5, cols: [recipe(id)!.steps.find((s) => s.color)?.color ?? '#f0c68a', '#f0c68a'], up: 0.8, out: 0.4, size: 0.022, secs: 0.5 }); me.doll.lookAt(null); { const g = me.doll.group.position; puffs.add('heart', g.x, g.y + (me.sitting ? 1 : 1.6), g.z + 0.1, 2, 0.09); }
      if (b === 1) w.say(me, ['yum', 'heart'], 1.8); if (guest) { const { q } = guest; if (b % 2 === 0) { q.doll.pose = 'hold'; kit.later(0.7, () => { if (q.sitting) q.doll.pose = 'sit'; else q.act('idle', 0.1); }); } if (b === 2) w.say(q, [`r-${id}`, 'wow', 'heart'], 2.4); if (b === 3) w.life.fx('heart', q, 1); if (share) share.scale.setScalar(0.8 - b * 0.1); }
      await kit.pause(0.45); if (!on()) return; if (me.sitting) me.doll.pose = 'sit'; await kit.pause(0.5);
    }
    if (here()) { sfx.sparkle(); w.say(me, ['yum', 'star', 'heart'], 2.4); me.act('cheer', 1.4); } end();
  }
  /** Fed and happy: once a day a shared meal makes you better friends. */
  function thank({ q, id }: Guest): void {
    const s = store.get(); if (id && !s.today.n[`meal:${id}`]) { store.set({ friends: { ...s.friends, [id]: (s.friends[id] ?? 0) + 1 } }); w.life.bump(`meal:${id}`); } w.say(q, ['thumbs', 'heart'], 1.8); kit.later(1.6, () => { if (!gone && p.people.includes(q)) people.leave(q); });
  }
}
