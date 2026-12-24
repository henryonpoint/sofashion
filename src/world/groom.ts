import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Vec3 } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import { buildProp } from '../view/build';
import { paint, toy } from '../view/material';
import type { Touch } from '../view/stage';
import type { PetActor } from './pet';
import type { World } from './world';

const FOAM = 64; const DROPS = 60; const STEPS = [['petfoam', 'Scrub'], ['petrinse', 'Rinse'], ['petdry', 'Dry']] as const;
/** What a good wash pays. */
export const BATH_COINS = 8;
let last = '';

/** Bath time: rub on the foam, rinse it off, blow it dry, stand back for the shake. Nothing can go wrong and there is no clock. Ends by itself, or with the small cross. */
export class Bath {
  private step = 0; private done = 0; private el = document.createElement('div'); private n = 0; private over = false; private snd = 0; private shine = 0; private aim = new THREE.Vector3(); private using = 0; private auto = 0;
  private ball = paint(new THREE.IcosahedronGeometry(1, 2), '#ffffff'); private bead = paint(new THREE.IcosahedronGeometry(1, 1), '#9fdcff');
  private foam = new THREE.InstancedMesh(this.ball, toy, FOAM); private drops = new THREE.InstancedMesh(this.bead, toy, DROPS);
  private puffs: { p: THREE.Vector3; r: number; to: number }[] = []; private wet: { p: THREE.Vector3; v: THREE.Vector3; r: number }[] = []; private m = new THREE.Matrix4();
  private rose = buildProp({ parts: [{ s: 'cyl', d: [0.05, 0.03, 0.035], c: 'white' }, { s: 'cap', d: [0.02, 0.26], p: [0, 0.02, 0.02], e: [38, 0, 0], c: 'violet' }, { s: 'cyl', d: [0.052, 0.012], p: [0, -0.008, 0], c: 'gold' }] });
  private dryer = buildProp({ parts: [{ s: 'cyl', d: [0.062, 0.15, 0.05], p: [0, -0.075, 0], e: [90, 0, 0], c: 'pink' }, { s: 'cyl', d: [0.052, 0.05, 0.058], p: [0, -0.025, 0.09], e: [90, 0, 0], c: 'plum' }, { s: 'ball', d: [0.064, 0.064, 0.05], p: [0, -0.064, -0.07], c: 'hot' }, { s: 'box', d: [0.045, 0.16, 0.055], r: 0.02, p: [0, -0.2, -0.05], e: [12, 0, 0], c: 'hot' }] });

  /** `at` is the bottom of the tub. */
  static start(w: World, a: PetActor, at: Vec3, end: () => void): Bath { return new Bath(w, a, at, end); }
  /** Whose turn it is: not the one who was washed last. */
  static next(l: readonly PetActor[]): PetActor | undefined { return l.find((a) => a.pet.id !== last) ?? l[0]; }

