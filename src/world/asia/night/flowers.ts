import type * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import type { Kit } from '../../campus/kit';
import { flower, wrap } from './foods';
import { both, outside, reward, ST, upright, v3 } from './kit';

const SPOTS: [number, number, number][] = [[0, 0.02, 0.05], [-0.06, 0.02, 0.02], [0.06, 0.02, 0.02], [-0.03, -0.05, 0.03], [0.04, -0.05, 0.03], [-0.1, -0.03, -0.01], [0.1, -0.03, -0.01], [0, 0.07, -0.02]];
/** By day: she picks her own bunch, stem by stem, and takes it along. */
export function bunch(k: Kit, x: number): () => void {
  const { g, w } = k;
  return () => {
    if (k.act) return; const l: number[] = []; let o: THREE.Group | null = null; const parts = (): Part[] => [...l.flatMap((c, i) => { const [a, b, y] = SPOTS[i]!; return flower(c, a, b, y); }), ...wrap()];
    const show = (): void => { g.drop(o); o = g.make(parts()); o.scale.setScalar(1.5); o.position.set(x, 1.06, ST + 1.62); };
    const add = (c: number) => (): void => { if (l.length >= SPOTS.length) { if (o) g.fx.jump(o, 0.15); sfx.tap(); return; } l.push(c); show(); if (o) g.fx.jump(o, 0.12); sfx.pick(); g.fx.burst([x, 1.45, ST + 1.65], { n: 6, up: 0.7, out: 0.5, size: 0.05, cols: ['#ffd1e0', '#fff3c4', '#cdebc8'] }); };
    if (!k.open({ view: { at: v3(x, upright() ? 1.0 : 1.06, ST + 1.2), tall: 1.9, wide: 1.35, pitch: 7, ease: 5, clear: 3 }, pals: [[x - 1.0, ST + 1.35, 30], [x + 1.0, ST + 1.35, -30]], knobs: [...[0, 1, 2, 3, 4].map((i) => ({ pic: `ab-f${i}`, label: ['Rose', 'Sunny', 'White', 'Lilac', 'Blue'][i]!, tap: add(i) })), { pic: 'ab-flowers', label: 'Take', big: true, tap: () => { if (!l.length) { add(0)(); return; } const q = parts(); k.close(); g.fx.hold({ parts: q, sc: 1.2 }, 60, false); w.say(w.me, ['ab-flowers', 'heart']); sfx.sparkle(); reward(k, 'as:flowers', 5, 1, 'ab-flowers'); }, gone: () => !l.length }],
      step: (_, t) => { w.me.doll.tune = (f) => both(f, 0.01, 0.02, 0.0); if (o) o.rotation.y = Math.sin(t * 1.2) * 0.2; }, end: () => { g.drop(o); outside(k, x, ST + 1.65); } })) return;
    w.me.put([x, ST + 1.25], 0); show();
  };
}
