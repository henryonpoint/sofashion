import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { perch } from '../game/holidays';
import { isCooker, isFridge, isHot, toolOf, type Tool } from '../game/kitchen';
import { recipe } from '../game/pantry';
import { footprint } from '../game/placement';
import { lay, type Disc, type Thing, type Top } from '../game/tabletop';
import type { Part, Placed, Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { Puffs } from '../view/bits';
import { calm } from '../view/calm';
import { ITEMS } from '../view/build';
import { near } from './bits';
import { closeup } from './closeup';
import { around, type Courier, type Guest, type Kit } from './courier';
import type { Decorator } from './decorate';
import { dish } from './food';
import type { House } from './house';
import type { Eater } from './meet';
import type { Place, World } from './world';

const BITES = 5; const PLATE = 0.17;
/** From the seat, or the floor, to the middle of her head. */
const SAT = 0.86; const TALL = 1.27;
/** A place to eat: where she sits or stands, which way she looks, and where the dish goes. */
interface Setting { r: Decorator; stand: Spot2; seat: Vec3 | null; ry: number; /** Where the dish would be nicest, in the room. */ wish: { x: number; z: number }; top: Top & { id: string; y: number }; /** The chair. */ of?: { d: Decorator; id: string; x: number; z: number; rot: number } }
/** Someone at the table with her. A visiting friend has `mate` and stays; anyone else goes home after. */
interface Fellow { q: Guest['q']; id: string; mate: Eater | null; at: Setting | null; share: THREE.Object3D | null; inHand: boolean }
const TOOLS: Record<Exclude<Tool, 'hand'>, Part[]> = {
  fork: [{ s: 'cap', d: [0.006, 0.13], p: [0, -0.02, 0], c: '#d9d5df', n: 6 }, { s: 'box', d: [0.026, 0.014, 0.006], p: [0, 0.1, 0], c: '#d9d5df', r: 0.003 }, ...[-1, 0, 1].map((x): Part => ({ s: 'cap', d: [0.0032, 0.04], p: [x * 0.01, 0.108, 0], c: '#d9d5df', n: 5 }))],
  spoon: [{ s: 'cap', d: [0.006, 0.14], p: [0, -0.02, 0], c: '#d9d5df', n: 6 }, { s: 'ball', d: [0.018, 0.026, 0.008], p: [0, 0.105, 0], c: '#d9d5df', n: 10 }],
  sticks: [-1, 1].map((x): Part => ({ s: 'cyl', d: [0.0045, 0.2, 0.003], p: [x * 0.011, -0.03, 0], e: [0, 0, x * 3], c: '#a8683f', n: 6 })),
};

/** How far a dish reaches from its middle, with a handle or a fork if it has one. */
function radius(o: THREE.Object3D): number { let r = 0.1; o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(); const v = new THREE.Vector3(); o.traverse((m) => { if (!(m instanceof THREE.Mesh)) return; const a = (m.geometry as THREE.BufferGeometry).attributes.position!; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); r = Math.max(r, Math.hypot(v.x, v.z)); } }); return r; }

/** The plate, and the food on it in portions, so that it gets less with every bite. */
export function portions(parts: readonly Part[]): { plate: Part[]; food: Part[][] } {
  const wide = (p: Part): number => Math.max(p.d[0] ?? 0, ...(p.pts ?? []).map((q) => Math.abs(q[0] ?? 0))) * (['cyl', 'lathe', 'torus', 'ball', 'dome'].includes(p.s) ? 2 : 1); const low = (p: Part): number => p.p?.[1] ?? 0;
  // The first broad, low things are what it is served on.
  const plate: Part[] = []; const rest: Part[] = []; for (const p of parts) (low(p) < 0.03 && wide(p) > 0.2 && p.s !== 'ball' && rest.length < 2 ? plate : rest).push(p); if (!plate.length && rest.length > 1) plate.push(rest.shift()!);
  const size = (p: Part): number => wide(p) * (p.d[1] ?? p.d[0] ?? 0.01); rest.sort((a, b) => low(b) - low(a) || size(a) - size(b)); const food: Part[][] = Array.from({ length: BITES }, () => []); rest.forEach((p, i) => food[Math.min(BITES - 1, Math.floor(i / rest.length * BITES))]!.push(p)); return { plate, food: food.filter((f) => f.length) };
}

