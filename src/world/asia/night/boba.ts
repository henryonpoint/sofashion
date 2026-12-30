import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Kit } from '../../campus/kit';
import { B, C, O, S } from '../../rides/kit';
import { boba } from './foods';
import { behind, both, fly, outside, reward, ST, tint, TOP, treat, upright, v3 } from './kit';

const TEAS = [['black', '#b5682f', '#d9a271'], ['green', '#9cc560', '#cfe3a6'], ['taro', '#b98bd8', '#dcc3ee'], ['mango', '#ffb52e', '#ffd987']] as const;
/** Bubble tea: she picks a tea, puts in what she likes, shakes it with a finger and gets a straw. Everything tastes good together. */
export function bubbleTea(k: Kit, x: number): () => void {
  const { g, w } = k;
  return () => {
    if (k.act) return; let tea = -1; const into = new Set<string>(); let level = 0; let want = 0; let shaken = 0; let shaking = false; let hold = false; let phase: 'tea' | 'mix' | 'shake' | 'done' = 'tea'; let pour = 0; let sound = 0; let side = 0;
    // The big clear cup: what is in it rises inside.
    const cup = g.make([C(0.075, 0.012, 0, 0, 0, '#ffffff', 16), O(0.108, 0.007, 0, 0.27, 0, '#ffffff', 18, { e: [90, 0, 0] })]); cup.position.set(x, TOP, ST + 0.52); const glass = g.make([{ s: 'cyl', d: [0.078, 0.27, 0.108], c: '#eaf7ff', g: 'glass', n: 18 }], cup); void glass;
    const liquid = tint(k, [{ s: 'cyl', d: [0.072, 0.23, 0.098], c: '#ffffff', n: 18 }], cup); liquid.position.y = 0.012; liquid.scale.y = 0.001; const col = new THREE.Color('#ffffff'); const now = new THREE.Color('#ffffff');
    const stream = tint(k, [C(0.011, 0.5, 0, 0, 0, '#ffffff', 7)]); stream.visible = false; stream.position.set(x, TOP + 0.05, ST + 0.52);
    const bits = new Map<string, THREE.Group[]>(); const cap = g.make([C(0.112, 0.03, 0, 0, 0, '#ff8fb8', 18), C(0.045, 0.04, 0, 0.03, 0, '#ffb3cf', 12)], cup); cap.position.y = 0.27; cap.visible = false; const straw = g.make([C(0.014, 0.34, 0, 0, 0, '#5fc9c0', 8)], cup); straw.visible = false;
    const drop = (id: string): void => {
      const n = id === 'pearl' ? 12 : 4; const l: THREE.Group[] = []; bits.set(id, l);
      for (let i = 0; i < n; i++) { const o = g.make(id === 'pearl' ? [S(0.017, 0.017, 0.017, 0, 0, 0, '#4a2f35', 8)] : id === 'ice' ? [B(0.042, 0.042, 0.042, 0, 0, 0, '#dff4ff')] : [B(0.034, 0.03, 0.034, 0, 0, 0, '#ff9ec4')], cup); const a = i * 2.4 + (id === 'jelly' ? 1 : 0); const r = id === 'pearl' ? 0.086 : 0.07; o.position.set(Math.sin(a) * r, 0.62 + i * 0.05, Math.cos(a) * r); o.rotation.y = a; l.push(o); const y = id === 'pearl' ? 0.016 + Math.floor(i / 6) * 0.03 : id === 'ice' ? 0.205 : 0.12 + (i % 2) * 0.03; const s = 0.98 + y * 0.12; g.later(i * 0.05, () => { if (o.parent) fly(k, o, v3(Math.sin(a) * r * s, y, Math.cos(a) * r * s), 0.35, 0, () => { if (i % 3 === 0) sfx.pop(); }); }); }
      g.later(0.3, () => sfx.bubbles());
    };
    const mixed = (): void => { const t = TEAS[Math.max(0, tea)]!; col.set(t[1]); if (into.has('milk')) col.lerp(new THREE.Color(t[2]), 0.15 + 0.85 * Math.min(1, shaken)); };
    const add = (id: string) => (): void => { if (phase !== 'mix' || into.has(id)) return; into.add(id); if (id === 'milk') { sfx.water(); pour = 0.8; want = 0.94; } else drop(id); w.me.act('work', 0.8); };
    const teaKnobs = (): void => k.knobs(TEAS.map((t, i) => ({ pic: `ab-tea-${t[0]}`, label: ['Black', 'Green', 'Taro', 'Mango'][i]!, tap: () => { if (phase !== 'tea') return; tea = i; phase = 'mix'; want = 0.72; pour = 1.1; mixed(); sfx.water(); w.me.act('work', 1.2); mixKnobs(); } })));
    const mixKnobs = (): void => k.knobs([...(['milk', 'pearl', 'jelly', 'ice'] as const).map((id, i) => ({ pic: `ab-${id}`, label: ['Milk', 'Pearls', 'Jelly', 'Ice'][i]!, tap: add(id), lit: () => into.has(id) })), { pic: 'ab-shake', label: 'Shake', big: true, tap: toShake }]);
    const toShake = (): void => { if (phase !== 'mix') return; if (!into.size) add('pearl')(); phase = 'shake'; cap.visible = true; sfx.snap(); fx(6); k.look({ at: v3(x, 1.22, ST), tall: 1.75, wide: 1.25 }); k.knobs([{ pic: 'ab-shake', label: 'Shake', big: true, hold: (on) => { hold = on; } }]); k.hud.meter(0); w.say(w.me, ['ab-shake'], 1.6); };
    const fx = (n: number): void => g.fx.burst([x, 1.25, ST + 0.55], { n, up: 1.2, out: 0.7, size: 0.05, cols: ['#ff8fb8', '#ffd95e', '#8fe0ff'] });
    const finish = (): void => {
      phase = 'done'; hold = false; w.me.doll.tune = null; w.me.doll.pose = 'idle'; cup.position.set(x, TOP, ST + 0.52); cup.rotation.set(0, 0, 0); cap.visible = false; k.hud.meter(null); sfx.pop(); k.look({ at: v3(x, 1.12, ST), tall: 1.8, wide: 1.3 });
      straw.visible = true; straw.position.set(0.02, 0.75, 0); straw.rotation.z = -0.16; fly(k, straw, v3(0.0, 0.06, 0), 0.4, 0, () => { sfx.ding(); fx(24); w.me.act('cheer', 1.4); }); reward(k, 'as:boba', 10, 1, 'ab-boba');
      const go = (): void => { if (!k.act) return; const t = TEAS[tea]!; const parts = (): ReturnType<typeof boba> => boba(into.has('milk') ? t[2] : t[1], { pearls: into.has('pearl'), jelly: into.has('jelly'), straw: '#5fc9c0' }); k.close(); treat(k, parts, 14, 1.35); w.say(w.me, ['ab-boba', 'heart'], 2.2); };
      k.knobs([{ pic: 'again', label: 'Again', tap: () => { k.close(); g.later(0.05, run); } }, { pic: 'ab-boba', label: 'Drink', big: true, tap: go }]);
    };
    const run = bubbleTea(k, x); const f = upright();
    if (!k.open({ view: { at: v3(x, f ? 1.02 : 1.08, ST), tall: 1.75, wide: 1.35, pitch: 11, ease: 5, clear: 3 }, knobs: [], pals: [[x - 0.95, ST + 1.3, 40], [x + 0.95, ST + 1.3, -40]],
      down: () => { shaking = phase === 'shake'; }, up: () => { shaking = false; }, drag: (_, dx, dy) => { if (phase === 'shake') { shaken += (Math.abs(dx) + Math.abs(dy)) * 0.00042; side += dx * 0.002; } },
      step: (dt, t) => {
        if (pour > 0) { pour -= dt; stream.visible = true; stream.scale.y = 1; } else stream.visible = false; level += (want - level) * (1 - Math.exp(-dt * 2.6)); liquid.scale.y = Math.max(0.001, level); liquid.scale.x = liquid.scale.z = 0.94 + level * 0.06; mixed(); now.lerp(col, 1 - Math.exp(-dt * 6)); liquid.dye(now); stream.dye(col);
        if (phase !== 'shake') return; if (hold) shaken += dt * 0.42; const on = hold || shaking; side *= 1 - dt * 6; const a = on ? 1 : 0.12; const y = Math.sin(t * 19) * 0.055 * a; w.me.doll.pose = 'hold'; w.me.doll.tune = (q) => both(q, 0.035, y * 1.2, 0.02); cup.position.set(x + Math.sin(t * 9) * 0.03 * a + Math.max(-0.1, Math.min(0.1, side)), 1.0 + y, ST - 0.38 + 0.36); cup.rotation.z = Math.sin(t * 15) * 0.16 * a; cup.rotation.x = Math.cos(t * 13) * 0.12 * a;
        if (on && (sound -= dt) < 0) { sound = 0.5; sfx.shake(); fx(3); } k.hud.meter(shaken); bits.forEach((l) => l.forEach((o, i) => { o.position.y = Math.max(0.016, o.position.y + (on ? Math.sin(t * 21 + i * 2) * 0.006 : 0)); })); if (shaken >= 1) finish();
      },
      end: () => { w.me.doll.tune = null; w.me.doll.pose = 'idle'; for (const o of [stream, liquid, cup]) g.drop(o); for (const l of bits.values()) l.forEach((o) => g.drop(o)); outside(k, x); },
    })) { g.drop(stream); g.drop(liquid); g.drop(cup); return; }
    behind(k, x); teaKnobs();
  };
}
