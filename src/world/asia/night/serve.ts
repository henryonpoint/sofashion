import type * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import { store } from '../../../store';
import type { Kit } from '../../campus/kit';
import type { Person } from '../../person';
import { basket, dumplings, noodles } from './foods';
import { both, fly, reward, TOP, upright, v3 } from './kit';
import { CZ, front, post } from './pull';

export interface Regular { q: Person; /** Where the food goes. */ at: [number, number, number]; /** What this one always likes best. */ likes: number; /** Where she stands behind the counter for this one, and where a narrow screen looks. */ by: number; see: number }
export const DISHES: { pics: string[]; pic: string; label: string; parts: () => Part[] }[] = [
  { pics: ['ab-soup', 'i-egg'], pic: 'i-egg', label: 'Egg', parts: () => noodles('egg') }, { pics: ['ab-soup', 'i-shrimp'], pic: 'i-shrimp', label: 'Shrimp', parts: () => noodles('shrimp', '#e8708a') },
  { pics: ['ab-dumpling'], pic: 'ab-dumpling', label: 'Dumplings', parts: dumplings }, { pics: ['ab-steamer'], pic: 'ab-steamer', label: 'Buns', parts: () => basket() },
];
/** Four regulars, each with a favorite. She sees what they would like, and brings it. Something else is a surprise, and they eat that too. */
export function serve(k: Kit, people: Regular[]): () => void {
  const { g, w } = k; const X = 0.1;
  return () => {
    if (k.act || !people.length) return; let n = 0; let ready = false; let nag = 0; let open = true; const plates: THREE.Object3D[] = []; const done: number[] = people.map(() => 0); const line = [...people].sort(() => Math.random() - 0.5); let who = line[0]!; const f = upright();
    const look = (r: Regular): void => k.look({ at: v3(f ? r.see : (r.see + r.by) / 2, 1.12, CZ), tall: 2.1, wide: f ? 1.95 : 2.6, pitch: 10 });
    const ask = (): void => { nag = 5.5; w.say(who.q, DISHES[who.likes]!.pics, 5); sfx.pop(); };
    const next = (): void => { if (!open) return; who = line[n]!; const from = w.me.x; const to = who.by; if (Math.abs(to - from) > 0.1) { post(k, to); w.me.act('hold', 0.4); } w.me.faceAngle(Math.max(-28, Math.min(28, (who.q.x - to) * 20))); look(who); g.later(0.5, () => { if (!open) return; who.q.act('wave', 1); ready = true; ask(); }); };
    const give = (i: number) => (): void => {
      if (!ready) { sfx.tap(); return; } ready = false; const r = who; const d = DISHES[i]!; const right = i === r.likes; const o = g.make(d.parts()); plates.push(o); o.position.set(w.me.x, TOP + 0.35, CZ); w.me.act('hold', 0.8); sfx.pick();
      fly(k, o, v3(...r.at), 0.6, 0.3, () => { sfx.snap(); sfx.coin(); store.earn(2); done[n] = 1; n++; k.hud.count(done, 'ab-soup'); g.fx.burst([r.at[0], r.at[1] + 0.4, r.at[2]], { n: right ? 22 : 10, up: 1.4, cols: right ? ['#ff8fb8', '#ffd95e', '#8fe0ff'] : ['#ffd95e', '#fff3c4'] }); w.say(r.q, right ? ['heart', d.pics[0]!] : ['s-wow', 'heart'], 1.8); r.q.doll.pose = 'eat'; g.later(0.6, () => sfx.munch());
        g.later(1.7, () => { if (!open) return; if (n >= line.length) finish(); else next(); }); });
    };
    const finish = (): void => { k.look({ at: v3(f ? X + 0.4 : 0.9, 1.2, CZ), tall: 2.5, wide: f ? 2.3 : 4 }); sfx.applause(); w.me.act('cheer', 2.2); people.forEach((r, i) => g.later(i * 0.2, () => w.say(r.q, ['heart'], 2))); g.fx.burst([X, 1.9, CZ], { n: 46, up: 2.2, out: 2 }); reward(k, 'as:serve', 20, 2, 'ab-soup'); k.knobs([{ pic: 'again', label: 'Again', big: true, tap: () => { k.close(); g.later(0.05, serve(k, people)); } }]); };
    if (!k.open({ view: { at: v3(X, 1.12, CZ), tall: 2.1, wide: f ? 1.45 : 2.2, pitch: 10, ease: 4, clear: 3 }, knobs: DISHES.map((d, i) => ({ pic: d.pic, label: d.label, tap: give(i) })), pals: [[X - 0.75, CZ + 1.0, 30], [X + 0.75, CZ + 1.05, -30]],
      step: (dt) => { if (ready && (nag -= dt) < 0) ask(); if (w.me.doll.pose === 'idle') w.me.doll.pose = 'work'; w.me.doll.tune = w.me.doll.pose === 'work' ? (q) => both(q, 0.1, 0.06, 0) : null; },
      end: () => { open = false; plates.forEach((o) => g.drop(o)); w.me.doll.tune = null; w.me.doll.pose = 'idle'; front(k, X); },
    })) return;
    post(k, X); k.hud.count(done, 'ab-soup'); next();
  };
}