/** Half the width and depth of a thing as it stands, and how far its middle is from its place: by its real shape, not by a list. */
function sides(r: Decorator, i: Placed): [number, number, number, number] {
  const b = new THREE.Box3(); for (const [k, g] of r.furniture.shapes(i.item, i.col, i.own)) if (k !== 'halo') { g.computeBoundingBox(); b.union(g.boundingBox!); } const q = r.furniture.pose(i).rot; const c = Math.cos(q * Math.PI / 2); const s = Math.sin(q * Math.PI / 2); const x = (b.min.x + b.max.x) / 2; const z = (b.min.z + b.max.z) / 2; const a = (b.max.x - b.min.x) / 2; const e = (b.max.z - b.min.z) / 2; return [...(q % 2 ? [e, a] : [a, e]) as [number, number], x * c + z * s, z * c - x * s];
}
/** Things moved over or put out of sight for as long as she eats. Only the picture changes, never the room: the saved room knows where they belong. */
function asides(p: Place) {
  interface Aside { d: Decorator; id: string; to: { x: number; z: number } | null; /** Where it set off, when it moves on. */ from: { x: number; z: number } | null; k: number; back: boolean; held: boolean }
  const all = new Map<string, Aside>(); const key = (d: Decorator, id: string): string => `${d.id}/${id}`;
  const home = (a: Aside): void => { all.delete(key(a.d, a.id)); const l = a.d.furniture.live.get(a.id); if (l) { l.o.visible = true; l.o.scale.setScalar(1); } if (a.held) a.d.back(a.id); else a.d.hold(a.id, false); };
  const now = (): void => { for (const a of [...all.values()]) home(a); };
  p.each((dt) => {
    for (const a of [...all.values()]) {
      // As soon as she decorates, every thing is where she put it.
      const i = a.d.item(a.id); if (a.d.on || !i) { home(a); continue; } a.k = Math.max(0, Math.min(1, a.k + (a.back ? -dt : dt) / (calm() ? 0.01 : 0.38))); if (a.back && !a.k) { home(a); continue; }
      const l = a.d.furniture.live.get(a.id) ?? a.d.take(a.id); if (!l) continue; const e = a.k * a.k * (3 - 2 * a.k); const q = a.d.furniture.pose(i); const hang = ITEMS[i.item]!.place === 'hang';
      const o = a.back ? q : a.from ?? q; if (a.to) l.o.position.set(o.x + (a.to.x - o.x) * e, q.y + Math.sin(e * Math.PI) * 0.18, o.z + (a.to.z - o.z) * e); else { if (!a.back && a.from) q.x = a.from.x, q.z = a.from.z; l.o.position.set(q.x, q.y + (hang ? e * 0.25 : 0), q.z); l.o.scale.setScalar(Math.max(0.001, 1 - e)); l.o.visible = a.k < 1; }
    }
  });
  p.leave(() => all.clear());
  return {
    put(d: Decorator, id: string, to: { x: number; z: number } | null): void { const old = all.get(key(d, id)); if (old) { old.from = old.to; old.to = to; old.back = false; old.k = 0; return; } const i = d.item(id); if (!i) return; const held = d.furniture.live.has(id); if (!held) d.hold(id, true); all.set(key(d, id), { d, id, to, from: null, k: 0, back: false, held }); },
    /** For the camera: where it is or is going, null when out of sight, undefined when it never moved. */
    going: (d: Decorator, id: string) => all.get(key(d, id))?.to, /** Where it stands for now, and whether it is out of sight. */
    where: (d: Decorator, id: string) => all.get(key(d, id))?.to ?? null, gone: (d: Decorator, id: string): boolean => { const a = all.get(key(d, id)); return !!a && !a.to; },
    any: (): boolean => all.size > 0,
    /** Everything goes back, gently or at once. */
    back(): void { for (const a of all.values()) a.back = true; }, now,
  };
}

