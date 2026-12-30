import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { kit } from '../../game/guys';
import { MAX_OUTFITS } from '../../game/save';
import type { Part, Spot2 } from '../../game/types';
import { store } from '../../store';
import type { Frame } from '../../view/poses';
import { any, rnd, upright, v3 } from '../campus/kit';
import type { Person } from '../person';
import { B, F, O } from '../rides/kit';
import { snapGoal } from './photo';
import { GOAL, MID, type Day } from './day';

/** A parcel with a bow; without the lid it is the first two parts. */
const PARCEL: Part[] = [B(0.44, 0.24, 0.32, 0, 0, 0, '#f7ecd8', { r: 0.02 }), B(0.07, 0.245, 0.325, 0, 0, 0, '#e8b04a', { r: 0 }), B(0.48, 0.07, 0.36, 0, 0.235, 0, '#8e2f4f', { r: 0.02 }), B(0.07, 0.075, 0.365, 0, 0.235, 0, '#e8b04a', { r: 0 }), O(0.06, 0.018, 0.06, 0.34, 0, '#e8b04a', 12, { e: [0, 0, -30] }), O(0.06, 0.018, -0.06, 0.34, 0, '#e8b04a', 12, { e: [0, 0, 30] })];
/** The team shirt, held up by nothing but joy. */
const SHIRT: Part[] = [B(0.36, 0.42, 0.09, 0, 0, 0, '#8e2f4f', { r: 0.035 }), B(0.17, 0.2, 0.085, 0.215, 0.235, 0, '#8e2f4f', { r: 0.03, e: [0, 0, 38] }), B(0.17, 0.2, 0.085, -0.215, 0.235, 0, '#8e2f4f', { r: 0.03, e: [0, 0, -38] }), O(0.075, 0.016, 0, 0.41, 0.012, '#f7ecd8', 14, { e: [72, 0, 0] }), F('star', 0.17, 0.17, 0.012, 0, 0.13, 0.05, '#f7ecd8', 1), F('star', 0.1, 0.1, 0.012, 0, 0.165, 0.058, '#e8b04a', 1), B(0.365, 0.03, 0.094, 0, 0.03, 0, '#f7ecd8', { r: 0.01 })];

