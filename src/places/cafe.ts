import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { BONUS, CUSTOMERS, cupParts, EMPTY, makeOrders, matchOrder, mood, nextStep, priceOf, TIP, treatParts, whatsNew, type Match, type Order, type Step } from '../game/cafe';
import { surprise } from '../game/closet';
import { someGuy } from '../game/guys';
import { randomLook, START, type Look } from '../game/look';
import { CLOTHES, START_OUTFIT, type Outfit } from '../game/outfit';
import type { Spot2, TapDef, Vec3 } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import { cupArt, treatArt } from '../ui/art/cafe';
import { buildProp } from '../view/build';
import { Puffs } from '../view/bits';
import { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

/** What the menu panel is given. */
export interface MenuCtl { order(o: Order): void }
export interface ShiftState { phase: 'coming' | 'order' | 'react' | 'done'; made: Order; want: Order | null; step: Step | null; n: number; moods: ('love' | 'giggle' | 'silly')[]; visit: number }
/** What the shift panel is given: the state to show and the things she can do. */
export interface ShiftCtl { get(): ShiftState; sub(f: () => void): () => void; pick(step: Step, id: string, col?: number): void; serve(): void; again(): void; stop(): void }

const DESK: Vec3 = [0.42, 0.957, -2.42]; const MINE: Spot2 = [-0.12, -2.55]; const GUEST: Spot2 = [1.14, -2.25]; const LINE: Spot2 = [1.95, -1.85]; const DOOR: Spot2 = [3.7, -2.8]; const SCALE = 1.25;
const pic = (inner: string): string => `<svg viewBox="0 0 32 32" aria-hidden="true">${inner}</svg>`;
const drop = (o: THREE.Object3D): void => { o.removeFromParent(); o.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); };

/** One order as real things: the cup, what is in it, and the treat. The bottom is at the origin. */
class Tray {
  readonly root = new THREE.Group(); private cup: THREE.Group | null = null; private plate: THREE.Group | null = null; made: Order = { ...EMPTY };
  constructor(private at: { cup: Vec3; plate: Vec3 }) {}
  part(g: string): THREE.Object3D[] { return this.cup?.children.filter((c) => c.userData.g === g) ?? []; }
  set(o: Order): void {
    const m = this.made; if (o.size && (o.size !== m.size || o.drink !== m.drink || o.top !== m.top)) { if (this.cup) drop(this.cup); this.cup = buildProp({ parts: cupParts(o) }); this.cup.position.set(...this.at.cup); this.cup.rotation.y = -0.5; this.root.add(this.cup); }
    if (!o.size && this.cup) { drop(this.cup); this.cup = null; }
    if (o.treat !== m.treat || o.col !== m.col) { if (this.plate) drop(this.plate); this.plate = null; if (o.treat && o.treat !== 'none') { this.plate = buildProp({ parts: treatParts(o.treat, o.col) }); this.plate.position.set(...this.at.plate); this.root.add(this.plate); } }
    this.made = { ...o };
  }
  get cupTop(): THREE.Object3D | null { return this.cup; }
  get plateTop(): THREE.Object3D | null { return this.plate; }
  clear(): void { this.set({ ...EMPTY }); }
}