/** Eating what she cooked: she carries it to a table, sits down if she can, and sometimes a neighbor comes to share it. */
export function serve(w: World, p: Place, h: House, d: Decorator, kit: Kit, people: Courier): (id: string, first: boolean, company?: boolean) => Promise<void> {
  let gone = false; let meal = 0; const { me } = w; const puffs = new Puffs(); w.scene.add(puffs.group); p.leave(() => { gone = true; puffs.dispose(); });
  /** For the test that measures the table. */
  const meals: { d: Decorator; o: THREE.Object3D; r: number; seat: Vec3 | null; top: string }[] = [];
  const tidy = asides(p); /** Ends the meal at once and clears the table. */ let stop: (() => void) | null = null;
  /** A hot dish on the table. */
  let hot: Vec3 | null = null; let table: Decorator | null = null; let steam = 0; p.each((dt) => { puffs.update(dt); if (table?.on) { stop?.(); stop = null; table = null; } if (hot && (steam -= dt) < 0) { steam = calm() ? 1 : 0.42; puffs.add('steam', hot[0], hot[1] + 0.09, hot[2], 1, 0.1); } });
  /** Tables, islands and counters of a room, and where she could eat at them. What stands there now does not matter: it moves over. */
  function settings(r: Decorator, can: (x: number, z: number) => boolean): { sit: Setting[]; stand: Setting[] } {
    const sit: Setting[] = []; const stand: Setting[] = []; const g = p.grid; const X = r.at.x; const Z = r.at.z; const things = r.state.items;
    const tops = things.flatMap((i) => { const def = ITEMS[i.item]!; const s = def.surfaces?.find((q) => q.y > 0.66 && q.y < 1.04 && q.w * q.d > 0.2); if (!s || i.on || i.wall || def.place !== 'floor' || def.size[1] > 1.1 || isCooker(i.item) || isFridge(i.item)) return []; const q = r.furniture.pose(i); const [hw, hd] = footprint(def, i.rot); const [w0, , d0] = def.size;
      return [{ id: i.id, y: q.y + s.y, x: q.x, z: q.z, hw: hw / 2 - 0.01, hd: hd / 2 - 0.01, oval: /round/.test(i.item) || s.w * s.d / (w0 * d0) < 0.62 }]; });
    const cap = (v: number, m: number): number => Math.max(-m, Math.min(m, v));
    for (const i of things) {
      const def = ITEMS[i.item]!; if (!def.seats || def.cat !== 'rest' || i.on || def.size[0] > 2.2) continue; const q = r.furniture.pose(i); const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2);
      for (const o of def.seats) {
        if (o.pose === 'lie') continue; const [a, y, b] = perch(def, o); const x = q.x + a * c + b * s; const z = q.z - a * s + b * c; const ry = q.rot * 90 + (o.ry ?? 0); const fx = Math.sin(ry * Math.PI / 180); const fz = Math.cos(ry * Math.PI / 180);
        for (const t of tops) {
          const up = t.y - q.y - y; if (t.id === i.id || up < 0.16 || up > 0.5) continue; const ex = Math.max(0, Math.abs(x - t.x) - t.hw); const ez = Math.max(0, Math.abs(z - t.z) - t.hd); if (Math.hypot(ex, ez) > 0.55 || (t.x - x) * fx + (t.z - z) * fz < 0.1) continue; const wish = { x: t.x + cap(x + fx * 0.48 - t.x, t.hw - PLATE), z: t.z + cap(z + fz * 0.48 - t.z, t.hd - PLATE) }; if (Math.hypot(wish.x - x, wish.z - z) > 0.8 || (wish.x - x) * fx + (wish.z - z) * fz < 0.12) continue;
          const at = near(g, [X + x, Z + z], can); if (Math.hypot(at[0] - X - x, at[1] - Z - z) < 1.1) sit.push({ r, stand: at, seat: [X + x, q.y + y, Z + z], ry, wish, top: t, of: { d: r, id: i.id, x: q.x, z: q.z, rot: q.rot } }); break;
        }
      }
    }
    for (const t of tops) for (const [sx, sz, ry] of [[0, -1, 0], [-1, 0, 90], [1, 0, -90], [0, 1, 180]] as const) { const want: Spot2 = [X + t.x + sx * (t.hw + 0.34), Z + t.z + sz * (t.hd + 0.34)]; const at = near(g, want, can); if (Math.hypot(at[0] - want[0], at[1] - want[1]) < 0.35) stand.push({ r, stand: at, seat: null, ry, wish: { x: t.x + sx * (t.hw - PLATE), z: t.z + sz * (t.hd - PLATE) }, top: t }); }
    return { sit, stand };
  }
    /** What stands on a table, where it is right now, by its real sides. */
  const onTop = (s: Setting): Thing[] => s.r.state.items.filter((k) => k.on === s.top.id && !tidy.gone(s.r, k.id)).map((k) => { const o = tidy.where(s.r, k.id) ?? s.r.furniture.pose(k); const [a, b, x, z] = sides(s.r, k); return { id: k.id, x: o.x + x, z: o.z + z, a, b }; });
  /** Lay a dish there; what is in the way moves over until the table is cleared. */
  const laid = (s: Setting, r: number, others: readonly Disc[]): Vec3 | null => {
    const l = lay(s.top, s.wish, r, onTop(s), others); if (!l) return null; const X = s.r.at.x; const Z = s.r.at.z;
    for (const [id, q] of l.moves) { const i = s.r.item(id)!; const [, , x, z] = sides(s.r, i); tidy.put(s.r, id, q && { x: q.x - x, z: q.z - z }); } return [X + l.at.x, s.top.y, Z + l.at.z];
  };
  /** Facing us is nicest, and not far. */
  const best = (l: Setting[]): Setting | undefined => { const k = (s: Setting): number => Math.cos(s.ry * Math.PI / 180) * 1.6 - Math.hypot(s.stand[0] - me.x, s.stand[1] - me.z) * 0.3; return [...l].sort((a, b) => k(b) - k(a))[0]; };

  if (import.meta.env.DEV) Object.assign(window, { meal: () => meals });
  return (id, first, company = Math.random() < (first ? 0.55 : 0.35)) => { stop?.(); stop = null; tidy.now(); return eat(id, company, ++meal); };
  async function eat(id: string, company: boolean, n: number): Promise<void> {
    const on = (): boolean => !gone && meal === n; const can = around(p.grid, [me.x, me.z]); const i = h.rooms.indexOf(d); const mine = settings(d, can);
    // Her own kitchen first, then the dining room next to it.
    const next = [h.rooms[i - 1], h.rooms[i + 1]].filter((r): r is Decorator => !!r && r.room.kind === 'dining').flatMap((r) => settings(r, can).sit); // Not on somebody's lap.
    const open = (l: Setting[]): Setting[] => l.filter((s) => !p.people.some((q) => q !== me && Math.hypot(q.x - (s.seat?.[0] ?? s.stand[0]), q.z - (s.seat?.[2] ?? s.stand[1])) < 0.45)); const pool = [mine.sit, next, mine.stand].map(open).find((l) => l.length) ?? []; const at = best(pool); const parts = dish(id);
    if (!at) { h.fx.hold({ parts, sc: 1 }, 8); w.say(me, [`r-${id}`, 'yum', 'heart'], 2.4); return; }
    table = at.r; const inHand = kit.food(parts); inHand.removeFromParent(); me.doll.give(inHand); stop = () => { me.doll.give(null); kit.drop(inHand); }; await people.walkTo(me, at.stand, 16); if (!on()) return; if (Math.hypot(me.x - at.stand[0], me.z - at.stand[1]) > 0.5) { stop(); stop = null; return; } // She changed her mind and went off with it.
    if (at.seat) { me.sit(at.seat, at.ry); tone(300, 180, 0.14, 0.12); } else me.faceAngle(at.ry); me.doll.give(null); kit.drop(inHand);
    const cut = portions(parts); const plate = kit.food(cut.plate); const food = cut.food.map((f) => kit.food(f, plate)); const wide = radius(plate); const put = laid(at, wide, []) ?? [at.r.at.x + at.wish.x, at.top.y, at.r.at.z + at.wish.z] as Vec3; meals.length = 0; meals.push({ d: at.r, o: plate, r: wide, seat: at.seat, top: at.top.id }); plate.visible = false; stop = () => { kit.drop(plate); tidy.now(); }; if (tidy.any()) { sfx.drop(); await kit.pause(calm() ? 0.05 : 0.4); if (!on() || at.r.on) return; } plate.visible = true; const from: Vec3 = [me.x + Math.sin(at.ry * Math.PI / 180) * 0.2, 1.05, me.z + Math.cos(at.ry * Math.PI / 180) * 0.2]; sfx.drop();
    kit.play(0.3, (k) => { const e = k * k; plate.position.set(from[0] + (put[0] - from[0]) * k, from[1] + (put[1] - from[1]) * e, from[2] + (put[2] - from[2]) * k); });
    const tool = toolOf(id); const spoon = tool === 'hand' ? null : kit.make(TOOLS[tool]); if (spoon) { spoon.removeFromParent(); spoon.rotation.set(-0.5, 0, 0.5); }
    const eye = new THREE.Vector3(...put); const sx = at.seat?.[0] ?? me.x; const sz = at.seat?.[2] ?? me.z; const mid = new THREE.Vector3((put[0] + sx) / 2, put[1] + 0.12, (put[2] + sz) / 2);
    const headAt = (q: { x: number; z: number }, seat: Vec3 | null, ry: number): Vec3 => { const a = ry * Math.PI / 180; const k = seat ? 0.02 : 0; return [(seat?.[0] ?? q.x) + Math.sin(a) * k, seat ? seat[1] + SAT : TALL, (seat?.[2] ?? q.z) + Math.cos(a) * k]; };
    const view: NonNullable<World['focus']> = { at: mid, tall: 2.3, wide: 1.9, ease: 3 };
    /** The side to look from, chosen anew when somebody joins. What no side can avoid is out of sight while she eats: a lamp only then. */
    const aim = (also: Vec3[] = []): void => {
      const see = (): ReturnType<typeof closeup> => closeup(w, h, at.r, { mid, head: headAt(me, at.seat, at.ry), dish: put, r: wide, ry: at.ry, tall: view.tall, wide: view.wide ?? 0, also }, tidy.going); let v = see(); const hide = v.block.filter((b) => { const i = b.d.item(b.id); const o = i && ITEMS[i.item]!; return o && (o.place === 'hang' || (i.on && o.place === 'small')); }); if (hide.length) { for (const b of hide) tidy.put(b.d, b.id, null); v = see(); }
      view.yaw = v.yaw; view.pitch = v.pitch; if (v.clear) view.clear = v.clear; else delete view.clear;
    }; aim(); w.focus = view; const back = (): void => { if (w.focus === view) w.focus = null; };
    const here = (): boolean => on() && (at.seat ? me.sitting : !me.walking && Math.hypot(me.x - at.stand[0], me.z - at.stand[1]) < 0.4); let over = false; if (isHot(id)) hot = put;
    const fellows: Fellow[] = []; const present = (f: Fellow): boolean => p.people.includes(f.q) && (!f.mate || f.mate.on());
    let cleared = false; const clear = (): void => { if (cleared || gone) return; cleared = true; h.fx.burst([put[0], put[1] + 0.05, put[2]], { n: 10, cols: ['#ffffff', '#ffe08a', '#ff9ec4'], up: 1, out: 0.5, size: 0.05, secs: 0.7 }); kit.drop(plate); for (const f of fellows) if (!f.inHand) kit.drop(f.share); kit.drop(spoon); if (on()) { tidy.back(); stop = null; } };
    const end = (): void => { if (over || gone) return; over = true; if (hot === put) hot = null; back(); if (on()) { me.doll.lookAt(null); me.doll.give(null); if (me.doll.pose === 'hold') me.doll.pose = me.sitting ? 'sit' : 'idle'; } kit.later(here() ? 0.4 : at.r.on ? 0 : 1.5, clear); for (const f of fellows) thank(f); };
    // Another meal before this one is over: the table is cleared at once.
    stop = () => { end(); clear(); tidy.now(); };
    /** To the table: a free seat there, else beside her. They get their share as well. */
    const join = async (f: Fellow): Promise<void> => {
      const { q } = f; const spots = [...settings(at.r, can).sit].filter((s) => s.top.id === at.top.id && at.seat && s.seat && Math.hypot(s.seat[0] - at.seat[0], s.seat[2] - at.seat[2]) > 0.4 && !fellows.some((o) => o !== f && o.at?.seat && Math.hypot(o.at.seat[0] - s.seat![0], o.at.seat[2] - s.seat![2]) < 0.4) && !p.people.some((o) => o !== q && o !== me && Math.hypot(o.doll.group.position.x - s.seat![0], o.doll.group.position.z - s.seat![2]) < 0.45));
      const there = (s: Setting): number => (q.sitting && Math.hypot(q.doll.group.position.x - s.seat![0], q.doll.group.position.z - s.seat![2]) < 0.3 ? 9 : 0); const other = spots.sort((a, b) => there(b) - there(a) || Math.cos(b.ry * Math.PI / 180) - Math.cos(a.ry * Math.PI / 180) || a.ry - b.ry)[0] ?? null; f.at = other;
      w.say(q, ['yum', f.mate ? 'heart' : 'question'], 1.8); if (!other || !there(other)) { f.mate?.rise(); if (f.mate) q.pace = 3.3; const to = other?.stand ?? people.beside(q, fellows.indexOf(f) ? 1.25 : 0.9); await people.walkTo(q, to, 7); if (!here() || !present(f)) return; if (f.mate && !other && Math.hypot(q.x - to[0], q.z - to[1]) > 0.6) q.put(to); }
      const others = [{ x: put[0] - at.r.at.x, z: put[2] - at.r.at.z, r: wide }, ...fellows.flatMap((o) => (o !== f && o.share && !o.inHand ? [{ x: o.share.position.x - at.r.at.x, z: o.share.position.z - at.r.at.z, r: wide * 0.8 }] : []))];
      const theirs = other && laid(other, wide * 0.8, others); if (other?.seat) { q.sit(other.seat, other.ry); mid.x += (other.seat[0] - sx) * 0.3; mid.z += (other.seat[2] - sz) * 0.3; view.tall = 2.7; view.wide = 2.5; } else q.face(put[0], put[2]); aim(fellows.filter((o) => o === f || o.share).map((o) => headAt(o.q, o.at?.seat ?? null, o.at?.ry ?? 0)));
      if (theirs) { const o = kit.food(parts); f.share = o; o.position.set(...theirs); meals.push({ d: at.r, o, r: wide * 0.8, seat: other!.seat, top: at.top.id }); o.visible = false; if (tidy.any()) await kit.pause(0.35); if (cleared || !present(f)) return; o.visible = true; sfx.pop(); kit.play(0.45, (k) => { o.position.set(put[0] + (theirs[0] - put[0]) * k, put[1] + (theirs[1] - put[1]) * k + Math.sin(k * Math.PI) * 0.3, put[2] + (theirs[2] - put[2]) * k); o.scale.setScalar(0.4 + k * 0.4); }); }
      else if (f.mate) { const o = kit.food(parts); o.removeFromParent(); o.scale.setScalar(0.7); f.share = o; f.inHand = true; q.doll.give(o); if (!q.sitting) q.act('hold', 120); sfx.pop(); }
    };
    // Friends who are visiting eat with her. Otherwise good smells bring someone, but not while a party is on or a friend is on the way.
    const { meeting } = w.life; const plan = store.get().plan; const party = (plan?.kind === 'party' && plan.place === p.def.id) || !!document.querySelector('.partying'); const add = (q: Guest['q'], id: string, mate: Eater | null): void => { fellows.push({ q, id, mate, at: null, share: null, inHand: false }); };
    if (meeting.visiting) { for (let i = 0; i < 16 && here() && meeting.visiting; i++) { for (const m of meeting.table()) add(m.q, m.id, m); if (fellows.length) break; await kit.pause(0.5); } if (!here()) { end(); return; } }
    else if (company && !party && !meeting.company) {
      await kit.pause(0.6); if (!here()) { end(); return; } sfx.ding(); w.say(me, ['bell', 'question'], 1.4); const door = people.enter(true, null); const guest = await Promise.race([door, kit.pause(5).then(() => null)]); if (!guest) void door.then((g) => { if (g && !gone) people.leave(g.q); }); if (!on()) { if (guest) people.leave(guest.q); return; } if (guest) add(guest.q, guest.id, null);
    } else await kit.pause(0.8);
    for (const f of fellows) { await join(f); if (!on()) return; if (!here()) { end(); return; } } if (fellows.length) { w.say(me, ['heart'], 1.2); await kit.pause(0.7); }
    for (let b = 0; b < food.length; b++) {
      while (on() && w.busy) await kit.pause(0.3); if (!here()) { end(); return; } me.doll.lookAt(eye); if (spoon) me.doll.give(spoon); me.doll.pose = 'hold'; await kit.pause(0.65); if (!here()) { end(); return; }
      (tool === 'spoon' ? sfx.splash : sfx.tap)(); tone(520 - b * 45, 260, 0.06, 0.09, 'triangle'); kit.drop(food[b]); h.fx.burst([put[0], put[1] + 0.06, put[2]], { n: 5, cols: [recipe(id)!.steps.find((s) => s.color)?.color ?? '#f0c68a', '#f0c68a'], up: 0.8, out: 0.4, size: 0.022, secs: 0.5 }); me.doll.lookAt(null); { const g = me.doll.group.position; puffs.add('heart', g.x, g.y + (me.sitting ? 1 : 1.6), g.z + 0.1, 2, 0.09); }
      if (b === 1) w.say(me, ['yum', 'heart'], 1.8); for (const [i, f] of fellows.entries()) { if (!present(f)) continue; const { q } = f; if (b % 2 === i % 2 && !f.inHand) { q.doll.pose = 'hold'; kit.later(0.7, () => { if (!present(f) || f.inHand) return; if (q.sitting) q.doll.pose = 'sit'; else q.act('idle', 0.1); }); } if (b === 2 + i) w.say(q, [`r-${id}`, 'wow', 'heart'], 2.4); if (b === 3) w.life.fx('heart', q, 1); f.share?.scale.setScalar((f.inHand ? 0.7 : 0.8) - b * 0.1); }
      await kit.pause(0.45); if (!on()) return; if (me.sitting) me.doll.pose = 'sit'; await kit.pause(0.5);
    }
    if (here()) { sfx.sparkle(); w.say(me, ['yum', 'star', 'heart'], 2.4); me.act('cheer', 1.4); } end();
  }
  /** Fed and happy: once a day a shared meal makes you better friends. */
  function thank(f: Fellow): void {
    const { q, id, mate } = f; if (f.inHand) { q.doll.give(null); kit.drop(f.share); f.share = null; } if (mate && !mate.on()) return; // They said goodbye in the middle of it.
    if (!p.people.includes(q)) return; const s = store.get(); if (id && (!mate || f.share || f.inHand) && !s.today.n[`meal:${id}`]) { store.set({ friends: { ...s.friends, [id]: (s.friends[id] ?? 0) + 1 } }); w.life.bump(`meal:${id}`); } w.say(q, ['thumbs', 'heart'], 1.8);
    if (mate) { if (q.sitting) q.doll.pose = 'sit'; else q.act('idle', 0.1); mate.free(q.sitting && f.at?.seat && f.at.of ? { p: f.at.seat, ry: f.at.ry, stand: f.at.stand, of: f.at.of } : null); return; }
    kit.later(1.6, () => { if (!gone && p.people.includes(q)) people.leave(q); });
  }
}
