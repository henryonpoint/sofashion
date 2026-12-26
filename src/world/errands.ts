import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { colours, dateOf, FAVOUR_POINTS, favourOf, hash, open, palAsks, stepPlace, town } from '../game/friends';
import type { Beat, FavourDef, FavourStep, Spot2 } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import type { Pose } from '../view/doll';
import { bit, drop, reach } from './bits';
import type { Life } from './life';
import type { Neighbour } from './neighbours';
import type { Pin } from './pins';
import type { Place } from './world';

const MORE = 6; const v = new THREE.Vector3();
/** Favours: who asks, what to do next, and the arrow that shows the way. */
export class Errands {
  private things: { o: THREE.Group; id: string; x: number; z: number; n: number }[] = []; private marks = new Map<Neighbour, { pin: Pin; el: HTMLElement; quiet: number }>(); private no = new Set<string>();
  private here: Pin | null = null; private to: THREE.Vector3 | null = null; private edge = document.createElement('div'); private poll = 0; private looked = 0; private held = 0; private shine = 0; private key = '';
  constructor(private life: Life) { this.edge.className = 'edge'; this.edge.innerHTML = art.arrow!; this.edge.hidden = true; }

  /* ---------- What there is to do ---------- */
  get now(): { f: FavourDef; s: FavourStep; i: number } | null { const a = store.get().favour; const f = a && favourOf(a.id); const s = f && f.steps[a.step]; return f && s ? { f, s, i: a.step } : null; }
  /** Favours people have today, a few at a time. */
  static today(): FavourDef[] {
    const s = store.get(); const d = dateOf(); const left = (f: FavourDef): boolean => !s.today.n[`done:${f.id}`] || s.today.date !== d; const by = (a: FavourDef, b: FavourDef): number => hash(d + a.id) - hash(d + b.id);
    // Up to two of the friends she made ask for something too.
    return [...s.pals.flatMap((p) => favourOf(palAsks(p, d)) ?? []).filter(left).sort(by).slice(0, 2), ...open(s.done).filter(left).sort(by).slice(0, MORE)];
  }
  offers(who: string): FavourDef | null { if (store.get().favour || this.no.has(who)) return null; return Errands.today().find((f) => f.who === who) ?? null; }
  start(id: string): void { store.set({ favour: { id, step: 0, n: 0 } }); sfx.sparkle(); this.looked = 0; this.refresh(true); }
  static drop(): void { store.set({ favour: null }); }
  async offer(f: FavourDef, n: Neighbour): Promise<void> {
    if (await this.life.ask(f.id)) { this.start(f.id); n.pose('cheer', 1.2); this.life.fx('heart', n.p, 1); const g = f.steps[0]; if (g?.do === 'talk' && g.gives) this.life.speak(this.life.w.me, [g.gives, 'thumbs'], 1.4); await this.life.pause(1.2); } else { this.no.add(n.id); n.pose('wave', 1.2); this.life.speak(n.p, ['heart'], 1.2); await this.life.pause(1); }
  }
  /** What to say to someone who is part of the favour in progress. `instead` opens something in place of a chat. */
  with(n: Neighbour): { beats: Beat[]; after: (() => void) | null; instead?: true } | null {
    const a = this.now; if (!a) return null; const { s, f } = a;
    if (s.do === 'talk' && s.who === n.id) return { beats: s.beats ?? [], after: () => this.next() };
    if (s.do === 'pose' && s.who === n.id) return { beats: [], after: () => this.life.ui.set({ moods: { want: s.pose as Pose } }), instead: true };
    if (s.do === 'photo' && s.who === n.id) return { beats: [], after: () => this.life.camera(n.id), instead: true };
    if (f.who === n.id) return { beats: [`t idle ${'pic' in s ? s.pic : s.gets ?? f.pic} question`, 'm wave eyes', 't cheer heart'], after: null };
    return null;
  }
  private next(): void {
    const a = this.now; const st = store.get().favour; if (!a || !st) return; const n = a.s.do === 'talk' || a.s.do === 'pose' ? this.life.find(a.s.who) : undefined; this.looked = 0;
    if (a.i + 1 < a.f.steps.length) { store.set({ favour: { id: st.id, step: a.i + 1, n: 0 } }); sfx.sparkle(); const g = a.s.do === 'talk' ? a.s.gets : 'pic' in a.s ? a.s.pic : null; if (g) this.life.ui.toast([g, 'check']); this.refresh(true); return; }
    const again = !store.once(`favour:${a.f.id}`); store.set({ favour: null }); this.life.bump('favour'); this.life.bump(`done:${a.f.id}`); store.earn(again ? Math.round(a.f.coins / 2) : a.f.coins, again ? 0 : 1); sfx.star();
    this.life.ui.toast([a.f.pic, 'heart'], again ? Math.round(a.f.coins / 2) : a.f.coins, again ? 0 : 1, true);
    if (n) this.life.befriend(n, FAVOUR_POINTS); if (n?.id !== a.f.who) { const s = store.get(); store.set({ friends: { ...s.friends, [a.f.who]: (s.friends[a.f.who] ?? 0) + FAVOUR_POINTS } }); }
    this.refresh(true);
  }
  shot(who: string[]): void { const a = this.now; if (a?.s.do === 'photo' && (a.s.who ? who.includes(a.s.who) : a.s.place === this.life.place.def.id)) this.next(); }