type St = 'run' | 'pass' | 'fly' | 'cross' | 'aim' | 'shot' | 'joy' | 'gift';
/** She runs across the picture and a little towards it: her face shows, and the full stands are behind her all the way. */
const START: Spot2 = [-2.6, -3.1]; const HALF = 4.6; const NEAR: Spot2 = [10.0, -1.7]; const lane = (x: number): number => START[1] + (x - START[0]) * 0.42;
/** She runs with the ball, plays it to a friend and shoots. A swipe says where to. Whatever happens, somebody has a reason to cheer. */
export function play(d: Day): void {
  const { k, w } = d; const { g } = k; let st: St = 'run'; let t = 0; let z = 0; let trick = 0; let past = 0; let rounds = 0; let fly: ((u: number) => void) | null = null; let T = 1; let mate: Person | null = null; let dive = 0; let diveTo = 0; let aim = 0; let high = 0.6; let kick = 0; let saved = false; let hop = 0; let won = 0; const seen = new Set<string>(); let friends: Person[] = []; const disc = d.p.built.props.get('podium');
  const see = (x: number, z: number, y: number, tall: number, wide: number, yaw: number, ease: number, flat = tall): Partial<NonNullable<typeof w.focus>> => ({ at: v3(x, y, z), tall: upright() ? tall : flat, wide, yaw, pitch: 4, clear: 3, ease });
  const hall = (): Partial<NonNullable<typeof w.focus>> => see(w.me.x + 0.25, w.me.z, 0.98, 3.7, 1.7, st === 'run' ? 20 : 34, 6, 3.0);
  /** Close to her: the goal keeper waits at the edge. When the ball flies the picture goes along. */
  const goalView = (on = false): Partial<NonNullable<typeof w.focus>> => ({ ...see(NEAR[0] + (on ? 1.5 : 0.45), NEAR[1] + (on ? 0.4 : 0.1), 1.05, on ? 5.4 : 4.2, on ? 2.7 : 1.95, 36, on ? 5 : 4, on ? 3.7 : 3.3), clear: on ? 5 : 3 });
  /** Her own friends are her team; without them two players of Maple Hill are. */
  const UP: Spot2 = [HALF - 1.25, lane(HALF) - 1.4]; const DOWN: Spot2 = [HALF + 0.6, lane(HALF) - 1.15]; const pal = (i: number): Person | undefined => k.guests[i] ?? (w.life.meeting.mates.length > i ? undefined : d.who(i ? 't2' : 't1')[0]);
  const send = (i: number, at: Spot2, face: number, then?: (q: Person) => void): void => { const q = k.guests[i]; if (!q && w.life.meeting.mates.length > i) return; if (!q) { d.call(i ? 't2' : 't1', at, face, then); return; } q.halt(); q.pace = 3; if (!d.crew.seen(q.x, q.z) && !d.crew.seen(at[0], at[1])) { q.put(at, face); then?.(q); } else q.go(d.p.grid, at, () => { q.faceAngle(face); then?.(q); }); };
  const home = (): void => { d.free('t1', 't2', 'o1', 'o2', 'keep'); };
  const spots = (): void => { d.call('o1', [0.0, lane(0) - 0.1], -80); d.call('o2', [2.7, lane(2.7) + 0.1], -80); send(0, UP, 40); send(1, DOWN, -20); /* The other two watch from the line then. */ w.life.meeting.mates.slice(0, 2).forEach((_, i) => d.call(i ? 't2' : 't1', i ? [2.6, -5.0] : [-4.6, -5.0], 20)); d.call('keep', [12.1, MID - 0.1], -100); };
  const begin = (): void => { st = 'run'; t = 0; past = 0; seen.clear(); z = 0; trick = 0; saved = false; dive = 0; diveTo = 0; w.me.put(START, 67); d.ball.position.set(START[0] + 0.45, 0.14, START[1] + 0.12); spots(); k.look(hall()); sfx.pop(); };
  /** Which fellow she plays to: up the field or down. */
  const pass = (up: boolean): void => { if (st !== 'pass') return; mate = pal(up ? 0 : 1) ?? null; st = 'fly'; t = 0; const at = mate ? v3(mate.x + (up ? 0.2 : -0.2), 0.14, mate.z + 0.34) : v3((up ? UP : DOWN)[0], 0.14, (up ? UP : DOWN)[1] + 0.3); w.me.face(at.x, at.z); kick = 1; T = 0.95; fly = d.kick(d.ball.position.clone(), at, 0.5);  };
  const shoot = (a: number, h: number): void => { if (st !== 'aim' || t < 0.35) return; st = 'shot'; t = 0; T = 0.72; kick = 1; aim = Math.max(-1.25, Math.min(1.25, a)); high = Math.max(0.2, Math.min(1.55, h)); const near = Math.abs(aim) < 0.42; saved = rounds > 0 && won > 0 && (near ? Math.random() < 0.7 : Math.random() < 0.14); diveTo = saved ? aim : Math.abs(aim) > 0.3 ? -Math.sign(aim) * rnd(0.3, 0.9) : any([-0.9, 0.9]); w.me.face(GOAL, MID + aim); sfx.whoosh(); fly = d.kick(d.ball.position.clone(), v3(saved ? 11.95 : GOAL + 0.55, high, MID + aim), 0.35); k.look(goalView(true)); };
  const TURN = 30; const RAD = TURN * Math.PI / 180;
  const joy = (): void => {
    st = 'joy'; t = 0; rounds++; if (!saved) won++; const keep = d.who('keep')[0]; const c = v3(w.me.x, 1, w.me.z);
    if (saved) { sfx.giggle(); d.fans.cheer(2.4); if (keep) { keep.doll.pose = 'cheer'; w.say(keep, ['s-wow', 'heart'], 2); } w.me.doll.pose = 'laugh'; if (d.score[1] < d.score[0]) g.later(1.6, () => { if (d.k.act) d.goal(1); }); } else { d.goal(0); w.me.doll.pose = 'cheer'; hop = 1.8; w.say(w.me, [d.cold ? 'fd-snow' : 'fd-soccer', 'heart'], 2); g.fx.burst([GOAL, 1.3, MID], { n: 40, cols: d.cold ? ['#ffffff', '#e2effa', '#ffd95e'] : ['#8e2f4f', '#ffd95e', '#f7ecd8', '#ff8fb8'], up: 3, out: 2.4, secs: 1.5 }); sfx.star(); if (keep) { keep.act('laugh', 2); } }
    d.done('play'); if (own()) news = true; k.hud.count([0, 1, 2].map((i) => (i < Math.min(3, won) ? 1 : 0)), 'star'); if (keep) g.later(0.9, () => { if (d.k.act && (st === 'joy' || st === 'gift')) keep.go(d.p.grid, [12.6, -3.2], () => { keep.faceAngle(-60); }); }); /* out of the picture of the three */ w.me.faceAngle(TURN); k.look(see(c.x, c.z, 1.05, 4.4, 2.15, TURN, 4, 3.1));
    for (const i of [0, 1]) { const s = i ? 0.76 : -0.76; send(i, [w.me.x + s * Math.cos(RAD) - 0.45 * Math.sin(RAD), w.me.z - s * Math.sin(RAD) - 0.45 * Math.cos(RAD)], TURN + (i ? -12 : 12), (q) => { q.doll.pose = 'cheer'; }); }
  };
  /** After her first game the shirt is hers: a parcel on the grass, a jump, and it hangs in the closet. */
  let box: THREE.Object3D | null = null; let shirt: THREE.Object3D | null = null; let rise = 0;
  const own = (): boolean => { const first = store.once('field:shirt'); if (first) { const { me } = store; const { owned } = store.get(); if (!owned.includes('football-tee')) store.set({ owned: [...owned, 'football-tee'] }); if (me.saved.length < MAX_OUTFITS) store.set({ people: store.get().people.map((q) => (q === me ? { ...q, saved: [...q.saved, kit(d.kit)] } : q)) }); } return first; };
  const gift = (): void => { st = 'gift'; t = 0; rise = 0; const s = v3(w.me.x + Math.sin(RAD) * 0.62, 0, w.me.z + Math.cos(RAD) * 0.62); box = g.make(PARCEL); box.position.copy(s); box.rotation.y = RAD; sfx.ding(); w.me.doll.pose = 'idle'; w.say(w.me, ['gift', '?'], 1.4); k.hud.count(null); k.look(see(w.me.x, w.me.z, 0.92, 3.7, 2.0, TURN, 4, 2.7));
    g.later(1.3, () => { if (!box || st !== 'gift') return; g.fx.burst([s.x, 0.4, s.z], { n: 34, up: 3, out: 1.5, cols: ['#8e2f4f', '#ffd95e', '#f7ecd8', '#ff8fb8'] }); sfx.star(); g.drop(box); box = g.make(PARCEL.slice(0, 2)); box.position.copy(s); box.rotation.y = RAD; shirt = g.make(SHIRT); shirt.position.copy(s); shirt.rotation.y = RAD; w.me.doll.pose = 'cheer'; for (const i of [0, 1]) { const q = pal(i); if (q) q.doll.pose = 'cheer'; } d.fans.cheer(3); g.later(1.5, () => { if (st === 'gift') w.me.doll.pose = 'idle'; }); }); };
  const mine = (wearIt: boolean): void => { if (st !== 'gift' || t < 2) return; if (wearIt) { home2 = true; sfx.sparkle(); } else sfx.pick(); w.say(w.me, ['fd-shirt', 'heart'], 1.8); tidy(); st = 'joy'; t = 1.3; k.hud.count([0, 1, 2].map((i) => (i < Math.min(3, won) ? 1 : 0)), 'star'); };
  const tidy = (): void => { g.drop(box); g.drop(shirt); box = shirt = null; };
  let news = false; /** She goes home in it. */ let home2 = false;
  const knobs = (): void => k.knobs([
    { pic: 'fd-shirt', label: 'Wear it', big: true, gone: () => st !== 'gift' || t < 2, tap: () => mine(true) }, { pic: 'hanger', label: 'Keep it', big: true, gone: () => st !== 'gift' || t < 2, tap: () => mine(false) },
    { pic: 'fd-weave', label: 'Trick', big: true, gone: () => st !== 'run', tap: () => spin() }, { pic: 'fd-pass', label: 'Pass', big: true, gone: () => st !== 'pass', tap: () => pass(Math.random() < 0.5) }, { pic: 'fd-goal', label: 'Shoot', big: true, gone: () => st !== 'aim', tap: () => shoot(any([-1, 1]) * rnd(0.5, 1.15), rnd(0.4, 1.4)) }, { pic: d.cold ? 'fd-snow' : 'fd-soccer', label: 'Again', big: true, gone: () => st !== 'joy' || t < 1.2 || news, tap: () => { if (st === 'joy' && t >= 1.2 && !news) begin(); } }, { pic: 'camera', label: 'Photo', gone: () => st !== 'joy' || t < 1.2 || news, tap: () => snapGoal(d) }]);
  const spin = (): void => { if (trick > 0 || st !== 'run') return; trick = 0.001; sfx.sparkle(); g.fx.burst([w.me.x, 0.3, w.me.z], { n: 12, up: 1.1, out: 1 }); d.fans.cheer(1.2); };
  d.p.on('play', () => {
    friends = []; if (!k.open({ view: { at: v3(START[0], 0.95, START[1]), tall: 3.7, ...hall() }, pals: [[UP[0], UP[1], 40], [DOWN[0], DOWN[1], -20]], knobs: [], flick: (x, y, s) => { const l = Math.hypot(x, y); if (st === 'run') { if (l > 0.04 && Math.abs(y) > Math.abs(x)) z = Math.max(-1.1, Math.min(1.1, z + (y > 0 ? 0.95 : -0.95))); else spin(); } else if (st === 'pass') pass(l < 0.03 ? Math.random() < 0.5 : x < 0 /* the one on her left hand in the picture, or the one on the right */); else if (st === 'aim') { if (l < 0.03) shoot(rnd(-1, 1), 0.8); else { const o = k.over(x, y); shoot(Math.max(-1.2, Math.min(1.2, o[1] * 5)), 0.35 + Math.min(1.3, l * 2 / Math.max(0.25, s * 2))); } } },
      drag: (_, __, dy) => { if (st === 'run') z = Math.max(-1.1, Math.min(1.1, z + dy * 0.012)); },
      step: (dt, time) => {
        t += dt; friends = k.guests; if (disc) disc.visible = false; kick = Math.max(0, kick - dt * 2.4); hop = Math.max(0, hop - dt); const { me } = w; const { ball } = d; const keep = d.who('keep')[0]; for (const q of [pal(0), pal(1), ...d.who('o1', 'o2', 'keep')]) if (q && st !== 'joy') q.doll.lookAt(ball.position);
        if (st === 'run') {
          const goal = lane(me.x + 0.6) + z; me.push(d.p.grid, 1, Math.max(-0.7, Math.min(0.9, (goal - me.z) * 1.3)), dt, 0.86); const pat = Math.abs(Math.sin(time * 5.2)); if (trick > 0) { trick += dt; if (trick > 0.75) trick = 0; } const a = trick > 0 ? trick / 0.75 * Math.PI * 2 : 0; ball.position.set(me.x + Math.cos(a) * (0.36 + pat * 0.2), 0.14 + (trick > 0 ? Math.sin(trick / 0.75 * Math.PI) * 0.35 : 0), me.z + 0.26 + Math.sin(a) * 0.4); ball.rotation.z -= dt * 11; k.look(hall());
          // The visitors stand in the way for fun: a step aside, a laugh, and she is through.
          for (const id of ['o1', 'o2']) { const q = d.who(id)[0]; if (!q || seen.has(id)) continue; if (q.x - me.x < 1.5) { seen.add(id); past++; q.halt(); const side = -0.9; /* Never between her and us. */ q.pace = 3.4; q.go(d.p.grid, [q.x + 0.15, q.z + side], () => { q.faceAngle(24); q.act(any(['laugh', 'cheer'] as const), 1.8); }); w.say(q, [any(['s-wow', 'heart', 'fd-otter'])], 1.3); sfx.giggle(); if (Math.abs(q.z - me.z) > 0.5 || trick > 0) { g.fx.burst([me.x + 0.2, 1.4, me.z], { n: 14, up: 1.4, out: 1.1, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); d.fans.cheer(1.2, 'home'); } } }
          if (me.x > HALF) { st = 'pass'; t = 0; me.halt(); me.doll.pose = 'idle'; me.faceAngle(38); ball.position.set(me.x + 0.2, 0.14, me.z + 0.36); k.look(see(HALF + 0.12, lane(HALF) - 0.2, 1.05, 4.6, 2.3, 18, 4, 3.3)); for (const i of [0, 1]) { const q = pal(i); if (q && !q.walking) { q.faceAngle(18); q.act('wave', 2); } } }
        } else if (st === 'fly') { const u = Math.min(1, t / T); fly?.(u); if (u >= 1) { st = 'cross'; t = 0; kick = 0; fly = null; w.me.pace = 3.6; w.me.go(d.p.grid, NEAR, () => { w.me.pace = 2.65; w.me.face(GOAL, MID); }); } }
        else if (st === 'cross') { if (me.x < NEAR[0] - 0.9) k.look(hall()); else k.look(goalView()); if (t > 0.55 && !fly) { T = 1.0; const m = mate; g.later(0.5, () => { if (!k.act || st === 'joy') return; send(0, [7.4, -3.4], 60); send(1, [8.7, -3.7], 50); if (m) sfx.pick(); }); fly = d.kick(ball.position.clone(), v3(NEAR[0] + 0.36, 0.14, NEAR[1] + 0.26), 0.7); t = 0.56; } if (fly) { const u = Math.min(1, (t - 0.56) / T); fly(u); if (u >= 1 && !me.walking) { st = 'aim'; t = 0; fly = null; me.pace = 2.65; me.face(GOAL, MID); } } }
        else if (st === 'aim') { if (keep) { keep.doll.pose = 'idle'; keep.doll.group.position.z = MID + Math.sin(time * 1.7) * 0.5; } }
        else if (st === 'shot') { const u = Math.min(1, t / T); fly?.(1 - (1 - u) ** 1.3); if (u >= 1) { fly = null; if (saved) sfx.pick(); else sfx.pop(); g.later(0.25, joy); st = 'joy'; t = -9; } }
        if (st === 'shot' || (st === 'joy' && t < 0)) { dive = Math.min(1, dive + dt * 2.6); if (keep) { const e = dive * (2 - dive); keep.doll.pose = 'cheer'; keep.doll.group.position.z = MID + diveTo * e; keep.doll.group.position.y = Math.sin(dive * Math.PI) * 0.32; keep.doll.group.rotation.x = 0; keep.doll.group.rotation.z = -Math.sin(dive * Math.PI) * 0.5 * Math.sign(diveTo); } }
        else if (keep) keep.doll.group.rotation.z = 0;
        if (st === 'joy' && news && t > 2.6) { news = false; gift(); }
        if (st === 'gift' && shirt) { rise = Math.min(1, rise + dt * 1.1); const e = 1 - (1 - rise) ** 3; shirt.position.y = 0.2 + e * 0.52 + Math.sin(time * 2) * 0.012; shirt.scale.setScalar(0.25 + e * 0.75); shirt.rotation.y = RAD + Math.sin(time * 1.4) * 0.16 + (1 - e) * 5; }
        if (st === 'joy' && t > 0) { if (saved && keep) { const pw = keep.doll.palm(v3(0, 0, 0)); ball.position.set(pw.x - 0.05, pw.y, pw.z); } else { ball.position.y += (0.14 - ball.position.y) * Math.min(1, dt * 5); ball.position.x += (GOAL + 0.5 - ball.position.x) * dt; } if (t > 1.9 && me.doll.pose !== 'idle') me.doll.pose = 'idle'; if (hop > 0) me.doll.group.position.y = Math.abs(Math.sin(hop * 6)) * 0.24; for (const q of friends) if (!q.walking && t < 2) q.doll.pose = 'cheer'; }
      },
      end: () => { d.mine = false; news = false; tidy(); if (home2) { home2 = false; store.dress('coat', null); store.dress('top', { id: 'football-tee', col: 2 }); } d.undress(); if (disc) disc.visible = true; me0(); w.me.pace = 2.65; for (const q of d.who('keep')) q.doll.group.rotation.z = 0; ball0(); home(); for (const q of friends) { q.halt(); q.pace = 2.65; q.doll.lookAt(null); q.doll.pose = 'idle'; } w.me.put([Math.max(-12, Math.min(11.4, w.me.x)), Math.max(-4.6, Math.min(2.6, w.me.z))], 0); w.say(w.me, ['heart'], 1); } })) return;
    d.mine = true; rounds = 0; won = 0; d.dress(d.kit); d.dressPals(() => d.kit); w.me.doll.tune = (f: Frame) => { if (kick <= 0) return; const u = 1 - kick; const e = Math.sin(Math.min(1, u * 1.2) * Math.PI); const l = f.leg[1]; l.p = [0.0, 0.10 + 0.12 * e, 0.34 * e - 0.1 * (1 - e)]; l.k = [0.1, 0.5, 1]; l.r = [-0.3 * e, 0]; f.r.hips = [-0.08 * e, 0.12 * e, 0]; f.r.chest = [0.02, -0.2 * e, 0]; };
    k.hud.count([0, 0, 0], 'star'); begin(); knobs();
  });
  const me0 = (): void => { w.me.doll.tune = null; w.me.doll.group.position.y = 0; };
  const ball0 = (): void => { const o: THREE.Object3D = d.ball; if (o.position.x > 12 || o.position.y > 0.3) o.position.set(4, 0.14, MID); else o.position.y = 0.14; };
}
