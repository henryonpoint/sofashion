import type * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import { store } from '../../../store';
import type { Kit } from '../../campus/kit';
import { B, C, F, O, S } from '../../rides/kit';
import { fly, outside, reward, ST, upright, v3, behind } from './kit';

const COL = ['#ff5548', '#ffc93d', '#ff7fb0', '#5fc8e8']; const PICS = ['heart', 'star', 'spring', 'ab-cat'];
const paintOn = (i: number): Part[] => i === 0 ? [F('heart', 0.16, 0.15, 0.02, 0, 0, 0, '#fff6ea', 4)] : i === 1 ? [F('star', 0.18, 0.18, 0.02, 0, 0, 0, '#fff6ea', 2)] : i === 2 ? [...[0, 1, 2, 3, 4].map((q) => S(0.034, 0.034, 0.01, Math.sin(q * 1.257) * 0.048, Math.cos(q * 1.257) * 0.048 - 0.034, 0, '#fff6ea', 7)), S(0.022, 0.022, 0.014, 0, -0.022, 0.006, '#ffb0c8', 7)] : [S(0.07, 0.06, 0.012, 0, -0.066, 0, '#fff6ea', 10), F('leaf', 0.05, 0.07, 0.014, -0.045, 0.045, 0, '#fff6ea', 2, { e: [0, 0, 24] }), F('leaf', 0.05, 0.07, 0.014, 0.045, 0.045, 0, '#fff6ea', 2, { e: [0, 0, -24] }), S(0.008, 0.012, 0.008, -0.026, -0.016, 0.01, '#4a3552', 5), S(0.008, 0.012, 0.008, 0.026, -0.016, 0.01, '#4a3552', 5)];
const lamp = (c: number, d: number): Part[] => [S(0.22, 0.19, 0.22, 0, -0.42, 0, COL[c]!, 14, { g: 'glow' }), C(0.09, 0.045, 0, -0.05, 0, '#e8b04a', 9), C(0.09, 0.045, 0, -0.46, 0, '#e8b04a', 9), B(0.025, 0.2, 0.025, 0, -0.66, 0, '#e8b04a'), O(0.21, 0.006, 0, -0.23, 0, '#ffe2a0', 14, { e: [90, 0, 0] }), ...(d < 0 ? [] : paintOn(d).map((q): Part => ({ ...q, g: 'glow', p: [q.p![0]!, q.p![1]! - 0.225, q.p![2]! + 0.215] })))];
/** Every lantern she made keeps its own place above the street: four colors times four pictures. */
const place = (c: number, d: number, x: number): THREE.Vector3 => { const i = d * 4 + c; return v3(x - 2.0 + (i % 8) * 0.57, 3.92 - (i > 7 ? 0.62 : 0) - Math.sin((i % 8) / 7 * Math.PI) * 0.22, ST + 0.95 + (i > 7 ? 0.1 : 0)); };
export function lanterns(k: Kit, x: number): () => void {
  const { g, w, p } = k; const up = new Map<string, THREE.Group>(); let sway = 0; const hang = (c: number, d: number): THREE.Group => { const o = g.make(lamp(c, d)); o.position.copy(place(c, d, x)); up.set(`${c}:${d}`, o); return o; };
  const strings = g.make([0, 1].flatMap((j): Part[] => [{ s: 'tube', d: [0.009], pts: Array.from({ length: 9 }, (_, i) => [x - 2.3 + i * 0.575, 3.95 - j * 0.62 - Math.sin(i / 8 * Math.PI) * 0.22 + 0.03, ST + 0.95 + j * 0.1]), c: '#4a4266', n: 2 }])); void strings;
  for (const id of store.get().done) if (id.startsWith('as-lamp:')) { const [c, d] = id.slice(8).split(':').map(Number) as [number, number]; if (COL[c] && PICS[d]) hang(c, d); }
  p.each((dt, t) => { sway += dt; if (Math.abs(w.me.x - x) < 8) for (const [id, o] of up) o.rotation.z = Math.sin(t * 1.1 + id.charCodeAt(0) + id.charCodeAt(2) * 2) * 0.05; });
  return () => {
    if (k.act) return; let col = -1; let pic = -1; let o: THREE.Group | null = null; const base = v3(x + 0.36, 1.62, ST + 0.3); let going = false;
    const show = (): void => { g.drop(o); o = g.make(lamp(Math.max(0, col), pic)); o.position.copy(base); o.scale.setScalar(1.15); g.fx.jump(o, 0.22); sfx.pop(); };
    const cols = (): void => k.knobs(COL.map((_, i) => ({ pic: `ab-l${i}`, label: ['Red', 'Gold', 'Pink', 'Blue'][i]!, tap: () => { if (going) return; col = i; show(); w.me.act('work', 0.7); g.later(0.45, () => { if (k.act && pic < 0) pics(); }); } })));
    const pics = (): void => k.knobs([...PICS.map((q, i) => ({ pic: q, label: ['Heart', 'Star', 'Flower', 'Cat'][i]!, tap: () => { if (going) return; pic = i; show(); g.fx.burst([x + 0.36, 1.4, ST + 0.6], { n: 8, up: 0.8, out: 0.5, size: 0.05 }); }, lit: () => pic === i })), { pic: 'ab-hang', label: 'Hang up', big: true, tap: raise }]);
    const raise = (): void => {
      if (going || !o) return; if (pic < 0) { pic = 0; show(); } going = true; const id = `${col}:${pic}`; const to = place(col, pic, x); const was = up.get(id); const q = o; sfx.whoosh(); w.me.doll.pose = 'idle'; w.me.act('cheer', 2.4); k.look({ at: v3(x, 2.5, ST), tall: 3.7, wide: 2.7 });
      fly(k, q, to, 1.5, 0.1, () => { if (o === q) o = null; if (was) g.drop(was); q.scale.setScalar(1); up.set(id, q); sfx.sparkle(); g.fx.burst(to, { n: 34, up: 1.4, out: 1.4, cols: ['#ffd95e', COL[col]!, '#fff3c4'] }); store.once(`as-lamp:${id}`); reward(k, 'as:lantern', 10, 1, 'ab-lantern'); g.later(0.9, () => { going = false; col = -1; pic = -1; k.knobs([{ pic: 'again', label: 'Again', big: true, tap: () => { k.look({ at: v3(x, 1.2, ST), tall: 1.9, wide: 1.5 }); cols(); } }]); }); });
    };
    if (!k.open({ view: { at: v3(x, upright() ? 1.2 : 1.24, ST), tall: 1.9, wide: 1.5, pitch: 6, ease: 5, clear: 3 }, knobs: [], pals: [[x - 1.2, ST + 1.35, 40], [x + 1.2, ST + 1.35, -40]], step: () => { if (o && !going) o.rotation.y = Math.sin(sway * 1.2) * 0.25; }, end: () => { if (o) g.drop(o); o = null; outside(k, x); } })) return;
    behind(k, x - 0.26); cols();
  };
}
