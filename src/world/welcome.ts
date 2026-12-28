import * as THREE from 'three';
import { store } from '../store';
import { art } from '../ui/art';
import { near } from './bits';
import type { Life } from './life';
import type { Neighbour } from './neighbours';
import type { Pin } from './pins';
import type { Place } from './world';

/** The very first minute: someone waves, a finger shows where to tap, then points at the door. No words, and only once. */
export class Welcome {
  private step = 0; private pin: Pin | null = null; private at = new THREE.Vector3(); private t = 0; private host: Neighbour | null = null; private from: [number, number] = [0, 0]; private waves = 0;
  constructor(private life: Life) {}
  enter(p: Place): void {
    this.step = 0; this.host = null; if (store.did('welcome') || /drive$|^trail$|ride$/.test(p.def.id)) return; const { me } = this.life.w; this.step = 1; this.t = 0; this.waves = 0; this.from = [me.x, me.z];
    const [x, z] = near(p.grid, [me.x + 1.25, me.z - 0.5]); void this.life.invite('wren', [x, z]).then((n) => { this.host = n; if (n) n.p.face(me.x, me.z); });
  }
  leave(): void { this.life.errands.guide = null; if (this.step) store.once('welcome'); this.step = 0; this.pin = null; this.host = null; }
  private show(x: number, y: number, z: number): void {
    this.at.set(x, y, z); if (this.pin) return; const el = document.createElement('div'); el.className = 'tapme'; el.innerHTML = `<span></span><i>${art.finger}</i>`; this.pin = this.life.w.pins.add(el, () => this.at);
  }
  private hide(): void { this.life.errands.guide = null; if (this.pin) this.life.w.pins.remove(this.pin); this.pin = null; }
  tick(dt: number): void {
    if (!this.step) return; const { w } = this.life; const { me } = w; const p = this.life.place; this.t += dt; if (w.busy) { this.hide(); return; }
    if (this.host && this.t > this.waves * 4 + 1 && this.waves < 3) { this.waves++; this.host.join('wave', 2); this.host.p.face(me.x, me.z); this.life.speak(this.host.p, this.step === 1 ? ['hand', 'heart'] : ['sun', 'shoe'], 2.6); }
    if (this.step === 1 && this.t > 1.6) { if (!this.pin) { // Open floor only: nothing to tap there, or standing in front of it.
      const things = [...this.life.w['taps'].values()].map((q) => q.def); const [x, z] = near(p.grid, [me.x - 0.95, me.z + 0.55], (a, b) => things.every((q) => Math.abs(q.at[0] - a) > 0.35 + q.box[0] / 2 || b > q.at[2] + 0.35 + q.box[2] / 2 || b < q.at[2] - 1.3 - q.box[2] / 2)); this.show(x, 0.05, z); } }
    if (this.step === 1 && Math.hypot(me.x - this.from[0], me.z - this.from[1]) > 0.5) { this.step = 2; this.hide(); store.once('welcome'); this.waves = Math.min(this.waves, 2); this.t = this.waves * 4; }
    if (this.step === 2 && !me.walking) {
      const door = p.def.taps.find((t) => t.act === 'out' || t.act.startsWith('go:street')) ?? p.def.taps.find((t) => t.act.startsWith('go:')); if (!door) { this.step = 0; return; } this.show(door.at[0], door.at[1] + door.box[1] * 0.55, door.at[2] + 0.1); this.life.errands.guide = this.at; if (this.t > 70) { this.step = 0; this.hide(); }
    }
  }
}
