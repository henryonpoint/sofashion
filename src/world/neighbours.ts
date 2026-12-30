import * as THREE from 'three';
import { palDef, type Who } from '../game/friends';
import { isPal } from '../game/social';
import type { HabitStep, NeighbourDef, Spot2, Whereabouts } from '../game/types';
import { store } from '../store';
import type { Pose } from '../view/doll';
import { bit, drop, near } from './bits';
import { detail } from './lod';
import type { Life } from './life';
import { Person } from './person';

const defs = import.meta.glob<NeighbourDef>('../data/people/*.json', { import: 'default' });
/** Everything about someone: a neighbour from their file, or a friend she made from the save. */
export async function neighbour(id: string): Promise<Who> { if (isPal(id)) { const p = store.get().pals.find((q) => q.id === id); if (!p) throw new Error(`No such friend: ${id}`); return palDef(p); } const f = defs[`../data/people/${id}.json`]; if (!f) throw new Error(`No such person: ${id}`); return f(); }

const v = new THREE.Vector3(); const POSES: readonly string[] = ['idle', 'walk', 'sit', 'lie', 'wave', 'dance', 'cheer', 'hold', 'phone', 'work', 'laugh'];

/** Someone who lives here: strolls about, does a funny habit, and notices the player. */
export class Neighbour {
  /** True while the player is on her way over or chatting. */
  held = false; asleep = false; dancing = false; /** With the player: src/world/meet.ts decides what they do. */ led = false; /** In a scene: looks where she stands, not at the player. */ ahead = false; /** Out of the picture while a scene is played. */ away = false;
  private i = -1; private left = 1 + Math.random() * 3; private going = 0; private side = 1; private greeted = false; private round: Spot2[] = [];
  /** A skateboard and what they carry stay at the door when they are dressed up. */ ready(up: boolean): void { if (this.hand) this.hand.visible = !up; if (this.pal && this.def.pal?.bit === 'board') this.pal.visible = !up; }
  private pal: THREE.Group | null = null; private leash: THREE.Mesh | null = null; private hand: THREE.Group | null = null; private ride: Spot2[] | null = null; private onRide: (() => void) | null = null; private lean = 0;
  readonly home: Spot2;
  constructor(readonly def: Who, readonly p: Person, readonly spot: Whereabouts, readonly life: Life, /** Works here: the place decides where they stand. */ readonly staff = false) {
    this.home = staff ? [p.x, p.z] : spot.sit ? spot.at : near(life.place.grid, spot.at, (x, z) => life.clearOf(x, z)); p.pace = staff ? p.pace : def.pace ?? 1.6; if (!staff) p.put(this.home, spot.face ?? 0); if (spot.sit && !staff) p.sit(spot.sit, spot.face ?? 0);
    const h = this.holds; if (h && !staff) { this.hand = bit(h); p.doll.give(this.hand); }
    if (def.pal && def.pal.how !== 'flock' && !this.bare) { this.pal = bit(def.pal.bit); life.w.scene.add(this.pal); this.pal.position.set(this.home[0] + 0.45, 0, this.home[1] - 0.1); this.pal.rotation.y = 0.6; }
    if (def.pal?.how === 'pulls' && !this.bare) { this.leash = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 5), new THREE.MeshBasicMaterial({ color: '#ff5a92' })); life.w.scene.add(this.leash); }
  }
  /** In the dance club everybody dances: bags, umbrellas and skateboards wait at the cloakroom. */
  private get bare(): boolean { return this.life.place.def.id === 'club' && !this.staff; }
  /** What is always in their hand. */
  private get holds(): string | undefined { return this.bare ? undefined : this.def.holds; }
  /** Put something in their hand, or take it away. They keep what is always theirs. */
  give(name: string | null): void { if (this.staff || this.def.holds) return; this.carry(name ? bit(name) : null); }
  carry(o: THREE.Group | null): void { const h = this.holds; this.p.doll.give(null); if (this.hand) drop(this.hand); this.hand = o ?? (h ? bit(h) : null); if (this.hand) this.p.doll.give(this.hand); }
  get id(): string { return this.def.id; }
  get settled(): boolean { return !this.held && this.going <= 0; }
  /** Step aside so nobody stands inside anybody else. */
  nudge(x: number, z: number, dt: number, shy = false): void {
    if (this.p.walking || this.ride || this.p.sitting || this.staff) return;
    // Nor right in front of the player, where the camera is.
    if (shy && Math.abs(this.p.x - x) < 0.55 && this.p.z > z && this.p.z < z + 1.7) { const nx = this.p.x + (this.p.x < x ? -1 : 1) * dt * 0.9; if (this.life.place.grid.free(nx, this.p.z)) this.p.x = nx; }
    const dx = this.p.x - x || 0.01; const dz = this.p.z - z; const d = Math.hypot(dx, dz); if (d > 0.62) return; const g = this.life.place.grid; const nx = this.p.x + dx / d * dt * 0.7; const nz = this.p.z + dz / d * dt * 0.5; if (g.free(nx, nz)) { this.p.x = nx; this.p.z = nz; } else if (g.free(nx, this.p.z)) this.p.x = nx;
  }
  /** Leave the picture: someone else is talking there. */
  aside(x: number): void { if (this.p.sitting || this.staff) return; const g = this.life.place.grid; const s = this.p.x < x ? -1 : 1; const to = near(g, [x + s * 2.6, this.p.z], (a) => Math.abs(a - x) > 1.9); this.i = -1; this.asleep = this.dancing = false; this.ride = null; this.p.pace = 2.4; this.going = 5; this.p.go(g, to, () => { this.going = 0; this.left = 3; }); }
  far(x: number, z: number): number { return Math.hypot(this.p.x - x, this.p.z - z); }
  /** Stop and give the player full attention. */
  hold(on: boolean): void { this.held = on; if (on) { this.p.halt(); this.ride = null; this.onRide = null; this.going = 0; this.i = -1; this.dancing = false; } else this.left = 2.5; }
  pose(name: string, secs: number): void {
    this.asleep = name === 'doze'; const ok = POSES.includes(name) ? name as Pose : 'idle'; if (this.p.sitting) return; this.p.act(ok, secs);
  }
  /** Join in with what the player does. */
  join(pose: Pose, secs: number): void { if (this.held || this.p.sitting) return; this.p.halt(); this.ride = null; this.going = 0; this.i = -1; this.left = secs + 1; this.asleep = false; this.p.face(this.life.w.me.x, this.life.w.me.z); this.p.act(pose, secs); }

  private walk(to: Spot2, then: () => void): void {
    this.going = 14; const done = (): void => { this.going = 0; then(); };
    // The skater rolls instead of walking.
    if (this.def.pal?.bit === 'board' && this.pal) { this.ride = this.life.place.grid.path([this.p.x, this.p.z], to); this.onRide = done; if (!this.ride.length) { this.ride = null; done(); } return; }
    this.p.go(this.life.place.grid, to, done);
  }
  private pick(r = this.spot.roam ?? 2): Spot2 {
    const g = this.life.place.grid; for (let n = 0; n < 24; n++) { const a = Math.random() * Math.PI * 2; const d = Math.sqrt(Math.random()) * r; const x = this.home[0] + Math.cos(a) * d; const z = this.home[1] + Math.sin(a) * d * 0.6; if (g.free(x, z) && this.life.clearOf(x, z)) return [x, z]; }
    return this.home;
  }
  private step(s: HabitStep): void {
    const w = this.life.w; const me = w.me; const g = this.life.place.grid; const area = this.life.place.def.area; const roam = this.spot.roam ?? 2;
    if (!this.staff) this.p.pace = s.pace ?? this.def.pace ?? 1.6;
    const rest = (): void => {
      const o = this.life.other(this); const t = s.face === 'me' ? me : s.face === 'someone' ? o?.p : s.face === 'thing' ? this.life.critter(this.p.x, this.p.z) : null;
      if (s.face === 'front') this.p.faceAngle(0); else if (s.face === 'back') this.p.faceAngle(180); else if (t) this.p.face(t.x, t.z);
      this.asleep = false; if (s.pose) { this.pose(s.pose, s.secs ?? 1.6); this.dancing = s.pose === 'dance'; }
      if (s.fx) this.life.fx(s.fx, this.p, s.secs ?? 1.6); if (s.say) this.life.mutter(this, s.say);
      this.left = Math.max(s.secs ?? 0, s.wait ?? 0, s.say ? 1.9 : 0, 0.25);
    };
    if (this.staff && this.p.walking) { this.left = 1; return; }
    if (!s.go || this.p.sitting || this.staff) { rest(); return; }
    let to: Spot2 | null = null; const beside = (x: number, z: number): Spot2 => near(g, [x + (this.p.x < x ? -0.85 : 0.85), z]);
    if (s.go === 'home') to = this.home;
    if (s.go === 'me' && this.far(me.x, me.z) < 6 && !w.busy && !me.walking) to = beside(me.x, me.z);
    if (s.go === 'someone') { const o = this.life.other(this); if (o && o.settled) to = beside(o.p.x, o.p.z); }
    if (s.go === 'thing') { const c = this.life.critter(this.p.x, this.p.z); if (c) to = near(g, [c.x + (this.p.x < c.x ? -1 : 1) * 1.1, c.z + 0.3]); }
    if (s.go === 'edge') { this.side *= -1; to = near(g, area[1] < -2 && this.life.place.def.id === 'beach' ? [this.home[0], area[1] + 0.3] : [Math.min(area[2] - 1, Math.max(area[0] + 1, this.home[0] + this.side * roam)), this.home[1] + (Math.random() - 0.5)], (x, z) => this.life.clearOf(x, z)); }
    if (s.go === 'circle') { this.round = [0, 1, 2, 3, 4].map((i): Spot2 => near(g, [this.p.x + Math.cos(i * 1.257) * 0.9 - 0.9, this.p.z + Math.sin(i * 1.257) * 0.6])); const next = (): void => { const n = this.round.shift(); if (n) this.walk(n, next); else rest(); }; next(); return; }
    this.walk(to ?? this.pick(), rest);
  }
  private next(): void {
    const s = this.def.habit.steps; const h = this.life.heartsOf(this.id); const me = this.life.w.me; const d = this.far(me.x, me.z);
    if (this.def.habit.shy && d < 3.4) { this.i = -1; this.asleep = this.dancing = false; if (d > 2 && Math.random() < 0.4) this.life.mutter(this, this.def.mumbles[Math.floor(Math.random() * this.def.mumbles.length)]!); this.left = 2.5; return; }
    do this.i++; while (this.i < s.length && (s[this.i]!.hearts ?? 0) > h);
    if (this.i < s.length) { this.step(s[this.i]!); return; }
    // Between habits: a pause, a thought, a stroll.
    this.i = -1; this.asleep = this.dancing = false; if (!this.staff) this.p.pace = this.def.pace ?? 1.6;
    if (Math.random() < 0.55) this.life.mutter(this, this.def.mumbles[Math.floor(Math.random() * this.def.mumbles.length)]!);
    this.left = 2.5 + Math.random() * 3;
  }
  tick(dt: number, t: number): void {
    const { p } = this; const me = this.life.w.me; const d = this.far(me.x, me.z);
    if (!this.held && !this.led) {
      if (this.def.habit.shy && this.dancing && d < 3) { this.dancing = false; p.halt(); p.act('idle', 0.1); p.face(me.x, me.z); this.life.mutter(this, ['shy']); this.life.caught = 12; this.i = -1; this.left = 3; }
      if (this.going > 0) { this.going -= dt; if (this.going <= 0) { p.halt(); this.ride = null; this.onRide = null; this.left = 0.5; } } else if (!this.life.w.busy && (this.left -= dt) <= 0) this.next();
      if (!this.greeted && d < 2.3 && !this.asleep && !this.life.w.busy && this.going <= 0) { this.greeted = true; p.face(me.x, me.z); this.pose('wave', 1.5); this.life.mutter(this, [this.life.heartsOf(this.id) > 1 ? 'heart' : 'hand']); this.left = Math.max(this.left, 2); }
    }
    if (this.ride) this.roll(dt);
    p.doll.lookAt(this.ahead ? null : this.led && this.life.ui.get().photo ? this.life.w.cam.position : this.asleep ? v.set(p.x + Math.sin(p.ry), 0.2, p.z + Math.cos(p.ry)) : d < 2.6 || this.held ? v.set(me.x, 1.3, me.z) : null);
    const o = p.doll.group; this.lean += ((this.asleep ? Math.sin(t * 0.9) * 0.05 + 0.1 : 0) - this.lean) * Math.min(1, dt * 4); o.rotation.z = this.lean; if (this.ride) o.position.y = 0.1;
    if (this.pal) this.palTick(dt, t);
  }
  private roll(dt: number): void {
    const l = this.ride!; const { p } = this; let left = p.pace * dt; while (l.length && left > 0) { const [x, z] = l[0]!; const dx = x - p.x; const dz = z - p.z; const d = Math.hypot(dx, dz); if (d > 0.02) p.face(x, z); if (d <= left) { p.x = x; p.z = z; left -= d; l.shift(); } else { p.x += dx / d * left; p.z += dz / d * left; left = 0; } }
    if (!l.length) { this.ride = null; const f = this.onRide; this.onRide = null; f?.(); }
  }
  private palTick(dt: number, t: number): void {
    const { p } = this; const o = this.pal!; const how = this.def.pal!.how;
    if (how === 'beside') { if (this.ride) { o.position.set(p.x, 0, p.z); o.rotation.y = p.ry; } else if (this.def.pal!.bit === 'board') { o.position.lerp(v.set(p.x + 0.38, 0, p.z - 0.12), Math.min(1, dt * 8)); } return; }
    // The dog leads, always.
    const fx = Math.sin(p.ry); const fz = Math.cos(p.ry); const run = p.walking; const [ax, az] = run ? [fx * 1.05, fz * 1.05] : [0.62, 0.22]; const k = 1 - Math.exp(-dt * (run ? 9 : 4));
    const x0 = o.position.x; const z0 = o.position.z; o.position.x += (p.x + ax - x0) * k; o.position.z += (p.z + az - z0) * k; const mx = o.position.x - x0; const mz = o.position.z - z0; const fast = Math.hypot(mx, mz) / Math.max(dt, 0.001);
    if (fast > 0.25) o.rotation.y = Math.atan2(mx, mz); o.position.y = fast > 0.25 ? Math.abs(Math.sin(t * 15)) * 0.055 : 0; o.rotation.x = fast > 0.25 ? Math.sin(t * 15) * 0.06 : 0;
    for (const m of o.children) if (m.userData.g === 'tail') m.rotation.y = Math.sin(t * (run ? 24 : 13)) * 0.12;
    const a = v.set(p.x + Math.cos(p.ry) * 0.2 + fx * 0.12, 0.72, p.z - Math.sin(p.ry) * 0.2 + fz * 0.12).clone(); const b = new THREE.Vector3(o.position.x, o.position.y + 0.36, o.position.z).addScaledVector(new THREE.Vector3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)), 0.1);
    const l = this.leash!; l.position.copy(a).add(b).multiplyScalar(0.5); l.scale.y = a.distanceTo(b); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
  }
  /** Take away what is theirs. The body itself is freed by the world. */
  leave(): void { detail(this.p.doll.group, true); if (this.pal) drop(this.pal); if (this.leash) { drop(this.leash); (this.leash.material as THREE.Material).dispose(); } if (this.hand) { this.p.doll.give(null); drop(this.hand); } }
}
