import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import type { Play } from '../../play';
import { B, C, O, S, T, holder, seatIn, seatOut, snap, type Seat } from '../../rides/kit';
import { W } from './build';
import type { Game } from './game';
import { CHAIRS } from './street';

/** Three rocking chairs on the porch of the inn. */
const curve = (x: number): number[][] => [-0.36, -0.2, 0, 0.2, 0.38].map((z) => [x, 0.02 + z * z * 0.42, z]);
const chair = (col: string): Part[] => [...[-1, 1].map((s) => T(0.02, curve(s * 0.27), W.log[0]!, 6)), ...[-1, 1].flatMap((s) => [T(0.02, [[s * 0.27, 0.04, 0.2], [s * 0.26, 0.62, 0.2]], W.log[2]!, 0), T(0.022, [[s * 0.27, 0.05, -0.2], [s * 0.26, 0.45, -0.2], [s * 0.24, 1.18, -0.36]], W.log[2]!, 4), B(0.07, 0.03, 0.5, s * 0.265, 0.61, 0, W.log[2]!, { r: 0.012 })]), B(0.52, 0.05, 0.48, 0, 0.38, 0, W.log[2]!, { r: 0.02 }), B(0.46, 0.07, 0.42, 0, 0.42, 0.01, col, { r: 0.03 }), ...[-0.15, 0, 0.15].map((x) => T(0.013, [[x, 0.45, -0.21], [x, 1.1, -0.345]], W.log[1]!, 0)), B(0.52, 0.12, 0.04, 0, 1.08, -0.345, W.log[2]!, { r: 0.02, e: [-12, 0, 0] })];
export const mug = (c = '#d8463f', white = true): Part[] => [C(0.046, 0.085, 0, -0.03, 0, c, 14), O(0.026, 0.008, 0.056, 0.012, 0, c, 10), C(0.039, 0.006, 0, 0.05, 0, '#6b3f2e', 12), ...(white ? [S(0.016, 0.011, 0.016, 0.012, 0.052, 0.01, '#fffaf2', 7), S(0.014, 0.01, 0.014, -0.014, 0.052, 0.006, '#fff3ea', 7), S(0.013, 0.01, 0.013, 0.002, 0.053, -0.016, '#fffaf2', 7)] : [])];
export function porch(g: Play, game: Game): void {
  const { w, p } = g; const l = CHAIRS.map(([x, z], i) => { const on = holder(g); on.position.set(x, 0.035, z); g.make(chair(['#c9503f', '#3f7f78', '#e2b45c'][i]!), on); const seat: Seat = { on, p: [0, 0.5, 0.03], ry: 0, who: null }; return { on, seat, k: 0, sway: 0 }; }); let mine = 1; let cocoa: string[] = []; const sit = (i: number): void => {
    if (game.id) return; mine = i; cocoa = []; const x = CHAIRS[i]![0]; const order = [i, ...[0, 1, 2].filter((q) => q !== i).sort((a, b) => Math.abs(a - i) - Math.abs(b - i))]; const who = [w.me, ...w.life.meeting.board().slice(0, 2)]; who.forEach((q, j) => { q.doll.give(null); seatIn(q, l[order[j]!]!.seat); }); sfx.pop(); const m = game.tall ? x : -27.9 + (x + 27.9) * 0.4; g.begin({ at: new THREE.Vector3(m, game.tall ? 1.75 : 1.35, -4), tall: game.tall ? 5.4 : 3.6, wide: 2.7, pitch: 5, ease: 3 });
    w.grab = { down: () => true, tap: () => { for (const c of l) if (c.seat.who) c.sway = 1.4; tone(196, 174, 0.3, 0.03, 'triangle'); return true; }, up: () => {}, drag: (_q, _x, dy) => { for (const c of l) if (c.seat.who) c.sway = Math.min(2, c.sway + Math.abs(dy) * 0.01); } };
    game.start('rock', [{ pic: 'mv-cocoa', label: 'Hot cocoa', tap: () => { g.fx.hold({ parts: mug(), sc: 1.25 }, 30); sfx.steam(); w.me.doll.pose = 'sit'; g.later(1.4, () => w.say(w.me, ['mv-cocoa', 'heart'], 1.8)); } }, { pic: 'mv-wave', label: 'Wave', tap: () => { sfx.giggle(); for (const q of who) q.doll.pose = 'wave'; g.later(2, () => { for (const q of who) if (q.doll.pose === 'wave') q.doll.pose = 'sit'; }); } }, { pic: 'camera', label: 'Photo', tap: () => { cocoa.push(snap(w, { at: [m, 1.25, -4], tall: 3.4, wide: 0, pitch: 4 })); if (cocoa.length > 3) cocoa.shift(); sfx.camera(); } }], 'Get up', () => { who.forEach((_, j) => seatOut(w, l[order[j]!]!.seat, [CHAIRS[order[j]!]![0], -2.6])); if (cocoa.length) w.sheet('mt-photos', { urls: cocoa }); });
  };
  p.on('rock', (t) => sit(Number(t.id.slice(4)))); p.leave(() => l.forEach((c, i) => seatOut(w, c.seat, [CHAIRS[i]![0], -2.6])));
  p.each((dt, t) => l.forEach((c, i) => { const want = c.seat.who ? 1 + Math.max(0, c.sway) * 0.7 : i === mine ? 0.12 : 0.05; c.sway = Math.max(0, c.sway - dt * 0.4); c.k += (want - c.k) * Math.min(1, dt * 1.6); const a = Math.sin(t * 2.1 + i * 0.9) * 0.085 * c.k; c.on.rotation.x = a; c.on.position.z = CHAIRS[i]![1] + a * 0.35; c.on.updateMatrix(); }));
}