  private constructor(private w: World, private a: PetActor, at: Vec3, private end: () => void) {
    last = a.pet.id; for (const m of [this.foam, this.drops]) { m.count = 0; m.frustumCulled = false; w.scene.add(m); } for (const g of [this.rose, this.dryer]) { g.visible = false; w.scene.add(g); }
    w.pets.hold = true; w.busy = true; a.put(at, -14); a.rest = 'sit'; a.doll.dress({ ...a.pet, wear: [] }); a.doll.joy = 1; this.aim.set(at[0], at[1] + 0.5, at[2] + 0.2);
    w.focus = { at: new THREE.Vector3(at[0] + 0.03, at[1] + 0.2, at[2]), tall: 1.45, wide: 0.98, pitch: 13, yaw: -7 }; w.pins.root.classList.add('bathing');
    w.grab = { down: (p) => { this.rub(p, 0.5); return true; }, drag: (p, dx, dy) => this.rub(p, Math.min(5, Math.hypot(dx, dy) / 50)), up: () => { this.using = 0; }, tap: (p) => { this.rub(p, 3); return true; } };
    const e = this.el; e.className = 'bath'; e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'Bath time');
    // The big button works too, for anyone who would rather press than rub.
    STEPS.forEach(([pic, label], i) => { const b = document.createElement('button'); b.innerHTML = art[pic] ?? ''; b.setAttribute('aria-label', label); b.title = label; b.onclick = () => { if (i === this.step) this.auto = 0.9; }; e.append(b); });
    const x = document.createElement('button'); x.className = 'stop'; x.setAttribute('aria-label', 'Stop'); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19" stroke="#54306b" stroke-width="4" stroke-linecap="round"/></svg>'; x.onclick = () => { sfx.tap(); this.stop(); }; e.append(x);
    w.pins.root.parentElement!.append(e); this.show(); sfx.splash(); this.splash(16, 0.9);
  }
  private show(): void { [...this.el.children].slice(0, 3).forEach((b, i) => { b.classList.toggle('now', i === this.step); b.classList.toggle('did', i < this.step); (b as HTMLElement).style.setProperty('--p', String(i < this.step ? 1 : i === this.step ? this.done : 0)); (b as HTMLButtonElement).tabIndex = i === this.step ? 0 : -1; }); }
  /** The place on the pet under a finger: head, chest or back. */
  private touch(ray: THREE.Ray): THREE.Vector3 | null {
    const g = this.a.doll.group; const h = this.a.doll.height; const s = new THREE.Sphere(); const v = new THREE.Vector3(); let best: THREE.Vector3 | null = null; let q = Infinity;
    for (const [y, z, r] of [[0.74, 0.05, 0.33], [0.38, 0.03, 0.22], [0.18, -0.1, 0.24]] as const) { s.center.set(0, y * h, z * h).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.a.ry).add(g.position); s.radius = r * h; if (ray.intersectSphere(s, v)) { const d = v.distanceTo(ray.origin); if (d < q) { q = d; best = v.clone(); } } }
    return best;
  }
  private rub(p: Touch, k: number): void {
    if (this.over || this.step > 2) return; const ray = this.w.aim(p).ray; const hit = this.touch(ray); const at = hit ?? ray.closestPointToPoint(this.a.top.clone().setY(this.a.y + 0.3), new THREE.Vector3()); this.aim.copy(at); this.using = 0.25; if (hit) this.work(hit, k);
  }
  /** A bit of progress at a point on the pet. */
  private work(at: THREE.Vector3, k: number): void {
    if (this.step === 0) {
      this.n += k; while (this.n > 1 && this.puffs.length < FOAM) { this.n -= 1; const c = this.a.doll.group.position; const out = at.clone().sub(c).setY(0).normalize(); this.puffs.push({ p: at.clone().addScaledVector(out, 0.002).add(new THREE.Vector3((Math.random() - 0.5) * 0.075, (Math.random() - 0.5) * 0.07, (Math.random() - 0.5) * 0.04)), r: 0, to: 0.024 + Math.random() * 0.026 }); }
      this.done = this.puffs.length / 46; if (this.snd <= 0) { sfx.bubbles(); this.snd = 0.22; } this.a.doll.joy = 1; if (this.done >= 1) this.nextStep();
    } else if (this.step === 1) {
      let left = 0; for (const f of this.puffs) { const d = Math.hypot(f.p.x - at.x, (f.p.y - at.y) * 0.6); if (d < 0.17) f.to = Math.max(0, f.to - 0.022 * k); if (f.to > 0.006) left++; }
      this.done = 1 - left / this.puffs.length; if (this.done > 0.86) { for (const f of this.puffs) f.to = 0; this.nextStep(); }
    } else { this.done += k * 0.024; if ((this.shine -= k) < 0) { this.shine = 9; this.w.pets.burst(at, 'petspark', 1); } if (this.done >= 1) this.nextStep(); }
    this.show();
  }
  private nextStep(): void { this.step++; this.done = 0; this.auto = 0; this.using = 0; this.rose.visible = this.dryer.visible = false; sfx.ding(); this.show(); if (this.step === 3) this.finale(); }
  private finale(): void {
    const { w, a } = this; this.over = true; this.el.remove(); w.focus = { ...w.focus!, tall: 2, wide: 1.45 };
    a.act({ pose: 'shake', secs: 1.7, begin: () => { sfx.shake(); this.splash(26, 1.5); } }, { pose: 'sit', secs: 0.9 }, { pose: 'hop', secs: 1.6 });
    w.pets.later(0.7, () => this.splash(18, 1.3)); w.pets.later(0.9, () => { sfx.giggle(); w.me.act('laugh', 1.6); });
    w.pets.later(1.9, () => { a.doll.dress(a.pet); a.sound(); a.doll.joy = 4; sfx.coin(); sfx.star(); store.earn(BATH_COINS, 1); w.pets.burst(a.top, 'petspark', 6); w.say(a.top.clone().setY(a.top.y + 0.1), ['coin', `+${BATH_COINS}`, 'star'], 2.2); w.me.act('cheer', 1.6); });
    w.pets.later(4.2, () => this.stop());
  }
  private splash(n: number, v: number): void { for (let i = 0; i < n && this.wet.length < DROPS; i++) { const q = Math.random() * 6.28; this.wet.push({ p: this.a.doll.group.position.clone().add(new THREE.Vector3(Math.sin(q) * 0.12, 0.16 + Math.random() * 0.25, Math.cos(q) * 0.12)), v: new THREE.Vector3(Math.sin(q) * v * (0.5 + Math.random() * 0.7), 0.7 + Math.random() * 1.3, Math.cos(q) * v * (0.5 + Math.random() * 0.5)), r: 0.008 + Math.random() * 0.010 }); } }
  update(dt: number): void {
    const { a, w } = this; if (!this.over && !w.busy && !document.querySelector('.sheet')) w.busy = true; this.snd -= dt; this.using -= dt;
    if (this.auto > 0) { this.auto -= dt; this.using = 0.2; const h = a.doll.height; const q = performance.now() / 260; const s = a.doll.group.position; const at = new THREE.Vector3(s.x + Math.sin(q) * 0.14, s.y + h * (0.5 + 0.36 * Math.sin(q * 0.63)), s.z + 0.13); this.aim.copy(at); this.work(at, dt * 18); }
    if (this.step < 3) { const busy = this.using > 0; if (!a.playing || busy) a.doll.pose = busy ? 'petted' : 'sit'; a.doll.lookAt(busy ? null : w.cam.position); }
    const tool = this.step === 1 ? this.rose : this.step === 2 ? this.dryer : null;
    if (tool) { tool.visible = true; const s = this.aim; if (tool === this.rose) { tool.position.lerp(new THREE.Vector3(s.x + 0.02, s.y + 0.22, s.z + 0.05), 1 - Math.exp(-dt * 14)); tool.rotation.set(0.15, 0, 0); } else { tool.position.lerp(new THREE.Vector3(Math.max(s.x, this.a.x) + 0.24, Math.max(s.y, this.a.y + 0.3) + 0.12, s.z + 0.2), 1 - Math.exp(-dt * 14)); tool.lookAt(s.x + Math.sin(performance.now() / 90) * 0.02 * +(this.using > 0), Math.max(s.y, this.a.y + 0.25), s.z); } }
    if (this.using > 0 && this.step === 1) { if (this.snd <= 0) { sfx.water(); this.snd = 0.35; } for (let i = 0; i < 2 && this.wet.length < DROPS; i++) this.wet.push({ p: this.rose.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.07, -0.01, (Math.random() - 0.5) * 0.06)), v: new THREE.Vector3((Math.random() - 0.5) * 0.25, -1.1, (Math.random() - 0.5) * 0.2), r: 0.007 + Math.random() * 0.005 }); }
    if (this.using > 0 && this.step === 2 && this.snd <= 0) { sfx.dryer(); this.snd = 0.5; }
    let i = 0; for (const f of this.puffs) { f.r += (f.to - f.r) * Math.min(1, dt * 9); if (f.r > 0.003) this.foam.setMatrixAt(i++, this.m.makeScale(f.r, f.r * 0.92, f.r).setPosition(f.p)); } this.foam.count = i; this.foam.instanceMatrix.needsUpdate = true;
    this.wet = this.wet.filter((d) => { d.v.y -= 5.5 * dt; d.p.addScaledVector(d.v, dt); return d.p.y > (Math.hypot(d.p.x - a.x, d.p.z - a.z) < 0.45 ? a.y + 0.02 : 0.01); }); this.wet.forEach((d, k) => this.drops.setMatrixAt(k, this.m.makeScale(d.r, d.r * 1.25, d.r).setPosition(d.p))); this.drops.count = this.wet.length; this.drops.instanceMatrix.needsUpdate = true;
  }
  /** Tidy up. Also called when she leaves in the middle. */
  stop(leaving = false): void {
    if (!this.foam.parent) return; const { w, a } = this; this.over = true; this.el.remove(); w.pins.root.classList.remove('bathing'); w.grab = null; w.focus = null; w.pets.hold = false;
    for (const m of [this.foam, this.drops]) { m.removeFromParent(); m.dispose(); } this.ball.dispose(); this.bead.dispose(); for (const g of [this.rose, this.dryer]) { g.removeFromParent(); g.traverse((o) => { if (o instanceof THREE.Mesh) (o.geometry as THREE.BufferGeometry).dispose(); }); }
    if (!leaving) { w.busy = false; a.doll.dress(a.pet); a.put([3.05, -0.75], 20); a.rest = 'sit'; a.busyT = 4; } this.end();
  }
}
