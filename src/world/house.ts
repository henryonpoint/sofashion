import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import before from '../data/rooms-before.json';
import { asBefore, homeKey, HOMES, myHomes } from '../game/homes';
import { refit } from '../game/refit';
import type { RoomKind } from '../game/styles';
import type { RoomDef, TapDef } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import '../ui/sheets/decorate.css';
import '../ui/sheets/homes.css';
import { ITEMS } from '../view/build';
import { calm } from '../view/calm';
import { fillFrame, type Frame } from '../view/frame';
import { WALL } from '../view/shell';
import { Vista, type Kind } from '../view/vista';
import { Decorator, LOOKS, OUTDOOR_LOOKS, type Home } from './decorate';
import { decorators } from './decorators';
import { Fx } from './fx';
import { hosting } from './hosting';
import { kitchen } from './kitchen';
import type { Place, World } from './world';

/** One room of a home, and the name and picture on the way to it. Without a picture it gets the one for its kind. */
export interface HouseRoom { def: RoomDef; name: string; icon?: string }
const PICS: Record<RoomKind, string> = { living: 'sofa', dining: 'dining', kitchen: 'd-kitchen', bed: 'd-rest', bath: 'd-bath', powder: 'powder', kids: 'kids', closet: 'hanger' };
const picOf = (r: HouseRoom): string => r.icon ?? (r.def.kind ? PICS[r.def.kind] : r.def.open ? 'terrace' : 'home');
export interface House { rooms: Decorator[]; home: Home; fx: Fx; room(id: string): Decorator }
export interface HouseOptions {
  /** Where the front door leads. */ out: string;
  /** What is painted far behind everything. */ vista?: { kind: Kind; z: number; wide: number; low: number; high: number; level: number };
  /** The color of the house from outside. */ outer?: string;
}

