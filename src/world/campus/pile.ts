import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Part } from '../../game/types';
import { store } from '../../store';
import type { Animals } from './animals';
import type { Crew, Fellow } from './crew';
import { rnd, upright, v3, type Kit } from './kit';
import { many } from '../rides/kit';

/** Where the big heap lies, the same as in tools/campus.py. */
const X = -16.2; const Z = -3.1; const N = 32;
const LEAF = ['#f3b04f', '#c9503f', '#f0954a']; const SNOW = ['#ffffff', '#eaf4ff', '#dcecfb'];
/** A run, a leap and a soft landing: golden leaves in autumn, deep snow in winter. Sweeping it together again makes it bigger, up to a very big one. */
export function pile(k: Kit, crew: Crew, zoo: Animals, winter: boolean): void {
  const { g, w } = k; const heap = k.p.built.props.get('pile'); if (!heap) return;
  let size = 1; let shown = 1; let air = false; let t = 0; let deep = 0; let friends: Fellow[] = []; const base = heap.scale.x; let sweep = 0; let sub: { f: Fellow; t: number } | null = null; let jumps = 0; let dug = false; const cols = winter ? SNOW : LEAF;
  // Real leaves that whirl up and sail down.
  const bits: { x: number; y: number; z: number; a: number; b: number; vx: number; vy: number; vz: number; on: boolean; k: number }[] = []; let sets: ReturnType<typeof many>[] | null = null; const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const P = v3(0, 0, 0); const S = v3(1, 1, 1);
  const cloud = (): void => { if (sets) return; sets = cols.map((c): ReturnType<typeof many> => { const o: Part[] = winter ? [{ s: 'ball', d: [0.07, 0.06, 0.07], p: [0, -0.06, 0], c, n: 6 }] : [{ s: 'flat', shape: 'leaf', d: [0.3, 0.22, 0.012], p: [0, 0, 0], c, n: 2 }]; return many(g, o, N, [X, 1, Z], 5); }); for (let i = 0; i < N * 3; i++) bits.push({ x: 0, y: -5, z: 0, a: rnd(0, 6), b: rnd(0, 6), vx: 0, vy: 0, vz: 0, on: false, k: rnd(0.7, 1.2) }); };
  const whirl = (n: number, x: number, up: number, out: number): void => { cloud(); for (const b of bits) { if (n <= 0) break; if (b.on && b.y > 0.1) continue; const a = rnd(0, 6.283); const r = rnd(0.2, out); Object.assign(b, { on: true, x: x + Math.cos(a) * 0.4, y: rnd(0.2, 0.5), z: Z + Math.sin(a) * 0.3, vx: Math.cos(a) * r, vz: Math.sin(a) * r * 0.7, vy: rnd(0.4, 1) * up }); n--; } g.fx.burst([x, 0.4, Z], { n: 24, cols: winter ? SNOW : ['#f3b04f', '#e2703c', '#ffd98a'], up: up * 0.8, out, size: 0.06, secs: 1.2, fall: 3 }); };
  const fall = (dt: number, time: number): void => { if (!sets) return; bits.forEach((b, i) => { if (b.on && b.y > 0.03) { b.vy = Math.max(winter ? -2.4 : -0.75, b.vy - 6.5 * dt); const drag = Math.exp(-dt * 1.6); b.vx *= drag; b.vz *= drag; b.x += (b.vx + (winter ? 0 : Math.sin(time * 3 + i) * 0.5)) * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.a += dt * 3; b.b += dt * 2.2; } Q.setFromEuler(E.set(b.y > 0.03 ? b.a : -1.45, b.b, 0)); M.compose(P.set(b.x, Math.max(0.03, b.y), b.z), Q, S.setScalar(b.on ? b.k : 0)); sets![i % 3]!.set(Math.floor(i / 3), M); }); for (const s of sets) s.done(); };

  const back = (): void => { w.me.put([X - 1.75, Z + 0.25], 90); };
  const land = (x: number, me: boolean): void => { whirl(me ? 74 : 40, x, 4.2 + size * 0.7, 2.2); sfx.brush(); sfx.whoosh(); shown = Math.min(shown, 0.62); };
  const jump = (): void => { if (air || deep > 0 && t < 0.5) return; if (deep > 0) { deep = 0; back(); } air = true; t = 0; sfx.pop(); };
  const done = (): void => {
    deep = 0.01; t = 0; jumps++; size = Math.max(0.7, size - 0.18); w.me.sit([X - 0.28, 0.16 + size * 0.12, Z + 0.1], 14, 'sit'); w.me.doll.pose = 'cheer'; sfx.giggle(); land(X, true); g.later(1.1, () => { if (deep > 0) w.me.doll.pose = 'laugh'; }); g.later(2.4, () => { if (deep > 0) w.me.doll.pose = 'sit'; });
    if (jumps === 1) { friends = crew.borrow(1, [X, Z], 16); const f = friends[0]; if (f?.q) { w.say(f.q, [winter ? 't-snowman' : 'cu-leaf', '?', 'heart'], 1.8); crew.hold(f, false); f.q.go(k.p.grid, [X + 1.7, Z + 0.35], () => { sub = { f, t: 0 }; }); } }
    else { crew.all4('cheer', 1.4, [X, Z], 7); const f = friends[0]; if (f?.q && !sub && !f.q.walking) sub = { f, t: -0.6 }; }
    if (jumps === 3) { w.say(w.me, ['heart', 's-wow'], 2); store.earn(3, 0); sfx.coin(); }
  };
  const rake = (): void => { if (air) return; if (deep > 0) { deep = 0; back(); } sweep = 0.5; size = Math.min(1.75, size + 0.22); w.me.act('work', 0.7); sfx.brush(); whirl(9, X + rnd(-0.9, 0.9), 1.3, 0.7);
    // The very big one is somebody's bed.
    if (size >= 1.75 && !dug) { dug = true; g.later(0.7, () => { whirl(24, X, 2.4, 1.5); void zoo.pop([X + 0.15, base * 1.05, Z + 0.2]).then((a) => { if (!a) return; g.fx.secret('campus-leaves', v3(X, 1.6, Z)); w.say(a.top, ['cu-dean', winter ? 't-snowman' : 'cu-leaf', 'heart'], 3); crew.all4('laugh', 2, [X, Z], 8); }); }); } };
  k.p.each((dt, time) => { if (sets) fall(dt, time); shown += (size - shown) * (1 - Math.exp(-dt * 5)); heap.scale.set(base * (0.55 + shown * 0.45), base * shown, base * (0.6 + shown * 0.4)); });
  k.p.on('pile', () => {
    if (k.act) return; jumps = 0; t = 0; air = false; deep = 0; const tall = upright();
    if (!k.open({ view: { at: v3(X - (tall ? 0.35 : 0), tall ? 1.1 : 1.25, Z), tall: tall ? 6.4 : 4.4, wide: 4.3, pitch: 9, ease: 4, clear: 3.6 }, leave: 'Enough',
      knobs: [{ pic: 'cu-rake', label: winter ? 'Bigger' : 'Rake', tap: rake, lit: () => deep > 0 && size < 0.9 }, { pic: winter ? 'cu-flake' : 'cu-leaf', label: 'Jump!', big: true, tap: jump, lit: () => !air && deep === 0 }, { pic: winter ? 'cu-ball' : 'cu-toss', label: 'Throw', tap: () => { if (air) return; w.me.doll.pose = 'cheer'; whirl(16, deep > 0 ? X : X - 1, 3.4, 1.1); sfx.whoosh(); g.later(1, () => { if (!air) w.me.doll.pose = deep > 0 ? 'laugh' : 'idle'; }); } }],
      flick: (x, y) => { if (y < -0.06 || (x === 0 && y === 0)) jump(); },
      step: (dt) => {
        t += dt; const d = w.me.doll; const o = d.group;
        if (air) { // three quick steps, then up and over in an arc
          if (t < 0.45) { d.pose = 'walk'; d.speed = 4; o.position.x = w.me.x = X - 1.75 + t / 0.45 * 0.75; o.rotation.y = Math.PI / 2; } else { const u = Math.min(1, (t - 0.45) / 0.85); d.pose = 'cheer'; o.position.set(X - 1 + u * 0.72, 0.3 * u + Math.sin(u * Math.PI) * 1.25, Z + 0.25 - 0.15 * u); o.rotation.y = Math.PI / 2 - u * 1.3; o.rotation.x = Math.sin(u * Math.PI) * 0.35; if (u >= 1) { air = false; o.rotation.x = 0; done(); } }
        } else if (deep > 0) deep += dt;
        if (sub?.f.q) { const q = sub.f.q; const p = q.doll.group; if (sub.t === 0 || (sub.t < 0 && sub.t + dt >= 0)) q.put([X + 1.7, Z + 0.35], -90); sub.t += dt; if (sub.t > 0) { const u = Math.min(1, sub.t / 0.95); q.doll.pose = 'cheer'; p.position.set(X + 1.7 - u * 1.3, 0.2 * u + Math.sin(u * Math.PI) * 1.05, Z + 0.35 - u * 0.4); if (u >= 1) { q.sit([X + 0.4, 0.18, Z + 0.06], -18, 'laugh'); land(X + 0.7, false); sfx.giggle(); const f = sub.f; sub = null; g.later(3.2, () => { if (f.q?.sitting && k.act) f.q.put([X + 1.7, Z + 0.35], -60); }); } } }
        sweep = Math.max(0, sweep - dt);
      },
      end: () => { w.me.doll.group.rotation.x = 0; back(); size = Math.max(size, 1); sub = null; crew.back(friends); friends = []; zoo.down(); } })) return;
    back(); w.me.faceAngle(60); if (winter) crew.all4('wave', 1.5, [X, Z], 8);
  });
}
