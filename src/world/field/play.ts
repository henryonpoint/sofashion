import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import type { Frame } from '../../view/poses';
import { any, rnd, upright, v3 } from '../campus/kit';
import type { Person } from '../person';
import { snapGoal } from './photo';
import { GOAL, MID, type Day } from './day';

type St = 'run' | 'pass' | 'fly' | 'cross' | 'aim' | 'shot' | 'joy';
const START: Spot2 = [-8.6, MID]; const HALF = 3.6; const NEAR: Spot2 = [8.7, MID + 0.1];
/** She runs with the ball, plays it to a friend and shoots. A swipe says where to. Whatever happens, somebody has a reason to cheer. */
export function play(d: Day): void {
  const { k, w } = d; const { g } = k; let st: St = 'run'; let t = 0; let z = 0; let trick = 0; let past = 0; let rounds = 0; let fly: ((u: number) => void) | null = null; let T = 1; let mate: Person | null = null; let dive = 0; let diveTo = 0; let aim = 0; let high = 0.6; let kick = 0; let saved = false; let hop = 0; let won = 0; const seen = new Set<string>(); let friends: Person[] = []; const disc = d.p.built.props.get('podium');
  const hall = (): Partial<NonNullable<typeof w.focus>> => ({ at: v3(w.me.x + 0.7, upright() ? 0.95 : 0.9, w.me.z - 0.1), tall: upright() ? 5.2 : 3.5, wide: 2.7, yaw: 38, pitch: 10, clear: 3, ease: 5 });
  const goalView = (): Partial<NonNullable<typeof w.focus>> => ({ at: v3(10.7, upright() ? 1.0 : 1.05, MID), tall: upright() ? 6.4 : 4.2, wide: 3.6, yaw: -66, pitch: 9, clear: 4, ease: 3.2 });
  /** Her own friends are her team; without them two players of Maple Hill are. */
  const UP: Spot2 = [6.5, -2.4]; const DOWN: Spot2 = [6.7, 0.7]; const pal = (i: number): Person | undefined => k.guests[i] ?? (w.life.meeting.mates.length > i ? undefined : d.who(i ? 't2' : 't1')[0]);
  const send = (i: number, at: Spot2, face: number, then?: (q: Person) => void): void => { const q = k.guests[i]; if (!q && w.life.meeting.mates.length > i) return; if (!q) { d.call(i ? 't2' : 't1', at, face, then); return; } q.halt(); q.pace = 3; if (!d.crew.seen(q.x, q.z) && !d.crew.seen(at[0], at[1])) { q.put(at, face); then?.(q); } else q.go(d.p.grid, at, () => { q.faceAngle(face); then?.(q); }); };
  const home = (): void => { d.free('t1', 't2', 'o1', 'o2', 'keep'); };
  const spots = (): void => { d.call('o1', [-4.4, MID - 0.15], -90); d.call('o2', [-0.4, MID + 0.1], -90); send(0, UP, -75); send(1, DOWN, -105); /* The other two watch from the line then. */ w.life.meeting.mates.slice(0, 2).forEach((_, i) => d.call(i ? 't2' : 't1', i ? [2.2, -4.4] : [-6.2, -4.3], 20)); d.call('keep', [12.5, MID], -90); };
  const begin = (): void => { st = 'run'; t = 0; past = 0; seen.clear(); z = 0; trick = 0; saved = false; dive = 0; diveTo = 0; w.me.put(START, 90); d.ball.position.set(START[0] + 0.45, 0.14, START[1] + 0.12); spots(); k.look(hall()); sfx.pop(); };
  /** Which fellow she plays to: up the field or down. */
  const pass = (up: boolean): void => { if (st !== 'pass') return; mate = pal(up ? 0 : 1) ?? null; st = 'fly'; t = 0; const at = mate ? v3(mate.x - 0.35, 0.14, mate.z) : v3(6.2, 0.14, up ? -2.2 : 0.7); w.me.face(at.x, at.z); kick = 1; T = 0.95; fly = d.kick(d.ball.position.clone(), at, 0.5);  };
  const shoot = (a: number, h: number): void => { if (st !== 'aim' || t < 0.35) return; st = 'shot'; t = 0; T = 0.72; kick = 1; aim = Math.max(-1.25, Math.min(1.25, a)); high = Math.max(0.2, Math.min(1.55, h)); const near = Math.abs(aim) < 0.42; saved = rounds > 0 && won > 0 && (near ? Math.random() < 0.7 : Math.random() < 0.14); diveTo = saved ? aim : Math.abs(aim) > 0.3 ? -Math.sign(aim) * rnd(0.3, 0.9) : any([-0.9, 0.9]); w.me.face(GOAL, MID + aim); sfx.whoosh(); fly = d.kick(d.ball.position.clone(), v3(saved ? 12.35 : GOAL + 0.55, high, MID + aim), 0.35); };
  const joy = (): void => {
    st = 'joy'; t = 0; rounds++; if (!saved) won++; const keep = d.who('keep')[0]; const c = v3(w.me.x, 1, w.me.z);
    if (saved) { sfx.giggle(); d.fans.cheer(2.4); if (keep) { keep.doll.pose = 'cheer'; w.say(keep, ['s-wow', 'heart'], 2); } w.me.doll.pose = 'laugh'; if (d.score[1] < d.score[0]) g.later(1.6, () => { if (d.k.act) d.goal(1); }); } else { d.goal(0); w.me.doll.pose = 'cheer'; hop = 1.8; w.say(w.me, [d.cold ? 'fd-snow' : 'fd-soccer', 'heart'], 2); g.fx.burst([GOAL, 1.3, MID], { n: 40, cols: d.cold ? ['#ffffff', '#e2effa', '#ffd95e'] : ['#8e2f4f', '#ffd95e', '#f7ecd8', '#ff8fb8'], up: 3, out: 2.4, secs: 1.5 }); sfx.star(); if (keep) { keep.act('laugh', 2); } }
    d.done('play'); k.hud.count([0, 1, 2].map((i) => (i < Math.min(3, won) ? 1 : 0)), 'star'); w.me.faceAngle(8); k.look({ at: v3(c.x, upright() ? 1.0 : 0.95, c.z - 0.1), tall: upright() ? 4.5 : 3.0, wide: 2.8, yaw: 8, pitch: 7, clear: 3, ease: 4 });
    for (const i of [0, 1]) send(i, [w.me.x + (i ? 0.85 : -0.85), w.me.z - 0.35], i ? -14 : 14, (q) => { q.doll.pose = 'cheer'; });
  };
  const knobs = (): void => k.knobs([
    { pic: 'fd-weave', label: 'Trick', big: true, gone: () => st !== 'run', tap: () => spin() }, { pic: 'fd-pass', label: 'Pass', big: true, gone: () => st !== 'pass', tap: () => pass(Math.random() < 0.5) }, { pic: 'fd-goal', label: 'Shoot', big: true, gone: () => st !== 'aim', tap: () => shoot(any([-1, 1]) * rnd(0.5, 1.15), rnd(0.4, 1.4)) }, { pic: d.cold ? 'fd-snow' : 'fd-soccer', label: 'Again', big: true, gone: () => st !== 'joy' || t < 1.2, tap: () => { if (st === 'joy' && t >= 1.2) begin(); } }, { pic: 'camera', label: 'Photo', gone: () => st !== 'joy' || t < 1.2, tap: () => snapGoal(d) }]);
  const spin = (): void => { if (trick > 0 || st !== 'run') return; trick = 0.001; sfx.sparkle(); g.fx.burst([w.me.x, 0.3, w.me.z], { n: 12, up: 1.1, out: 1 }); d.fans.cheer(1.2); };
  d.p.on('play', () => {
    friends = []; if (!k.open({ view: { at: v3(START[0] + 0.7, 0.95, MID), tall: 5, yaw: 38, pitch: 10, clear: 3, ...hall() }, pals: [[UP[0], UP[1], -75], [DOWN[0], DOWN[1], -105]], knobs: [], flick: (x, y, s) => { const l = Math.hypot(x, y); if (st === 'run') { if (l > 0.04 && Math.abs(y) > Math.abs(x)) z = Math.max(-1.5, Math.min(1.5, z + (y > 0 ? 1.3 : -1.3))); else spin(); } else if (st === 'pass') pass(l < 0.03 ? Math.random() < 0.5 : y < 0); else if (st === 'aim') { if (l < 0.03) shoot(rnd(-1, 1), 0.8); else { const o = k.over(x, 0); shoot(Math.atan2(x, Math.max(0.05, -y)) * 1.1 + o[0] * 0, 0.35 + Math.min(1.3, l * 2 / Math.max(0.25, s * 2))); } } },
      drag: (_, __, dy) => { if (st === 'run') z = Math.max(-1.5, Math.min(1.5, z + dy * 0.012)); },
      step: (dt, time) => {
        t += dt; friends = k.guests; if (disc) disc.visible = false; kick = Math.max(0, kick - dt * 2.4); hop = Math.max(0, hop - dt); const { me } = w; const { ball } = d; const keep = d.who('keep')[0]; for (const q of [pal(0), pal(1), ...d.who('o1', 'o2', 'keep')]) if (q && st !== 'joy') q.doll.lookAt(ball.position);
        if (st === 'run') {
          const goal = MID + z; me.push(d.p.grid, 1, Math.max(-0.5, Math.min(0.5, (goal - me.z) * 1.6)), dt, 0.92); const pat = Math.abs(Math.sin(time * 5.2)); if (trick > 0) { trick += dt; if (trick > 0.75) trick = 0; } const a = trick > 0 ? trick / 0.75 * Math.PI * 2 : 0; ball.position.set(me.x + Math.cos(a) * (0.36 + pat * 0.2), 0.14 + (trick > 0 ? Math.sin(trick / 0.75 * Math.PI) * 0.35 : 0), me.z + 0.14 + Math.sin(a) * 0.4); ball.rotation.z -= dt * 11; k.look(hall());
          // The visitors stand in the way for fun: a step aside, a laugh, and she is through.
          for (const id of ['o1', 'o2']) { const q = d.who(id)[0]; if (!q || seen.has(id)) continue; if (q.x - me.x < 1.5) { seen.add(id); past++; q.halt(); const side = me.z > q.z ? -0.85 : 0.85; q.pace = 3.4; q.go(d.p.grid, [q.x + 0.15, q.z + side], () => { q.faceAngle(20); q.act(any(['laugh', 'cheer'] as const), 1.8); }); w.say(q, [any(['s-wow', 'heart', 'fd-otter'])], 1.3); sfx.giggle(); if (Math.abs(q.z - me.z) > 0.5 || trick > 0) { g.fx.burst([me.x + 0.2, 1.4, me.z], { n: 14, up: 1.4, out: 1.1, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); d.fans.cheer(1.2, 'home'); } } }
          if (me.x > HALF) { st = 'pass'; t = 0; me.halt(); me.doll.pose = 'idle'; me.face(9, me.z); ball.position.y = 0.14; k.look({ at: v3(5.2, 1, MID), tall: upright() ? 7.2 : 4.4, wide: 4.0, yaw: -62, pitch: 11, clear: 3.6, ease: 3 }); for (const i of [0, 1]) pal(i)?.act('wave', 2); }
        } else if (st === 'fly') { const u = Math.min(1, t / T); fly?.(u); if (u >= 1) { st = 'cross'; t = 0; kick = 0; fly = null; w.me.pace = 3.6; w.me.go(d.p.grid, NEAR, () => { w.me.pace = 2.65; w.me.face(GOAL, MID); }); k.look(goalView()); } }
        else if (st === 'cross') { if (t > 0.55 && !fly) { T = 1.0; const m = mate; g.later(0.5, () => { if (!k.act || st === 'joy') return; send(0, [8.6, -3.2], 60); send(1, [10.0, 2.0], 130); if (m) sfx.pick(); }); fly = d.kick(ball.position.clone(), v3(NEAR[0] + 0.4, 0.14, NEAR[1] + 0.12), 0.7); t = 0.56; } if (fly) { const u = Math.min(1, (t - 0.56) / T); fly(u); if (u >= 1 && !me.walking) { st = 'aim'; t = 0; fly = null; me.pace = 2.65; me.face(GOAL, MID); } } }
        else if (st === 'aim') { if (keep) { keep.doll.pose = 'idle'; keep.doll.group.position.z = MID + Math.sin(time * 1.7) * 0.5; } }
        else if (st === 'shot') { const u = Math.min(1, t / T); fly?.(1 - (1 - u) ** 1.3); if (u >= 1) { fly = null; if (saved) sfx.pick(); else sfx.pop(); g.later(0.25, joy); st = 'joy'; t = -9; } }
        if (st === 'shot' || (st === 'joy' && t < 0)) { dive = Math.min(1, dive + dt * 2.6); if (keep) { const e = dive * (2 - dive); keep.doll.pose = 'cheer'; keep.doll.group.position.z = MID + diveTo * e; keep.doll.group.position.y = Math.sin(dive * Math.PI) * 0.32; keep.doll.group.rotation.x = 0; keep.doll.group.rotation.z = -Math.sin(dive * Math.PI) * 0.5 * Math.sign(diveTo); } }
        else if (keep) keep.doll.group.rotation.z = 0;
        if (st === 'joy' && t > 0) { if (saved && keep) { const pw = keep.doll.palm(v3(0, 0, 0)); ball.position.set(pw.x - 0.05, pw.y, pw.z); } else { ball.position.y += (0.14 - ball.position.y) * Math.min(1, dt * 5); ball.position.x += (GOAL + 0.5 - ball.position.x) * dt; } if (t > 1.9 && me.doll.pose !== 'idle') me.doll.pose = 'idle'; if (hop > 0) me.doll.group.position.y = Math.abs(Math.sin(hop * 6)) * 0.24; for (const q of friends) if (!q.walking && t < 2) q.doll.pose = 'cheer'; }
      },
      end: () => { d.mine = false; if (disc) disc.visible = true; me0(); w.me.pace = 2.65; for (const q of d.who('keep')) q.doll.group.rotation.z = 0; ball0(); home(); for (const q of friends) { q.halt(); q.pace = 2.65; q.doll.lookAt(null); q.doll.pose = 'idle'; } w.me.put([Math.max(-12, Math.min(11.4, w.me.x)), Math.max(-4.6, Math.min(2.6, w.me.z))], 0); w.say(w.me, ['heart'], 1); } })) return;
    d.mine = true; rounds = 0; won = 0; w.me.doll.tune = (f: Frame) => { if (kick <= 0) return; const u = 1 - kick; const e = Math.sin(Math.min(1, u * 1.2) * Math.PI); const l = f.leg[1]; l.p = [0.0, 0.10 + 0.12 * e, 0.34 * e - 0.1 * (1 - e)]; l.k = [0.1, 0.5, 1]; l.r = [-0.3 * e, 0]; f.r.hips = [-0.08 * e, 0.12 * e, 0]; f.r.chest = [0.02, -0.2 * e, 0]; };
    k.hud.count([0, 0, 0], 'star'); begin(); knobs();
  });
  const me0 = (): void => { w.me.doll.tune = null; w.me.doll.group.position.y = 0; };
  const ball0 = (): void => { const o: THREE.Object3D = d.ball; if (o.position.x > 12 || o.position.y > 0.3) o.position.set(4, 0.14, MID); else o.position.y = 0.14; };
}