/** Builds a home of one or more rooms side by side, from left to right, and everything they share: walking through, doors, curtains, buttons and moving in. */
export function makeHouse(w: World, p: Place, all: HouseRoom[], o: HouseOptions): House {
  const id = p.def.id; const list = all.map((r) => { const def = asBefore(r.def, id, store.get().done, before as unknown as Parameters<typeof asBefore>[3]);
    // How it looked back then, but nothing stands in an opening the room has got since.
    return { ...r, def: def === r.def ? def : { ...def, start: refit(def, def.start, ITEMS) } }; }); const home: Home = { rooms: [], now: null, walls: walls(list.map((r) => r.def), p.def.area) }; const fx = new Fx(w, p);
  list.forEach((r, i) => new Decorator(w, p, r.def, r.def.id, r.def.start, home, list[i + 1]?.def.open ? o.outer : 'white', !!list[i - 1]?.def.open && !r.def.open)); for (const d of home.rooms) d.ready();
  const now = (): Decorator => home.now!; const at = home.rooms.find((d) => d.holds(w.me.x, w.me.z)); if (at) home.now = at; decorators.now = home.now;
  if (import.meta.env.DEV) Object.assign(window, { looks: { get d() { return home.now; }, LOOKS, OUTDOOR_LOOKS, home } });
  if (home.rooms.length > 1) w.rooms = home.rooms.map((d) => ({ x: d.at.x, z: d.at.z, w: d.room.w, d: d.room.d }));

  if (o.vista) { const v = o.vista; const far = new Vista(v.kind, (p.def.area[0] + p.def.area[2]) / 2, v.z, v.wide, v.low, v.high, v.level); p.built.root.add(far.mesh); p.each(() => far.look(store.get().time)); far.look(store.get().time); p.leave(() => far.dispose()); }

  // Only rooms in view are drawn. The others are made ready one at a time, so walking on is smooth.
  const made = new Set<Decorator>(); let rest = 1.2; let early = true;
  const show = (): void => { const c = w.cam; const half = Math.tan(c.fov * Math.PI / 360) * c.aspect; const e = c.matrixWorld.elements; for (const d of home.rooms) { /* From the side it looks at a room far from where it stands. */ const q = Math.abs(d.at.x - (early ? w.me.x : c.position.x + e[8]! / Math.max(0.3, e[10]!) * (d.at.z - c.position.z))) - d.room.w / 2; const on = q < (early ? 3 : half * (c.position.z - d.at.z + d.room.d / 2) + 0.8); d.group.visible = on; d.furniture.asleep = !on; if (on) made.add(d); } };
  show(); p.each((dt, t) => {
    show(); early = false; if ((rest -= dt) > 0 || w.me.walking || w.busy) return; rest = 0.4; const x = w.me.x; const d = home.rooms.filter((q) => !made.has(q)).sort((a, b) => Math.abs(a.at.x - x) - Math.abs(b.at.x - x))[0];
    if (d) { made.add(d); d.furniture.asleep = false; d.furniture.update(0, t); d.furniture.asleep = true; }
  });

  // The way to the next room, on both sides of where she is, and doors to rooms further off.
  let was: Decorator | null = null;
  const front = p.def.taps.find((t) => t.act === 'out'); const door = home.rooms.find((d) => d.room.door.w > 0);
  const ways = (): void => {
    if (front && home.rooms.length > 1) p.tap({ ...front, icon: now() === door ? front.icon : undefined });
    for (const s of ['left', 'right']) p.untap(`way-${s}`); for (const q of home.rooms) p.untap(`room ${q.id}`); const n = home.rooms.indexOf(now()); const d = now();
    for (const q of d.room.inner ?? []) { const r = list.find((o) => o.def.id === q.to); if (r) { const [x, z] = inside(d, q.to); p.tap({ id: `room ${q.to}`, label: r.name, icon: picOf(r), at: [d.at.x + q.x, 0, d.at.z - d.room.d / 2 + 0.05], box: [q.w, q.h, 0.2], stand: [x, z], act: 'through' }); } }
    for (const [s, k] of [['left', -1], ['right', 1]] as const) {
      const g = d.room.gaps?.find((q) => q.side === s); const to = home.rooms[n + k]; const r = list[n + k]; if (!g || !to || !r) continue; const z = d.at.z + (g.z0 + Math.min(g.z1, d.room.d / 2)) / 2;
      p.tap({ id: `way-${s}`, label: r.name, icon: picOf(r), at: [d.at.x + k * (d.room.w / 2 + WALL / 2), 0, z], box: [0.3, 1.25, Math.min(1.4, g.z1 - g.z0)], stand: [to.at.x - k * (to.room.w / 2 - 0.75), z], act: 'way' });
    }
  };
  /** Just inside the door that leads to another room. */
  const inside = (d: Decorator, to: string): [number, number] => { const q = d.room.inner!.find((o) => o.to === to)!; return [d.at.x + q.x, d.at.z - d.room.d / 2 + 0.62]; };
  p.on('way', () => { sfx.pop(); w.me.faceAngle(0); });
  p.on('through', (t: TapDef) => {
    const from = now(); const to = home.rooms.find((q) => t.id === `room ${q.id}`); if (!to || w.busy) return; w.busy = true; sfx.door(); from.shell.inner = to.id;
    from.later(calm() ? 0.05 : 0.34, () => { void w.blink(() => { from.shell.inner = ''; const [x, z] = inside(to, from.id); w.me.put([x, z], 0); home.now = to; w.busy = false; w.me.go(p.grid, [x + (to.at.x - x) * 0.4, z + 0.8], () => w.me.faceAngle(0)); }); });
  });
  /** To any room at once: the picture glides past the rooms in between, and she walks in. */
  const visit = (to: Decorator): void => {
    if (w.busy) return; sfx.pop(); if (to === now()) { w.me.act('wave', 1.4); return; }
    const from = now(); const gaps = to.room.gaps ?? []; const g = gaps.find((q) => q.side === (from.at.x < to.at.x ? 'left' : 'right')) ?? gaps[0]; const s = g?.side === 'left' ? -1 : 1; const z = g ? to.at.z + (g.z0 + Math.min(g.z1, to.room.d / 2)) / 2 : 0;
    const a: [number, number] = g ? [to.at.x + s * (to.room.w / 2 - 0.3), z] : inside(to, to.room.inner![0]!.to); const b: [number, number] = g ? [to.at.x + s * Math.max(0.55, to.room.w / 2 - 3.4), z] : [a[0] + (to.at.x - a[0]) * 0.4, a[1] + 0.8];
    const move = (): void => { w.focus = null; w.me.put(a, g ? -s * 90 : 0); home.now = to; w.me.go(p.grid, b, () => w.me.faceAngle(0)); }; if (calm()) { void w.blink(move); return; } sfx.whoosh(); move();
  };
  const plan = document.createElement('nav'); plan.className = 'home-plan'; plan.setAttribute('aria-label', 'Rooms'); const spots = new Map<Decorator, HTMLButtonElement>();
  if (home.rooms.length > 1) home.rooms.forEach((d, i) => { const r = list[i]!; const b = document.createElement('button'); b.innerHTML = `<i>${art[picOf(r)] ?? ''}</i>`; b.title = r.name; b.setAttribute('aria-label', r.name); if (i && !d.room.gaps?.some((q) => q.side === 'left')) b.className = 'apart'; b.onclick = () => visit(d); plan.append(b); spots.set(d, b); });
  if (front) { const b = document.createElement('button'); b.className = 'apart out'; b.innerHTML = `<i>${art['go-out'] ?? ''}</i>`; b.title = 'Go outside'; b.setAttribute('aria-label', 'Go outside'); b.onclick = () => { if (w.busy) return; sfx.pop(); leave(w, o.out); }; plan.append(b); }
  p.each(() => { if (home.now !== was) { was = home.now; ways(); decorators.now = home.now; for (const [d, b] of spots) if (d === was) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } });

  // With only the two homes everyone has, the door just leads outside.
  p.on('out', () => { if (myHomes(store.get()).some((h) => h.price > 0)) { w.sheet('homes', { door: o.out }); return; } leave(w, o.out); });
  p.on('curtain', (t: TapDef) => {
    const d = home.rooms.find((q) => q.holds(t.at[0], t.at[2])) ?? now(); const open = d.shell.curtain > 0.5; const time = store.get().time;
    if (d.state.curtain.id !== 'none') { d.shell.curtain = open ? 0 : 1; [0, 0.08, 0.16].forEach((s) => tone(open ? 700 : 500, open ? 500 : 760, 0.08, 0.05, 'triangle', s)); if (!open) w.say(w.me, [{ day: 'sun', sunset: 'sunset', night: 'moon' }[time], 'heart'], 1.8); }
    else { w.me.act('wave', 1.6); w.say(w.me, ['bird', 'heart'], 1.8); }
  });

  // The floating buttons. They hide while any panel is open.
  const bar = document.createElement('div'); bar.className = 'home-go'; const button = (cls: string, html: string, label: string, sheet: string): void => { const b = document.createElement('button'); b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', label); b.title = label; b.onclick = () => { if (w.busy) return; sfx.pop(); w.sheet(sheet); }; bar.append(b); };
  button('homes-go', art.homes ?? '', 'My homes', 'homes'); button('decorate-go', `${art.decorate}<span>Decorate</span>`, 'Decorate', 'decorate'); if (spots.size) { bar.classList.add('many'); if (spots.size > 7) plan.classList.add('long'); bar.prepend(plan); } w.pins.root.parentElement!.append(bar);
  // On an upright phone each room fills the screen between the buttons.
  const frames = new Map<string, Frame>(); w.fill = (x, sw, sh) => {
    if (sw >= sh * 0.8) return null; const d = home.rooms.reduce((a, b) => (Math.abs(b.at.x - x) - b.room.w / 2 < Math.abs(a.at.x - x) - a.room.w / 2 ? b : a)); const low = bar.offsetHeight ? bar.offsetHeight + 34 : 20; const key = `${d.id} ${sw} ${sh} ${low}`;
    let f = frames.get(key); if (!f) frames.set(key, f = fillFrame(d.room, 62 / sh, low / sh, w.cam.fov)); return f;
  };
  p.leave(() => { bar.remove(); if (home.rooms.includes(decorators.now!)) decorators.now = null; });

  // The first time in a new home: a small party. A new game starts in one, without it.
  const h = HOMES.find((q) => q.id === id); if (h && !store.did(`new:${id}`) && store.once(`moved:${id}`)) { store.once(`new:${id}`); movedIn(w, p, fx, now()); }
  const house: House = { rooms: home.rooms, home, fx, room: (r) => home.rooms.find((d) => d.id === r)! }; kitchen(w, p, house); hosting(w, p, house); return house;
}
/** Open the front door and go. */
export function leave(w: World, to: string): void { const d = decorators.now; const front = d?.home.rooms.find((r) => r.room.door.w > 0); if (!front) { void w.go(to); return; } sfx.door(); front.shell.door = 1; front.later(0.32, () => { void w.go(to); }); }
export const owned = (id: string): boolean => store.has(homeKey(id), HOMES.find((h) => h.id === id)?.price ?? 0);

function movedIn(w: World, p: Place, fx: Fx, d: Decorator): void {
  let t = 0; let n = 0; const c = w.stage.canvas; if (c.clientWidth >= c.clientHeight * 0.8) w.focus = { at: new THREE.Vector3(d.at.x, d.room.h * 0.42, d.at.z), tall: 5, wide: Math.min(d.room.w + 0.4, 6.4), pitch: 20, ease: 2.2 }; const mine = w.focus;
  p.each((dt) => {
    t += dt; const { x, z } = w.me; if (n === 0 && t > 0.5) { n = 1; sfx.star(); w.me.faceAngle(0); w.me.act('cheer', 2.2); w.say(w.me, ['key', 'heart'], 2.8); fx.burst([x, 1.6, z], { n: calm() ? 10 : 60, up: calm() ? 1 : 3.4, out: 2.4, secs: 1.9, size: 0.1, fall: 3 }); }
    if (n === 1 && t > 1.2) { n = 2; sfx.sparkle(); if (calm()) return; fx.burst([d.at.x - d.room.w / 3, 0.3, d.at.z], { n: 40, up: 4.2, out: 1.4, secs: 1.8, fall: 3.6 }); fx.burst([d.at.x + d.room.w / 3, 0.3, d.at.z], { n: 40, up: 4.2, out: 1.4, secs: 1.8, fall: 3.6 }); }
    if (n === 2 && t > 3.2) { n = 3; if (w.focus === mine) w.focus = null; }
  });
}
/** Where nobody can walk: the walls between rooms, and the space behind and around smaller ones. */
export function walls(list: RoomDef[], area: PlaceArea): [number, number, number, number][] {
  const out: [number, number, number, number][] = []; const [, z0, , z1] = area; const add = (x0: number, a: number, x1: number, b: number): void => { if (x1 - x0 > 0.01 && b - a > 0.01) out.push([(x0 + x1) / 2, (a + b) / 2, x1 - x0, b - a]); };
  list.forEach((r, i) => {
    const [x, z] = r.at ?? [0, 0]; const L = x - r.w / 2; const R = x + r.w / 2; add(L, z0, R, z - r.d / 2); add(L, z + r.d / 2, R, z1); const n = list[i + 1]; if (!n) return; const to = (n.at?.[0] ?? 0) - n.w / 2;
    let from = z0; for (const g of (r.gaps ?? []).filter((q) => q.side === 'right').sort((a, b) => a.z0 - b.z0)) { add(R, from, to, z + g.z0); from = z + g.z1; } add(R, from, to, z1);
  });
  return out;
}
type PlaceArea = Place['def']['area'];
