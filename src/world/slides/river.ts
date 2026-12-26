import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { river, RIVER } from '../../game/slides';
import type { Vec3 } from '../../game/types';
import { store } from '../../store';
import { calm } from '../../view/calm';
import type { Person } from '../person';
import { carry, RINGS, type Park } from './park';

const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
/** Free seats on the river: any ring that is not hers. */
export interface Float { s: number; u: number; v: number; q: Person | null; o: THREE.Group; at: Vec3; turn: number; kind: number }

/** The lazy river: the water does the work, she steers a little. */
export function lazy(k: Park) {
  const { w, p, hud } = k; const R = river(); const all: Float[] = []; const put = (kind: number, s: number, u = 0): Float => { const f = { s, u, v: 0, q: null, o: k.ringOf(kind), at: [0, 0, 0] as Vec3, turn: 0, kind }; f.o.position.y = -5; all.push(f); return f; };
  put(1, 6, 0.1); put(3, 19, -0.15); put(5, 27, 0.3); const near = (a: number, b: number): number => { const d = ((a - b) % R.len + R.len) % R.len; return d > R.len / 2 ? d - R.len : d; };
  // Blossoms drift along to be picked up, each with its own note.
  const petals = Array.from({ length: 7 }, (_, i) => { const o = k.k.make([{ s: 'flat', d: [0.27, 0.27, 0.04], shape: 'flower', p: [0, 0.03, 0], e: [-90, 0, i * 20], c: ['#ff9ec0', '#fff3e2', '#ffb26b'][i % 3]!, n: 3 }, { s: 'ball', d: [0.05, 0.035, 0.05], p: [0, 0.05, 0], c: '#ffd95e', n: 8 }]); return { o, s: 3 + i * 5.3, u: [0.35, -0.4, 0.1, -0.2, 0.42, -0.35, 0.2][i]!, wait: 0 }; });
  let me: Float | null = null; let crew: Float[] = []; let pull = 0; let picked = 0; let wet = 0; let snap = true; const keys = new Set<string>(); const down = (e: KeyboardEvent): void => { if (me && /^(Arrow|Key[WASD]$)/.test(e.code)) { keys.add(e.code); e.preventDefault(); } }; const up = (e: KeyboardEvent): void => { keys.delete(e.code); }; addEventListener('keydown', down); addEventListener('keyup', up);
  p.leave(() => { removeEventListener('keydown', down); removeEventListener('keyup', up); me = null; });
  const stop = (): void => { const f = me; if (!f) return; me = null; for (const c of crew) { c.q = null; all.splice(all.indexOf(c), 1); k.k.drop(c.o); } crew = []; const [x, z] = k.land(f.at[0], f.at[2]); f.q = null; w.me.stand(); w.me.put([x, z], 0); k.splash(f.at[0], f.at[2], 0.7); sfx.splash(); all.splice(all.indexOf(f), 1); k.k.drop(f.o); k.end('river'); if (picked > 2) w.say(w.me, ['wp-flower', 'heart'], 2); };
  const start = async (kind: number): Promise<void> => {
    if (me) return; await k.suit.wear(); if (me || w.place !== p) return; me = put(kind, R.near(-11, RIVER.z + RIVER.b)); for (const f of all) if (f !== me && Math.abs(near(f.s, me.s)) < (k.pals().length ? 2.9 : 1.5)) f.s += k.pals().length ? 5 : 2.4; me.q = w.me; crew = k.pals().slice(0, 2).map((n, i) => { const c = put((kind + 2 + i) % RINGS.length, me!.s + (i ? -1.55 : 1.55), 0.1); k.take(n); c.q = n.p; carry(n.p, c.at, 0); return c; }); picked = 0; snap = true; pull = 0; const f = me; carry(w.me, f.at, 0);
    k.begin('river', stop, { drag: (dx, dy) => { pull = Math.max(-1, Math.min(1, pull + (Math.abs(dx) > Math.abs(dy) ? dx : -dy) / 80)); }, up: () => { pull = 0; }, tap: () => { f.v = Math.min(1.1, f.v + 0.5); sfx.splash(); k.splash(f.at[0] - 0.4, f.at[2] + 0.2, 0.35); } }); hud.keys([{ label: 'Paddle', pic: 'wp-wave', f: () => { f.v = Math.min(1.1, f.v + 0.6); sfx.splash(); k.splash(f.at[0], f.at[2] + 0.4, 0.4); } }, { label: 'Get out', pic: 'wp-out', f: stop }], 'Slide to steer'); hud.hint('side'); k.k.later(4, () => { if (me) hud.say(''); }); k.splash(R.at(f.s)[0], R.at(f.s)[2], 1); sfx.splash();
  };
  p.each((dt, t) => {
    const slow = calm() ? 0.7 : 1; const nudge = +(keys.has('ArrowUp') || keys.has('KeyW') || keys.has('ArrowRight') || keys.has('KeyD')) - +(keys.has('ArrowDown') || keys.has('KeyS') || keys.has('ArrowLeft') || keys.has('KeyA'));
    all.forEach((f, i) => {
      const [dx, , dz] = R.dir(f.s, 0.8); if (f === me) { f.v *= Math.exp(-dt * 0.8); // to the right on the screen, whichever way the river runs
        const side = Math.abs(dx) > 0.5 ? -Math.sign(dx) : -Math.sign(dz) * -1; const to = (nudge || pull) * (Math.abs(dx) > 0.5 ? side : -side); f.u += to * dt * 0.75; f.u += (Math.sin(t * 0.4 + i) * 0.1 - f.u) * dt * 0.12; } else f.u += (Math.sin(t * 0.23 + i * 2.2) * 0.32 - f.u) * dt * 0.4;
      f.u = Math.max(-0.42, Math.min(0.42, f.u)); f.s = (f.s + (RIVER.flow * (1 - Math.abs(f.u) * 0.35) + f.v) * dt * slow) % R.len;
      // A friend stays close, a little ahead or behind.
      const c = crew.indexOf(f); if (me && c >= 0) { f.s = (f.s + (near(me.s, f.s) + (c ? -1.55 : 1.55)) * dt * 0.7 + R.len) % R.len; if (f.q && (f.q.doll.pose === 'sit')) f.q.doll.pose = 'float'; }
      // Rings bump softly instead of passing through each other.
      for (const g of all) if (g !== f) { const d = near(g.s, f.s); if (d > 0 && d < 1.3) { const h = Math.min(0.35, 1.3 - d); f.s = (f.s - h * dt * 2 + R.len) % R.len; g.s = (g.s + h * dt * 2) % R.len; if (f === me && f.v > 0.3) { f.v = 0.1; g.v = 0; g.turn += 0.6; sfx.pop(); if (g.q) w.say(g.q, ['laugh'], 1.4); } } }
      const [x, , z] = R.at(f.s); const bob = Math.sin(t * 1.6 + i * 2) * 0.016; const X = x - dz * f.u; const Z = z + dx * f.u; f.turn += dt * 0.05; const ry = Math.sin(t * 0.17 + i * 1.9 + f.turn) * 0.75; f.o.position.set(X, 0.05 + bob, Z); f.o.rotation.set(Math.sin(t * 1.3 + i) * 0.025, ry, Math.sin(t * 1.1 + i) * 0.03); f.at[0] = X; f.at[1] = 0.13 + bob; f.at[2] = Z; if (f.q) { if (!f.q.sitting) carry(f.q, f.at, 0); f.q.ry = ry; }
      // Under the falls.
      if (f.q && X < -11 && Z > -4.0 && Z < -2.9) { if (Math.random() < 0.5) k.fx.burst([X + (Math.random() - 0.5) * 0.8, 0.5 + Math.random() * 0.6, Z], { n: 3, cols: ['#ffffff', '#cdf6fa'], up: 1.8, out: 1.1, size: 0.07, secs: 0.5 }); if (f === me) { if (wet <= 0) { sfx.water(); sfx.splash(); hud.splash(); w.say(w.me, ['laugh', 'wp-fall'], 1.8); } wet = 2; f.q.doll.pose = 'laugh'; } } else if (f.q && f.q.doll.pose === 'laugh') f.q.doll.pose = 'float';
    });
    wet -= dt; for (const b of petals) { b.wait -= dt; b.o.visible = b.wait < 0; b.s = (b.s + dt * RIVER.flow * 0.45 * slow) % R.len; const [x, , z] = R.at(b.s); const [dx, , dz] = R.dir(b.s); b.o.position.set(x - dz * b.u, 0.02 + Math.sin(t * 2 + b.s) * 0.01, z + dx * b.u); b.o.rotation.y = t * 0.3 + b.s; if (me && b.wait < 0 && Math.hypot(b.o.position.x - me.at[0], b.o.position.z - me.at[2]) < 0.62) { b.wait = 14; tone(NOTES[picked % 7]!, NOTES[picked % 7]!, 0.5, 0.1); picked++; k.fx.burst(b.o.position, { n: 12, cols: ['#ff9ec0', '#fff3e2', '#ffd95e'], up: 1.9 }); hud.say(`${picked} blossom${picked > 1 ? 's' : ''}`); if (picked === 5 && store.once('river:five')) { store.earn(10, 1); sfx.star(); w.say(w.me, ['star', 'coin'], 2.4); } } }
    if (me) { w.focus = { at: new THREE.Vector3(me.at[0] * 0.95 - 0.25, 0.75, me.at[2]), tall: 4.7, wide: 3.1, yaw: 0, pitch: 27, ease: snap ? 5 : 2.4 }; snap = false; }
  });
  return { start, stop, rings: RINGS, guest: (q: Person): void => { const f = all.find((g) => !g.q && g !== me); if (f) f.q = q; }, on: (): boolean => !!me, debug: (s: number): void => { if (me) me.s = s; } };
}
