import * as THREE from 'three';
import type { Table } from '../../game/chef';
import { kit } from '../../game/guys';
import type { Outfit } from '../../game/outfit';
import type { Frame } from '../../view/poses';
import { Doll } from '../../view/doll';
import { guest, type Guest } from '../clinic/people';
import { detail } from '../lod';
import { Person } from '../person';
import type { Play } from '../play';
import type { World } from '../world';
import { form } from './forms';

const of = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!; const { sin, max } = Math;
/** Dressed for the most beautiful room in town. */
const LADY = [['column-gown:1', 'statement-drops:0'], ['satin-shoulder-top:0', 'satin-trousers:0', 'pearl-necklace:0'], ['halter-jumpsuit:0', 'big-hoops:0'], ['metallic-dress:0', 'chandelier-earrings:0'], ['satin-blouse:3', 'pencil-skirt:0', 'pearl-necklace:0']];
const FILM = [['sequin-beret:0', 'metallic-dress:0', 'big-square-shades:0', 'chandelier-earrings:0'], ['column-gown:0', 'big-square-shades:1', 'statement-drops:0']];
/** Nobody would ever know this person. */
const HIDDEN = [['fedora:0', 'trench-coat:0', 'big-round-shades:0'], ['garden-party-hat:0', 'trench-coat:0', 'big-round-shades:0'], ['trapper-hat:0', 'trench-coat:0', 'big-round-shades:0']];
const dress = (l: readonly string[]): Outfit => { let o: Outfit = {}; for (const x of l) try { o = { ...o, ...kit([x]) }; } catch { /* no longer in the shops */ } if (o.dress) { delete o.top; delete o.bottom; } return o; };
async function pick(t: Table, i: number): Promise<Guest> {
  if (t === 'elders') { const q = await guest('elder', false); return q; } if ((t === 'friends' || t === 'sweet') && i === 1) return guest('elder', false); if (t === 'kids' || (i && (t === 'family' || t === 'party'))) return guest('kid', false);
  if (t === 'film') { const q = await guest('singer', false); return { ...q, outfit: dress(of(FILM)) }; } if (t === 'critic') { const q = await guest('adult', false); return { ...q, look: { ...q.look, beard: 0 }, outfit: { ...dress(['plain-tee:1', 'pleated-trousers:1', 'brogues:0']), ...dress(of(HIDDEN)) } }; }
  const q = await guest('adult', !i && Math.random() < 0.6); if (q.name || q.look.guy) return q; return { ...q, outfit: dress(of(LADY)) };
}
export const SEATS: readonly (readonly [number, number])[] = [[0.2 - 0.60, -5.40], [0.2 + 0.60, -5.40], [0.2, -5.80]];
export type Feel = 'wait' | 'look' | 'eat' | 'melt' | 'joy' | 'shy';

