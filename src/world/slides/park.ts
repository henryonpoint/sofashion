import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { someGuy } from '../../game/guys';
import { dateOf, lookOf } from '../../game/friends';
import { isSurf, isSwim, swimLook, swimOutfit, suits, waterAt, waveAt } from '../../game/slides';
import type { Outfit, Worn } from '../../game/outfit';
import type { Part, Vec3 } from '../../game/types';
import { store } from '../../store';
import { art } from '../../ui/art';
import type { Fx } from '../fx';
import type { Neighbour } from '../neighbours';
import type { Person } from '../person';
import type { shopkit } from '../shopkit';
import type { Place, World } from '../world';
import './hud.css';

const FOAM = ['#ffffff', '#cdf6fa', '#8fe6ea'];
export interface Key { label: string; pic?: string; f: () => void; main?: boolean }
/** Big buttons at the bottom while she is in the water, and a word or two above them. */
export class Hud {
  private root = document.createElement('div'); private word = document.createElement('b'); private row = document.createElement('div'); private wash = document.createElement('i'); private hand = document.createElement('span'); private now = ''; private t = 0;
  constructor(w: World, p: Place) { this.root.className = 'wp-hud'; this.hand.innerHTML = `<em>${art.finger ?? ''}</em>`; this.hand.setAttribute('aria-hidden', 'true'); this.root.append(this.wash, this.hand, this.word, this.row); this.word.setAttribute('role', 'status'); w.pins.root.parentElement!.append(this.root); p.leave(() => this.root.remove()); }
  keys(l: Key[], word?: string): void { const k = l.map((q) => q.label).join('|'); if (word !== undefined) this.say(word); if (k === this.now) return; this.now = k; this.row.replaceChildren(...l.map((q) => { const b = document.createElement('button'); if (q.main) b.className = 'main'; b.innerHTML = q.pic && art[q.pic] ? art[q.pic]! : ''; b.append(q.label); b.onclick = () => { sfx.tap(); q.f(); }; return b; })); }
  say(t: string): void { if (this.word.textContent === t) return; this.word.textContent = t; this.word.className = t ? 'on' : ''; }
  /** Water over the camera: a bright wash that is gone in half a second. */
  splash(): void { this.wash.className = ''; void this.wash.offsetWidth; this.wash.className = 'go'; }
  /** A finger that shows how to move: from side to side, or all around. It goes as soon as she does it herself. */
  hint(how: 'side' | 'all' | ''): void { clearTimeout(this.t); this.hand.className = how; if (how) this.t = window.setTimeout(() => this.hint(''), 5200); }
  off(): void { this.keys([], ''); this.hint(''); }
}

/** Swimwear is only ever worn on the doll, never written to the save. So her own clothes are back when she leaves, reloads or closes the game, whatever happens. */
export class Suit {
  on = false; which: Worn; shades = false; private real: () => Promise<void>; private gone = false;
  constructor(private w: World, p: Place) {
    this.which = suits((id, price) => store.has(id, price))[0]!; this.real = w.dress.bind(w); this.on = false;
    // Whoever dresses her from outside (the wardrobe, the creator) gets the swimsuit again while she is in the water.
    w.dress = () => (this.on ? this.put() : this.real()); p.leave(() => { this.gone = true; delete (w as { dress?: unknown }).dress; if (this.on) { this.on = false; void this.real(); } });
  }
  private put(): Promise<void> { const m = store.me; return this.w.me.doll.dress(swimLook(m.look), swimOutfit(m.outfit, this.which, this.shades)); }
  get own(): boolean { return isSwim(store.me.outfit); }
  async wear(on = true, to?: Worn): Promise<void> { if (this.gone || (on === this.on && !to)) return; if (to) this.which = to; this.on = on; sfx.zip(); try { await (on ? this.put() : this.real()); } catch { /* not on this device: she keeps what she wears */ } }
}

