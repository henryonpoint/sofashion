import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import { recipe } from '../../../game/pantry';
import type { Frame } from '../../../view/poses';
import type { Decorator } from '../../decorate';
import { mold } from '../../drive/mesh';
import { dish, loadFood, plated } from '../../food';
import { upright, v3, type Focus, type Kit } from '../../campus/kit';
import type { Person } from '../../person';
import type { Evening } from './evening';
import type { Fire } from './fire';
import { dry } from './gear';
import { log } from './land';
import { FIRE } from './scene';

/** Supper at the fire: cook one of three dishes out of iron pans, then sit on the logs, eat together and toast marshmallows. They turn golden and never burn. */
const { sin, min } = Math; const BOOK: readonly [string, string][] = [['skillet-cornbread', 'Cornbread'], ['campfire-chili', 'Chili'], ['huckleberry-cobbler', 'Cobbler']]; const SEAT = [6.65, 0.44, -3.15, 40] as const; const OTHER = [[10.55, 0.44, -3.15, -40], [7.9, 0.44, -4.45, 6], [9.3, 0.44, -4.45, -6]] as const;
export class Supper {
  private loading = false; private mode: 'pick' | 'eat' = 'pick'; private what = 'campfire-chili'; private food: THREE.Object3D | null = null; private bowls: THREE.Object3D[] = []; private stick: THREE.Mesh | null = null; private mallow: THREE.Mesh | null = null; private mat: THREE.MeshBasicMaterial | null = null; private heat = 0; private bites = 0; private busy = 0; private sat = new Set<Person>();
  constructor(readonly k: Kit, readonly eve: Evening, readonly fire: Fire, readonly gift: (id: string, n?: number, s?: number) => void) { k.p.leave(() => this.mat?.dispose()); }
  private view(): Focus { const u = upright(); return { at: v3(FIRE[0], u ? 1.5 : 1.15, -2.9), tall: u ? 6 : 3.6, wide: u ? 3.7 : 6, yaw: 0, pitch: u ? 9 : 8, clear: 4, ease: 3, far: 1500 }; }
  private near(): Focus { const u = upright(); return { at: v3(u ? 7.5 : 7.9, u ? 1.15 : 0.95, -2.9), tall: u ? 4 : 2.7, wide: u ? 2.5 : 4.4, yaw: u ? 6 : 4, pitch: u ? 11 : 9, clear: 4, ease: 3, far: 1500 }; }
  open(): void {
    const { k } = this; const { w } = k; if (this.loading || k.act || w.busy) return; this.loading = true;
    void loadFood().then(() => { this.loading = false; if (k.act || w.busy || w.place !== k.p) return; const ok = k.open({ view: this.view(), pals: [[FIRE[0] - 1.55, -2.3, 35], [FIRE[0] + 1.35, -1.75, -30]], knobs: [...BOOK.map(([id, label]) => ({ pic: `r-${id}`, label, tap: (): void => { void this.cook(id); } })), { pic: 'mr-pan', label: 'Eat', big: true, tap: () => { this.what = BOOK[Math.floor(Math.random() * 3)]![0]; this.sit(); } }] }); if (!ok) return; this.mode = 'pick'; w.me.put([FIRE[0] - 0.98, -1.45], 14); this.fire.poke(); }, () => { this.loading = false; w.say(w.me, ['mr-pan', 'mr-mallow'], 1.5); });
  }
  /** The game's own cooking, on a table in front of the fire. */
  private async cook(id: string): Promise<void> {
    const r = recipe(id); const { k } = this; const { w, p } = k; if (!r || this.loading) return; this.loading = true; const fake = { w, p, at: { x: FIRE[0], z: -0.1 }, room: { w: 7.4, d: 3.7 }, furniture: { root: p.built.root, live: new Map(), pose: () => ({ x: 0, y: 0, z: 0, rot: 0 }) }, state: { items: [] }, hold: () => {}, colours: () => [] } as unknown as Decorator;
    try {
      const { cook } = await import('../../cooking'); if (w.place !== p || !k.act || this.mode !== 'pick') return; k.close();
      cook(fake, r, (d) => { sfx.pop(); if (!d) return; this.what = id; this.gift(`mr:${id}`, 5, 1); k.g.later(0.4, () => { if (!w.busy && !k.act) this.sit(); }); });
    } catch { /* not on this device: supper is ready all the same */ if (w.place === p && k.act && this.mode === 'pick') { this.what = id; this.sit(); } } finally { this.loading = false; }
  }
  private sit(): void {
    const { k } = this; const { w, g } = k; if (k.act) k.close(); void w.blink(() => {
      const ok = k.open({ view: this.near(), pals: [[10.1, -1.9], [7.6, -1.6]], knobs: [{ pic: `r-${this.what}`, label: 'Eat', big: true, tap: () => this.bite() }, { pic: 'mr-mallow', label: 'Toast', tap: () => this.toast(), gone: () => this.stick !== null }], step: (dt, t) => this.step(dt, t), end: () => this.end() }); if (!ok) return;
      this.mode = 'eat'; this.eve.begin(); this.bites = 0; this.busy = 0; w.me.sit([SEAT[0], SEAT[1], SEAT[2]], SEAT[3]); this.food = plated(dish(this.what)); this.food.position.set(8.05, 0.33, -1.72); this.food.scale.setScalar(1.5); const stump = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; m.cyl(0.29, 0.26, 0.32, 0, 0, 0, '#8a5f43', 12, { capCol: '#e3b985' }); }).geometry(), dry)); stump.position.set(8.05, 0, -1.72); this.bowls.push(stump); g.add(this.food); this.bowl(w.me); w.me.doll.tune = (f, t) => this.pose(f, t); this.fire.poke(); sfx.sparkle();
    });
  }
  /** An enamel bowl in the left hand of whoever sits here. */
  private bowl(q: Person): void { const { g } = this.k; const o = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; m.cyl(0.055, 0.092, 0.06, 0, 0, 0, '#3f7f9a', 14, { capCol: '#fff6e6' }); m.cyl(0.096, 0.096, 0.012, 0, 0.055, 0, '#fff6e6', 14, { cap: false }); m.ball(0.078, 0.022, 0.078, 0, 0.055, 0, this.what === 'campfire-chili' ? '#a83a22' : this.what === 'skillet-cornbread' ? '#f2bf52' : '#5b3f8f', 12); }).geometry(), dry)); o.userData.q = q; this.bowls.push(o); }
  private pose(f: Frame, t: number): void { const [L, R] = f.arm; if (this.stick) { for (const [i, a] of f.arm.entries()) { a.h = [i ? 0.1 : 0.06, i ? 0.7 : 0.74, i ? 0.25 : 0.33]; a.e = [0.9, -0.5, -0.4]; a.f = [-0.4, 0.1, 0.9]; a.n = [0, -1, 0]; } return; } L.h = [0.07, 0.72, 0.26]; L.e = [0.95, -0.5, -0.3]; L.f = [-0.6, 0.1, 0.7]; L.n = [0, 1, 0.1]; const b = this.busy > 0 ? sin(min(1, (1.4 - this.busy) / 1.4) * Math.PI) : 0; R.h = [0.13 - b * 0.07, 0.78 + b * 0.13, 0.25 - b * 0.02]; R.e = [0.9, -0.6, -0.4]; R.f = [-0.5, 0.35, 0.8]; R.n = [-0.8, 0, -0.4]; f.r.head = [0.08 - b * 0.02, sin(t * 0.6) * 0.1, 0.03]; }
  private bite(): void { if (this.busy > 0) return; if (this.stick) this.offStick(); this.busy = 1.4; this.bites++; sfx.munch(); const { w, g } = this.k; g.later(0.6, () => { g.fx.burst([w.me.x + 0.15, 1.6, w.me.z + 0.2], { n: 5, up: 1, out: 0.5, fall: 0.4, secs: 1.2, size: 0.06, cols: ['#ff5a92', '#ffb3cd'] }); }); if (this.bites === 1) this.gift('mr:supper', 5, 1); if (this.bites % 3 === 0) { w.say(w.me, ['heart', `r-${this.what}`], 2); for (const q of this.k.guests) w.say(q, ['heart'], 1.6); } }
  private toast(): void { if (this.stick) return; const { g } = this.k; this.heat = 0; sfx.pick(); this.stick = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; log(m, [0, 0, -0.18], [0, 0, 1.4], 0.011, '#a5713f', 5); }).geometry(), dry)); this.mat ??= new THREE.MeshBasicMaterial(); this.mallow = g.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.045, 4, 10), this.mat)); this.fire.poke(); }
  private offStick(): void { const { g } = this.k; g.drop(this.stick); g.drop(this.mallow); this.stick = this.mallow = null; }
  private step(dt: number, t: number): void {
    const { k } = this; const { w, g } = k; this.busy = Math.max(0, this.busy - dt); if (Math.random() < dt * 0.5) this.fire.poke();
    k.guests.forEach((q, i) => { if (q.walking || this.sat.has(q)) return; const s = OTHER[i]!; this.sat.add(q); q.sit([s[0], s[1], s[2]], s[3]); q.doll.tune = (f, u) => { const [L, R] = f.arm; const b = Math.max(0, sin(u * 1.1 + i * 2) * 2 - 1); L.h = [0.07, 0.72, 0.26]; L.e = [0.95, -0.5, -0.3]; L.f = [-0.6, 0.1, 0.7]; L.n = [0, 1, 0.1]; R.h = [0.13 - b * 0.07, 0.78 + b * 0.13, 0.25]; R.e = [0.9, -0.6, -0.4]; R.f = [-0.5, 0.35, 0.8]; }; this.bowl(q); });
    const a = v3(0, 0, 0); const b = v3(0, 0, 0); for (const o of this.bowls) { const q = o.userData.q as Person | undefined; if (!q) continue; q.doll.wrists(a, b); const s = Math.sin(q.ry); const c = Math.cos(q.ry); o.position.set(a.x - c * 0.045 + s * 0.055, a.y + 0.01, a.z + s * 0.045 + c * 0.055); o.visible = !(q === w.me && this.stick); }
    if (this.stick && this.mallow) { w.me.doll.wrists(a, b); const to = v3(FIRE[0] - 0.33, 0.78, FIRE[2] + 0.12); this.stick.position.copy(b); this.stick.lookAt(to); this.mallow.position.copy(b).add(to.sub(b).normalize().multiplyScalar(1.38)); this.mallow.quaternion.setFromUnitVectors(v3(0, 1, 0), to); this.heat = min(1, this.heat + dt / 5); this.mallow.rotateY(t); this.mat!.color.set('#fff8ec').lerp(new THREE.Color('#d8954a'), this.heat); if (this.heat >= 1 && this.busy <= 0) { this.offStick(); this.busy = 1.4; sfx.munch(); sfx.ding(); w.say(w.me, ['mr-mallow', 'heart'], 2.2); g.fx.burst([w.me.x + 0.2, 1.6, w.me.z + 0.2], { n: 9, up: 1.1, out: 0.7, fall: 0.4, secs: 1.4, size: 0.06, cols: ['#ffd98a', '#ff5a92', '#fff0d0'] }); } }
  }
  private end(): void { if (this.mode !== 'eat') return; const { g, w } = this.k; this.mode = 'pick'; this.offStick(); g.drop(this.food); this.food = null; for (const o of this.bowls) g.drop(o); this.bowls = []; for (const q of this.sat) { q.doll.tune = null; q.stand(); } this.sat.clear(); w.me.put([7.2, -1.7], 0); this.eve.end(); }
}
