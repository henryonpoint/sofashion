import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { StopDef } from '../../../game/roads';
import { friendSnack, sips, SNACKS, snackPrice } from '../../../game/stops';
import { store } from '../../../store';
import type { Person } from '../../person';
import type { Look } from '../../../game/look';
import type { Outfit } from '../../../game/outfit';
import type { Spot2 } from '../../../game/types';
import type { Dish } from '../../../view/food';
import type { Company } from '../along';
import type { Driving } from '../index';
import { props } from '../kit';
import { Site } from './kit';

const PINK = '#ff8fb8'; const CREAM = '#fff6ec'; const MINT = '#9fe3cf'; const RED = '#ff5f7e';
/** The snack window: she chooses by picture, it is handed out through the window, and everybody in the car eats. */
export function snack(d: Driving, c: Company, stop: StopDef): void {
  const site = new Site(d, c, stop, [-34, -60]); 
  site.still((m) => {
    m.fade = 0; m.box(23, 0.05, 3.6, 5.5, 0, 0, '#a49cba', { kind: 'road' }); for (const z of [-1.95, 1.75]) m.box(16, 0.12, 0.16, 1, 0, z, CREAM); for (let i = 0; i < 4; i++) { const x = 7 - i * 4.6; m.tri([x - 0.7, 0.07, 0], [x + 0.2, 0.07, 0.42], [x + 0.2, 0.07, -0.42], CREAM).box(0.7, 0.015, 0.22, x + 0.5, 0.055, 0, CREAM); }
    // The house, with an opening in its front (that looks to -z).
    const f = 1.95; const wall = (x: number, ww: number, y: number, h: number): void => { m.box(ww, h, 0.16, x, y, f, CREAM); }; m.box(8.6, 0.12, 4.4, 0, 0, 4, '#e7dcf0'); wall(-2.75, 3.1, 0.1, 3.1); wall(2.75, 3.1, 0.1, 3.1); wall(0, 2.4, 0.1, 0.9); wall(0, 2.4, 2.35, 0.85); m.box(8.6, 3.1, 0.16, 0, 0.1, 6, CREAM).box(0.16, 3.1, 4, -4.22, 0.1, 4, MINT).box(0.16, 3.1, 4, 4.22, 0.1, 4, MINT);
    for (let i = 0; i < 9; i++) for (const q of [0, 1]) m.box(0.34, 0.32, 0.03, -4.1 + i * 0.68 + (i > 3 ? 2.4 : 0) - (i > 3 ? 0.35 : 0) + q * 0.34, 0.16 + q * 0.32, f - 0.09, q ? PINK : RED); m.box(2.6, 0.1, 0.6, 0, 1.0, f - 0.16, PINK).box(2.4, 0.06, 0.14, 0, 2.32, f - 0.08, PINK); for (const x of [-1.25, 1.25]) m.box(0.1, 1.4, 0.2, x, 1, f, PINK);
    // Inside: bright, with a shelf, a shake machine and a grill.
    m.box(8.2, 2.9, 0.05, 0, 0.2, 5.86, '#ffe2ec', { kind: 'glow' }).box(3.6, 0.1, 0.4, 0, 1.75, 5.6, '#c98a5e'); for (let i = 0; i < 7; i++) m.cyl(0.1, 0.13, 0.34, -1.5 + i * 0.5, 1.85, 5.6, [RED, '#ffd45e', MINT, '#c3aaff'][i % 4]!, 8); m.box(3.4, 0.9, 0.7, 0, 0.1, 5.3, '#d8cfe6'); m.box(0.5, 0.75, 0.45, 1.1, 1, 5.3, MINT).cyl(0.14, 0.17, 0.4, 1.1, 1.75, 5.3, PINK, 10).box(1.1, 0.2, 0.5, -0.8, 1, 5.3, '#6b6480');
    m.box(9.2, 0.24, 5, 0, 3.2, 4, PINK, { under: true }).box(8.6, 0.1, 4.4, 0, 3.44, 4, CREAM); for (let i = 0; i < 12; i++) m.box(0.75, 0.05, 1.15, -4.12 + i * 0.75, 2.86, f - 0.62, i % 2 ? CREAM : RED).box(0.75, 0.2, 0.05, -4.12 + i * 0.75, 2.68, f - 1.2, i % 2 ? CREAM : RED);
    for (let i = 0; i < 15; i++) m.ball(0.075, 0.075, 0.075, -4.4 + i * 0.63, 3.52, 1.55, ['#ffe2a0', '#ffb3d1', '#b8f0e0'][i % 3]!, 6, { kind: 'neon' });
    // A giant shake on the roof, and what there is, big on the wall.
    m.cyl(0.62, 0.95, 2.1, -2.7, 3.5, 3.6, '#ff9dc0', 16).cyl(1.02, 1.02, 0.18, -2.7, 5.55, 3.6, CREAM, 16).ball(0.92, 0.75, 0.92, -2.7, 5.7, 3.6, '#fff8f2', 12, { half: true }).ball(0.24, 0.24, 0.24, -2.7, 6.52, 3.6, RED, 9).cyl(0.1, 0.1, 1.9, -2.2, 5.6, 3.6, '#7a6be0', 7); for (const y of [3.9, 4.5]) m.cyl(0.72 + (y - 3.9) * 0.1, 0.74 + (y - 3.9) * 0.1, 0.16, -2.7, y, 3.6, CREAM, 16, { cap: false });
    SNACKS.forEach((s, i) => { const x = i < 3 ? -3.65 + i * 0.88 : 1.9 + (i - 3) * 0.88; m.box(0.8, 0.95, 0.05, x, 1.35, f - 0.1, '#7a6be0').box(0.7, 0.85, 0.02, x, 1.4, f - 0.135, '#fffaf0', { kind: 'pane' }).parts(s.parts, x, 1.5, f - 0.2, 180, 4.2); });
    m.stamp(props.planter(MINT), -3, 0.1, 1.5).stamp(props.planter(MINT), 3, 0.1, 1.5); for (const [x, z] of [[7.6, 4.2], [9, 7.6], [-7.4, 6]] as const) { m.stamp(props.parasol(x < 0 ? RED : x > 8 ? '#c3aaff' : '#ffd45e'), x, 0, z).cyl(0.6, 0.6, 0.08, x, 0.72, z, CREAM, 12); for (const s of [-1, 1]) m.cyl(0.24, 0.24, 0.45, x + s * 0.95, 0, z, PINK, 10); }
  });
  serve(site, { dishes: SNACKS, look: { skin: 9, hair: 4, hairCol: 1, eyeCol: 1 }, outfit: { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'high-tops', col: 1 } }, way: [[12, 0], [6, 0]], out: [[-6, 0], [-9.6, -2.4], [-8.6, -7.6], [-3, -9.2], [6, -7.6], [13, -2.6], [20, -0.6], [24.8, 0]] });
}
/** What a window sells, who stands in it, and how the car gets there and away. */
export interface Counter { dishes: readonly Dish[]; look: Partial<Look>; outfit: Outfit; way: Spot2[]; out: Spot2[]; /** Things nearer than this to the middle are left out of the picture. */ clear?: number }
/** The serving at a window that lies on the south side of the lane: she chooses by picture, it is handed out through the window, and everybody in the car eats. */
export function serve(site: Site, o: Counter): void {
  const { d, c } = site; const { w } = d;
  let cook: { q: Person; o: THREE.Group } | null = null; site.person(o.look, o.outfit, [0.15, 0.18, 2.75], 180, (q, g) => { cook = { q, o: g }; });
  interface Bite { q: Person; o: THREE.Group; k: number; t: number; left: number; id: string } let eats: Bite[] = []; const flying: { o: THREE.Group; from: THREE.Vector3; to: () => THREE.Vector3; t: number; then: () => void }[] = []; const V = new THREE.Vector3(); let busy = false;
  const cookSay = (l: string[], s = 2): void => w.life.speak(site.world(0.15, 2.2, 2.4), l, s); const pose = (p: 'idle' | 'wave' | 'hold' | 'cheer' | 'work'): void => { if (cook) cook.q.doll.pose = p; };
  const clean = (): void => { for (const e of eats) { e.q.doll.give(null); d.g.drop(e.o); e.q.doll.pose = 'sit'; } eats = []; site.free = false; };
  const give = (q: Person, i: number, wait: number): void => {
    const s = o.dishes[i]!; d.g.later(wait, () => {
      if (!site.on) return; pose('hold'); const food = site.part(s.parts, [0.1, 1.25, 2.1]); food.scale.setScalar(1.5); sfx.pick(); const seat = d.car.seats.find((x) => x.who === q); if (!seat) { d.g.drop(food); return; }
      flying.push({ o: food, from: food.position.clone(), to: () => site.root.worldToLocal(seat.on.localToWorld(V.set(seat.p[0], seat.p[1] + 0.62, seat.p[2] + 0.3))), t: 0, then: () => { food.removeFromParent(); food.position.set(0, 0, 0); const old = eats.find((e) => e.q === q); if (old) { q.doll.give(null); d.g.drop(old.o); eats.splice(eats.indexOf(old), 1); } food.scale.setScalar(1.6); q.doll.give(food); q.doll.pose = 'eat'; site.free = true; eats.push({ q, o: food, k: 0, t: 1, left: 6, id: s.id }); sfx.pop(); pose('idle'); } });
    });
  };
  const wide = (): void => site.look({ at: [0.4, site.tall ? 1.7 : 1.35, 0.8], tall: 6.2, wide: 5.4, yaw: -146, pitch: 9, ease: 1.8, clear: o.clear }); const close = (): void => site.look({ at: [0.1, site.tall ? 0.95 : 0.95, 0.1], tall: site.tall ? 4.4 : 2.7, wide: 2.9, yaw: -132, pitch: 11, ease: 1.8, clear: o.clear });
  const order = (i: number): void => {
    if (busy) return; busy = true; site.hud.hide(); const s = o.dishes[i]!; const pay = snackPrice(s, store.get().coins); sfx.pop(); w.say(c.her, [s.pic, 'heart'], 1.6); if (pay) { store.earn(-pay); sfx.coin(); }
    d.g.later(0.9, () => { cookSay(pay || !s.price ? ['thumbs', s.pic] : ['gift', 'heart']); pose('work'); sfx.steam(); }); d.g.later(2.9, () => { if (site.on) close(); }); give(w.me, i, 2.1); c.riders.forEach((r, k) => give(r.q, friendSnack(i, k, o.dishes.length), 3 + k * 0.6)); const more = 3.8 + c.riders.length * 0.6; if (c.pets) d.g.later(more, () => { for (const a of w.pets.mine) { a.sound(); a.act({ pose: 'eat', secs: 2.6 }); } cookSay(['paw', 'heart']); });
    d.g.later(more, () => { busy = false; w.life.bump('snack'); if (site.on) menu(); });
  };
  const menu = (): void => { if (!site.on) return; site.hud.show(o.dishes.map((s, i) => ({ pic: s.pic, label: s.name === 'Milkshake' ? 'Shake' : s.name, tap: () => order(i) })), { pic: 'go-out', label: 'Drive on', tap: () => { if (busy) return; busy = true; sfx.pop(); wide(); pose('wave'); cookSay(['hand', 'heart']); clean(); site.end([...o.out], () => { busy = false; }); } }); };
  site.enter = () => {
    site.begin(); wide();
    site.drive([...o.way, [d.car.seats[0]!.p[2], 0]], 5, () => { pose('wave'); cookSay(['hand', 'question'], 2.4); sfx.ding(); menu(); });
  };
  d.also((dt) => {
    if (cook) cook.o.position.y = 0.18; if (!site.on) return;
    for (const f of [...flying]) { f.t += dt * 1.5; const k = Math.min(1, f.t); const e = k * k * (3 - 2 * k); f.o.position.lerpVectors(f.from, f.to(), e); f.o.position.y += Math.sin(e * Math.PI) * 0.16; f.o.rotation.y = e * 3; if (k >= 1) { flying.splice(flying.indexOf(f), 1); f.o.rotation.y = 0; f.then(); } }
    for (const e of [...eats]) { if ((e.t -= dt) > 0) continue; if (e.left-- <= 0) { e.q.doll.give(null); d.g.drop(e.o); e.q.doll.pose = 'cheer'; eats.splice(eats.indexOf(e), 1); const q = e.q; d.g.later(1.2, () => { if (q.doll.pose === 'cheer') q.doll.pose = 'sit'; if (!eats.length) site.free = false; }); w.say(q === w.me ? c.her : c.riders.find((r) => r.q === q)?.top ?? c.her, ['yum', 'heart'], 1.6); continue; } e.t = 1.5; if (sips(e.id)) sfx.bubbles(); else sfx.munch(); e.k += 0.1; e.o.scale.setScalar(1.6 * (1 - e.k)); }
  });
}
