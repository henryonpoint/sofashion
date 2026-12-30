import type * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part, TapDef } from '../../../game/types';
import type { Kit } from '../../campus/kit';
import type { Person } from '../../person';
import { basket, coconut, dumplings, lychee, mango, noodles, satay } from './foods';
import { evening, fly, reward, upright, v3 } from './kit';

const Y = 0.745; const MENU: { pic: string; label: string; parts: () => Part[] }[] = [{ pic: 'ab-soup', label: 'Noodles', parts: () => noodles('egg') }, { pic: 'ab-satay', label: 'Satay', parts: satay }, { pic: 'ab-steamer', label: 'Buns', parts: () => basket() }, { pic: 'ab-dumpling', label: 'Dumplings', parts: dumplings }, { pic: 'ab-mango', label: 'Mango', parts: mango }];
const DRINK: (() => Part[])[] = [lychee, coconut, () => lychee()];
const PLACES: [number, number][] = [[-0.21, 0.12], [0.2, 0.14], [0, -0.17], [-0.3, -0.12], [0.31, -0.1]];
/** A folding table in the middle of it all: she sits facing the street, friends beside her, and as many plates as the table can hold. */
export function table(k: Kit): (t: TapDef) => void {
  const { g, w } = k;
  return (t) => {
    if (k.act) return; const x = t.at[0]; const z = t.at[2] + 0.3; const on: { o: THREE.Group; left: number; i: number }[] = []; const drinks: THREE.Group[] = []; let bites = 0; const eating = (): boolean => on.length > 0; let seated = 0; const seats: { q: Person; walks: number }[] = [];
    const put = (parts: Part[], dx: number, dz: number, sc: number): THREE.Group => { const o = g.make(parts); o.scale.setScalar(sc); o.position.set(x + dx * 1.6, 1.5, z - 0.9); fly(k, o, v3(x + dx, Y, z + dz), 0.5, 0.35, () => { sfx.snap(); g.fx.jump(o, 0.12); }); return o; };
    const order = (i: number) => (): void => { const old = on.find((q) => q.i === i); if (old) { g.fx.jump(old.o, 0.2); sfx.tap(); return; } const s = PLACES.findIndex((_, j) => !on.some((q) => q.o.userData.s === j)); const [dx, dz] = PLACES[s]!; const o = put(MENU[i]!.parts(), dx, dz, 0.98); o.userData.s = s; on.push({ o, left: 4, i }); w.say(w.me, [MENU[i]!.pic], 1.4); if (drinks.length < 2) drinks.push(put(DRINK[drinks.length]!(), drinks.length ? 0.4 : -0.4, 0.1, 0.9)); };
    const bite = (): void => { const q = on.find((a) => a.left > 0); if (!q) { order(Math.floor(Math.random() * MENU.length))(); return; } q.left--; bites++; w.me.doll.pose = 'eat'; sfx.munch(); g.fx.jump(q.o, 0.1); q.o.scale.setScalar(Math.max(0.01, 0.98 * (0.4 + q.left * 0.15))); seats.forEach((s, j) => g.later(0.2 + j * 0.15, () => { if (s.q.sitting) s.q.doll.pose = 'eat'; })); g.later(1.1, () => { if (w.me.sitting) w.me.doll.pose = 'sit'; seats.forEach((s) => { if (s.q.sitting) s.q.doll.pose = 'sit'; }); }); if (!q.left) { g.later(0.3, () => { g.drop(q.o); on.splice(on.indexOf(q), 1); sfx.sparkle(); w.say(w.me, ['heart'], 1.4); if (bites === 4) reward(k, 'as:table', 5, 1, 'ab-mango'); }); } };
    const f = upright(); if (!k.open({ view: { at: v3(x, f ? 0.92 : 0.95, z - 0.25), tall: f ? 2.3 : 1.75, wide: 2.1, pitch: 14, ease: 4.5, clear: 3 }, leave: 'Get up', pals: [[x - 1.15, z - 0.12, 60], [x + 1.15, z - 0.12, -60]], knobs: [...MENU.map((q, i) => ({ pic: q.pic, label: q.label, tap: order(i), lit: () => on.some((a) => a.i === i) })), { pic: 'ab-chop', label: 'Eat', big: true, tap: bite, gone: () => !eating() }],
      step: () => { if (seated > 1) return; for (const q of k.guests) if (!q.walking && !q.sitting && !seats.some((s) => s.q === q) && Math.hypot(q.x - x, q.z - z) < 2.5) { const own = q.x < x ? -1 : 1; const s = seats.some((o) => Math.sign(o.q.x - x) === own) ? -own : own; seats.push({ q, walks: 0 }); seated++; q.sit([x + s * 0.82, 0.48, z - 0.12], s * -52); sfx.pop(); w.say(q, ['heart'], 1.3); } },
      end: () => { for (const q of on) g.drop(q.o); for (const o of drinks) g.drop(o); for (const s of seats) { s.q.stand(); s.q.put([s.q.x + (s.q.x < x ? -0.35 : 0.35), z - 0.2], 0); } w.me.stand(); w.me.put([x, z - 1.15], 0); },
    })) return;
    w.me.sit([x, 0.48, z - 0.68], 0); sfx.pop(); void evening;
  };
}
