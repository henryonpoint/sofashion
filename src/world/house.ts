import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { homeKey, HOMES, myHomes } from '../game/homes';
import type { RoomDef, TapDef } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import '../ui/sheets/decorate.css';
import '../ui/sheets/homes.css';
import { calm } from '../view/calm';
import { WALL } from '../view/shell';
import { Vista } from '../view/vista';
import { Decorator, LOOKS, OUTDOOR_LOOKS, type Home } from './decorate';
import { decorators } from './decorators';
import { Fx } from './fx';
import type { Place, World } from './world';

/** One room of a home, and the picture and name on the way to it. */
export interface HouseRoom { def: RoomDef; name: string; icon: string }
export interface House { rooms: Decorator[]; home: Home; fx: Fx; room(id: string): Decorator }
export interface HouseOptions {
  /** Where the front door leads. */ out: string;
  /** What is painted far behind everything. */ vista?: { kind: 'city' | 'sea' | 'country'; z: number; wide: number; low: number; high: number; level: number };
  /** The color of the house from outside. */ outer?: string;
}

/** Builds a home of one or more rooms side by side, from left to right, and everything they share: walking through, doors, curtains, buttons and moving in. */
export function makeHouse(w: World, p: Place, list: HouseRoom[], o: HouseOptions): House {
  const id = p.def.id; const home: Home = { rooms: [], now: null, walls: walls(list.map((r) => r.def), p.def.area) }; const fx = new Fx(w, p);
  list.forEach((r, i) => new Decorator(w, p, r.def, r.def.id, r.def.start, home, list[i + 1]?.def.open ? o.outer : 'white')); for (const d of home.rooms) d.ready();
  const now = (): Decorator => home.now!; const at = home.rooms.find((d) => d.holds(w.me.x, w.me.z)); if (at) home.now = at; decorators.now = home.now;
  if (import.meta.env.DEV) Object.assign(window, { looks: { get d() { return home.now; }, LOOKS, OUTDOOR_LOOKS, home } });
  if (home.rooms.length > 1) w.rooms = home.rooms.map((d) => ({ x: d.at.x, z: d.at.z, w: d.room.w, d: d.room.d }));

  if (o.vista) { const v = o.vista; const far = new Vista(v.kind, (p.def.area[0] + p.def.area[2]) / 2, v.z, v.wide, v.low, v.high, v.level); p.built.root.add(far.mesh); p.each(() => far.look(store.get().time)); far.look(store.get().time); p.leave(() => far.dispose()); }

  // The way to the next room, on both sides of where she is.
  let was: Decorator | null = null;
  const front = p.def.taps.find((t) => t.act === 'out'); const door = home.rooms.find((d) => d.room.door.w > 0);
  const ways = (): void => {
    if (front && home.rooms.length > 1) p.tap({ ...front, icon: now() === door ? front.icon : undefined });
    for (const s of ['left', 'right']) p.untap(`way-${s}`); const n = home.rooms.indexOf(now()); const d = now();
    for (const [s, k] of [['left', -1], ['right', 1]] as const) {
      const g = d.room.gaps?.find((q) => q.side === s); const to = home.rooms[n + k]; const r = list[n + k]; if (!g || !to || !r) continue; const z = d.at.z + (g.z0 + Math.min(g.z1, d.room.d / 2)) / 2;
      p.tap({ id: `way-${s}`, label: r.name, icon: r.icon, at: [d.at.x + k * (d.room.w / 2 + WALL / 2), 0, z], box: [0.3, 1.25, Math.min(1.4, g.z1 - g.z0)], stand: [to.at.x - k * (to.room.w / 2 - 0.75), z], act: 'way' });
    }
  };
  p.on('way', () => { sfx.pop(); w.me.faceAngle(0); });
  p.each(() => { if (home.now !== was) { was = home.now; ways(); decorators.now = home.now; } });

  p.on('out', () => { if (myHomes(store.get()).length > 1) { w.sheet('homes', { door: o.out }); return; } leave(w, o.out); });
  p.on('curtain', (t: TapDef) => {
    const d = home.rooms.find((q) => q.holds(t.at[0], t.at[2])) ?? now(); const open = d.shell.curtain > 0.5; const time = store.get().time;
    if (d.state.curtain.id !== 'none') { d.shell.curtain = open ? 0 : 1; [0, 0.08, 0.16].forEach((s) => tone(open ? 700 : 500, open ? 500 : 760, 0.08, 0.05, 'triangle', s)); if (!open) w.say(w.me, [{ day: 'sun', sunset: 'sunset', night: 'moon' }[time], 'heart'], 1.8); }
    else { w.me.act('wave', 1.6); w.say(w.me, ['bird', 'heart'], 1.8); }
  });

  // The floating buttons. They hide while any panel is open.
  const bar = document.createElement('div'); bar.className = 'home-go'; const button = (cls: string, html: string, label: string, sheet: string): void => { const b = document.createElement('button'); b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', label); b.title = label; b.onclick = () => { if (w.busy) return; sfx.pop(); w.sheet(sheet); }; bar.append(b); };
  button('homes-go', art.homes ?? '', 'My homes', 'homes'); button('decorate-go', `${art.decorate}<span>Decorate</span>`, 'Decorate', 'decorate'); w.pins.root.parentElement!.append(bar);
  p.leave(() => { bar.remove(); if (home.rooms.includes(decorators.now!)) decorators.now = null; });

  // The first time in a new home: a small party.
  const h = HOMES.find((q) => q.id === id); if (h && h.price > 0 && store.once(`moved:${id}`)) movedIn(w, p, fx, now());
  return { rooms: home.rooms, home, fx, room: (r) => home.rooms.find((d) => d.id === r)! };
}
/** Open the front door and go. */
export function leave(w: World, to: string): void { const d = decorators.now; const front = d?.home.rooms.find((r) => r.room.door.w > 0); if (!front) { void w.go(to); return; } sfx.door(); front.shell.door = 1; front.later(0.32, () => { void w.go(to); }); }
export const owned = (id: string): boolean => store.has(homeKey(id), HOMES.find((h) => h.id === id)?.price ?? 0);

function movedIn(w: World, p: Place, fx: Fx, d: Decorator): void {
  let t = 0; let n = 0; w.focus = { at: new THREE.Vector3(d.at.x, d.room.h * 0.42, d.at.z), tall: 5, wide: Math.min(d.room.w + 0.4, 6.4), pitch: 20, ease: 2.2 }; const mine = w.focus;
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
    const [x, z] = r.at ?? [0, 0]; const L = x - r.w / 2; const R = x + r.w / 2; add(L, z0, R, z - r.d / 2); add(L, z + r.d / 2, R, z1); if (i === list.length - 1) return;
    let from = z0; for (const g of (r.gaps ?? []).filter((q) => q.side === 'right').sort((a, b) => a.z0 - b.z0)) { add(R, from, R + WALL, z + g.z0); from = z + g.z1; } add(R, from, R + WALL, z1);
  });
  return out;
}
type PlaceArea = Place['def']['area'];
