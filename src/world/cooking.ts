import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { CARE, nameOf, plan, sparkles, stars, type Hand, type Move, type Task, type Zone } from '../game/cooking';
import { ingredient, type Recipe } from '../game/pantry';
import type { Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { ITEMS } from '../view/build';
import { calm } from '../view/calm';
import type { Pose } from '../view/doll';
import { dish as dishParts } from '../view/food-parts';
import type { Touch } from '../view/stage';
import { Panel } from './backroom';
import { blender, crack, cut, grate, peel, press } from './cook/cutting';
import { fold, knead, lattice, roll, rollup, rope, rub, shape } from './cook/dough';
import { bake, boil, flip, grill, pour, simmer, steam, stir, toss } from './cook/heat';
import { engine, Kit, type Act, type Make, type P } from './cook/kit';
import { dip, layer, paint, place, skewer, sprinkle, stack, trail } from './cook/plating';
import { snd } from './cook/sound';
import type { Decorator } from './decorate';
import type { Person } from './person';

/** How it went: `stars` 1 to 3, never none. `null` when she stopped before the end. */
export interface Dish { recipe: string; stars: number }
/** What the panel shows. `k` is how far this step has got. */
export interface CookState { phase: 'cook' | 'end'; name: string; recipe: string; i: number; steps: { do: string; move: Move }[]; word: string; k: number; chips: { id: string; name: string }[]; chip: string; /** She decides when it is enough; `ready` once something is on it. */ free: boolean; ready: boolean; stars: number; /** Just done with care. */ spark: number }
export interface CookCtl { get(): CookState; sub(f: () => void): () => void; pick(id: string): void; next(): void; finish(): void; stop(): void }

const MOVES: Record<Move, Make> = { cut, peel, grate, crack, press, blend: blender, stir, toss, knead, roll, shape, rub, rope, lattice, fold, rollup, skewer, stack, layer, dip, flip, boil, simmer, steam, grill, bake, pour, paint, sprinkle, trail, place };
/** Steps where the pieces to choose from are shown. */
const CHOOSE = new Set<Move>(['place', 'sprinkle']);
const HAND: Record<Hand, string> = { tap: 'down', swipe: 'slide', rub: 'slide', round: 'slide', hold: 'down', flick: 'slide', lift: 'slide', trail: 'slide' };
/** Movements she has seen the hand for, this visit. */
const known = new Set<string>(); const plane = new THREE.Plane(); const V = new THREE.Vector3(); const R0 = new THREE.Raycaster(); const NDC = new THREE.Vector2();
/** For trying things out: plays any recipe by itself. `speed` runs time faster. */
/** What is stirred, watched or pressed in one bowl or pan. */
const CLOSE = new Set<Move>(['stir', 'toss', 'flip', 'boil', 'simmer', 'steam', 'grill', 'press', 'crack', 'pour', 'blend']);
export const dev = { auto: false, speed: 1, hold: false, log: [] as string[], at: null as null | (() => { x: number; y: number; down: boolean; step: number; time: number; do: string; phase: string }) };

/** Cook a dish by hand at the counter of this kitchen, from the first cut to the plate. Ingredients are taken by whoever calls this. */
export function cook(d: Decorator, r: Recipe, done: (dish: Dish | null) => void): void {
  const { w, p } = d; const e = engine(w, p); e.stop?.(); const { me } = w; const before = { x: me.x, z: me.z, ry: me.ry, seat: me.sitting ? me.doll.group.position.toArray() : null, pose: me.doll.pose, grab: w.grab, focus: w.focus }; const tasks = plan(r); const cares: number[] = [];
  const k = new Kit(d, e); k.plan = tasks; const lifted: string[] = []; let over = false; let i = -1; let act: Act | null = null; let t: Task | null = null; let busy = true; let served = false; let ended = false; let finished = false; let time = 0; let idle = 0; let hint = 0; let gaze = 0; let seenAt = 0; let endAt = 0; const lamp = { at: new THREE.Vector3(k.X, 2.05, k.Z + 0.35), col: '#c79a68', r: 2.4 };
  // The room makes space: whatever stands where the counter goes is lifted out for now.
  const root = d.furniture.root.getWorldPosition(new THREE.Vector3()); const own = new Set(d.furniture.live.keys());
  for (const f of d.state.items) { const def = ITEMS[f.item]; if (!def || f.wall || f.on || def.size[1] < 0.12) continue; const q = d.furniture.pose(f); if (q.y > 1.6) continue; const odd = Math.round(q.rot) % 2 !== 0; const a = def.size[odd ? 2 : 0] / 2; const b = def.size[odd ? 0 : 2] / 2; if (Math.abs(q.x + root.x - k.X) < a + 1.02 && q.z + root.z + b > k.Z - 0.95) lifted.push(f.id); }
  for (const id of lifted) { if (!own.has(id)) d.hold(id, true); const l = d.furniture.live.get(id); if (l) l.o.visible = false; }
  // Whoever stands near makes room, and comes back when the cooking is over.
  const moved = new Map<Person, { x: number; z: number; ry: number; seat: number[] | null; pose: Pose; shown: boolean }>(); let look = 0;
  const close = (x: number, z: number, m = 0): boolean => Math.abs(x - k.X) < 1.45 + m && z < k.Z + 2.4 + m && z > d.at.z - d.room.d / 2 - 0.5;
  const room = (): void => {
    for (const q of p.people) { if (q === me) continue; const g = q.doll.group; if (!close(g.position.x, g.position.z)) continue; const goal = q.goal; if (goal && !close(goal[0], goal[1])) continue;
      if (!moved.has(q)) moved.set(q, { x: q.x, z: q.z, ry: q.ry, seat: q.sitting ? g.position.toArray() : null, pose: q.doll.pose, shown: g.visible });
      let best: Spot2 | null = null; let far = Infinity; for (let x = d.at.x - d.room.w / 2 + 0.4; x < d.at.x + d.room.w / 2 - 0.3; x += 0.3) for (let z = d.at.z - d.room.d / 2 + 0.4; z < d.at.z + d.room.d / 2 - 0.3; z += 0.3) { if (close(x, z, 0.15) || !p.grid.free(x, z) || p.people.some((o) => o !== q && Math.hypot((o.goal?.[0] ?? o.x) - x, (o.goal?.[1] ?? o.z) - z) < 0.55)) continue; const l = Math.hypot(x - q.x, z - q.z); if (l < far) { far = l; best = [x, z]; } }
      if (best) { const at = best; q.go(p.grid, at, () => q.face(k.X, k.Z)); } else g.visible = false; }
  };
  const ui = new Panel<CookState>({ phase: 'cook', name: r.name, recipe: r.id, i: 0, steps: tasks.map((q) => ({ do: q.do, move: q.move })), word: tasks[0]!.word, k: 0, chips: [], chip: '', free: false, ready: false, stars: 0, spark: 0 });
  const hand = document.createElement('div'); hand.className = 'ck-hand'; hand.setAttribute('aria-hidden', 'true'); hand.innerHTML = '<svg viewBox="0 0 48 48"><path class="ring" d="M20 4a11 11 0 1 0 .01 0z"/><path class="f" d="M16.500 16a3.500 3.500 0 0 1 7 0v11l2.500.2c1-1.700 3.700-1.600 4.500.4 1.500-1.300 4-.6 4.500 1.200 1.700-.6 3.500.7 3.500 2.700V36c0 6-4 9.500-10 9.500-5 0-7.600-2-9.800-6L13 30.500c-1.300-2.700 1.500-5 3.500-3z"/></svg>'; w.stage.canvas.parentElement!.append(hand);

  // ---------- where she looks ----------
  /** On an upright phone she is seen from a little higher: her hoodie and hands, and the food as large as it fits. */
  const tall = (): boolean => { const c = w.stage.canvas; return c.clientWidth < c.clientHeight * 0.9; };
  const near = (z: Zone, size = 0.44): void => { const s = k.spot[z].position; w.focus = z === 'oven' ? { at: new THREE.Vector3(k.X + s.x, 0.5, k.Z + 0.35), tall: 0.86, wide: 0.7, pitch: 20, clear: 1.6, ease: 4.5 } : { at: new THREE.Vector3(k.X + s.x, 0.95, k.Z + 0.005), ...((): { tall: number; wide: number; pitch: number } => { const s = served ? Math.max(0.36, k.wide * 2 + (t?.step.pan === 'dish' ? 0.14 : 0)) : size; return tall() ? { tall: s * 1.15, wide: s / 0.8, pitch: 63 } : { tall: Math.max(0.46, Math.min(0.78, s * 1.75)), wide: s / 0.8, pitch: 55 }; })(), clear: 1.1, ease: 4.5 }; };
  /** Once everything is in the bowl or the pan, a step closer. */
  const closer = (q: Task): void => { if (q.zone === 'oven' || served || !CLOSE.has(q.move)) return; k.later(q.of.length && !q.keep ? 1.1 : 0.5, () => { if (over || t !== q) return; const v = [...k.vessels].filter((o) => o.o.visible).sort((a, b) => Math.abs(k.root.worldToLocal(a.o.getWorldPosition(new THREE.Vector3())).x - k.spot[q.zone].position.x) - Math.abs(k.root.worldToLocal(b.o.getWorldPosition(new THREE.Vector3())).x - k.spot[q.zone].position.x))[0]; if (v) near(q.zone, Math.max(0.27, v.shape.R * 2 + 0.035)); }); };
  const wide = (x = 0): void => { w.focus = { at: new THREE.Vector3(k.X + x, 1.1, k.Z - 0.1), tall: 1.75, wide: 1.25, pitch: 15, clear: 2.4, ease: 3.6 }; };
  const stand = (z: Zone): void => { me.put([k.X + (z === 'work' ? -0.4 : 0.4), k.Z - 0.66], 0); me.doll.pose = 'work'; };
  const project = (P0: P): { x: number; y: number } => { const z = t?.zone ?? 'work'; V.copy(z === 'oven' ? k.world(z, P0.x, -P0.z, 0.34) : k.world(z, P0.x, 0.05, P0.z)).project(w.cam); const c = w.stage.canvas; return { x: (V.x + 1) / 2 * c.clientWidth, y: (1 - V.y) / 2 * c.clientHeight }; };
  const point = (q: Touch): P | null => { const c = w.stage.canvas; R0.setFromCamera(NDC.set(q.x / c.clientWidth * 2 - 1, 1 - q.y / c.clientHeight * 2), w.cam); const z = t?.zone ?? 'work'; const s = k.world(z, 0, z === 'oven' ? 0 : 0.05, z === 'oven' ? 0.34 : 0); if (z === 'oven') plane.set(V.set(0, 0, 1), -s.z); else plane.set(V.set(0, 1, 0), -s.y); const h = R0.ray.intersectPlane(plane, new THREE.Vector3()); return h ? { x: h.x - s.x, z: z === 'oven' ? -(h.y - s.y) : h.z - s.z } : null; };

  // ---------- step by step ----------
  /** The real thing, on its own plate. What she puts on it from now on stays where she puts it. */
  const serve = (): void => {
    if (served) return; served = true; const mine = k.work && k.work.kind === 'plate' && k.work.v ? k.work.v.bits : []; const keep: { id: string; x: number; z: number }[] = []; for (const b of mine) for (const q of b.list.slice(0, 3)) keep.push({ id: b.id, x: q.x, z: q.z }); if (k.pan) { const v = k.pan; k.pan = null; k.away(v.o, 0.25, () => v.dispose()); } k.flame = 0; k.clear(); const o = k.newWork('dish', 'plate', k.last, r.id); const v = o.v!; k.drop(v.o.children[0]); const m = k.make(dishParts(r.id), v.o); v.shape.R = 0.15; m.updateWorldMatrix(true, true); o.o.scale.setScalar(1); m.updateWorldMatrix(true, true); const box = new THREE.Box3().setFromObject(m); const c0 = m.getWorldPosition(new THREE.Vector3()); k.wide = Math.max(box.max.x - c0.x, c0.x - box.min.x, 0.14); const at = k.survey(m, 0.24, 0); v.onto(at); k.pop(o.o, 0.35); sfx.star(); const old = k.zone; k.zone = 'work'; k.burst(0, 0.12, 0, { n: 16, cols: ['#ffd95e', '#ffffff', '#ffb0c4'], up: 1 }); k.zone = old; void keep;
  };
  const free = (q: Task): boolean => q.free;
  const step = (): void => {
    if (over) return; i++; if (i >= tasks.length) { finale(); return; } const q = t = tasks[i]!; act = null; busy = true; k.task = q; k.progress = (v) => { if (over || t !== q) return; const n = Math.round(Math.min(1, v) * 50) / 50; if (n !== ui.s.k || (q.free && !ui.s.ready)) ui.set({ k: n, ready: act?.ready?.() ?? ui.s.ready }); };
    if (dev.auto || dev.log.length) dev.log.push(`${r.id} ${i} ${q.do}`); const ids = q.of.filter((id) => ingredient(id)); const move = !!i && q.zone !== k.zone; const go = (): void => {
      if (over) return; if (q.onDish) serve(); k.zone = q.zone; near(q.zone, q.move === 'stack' ? 0.3 : 0.44); if (q.zone !== 'fire') { k.flame = 0; if (k.pan) { const v = k.pan; if (!tasks.slice(i).some((n) => n.keep && n.zone === 'fire')) { k.later(0.6, () => { if (k.pan === v && k.zone !== 'fire') { k.pan = null; k.away(v.o, 0.3, () => v.dispose()); } }); } } } for (const h of Object.values(k.hums)) h.level = 0;
      // Eggs she has just opened are in the bowl already.
      const prev = tasks[i - 1]; if (prev?.do === 'crack' && q.zone === 'work' && prev.zone === 'work') q.of = q.of.filter((id) => id !== 'egg'); const want = ids.filter((id) => q.of.includes(id) && !k.made.has(id)); k.fetch(want, q.zone, true);
      const chips = CHOOSE.has(q.move) && q.of.length > 1 ? q.of.map((id) => ({ id, name: nameOf(id) })) : []; ui.set({ i, word: q.word, k: 0, chips, chip: chips[0]?.id ?? '', free: free(q), ready: false }); let gone = false; act = MOVES[q.move](k, q, () => { if (!gone) { gone = true; pass(); } }); closer(q); k.later(0.35, () => { busy = false; idle = known.has(q.hand + q.move) ? 0 : 3.6; });
    };
    if (move) { stand(q.zone); wide(q.zone === 'fire' ? 0.3 : -0.2); ui.set({ word: q.word, i, k: 0, chips: [], free: false }); if (Math.random() < 0.3) { snd.hum(); w.say(me, ['music'], 1.4); } else if (i > 1 && tasks[i - 1]!.zone === 'fire' && Math.random() < 0.5) w.say(me, ['yum', 'heart'], 1.4); k.later(0.95, go); } else go();
  };
  const pass = (): void => {
    if (over || !t) return; const q = t; const c = act?.care() ?? 1; cares.push(c); act?.end?.(); act = null; busy = true; k.take(null); down = false; known.add(q.hand + q.move); hand.classList.remove('on'); if (sparkles(c)) { ui.set({ k: 1, spark: ui.s.spark + 1 }); k.burst(0, 0.12, 0, { n: 10, cols: ['#ffd95e', '#ffffff', '#ffb0c4'], up: 0.9 }); } else ui.set({ k: 1 });
    for (const id of q.of) if (!k.later2(id)) { const h = k.prep.get(id); if (h) { k.prep.delete(id); k.away(h.o, 0.25, () => { h.bits?.dispose(); k.drop(h.o); }); } } k.later(0.15, step);
  };
  const finale = (): void => {
    t = null; act = null; const now = !served; if (k.zone !== 'work' && now) k.zone = 'work'; for (const h of Object.values(k.hums)) h.level = 0; serve(); k.fetch([], 'work', false); for (const h of k.prep.values()) k.away(h.o, 0.25); finished = true; const small = tasks.some((q) => q.step.pan === 'dish'); const n = stars(cares); const s = k.spot.work.position; w.focus = { at: new THREE.Vector3(k.X + s.x, 0.985, k.Z + 0.01), tall: Math.max(0.6, k.wide * 2.6), wide: k.wide * 2 + (small ? 0.24 : 0.1), pitch: tall() ? 56 : 38, clear: 0.9, ease: 3 };
    k.later(now ? 0.5 : 0.1, () => { snd.hooray(); for (let j = 0; j < 3; j++) k.later(j * 0.28, () => { k.burst((j - 1) * 0.1, 0.16, 0, { n: 14, cols: ['#ffd95e', '#ffffff', '#ff9fb4', '#9fe0c4'], up: 1.3, out: 0.7, secs: 0.9 }); }); ended = true; endAt = time; ui.set({ phase: 'end', stars: n, i: tasks.length }); });
    k.later(2.7, () => { stand('work'); wide(-0.38); w.say(me, ['yum', 'heart'], 3); k.later(0.35, () => { me.doll.pose = 'cheer'; k.later(2.2, () => { me.doll.pose = 'idle'; }); }); });
  };

  // ---------- her finger ----------
  let down = false; let last: P = { x: 0, z: 0 }; let stamp = 0; const touch = (q: P): void => { idle = 0; hint = 0; hand.classList.remove('on'); down = true; last = q; stamp = time; act?.down?.(q); }; const drag = (q: P): void => { if (!down) return; const dt = Math.max(0.004, time - stamp); act?.drag?.(q, q.x - last.x, q.z - last.z, dt); last = q; stamp = time; idle = 0; }; const lift = (): void => { if (!down) return; down = false; act?.up?.(last); };
  w.grab = { down: (q) => { if (busy || !act) return true; const h = point(q); if (h) touch(h); return true; }, drag: (q) => { const h = point(q); if (h) drag(h); }, up: () => lift(), tap: () => true, pinch: () => {} };

  // ---------- every frame ----------
  const tick = (dt: number, t0: number): void => {
    if (over) return; const n = dev.speed > 1 ? Math.ceil(dev.speed) : 1; for (let s = 0; s < n && !over; s++) {
      time += dt; if (dev.auto && act && !busy) { const [x, z, on] = act.guide(gaze += dt); if (on) { if (down) drag({ x, z }); else touch({ x, z }); } else lift(); if (t?.free && (act.ready?.() ?? true) && ui.s.k >= 1) ui.s.free && ctl.next(); }
      if (act && !busy) act.tick?.(dt, time); k.tick(dt, time);
    }
    if ((look -= dt) <= 0) { look = 0.5; room(); } if (!w.extraLamps.includes(lamp)) w.extraLamps.push(lamp); if (me.doll.pose !== 'work' && !finished) me.doll.pose = 'work';
    if (act && !busy && !down && !dev.auto) { idle += dt; const shown = known.has(t!.hand + t!.move); if (idle > (shown ? 6 : 4.4) && !hand.classList.contains('on')) { hint = 0; hand.classList.add('on'); } } if (hand.classList.contains('on') && act) { hint += dt; const [x, z, on] = act.guide(calm() ? 0.05 : hint * 0.7); const q = project({ x, z }); hand.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; hand.dataset.on = on ? HAND[t!.hand] : ''; } void t0;
    if (finished && k.work && !calm()) k.work.o.rotation.y += dt * 0.22;
  };
  e.steps.add(tick);

  // ---------- leaving ----------
  /** Everything is put back exactly as it was. */
  const restore = (): void => {
    over = true; e.steps.delete(tick); if (e.stop === stop) e.stop = null; hand.remove(); act?.end?.(); k.dispose(); const l = w.extraLamps.indexOf(lamp); if (l >= 0) w.extraLamps.splice(l, 1); if (d.p !== w.place) return;
    for (const id of lifted) { const o = d.furniture.live.get(id); if (o) o.o.visible = true; if (!own.has(id)) d.hold(id, false); } for (const [q, o] of moved) if (p.people.includes(q)) { q.doll.group.visible = o.shown; if (o.seat) q.go(p.grid, [o.x, o.z], () => q.sit(o.seat as Vec3, o.ry * 180 / Math.PI, o.pose)); else q.go(p.grid, [o.x, o.z], () => { q.faceAngle(o.ry * 180 / Math.PI); if (o.pose !== 'walk') q.doll.pose = o.pose; }); } w.grab = before.grab; w.focus = before.focus; w.hidePins(false); if (before.seat) me.sit(before.seat as [number, number, number], before.ry * 180 / Math.PI, before.pose); else me.put([before.x, before.z], before.ry * 180 / Math.PI);
  };
  const stop = (): void => { if (over) return; const n = ended ? { recipe: r.id, stars: ui.s.stars } : null; restore(); done(n); };
  const ctl: CookCtl = { get: ui.get, sub: ui.sub, pick: (id) => { sfx.tap(); act?.pick?.(id); ui.set({ chip: id }); }, next: () => { if (busy || !act || !t?.free || !(act.ready?.() ?? true)) return; sfx.pick(); pass(); }, finish: () => { if (time - endAt > 0.7) stop(); }, stop }; // A second tap on Done does not close the end.
  k.picked = (id) => ui.set({ chip: id }); e.stop = stop; void CARE; void store;
  if (import.meta.env.DEV) dev.at = () => { const g = act && !busy ? act.guide(gaze += Math.min(0.12, Math.max(0, time - seenAt))) : [0, 0, false] as const; seenAt = time; const q = project({ x: g[0], z: g[1] }); return { ...q, down: g[2], step: i, time, do: t?.do ?? '', phase: ui.s.phase }; };
  w.hidePins(true); stand('work'); wide(-0.2); sfx.whoosh(); k.root.scale.y = 0.02; k.run(0.4, (q) => { k.root.scale.y = Math.max(0.02, 1 - (1 - q) ** 3); }); w.sheet('cooking', ctl); k.later(1.1, step);
}
if (import.meta.env.DEV) { const g = window as unknown as Record<string, unknown>; g.cookDev = dev; }
