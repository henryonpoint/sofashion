import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { ART_COST, artItem, freeSlot, withPainting } from '../../game/painting';
import type { Part } from '../../game/types';
import { store } from '../../store';
import { cutout } from '../../view/cutout';
import type { Pose } from '../../view/doll';
import { EH, EW, keepable } from '../../view/easel';
import { paintingsFrom } from '../../view/paintings';
import { sendHome } from '../deliver';
import type { Person } from '../person';
import { Ctl, type shopkit } from '../shopkit';
import type { World } from '../world';
import { Dabs, scene, sitter, STYLES, VIEWS } from './dabs';

export const POSES: readonly Pose[] = ['idle', 'wave', 'laugh', 'model']; export const FRAME = [['#c99a62', '#e2bd8a'], ['#d9a33f', '#f4d27c'], ['#fbf7ef', '#e2d8c6'], ['#2c2833', '#5a5466'], ['#e9849c', '#f7bcc8'], ['#2f6fb8', '#7fb0e4']] as const;
export interface EaselState { kind: 'portrait' | 'view'; phase: 'pick' | 'paint' | 'frame' | 'over' | 'done'; pose: number; style: number; view: number; frame: number; /** How far the picture is, 0 to 1, in steps. */ far: number; full: boolean; home: boolean }
export interface EaselCtl { s: Ctl<EaselState>; pick(q: Partial<Pick<EaselState, 'pose' | 'style' | 'view'>>): void; start(): void; toFrame(): void; frame(n: number): void; back(): void; again(): void; cost(): number; take(slot?: number): boolean; stop(): void }
export interface Spot { at: readonly [number, number]; ry: number; her: readonly [number, number]; face: number; look: NonNullable<World['focus']> }
const W = 0.66; const H = 0.825;

