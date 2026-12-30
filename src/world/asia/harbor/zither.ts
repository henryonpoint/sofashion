import * as THREE from 'three';
import { music } from '../../../audio/music';
import { sfx, tone } from '../../../audio/sfx';
import { store } from '../../../store';
import { toyTown } from '../../../view/material';
import { bayFolk } from '../folk';
import { mold, type Mold } from '../../drive/mesh';
import type { Person } from '../../person';
import type { Play } from '../../play';
import type { Desk, P3 } from './kit';

/** A guzheng, the long zither with twenty-one strings: the player lets her try. Any string sounds right. */
const X = -16.7; const Z = -3.2; const TOP = 0.78; const LEN = 1.7;
const body = (): Mold => mold((m) => {
  m.fade = 0; const n = 5; const at = (x: number, i: number, y = 0): P3 => { const u = i / n * 2 - 1; return [x, TOP + 0.06 * (1 - u * u) + y, u * 0.19]; }; const L = LEN / 2; for (let i = 0; i < n; i++) m.quad(at(-L, i + 1), at(L, i + 1), at(L, i), at(-L, i), i % 2 ? '#c98a54' : '#d39a62'); m.box(LEN, 0.13, 0.38, 0, TOP - 0.13, 0, '#8a4a34', { under: true, skip: 't' }); for (const x of [-L + 0.09, L - 0.11]) { m.box(0.16, 0.05, 0.4, x, TOP + 0.03, 0, '#5a2f2a'); } for (const s of [-1, 1]) m.box(LEN, 0.02, 0.012, 0, TOP - 0.06, s * 0.193, '#e8b04a');
  for (let i = 0; i < 13; i++) { const z = -0.165 + i * 0.0275; const h = TOP + 0.115 - Math.abs(z) * 0.16; m.box(LEN - 0.24, 0.005, 0.006, 0, h, z, i % 5 === 0 ? '#5fc090' : '#fff4dc'); const x = -0.42 + i * 0.052 + Math.sin(i * 0.6) * 0.03; m.cyl(0.022, 0.006, 0.05, x, h - 0.05, z, '#fff4dc', 4); }
  for (const s of [-0.58, 0.58]) { for (const z of [-0.14, 0.14]) m.box(0.05, TOP - 0.12, 0.05, s, 0, z, '#5a2f2a'); m.box(0.05, 0.05, 0.34, s, 0.18, 0, '#5a2f2a'); m.box(0.12, 0.05, 0.4, s, TOP - 0.17, 0, '#5a2f2a'); } m.box(0.48, 0.05, 0.32, 0, 0.42, -0.62, '#8a4a34', { under: true }); for (const x of [-0.19, 0.19]) for (const z of [-0.12, 0.12]) m.box(0.04, 0.42, 0.04, x, 0, -0.62 + z, '#5a2f2a'); m.box(0.44, 0.05, 0.28, 0, 0.47, -0.62, '#e0708a');
});
const FIVE = [0, 2, 4, 7, 9]; const note = (i: number): number => 196 * 2 ** ((FIVE[i % 5]! + 12 * Math.floor(i / 5)) / 12);
export function zither(g: Play, desk: Desk): () => void {
  const { w, p } = g; const o = g.add(new THREE.Mesh(body().geometry(), toyTown)); o.position.set(X, 0, Z); let her: Person | null = null; let auto = 3; let k = 4; let last = -1; let rest = 0; let notes = 0;
  const pluck = (i: number, vol = 0.07): void => { const f = note(i); tone(f, f * 0.997, 1.1, vol, 'triangle'); tone(f * 2.003, f * 2, 0.5, vol * 0.35, 'sine'); g.fx.burst([X - 0.6 + i * 0.09, TOP + 0.2, Z], { n: 2, up: 1.1, out: 0.3, fall: 0.8, cols: ['#ff9fc4', '#ffd95e', '#8fe0e8'], size: 0.05, secs: 1.4 }); };
  const seat = (q: Person): void => q.sit([X, 0.52, Z - 0.62], 0); const f = bayFolk(store.get().season, { spot: 'garden', guy: false, old: false }); g.join(f.look, f.outfit, [X, Z - 0.62], 0, (q) => { her = q; seat(q); });
  p.each((dt) => { if (her && desk.id !== 'zither') { her.doll.pose = 'work'; if ((auto -= dt) < 0) { auto = [0.35, 0.35, 0.7, 0.35, 1.1][Math.floor(Math.random() * 5)]!; k = Math.max(2, Math.min(12, k + Math.floor(Math.random() * 5) - 2)); if (Math.hypot(w.me.x - X, w.me.z - Z) < 7 && !w.busy) pluck(k, 0.028); } } });
  return () => {
    if (desk.on) return; void w.blink(() => { if (desk.on) return; her?.stand(); her?.put([X - 1.45, Z + 0.15], 40); notes = 0; const strum = (up: boolean): void => { for (let i = 0; i < 12; i++) g.later(i * 0.055, () => pluck(up ? i + 1 : 12 - i, 0.05)); rest = 0; };
      const play = (x: number): void => { const r = w.stage.canvas.getBoundingClientRect(); const i = Math.max(0, Math.min(14, Math.floor((x - r.left) / r.width * 15))); if (i !== last) { last = i; rest = 0; pluck(i); if (++notes === 24 && store.once('as-zither')) { store.earn(8, 1); sfx.star(); w.say(w.me, ['ah-zither', 'star'], 2.2); } } };
      desk.open('zither', { view: () => ({ at: [X, desk.tall ? 1.05 : 1.15, Z - 0.2], tall: desk.tall ? 4.2 : 2.9, wide: 2.3, pitch: 9, ease: 6 }), leave: 'Done', pals: [[X + 1.35, Z + 0.2, -30], [X + 2.1, Z + 0.5, -34]], knobs: [{ pic: 'ah-way0', label: 'Ripple up', tap: () => strum(true) }, { pic: 'ah-way1', label: 'Ripple down', tap: () => strum(false) }],
        step: (dt) => { music.duck(1); rest += dt; w.me.doll.pose = rest < 1.4 ? 'work' : 'sit'; if (her) her.doll.pose = rest < 3 ? 'dance' : 'idle'; }, end: () => { w.me.stand(); w.me.put([X, Z + 1.3], 0); if (her) seat(her); } });
      seat(w.me); w.grab = { down: (q) => { last = -1; play(q.x); return true; }, drag: (q) => play(q.x), up: () => { last = -1; }, tap: () => true };
    });
  };
}
