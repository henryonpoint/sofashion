import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sfx, tone } from '../../audio/sfx';
import spots from '../../data/parking.json';
import { myCar } from '../../game/cars';
import { front } from '../../game/ways';
import type { Part, Spot2 } from '../../game/types';
import { store } from '../../store';
import { buildProp } from '../../view/build';
import { buildCar, type CarView } from '../../view/cars';
import { paint, toyOut } from '../../view/material';
import { seatIn } from '../rides/kit';
import type { Place, World } from '../world';
import { goIn } from './into';
import { invite } from './invite';
import { petsIn } from './petseat';
import { onDrive, setOff, trip } from './trip';

// Friends, pets and the stops on the way join every drive. This file is loaded once, before any place, so they join exactly once.
onDrive.push((d) => { void import('./along').then((m) => { if (d.w.place === d.p) m.along(d); }); });

/** Where her car waits. The first spot is where she parks when she comes by car, the others are close to doors further along. `bay`: a small paved place is laid where there is no road. */
interface Bay { at: Spot2; ry: number; bay?: 'gravel' | 'plank' | 'stone'; /** The stop on the driving map where she sets off from here, when it is not the one of the place. */ stop?: string }
const SPOTS = spots as unknown as Record<string, Bay[]>;
const R = Math.PI / 180;
/** A car door falling shut: soft and solid. */
export const clunk = (wait = 0): void => { tone(150, 62, 0.13, 0.2, 'sine', wait); tone(420, 180, 0.04, 0.05, 'triangle', wait); tone(94, 58, 0.16, 0.12, 'triangle', wait + 0.05); };
const flat = (w: number, d: number, x: number, y: number, z: number, c: string): THREE.BufferGeometry => paint(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z), c);
/** The ground she parks on: a small paved bay with a pale edge, lying along x. `y` is just above everything drawn on the ground there. */
function bay(kind: NonNullable<Bay['bay']>, y: number, L: number): THREE.Mesh {
  const [a, b, c] = { gravel: ['#f0e0bd', '#fffaf0', '#dcc79c'], plank: ['#e8bd8c', '#fff4e2', '#cf9f72'], stone: ['#f4e6d0', '#ffffff', '#e4d0ae'] }[kind] as [string, string, string]; const W = 2.5;
  const l = [flat(L + 0.24, W + 0.24, 0, y, 0, b), flat(L, W, 0, y + 0.006, 0, a)];
  if (kind === 'gravel') for (let i = 0; i < 26; i++) l.push(flat(0.14, 0.09, ((i * 0.377) % 1 - 0.5) * (L - 0.3), y + 0.012, ((i * 0.618) % 1 - 0.5) * 2.3, c));
  else { const n = kind === 'plank' ? 14 : 5; for (let i = 1; i < n; i++) l.push(flat(0.035, W, -L / 2 + i * L / n, y + 0.012, 0, c)); if (kind === 'stone') l.push(flat(L, 0.035, 0, y + 0.012, 0, c)); }
  const g = mergeGeometries(l)!; for (const q of l) q.dispose(); const m = new THREE.Mesh(g, toyOut); m.renderOrder = -3; return m;
}
const BOX = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, r = 0): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r });
/** The little sign at the end of a bay: a round plate with a car on it. */
const SIGN: Part[] = [{ s: 'cyl', d: [0.035, 1.4], c: '#5b4a86', n: 8 }, { s: 'ball', d: [0.05], p: [0, 1.96, 0.01], c: '#ffc62e', n: 8 }, { s: 'cyl', d: [0.31, 0.05], p: [0, 1.67, -0.01], e: [90, 0, 0], c: '#fff8ee', n: 24 }, { s: 'cyl', d: [0.265, 0.05], p: [0, 1.67, 0.005], e: [90, 0, 0], c: '#7a6be0', n: 24 }, BOX(0.36, 0.1, 0.03, 0, 1.6, 0.045, '#fff8ee', 0.04), BOX(0.21, 0.1, 0.03, -0.01, 1.68, 0.045, '#fff8ee', 0.035), BOX(0.07, 0.045, 0.01, -0.06, 1.7, 0.062, '#7a6be0', 0.01), BOX(0.07, 0.045, 0.01, 0.04, 1.7, 0.062, '#7a6be0', 0.01), ...[-0.1, 0.1].map((x): Part => ({ s: 'ball', d: [0.042, 0.042, 0.03], p: [x, 1.56, 0.055], c: '#ffc62e', n: 10 }))];
/** Grass and flowers under the bay go: every small thing that stands wholly on it. The shapes are made anew on each visit. */
function mow(root: THREE.Object3D, x: number, z: number, w: number, d: number): void {
  root.updateMatrixWorld(true); const v = new THREE.Vector3(); root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return; const at = (o.geometry as THREE.BufferGeometry).getAttribute('position') as THREE.BufferAttribute | undefined; const ix = (o.geometry as THREE.BufferGeometry).index; if (!at) return; const n = (ix ? ix.count : at.count) / 3; let some = false;
    for (let i = 0; i < n; i++) { let all = true; let top = 0; for (let k = 0; k < 3 && all; k++) { v.fromBufferAttribute(at, ix ? ix.getX(i * 3 + k) : i * 3 + k).applyMatrix4(o.matrixWorld); top = Math.max(top, v.y); all = v.y > -0.05 && v.y < 1.2 && Math.abs(v.x - x) < w / 2 && Math.abs(v.z - z) < d / 2; } if (!all || top < 0.02) continue; some = true; const a = ix ? ix.getX(i * 3) : i * 3; if (ix) { ix.setX(i * 3 + 1, a); ix.setX(i * 3 + 2, a); } else for (const k of [1, 2]) at.setXYZ(a + k, at.getX(a), at.getY(a), at.getZ(a)); }
    if (some) { if (ix) ix.needsUpdate = true; else at.needsUpdate = true; }
  });
}
/** Long cars need more room than the spot was chosen for: they move along the curb, as little as possible, to where nothing stands in them. */
function shift(root: THREE.Object3D, s: Bay, len: number, wide: number): Bay {
  if (len < 4.9) return s; const [ux, uz] = [Math.sin(s.ry * R), Math.cos(s.ry * R)]; const at: number[] = []; const v = new THREE.Vector3(); root.updateMatrixWorld(true); root.traverse((o) => { if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return; const q = (o.geometry as THREE.BufferGeometry).getAttribute('position'); if (q) for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld); const [x, z] = [v.x - s.at[0], v.z - s.at[1]]; const m = x * ux + z * uz; if (v.y > 0.3 && v.y < 2.6 && Math.abs(m) < 7 && Math.abs(x * uz - z * ux) < wide / 2 + 0.15) at.push(m); } });
  let best = 0; let least = 1e9; for (const m of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.2, -2.2, 2.8, -2.8]) { const n = at.filter((q) => Math.abs(q - m) < len / 2 + 0.25).length + Math.abs(m) * 0.1; if (n < least) { least = n; best = m; } } return { ...s, at: [s.at[0] + ux * best, s.at[1] + uz * best] };
}
/** The place she was in before this one. */
let last = '';
/** Her car waits for her outdoors, wherever she goes. A tap: she walks over, gets in and drives off. Without a car there is only a friendly sign in town. */
export function parked(w: World, p: Place): void {
  const from = last; last = p.def.id; goIn(w, p, /drive$/.test(from)); const l = SPOTS[p.def.id]; const c = myCar(store.get()); if (!c) { invite(w, p); return; } if (!l) return;
  const side = (s: Bay, wide: number, m: number): Spot2 => [s.at[0] + Math.cos(s.ry * R) * (wide / 2 + m), s.at[1] - Math.sin(s.ry * R) * (wide / 2 + m)]; const { me } = w; const came = /drive$/.test(from);
  const home = p.def.arrive.start!.at; /* She was set down at a certain door: then the closest spot, otherwise the first. */ const own = came && Math.hypot(me.x - home[0], me.z - home[1]) < 1 ? l[0]! : l.reduce((a, b) => (Math.hypot(b.at[0] - me.x, b.at[1] - me.z) < Math.hypot(a.at[0] - me.x, a.at[1] - me.z) ? b : a));
  const v = buildCar(c.model, c.look); const s = shift(p.built.root, own, v.size[0], v.size[2]); v.group.position.set(s.at[0], 0, s.at[1]); v.group.rotation.y = s.ry * R; v.step(0, { v: 0, steer: 0, night: store.get().time === 'night' }); const [len, high, wide] = v.size;
  const pad = s.bay ? new THREE.Group() : null; const L = Math.max(5.6, len + 0.9); if (pad) { mow(p.built.root, s.at[0], s.at[1], L + 0.5, 2.9); pad.add(bay(s.bay!, (p.def.ground?.length ?? 0) * 0.0015 - 0.018, L)); const o = buildProp({ parts: SIGN }); o.position.x = L / 2 + 0.18; pad.add(o); pad.position.set(s.at[0], 0, s.at[1]); p.built.root.add(pad); }
  p.built.root.add(v.group); p.grid.block(s.at[0], s.at[1], wide, len, s.ry * R); const door = side(s, wide, 0.34); const stand: Spot2 = [door[0], Math.min(door[1], front(p.def) - 0.35)];
  p.tap({ id: 'mycar', label: 'Drive', icon: 'c-key', at: v.hatch ? [s.at[0] + Math.sin(s.ry * R) * len * 0.24, 0, s.at[1] + Math.cos(s.ry * R) * len * 0.24] : [s.at[0], 0, s.at[1]], box: [wide, high, v.hatch ? len * 0.52 : len], ry: s.ry, stand, act: 'drive' });
  // A roof to stand in: up she goes, waves, and comes down again.
  if (v.hatch) { const [hx, , hz] = v.hatch; const r = s.ry * R; p.tap({ id: 'carwave', label: 'Wave', icon: 'hand', at: [s.at[0] + hx * Math.cos(r) + hz * Math.sin(r), high - 0.12, s.at[1] - hx * Math.sin(r) + hz * Math.cos(r)], box: [0.95, 0.3, 0.95], ry: s.ry, stand, act: 'carwave' }); p.on('carwave', () => { void import('./sunroof').then((m) => { if (w.place === p) m.sunroof(w, p, v, stand); }); }); }
  // She came by car, so here she is, next to it.
  if (came) { const out: Spot2 = [s.at[0] - Math.sin(s.ry * R) * (len / 2 + 0.55), stand[1]]; me.put(p.grid.free(...out) ? out : stand, 0); }
  let gone = false; p.leave(() => { gone = true; w.hidePins(false); for (const q of v.seats) if (q.who) { w.scene.add(q.who.doll.group); q.who = null; } v.dispose(); pad?.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); }); p.on('drive', () => { if (!gone && !w.busy) getIn(w, p, v, door, own.stop); });
}
/** Slides the big side doors, on cars that have them. */
export const slide = (v: CarView, open: boolean): void => (v as CarView & { slide?: (open: boolean) => void }).slide?.(open);
/** Over to the door, in, belt on, and away. Friends who are with her get in as well. */
function getIn(w: World, p: Place, v: CarView, door: Spot2, stop?: string): void {
  const { me } = w; w.busy = true; const seat = v.seats[0]!; const mates = w.life.meeting.board(); let t = -Math.hypot(door[0] - me.x, door[1] - me.z) / 2.4; const from: Spot2 = [me.x, me.z]; const walk = -t || 1; let step = 0; let speed = 0; const a = v.group.rotation.y;
  me.face(...door); const tall = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; w.focus = { at: v.group.position.clone().setY(tall ? 2.5 : 1.7), tall: tall ? 9 : 5.8, pitch: 12, ease: 2.2 }; w.hidePins(true);
  p.each((dt) => {
    t += dt; if (step === 0 && t < 0) { const k = 1 + t / walk; me.x = from[0] + (door[0] - from[0]) * k; me.z = from[1] + (door[1] - from[1]) * k; me.doll.pose = 'walk'; return; }
    if (step === 0) { step = 1; me.doll.pose = 'idle'; me.face(v.group.position.x, v.group.position.z); clunk(); if (mates.length || w.pets.mine.length) slide(v, true); t = 0; }
    if (step === 1 && t > 0.45) { step = 2; me.doll.give(null); seatIn(me, seat); mates.slice(0, v.seats.length - 1).forEach((q, i) => seatIn(q, v.seats[i + 1]!)); petsIn(w, v, myCar(store.get())?.model); sfx.pop(); }
    if (step === 2 && t > 0.75) { step = 3; slide(v, false); clunk(); tone(900, 1300, 0.05, 0.05, 'triangle', 0.32); }
    if (step >= 3 && t > 1.35) { speed = Math.min(6, speed + dt * 4.5); v.group.position.x += Math.sin(a) * speed * dt; v.group.position.z += Math.cos(a) * speed * dt; v.step(dt, { v: speed, steer: 0, night: store.get().time === 'night' }); if (step === 3 && t > 2) { step = 4; w.busy = false; setOff(w); if (stop) trip.from = stop; } } else v.step(dt, { v: 0, steer: 0 });
  });
}