/** An easel in the square: `portrait`, where a painter paints her, or `view`, where she paints the city with a finger. */
export function easel(w: World, k: ReturnType<typeof shopkit>, kind: EaselState['kind'], o: Spot, others: () => (Person | null)[]): { open(): void; busy(): boolean; tick(dt: number): void } {
  paintingsFrom(() => store.get().paintings); const { fx } = k; const cv = k.canvas(EW, EH); const stand = new THREE.Group(); stand.position.set(o.at[0], 1.215, o.at[1]); stand.rotation.set(-0.06, o.ry * Math.PI / 180, 0, 'YXZ'); k.keep(stand); const board = k.sheet(cv, W, H); board.position.z = 0.105; stand.add(board); k.make([{ s: 'box', d: [W, H, 0.02], p: [0, -H / 2, 0.092], c: '#efe4cc', r: 0 }], stand);
  const s = new Ctl<EaselState>({ kind, phase: 'pick', pose: 0, style: 0, view: 0, frame: 1, far: 0, full: false, home: false }); const [ID, key] = kind === 'portrait' ? ['portrait', 'fr:portrait'] : ['view', 'fr:view']; const spot = new THREE.Vector3(o.at[0], 1.5, o.at[1] + 0.3);
  let d = new Dabs(cv.x, scene(kind === 'portrait' ? 'church' : 'tower')); d.start('color'); let ready = false; let border: THREE.Group | null = null; let grow = 1; let last: [number, number] | null = null; let hiss = 0; let wet = false;
  const edge = (n: number): void => { k.drop(border); const [a, b] = FRAME[n]!; const t = 0.06; const P: Part[] = []; for (const q of [-1, 1]) { P.push({ s: 'box', d: [t, H + t * 2, 0.045], p: [q * (W + t) / 2, -(H + t * 2) / 2, 0], c: a, r: 0.01, f: 'woody' }, { s: 'box', d: [0.012, H, 0.01], p: [q * (W / 2 - 0.002), -H / 2, 0.024], c: b }, { s: 'box', d: [W, t, 0.045], p: [0, q * (H + t) / 2 - t / 2, 0], c: a, r: 0.01, f: 'woody' }, { s: 'box', d: [W, 0.012, 0.01], p: [0, q * (H / 2 - 0.002) - 0.006, 0.024], c: b }); } border = k.make(P, stand); border.position.z = 0.115; grow = 0; };
  const bare = (): void => { k.drop(border); border = null; }; const hung = (item: string): boolean => Object.values(store.get().rooms).some((r) => r.items.some((i) => i.item === item || i.pack?.some((q) => q.item === item)));
  /** The picture to be: herself as she stands there, or one of the views. */
  const model = (): void => { const st = s.get(); d = new Dabs(cv.x, kind === 'view' ? scene(VIEWS[st.view]!) : sitter(cutout(w.stage, w.me.doll, { pose: POSES[st.pose]!, turn: -10, at: 0.8, w: EW, h: EH, tall: 1.3, mid: 1.06 }))); d.start(STYLES[st.style]!, kind === 'view' ? 0.2 : 0.1); cv.redraw(); };
  const hit = (q: Parameters<typeof w.aim>[0]): [number, number] | null => { const uv = w.aim(q).intersectObject(board)[0]?.uv; return uv ? [uv.x * EW, (1 - uv.y) * EH] : null; };
  const near = (): void => { w.me.put([...o.her], o.face); w.focus = { ...o.look, at: o.look.at.clone() }; }; const wide = (): void => { w.focus = { ...o.look, at: o.look.at.clone(), ease: 4 }; };
  const close = (): void => { w.focus = { at: new THREE.Vector3(o.at[0], 1.23, o.at[1]), tall: 1.16, wide: 0.92, pitch: 4, ease: 4 }; };
  const strike = (): void => { if (kind === 'portrait') { w.me.doll.pose = POSES[s.get().pose]!; } };
  const ctl: EaselCtl = {
    s, cost: () => (store.get().free || !store.get().done.includes(key) ? 0 : ART_COST), pick: (q) => { s.set(q); sfx.tap(); if (kind === 'portrait') strike(); else { model(); } },
    start: () => { model(); s.set({ phase: 'paint', far: 0 }); sfx.pop(); if (kind === 'view') close(); else strike(); },
    toFrame: () => { last = null; if (kind === 'portrait') while (!d.auto(400)); cv.redraw(); edge(s.get().frame); s.set({ phase: 'frame', full: false }); sfx.star(); fx.burst(spot, { n: 26, up: 2, out: 1.4, secs: 1.5 }); w.me.act('cheer', 1.6); for (const q of others()) if (q) w.say(q, ['s-wow', 'heart']); if (kind === 'view') close(); else wide(); },
    frame: (n) => { s.set({ frame: n }); edge(n); sfx.snap(); }, back: () => { s.set({ phase: 'frame' }); sfx.tap(); }, again: () => { bare(); s.set({ phase: 'pick', far: 0, full: false }); if (kind === 'view') model(); near(); strike(); sfx.tap(); },
    take: (over) => {
      const c = ctl.cost(); if (store.get().coins < c) { sfx.nope(); return false; } const slot = over ?? freeSlot(store.get().paintings); if (slot < 0) { s.set({ phase: 'over' }); sfx.tap(); return true; } const pic = keepable(cv.c); if (!pic) { sfx.nope(); return false; }
      if (c) store.set({ coins: store.get().coins - c }); store.set({ paintings: withPainting(store.get().paintings, slot, pic) }); if (store.once(key)) store.earn(10, 1); const item = artItem(slot); const there = hung(item); s.set({ phase: 'done', home: there }); if (!there) void sendHome(item, s.get().frame).then((ok) => { if (!ok) s.set({ full: true }); });
      sfx.applause(); fx.burst(spot, { n: 44, up: 2.8, out: 1.8, secs: 1.8 }); wide(); w.me.put([...o.her], o.face); w.me.act('cheer', 2.4); for (const q of others()) if (q) { q.act('cheer', 2); w.say(q, ['s-mx-frame', 'heart']); } return true;
    },
    stop: () => { if (!k.end(ID)) return; last = null; bare(); s.set({ phase: 'pick', full: false }); w.me.doll.pose = 'idle'; for (const q of others()) if (q?.doll.pose === 'work') q.doll.pose = 'idle'; },
  };
  return {
    busy: () => k.busy() === ID,
    open: () => {
      k.begin(ID); ready = true; bare(); s.set({ phase: 'pick', far: 0, full: false }); if (kind === 'view') model(); near(); strike(); w.sheet('fr-easel', ctl);
      const rub = (q: Parameters<typeof w.aim>[0], fresh: boolean): void => { if (s.get().phase !== 'paint') { last = null; return; } const a = hit(q); if (a) { d.rub(fresh || !last ? a : last, a); wet = true; } last = a; };
      w.grab = { down: (q) => { rub(q, true); return true; }, drag: (q) => rub(q, false), up: () => { last = null; }, tap: () => { last = null; return true; } };
    },
    tick: (dt) => {
      if (!ready) { if (d.auto(kind === 'portrait' ? 140 : 90, kind === 'portrait' ? 5200 : 2600)) ready = true; cv.redraw(); } if (grow < 1 && border) { grow = Math.min(1, grow + dt * 3.4); border.scale.setScalar(1 + (1 - grow) ** 2 * 0.35); } if (k.busy() !== ID) return; const st = s.get();
      if (st.phase === 'paint' && kind === 'portrait') { const end = d.auto(Math.max(1, Math.round(dt * 720))); wet = true; const q = others()[0]; if (q && q.doll.pose !== 'work') q.act('work', 1.2); hiss -= dt; if (hiss < 0) { hiss = 0.17 + Math.random() * 0.12; tone(300 + Math.random() * 200, 240, 0.08, 0.014, 'triangle'); } const far = Math.min(1, st.far + dt / 8.6); if (Math.floor(far * 40) !== Math.floor(st.far * 40)) s.set({ far }); else st.far = far; if (end) ctl.toFrame(); }
      if (st.phase === 'paint' && kind === 'view' && last) { hiss -= dt; if (hiss < 0) { hiss = 0.11; tone(320 + d.full * 300 + Math.random() * 120, 280, 0.08, 0.018, 'triangle'); } if (w.me.doll.pose === 'idle') w.me.act('work', 0.6); const far = Math.round(d.full * 40) / 40; if (far !== st.far) { if (st.far < 0.9 && far >= 0.9) { sfx.sparkle(); fx.burst(spot, { n: 18, up: 1.4, out: 1 }); } s.set({ far }); } } if (wet) { wet = false; cv.redraw(); }
    },
  };
}
