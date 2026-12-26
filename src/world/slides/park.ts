import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { isSwim, swimLook, swimOutfit, suits, waterAt, waveAt } from '../../game/slides';
import type { Worn } from '../../game/outfit';
import type { Part, Vec3 } from '../../game/types';
import { store } from '../../store';
import { art } from '../../ui/art';
import type { Fx } from '../fx';
import type { Person } from '../person';
import type { shopkit } from '../shopkit';
import type { Place, World } from '../world';
import './hud.css';

const FOAM = ['#ffffff', '#cdf6fa', '#8fe6ea'];
export interface Key { label: string; pic?: string; f: () => void; main?: boolean }
/** Big buttons at the bottom while she is in the water, and a word or two above them. */
export class Hud {
  private root = document.createElement('div'); private word = document.createElement('b'); private row = document.createElement('div'); private wash = document.createElement('i'); private now = '';
  constructor(w: World, p: Place) { this.root.className = 'wp-hud'; this.root.append(this.wash, this.word, this.row); this.word.setAttribute('role', 'status'); w.pins.root.parentElement!.append(this.root); p.leave(() => this.root.remove()); }
  keys(l: Key[], word?: string): void { const k = l.map((q) => q.label).join('|'); if (word !== undefined) this.say(word); if (k === this.now) return; this.now = k; this.row.replaceChildren(...l.map((q) => { const b = document.createElement('button'); if (q.main) b.className = 'main'; b.innerHTML = q.pic && art[q.pic] ? art[q.pic]! : ''; b.append(q.label); b.onclick = () => { sfx.tap(); q.f(); }; return b; })); }
  say(t: string): void { if (this.word.textContent === t) return; this.word.textContent = t; this.word.className = t ? 'on' : ''; }
  /** Water over the camera: a bright wash that is gone in half a second. */
  splash(): void { this.wash.className = ''; void this.wash.offsetWidth; this.wash.className = 'go'; }
  off(): void { this.keys([], ''); }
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
  splash(x: number, z: number, k?: number, y?: number): void; land(x: number, z: number): [number, number]; mate: Person | null;
}
export function makePark(w: World, p: Place, k: ReturnType<typeof shopkit>): Park {
  const hud = new Hud(w, p); const suit = new Suit(w, p); let stop: (() => void) | null = null;
  const P: Park = {
    w, p, k, fx: k.fx, hud, suit, guests: [], wave: -1, on: '', mate: null, ringOf: (n) => k.make(RINGS[n % RINGS.length]!.parts),
    begin: (id, f, touch = {}) => { if (P.on) stop?.(); P.on = id; stop = f; k.begin(id); w.busy = true; w.grab = { down: () => { touch.down?.(); return true; }, drag: (_, dx, dy) => touch.drag?.(dx, dy), up: () => touch.up?.(), tap: () => { touch.tap?.(); return true; }, pinch: () => {} }; },
    end: (id) => { if (P.on !== id) return; P.on = ''; stop = null; hud.off(); k.end(id); w.busy = false; w.cam.fov = 26; const g = w.me.doll.group; g.rotation.x = g.rotation.z = 0; },
    splash: (x, z, s = 1, y = 0.1) => { P.fx.burst([x, y, z], { n: Math.round(26 * s), up: 2.5 * Math.sqrt(s), out: 1.5 * Math.sqrt(s), cols: FOAM, secs: 0.85, size: 0.075 }); P.fx.burst([x, y, z], { n: Math.round(8 * s), up: 1.4, out: 0.9, cols: FOAM, secs: 1, size: 0.13, ring: true }); },
    land: (x, z) => { for (let r = 0.3; r < 5; r += 0.2) for (let i = 0; i < 16; i++) { const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8; const [u, v] = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (waterAt(u, v) === 'land' && p.grid.free(u, v)) { const q = p.grid.path([u, v], [-18.4, 3]); const e = q[q.length - 1]; if (e && Math.hypot(e[0] + 18.4, e[1] - 3) < 0.6) return [u, v]; } } return [-18.4, 3]; },
  };
  p.each(() => { if (P.on) { w.busy = true; w.pins.root.classList.add('off'); } }); p.leave(() => { P.on = ''; w.cam.fov = 26; w.grab = null; const g = w.me.doll.group; g.rotation.x = g.rotation.z = 0; });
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
