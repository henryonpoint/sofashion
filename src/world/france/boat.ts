import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import type { Part, Spot2 } from '../../game/types';
import { store } from '../../store';
import { calm } from '../../view/calm';
import type { Play } from '../play';
import type { Person } from '../person';
import { B, C, Crowd, Hud, S, seatIn, seatOut, snap, T, type Seat, type View } from '../rides/kit';
import { wider, type River } from './seine';
import type { Tower } from './tower';

const NAVY = '#34517f'; const CREAM = '#fff4e0'; const RED = '#e8585f'; const GOLD = '#e9b64c'; const WOOD = '#d9a76c';
export const WATER = -0.72; const DECK = 0.34; const LANE = -12.3; const DOCK: [number, number] = [-5.4, -7.6]; const SPEED = 2.75;
/** A low river boat, bow to the right: open benches in front, a glass cabin at the back. */
export const hull = (c = NAVY, c2 = RED): Part[] => [
  { s: 'lathe', d: [14], pts: [[0.02, 0], [0.8, 0.02], [0.98, 0.3], [1, 0.52]], sc: [2.9, 0.72, 0.92], c }, B(4.9, 0.07, 1.62, 0.1, DECK - 0.02, 0, WOOD), { s: 'torus', d: [1, 0.035], p: [0, DECK + 0.05, 0], e: [90, 0, 0], sc: [2.88, 0.93, 1], c: CREAM, n: 20 },
  B(2.1, 0.5, 1.4, -1.25, DECK, 0, CREAM, { r: 0.02 }), B(1.96, 0.5, 1.3, -1.25, DECK + 0.48, 0, '#bfe6f2', { g: 'pane' }), ...[-2.2, -1.72, -1.25, -0.78, -0.3].map((x) => B(0.05, 0.52, 1.36, x, DECK + 0.48, 0, CREAM)), B(2.3, 0.09, 1.6, -1.25, DECK + 0.98, 0, c2, { r: 0.02 }), B(2.1, 0.05, 1.4, -1.25, DECK + 1.06, 0, CREAM),
  ...[0.36, 1.16].flatMap((x) => [B(0.4, 0.07, 1.3, x, DECK + 0.36, 0, c2, { r: 0.02 }), B(0.07, 0.42, 1.3, x - 0.24, DECK + 0.4, 0, c2, { r: 0.02, e: [0, 0, 8] }), B(0.3, 0.36, 1.1, x, DECK, 0, CREAM)]),
  ...[-0.05, 0.75, 1.55].map((x) => C(0.02, 0.5, x, DECK, 0.82 - Math.max(0, x - 1) * 0.12, GOLD, 5, { mir: 'z' })), T(0.02, [[-0.15, DECK + 0.5, 0.82], [0.8, DECK + 0.5, 0.82], [1.6, DECK + 0.5, 0.74], [2.3, DECK + 0.5, 0.42], [2.6, DECK + 0.5, 0]], GOLD, 3, { mir: 'z' }),
  C(0.025, 1.3, 2.45, DECK, 0, GOLD, 6), B(0.02, 0.34, 0.17, 2.42, DECK + 0.95, -0.12, '#3f63b0', { r: 0 }), ...Array.from({ length: 9 }, (_, i): Part => ({ s: 'ball', d: [0.045, 0.05, 0.045], p: [-2.3 + i * 0.59, DECK + 1.2 + Math.abs(i - 3) * 0.012, 0.0], c: '#ffe2a0', n: 5, g: 'glow' })), T(0.01, [[-2.35, DECK + 1.3, 0], [0.4, DECK + 1.28, 0], [2.45, DECK + 1.3, 0]], '#6b4632', 3), { s: 'halo', d: [1.7, 0.7], p: [0, DECK + 1.0, 0.9], c: '#ffb95e', n: 12, g: 'halo' },
];
const seat = (on: THREE.Object3D, x: number, z: number, ry = 90): Seat => ({ on, p: [x, DECK + 0.44, z], ry, who: null });
/** What there is to photograph, and where the boat is then. */
const SIGHTS: { x: number; r: number; at: number; tall: number; y: number; /** How many metres more the view opens up there. */ more: number }[] = [{ x: 0, r: 5, at: 0, tall: 15.4, y: 3.6, more: 7.4 }, { x: 56, r: 7, at: 56, tall: 11, y: 2.5, more: 3.4 }, { x: 71.5, r: 4, at: 71.5, tall: 10, y: 2.2, more: 1.4 }, { x: 86, r: 8.5, at: 86, tall: 11, y: 2.5, more: 3 }, { x: 116, r: 7, at: 117, tall: 14, y: 3.2, more: 5.6 }];
const END = 131;
/** Where people sit on the wall over there. Five of them are enough: they are always the ones in the picture. */
const PERCH = [-15.2, -14.6, -9.2, 13.9, 14.6, 24, 24.6, 36, 49.5, 50.1, 62.5, 78.2, 78.9, 92, 105.8, 111.6, 112.2, 121];

