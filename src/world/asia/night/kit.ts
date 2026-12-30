import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part, Spot2 } from '../../../game/types';
import { store } from '../../../store';
import { buildProp } from '../../../view/build';
import type { Frame } from '../../../view/poses';
import { Kit, rnd } from '../../campus/kit';
import { detail } from '../../lod';
import type { Person } from '../../person';

export { any, rnd, upright, v3 } from '../../campus/kit';
export const ST = -3.1; export const TOP = 0.89;
export const evening = (): boolean => store.get().time !== 'day';

/** Steam and smoke: small round clouds that rise, grow and get smaller again. They are always behind or beside her. */
/** At night the lamps and coals light it from below. */
const LOW = new THREE.Color('#ff9f55'); const HIGH = new THREE.Color();
export interface Puffs { at: [number, number, number]; col?: string; on?: () => boolean; k?: number; up?: number }
export class Steam {
  private m: THREE.InstancedMesh; private b: { s: Puffs; t: number; T: number; x: number; z: number }[] = []; readonly from: Puffs[] = [];
  constructor(k: { w: Kit['w']; p: Kit['p']; g: Kit['g'] }, private n = 60) {
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false }); const g = new THREE.SphereGeometry(0.1, 12, 8); this.m = k.g.add(new THREE.InstancedMesh(g, mat, n)); k.g.keep(mat); this.m.frustumCulled = false; this.m.count = 0; for (let i = 0; i < n; i++) this.m.setColorAt(i, new THREE.Color('#ffffff'));
    const M = new THREE.Matrix4(); const C = new THREE.Color(); let wait = 0;
    k.p.each((dt) => {
      const x = k.w.focus?.at.x ?? k.w.me.x; if ((wait -= dt) < 0) { wait = 0.06; const l = this.from.filter((q) => Math.abs(q.at[0] - x) < 6 && (!q.on || q.on())); if (l.length && this.b.length < this.n) this.b.push({ s: l[Math.floor(Math.random() * l.length)]!, t: 0, T: rnd(1.3, 2.1), x: rnd(-0.12, 0.12), z: rnd(-0.06, 0.06) }); }
      this.b = this.b.filter((q) => (q.t += dt) < q.T); this.m.count = this.b.length; this.b.forEach((q, i) => { const u = q.t / q.T; const s = Math.sin(Math.min(1, u * 1.1) * Math.PI) * (0.5 + u * 1.5) * (q.s.k ?? 1); M.makeScale(s, s, s).setPosition(q.s.at[0] + q.x * (1 + u * 2) + Math.sin(u * 5 + q.x * 30) * 0.05, q.s.at[1] + u * (q.s.up ?? 0.85), q.s.at[2] + q.z); this.m.setMatrixAt(i, M); this.m.setColorAt(i, evening() ? C.copy(LOW).lerp(HIGH.set(q.s.col ?? '#ffffff'), Math.min(1, u * 1.5)) : C.set('#ffffff')); }); this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
    });
  }
}
/** Both hands in front of her, as if around something: `y` up and down, `x` to the side, `far` away from her. */
export const both = (f: Frame, x = 0, y = 0, far = 0): void => f.arm.forEach((a, i) => { const s = i ? 1 : -1; a.h = [0.055 + x * s, 0.78 + y, 0.23 + far]; a.e = [0.85, -0.6, -0.3]; a.f = [-0.3, 0.2, 1]; a.n = [-1, 0.05, -0.2]; });
/** Pays a little the first time, and says so. */
export function reward(k: Kit, id: string, coins = 10, star = 1, pic = 'star'): void { if (store.once(id)) { store.earn(coins, star); sfx.star(); k.w.say(k.w.me, [pic, 'coin'], 2.4); } else { store.earn(2); sfx.coin(); } }
/** Everybody who is with her gets the same thing to eat or drink, for a while. */
export function treat(k: Kit, parts: () => Part[], secs = 6, sc = 1.25): void {
  const { g, w } = k; g.fx.hold({ parts: parts(), sc }, secs); const pals: Person[] = w.life.meeting.mates.filter((m) => !m.hi).map((m) => m.n.p);
  pals.forEach((q, i) => g.later(0.5 + i * 0.35, () => { const o = g.make(parts(), null); o.scale.setScalar(sc); q.doll.give(o); q.act('hold', secs - 1); sfx.pop(); g.later(secs - 1.5, () => { q.doll.give(null); g.drop(o); w.say(q, ['heart'], 1.6); }); }));
}
/** Behind a counter, and out again in front of it. */
export const behind = (k: Kit, x: number): void => k.w.me.put([x, ST - 0.38], 0);
export const outside = (k: Kit, x: number, z = ST + 1.35): void => k.w.me.put([x, z] as Spot2, 0);
/** Something flies from here to there in a bow. */
export function fly(k: Kit, o: THREE.Object3D, to: THREE.Vector3, secs = 0.5, high = 0.4, then?: () => void): void { const a = o.position.clone(); let t = 0; movers.get(k)?.push((dt) => { if (!o.parent) return false; t = Math.min(1, t + dt / secs); o.position.lerpVectors(a, to, t); o.position.y += Math.sin(t * Math.PI) * high; if (t < 1) return true; then?.(); return false; }); }
const movers = new WeakMap<Kit, ((dt: number) => boolean)[]>();
export function start(w: Kit['w'], p: Kit['p']): Kit { const k = new Kit(w, p); const l: ((dt: number) => boolean)[] = []; movers.set(k, l); p.each((dt) => { for (const f of [...l]) if (!f(dt)) l.splice(l.indexOf(f), 1); }); return k; }
/** White parts in one color that can change while she watches. */
export function tint(k: Kit, parts: Part[], to?: THREE.Object3D): THREE.InstancedMesh & { dye(c: THREE.Color): void } {
  const m = (buildProp({ parts }).children[0] as THREE.Mesh); const q = new THREE.InstancedMesh(m.geometry, m.material as THREE.Material, 1); q.setMatrixAt(0, new THREE.Matrix4()); q.setColorAt(0, new THREE.Color('#ffffff')); q.frustumCulled = false; k.g.add(q, to);
  return Object.assign(q, { dye: (c: THREE.Color): void => { q.setColorAt(0, c); q.instanceColor!.needsUpdate = true; } });
}
/** Shows only the people who are in the picture, and gives those further off simpler shapes. */
export function crowd(k: Kit, list: Person[], here: (q: Person) => boolean): void {
  const { p, w } = k; const all = p.people; const inn = (q: Person, on: boolean): void => { const i = all.indexOf(q); if (on && i < 0) all.push(q); else if (!on && i >= 0) all.splice(i, 1); }; p.leave(() => list.forEach((q) => inn(q, true)));
  p.each(() => { const c = w.cam.position; for (const q of list) { const on = here(q); inn(q, on); q.doll.group.visible = on && Math.abs(q.x - c.x) < Math.max(1, c.z - q.z) * 0.231 * w.cam.aspect + 0.7; if (q.doll.group.visible) detail(q.doll.group, false, Math.hypot(q.x - w.me.x, q.z - w.me.z) > 1.9 || k.act ? 2 : 1); } });
}
