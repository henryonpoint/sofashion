import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Part } from '../../game/types';
import { store } from '../../store';
import { counter, waffle } from '../campus/social';
import { upright, v3 } from '../campus/kit';
import type { Person } from '../person';
import { B, C, F, O, S, T, type Knob } from '../rides/kit';
import { phrase, type Day } from './day';
import { HERS } from './fans';
import { BERRY, CREAM, foam, GOLD, Rig, SEA, SEA2 } from './gear';
import { shoot } from './photo';

/** A seat in the first row: a big foam paw, and a wave she starts herself. */
export function stands(d: Day): void {
  const { k, w } = d; const { g } = k; let paw = false; let up = 0; let was = 0; const seat = HERS[0]!; let n = 0; const flags = d.p.built.props.get('bunting'); d.p.leave(() => { if (flags) flags.visible = true; });
  const glove = (on: boolean): void => { paw = on; if (on) d.rig('me', () => new Rig(g, w.me).fists(null, foam())); else d.drop('me'); };
  d.p.on('stands', () => {
    if (!k.open({ view: { at: v3(1, upright() ? 1.75 : 1.55, seat[2]), tall: upright() ? 6.2 : 3.6, wide: 3.6, pitch: 7, clear: 3, ease: 4 }, pals: HERS.slice(1).map(([x]): [number, number, number] => [x, -8.05, 0]),
      knobs: [{ pic: 'fd-paw', label: 'Foam paw', tap: () => { glove(!paw); sfx.pop(); up = 1.2; }, lit: () => paw }, { pic: 't-surf', label: 'The wave', big: true, tap: () => { if (d.fans.at !== null) return; d.fans.wave(); sfx.whoosh(); n++; if (n > 1) d.done('stands'); } }, { pic: 'fd-clap', label: 'Clap', big: true, tap: () => { up = 2; d.fans.cheer(2.4); sfx.applause(); phrase(n++, 0, 0.7); g.later(0.9, () => { if (!k.act || d.mine) return; if (Math.random() < 0.55) { const side = d.score[0] > d.score[1] ? 1 : 0; d.goal(side); w.say(v3(1, 3.3, -9.2), [side ? 'fd-otter' : 'fd-leaf', d.cold ? 'fd-snow' : 'fd-soccer', 'heart'], 2.4); } }); } }, { pic: 'camera', label: 'Photo', tap: () => shoot(d, 1, seat[2], 3.0, 0, 1.45) }],
      flick: () => { if (d.fans.at === null) { d.fans.wave(); sfx.whoosh(); } },
      step: (dt) => {
        const { at } = d.fans; if (at !== null && was < seat[0] && at >= seat[0]) { up = 0.8; sfx.giggle(); } was = at ?? -99; up = Math.max(0, up - dt); w.me.doll.pose = up > 0 ? 'cheer' : 'sit'; const hop = at !== null ? Math.max(0, 1 - Math.abs(at - seat[0]) / 1.3) : 0; w.me.doll.group.position.y = seat[1] + hop * hop * 0.22;
        k.guests.forEach((q, i) => { const s = HERS[i + 1]!; if (q.walking) return; if (!q.sitting) q.sit(s, 0); const h = at !== null ? Math.max(0, 1 - Math.abs(at - s[0]) / 1.3) : 0; q.doll.pose = up > 0 || h > 0.4 ? 'cheer' : 'sit'; q.doll.group.position.y = s[1] + h * h * 0.22; });
      },
      end: () => { if (flags) flags.visible = true; d.drop('me'); w.me.put([1, -8.0], 0); k.guests.forEach((q, i) => q.put([HERS[i + 1]![0], -7.9], 0)); } })) return;
    n = 0; was = -99; /* The little flags would hang right across her. */ if (flags) flags.visible = false; w.me.sit(seat, 0); glove(true); sfx.pop(); w.say(w.me, ['fd-paw', 'heart'], 1.4);
  });
}