/** The boat trip: from the tower along the other bank to the cathedral, and back to the tower as its lights come on. She can get off whenever she likes. */
export class Cruise {
  private boat: THREE.Group; private seats: Seat[]; private crowd: Crowd; private hud: Hud; private on = false; private turn: 0 | 1 = 0; private x = 0; private t = 0; private got = new Set<number>(); private shots: string[] = []; private busy = false; private still = false; private bow = 0; private side = 0; private other: THREE.Group; private ox = -40; private folk: Crowd; private bank: Seat[]; private cheer = 0; private honk = 0; private birds: { o: THREE.Group; w: THREE.Object3D[]; t: number; x: number; z: number }[] = []; private fired = false; private front: River; /** The guests, who only come aboard for a trip. */ private aboard: THREE.Object3D[];
  constructor(readonly g: Play, readonly river: River, readonly tower: Tower, readonly done: (urls: string[]) => void) {
    const { w, p } = g; this.front = g.add(wider(river, 9)); g.keep(this.front.material); this.hud = new Hud(w.pins.root.parentElement!); this.boat = g.make(hull()); this.boat.userData.ride = true; this.boat.position.set(DOCK[0], WATER, DOCK[1]);
    const l = [seat(this.boat, 1.2, 0.3), seat(this.boat, 1.2, -0.32), seat(this.boat, 0.4, 0.34), seat(this.boat, 0.4, -0.3)]; this.seats = l; const n = g.root.children.length; this.crowd = new Crowd(g, l.slice(2), [50, 0, LANE], 140, 1); this.aboard = g.root.children.slice(n);
    this.other = g.make(hull('#b8564e', '#f0b84e')); this.other.userData.ride = true; this.other.position.set(this.ox, WATER, -14.6); const more = new Crowd(g, [seat(this.other, 1.2, 0.3), seat(this.other, 1.2, -0.3)], [0, 0, -14], 400, 2);
    // People who sit on the wall across the water, feet over the edge, and wave back.
    const rim = g.add(new THREE.Object3D()); rim.userData.ride = true; this.bank = [0, 1, 2, 3, 4].map((i) => ({ on: rim, p: [PERCH[i]!, 0.06, -16.32], ry: (i % 3 - 1) * 12, who: null } as Seat)); this.folk = new Crowd(g, this.bank, [50, 0, -16], 400);
    for (let i = 0; i < 5; i++) { const o = g.make([S(0.085, 0.07, 0.2, 0, -0.07, 0, '#ffffff', 7), S(0.06, 0.055, 0.06, 0, 0, 0.17, '#ffffff', 7), { s: 'cone', d: [0.02, 0.07], p: [0, 0, 0.22], e: [90, 0, 0], c: '#f0a040', n: 5 }]); const ws = [-1, 1].map((s) => { const q = g.make([{ s: 'flat', shape: 'leaf', d: [0.17, 0.5, 0.02], p: [0, 0, 0], e: [90, 0, 90], c: '#e8eef6', n: 3 }], o); q.position.x = s * 0.24; return q; }); o.visible = false; this.birds.push({ o, w: ws, t: 9, x: 0, z: 0 }); }
    p.each((dt, t) => { this.step(dt, t); const m = this.other; this.ox += dt * 0.95; if (this.ox > 60) this.ox = -46; m.position.set(this.ox, WATER + Math.sin(t * 0.9) * 0.02, -14.7); m.updateMatrix(); more.step(); this.folk.step(); this.crowd.step(); });
    p.leave(() => { this.stop(true); this.hud.gone(); });
  }
  get riding(): boolean { return this.on; }
  private get tall(): boolean { const c = this.g.w.stage.canvas; return c.clientHeight > c.clientWidth; }
  private crew(): Person[] { return this.g.w.life.meeting.mates.map((m) => m.n.p).slice(0, 3); }
  start(): void {
    const { w } = this.g; if (this.on || this.busy) return; this.busy = true; w.busy = true; sfx.door(); void w.blink(() => {
      this.busy = false; this.on = true; this.turn = 0; this.x = DOCK[0] - 5; this.t = 0; this.got.clear(); this.shots = []; this.side = 0; this.fired = false; w.me.doll.give(null); seatIn(w.me, this.seats[0]!); this.crew().forEach((q, i) => seatIn(q, this.seats[i + 1]!)); w.hidePins(true);
      this.hud.show([{ pic: 'fe-wave', label: 'Wave', tap: () => this.wave() }, { pic: 'camera', label: 'Photo', big: true, lit: () => this.near() >= 0, tap: () => this.photo() }, { pic: 'fe-horn', label: 'Horn', tap: () => this.horn() }], { pic: 'fe-off', label: 'Get off', tap: () => { sfx.pop(); this.leave(); } });
      w.grab = { down: () => true, tap: () => true, up: () => {}, drag: (_p, dx) => { this.side = Math.max(-1, Math.min(1, this.side - dx / 160)); } }; this.place(0); this.aim(1e6); this.horn(false);
    });
  }
  /** The sight in front of the camera that has not been photographed yet, else -1. */
  private near(): number { return SIGHTS.findIndex((s, i) => !this.got.has(i) && Math.abs(this.x - s.x) < s.r); }
  /** Further back where there is something tall to see, so all of it is in the picture. */
  private view(): View { const { tall } = this; let m = 0; for (const q of SIGHTS) m += q.more * Math.exp(-(((this.x - q.x) / 10) ** 2)); if (!tall) m *= 0.62; const h = (tall ? 8.4 : 5.6) + m; return { at: [this.x + (tall ? 0.6 : 1.4), h * (tall ? 0.25 : 0.29) - 0.45, LANE], tall: h, wide: 4.4, yaw: this.side * 24 - (calm() ? 0 : 7 * (1 - Math.min(1, m / 7))), pitch: Math.max(1.5, 6 - m * 0.65), clear: 5.6, ease: 3 }; }
  private aim(ease?: number): void { const { w } = this.g; const v = this.view(); const f = w.focus ?? { at: new THREE.Vector3(), tall: 5 }; f.at.set(...v.at); Object.assign(f, { tall: v.tall, wide: v.wide, yaw: v.yaw, pitch: v.pitch, clear: v.clear, ease: ease ?? 6 }); w.focus = f; }
  private place(dt: number): void { this.bow += dt; const b = this.boat; b.position.set(this.x, WATER + Math.sin(this.bow * 1.3) * 0.025, LANE); b.rotation.set(Math.sin(this.bow * 1.1) * 0.012, 0, Math.sin(this.bow * 0.9) * 0.01); b.updateMatrix(); (this.river.material.uniforms.boat!.value as THREE.Vector3).set(this.x, LANE, 1); }
  private both(pose: 'wave' | 'cheer', secs: number): void { const l = this.seats.map((s) => s.who).filter((q): q is Person => !!q); for (const q of l) q.doll.pose = pose; this.g.later(secs, () => { if (this.on) for (const q of l) q.doll.pose = 'sit'; }); }
  private wave(): void { this.both('wave', 1.8); sfx.giggle(); this.cheer = 1.6; const l = this.bank.filter((s) => Math.abs(s.p[0] - this.x - 1) < 6); for (const s of l.slice(0, 1)) this.g.w.say(new THREE.Vector3(s.p[0], 1.35, -16.2), [['heart'], ['fe-wave'], ['Bonjour!']][Math.floor(Math.random() * 3)]!, 1.8); if (!l.length) this.gulls(2); }
  private horn(loud = true): void { if (this.honk > 0) return; this.honk = 1.4; for (const [f, d] of [[196, 0], [247, 0.02]] as const) tone(f, f * 0.985, 0.75, loud ? 0.07 : 0.035, 'triangle', d); this.gulls(loud ? 5 : 2); }
  private gulls(n: number): void { for (const b of this.birds.slice(0, n)) if (b.t > 4) { b.t = -Math.random() * 0.5; b.x = this.x + 1 + Math.random() * 3; b.z = LANE - 1.5 - Math.random() * 2; } }
  private photo(): void {
    if (this.still) return; const i = this.near(); const { w } = this.g; const s = SIGHTS[i]; const v: View = s ? { at: [this.x * 0.5 + s.at * 0.5 + 0.2, s.y, LANE], tall: s.tall, yaw: 0, pitch: 2, clear: 5.6 } : { ...this.view(), at: [this.x + 0.9, 1.1, LANE], tall: 4.6 };
    this.still = true; for (const q of this.seats) if (q.who) q.who.doll.pose = 'cheer'; const url = snap(w, v); this.still = false; sfx.camera(); this.both('cheer', 1.2); this.shots.push(url); if (this.shots.length > 6) this.shots.splice(1, 1);
    if (s) { this.got.add(i); sfx.sparkle(); w.say(w.me.doll.group.localToWorld(new THREE.Vector3(0, 1.35, 0)), i === 0 ? ['f-eiffel', 'heart'] : ['camera', 'heart'], 1.6); if (this.got.size === SIGHTS.length && store.once('cruise:all')) this.g.later(0.8, () => { store.earn(15, 1); sfx.star(); w.say(w.me.doll.group.localToWorld(new THREE.Vector3(0, 1.35, 0)), ['star', 'coin'], 2.2); }); }
    this.flash();
  }
  private flash(): void { const d = document.createElement('div'); d.style.cssText = 'grid-area:1/1;z-index:5;background:#fff;pointer-events:none;opacity:.75;transition:opacity .45s'; this.g.w.pins.root.parentElement!.append(d); requestAnimationFrame(() => { d.style.opacity = '0'; }); setTimeout(() => d.remove(), 520); }
  private leave(all = false): void {
    if (this.busy || !this.on) return; this.busy = true; void this.g.w.blink(() => { this.busy = false; if (!this.on) return; const { w } = this.g; const urls = this.shots; this.stop(); if (all) { w.me.act('cheer', 1.6); if (store.once('cruise')) { store.earn(10, 1); sfx.star(); w.say(w.me, ['star', 'coin'], 2.4); } else w.say(w.me, ['fe-boat', 'heart'], 2); } if (urls.length) this.g.later(all ? 1.4 : 0.4, () => this.done(urls)); });
  }
  /** Everybody ashore, now. */
  private stop(gone = false): void {
    if (!this.on) return; const { w } = this.g; this.on = false; const at: Spot2 = [DOCK[0], -3.7]; seatOut(w, this.seats[0]!, at); this.seats.slice(1).filter((s) => s.who).forEach((s, i) => seatOut(w, s, [at[0] + [0.95, -0.95, 1.8][i]!, at[1] + 0.2])); this.boat.position.set(DOCK[0], WATER, DOCK[1]); this.boat.rotation.set(0, 0, 0); this.boat.updateMatrix(); (this.river.material.uniforms.boat!.value as THREE.Vector3).z = 0; this.hud.hide(); if (gone) return; w.focus = null; w.grab = null; w.busy = false; w.hidePins(false);
  }
  private step(dt: number, t: number): void {
    if (this.still) return; const { w } = this.g; this.front.visible = this.on; for (const o of this.aboard) o.visible = this.on; this.honk = Math.max(0, this.honk - dt); this.cheer = Math.max(0, this.cheer - dt);
    const mid = w.cam.position.x; const near = [...PERCH].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)).slice(0, 5).sort((a, b) => PERCH.indexOf(a) % 5 - PERCH.indexOf(b) % 5);
    this.bank.forEach((s, i) => { (s.p as [number, number, number])[0] = near[i]!; (s.p as [number, number, number])[1] = 0.06 + (this.cheer > 0 && Math.abs(s.p[0] - this.x) < 9 ? Math.abs(Math.sin(t * 9 + i)) * 0.12 : 0); });
    for (const b of this.birds) { b.t += dt; b.o.visible = b.t > 0 && b.t < 4; if (!b.o.visible) continue; const i = this.birds.indexOf(b); b.o.position.set(b.x + b.t * (1.4 + i * 0.35), WATER + 0.3 + b.t * (0.9 + (i % 3) * 0.25), b.z + Math.sin(b.t + i) * 0.6); b.o.rotation.set(0, 1.35, 0); b.w.forEach((q, k) => { q.rotation.z = (k ? 1 : -1) * Math.sin(b.t * 13 + i) * 0.6; }); }
    if (!this.on) { const b = this.boat; b.position.y = WATER + Math.sin(t * 1.1) * 0.025; b.rotation.z = Math.sin(t * 0.8) * 0.008; b.updateMatrix(); return; }
    w.busy = true; w.hidePins(true); this.t += dt; const slow = this.near() >= 0 ? 0.72 : 1.12; if (!this.busy) this.x += SPEED * slow * Math.min(1, this.t / 2) * dt; this.place(dt);
    this.side *= Math.exp(-dt * 0.15);
    // The bend in the river: the curtain shuts, and the boat comes home to the tower.
    if (this.turn === 0 && this.x > END && !this.busy) { this.busy = true; void w.blink(() => { this.busy = false; if (!this.on) return; this.turn = 1; this.x = -21; this.place(0); this.aim(1e6); }); }
    if (this.turn === 1) { if (this.x > -13 && !this.fired) { this.fired = true; this.tower.glitter(12); sfx.sparkle(); this.both('cheer', 2.2); } if (this.x > 2.5) this.leave(true); }
    this.aim(); this.hud.tick(); this.hud.count(SIGHTS.map((_, i) => (this.got.has(i) ? 1 : 0)), 'camera');
  }
}