const code: PlaceCode = async (w, p) => {
  let gone = false; const puffs = new Puffs(); w.scene.add(puffs.group); const jobs: { left: number; all: number; f: ((k: number) => void) | null; end: () => void }[] = [];
  /** Waits, or plays something from 0 to 1. Both simply stop when she leaves the café. */
  const play = (secs: number, f: ((k: number) => void) | null = null): Promise<void> => new Promise((end) => { jobs.push({ left: secs, all: secs, f, end }); });
  p.each((dt) => { puffs.update(dt); for (const j of [...jobs]) { j.left -= dt; j.f?.(Math.min(1, 1 - j.left / j.all)); if (j.left <= 0) { jobs.splice(jobs.indexOf(j), 1); j.end(); } } });
  const hop = (o: THREE.Object3D | null, y0 = o?.position.y ?? 0): Promise<void> => (o ? play(0.32, (k) => { o.position.y = y0 + Math.sin(k * Math.PI) * 0.07 * (1 - k * 0.4); const s = 1 + Math.sin(k * Math.PI * 2) * 0.12 * (1 - k); o.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); }) : Promise.resolve());

  // The barista and a regular reading by the window are always here.
  const people = (seed: number): Look => { const l = randomLook(START); return { ...l, skin: seed % 14, mouth: [0, 1, 5, 6][seed % 4]!, eye: [0, 1, 2, 5, 8][seed % 5]!, fade: 0 }; };
  const clothes = (style?: string): ReturnType<typeof surprise> => surprise(CLOTHES, { season: store.get().season, ...(style ? { style } : {}) });
  const anyone = (): { look: Look; outfit: Outfit } => (Math.random() < 0.45 ? someGuy(store.get().season) : { look: people(Math.floor(Math.random() * 14)), outfit: clothes() });
  const barista = w.add(await Person.make({ ...START, skin: 7, hair: 8, tex: 2, hairCol: 2, eye: 8, mouth: 0, fringe: 2, brow: 2, blush: 3 }, { top: { id: 'star-hoodie', col: 3 }, bottom: { id: 'cuffed-jeans', col: 1 }, shoes: { id: 'high-tops', col: 3 } }, 'barista'));
  if (gone) return; barista.put([-0.75, -2.6], 10);
  const guest = anyone(); const reader = w.add(await Person.make(guest.look, guest.outfit, 'reader')); if (gone) return; reader.put([3.83, 0.05]); reader.sit([3.83, 0.46, 0.05], -90); p.untap('t0b');
  // Their shadows would hardly show, behind the counter and at the table, and cost as much as they do.
  for (const q of [barista, reader]) q.doll.group.traverse((o) => { o.castShadow = false; });
  const nook = new Tray({ cup: [0, 0, 0], plate: [0, 0, 0.26] }); nook.root.position.set(3.33, 0.767, -0.05); nook.set({ size: 'm', drink: 'ube', top: 'cream', treat: 'cookie', col: 0 }); w.scene.add(nook.root);

  // Her own things.
  const desk = new Tray({ cup: [0, 0, 0], plate: [-0.2, 0, 0.17] }); desk.root.position.set(...DESK); desk.root.scale.setScalar(SCALE); w.scene.add(desk.root);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 1, 10).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' })); stream.visible = false; w.scene.add(stream);
  let held: { o: Order; g: THREE.Group; left: number; next: number } | null = null;
  const letGo = (): void => { if (held) { w.me.doll.give(null); drop(held.g); held = null; } };
  const pose = (at: Person, name: 'hold' | 'sit'): void => { if ((at.doll as { seated?: boolean }).seated) at.doll.pose = name; };
  p.leave(() => { gone = true; letGo(); drop(desk.root); drop(nook.root); drop(stream); (stream.material as THREE.Material).dispose(); puffs.dispose(); });

  const closeUp = (): void => { w.focus = { at: new THREE.Vector3(0.52, 1.18, -2.3), tall: 2.35, wide: 2.05, pitch: 14 }; };
  /** Fill the cup on the counter under the golden tap. */
  const pour = async (o: Order): Promise<void> => {
    desk.set({ ...o, top: '' }); const fill = desk.part('fill'); const cup = desk.cupTop; if (!cup) return; for (const m of fill) m.scale.y = 0.02;
    stream.visible = true; (stream.material as THREE.MeshBasicMaterial).color.copy(new THREE.Color(art[`drink-${o.drink}`]?.match(/fill="(#[0-9a-f]{6})"\/><rect/)?.[1] ?? '#ffffff')); stream.position.set(DESK[0], DESK[1] + 0.02, DESK[2]); stream.scale.set(1, 0.36, 1); sfx.steam();
    await play(0.85, (k) => { for (const m of fill) m.scale.y = Math.max(0.02, k); }); stream.visible = false; for (const m of fill) m.scale.y = 1; sfx.splash(); puffs.add('steam', DESK[0], DESK[1] + 0.35, DESK[2], 5, 0.09); await hop(cup, 0);
  };
  const finish = async (o: Order): Promise<void> => { desk.set({ ...desk.made, top: o.top }); const t = desk.part('top'); if (o.top && o.top !== 'none') { for (const m of t) m.position.y = 0.3; await play(0.22, (k) => { for (const m of t) m.position.y = 0.3 * (1 - k * k); }); sfx.pop(); puffs.add('star', DESK[0], DESK[1] + 0.4, DESK[2], 3, 0.06); await hop(desk.cupTop, 0); } };

  /* ---------- Ordering ---------- */
  const carry = (o: Order): void => {
    letGo(); const t = new Tray({ cup: [o.treat && o.treat !== 'none' && o.drink ? -0.075 : 0, 0.012, 0], plate: [o.drink ? 0.1 : 0, 0.012, 0.02] }); t.set(o.drink ? { ...o, size: o.size || 'm' } : { ...o, size: '' });
    const g = new THREE.Group(); if (o.drink && o.treat && o.treat !== 'none') { const tray = buildProp({ parts: [{ s: 'cyl', d: [0.2, 0.016, 0.21], r: 0.007, c: 'gold' }, { s: 'cyl', d: [0.185, 0.008], p: [0, 0.01, 0], c: 'cream' }] }); g.add(tray); }
    g.add(t.root); g.position.set(0, o.drink && !(o.treat && o.treat !== 'none') ? -0.07 : 0, 0.02); w.me.doll.give(g); held = { o, g, left: 6, next: 1.4 };
  };
  /** Walk somewhere. A walk that gets cut short still ends there, so nobody is ever left waiting. */
  const walk = async (q: Person, to: Spot2): Promise<void> => { let there = false; await Promise.race([new Promise<void>((r) => q.go(p.grid, to, () => { there = true; r(); })), play(7)]); if (!there && p.people.includes(q)) q.put(to, q.ry * 180 / Math.PI); };
  const make = async (o: Order): Promise<void> => {
    asking = 0; await play(0.05); w.busy = true; w.hidePins(true); closeUp(); w.me.put(GUEST, -70); const price = store.get().free ? 0 : priceOf(o);
    if (price) { if (store.get().coins >= price) { store.set({ coins: store.get().coins - price }); sfx.coin(); } else w.say(barista, ['heart']); }
    const pics: string[] = []; if (o.drink) { art['cafe-cup'] = pic(cupArt({ ...o, size: o.size || 'm' })); pics.push('cafe-cup'); } if (o.treat && o.treat !== 'none') { art['cafe-treat'] = pic(treatArt(o.treat, o.col)); pics.push('cafe-treat'); } w.say(w.me, pics, 2); await play(0.7);
    w.say(barista, ['heart'], 1.2); await play(0.3);
    if (o.drink) {
      await walk(barista, [-0.4, -2.6]); barista.faceAngle(-120); await play(0.2); barista.act('work', 1.5); sfx.steam(); puffs.add('steam', -1.1, 1.25, -3.05, 8, 0.12); await play(1.2);
      await walk(barista, MINE); barista.faceAngle(70); desk.set({ ...EMPTY, size: o.size || 'm' }); sfx.drop(); await hop(desk.cupTop, 0); barista.act('work', 2.4); await pour({ ...o, size: o.size || 'm', treat: '' }); await finish(o);
    } else { await walk(barista, MINE); barista.faceAngle(70); }
    if (o.treat && o.treat !== 'none') { desk.set({ ...desk.made, treat: o.treat, col: o.col }); sfx.pop(); await hop(desk.plateTop, 0); }
    barista.act('wave', 1.4); sfx.ding(); puffs.add('heart', DESK[0], DESK[1] + 0.35, DESK[2], 4, 0.08); await play(0.7);
    desk.clear(); carry(o); w.me.act('hold', 0.9); await play(0.6); w.focus = null; w.busy = false; w.hidePins(false); w.say(w.me, ['seat', 'heart'], 3);
    barista.go(p.grid, [-0.75, -2.6], () => barista.faceAngle(10));
  };
  p.on('order', () => { if (barista.walking) barista.halt(); barista.go(p.grid, MINE, () => barista.faceAngle(70)); w.say(barista, ['cafemenu'], 60); closeUp(); asking = 1; w.sheet('cafemenu', { order: (o) => { void make(o); } } satisfies MenuCtl); });
  // The menu can also be closed without ordering.
  let asking = 0;
  p.each(() => { if (asking && w.busy) asking = 2; if (asking === 2 && !w.busy) { asking = 0; w.focus = null; w.say(barista, ['heart'], 1); barista.go(p.grid, [-0.75, -2.6], () => barista.faceAngle(10)); } });

  /* ---------- Sitting and sipping ---------- */
  p.each((dt, t) => {
    const g = w.me.doll.group.position;
    if (held && w.me.sitting && !w.busy) {
      held.next -= dt; const h = held; const a = w.me.ry; const hx = g.x + Math.sin(a) * 0.24; const hz = g.z + Math.cos(a) * 0.24;
      if (h.next < 0) {
        h.next = 1.9; h.left--; pose(w.me, 'hold'); const cup = !!h.o.drink; (cup ? sfx.splash : sfx.tap)(); if (cup) puffs.add('steam', hx, g.y + 0.5, hz, 3, 0.07); puffs.add('heart', g.x, g.y + 1.05, g.z + 0.15, 2, 0.09);
        h.g.traverse((m) => { if (m.userData.g === 'fill') m.scale.y = Math.max(0.05, h.left / 6); if (m.userData.g === 'top' && h.left < 4) m.visible = false; });
        if (h.left === 3) w.say(w.me, ['yum'], 1.8);
        if (h.left <= 0) { letGo(); pose(w.me, 'sit'); sfx.sparkle(); w.say(w.me, ['yum', 'heart'], 2.4); puffs.add('star', g.x, g.y + 0.8, g.z + 0.1, 6, 0.08); if (store.once('cafe-first-cup')) { store.earn(0, 1); sfx.star(); } }
      } else if (h.next < 0.9) pose(w.me, 'sit');
    }
    if (Math.random() < dt * 0.35) puffs.add('steam', 3.33, 1.0, -0.05, 1, 0.05); if (Math.random() < dt * 0.4) puffs.add('steam', -1.05, 1.5, -3.2, 1, 0.08);
    const r = p.built.props.get('radio'); if (r) { const on = t < tune; r.rotation.z = on ? Math.sin(t * 14) * 0.05 : 0; r.scale.y = on ? 1 + Math.sin(t * 14) * 0.03 : 1; if (on && Math.random() < dt * 4) puffs.add('dot', -3, 1.35, 1.5, 1, 0.06, ['#ff5a92', '#9a72e8', '#3fbf9a']); }
  });
  let tune = 0;

  // The button over a seat goes away while she sits on it.
  let mine: TapDef | null = null;
  p.each(() => {
    if (w.me.sitting && !mine) { const g = w.me.doll.group.position; mine = p.def.taps.find((t) => t.seat && Math.hypot(t.seat.p[0] - g.x, t.seat.p[2] - g.z) < 0.1) ?? null; if (mine) p.untap(mine.id); } else if (!w.me.sitting && mine) { p.tap(mine); mine = null; }
  });

  /* ---------- Little surprises ---------- */
  p.on('bell', () => { sfx.ding(); const b = p.built.props.get('bell'); if (b) void hop(b, 0.942); barista.act('wave', 1.5); w.say(barista, ['laugh'], 1.5); });
  p.on('peek', () => { sfx.sparkle(); puffs.add('heart', -3.2, 1.5, -1.6, 5, 0.09); w.say(w.me, ['treat-donut', 'heart', 'treat-cake'], 2); });
  p.on('books', () => {
    sfx.pop(); if (store.once('cafe-book')) { sfx.coin(); store.earn(5); puffs.party(-3.5, 1.1, 1.8, 16); w.say(w.me, ['book', 'coin'], 2.4); w.me.act('cheer', 1.6); } else { w.say(w.me, [['book', 'heart'], ['book', 'laugh'], ['book', 'star']][Math.floor(Math.random() * 3)]!, 2.2); w.me.act('laugh', 1.6); }
  });
  p.on('radio', () => { tune = clock + 6; [0, 260, 520, 780, 1300, 1560, 1820, 2080].forEach((ms, i) => setTimeout(() => { if (!gone) (i % 4 === 3 ? sfx.ding : sfx.tap)(); }, ms)); w.me.act('dance', 5.5); barista.act('dance', 5); });
  let clock = 0; p.each((_dt, t) => { clock = t; });

  /* ---------- Working a shift ---------- */
  p.on('shift', () => { void shift(); });
  const visits = (): number => { let n = 0; while (store.did(`cafe-shift-${n + 1}`)) n++; return n; };
  // While she works, the barista takes a break and the reader heads out, which leaves room for a queue.
  const staff = (on: boolean): void => { barista.doll.group.visible = on; reader.doll.group.visible = on; };
  async function shift(): Promise<void> {
    const subs = new Set<() => void>(); let on = true; let s: ShiftState = { phase: 'coming', made: { ...EMPTY }, want: null, step: 'size', n: 0, moods: [], visit: visits() }; const set = (x: Partial<ShiftState>): void => { s = { ...s, ...x }; for (const f of subs) f(); };
    let served: (() => void) | null = null; let more: ((again: boolean) => void) | null = null; let making = Promise.resolve();
    letGo(); w.me.put(MINE, 60); staff(false); closeUp(); const crowd: Person[] = [];
    const stop = (): void => { if (!on) return; on = false; stream.visible = false; desk.clear(); for (const q of crowd) if (p.people.includes(q)) { w.say(q, ['heart'], 0.1); w.remove(q); } if (!gone) { w.focus = null; if (!w.me.sitting) w.me.stand(); staff(true); barista.put([-2.2, -2.6], 10); barista.go(p.grid, [-0.75, -2.6], () => barista.faceAngle(10)); } };
    const ctl: ShiftCtl = {
      get: () => s, sub: (f) => { subs.add(f); return () => subs.delete(f); }, stop, again: () => more?.(true),
      pick: (step, id, col = 0) => {
        if (s.phase !== 'order') return; const m: Order = { ...s.made, [step]: id }; if (step === 'treat') m.col = col; w.me.act('work', 1.1); set({ made: m, step: nextStep(m) ?? step });
        making = making.then(async () => {
          if (!on) return;
          if (step === 'size') { desk.set({ ...m }); sfx.drop(); await hop(desk.cupTop, 0); } else if (step === 'drink' && m.size) { await pour(m); if (m.top) await finish(m); } else if (step === 'top') await finish(m); else { desk.set({ ...desk.made, treat: m.treat, col: m.col }); sfx.pop(); await hop(desk.plateTop, 0); }
        });
      },
      serve: () => { if (s.phase === 'order' && s.made.size && s.made.drink) served?.(); },
    };
    w.sheet('shift', ctl); const make1 = async (): Promise<Person | null> => { const { look: face, outfit } = anyone(); const q = await Person.make(face, outfit).catch(() => Person.make(face, START_OUTFIT)).catch(() => null); if (!q) { if (on) ctl.stop(); return null; } if (!on || gone) { q.doll.dispose(); return null; } crowd.push(w.add(q)); q.pace = 2.5; q.put(DOOR, 0); sfx.door(); return q; };
    const news = whatsNew(s.visit); const fresh = [...news.drinks.map((d) => `drink-${d.id}`), ...news.toppings.map((t) => { const k = `cafe-top-${t.id}`; art[k] = pic(cupArt({ size: 'm', drink: t.art ? 'mocha' : 'berry', top: t.id })); return k; })].slice(0, 4); if (fresh.length) { sfx.sparkle(); w.say(w.me, fresh, 3.2); }
    for (;;) {
      const orders = makeOrders(s.visit); let next = make1(); set({ phase: 'coming', n: 0, moods: [], made: { ...EMPTY }, want: null, step: 'size' });
      for (let i = 0; i < CUSTOMERS; i++) {
        const q = await next; if (!q || !on) return; const want = orders[i]!; await walk(q, GUEST); if (!on) return; q.faceAngle(-60);
        next = i < CUSTOMERS - 1 ? make1().then((x) => { x?.go(p.grid, LINE, () => x.faceAngle(-70)); return x; }) : Promise.resolve(null);
        const wish = [`cafe-w${i}`, `cafe-t${i}`]; art[wish[0]!] = pic(cupArt(want)); art[wish[1]!] = pic(treatArt(want.treat)); sfx.pop(); const ask = want.treat === 'none' ? [wish[0]!] : wish; w.say(q, ask, 900); q.act('wave', 1);
        set({ phase: 'order', n: i, want, made: { ...EMPTY }, step: 'size' }); await new Promise<void>((r) => { served = r; }); served = null; if (!on) return;
        const m = matchOrder(want, s.made); set({ phase: 'react', moods: [...s.moods, mood(m)] }); await making; if (!on) return; sfx.ding(); w.me.act('wave', 1); w.me.faceAngle(60); await react(q, m, s.made, i); if (!on) return;
        const left = q; const [dx, dz] = DOOR; left.go(p.grid, [dx, dz], () => { if (p.people.includes(left)) { sfx.door(); w.remove(left); } }); set({ phase: 'coming' });
      }
      store.once(`cafe-shift-${Math.min(s.visit + 1, 9)}`); store.earn(BONUS, 1); await play(0.3); if (!on) return; sfx.star(); puffs.party(0.5, 1.5, -2.2, 34); w.me.act('cheer', 2.6); w.say(w.me, ['star', 'coin', 'heart'], 3); set({ phase: 'done', want: null });
      if (!await new Promise<boolean>((r) => { more = r; })) return; more = null; if (!on) return; set({ visit: visits() });
    }
    /** Everyone is delighted in their own way. */
    async function react(q: Person, m: Match, made: Order, i: number): Promise<void> {
      const g = new THREE.Group(); const t = new Tray({ cup: [0, -0.07, 0], plate: [0, 0, 0] }); t.set({ ...made, treat: '' }); g.add(t.root); desk.clear(); q.doll.give(g); const at = q.doll.group.position; const k = mood(m); art['cafe-made'] = pic(cupArt(made));
      const bob = (n: number, h: number, secs: number): Promise<void> => play(secs, (u) => { at.y = Math.abs(Math.sin(u * Math.PI * n)) * h; }); const base = q.ry;
      store.earn(TIP); sfx.coin(); puffs.add('dot', 0.7, 1.25, -1.75, 5, 0.06, ['#ffc94d', '#ffe08a']);
      if (k === 'love') {
        puffs.add('heart', at.x, 1.7, at.z + 0.1, 8, 0.12); w.say(q, ['heart', 'yum', 'heart'], 1.7); sfx.sparkle();
        if (i % 3 === 0) { q.act('cheer', 1.6); await bob(4, 0.09, 1.5); } else if (i % 3 === 1) { q.act('dance', 1.7); await play(1.6); } else { sfx.shuffle(); await play(1.2, (u) => { q.ry = base + u * u * (3 - 2 * u) * Math.PI * 4; }); q.faceAngle(-40); q.act('cheer', 0.8); await play(0.6); }
      } else if (k === 'giggle') {
        q.act('laugh', 1.7); sfx.giggle(); w.say(q, ['cafe-made', 'laugh'], 1.8);
        if (i % 2) await bob(7, 0.035, 1.2); else await play(1.2, (u) => { q.ry = base + Math.sin(u * 22) * 0.12 * (1 - u); }); puffs.add('heart', at.x, 1.7, at.z + 0.1, 3, 0.1); await play(0.5);
      } else {
        w.say(q, ['cafe-made', 'silly'], 1.2); sfx.undo(); await play(0.9, (u) => { q.ry = base + Math.sin(u * 40) * 0.09; }); puffs.party(at.x, 1.5, at.z, 14); sfx.pop(); q.act('laugh', 1.4); sfx.giggle(); w.say(q, ['laugh', 'heart'], 1.3); await bob(3, 0.12, 1.1);
      }
      at.y = 0; q.doll.give(null); drop(g);
    }
  }
};
export default code;