// ---------- face paint ----------
type Art = 'leaf' | 'star' | 'paw' | 'drops';
/** One picture for each cheek, made of thin shapes that lie on the skin. */
const mark = (a: Art): Part[] => a === 'leaf' ? [F('leaf', 0.046, 0.058, 0.004, 0, -0.004, 0, BERRY, 4), F('leaf', 0.036, 0.048, 0.004, -0.017, -0.004, 0.001, BERRY, 4, { e: [0, 0, 52] }), F('leaf', 0.036, 0.048, 0.004, 0.017, -0.004, 0.001, BERRY, 4, { e: [0, 0, -52] }), B(0.005, 0.02, 0.003, 0, -0.036, 0, BERRY)]
  : a === 'star' ? [F('star', 0.056, 0.056, 0.004, 0, 0, 0, GOLD, 1), F('star', 0.022, 0.022, 0.004, 0.032, 0.026, 0, '#fff6dc', 1)] : a === 'paw' ? [S(0.018, 0.015, 0.004, 0, -0.026, 0, '#e8924a', 10), ...[-0.02, 0, 0.02].map((x) => S(0.0075, 0.0085, 0.004, x, 0.007 - Math.abs(x) * 0.3, 0, '#e8924a', 8))]
    : [SEA, SEA2].map((c, i) => T(0.0055, [[-0.028, 0.008 - i * 0.017, 0], [-0.013, 0.018 - i * 0.017, 0], [0.002, 0.006 - i * 0.017, 0], [0.016, -0.005 - i * 0.017, 0], [0.03, 0.006 - i * 0.017, 0]], c, 4));
const ARTS: readonly [Art, string, string][] = [['leaf', 'fd-leaf', 'Maple leaf'], ['paw', 'paw', 'Paw'], ['star', 'star', 'Star'], ['drops', 'fd-drops', 'Waves']];
const M = new THREE.Matrix4(); const R = new THREE.Matrix4(); const HEAD: [number, number, number] = [0, 1.361, 0.004];
/** Paint on both cheeks of somebody; it stays for the visit. */
class Paint {
  private l: THREE.Object3D[] = [];
  constructor(private d: Day, readonly q: Person, a: Art, private cheek = 0) { const { g } = d.k; for (const s of [-1, 1]) { const o = g.make(mark(a)); o.matrixAutoUpdate = false; o.userData.s = s; this.l.push(o); } }
  step(): void { const { doll } = this.q; const on = doll.group.visible; const soft = this.cheek * 0.0012; for (const o of this.l) { o.visible = on; if (!on) continue; const s = o.userData.s as number; doll.limb(4, M); M.multiply(R.makeTranslation(HEAD[0] + s * (0.124 + soft), HEAD[1] - 0.1, HEAD[2] + 0.176 + soft)).multiply(R.makeRotationY(s * 0.62)).multiply(new THREE.Matrix4().makeRotationX(0.12)); o.matrix.copy(M); o.matrixWorldNeedsUpdate = true; } }
  off(): void { for (const o of this.l) this.d.k.g.drop(o); }
}
const CHAIR: [number, number, number] = [-8.9, 0.47, -6.75];
/** The painter has a chair, a brush and four pictures. Her friends get the same one. */
export function paint(d: Day): void {
  const { k, w } = d; const { g } = k; let on: Paint[] = []; let busy = 0; let pick: Art = 'leaf'; let brush: THREE.Object3D | null = null; let has = false; d.p.each(() => { for (const q of on) q.step(); });
  const draw = (a: Art): void => { if (busy > 0) return; pick = a; busy = 2.2; sfx.brush(); for (const t of [0.5, 1, 1.5]) g.later(t, () => sfx.brush()); const q = d.who('paint')[0]; q?.act('work', 2.2); };
  const ready = (): void => { for (const q of on) q.off(); on = [w.me, ...k.guests].map((q) => new Paint(d, q, pick, q === w.me ? store.me.look.cheek : 0)); has = true; sfx.sparkle(); g.fx.burst([CHAIR[0], 1.5, CHAIR[2] + 0.35], { n: 18, up: 1, out: 0.8, size: 0.05, cols: [pick === 'drops' ? SEA2 : pick === 'paw' ? '#e8924a' : GOLD, BERRY, '#fff6dc'] }); w.me.doll.pose = 'laugh'; g.later(1.4, () => { if (k.act) w.me.doll.pose = 'sit'; }); for (const q of k.guests) q.doll.pose = 'cheer'; d.done('paint'); };
  d.p.on('paint', () => {
    if (!k.open({ view: { at: v3(CHAIR[0] + (upright() ? 0.2 : 0.5), upright() ? 1.36 : 1.16, CHAIR[2]), tall: upright() ? 3.0 : 1.75, wide: 1.55, pitch: 3, clear: 1.6, ease: 4 }, pals: [[CHAIR[0] - 0.52, CHAIR[2] - 0.25, 18], [CHAIR[0] - 1.5, CHAIR[2] + 0.2, 40]],
      knobs: [...ARTS.map(([a, pic, label], i): Knob => ({ pic, label, big: i === 0, tap: () => draw(a), lit: () => has && pick === a })), { pic: 'camera', label: 'Photo', gone: () => !has, tap: () => shoot(d, CHAIR[0], CHAIR[2], 1.5, 0, 1.42) }],
      step: (dt, t) => { if (busy <= 0) return; busy -= dt; brush ??= g.make([T(0.006, [[0, 0, 0], [0.05, -0.05, 0.16]], '#c98f5a', 0), S(0.009, 0.012, 0.009, 0, -0.008, 0, GOLD, 6)]); const s = busy > 1.1 ? -1 : 1; brush.position.set(CHAIR[0] + s * 0.125 + Math.sin(t * 9) * 0.02, CHAIR[1] + 0.66 + Math.cos(t * 7) * 0.016, CHAIR[2] + 0.21); if (busy <= 0) { g.drop(brush); brush = null; ready(); } },
      end: () => { g.drop(brush); brush = null; busy = 0; d.free('paint'); w.me.put([CHAIR[0] + 0.7, CHAIR[2] + 0.35], 0); w.say(w.me, ['fd-paint', 'heart'], 1.2); } })) return;
    w.me.sit(CHAIR, 0); w.me.doll.fresh(); d.call('paint', [CHAIR[0] + 0.66, CHAIR[2] - 0.12], -42); sfx.pop();
  });
}

