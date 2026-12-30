import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import { store } from '../../store';
import type { Person } from '../person';
import { C, O, S } from '../rides/kit';
import type { Crew } from './crew';
import { any, rnd, upright, v3, type Kit } from './kit';

const ME: Spot2 = [4.5, -1.3]; const STATUE = v3(0, 2.93, -5); const YAW = (): number => (upright() ? -56 : -40);
const view = (): { at: THREE.Vector3; tall: number; wide: number; yaw: number; pitch: number; ease: number; clear: number } => ({ at: v3(6.5, upright() ? 1.0 : 1.2, -1.4), tall: upright() ? 6.6 : 4.3, wide: 3.7, yaw: YAW(), pitch: 11, ease: 3.5, clear: 3.3 });
/** A round shadow on the grass where something will come down. */
const ring = (k: Kit): THREE.Mesh => { const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.38, 30).rotateX(-Math.PI / 2), k.g.keep(new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.9, depthWrite: false }))); m.visible = false; return k.g.add(m); };

/** Frisbee on the green. A flick throws it; when it sails back she jumps for it. Every catch counts, and what is not caught just lands softly. */
export function frisbee(k: Kit, crew: Crew): void {
  const { g, w } = k; type St = 'hold' | 'out' | 'theirs' | 'back' | 'grass' | 'fetch'; let st: St = 'hold'; let t = 0; let T = 1; const a = v3(0, 0, 0); const b = v3(0, 0, 0); let bend = 0; let who: Person | null = null; let passes = 0; let stars = 0; let jumped = false; let good = false; let pals: Person[] = []; let leap = 0; let hop: Person | null = null; let hopT = 0; let gold = 0; let hatT = 0; let shine = 0;
  const parts = [C(0.19, 0.022, 0, -0.012, 0, '#8e2f4f', 24), O(0.185, 0.022, 0, -0.004, 0, '#a83d60', 24, { e: [90, 0, 0] }), C(0.11, 0.006, 0, 0.011, 0, '#f7ecd8', 20), S(0.05, 0.006, 0.05, 0, 0.014, 0, '#e8b04a', 8)]; const disc = g.make(parts); disc.visible = false; const spot = ring(k); const P = v3(0, 0, 0);
  const fly = (from: THREE.Vector3, to: THREE.Vector3, next: St, slow = 1): void => { a.copy(from); b.copy(to); T = (0.75 + from.distanceTo(to) * 0.13) * slow; t = 0; bend = rnd(-0.7, 0.7); st = next; sfx.whoosh(); };
  const hand = (q: Person): THREE.Vector3 => q.doll.palm(v3(0, 0, 0));
  const mine = (): void => { st = 'hold'; t = 0; who = null; spot.visible = false; w.me.doll.pose = 'idle'; w.me.face(7.6, -1.4); };
  const caught = (star: boolean): void => { passes++; if (star) { stars++; gold = 1.4; leap = 0.001; sfx.sparkle(); g.fx.burst(disc.position, { n: 22, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'], up: 1.6, out: 1.2 }); } else sfx.pick(); k.hud.count([0, 1, 2, 3, 4].map((i) => (i < stars ? 1 : 0)));
    if (stars === 5) { stars = 0; shine = 14; store.earn(5, 0); sfx.star(); g.later(0.3, () => { crew.all4('cheer', 2, ME, 9); w.say(w.me, ['s-wow', 'heart'], 2); g.fx.burst([ME[0], 2, ME[1]], { n: 50, up: 3.4, out: 2.2, secs: 1.6 }); k.hud.count([0, 0, 0, 0, 0]); }); } mine(); };
  const toss = (dir: Spot2, far: number): void => {
    if (st !== 'hold' || t < 0.25) return; const from = hand(w.me); const len = Math.hypot(...dir) || 1; const u = [dir[0] / len, dir[1] / len] as const; w.me.act('wave', 0.6); w.me.face(ME[0] + u[0], ME[1] + u[1]);
    // Off to the side stands the bronze cat. A disc looks good on it.
    if (u[0] < -0.45 && u[1] < 0.35) { fly(from, STATUE, 'fetch', 1.15); bend = 0.5; k.look({ at: v3(2.2, 1.7, -3), tall: upright() ? 9 : 5.6, clear: 5 }); hatT = 0; return; }
    const to = v3(Math.min(9.1, Math.max(5.6, ME[0] + u[0] * far)), 1.12, Math.min(0.3, Math.max(-4, ME[1] + u[1] * far))); const near = [...pals].sort((p, q) => Math.hypot(p.x - to.x, p.z - to.z) - Math.hypot(q.x - to.x, q.z - to.z))[0]; if (!near) { fly(from, to, 'grass'); return; }
    who = near; near.halt(); near.go(k.p.grid, [to.x, to.z]); near.pace = 3.2; fly(from, to, 'out');
  };
  const answer = (): void => { // they pass it on once in a while, then it comes back
    if (!who) return; const q = who; const other = pals.find((o) => o !== q); q.act('wave', 0.6); if (other && Math.random() < 0.3) { who = other; q.face(other.x, other.z); fly(hand(q), v3(other.x, 1.15, other.z), 'out'); return; } q.face(...ME); jumped = false; fly(hand(q), v3(ME[0] + 0.12, rnd(1.35, 1.7), ME[1] + 0.1), 'back', 1.25); w.me.face(q.x, q.z);
  };
  const reach = (): void => { if (st !== 'back' || jumped) return; jumped = true; leap = 0.001; sfx.pop(); good = t / T > 0.72; };
  k.p.on('frisbee', () => {
    pals = crew.who('f1', 'f2'); if (!k.open({ view: view(), pals: [[ME[0] - 1.1, ME[1] - 1.1], [ME[0] - 0.1, ME[1] - 1.7]], knobs: [{ pic: 'cu-frisbee', label: 'Throw', big: true, gone: () => st === 'back', tap: () => toss([rnd(0.8, 1), rnd(-0.5, 0.35)], rnd(3, 4.6)) }, { pic: 'cu-catch', label: 'Catch!', big: true, gone: () => st !== 'back', lit: () => st === 'back' && t / T > 0.72, tap: reach }],
      flick: (x, y, secs) => { if (st === 'back') { reach(); return; } if (st !== 'hold') return; const l = Math.hypot(x, y); if (l < 0.03) { toss([1, rnd(-0.4, 0.3)], 3.4); return; } toss(k.over(x, y), Math.min(5.4, 2.3 + l * 5 + Math.min(1.6, l / Math.max(0.06, secs) * 0.5))); },
      step: (dt, time) => {
        t += dt; gold -= dt; if (pals.length < 2) { pals = crew.who('f1', 'f2'); for (const f of ['f1', 'f2']) { const q = crew.of(f); if (q) q.busy = true; } } shine -= dt; const u = Math.min(1, t / T); disc.rotation.y = time * (st === 'hold' ? 0 : 16); w.me.doll.lookAt(st === 'hold' ? null : disc.position); for (const q of pals) q.doll.lookAt(disc.position);
        if (st === 'hold') { w.me.doll.palm(P); disc.position.set(P.x, P.y + 0.02, P.z + 0.03); disc.rotation.set(0.3, 0, 0.25); }
        else if (st === 'theirs') { if (who) { who.doll.palm(P); disc.position.copy(P); disc.rotation.set(0.3, 0, 0.25); } if (t > 0.75) answer(); }
        else if (st === 'grass') { disc.position.set(b.x, 0.05, b.z); disc.rotation.x = 0; if (t > 1.1) { sfx.pick(); mine(); } }
        else {
          const s = 1 - (1 - u) ** 1.25; disc.position.lerpVectors(a, b, s); const side = Math.sin(u * Math.PI) * bend; const dx = b.x - a.x; const dz = b.z - a.z; const l = Math.hypot(dx, dz) || 1; disc.position.x += -dz / l * side; disc.position.z += dx / l * side; disc.position.y += Math.sin(u * Math.PI) * (0.35 + l * 0.11) + Math.sin(time * 5) * 0.03; disc.rotation.x = Math.cos(u * 3) * 0.12; disc.rotation.z = -bend * 0.4 * Math.sin(u * Math.PI);
          if ((shine > 0 || gold > 0) && Math.random() < dt * 40) g.fx.burst(disc.position, { n: 2, up: 0.2, out: 0.3, size: 0.07, secs: 0.8, fall: 0.6 });
          if (st === 'back') { spot.visible = true; spot.position.set(b.x, 0.03, b.z); spot.scale.setScalar(2.4 - 1.4 * u); }
          if (u >= 1 || st === 'back' && jumped && good && u > 0.93) {
            if (st === 'out' && who) { const q = who; q.halt(); q.act('cheer', 0.7); hop = q; hopT = 0; passes++; sfx.pick(); st = 'theirs'; t = 0; }
            else if (st === 'back') { if (jumped) caught(good); else if (Math.random() < 0.5) { caught(false); w.me.act('hold', 0.8); } else { st = 'grass'; t = 0; b.set(ME[0] + 0.5, 0, ME[1] + 0.25); spot.visible = false; sfx.pop(); w.me.act('laugh', 1); w.say(w.me, ['cu-frisbee', 's-wow'], 1.4); } }
            else if (st === 'fetch') { disc.position.copy(STATUE); disc.rotation.set(0.12, 0, 0.16); if (!hatT) { hatT = 0.01; sfx.pop(); sfx.giggle(); crew.all4('laugh', 2.4, ME, 9); w.me.act('laugh', 2); g.fx.burst(STATUE, { n: 26, up: 2, out: 1.2 }); g.fx.secret('campus-hat', v3(0, 3.5, -5)); } hatT += dt; if (hatT > 3.2) { hatT = 0; k.look(view()); fly(STATUE, v3(ME[0], 1.3, ME[1]), 'back'); jumped = false; } }
          }
        }
        if (leap > 0) { leap += dt; const j = leap / 0.62; if (j >= 1) { leap = 0; } else { w.me.doll.pose = 'cheer'; w.me.doll.group.position.y += Math.sin(j * Math.PI) * 0.42; } if (!leap) w.me.doll.pose = 'idle'; }
        if (hop) { hopT += dt; if (hopT > 0.5) hop = null; else hop.doll.group.position.y += Math.sin(hopT * 2 * Math.PI) * 0.3; }
      },
      end: () => { disc.visible = false; spot.visible = false; leap = 0; for (const f of ['f1', 'f2']) { const q = crew.of(f); if (q) { q.busy = false; q.q!.doll.lookAt(null); q.q!.pace = 1.6; crew.rest(q); } } if (passes > 5 && store.once('campus:frisbee')) store.earn(5, 0); } })) return;
    for (const f of ['f1', 'f2']) { const q = crew.of(f); if (q) q.busy = true; } disc.visible = true; passes = stars = 0; w.me.put(ME, 90); mine(); t = 1; k.hud.count([0, 0, 0, 0, 0]); pals.forEach((q) => { q.face(...ME); q.act('wave', 1.2); });
  });
}

/** Snowballs instead, when it is white: soft ones, thrown from behind a low wall. Everybody gets some and everybody laughs. */
export function snowballs(k: Kit, crew: Crew): void {
  const { g, w } = k; interface Ball { o: THREE.Object3D; a: THREE.Vector3; b: THREE.Vector3; t: number; T: number; to: Person | null } let balls: Ball[] = []; let pals: Person[] = []; let wait = 2; let hits = 0; let low = 0; let ready = 0; let hat = 0; let round = 0;
  const cap = k.p.built.props.get('snowhat'); const cp = cap?.position.clone();
  const throwIt = (from: THREE.Vector3, to: THREE.Vector3, who: Person | null, slow = 1): void => { const o = g.make([S(0.085, 0.085, 0.085, 0, -0.085, 0, '#ffffff', 9)]); balls.push({ o, a: from, b: to, t: 0, T: (0.4 + from.distanceTo(to) * 0.09) * slow, to: who }); sfx.whoosh(); };
  const puff = (at: THREE.Vector3): void => { g.fx.burst(at, { n: 26, cols: ['#ffffff', '#eaf4ff', '#cfe4f7'], up: 1.5, out: 1.1, size: 0.1, secs: 0.8 }); sfx.pop(); };
  const toss = (dir: Spot2): void => { if (ready > 0) return; ready = 0.35; w.me.act('wave', 0.45); const from = w.me.doll.palm(v3(0, 0, 0)); const l = Math.hypot(...dir) || 1; const u = [dir[0] / l, dir[1] / l] as const; let best: Person | null = null; let d = 0.88; for (const q of pals) { const e = Math.hypot(q.x - ME[0], q.z - ME[1]) || 1; const s = ((q.x - ME[0]) * u[0] + (q.z - ME[1]) * u[1]) / e; if (s > d) { d = s; best = q; } }
    const man = v3(8.9, 1.5, -3.6); const sm = ((man.x - ME[0]) * u[0] + (man.z - ME[1]) * u[1]) / Math.hypot(man.x - ME[0], man.z - ME[1]); if (sm > d && sm > 0.94) throwIt(from, man, null); else if (best) throwIt(from, v3(best.x, 1.15, best.z), best); else throwIt(from, v3(ME[0] + u[0] * 4, 0.05, ME[1] + u[1] * 4), null); w.me.face(ME[0] + u[0], ME[1] + u[1]); };
  k.p.on('snowballs', () => {
    pals = crew.who('f1', 'f2'); if (!k.open({ view: view(), pals: [[ME[0] - 1.1, ME[1] - 1.1], [ME[0] - 0.1, ME[1] - 1.7]], knobs: [{ pic: 'cu-duck', label: 'Duck', hold: (on) => { low = on ? 1 : 0; } }, { pic: 'cu-ball', label: 'Throw', big: true, tap: () => { const q = any(pals); toss(q ? [q.x - ME[0], q.z - ME[1]] : [1, 0]); } }], flick: (x, y) => { if (Math.hypot(x, y) < 0.03) { const q = any(pals); toss(q ? [q.x - ME[0], q.z - ME[1]] : [1, 0]); } else toss(k.over(x, y)); },
      step: (dt, time) => {
        ready -= dt; if (pals.length < 2) { pals = crew.who('f1', 'f2'); for (const f of ['f1', 'f2']) { const q = crew.of(f); if (q) q.busy = true; } } if (cap && cp) { if (hat > 0) { hat = Math.max(0, hat - dt * 0.7); const u = 1 - hat; cap.position.set(cp.x, cp.y + Math.sin(u * Math.PI) * 1.1, cp.z); cap.rotation.y = u * 12.57; } }
        w.me.doll.group.scale.y += ((low ? 0.62 : 1) * w.me.doll.group.scale.x - w.me.doll.group.scale.y) * (1 - Math.exp(-dt * 14));
        pals.forEach((q, i) => { const up = Math.sin(time * 0.9 + i * 2.6) > -0.45; q.doll.group.scale.y += ((up ? 1 : 0.62) * q.doll.group.scale.x - q.doll.group.scale.y) * (1 - Math.exp(-dt * 9)); });
        if ((wait -= dt) < 0 && pals.length) { wait = rnd(1.8, 3.2); const q = pals[round++ % pals.length]!; q.act('wave', 0.6); q.face(...ME); throwIt(q.doll.palm(v3(0, 0, 0)), v3(ME[0], 1.3, ME[1]), w.me, 2.1); }
        for (const s of [...balls]) { s.t += dt; const u = Math.min(1, s.t / s.T); s.o.position.lerpVectors(s.a, s.b, u); s.o.position.y += Math.sin(u * Math.PI) * 0.7; if (u < 1) continue; balls = balls.filter((q) => q !== s); g.drop(s.o);
          if (s.to === w.me) { if (low) { sfx.giggle(); w.say(w.me, ['s-wow'], 1); continue; } puff(s.b); w.me.act('laugh', 1.2); sfx.giggle(); continue; }
          puff(s.b); if (s.to) { hits++; s.to.act('laugh', 1.3); sfx.giggle(); if (hits % 3 === 0) w.say(s.to, any([['heart'], ['s-wow', 'heart'], ['t-snowman']]), 1.4); } else if (s.b.y > 1) { hat = 1; sfx.sparkle(); hits++; w.say(v3(8.9, 2.6, -3.6), ['s-wow', 'heart'], 1.6); } k.hud.count(Array.from({ length: 5 }, (_, i) => (i < hits % 6 ? 1 : 0)), 'cu-flake'); if (hits % 6 === 5) { sfx.star(); crew.all4('cheer', 1.6, ME, 9); g.fx.burst([6.6, 2, -1.4], { n: 60, cols: ['#ffffff', '#dff0ff', '#ffe9a8'], up: 3, out: 3, secs: 1.8, fall: 2 }); }
        }
      },
      end: () => { low = 0; w.me.doll.group.scale.y = w.me.doll.group.scale.x; for (const s of balls) g.drop(s.o); balls = []; if (cap && cp) { cap.position.copy(cp); cap.rotation.y = 0; } for (const f of ['f1', 'f2']) { const q = crew.of(f); if (q) { q.busy = false; q.q!.doll.group.scale.y = q.q!.doll.group.scale.x; crew.rest(q); } } if (hits > 4 && store.once('campus:snowballs')) store.earn(5, 0); } })) return;
    hits = 0; wait = 2.4; for (const f of ['f1', 'f2']) { const q = crew.of(f); if (q) q.busy = true; } w.me.put(ME, 90); pals.forEach((q) => { q.face(...ME); q.act('wave', 1.2); }); k.hud.count([0, 0, 0, 0, 0], 'cu-flake');
  });
}