/** The people at the table behind the pass. */
export class Guests {
  readonly all: { q: Person; size: number }[] = []; ready = false; gone = false; feel: Feel = 'wait'; private t = 0; private since = 0; private things: THREE.Object3D[] = []; private forks: THREE.Object3D[] = []; private dressed = false; private shy: THREE.Object3D | null = null;
  constructor(private g: Play, private w: World, readonly kind: Table) { void this.load().catch(() => { this.ready = true; }); }
  private async load(): Promise<void> {
    const n = ['critic', 'film'].includes(this.kind) ? 1 : this.kind === 'friends' || this.kind === 'sweet' ? 3 : 2; const place = this.w.place;
    for (let i = 0; i < n; i++) {
      const who = await pick(this.kind, i).catch(() => null); if (this.gone || this.w.place !== place) return; if (!who) continue; let d: Doll; try { d = await Doll.make(who.look, who.outfit, { light: true }); } catch { continue; } if (this.gone || this.w.place !== place) { d.dispose(); return; }
      d.mouths(who.look); for (const m of d.shell.head.children) { const u = ((m as THREE.Mesh).material as THREE.ShaderMaterial).uniforms; if (u?.stub) u.stub.value = -0.192; } const q = new Person(d); d.group.scale.multiplyScalar(who.size); const [x, z] = n === 1 ? SEATS[0]! : SEATS[i]!; q.sit([x, 0.49 + (1 - who.size) * 0.42, z], n === 1 ? 6 : i === 2 ? 0 : i ? -8 : 8); d.tune = (f, t) => this.tune(f, t, i); d.group.visible = false; const o = form((m) => { m.tube([[0, 60, 0], [0, 0, 0], [0, -62, 4]], 2.6, '#e6b545', 'gold', 6); for (const u of [-1, 0, 1]) m.tube([[u * 2, -60, 4], [u * 5, -72, 5], [u * 5, -96, 9]], 1.4, '#e6b545', 'gold', 4); }); const held = new THREE.Group(); this.g.add(held); this.g.add(o, held); this.things.push(held); d.give(held); o.visible = false; this.forks.push(o); this.w.add(q); detail(d.group, false, 1); this.all.push({ q, size: who.size });
    } this.ready = true;
  }
  /** Hats, moustaches and other things that go with the evening. */
  private extra(q: Person, i: number): void {
    const head = q.doll.shell.head; const put = (o: THREE.Object3D, x: number, y: number, z: number): void => { o.position.set(x, y, z); this.g.add(o, head); this.things.push(o); };
    if (this.kind === 'party') { const o = form((m) => { m.turned([[0, 128], [10, 100], [46, 0]], i ? '#7fc7d9' : '#f58aa8', 'gloss', 20); for (let k = 0; k < 14; k++) { const y = 10 + (k * 37) % 84; const r = 46 * (1 - y / 128) + 1; const a = k * 2.4; m.at(sin(a) * r, y, Math.cos(a) * r, 0, () => m.ball(4.5, 4.5, 4.5, k % 2 ? '#fff3c4' : '#ffd04a', 'gloss', 7)); } m.at(0, 128, 0, 0, () => m.ball(15, 15, 15, '#ffe07a', 'foam', 12)); }); o.scale.setScalar(1.45); put(o, 0.03, 0.17, 0.0); o.rotation.z = -0.18; }
    if (this.kind === 'critic') { const o = form((m) => { for (const d of [-1, 1]) m.tube(Array.from({ length: 15 }, (_, k) => { const t = k / 14; return [d * (4 + t * 62), -sin(t * 2.6) * 13 + t * t * 26, -t * t * 16]; }), (t) => 10.5 * Math.pow(1 - t, 0.7) + 0.8, '#b8561f', 'crust', 9); }); o.scale.setScalar(1.6); put(o, 0, -0.088, 0.188); this.shy = o; }
  }
  show(on: boolean): void { this.all.forEach(({ q }, i) => { q.doll.group.visible = on; if (on && !this.dressed) this.g.later(0.05, () => { if (!this.gone) this.extra(q, i); }); }); this.dressed ||= on; }
  set(f: Feel): void { if (this.feel === f) return; this.feel = f; this.since = 0; for (const o of this.forks) o.visible = f === 'look' || f === 'eat'; for (const { q } of this.all) { q.doll.mouth(f === 'joy' || f === 'melt' ? 2 : f === 'shy' ? 1 : 0); q.doll.lookAt(f === 'look' ? new THREE.Vector3(0.2, 0.85, -4.95) : null); } }
  private tune(f: Frame, t: number, i: number): void {
    const k = Math.min(1, this.since * 1.6); const kid = (this.all[i]?.size ?? 1) < 0.9; const s = t + i * 1.7; const hand = (a: 0 | 1, x: number, y: number, z: number): void => { f.arm[a].h = [x, y, z]; f.arm[a].e = [1, -0.7, -0.3]; f.arm[a].f = [-0.3, 0, 1]; f.arm[a].n = [0, -1, 0]; };
    const fork = this.forks[i]; if (fork) fork.rotation.x = 0;
    if (this.feel === 'wait') { hand(0, 0.12, 0.86, 0.26); hand(1, 0.12, 0.86, 0.26); f.r.head = [0.02, sin(s * 0.6) * 0.22 * (i ? 1 : -1), sin(s * 0.9) * 0.05]; if (this.kind === 'kids' || this.kind === 'critic') { hand(0, -0.04, 1.02, 0.17); hand(1, -0.04, 0.99, 0.19); f.r.head = [0.05, sin(s * 0.5) * 0.3, 0]; } }
    else if (this.feel === 'look') { hand(0, 0.10, 0.88, 0.27); hand(1, 0.10, 0.88, 0.27); f.r.spine = [0.18 * k, 0, 0]; f.r.head = [0.16 * k, 0, sin(s * 1.6) * 0.07]; }
    else if (this.feel === 'shy') { hand(0, 0.03, 1.22, 0.17); hand(1, 0.14, 0.88, 0.26); f.r.head = [0.10, sin(s * 7) * 0.05, 0.08]; }
    else if (this.feel === 'eat') { const b = max(0, sin(this.since * 3.4 - i * 0.5)); if (fork) fork.rotation.x = -b * 2.7; hand(1, 0.10 - b * 0.08, 0.88 + b * 0.25, 0.28 - b * 0.01); hand(0, 0.14, 0.87, 0.26); f.r.spine = [0.10, 0, 0]; f.r.head = [0.14 - b * 0.10, 0, 0]; }
    else if (this.feel === 'melt') { hand(0, 0.03, 1.05, 0.21); hand(1, 0.03, 1.03, 0.23); f.r.spine = [-0.06 * k, 0, 0.09 * sin(s * 1.5) * k]; f.r.head = [-0.10 * k, 0, 0.20 * k + sin(s * 1.5) * 0.08]; f.shut = k > 0.5; }
    else { // happy, and the face stays free: clapping low, or arms up beside the head
      const u = sin(this.since * 9 + i); const up = i === 1 && this.kind !== 'friends' && this.kind !== 'sweet';
      if (up) { hand(0, 0.40, 1.24 + u * 0.05, 0.10); hand(1, 0.40, 1.24 - u * 0.05, 0.10); } else { const c = 0.045 + Math.abs(sin(this.since * 7 + i)) * 0.07; hand(0, c, 1.00, 0.25); hand(1, c, 1.00, 0.25); }
      f.r.head = [-0.06, 0, u * 0.06]; f.lift = max(0, u) * (kid ? 0.05 : 0.02); f.shut = sin(this.since * 1.7 + i) > -0.2;
    }
  }
  tick(dt: number): void { this.t += dt; this.since += dt; if (this.shy) this.shy.rotation.z = this.feel === 'wait' ? sin(this.t * 3) * 0.03 : this.feel === 'shy' || this.feel === 'eat' ? -0.5 : this.shy.rotation.z; }
  /** The critic forgets the disguise. */
  reveal(): THREE.Vector3 | null { if (!this.shy) return null; const v = this.shy.getWorldPosition(new THREE.Vector3()); this.g.drop(this.shy); this.shy = null; return v; }
  top(i = 0): THREE.Vector3 { const a = this.all[i % Math.max(1, this.all.length)]; const [x, z] = SEATS[i % Math.max(1, this.all.length)]!; return new THREE.Vector3(x, a && a.size < 0.9 ? 1.42 : 1.50, z); }
  free(): void { if (this.gone) return; this.gone = true; for (const o of this.things) this.g.drop(o); for (const { q } of this.all) { q.doll.tune = null; if (this.w.place?.people.includes(q)) this.w.remove(q); } this.all.length = 0; }
}
