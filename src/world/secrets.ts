import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { colours } from '../game/friends';
import type { Spot2 } from '../game/types';
import { store } from '../store';
import { bit, drop, near } from './bits';
import type { Life } from './life';
import type { Neighbour } from './neighbours';
import type { Place } from './world';

interface Bird { o: THREE.Group; x: number; z: number; tx: number; tz: number; left: number; pokes: number; seed: number; hop: number }
const TINTS = ['yellow', 'pink', 'purple', 'green', 'black', 'white'];
/** Pigeons, and the odd things that happen when she tries odd things. */
export class Secrets {
  private birds: Bird[] = []; private things: THREE.Object3D[] = []; private still = 0; private pokes: number[] = []; private danced = 0; private near = 0; private lights = 0; private spin = 0; private mid = 0; private perched: Bird | null = null; private bottle = false; private jinxed = false;
  private lamps: { at: THREE.Vector3; col: string; r: number }[] = [];
  constructor(private life: Life) {}
  enter(p: Place): void {
    this.still = this.danced = this.near = this.lights = this.spin = 0; this.pokes = []; this.perched = null; this.bottle = this.jinxed = false;
    p.on('bottle', () => { p.untap('bottle'); const { me } = this.life.w; sfx.pop(); this.life.speak(me, ['letter', 'heart', 'whale'], 3); this.life.secret('bottle', 'bottle'); });
    if (p.def.id !== 'street' && p.def.id !== 'park') return; const at: Spot2 = p.def.id === 'street' ? [3, 1.8] : [4.4, 2.6];
    for (let i = 0; i < 3; i++) { const [x, z] = near(p.grid, [at[0] + i * 0.6, at[1] + (i % 2) * 0.4]); const o = bit('pigeon'); o.position.set(x, 0, z); o.rotation.y = i * 2; o.scale.setScalar(1.12); this.life.w.scene.add(o); this.birds.push({ o, x, z, tx: x, tz: z, left: 1 + i, pokes: 0, seed: i * 2.1, hop: 0 }); }
  }
  leave(): void { for (const b of this.birds) drop(b.o); this.birds = []; for (const o of this.things) drop(o); this.things = []; this.dark(); }
  pigeon(x: number, z: number): Bird | null { return [...this.birds].filter((b) => b !== this.perched).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] ?? null; }
  hit(r: THREE.Ray, before: number): boolean {
    const v = new THREE.Vector3(); for (const b of this.birds) {
      v.copy(b.o.position); v.y += 0.18; if (r.distanceSqToPoint(v) > 0.075 || r.origin.distanceTo(v) > before + 0.5) continue; b.hop = 1; b.pokes++; b.left = 2.5; sfx.pick();
      if (b.pokes === 5) { const c = bit('crown'); c.position.set(0, 0.3, 0.1); b.o.add(c); this.life.speak(this.over(b), ['crown', 'pigeon', 'crown'], 3); this.life.secret('pigeon', 'pigeon'); } else this.life.speak(this.over(b), [['pigeon', 'question'], ['pigeon', 'ouch'], ['eyes'], ['no!'], ['crown']][Math.min(4, b.pokes - 1)]!, 1.3);
      return true;
    } return false;
  }
  private over = (b: Bird): THREE.Vector3 => new THREE.Vector3(b.o.position.x, b.o.position.y + 0.45, b.o.position.z);
  /** She was tapped. */
  poke(): void { const now = performance.now(); this.pokes = [...this.pokes.filter((x) => now - x < 5000), now]; if (this.pokes.length >= 8) { this.pokes = []; this.spin = 2.2; this.life.fx('star', this.life.w.me, 2); this.life.ui.set({ moods: null }); setTimeout(() => this.life.speak(this.life.w.me, ['wow', 'swap', 'wow'], 2), 1500); this.life.secret('dizzy', 'star'); } }
  /** She started a pose. */
  posed(pose: string): void {
    const { life } = this; const { w } = life; const { me } = w; const s = store.get(); const d = life.place.def; const out = d.kind === 'street'; const road = d.ground?.some((q) => { const r = q.r as readonly number[] | undefined; return q.c === 'road' && !!r && me.x > r[0]! && me.x < r[2]! && me.z > r[1]! && me.z < r[3]!; });
    if (pose === 'wave' && out && s.time === 'night') setTimeout(() => { if (life.place.def !== d) return; life.speak(new THREE.Vector3(me.x + 0.5, 2.75, me.z - 0.5), ['moon', 'hand'], 3.4); setTimeout(() => life.secret('moon', 'moon'), 2200); }, 900);
    if (pose === 'dance' && d.id === 'street' && road) setTimeout(() => { if (life.place.def !== d) return; for (const n of life.here) { n.join('dance', 4); life.fx('music', n.p, 3, 20); } life.secret('crossing', 'dance'); }, 700);
    if (pose === 'cheer' && out && s.season === 'winter' && !this.things.length) { const [x, z] = near(life.place.grid, [me.x + 0.95, me.z - 0.1]); const o = bit('snowman'); o.position.set(x, 0, z); o.scale.setScalar(0.01); w.scene.add(o); this.things.push(o); sfx.drop(); life.fx('winter', o.position.clone().setY(1), 1.4); life.secret('snowman', 'snowman'); }
    if (pose === 'dance' && life.caught > 0) { const h = life.here.find((n) => n.def.habit.shy && n.far(me.x, me.z) < 4); if (h) setTimeout(() => { h.join('dance', 4); life.fx('music', h.p, 3); life.speak(h.p, ['trophy', 'dance'], 2.4); life.secret('hugo', 'trophy'); }, 600); }
  }
  /** A chat ended. */
  chatted(n: Neighbour): void {
    const top = colours({ ...store.me.outfit, bottom: undefined, shoes: undefined } as typeof store.me.outfit)[0]; const o = n.p; if (this.jinxed || !top || !TINTS.includes(top)) return;
    const theirs = colours(this.life.outfitOf(n))[0]; if (theirs !== top) return; this.jinxed = true; this.life.speak(o, [`shirt-${top}`, 'twins'], 2.2); o.act('laugh', 2); this.life.w.me.act('laugh', 2); sfx.giggle(); this.life.secret('jinx', `shirt-${top}`);
  }
  private dark(): void { const l = this.life.w?.extraLamps; if (l) for (const x of this.lamps) { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); } this.lamps = []; }
  tick(dt: number, t: number): void {
    const { life } = this; const { w } = life; const { me } = w; const d = life.place.def; const s = store.get(); const pose = me.doll.pose;
    this.still = !w.busy && pose === 'idle' && !me.walking && !life.ui.get().moods ? this.still + dt : 0;
    this.flock(dt, t);
    if (this.spin > 0) { this.spin -= dt; me.ry += dt * 11; me.faceAngle(me.ry * 180 / Math.PI); if (this.spin <= 0) me.faceAngle(0); }
    for (const o of this.things) if (o.scale.x < 1) o.scale.setScalar(Math.min(1, o.scale.x + dt * 3));
    // Between the twins.
    const a = life.find('mina'); const b = life.find('nima'); if (a && b && !a.held && !b.held && !w.busy && a.far(me.x, me.z) < 2.4 && b.far(me.x, me.z) < 2.4 && (me.x - a.p.x) * (me.x - b.p.x) + (me.z - a.p.z) * (me.z - b.p.z) < 0) this.mid += dt; else this.mid = 0;
    if (a && b && this.mid > 1.6 && !s.done.includes('secret:twins')) { life.secret('twins', 'swap'); for (const n of [a, b]) { n.join('laugh', 2.4); life.speak(n.p, ['shirt', 'swap', 'laugh'], 2.4); } void life.swap(a, b); }
    // Close to a sleeper, very quietly.
    const m = life.here.find((n) => n.asleep && n.far(me.x, me.z) < 2.3); this.near = m && this.still > 0 ? this.near + dt : 0; if (m && this.near > 6) { this.near = -20; life.speak(m.p, ['sleep', 'crown', 'cake'], 3.4); life.secret('milo', 'sleep'); }
    if (d.id === 'home' && s.time === 'night' && pose === 'dance') { this.danced += dt; if (this.danced > 2 && !this.lamps.length) this.disco(); } else this.danced = 0;
    if (this.lights > 0) { this.lights -= dt; this.lamps.forEach((l, i) => { const k = t * 1.6 + i * 1.57; l.at.set(me.x + Math.cos(k) * 1.7, 1.2 + Math.sin(k * 1.3) * 0.6, me.z + Math.sin(k) * 1.2); }); if (this.lights <= 0) this.dark(); }
    if (d.id === 'beach' && this.still > 7 && !this.bottle && !w.busy) {
      this.bottle = true; const [x, z] = near(life.place.grid, [me.x + 1, Math.max(d.area[1] + 0.3, me.z - 0.9)]); const o = bit('bottle'); o.position.set(x, 0, z); o.rotation.y = 0.7; o.scale.setScalar(0.01); w.scene.add(o); this.things.push(o); sfx.splash();
      life.place.tap({ id: 'bottle', label: 'A bottle', icon: 'bottle', at: [x, 0, z], box: [0.6, 0.5, 0.6], stand: near(life.place.grid, [x - 0.4, z + 0.2]), act: 'bottle' });
    }
  }
  private disco(): void { this.dark(); this.lights = 9; for (const col of ['#ff4fa0', '#4fc8ff', '#ffd84d', '#9a62ff']) { const l = { at: new THREE.Vector3(0, 1.5, 0), col, r: 2.6 }; this.lamps.push(l); this.life.w.extraLamps.push(l); } this.life.fx('disco', this.life.w.me, 3); this.life.fx('music', this.life.w.me, 6); this.life.secret('disco', 'disco'); }
  private flock(dt: number, t: number): void {
    const { me } = this.life.w; const g = this.life.place.grid;
    if (this.perched) { const b = this.perched; if (me.walking || this.still === 0) { this.perched = null; b.tx = b.x = me.x + 0.5; b.tz = b.z = me.z + 0.2; b.hop = 1; } else { b.o.position.lerp(new THREE.Vector3(me.x, 1.56, me.z), Math.min(1, dt * 3)); b.o.rotation.y = me.ry; } } else if (this.still > 16 && this.birds.length) { this.perched = this.pigeon(me.x, me.z); this.still = 0.01; if (this.perched) { this.life.speak(me, ['eyes', 'pigeon', 'question'], 3); this.life.secret('perch', 'hat'); } }
    for (const b of this.birds) {
      if (b === this.perched) continue; b.hop = Math.max(0, b.hop - dt * 1.8); const run = Math.hypot(b.x - me.x, b.z - me.z) < 0.7 && me.walking;
      if ((b.left -= dt) <= 0 || run) { b.left = 1.5 + Math.random() * 3; const k = run ? 1.5 : 0.9; const x = b.x + (Math.random() - 0.5) * k * 2; const z = b.z + (Math.random() - 0.5) * k; if (g.free(x, z)) { b.tx = x; b.tz = z; } if (run) b.hop = 1; }
      const dx = b.tx - b.x; const dz = b.tz - b.z; const q = Math.hypot(dx, dz); const go = q > 0.03; if (go) { const v = Math.min(q, dt * (run || b.hop ? 1.6 : 0.45)); b.x += dx / q * v; b.z += dz / q * v; b.o.rotation.y = Math.atan2(dx, dz); }
      b.o.position.set(b.x, Math.sin(b.hop * Math.PI) * 0.35, b.z); const peck = !go && Math.sin(t * 0.8 + b.seed) > 0.3; b.o.rotation.x = go ? Math.sin(t * 18 + b.seed) * 0.07 : peck ? 0.3 + Math.sin(t * 13 + b.seed) * 0.28 : 0;
    }
  }
}
