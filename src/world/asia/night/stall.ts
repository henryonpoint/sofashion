import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import { store } from '../../../store';
import type { Kit } from '../../campus/kit';
import type { Person } from '../../person';
import { bayFolk } from '../folk';
import { boba, bigBun, dumplings, fruit, lychee, mango, stickParts } from './foods';
import { any, behind, both, evening, fly, outside, reward, ST, TOP, upright, v3 } from './kit';

interface Good { pic: string; label: string; parts: () => Part[]; sc?: number }
const EVE: Good[] = [{ pic: 'ab-boba', label: 'Tea', parts: () => boba('#d9a271') }, { pic: 'ab-skewer', label: 'Satay', parts: () => stickParts(), sc: 0.95 }, { pic: 'ab-buns', label: 'Buns', parts: bigBun }, { pic: 'ab-dumpling', label: 'Dumplings', parts: dumplings, sc: 0.85 }, { pic: 'ab-mango', label: 'Mango', parts: mango, sc: 0.85 }];
const DAY: Good[] = [{ pic: 'ab-orange', label: 'Orange', parts: () => fruit(0) }, { pic: 'ab-melon', label: 'Melon', parts: () => fruit(1) }, { pic: 'ab-fruit', label: 'Fruit', parts: () => fruit(4) }, { pic: 'ab-lychee', label: 'Lychee', parts: lychee }];
const ROUNDS = 6;
/** Her own stall: people come up, show a picture of what they would like, and she hands it over. Something else is fine too: then they try something new. */
export function ownStall(k: Kit, x: number): () => void {
  const { g, w, p } = k; const pool: Person[] = [];
  return () => {
    if (k.act) return; const goods = evening() ? EVE : DAY; const season = store.get().season; const shown = goods.map((q, i) => { const l = [0, 1].map((j) => { const o = g.make(q.parts()); o.scale.setScalar((q.sc ?? 1) * 0.95); o.position.set(x - 0.5 + i * 0.26, TOP, ST + 0.18 + j * 0.24); if (q.pic === 'ab-skewer') { o.rotation.set(-1.35, 0, 0.1); o.position.y = TOP + 0.03; } return o; }); return l; });
    let served = 0; let who: Person | null = null; let want = -1; let ready = false; let nag = 0; let turn = 0; const dots = Array.from({ length: ROUNDS }, () => 0); const held: THREE.Object3D[] = []; let open = true;
    const spot: [number, number] = [x + 1.02, ST + 1.12]; const from: [number, number] = [x + 4.6, ST + 1.9];
    const come = (q: Person): void => { who = q; ready = false; q.doll.give(null); q.put(from, -90); q.pace = 2.2; q.go(p.grid, spot, () => { if (!open || who !== q) return; q.faceAngle(-62); q.act('wave', 1); want = Math.floor(Math.random() * goods.length); ready = true; nag = 0; ask(); }); };
    const ask = (): void => { if (who && ready) { w.say(who, [goods[want]!.pic], 5); nag = 5.5; sfx.pop(); } };
    const next = (): void => { if (!open) return; const n = turn++; const have = pool[n % 3]; if (n >= 3 && have) { come(have); return; } const { look, outfit } = bayFolk(season, { spot: 'night', guy: n % 3 === 1 }); g.join(look, outfit, from, -90, (q) => { pool[n % 3] = q; if (open) come(q); else hideAway(q); }); };
    const hideAway = (q: Person): void => { q.go(p.grid, [x + 5.5, 1.6], () => { q.doll.group.visible = false; q.put([x + 5.5, -3.6], 0); }); };
    const give = (i: number) => (): void => {
      if (!who || !ready) { const o = shown[i]![0]!; g.fx.jump(o, 0.3); sfx.tap(); return; } ready = false; const q = who; const good = goods[i]!; const right = i === want; w.me.act('hold', 0.9); sfx.pick(); const o = g.make(good.parts()); o.scale.setScalar(good.sc ?? 1); o.position.set(x + 0.1, 1.2, ST + 0.1);
      fly(k, o, v3(spot[0] - 0.22, 1.02, spot[1] - 0.1), 0.45, 0.25, () => { o.position.set(0, 0, 0); o.removeFromParent(); q.doll.give(o); held.push(o); q.act('hold', 60); sfx.coin(); store.earn(2); dots[served] = 1; served++; k.hud.count(dots, 'ab-stall'); g.fx.burst([spot[0], 1.55, spot[1]], { n: right ? 22 : 10, up: 1.7, cols: right ? ['#ff8fb8', '#ffd95e', '#8fe0ff'] : ['#ffd95e', '#fff3c4'] }); w.say(q, right ? ['heart', good.pic] : ['s-wow', 'heart'], 1.7); if (right) w.me.act('cheer', 1); else q.act('laugh', 1.2);
        g.later(1.5, () => { if (!open) return; hideAway(q); who = null; if (served >= ROUNDS) finish(); else g.later(0.4, next); }); });
    };
    const finish = (): void => { sfx.applause(); w.me.act('cheer', 2.4); g.fx.burst([x, 2.0, ST + 0.6], { n: 50, up: 2.6, out: 2 }); reward(k, 'as:stall', 20, 2, 'ab-stall'); k.knobs([{ pic: 'again', label: 'Again', big: true, tap: () => { served = 0; dots.fill(0); row(); next(); } }]); };
    const row = (): void => { k.knobs(goods.map((q, i) => ({ pic: q.pic, label: q.label, tap: give(i) }))); k.hud.count(dots, 'ab-stall'); };
    const f = upright(); const drop = (): void => shown.flat().forEach((o) => g.drop(o));
    if (!k.open({ view: { at: v3(x + 0.38, f ? 1.12 : 1.2, ST + 0.4), tall: 2.1, wide: 2.15, pitch: 9, ease: 5, clear: 3 }, knobs: [], pals: [[x - 0.95, ST - 0.36, 20], [x + 0.92, ST - 0.42, 0]],
      step: (dt) => { if (ready && (nag -= dt) < 0) ask(); if (w.me.doll.pose === 'idle') { w.me.doll.pose = 'work'; } w.me.doll.tune = w.me.doll.pose === 'work' ? (q) => both(q, 0.12, 0.02, 0.02) : null; },
      end: () => { open = false; drop(); for (const q of pool) if (q) { q.doll.give(null); hideAway(q); } held.forEach((o) => g.drop(o)); w.me.doll.tune = null; w.me.doll.pose = 'idle'; outside(k, x); },
    })) { drop(); return; }
    behind(k, x - 0.1); row(); next(); void any;
  };
}
