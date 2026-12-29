import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import type { Person } from '../person';
import { boat, bob, pavilion, SEATS, sink } from './boat';
import type { Hall } from './room';
import { Glows, type Light } from './stars';

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z); const Z = 80; const D = 180 / Math.PI;
/** Over the lake to the restaurant, or back to the park. It takes four seconds; a tap takes her there at once. On ice the boat is a sleigh. */
export class Ride {
  private boat: THREE.Group; private house: THREE.Group; private glows: Glows; private hid: THREE.Object3D[] = []; private seats: { q: Person; at: [number, number, number]; p: [number, number, number] }[] = []; private t = 0; private on = true; private go = false; private snow = 0;
  /** Behind a closed curtain. `out`: she leaves. `then` runs behind a closed curtain too. */
  constructor(readonly hall: Hall, readonly out: boolean, readonly then: () => void) {
    const { w, p, lake, winter } = hall; const root = p.built.root; const { me } = w; const keep = new Set<THREE.Object3D>([lake.far, lake.water]); for (const o of root.children) if (!keep.has(o) && o.visible) { o.visible = false; this.hid.push(o); }
    lake.move(0, Z); this.boat = boat(winter); this.house = pavilion(); const c = w.stage.canvas; this.house.position.set(c.clientWidth < c.clientHeight ? -1.7 : -3.2, -0.05, Z - 21); this.glows = new Glows(120); root.add(this.boat, this.house, this.glows.mesh);
    const h = this.house.position; const l: Light[] = [{ x: h.x, y: 1.9, z: h.z + 5, r: 17, c: '#3a2016', day: 0.12 }, { x: h.x, y: 6.8, z: h.z + 0.3, r: 4.4, c: '#ffd48a', kind: 2, day: 0.3, flick: 0.3 }];
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; const x = h.x + Math.sin(a) * 5.55; const z = h.z + Math.cos(a) * 5.55; l.push({ x, y: 1.05, z, r: 1.1, c: '#c47a38', day: 0.2, flick: 0.1 }, { x, y: -0.2, z: z + 0.5, r: 2.6, c: '#8a4e2c', kind: winter ? 0 : 1, day: 0.05 }); }
    for (let i = 0; i < 34; i++) { const a = i * 2.4; const x = Math.sin(a) * (4 + i * 0.42) + 1; const z = Z - 9 - ((i * 7.3) % 17); if (Math.abs(x - h.x) < 7 && z < h.z + 8 || winter && i % 2) continue; l.push({ x, y: -0.14, z, r: 0.75, c: '#d9824e', day: 0.1, flick: 0.12 }, { x, y: -0.24, z: z + 0.1, r: 1.5, c: '#7a4030', kind: 1, day: 0.04 }); }
    this.boatLights = l.length; for (let i = 0; i < 3; i++) l.push({ x: 0, y: 1, z: Z, r: [1.5, 0.7, 2.2][i]!, c: ['#ffc070', '#fff0c0', '#9a5a30'][i]!, kind: i, day: 0.3, flick: 0.08 }); this.glows.set(l);
    this.lamp = { at: V(0, 1.4, Z), col: '#ffc98a', r: 3.6 }; w.extraLamps.push(this.lamp); this.aboard([me]); me.doll.give(null);
    this.place(0); w.hidePins(true); this.look(true); w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => { this.end(); return true; } }; p.each((dt) => this.step(dt)); p.leave(() => { if (this.on) { this.on = false; this.clean(); } });
  }
  private aboard(l: Person[]): void { for (const q of l.slice(0, 3 - this.seats.length)) { const p: [number, number, number] = [0, 0, 0]; q.sit(p, 0); this.seats.push({ q, at: SEATS[this.seats.length]!, p }); } }
  private boatLights = 0; private lamp: { at: THREE.Vector3; col: string; r: number };
  private at(k: number): THREE.Vector3 { const e = k * k * (3 - 2 * k) * 0.55 + k * 0.45; const x = 3.4 - e * 4.9; const z = Z + 1.4 - e * 4.6; return V(this.out ? -1.2 + e * 4.4 : x, 0, this.out ? Z - 2.9 + e * 3.6 : z); }
  private place(k: number): void {
    const a = this.at(k); const b = this.at(Math.min(1, k + 0.02)); const c = this.at(Math.max(0, k - 0.02)); const { winter } = this.hall; this.boat.position.set(a.x, winter ? 0.02 : -0.16, a.z); const y = this.boat.position.y; const turn = Math.atan2(-(b.z - c.z), b.x - c.x); this.boat.rotation.set(0, turn, 0); bob(this.boat, this.t, winter); this.boat.position.y += y; this.boat.updateMatrixWorld();
    for (const s of this.seats) { const v = V(...s.at).applyMatrix4(this.boat.matrixWorld); s.p[0] = v.x; s.p[1] = v.y; s.p[2] = v.z; s.q.ry = (this.out ? 62 : -64) / D; }
    const v = V(1.42, 1.05, 0).applyMatrix4(this.boat.matrixWorld); this.lamp.at.set(v.x - 0.3, v.y + 0.5, v.z + 0.8); this.glows.at(this.boatLights, v.x, v.y, v.z); this.glows.at(this.boatLights + 1, v.x, v.y, v.z + 0.05); this.glows.at(this.boatLights + 2, v.x, -0.25, v.z + 0.5); this.glows.done();
  }
  private look(first = false): void {
    const { w } = this.hall; const c = w.stage.canvas; const a = c.clientWidth / c.clientHeight; const b = this.boat.position; const tall = a < 1 ? 6.0 : 5.0; w.focus = { at: V(a < 1 ? b.x - 0.5 : b.x * 0.55 - 0.9, a < 1 ? 2.05 : 1.95, b.z), tall, pitch: 4.6, ease: first ? 5 : 3, clear: 6, far: 70 };
  }
  private step(dt: number): void {
    if (!this.on) return; const { w, winter, g } = this.hall; for (const q of w.place!.people) q.doll.group.visible = this.seats.some((s) => s.q === q); if (!this.go) { if (w.busy) { this.place(0); return; } this.go = true; this.place(0); sfx.splash(); [0, 4, 7, 11, 14].forEach((s, i) => tone(523 * 2 ** (s / 12), 523 * 2 ** (s / 12), 1.2, 0.04, 'sine', 0.2 + i * 0.16)); w.life.speak(w.me, ['wow', 'cm-comet', 'heart'], 2.4); }
    // Friends hop in as soon as all of them are there.
    const m = w.life.meeting; if (this.seats.length === 1 && m.mates.length && m.mates.length >= m.with.length) this.aboard(m.board());
    this.t += dt; const k = Math.min(1, this.t / (this.out ? 2.6 : 4.4)); this.place(k); this.look();
    if ((this.snow -= dt) < 0) { this.snow = 0.09; const b = V(-1.4, -0.05, 0).applyMatrix4(this.boat.matrixWorld); g.fx.burst(b, { n: winter ? 5 : 3, cols: winter ? ['#ffffff', '#e3f0ff'] : ['#ffffff', '#cfe6ff', '#ffd9a0'], up: winter ? 0.8 : 0.4, out: 0.5, fall: 1, size: winter ? 0.09 : 0.05, secs: 0.8 }); }
    if (this.t > 1.6 && this.t - dt <= 1.6) { w.me.doll.pose = 'cheer'; sfx.giggle(); } if (this.t > 2.9 && this.t - dt <= 2.9) w.me.doll.pose = 'sit'; if (k === 1) this.end();
  }
  private ending = false;
  /** Arrived, or she would rather be there now. */
  end(): void { if (this.ending || !this.on || !this.go) return; this.ending = true; if (this.out) { this.then(); return; } void this.hall.w.blink(() => { if (!this.on) return; this.on = false; this.clean(); this.hall.w.focus = null; this.hall.w.grab = null; this.hall.w.hidePins(false); this.then(); }); }
  private clean(): void {
    const { w, lake } = this.hall; sink(this.boat); sink(this.house); this.glows.mesh.removeFromParent(); this.glows.dispose(); const i = w.extraLamps.indexOf(this.lamp); if (i >= 0) w.extraLamps.splice(i, 1); for (const o of this.hid) o.visible = true; lake.move(0, 0);
    for (const s of this.seats) { s.q.stand(); s.q.doll.pose = 'idle'; } for (const m of w.life.meeting.mates) { m.own = 0.5; m.seat = null; }
  }
}
