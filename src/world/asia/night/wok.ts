import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import type { Kit } from '../../campus/kit';
import { B, O, S } from '../../rides/kit';
import { noodles } from './foods';
import { behind, both, outside, reward, rnd, ST, TOP, treat, v3 } from './kit';

const FOOD: Record<string, { pic: string; label: string; n: number; parts: () => Part[] }> = {
  noodles: { pic: 'ab-double', label: 'Noodles', n: 7, parts: () => [O(0.045, 0.011, 0, 0.01, 0, '#ffd98a', 9, { e: [84, 0, 0] }), O(0.027, 0.01, 0.01, 0.018, 0, '#f3c670', 8, { e: [96, 0, 0] })] },
  greens: { pic: 'i-spinach', label: 'Greens', n: 6, parts: () => [S(0.034, 0.01, 0.017, 0, 0, 0, '#5fae5c', 6), B(0.03, 0.008, 0.009, 0.026, 0.004, 0, '#cfe8a0')] },
  egg: { pic: 'i-egg', label: 'Egg', n: 5, parts: () => [S(0.032, 0.014, 0.026, 0, 0, 0, '#ffd23d', 7), S(0.018, 0.01, 0.02, 0.018, 0.006, 0.01, '#fff6d9', 6)] },
  shrimp: { pic: 'i-shrimp', label: 'Shrimp', n: 5, parts: () => [O(0.024, 0.011, 0, 0.01, 0, '#ff9a7a', 9, { arc: 250, e: [90, 0, 0] } as never)] },
};
/** The wok: she throws in what she likes and tosses it with a flick upward; the more it flies, the better. Nothing can fall out. */
export function wokOn(k: Kit, x: number, fire: { up: number }): () => void {
  const { g, w } = k; const z = ST + 0.24; const Y = TOP + 0.19; const pan = k.p.built.props.get('wok');
  return () => {
    if (k.act) return; const bits: { o: THREE.Group; a: number; r: number; t: number; T: number; h: number; s: number; y: number }[] = []; const inn = new Set<string>(); let tosses = 0; let tilt = 0; let done = false; let hold = false; let beat = 0; let sizzle = 0;
    const add = (id: string) => (): void => { if (done || inn.has(id)) return; inn.add(id); const q = FOOD[id]!; for (let i = 0; i < q.n; i++) { const o = g.make(q.parts()); o.visible = false; const a = rnd(0, 6.283); bits.push({ o, a, r: rnd(0.02, 0.19), t: -i * 0.06, T: 0.5, h: 0.5, s: rnd(4, 9), y: 0.5 }); } sfx.steam(); w.me.act('work', 0.9); fire.up = Math.max(fire.up, 0.6); };
    const toss = (pow = 1): void => { if (done) return; if (!bits.length) { add('noodles')(); return; } if (beat > 0) return; beat = 0.42; tilt = 1; tosses++; sfx.whoosh(); fire.up = 1.1 + pow * 0.4; for (const q of bits) if (q.t >= q.T) { q.t = -rnd(0, 0.1); q.T = rnd(0.55, 0.8); q.h = rnd(0.34, 0.62) * (0.8 + pow * 0.3); q.a += rnd(-0.8, 0.8); q.r = rnd(0.02, 0.19); q.y = 0; } g.later(0.6, () => sfx.steam()); k.hud.meter(tosses / 6); if (tosses >= 6) g.later(0.9, plate); };
    const plate = (): void => { if (done || !k.act) return; done = true; sfx.ding(); w.me.act('cheer', 1.4); g.fx.burst([x, 1.5, z], { n: 26, up: 2 }); k.hud.meter(null); reward(k, 'as:wok', 10, 1, 'ab-wok'); const top = inn.has('shrimp') ? 'shrimp' : inn.has('egg') ? 'egg' : inn.has('greens') ? 'green' : 'plain'; k.knobs([{ pic: 'again', label: 'Again', tap: () => { for (const q of bits) g.drop(q.o); bits.length = 0; inn.clear(); tosses = 0; done = false; knobs(); } }, { pic: 'ab-soup', label: 'Eat', big: true, tap: () => { k.close(); treat(k, () => noodles(top, '#e8705a', '#e8c06a'), 9, 1.15); w.say(w.me, ['heart']); } }]); };
    const knobs = (): void => { k.knobs([...Object.entries(FOOD).map(([id, q]) => ({ pic: q.pic, label: q.label, tap: add(id), lit: () => inn.has(id) })), { pic: 'ab-toss', label: 'Toss', big: true, tap: () => toss() }]); k.hud.meter(0); };
    if (!k.open({ view: { at: v3(x, 1.22, ST), tall: 1.95, wide: 1.4, pitch: 17, ease: 5, clear: 3 }, knobs: [], pals: [[x - 1.0, ST + 1.35, 40], [x + 1.0, ST + 1.35, -40]],
      flick: (_, y) => { if (y < -0.02 || y === 0) toss(Math.min(1.6, 0.6 + Math.abs(y) * 5)); }, down: () => { hold = true; }, up: () => { hold = false; },
      step: (dt, t) => {
        beat -= dt; tilt *= Math.exp(-dt * 5); if (pan) { pan.rotation.x = -tilt * 0.1; pan.position.y = tilt * 0.05; } if ((sizzle -= dt) < 0 && bits.length) { sizzle = 1.6; sfx.brush(); }
        w.me.doll.pose = 'work'; w.me.doll.tune = (f) => { both(f, 0.09, 0.03 + tilt * 0.09 + Math.sin(t * 5) * 0.008, 0.02); };
        for (const q of bits) { q.t += dt; if (q.t < 0) continue; q.o.visible = true; const u = Math.min(1, q.t / q.T); const base = Y + (q.r / 0.25) ** 2 * 0.07; const from = q.y; q.o.position.set(x + Math.sin(q.a) * q.r, base + (from ? (1 - u * u) * from : Math.sin(u * Math.PI) * q.h), z + Math.cos(q.a) * q.r); q.o.rotation.set(u < 1 ? q.t * q.s : 0, q.a, u < 1 ? q.t * q.s * 0.7 : 0); if (u >= 1) q.y = 0; }
        void hold;
      },
      end: () => { if (pan) { pan.rotation.x = 0; pan.position.y = 0; } for (const q of bits) g.drop(q.o); w.me.doll.tune = null; w.me.doll.pose = 'idle'; outside(k, x); },
    })) return;
    behind(k, x); knobs();
  };
}
/** The fire under the wok: tongues that move all the time and grow when she tosses. They change slowly, nothing flashes. */
export function flames(k: Kit, x: number, fire: { up: number }): void {
  const { g } = k; const z = ST + 0.24; const l = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283; const o = g.make([{ s: 'cone', d: [0.04, 0.17], c: i % 3 ? '#ff8a3d' : '#ffd35e', n: 6, g: 'glow' }]); o.position.set(x + Math.sin(a) * 0.17, TOP + 0.07, z + Math.cos(a) * 0.17); o.rotation.set(Math.cos(a) * 0.75, 0, -Math.sin(a) * 0.75); return o; });
  k.p.each((dt, t) => { fire.up = Math.max(0.35, fire.up - dt * 1.1); l.forEach((o, i) => { const s = (0.5 + Math.min(1, fire.up) * 0.6) * (0.85 + 0.25 * Math.sin(t * 7 + i * 1.7)); o.scale.set(0.8 + fire.up * 0.3, s, 0.8 + fire.up * 0.3); }); });
}