// ---------- something to eat ----------
const pretzel: Part[] = [O(0.034, 0.0125, -0.032, 0.03, 0, '#c9803a', 14), O(0.034, 0.0125, 0.032, 0.03, 0, '#c9803a', 14), T(0.0125, [[-0.05, 0.0, 0], [0, -0.045, 0.004], [0.05, 0.0, 0]], '#c9803a', 4), ...[[-0.05, 0.05], [0.05, 0.05], [0, -0.035], [-0.03, 0.062], [0.03, 0.062]].map(([x, y]) => S(0.0045, 0.0045, 0.004, x!, y!, 0.012, '#fffdf4', 5))];
const corn: Part[] = [C(0.05, 0.11, 0, -0.05, 0, '#fffaf0', 12, { d: [0.036, 0.11, 0.052] }), ...[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3; return B(0.018, 0.11, 0.004, Math.sin(a) * 0.043, -0.05, Math.cos(a) * 0.043, BERRY, { e: [8, a * 180 / Math.PI, 0] }); }), ...Array.from({ length: 13 }, (_, i) => S(0.019, 0.017, 0.019, Math.sin(i * 2.4) * 0.011 * Math.sqrt(i), 0.05 + 0.018 * (1 - i / 13), Math.cos(i * 2.4) * 0.011 * Math.sqrt(i), i % 3 ? '#fffaf0' : '#ffe08a', 6))];
const lemon: Part[] = [C(0.042, 0.12, 0, -0.04, 0, '#fff0a0', 14, { d: [0.036, 0.12, 0.045] }), C(0.046, 0.012, 0, 0.08, 0, '#ffffff', 14), C(0.032, 0.006, 0.04, 0.085, 0.01, '#ffd52e', 12, { e: [90, 20, 0] }), T(0.005, [[0, 0.06, 0], [-0.02, 0.17, 0]], '#ff5f93', 1)];
export const SNACKS = [{ pic: 'fd-pretzel', name: 'Pretzel', parts: pretzel }, { pic: 't-popcorn', name: 'Popcorn', parts: corn }, { pic: 'fi-lemonade', name: 'Lemonade', parts: lemon }];
export const snacks = (d: Day): void => counter(d.k, d.crew, 'snack', SNACKS, 'snack', v3(-12.3, upright() ? 1.3 : 1.25, -7.5), [-12.6, -6.85], v3(-12.9, 1.55, -7.6), 3);
/** The waffle everybody gets at the end. */
export const WAFFLE = waffle([S(0.05, 0.012, 0.035, 0, 0.045, 0.01, BERRY, 9), S(0.022, 0.02, 0.02, 0, 0.06, 0.012, CREAM, 7)]);