export interface Park {
  w: World; p: Place; k: ReturnType<typeof shopkit>; fx: Fx; hud: Hud; suit: Suit; guests: Person[]; ringOf(n: number): THREE.Group;
  /** Seconds since the horn; less than 0 when it is calm. */ wave: number;
  on: string; begin(id: string, stop: () => void, touch?: { drag?(dx: number, dy: number): void; down?(): void; up?(): void; tap?(): void }): void; end(id: string): void;
  /** Friends who walk with her. */ pals(): Neighbour[]; /** Friends sit or float with her until `apart`. Null: this one stays where they are. */ together(seat: (i: number) => Vec3 | null, ry: number, pose: 'sit' | 'float' | 'idle'): void; apart(): void; /** This friend is hers for now: what they carry and their dog wait. */ take(n: Neighbour | undefined): void;
  splash(x: number, z: number, k?: number, y?: number): void; land(x: number, z: number): [number, number]; mate: Person | null;
}
export function makePark(w: World, p: Place, k: ReturnType<typeof shopkit>): Park {
  const hud = new Hud(w, p); const suit = new Suit(w, p); let stop: (() => void) | null = null; const mine = new Map<Neighbour, (() => void) | null>(); const extras = (n: Neighbour, on: boolean): void => { const x = n as unknown as { pal: THREE.Object3D | null; leash: THREE.Object3D | null }; for (const o of [x.pal, x.leash]) if (o) o.visible = on; }; const game = w.pins.root.closest('#game');
  const P: Park = {
    w, p, k, fx: k.fx, hud, suit, guests: [], wave: -1, on: '', mate: null, ringOf: (n) => k.make(RINGS[n % RINGS.length]!.parts),
    begin: (id, f, touch = {}) => { if (P.on) stop?.(); P.on = id; stop = f; game?.classList.add('wp-busy'); k.begin(id); w.busy = true; w.grab = { down: () => { touch.down?.(); return true; }, drag: (_, dx, dy) => { if (Math.hypot(dx, dy) > 2) hud.hint(''); touch.drag?.(dx, dy); }, up: () => touch.up?.(), tap: () => { touch.tap?.(); return true; }, pinch: () => {} }; },
    end: (id) => { if (P.on !== id) return; P.on = ''; stop = null; game?.classList.remove('wp-busy'); P.apart(); hud.off(); k.end(id); w.busy = false; w.cam.fov = 26; const g = w.me.doll.group; g.rotation.x = g.rotation.z = 0; },
    pals: () => w.life.meeting.with.flatMap((q) => w.life.find(q) ?? []),
    together: (seat, ry, pose) => P.pals().forEach((n, i) => { const at = seat(i); if (!at) return; P.take(n); const sit = (): void => carry(n.p, at, ry, pose); mine.set(n, sit); sit(); }),
    apart: () => P.pals().forEach((n, i) => { if (!mine.delete(n)) return; const q = n.p; const [x, z] = [w.me.x + (i ? 0.9 : -0.9), w.me.z]; q.doll.group.rotation.x = q.doll.group.rotation.z = 0; q.doll.group.rotation.order = 'XYZ'; q.put(p.grid.free(x, z) ? [x, z] : P.land(x, z)); n.hold(false); n.carry(null); extras(n, true); }),
    take: (n) => { if (!n || mine.has(n)) return; mine.set(n, null); n.hold(true); n.p.doll.give(null); extras(n, false); },
    splash: (x, z, s = 1, y = 0.1) => { P.fx.burst([x, y, z], { n: Math.round(26 * s), up: 2.5 * Math.sqrt(s), out: 1.5 * Math.sqrt(s), cols: FOAM, secs: 0.85, size: 0.075 }); P.fx.burst([x, y, z], { n: Math.round(8 * s), up: 1.4, out: 0.9, cols: FOAM, secs: 1, size: 0.13, ring: true }); },
    land: (x, z) => { for (let r = 0.3; r < 5; r += 0.2) for (let i = 0; i < 16; i++) { const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8; const [u, v] = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (waterAt(u, v) === 'land' && p.grid.free(u, v)) { const q = p.grid.path([u, v], [-18.4, 3]); const e = q[q.length - 1]; if (e && Math.hypot(e[0] + 18.4, e[1] - 3) < 0.6) return [u, v]; } } return [-18.4, 3]; },
  };
  p.each(() => { if (P.on) { w.busy = true; w.pins.root.classList.add('off'); }
    // Where they are, so nobody looks for them elsewhere, and still hers.
    for (const [n, sit] of mine) { n.held = true; if (sit && !n.p.sitting) sit(); if (n.p.sitting) { n.p.x = n.p.doll.group.position.x; n.p.z = n.p.doll.group.position.z; } } }); p.leave(() => { P.on = ''; game?.classList.remove('wp-busy'); w.cam.fov = 26; w.grab = null; const g = w.me.doll.group; g.rotation.x = g.rotation.z = 0; });
  // Friends change when she does, each into another color. Out of the water they have their own clothes again.
  const wet = new WeakMap<Person, boolean>(); const colors = suits(() => false).filter((s) => isSurf(s.id));
  p.each(() => P.pals().forEach((n, i) => { const on = suit.on; if ((wet.get(n.p) ?? false) === on) return; wet.set(n.p, on); const look = lookOf(n.def, dateOf()); const o = w.life.outfitOf(n); const hers = Math.max(0, colors.findIndex((c) => c.id === suit.which.id && c.col === suit.which.col)); let to: Outfit = o; if (on) { if (look.guy) { const { top, bottom } = someGuy('summer').outfit; to = { ...(top && { top }), ...(bottom && { bottom }) }; } else to = swimOutfit(o, colors[(hers + 1 + i * 4) % colors.length]!); } void n.p.doll.dress(on ? swimLook(look) : look, to).catch(() => null); }));
  return P;
}
/** The water in the wave pool right here, right now. */
export const surface = (k: Park, x: number, z: number): number => (waterAt(x, z) === 'wave' ? waveAt(z, k.wave) : 0);
/** A seat that moves: change the numbers and she goes along. */
export function carry(q: Person, at: Vec3, ry: number, pose: 'float' | 'sit' | 'walk' | 'cheer' | 'swim' | 'idle' = 'float'): void { q.sit(at, ry, pose); if (pose !== 'float' && pose !== 'sit') q.doll.seated = false; }