  /* ---------- In the world ---------- */
  enter(p: Place): void { p.on('favour:pick', (t) => this.pick(t.id)); this.no.clear(); this.key = ''; this.looked = 0; this.life.w.pins.root.append(this.edge); this.refresh(true); }
  leave(): void { for (const t of this.things) drop(t.o); this.things = []; this.marks.clear(); this.here = null; this.to = null; this.edge.hidden = true; }
  /** A round picture over someone who needs a hand. Bubbles push it aside for a moment. */
  mark(n: Neighbour): void {
    this.unmark(n); const f = this.offers(n.id); if (!f) return; const el = document.createElement('button'); el.className = 'spot wants'; el.setAttribute('aria-label', `Help ${n.def.name}`); el.innerHTML = `<span>${art[f.pic] ?? ''}</span>`; el.onclick = () => this.life.meet(n);
    const at = new THREE.Vector3(); this.marks.set(n, { el, quiet: 0, pin: this.life.w.pins.add(el, () => at.set(n.p.x, n.p.doll.group.position.y + 1.8, n.p.z), 8) });
  }
  unmark(n: Neighbour): void { const m = this.marks.get(n); if (m) { this.life.w.pins.remove(m.pin); this.marks.delete(n); } }
  hush(n: Neighbour, secs: number): void { const m = this.marks.get(n); if (m) m.quiet = secs; }
  private pick(id: string): void {
    const t = this.things.find((x) => x.id === id); const a = this.now; const st = store.get().favour; if (!t || !a || a.s.do !== 'find' || !st) return;
    drop(t.o); this.life.place.untap(id); this.things.splice(this.things.indexOf(t), 1); sfx.pick(); this.life.w.me.act('cheer', 1.2); this.life.speak(this.life.w.me, [a.s.pic, 'star'], 1.4); this.looked = 0;
    const got = this.things.length ? a.s.n - this.things.length : a.s.n; store.set({ favour: { ...st, n: got } }); if (got >= a.s.n) this.next();
  }
  private place(): void {
    for (const t of this.things) { drop(t.o); this.life.place.untap(t.id); } this.things = []; const a = this.now; const { def, grid } = this.life.place; if (a?.s.do !== 'find' || a.s.place !== def.id) return;
    const s = a.s; const start = def.arrive.start!.at; const [x0, z0, x1, z1] = def.area; const spots: Spot2[] = []; const street = def.kind === 'street';
    for (let i = 0; i < 400 && spots.length < s.n; i++) {
      const r = (k: string): number => (hash(`${a.f.id}${k}${i}`) % 1000) / 1000; const at: Spot2 = [x0 + 0.6 + r('x') * (x1 - x0 - 1.2), z0 + 0.4 + r('z') * (z1 - z0 - 0.8)]; const wide = street ? 3.2 : 1.1;
      if (i < 300 && (Math.hypot(at[0] - start[0], at[1] - start[1]) < wide || spots.some((q) => Math.hypot(q[0] - at[0], q[1] - at[1]) < wide))) continue;
      if (grid.free(...at) && this.life.clearOf(...at) && reach(grid, start, at)) spots.push(at);
    }
    spots.slice(store.get().favour?.n ?? 0).forEach((at, i) => {
      const o = bit(s.bit); o.position.set(at[0], 0.1, at[1]); o.rotation.y = i * 1.9 + 0.5; this.life.w.scene.add(o); const id = `find:${i}`; this.things.push({ o, id, x: at[0], z: at[1], n: i });
      this.life.place.tap({ id, label: 'Pick up', icon: s.pic, at: [at[0], 0, at[1]], box: [0.7, 0.6, 0.7], stand: at, act: 'favour:pick' });
    });
  }
  /** Bring marks and things to find in line with the save. */
  private refresh(force = false): void {
    const f = store.get().favour; const key = `${f?.id}:${f?.step}:${store.get().done.length}`; if (!force && key === this.key) return; this.key = key; this.place(); for (const n of this.life.here) this.mark(n);
    if (this.here) { this.life.w.pins.remove(this.here); this.here = null; } this.to = null; this.life.ui.set({ map: false });
  }
  /** The point to show the way to, or null. "map" when the map is the only way. */
  private target(): THREE.Vector3 | 'map' | null {
    const a = this.now; if (!a) return null; const { s } = a; const def = this.life.place.def;
    if (s.do === 'wear') return null;
    const who = s.do === 'find' ? null : s.who; const n = who ? this.life.find(who) : undefined; if (n) return v.set(n.p.x, n.p.doll.group.position.y + (this.looked > 3 && n.far(this.life.w.me.x, this.life.w.me.z) < 1.5 ? 2.1 : 1.85), n.p.z);
    const st = store.get(); const to = stepPlace(s, town(st)); if (!to) return null;
    if (to === def.id) {
      if (s.do === 'find' && this.looked > 25) { const me = this.life.w.me; const t = [...this.things].sort((p, q) => Math.hypot(p.x - me.x, p.z - me.z) - Math.hypot(q.x - me.x, q.z - me.z))[0]; if (t) return v.set(t.x, 1.25, t.z); } return null;
    }
    const door = (go: string): THREE.Vector3 | null => { const t = def.taps.find((x) => x.act === `go:${go}` || x.act.startsWith(`go:${go}.`)); return t ? v.set(t.at[0], t.at[1] + t.box[1] + (t.icon ? 0.75 : 0.2), t.at[2]) : null; };
    return door(to) ?? (def.id === 'street' ? 'map' : door('street')) ?? 'map';
  }
  tick(dt: number, t: number): void {
    const { w } = this.life; const { me } = w; this.looked += w.busy ? 0 : dt;
    if ((this.poll -= dt) <= 0) { this.poll = 0.4; this.refresh(); const a = this.now; if (a?.s.do === 'wear' && colours(store.me.outfit).includes(a.s.col)) this.next(); }
    for (const [n, m] of this.marks) { m.quiet -= dt; m.el.classList.toggle('hush', m.quiet > 0 || n.held); }
    for (const x of this.things) { x.o.position.y = 0.1 + Math.abs(Math.sin(t * 2 + x.n)) * 0.09; x.o.rotation.y += dt * 0.9; }
    if (this.things.length && (this.shine -= dt) <= 0) { this.shine = 2.2; for (const x of this.things) this.life.fx('flash', new THREE.Vector3(x.x, 0.35, x.z), 0.8, 12); }
    const a = this.now;
    if (a?.s.do === 'pose') {
      const n = this.life.find(a.s.who); const close = !!n && n.far(me.x, me.z) < 2.4; if (close && !w.busy && !me.walking && !this.life.ui.get().moods && me.doll.pose === 'idle') this.life.ui.set({ moods: { want: a.s.pose as Pose } });
      this.held = close && me.doll.pose === a.s.pose ? this.held + dt : 0; if (n && this.held > 1.1) { this.held = 0; n.join('cheer', 1.8); this.life.speak(n.p, ['wow', 'heart'], 1.8); this.life.fx('star', n.p); this.next(); }
    }
    const to = w.busy ? null : this.target(); this.life.ui.set({ map: to === 'map' }); this.to = to instanceof THREE.Vector3 ? (this.to ?? new THREE.Vector3()).copy(to) : null;
    if (this.to && !this.here) { const el = document.createElement('div'); el.className = 'here'; el.innerHTML = `<span>${art.down}</span>`; const at = this.to; this.here = w.pins.add(el, () => this.to ?? at); } if (!this.to && this.here) { w.pins.remove(this.here); this.here = null; }
    this.point();
  }
  /** An arrow at the side of the screen while the goal is out of view. */
  guide: THREE.Vector3 | null = null;
  private point(): void {
    const e = this.edge; const to = this.to ?? this.guide; if (!to || this.life.w.busy) { e.hidden = true; return; } const { w } = this.life; const c = w.stage.canvas; const p = v.copy(to).project(w.cam); const off = Math.abs(p.x) > 0.96 || Math.abs(p.y) > 0.96 || p.z > 1; e.hidden = !off; if (!off) return;
    let x = p.x; let y = p.y; if (p.z > 1) { x = -x; y = -y; } const a = Math.atan2(-y * c.clientHeight, x * c.clientWidth); const k = 1 / Math.max(Math.abs(x) / 0.84, Math.abs(y) / 0.6); e.style.transform = `translate(${(x * k + 1) / 2 * c.clientWidth}px,${(1 - y * k) / 2 * c.clientHeight}px) rotate(${a}rad)`;
  }
}
