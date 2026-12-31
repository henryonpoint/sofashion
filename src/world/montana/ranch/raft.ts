import * as THREE from 'three';
import { bird, wash } from '../../../audio/horse';
import { sfx } from '../../../audio/sfx';
import { store } from '../../../store';
import { world as light } from '../../../view/material';
import { kit } from '../../../game/guys';
import { mtFolk } from '../folk';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { night, seatIn, seatOut, snap, type Hud, type Seat } from '../../rides/kit';
import { BIG, BOULDERS, Course, FROM, half, LIFE, mid, POOL, wild } from './course';
import { Crew, dry } from './gear';
import { LEVEL } from './land';
import { DOCK, raft, type Scene } from './scene';
import { swell } from './water';

/** The rafting trip. The river does the work; she steers with her finger or the arrows. Nobody can fall in: a boulder only spins the raft softly and wets everybody. It ends in a calm pool, where she stays as long as she likes. */
const { sin, abs, max, min, PI } = Math; const ease = (dt: number, k: number): number => 1 - Math.exp(-dt * k); const V = new THREE.Vector3();
const SEATS: readonly [number, number, number, -1 | 0 | 1][] = [[-0.66, 0.5, 0.95, -1], [0.66, 0.5, 0.95, 1], [0.66, 0.5, -0.05, 1], [-0.66, 0.5, -0.05, -1], [0, 0.62, -1.5, 0]];
/** What people wear on the water: nothing bulky under the vest, no hats under the helmet. */
const WEAR = ['henley:0 cargo-trousers:1 canvas-lows:0', 'zip-knit:0 straight-jeans:0 hiking-boots:0', 'boxy-tee:3 cargo-trousers:0 canvas-lows:0', 'turtleneck:1 straight-jeans:1 hiking-boots:3', 'henley:3 straight-jeans:0 canvas-lows:0', 'zip-knit:5 cargo-trousers:1 hiking-boots:1', 'turtleneck:2 cargo-trousers:0 hiking-boots:0'];
export class Trip {
  private n = 0;
  on = false; private wait = false; private course: Course | null = null; private boat: THREE.Mesh | null = null; private crew: Crew[] = []; private seats: Seat[] = []; private hired: Person[] = []; private mates: Person[] = [];
  x = FROM; private z = 0; private vz = 0; private want = 0; private speed = 3; private spin = 0; private pitch = 0; private roll = 0; private y = 0; private hold = 0; private yaw = 30; private turn = 0; private aim = 30; private met = new Set<number>(); private hit = -1; private wet = 0; private shots: string[] = []; private snaps = new Set<number>(); private calmed = false; private sound = 0; private wide = 5;
  constructor(readonly g: Play, readonly scene: Scene, readonly hud: Hud, readonly done: (urls: string[], finished: boolean) => void) { g.p.leave(() => { if (this.on) this.off(); }); }
  start(): void {
    const { w } = this.g; if (this.on || this.wait || w.busy) return; this.wait = true; w.busy = true; sfx.whoosh(); void w.blink(() => {
      this.wait = false; this.on = true; const season = store.get().season; for (const o of this.scene.still) if (!this.scene.back.includes(o)) o.visible = false; this.course ??= new Course(this.g, season); this.course.show(true); this.boat ??= this.g.add(new THREE.Mesh(raft().geometry(), dry)); this.boat.visible = true; this.boat.frustumCulled = false;
      this.x = FROM; this.z = mid(FROM); this.vz = this.want = this.spin = this.hold = 0; this.speed = 3; this.calmed = false; this.met.clear(); this.snaps.clear(); this.shots = []; this.hit = -1; this.yaw = this.aim = 30; this.turn = 0; w.me.halt(); w.me.doll.give(null); w.hidePins(true);
      this.n++; this.mates = w.life.meeting.board().slice(0, 2); this.seats = SEATS.map(([x, y, z]) => ({ on: this.boat!, p: [x, y, z], ry: 0, who: null })); this.take(w.me, 0); this.mates.forEach((q, i) => this.take(q, i + 1));
      // The guide sits at the back; other guests take the seats that are still free.
      for (let i = this.mates.length + 1; i < SEATS.length; i++) { const guide = i === SEATS.length - 1; const f = mtFolk(season, { spot: 'trail', guy: guide ? this.n % 2 === 0 : i % 2 === 1 }); this.g.join(f.look, kit(WEAR[season === 'winter' ? [1, 3, 5, 6, 1][i]! : (i + this.n) % WEAR.length]!.split(' ')), [DOCK.x, -5], 0, (q) => { if (!this.on) { w.remove(q); return; } this.hired.push(q); this.take(q, i); }); }
      this.hud.show([{ pic: 'mr-up', label: 'Up', gone: () => this.calmed, hold: (d) => { this.hold = d ? -1 : 0; } }, { pic: 'mr-down', label: 'Down', gone: () => this.calmed, hold: (d) => { this.hold = d ? 1 : 0; } }, { pic: 'mr-splash', label: 'Splash', gone: () => !this.calmed, tap: () => this.splash() }, { pic: 'camera', label: 'Photo', big: true, tap: () => this.photo() }], { pic: 'cu-done', label: 'Done', tap: () => { sfx.pop(); this.leave(); } });
      w.grab = { down: () => true, tap: () => { this.splash(); return true; }, up: () => {}, drag: (_p, dx, dy) => { if (this.calmed) this.aim = max(-40, min(45, this.aim - dx * 0.2)); else this.want = max(-1, min(1, this.want + dy / 90)); } }; this.float(0, 0); this.look(1e6);
    });
  }
  private take(q: Person, i: number): void { q.doll.pose = 'sit'; seatIn(q, this.seats[i]!); q.doll.pose = 'sit'; this.crew.push(new Crew(this.g, q, SEATS[i]![3], i)); }
  private spray(n: number, at: number, k = 1): void { const c = this.boat!; V.set((Math.random() - 0.5) * 1.4, 0.35, at).applyMatrix4(c.matrixWorld); this.g.fx.burst([V.x, V.y, V.z], { n, up: 2.6 * k, out: 1.9 * k, fall: 7, secs: 0.9, size: 0.085, cols: ['#ffffff', '#d8f3fb', '#a5dff0'], soft: true }); }
  private glad(secs = 1.6): void { for (const c of this.crew) c.happy = secs * (0.7 + Math.random() * 0.5); }
  private splash(): void { if (this.wet > 0 || !this.on) return; this.wet = 0.7; sfx.splash(); this.spray(26, 0.8); this.crew[0]!.happy = 0.9; const q = this.crew[1]; if (q) this.g.later(0.35, () => { if (this.on) { sfx.giggle(); q.happy = 1.4; } }); }
  private photo(): void { const { w } = this.g; if (this.wait) return; if (this.shots.length >= 4) this.shots.shift(); const p = this.boat!.position; this.shots.push(snap(w, { at: [p.x + 0.2, p.y + 0.95, p.z], tall: this.calmed ? 4 : 3.9, wide: 0, yaw: this.calmed ? this.yaw : 50, pitch: 8, clear: 3 })); sfx.camera(); }
  leave(): void { const { w } = this.g; if (!this.on || this.wait) return; this.wait = true; const l = this.shots; const f = this.calmed; void w.blink(() => { this.off(); this.done(l, f); }); }
  private off(): void {
    const { w } = this.g; this.on = this.wait = false; w.extraLamps.length = 0; this.hud.hide(); for (const c of this.crew) c.off(); this.crew = []; seatOut(w, this.seats[0]!, [DOCK.x, -2.9]); this.mates.forEach((_q, i) => seatOut(w, this.seats[i + 1]!, [DOCK.x + (i ? 1.1 : -1.1), -2.6])); for (const q of this.hired) { const s = this.seats.find((e) => e.who === q); if (s) seatOut(w, s, [DOCK.x, -5]); w.remove(q); } this.hired = []; this.mates = []; for (const m of w.life.meeting.mates) m.own = 3;
    this.course?.show(false); if (this.boat) this.boat.visible = false; for (const o of this.scene.still) o.visible = true; w.busy = false; this.g.end();
  }
  /** The raft on the waves. */
  private float(dt: number, _t: number): void {
    const T = light.uTime.value; const b = this.boat!; const h = (dx: number, dz: number): number => swell(this.x + dx, this.z + dz, wild(this.x + dx), BIG, T); const [f, a, l, r] = [h(1.6, 0), h(-1.6, 0), h(0, -0.8), h(0, 0.8)]; const k = dt ? ease(dt, 7) : 1; this.y += ((f + a + l + r) / 4 - this.y) * k; this.pitch += (Math.atan2(f - a, 3.2) - this.pitch) * k; this.roll += (Math.atan2(r - l, 1.6) * 0.7 - this.roll) * k;
    b.position.set(this.x, LEVEL + 0.02 + this.y, this.z); b.rotation.set(-this.pitch, PI / 2 - Math.atan2(this.vz, max(1.4, this.speed)) * 0.7 + this.spin - this.turn, this.roll, 'YXZ'); b.updateMatrixWorld(true);
  }
  private look(dt: number): void {
    const { w } = this.g; const c = w.stage.canvas; const tall = c.clientHeight > c.clientWidth; const k = ease(dt, 1.8); this.yaw += (this.aim - this.yaw) * ease(dt, 1.3); if (this.calmed) this.turn += (1.2 - this.turn) * ease(dt, 0.8); this.wide += ((this.calmed ? (tall ? 7.6 : 3.9) : tall ? 8.6 : 4.8) - this.wide) * k; const p = this.boat!.position; const lead = this.calmed ? 0 : tall ? 0.5 : 1.5;
    w.focus = { at: V.set(p.x + lead, LEVEL + 1 + (tall ? 1.5 : this.calmed ? 0.35 : 0.65) + this.y * 0.4, p.z - (this.calmed ? 0 : 0.6)).clone(), tall: this.wide, yaw: this.yaw, pitch: this.calmed ? 6 : tall ? 6 : 3, clear: this.calmed ? 7 : 5.5, ease: dt > 1 ? 1e6 : 9, far: 1500 };
  }
  step(dt: number, t: number): void {
    if (!this.on || !dt) return; const { w } = this.g; w.busy = true; this.course!.step(t); this.wet = max(0, this.wet - dt); const calm = this.x > POOL - 16; const k = wild(this.x);
    // The current carries them; she only decides where in the river.
    this.speed += ((calm ? max(0, min(2.2, (POOL + 8 - this.x) * 0.3)) : 3.5 + k * 2.3) - this.speed) * ease(dt, 1.2); this.x += this.speed * dt; if (this.hold) this.want = max(-1, min(1, this.want + this.hold * dt * 1.5)); const room = half(this.x) - 1.9; const to = mid(this.x) + (calm ? 0 : this.want * room); this.vz += (max(-3, min(3, (to - this.z) * 1.7)) - this.vz) * ease(dt, 3.4); this.z += this.vz * dt; this.spin *= Math.exp(-dt * 1.3);
    BOULDERS.forEach(([bx, e, r], i) => { const bz = mid(bx) + e * (half(bx) - 1); const [dx, dz] = [this.x - bx, this.z - bz]; const need = r + 1.25; if (abs(dx) > 1.7 + r || abs(dz) > need) return; const s = dz === 0 ? (e > 0 ? -1 : 1) : Math.sign(dz); this.vz += s * dt * 26 * (1 - abs(dz) / need + 0.25); if (dx < 0) this.speed = max(1.5, this.speed - dt * 5); this.want = max(-1, min(1, this.want + s * dt * 1.1)); if (this.hit !== i) { this.hit = i; this.spin = s * 0.5; sfx.splash(); sfx.drop(); this.spray(34, 1.7, 1.2); this.glad(1.3); this.g.later(0.3, () => sfx.giggle()); } });
    this.float(dt, t); const working = !calm; for (const c of this.crew) { c.go = working ? 1 : 0; c.step(dt, 3.1 + k); }
    if (k > 0.5 && this.wet <= 0 && this.pitch < -0.05) { this.wet = 0.55; this.spray(16 + k * 16, 1.9, 0.8 + k * 0.35); if (Math.random() < 0.35) sfx.splash(); } if ((this.sound -= dt) < 0) { this.sound = 1.7; wash(0.5 + k); if (Math.random() < 0.3 && !night()) bird(); }
    LIFE.forEach((q, i) => { if (this.met.has(i) || abs(this.x - q.x) > 1.5) return; this.met.add(i); w.say(new THREE.Vector3(...q.at).setY(q.at[1] + (q.pic === 'mr-elk' ? 2.4 : 0.9)), [q.pic, 'heart'], 3); });
    // Three pictures come by themselves, at the best moments.
    [-54, 60].forEach((x, i) => { if (!this.snaps.has(i) && this.x > x) { this.snaps.add(i); this.glad(1.8); sfx.giggle(); this.spray(30, 1.8, 1.2); this.g.later(0.4, () => { if (this.on && !this.calmed) this.photo(); }); } });
    if (this.x > POOL && !this.calmed) { this.calmed = true; this.aim = 7; sfx.star(); this.glad(2.4); this.hud.tick(); w.say(w.me, ['heart', 'mr-raft', 'heart'], 2.6); this.g.later(1.6, () => { if (this.on) this.photo(); }); this.finish?.(); }
    w.extraLamps.length = 0; if (night()) w.extraLamps.push({ at: new THREE.Vector3(this.x + 1.2, 1.5, this.z + 1.2), col: '#ffcf8f', r: 5 }); this.hud.tick(); this.look(dt); void sin;
  }
  finish: (() => void) | null = null;
}