/* ---------- Rings: her size, 0 is the water. Each has its own shape. ---------- */
const O = (a: number, b: number, c: string, arc?: number, ry = 0, n = 26): Part => ({ s: 'torus', d: arc ? [a, b, arc] : [a, b], p: [0, 0.06, 0], e: [90, 0, ry], c, n });
const around = (n: number, r: number, f: (i: number, x: number, z: number, a: number) => Part): Part[] => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return f(i, Math.sin(a) * r, Math.cos(a) * r, a * 180 / Math.PI); });
const SPRINK = ['#fff3e2', '#ffd95e', '#7fd8d8', '#ffffff', '#c3a6f0'];
export const RINGS: { id: string; name: string; pic: string; parts: Part[] }[] = [
  { id: 'donut', name: 'Donut', pic: 'wp-r-donut', parts: [O(0.43, 0.165, '#e9b277'), { ...O(0.43, 0.158, '#ff8fb8'), p: [0, 0.088, 0] }, ...around(26, 0.43, (i, x, z, a): Part => { const k = 1 + ((i * 7) % 5 - 2) * 0.075; return { s: 'cap', d: [0.012, 0.06], p: [x * k, 0.225 - Math.abs(k - 1) * 0.32, z * k], e: [90, a + i * 50, 0], c: SPRINK[i % 5]! }; })] },
  { id: 'lemon', name: 'Lemon slice', pic: 'wp-r-lemon', parts: [O(0.5, 0.12, '#ffd42e'), O(0.38, 0.1, '#fffbe6'), ...around(9, 0.45, (_, x, z, a): Part => ({ s: 'flat', d: [0.15, 0.2, 0.035], shape: 'leaf', p: [x * 0.93, 0.165, z * 0.93], e: [-90, 0, a], c: '#ffe873', n: 3 })), { s: 'flat', d: [0.16, 0.32, 0.03], shape: 'leaf', p: [0.42, 0.24, -0.42], e: [-60, 30, -40], c: '#4faf6c', n: 4 }] },
  { id: 'swan', name: 'Swan', pic: 'wp-r-swan', parts: [O(0.44, 0.165, '#ffffff'), { s: 'tube', d: [0.082], pts: [[0, 0.1, 0.5], [0, 0.36, 0.72], [0, 0.66, 0.74], [0, 0.86, 0.6], [0, 0.84, 0.44], [0, 0.72, 0.36]], c: '#ffffff', n: 14 }, { s: 'ball', d: [0.1, 0.09, 0.12], p: [0, 0.69, 0.38], c: '#ffffff', n: 12 }, { s: 'cone', d: [0.045, 0.14], p: [0, 0.7, 0.28], e: [-112, 0, 0], c: '#ffb04a', n: 9 }, { s: 'flat', d: [0.34, 0.56, 0.1], shape: 'leaf', p: [0.5, 0.26, -0.12], e: [-58, 16, 0], c: '#f3f6ff', n: 5, mir: 'x' }, { s: 'torus', d: [0.09, 0.02], p: [0, 0.42, 0.75], e: [72, 0, 0], c: '#ffc94d', n: 14 }] },
  { id: 'shell', name: 'Scallop', pic: 'wp-r-shell', parts: [O(0.42, 0.15, '#ffd0c2'), ...around(11, 0.5, (i, x, z): Part => ({ s: 'ball', d: [0.15, 0.12, 0.15], p: [x, -0.05, z], c: i % 2 ? '#ffb7a6' : '#ffe6dc', n: 10 })), { s: 'ball', d: [0.09, 0.09, 0.09], p: [0, 0.12, 0.6], c: '#fffaf0', n: 10 }] },
  { id: 'kiwi', name: 'Kiwi slice', pic: 'wp-r-kiwi', parts: [O(0.5, 0.12, '#9a6b43'), O(0.4, 0.125, '#a7d957'), ...around(20, 0.33, (i, x, z, a): Part => ({ s: 'ball', d: [0.013, 0.012, 0.028], p: [x * (i % 2 ? 1 : 1.1), 0.17, z * (i % 2 ? 1 : 1.1)], e: [0, a, 0], c: '#3b2f3b', n: 5 }))] },
  { id: 'stripe', name: 'Classic', pic: 'wp-r-stripe', parts: Array.from({ length: 10 }, (_, i) => O(0.43, 0.165, i % 2 ? '#fff7ea' : '#25a9ab', 36.5, i * 36, 5)) },
];
/** The round boat for two. */
export const BOAT: Part[] = [{ s: 'cyl', d: [0.86, 0.08], p: [0, 0.1, 0], c: '#fff3e2', n: 26 }, ...Array.from({ length: 12 }, (_, i): Part => ({ s: 'torus', d: [0.86, 0.2, 30.5], p: [0, 0.2, 0], e: [90, 0, i * 30], c: i % 2 ? '#fff3e2' : '#e8674c', n: 4 })), { s: 'torus', d: [0.86, 0.045], p: [0, 0.41, 0], e: [90, 0, 0], c: '#ffc75f', n: 26 }, { s: 'ball', d: [0.3, 0.12, 0.24], p: [0.4, 0.18, -0.14], c: '#7fd8d8', n: 12, mir: 'x' }];
