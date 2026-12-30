import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { behind } from '../../../game/homes';
import type { Season, Vec3 } from '../../../game/types';
import { store } from '../../../store';
import { crowd } from '../../atrium';
import type { Person } from '../../person';
import { any, rnd, upright, v3, type Kit } from '../../campus/kit';
import { B, C, O, S, T } from '../../rides/kit';
import { bayFolk } from '../folk';
import { Koi } from './koi';
import { BRIDGE, POND_Y, RAIL, STOP, TRACK_Z, type Valley } from './valley';

/** What there is to do between the bamboo and the train stop. */
export const DANGO = [C(0.006, 0.26, 0, -0.03, 0, '#e8c48a', 5), S(0.034, 0.032, 0.034, 0, 0.06, 0, '#a6cf6a', 10), S(0.034, 0.032, 0.034, 0, 0.12, 0, '#fff3e2', 10), S(0.034, 0.032, 0.034, 0, 0.18, 0, '#ff9fc0', 10)];
export const CUP = [C(0.034, 0.075, 0, -0.03, 0, '#6f8f8a', 12, { d: [0.032, 0.075, 0.039] }), C(0.034, 0.006, 0, 0.04, 0, '#a8c25a', 12)];
/** Friends who are along sit down once they are there, and stand up again afterwards. */
export function seats(k: Kit, l: readonly (readonly [Vec3, number])[], near = 0.9): { step(): void; end(): void } {
  const on = new Set<Person>(); return { step: () => { for (const [i, q] of k.guests.entries()) { const s = l[i % l.length]!; if (on.has(q) || q.walking || Math.hypot(q.x - s[0][0], q.z - s[0][2]) > near + 0.6) continue; on.add(q); q.sit([...s[0]], s[1]); } }, end: () => { for (const q of on) { const { x, z } = q; q.stand(); q.put([x, z + near], 0); } on.clear(); } };
}
export function walks(k: Kit, v: Valley, season: Season): void {
  const { g, w, p } = k; const tall = upright;
  // ---------- koi: she stands on the bridge and lets crumbs fall ----------
  const koi = new Koi(g); let ripple = 1; p.each((dt) => { koi.step(dt); if ((ripple -= dt) < 0) { ripple = rnd(1.4, 3.4); v.ripple(rnd(2, 8.4), rnd(-7.6, -3.2)); } }); let fed = 0; koi.onEat = (x, z) => { v.ripple(x, z); if (Math.random() < 0.3) { g.fx.burst([x, POND_Y + 0.05, z], { n: 5, up: 0.9, out: 0.4, size: 0.035, cols: ['#dff6fb', '#ffffff'] }); tone(rnd(500, 760), rnd(300, 380), 0.09, 0.05); } };
  p.on('koi', () => {
    const throwTo = (x: number, z: number): void => { const o = g.make([S(0.03, 0.025, 0.03, 0, 0, 0, '#e8b56a', 5), S(0.024, 0.02, 0.024, 0.05, 0.02, 0, '#f2cf94', 5), S(0.022, 0.02, 0.022, -0.03, 0.03, 0.03, '#e8b56a', 5)]); const a = v3(w.me.x + 0.12, 2.1, w.me.z + 0.3); const b = v3(x, POND_Y, z); w.me.act('cheer', 0.5); fly.push({ o, a, b, t: 0 }); sfx.pick(); }; const fly: { o: THREE.Object3D; a: THREE.Vector3; b: THREE.Vector3; t: number }[] = [];
    const land = (x: number, z: number): void => { koi.feed(x, z); v.ripple(x, z); sfx.splash(); if (++fed % 5 === 0) { w.say(w.me, ['ag-koi', 'heart'], 2); } };
    if (!k.open({ view: { at: v3(5.35, tall() ? 0.75 : 0.6, tall() ? -4.6 : -4.1), tall: tall() ? 5.4 : 3.9, wide: 3.2, pitch: tall() ? 31 : 27, ease: 4, clear: 12, far: 700 }, pals: [[4, -5.5, 10], [6.7, -5.5, -10]],
      knobs: [{ pic: 'ag-crumbs', label: 'Feed', big: true, tap: () => { for (let i = 0; i < 20; i++) { const [x, z] = [rnd(3.4, 7.2), rnd(-4.2, -3)]; if (Koi.inside(x, z)) { throwTo(x, z); return; } } } }],
      flick: (dx, dy, _s, q) => { if (Math.hypot(dx, dy) > 0.05) return; const at = w.floor(q, POND_Y); if (at && Koi.inside(at.x, at.z)) throwTo(at.x, at.z); },
      step: (dt) => { for (const f of [...fly]) { f.t += dt * 1.7; const u = Math.min(1, f.t); f.o.position.lerpVectors(f.a, f.b, u).y += Math.sin(u * Math.PI) * 0.5; if (u >= 1) { g.drop(f.o); fly.splice(fly.indexOf(f), 1); land(f.b.x, f.b.z); } } }, end: () => { for (const f of fly) g.drop(f.o); w.me.doll.lookAt(null); } })) return;
    sfx.pop(); w.me.put([5.35, BRIDGE.z + 0.35], 0);
  });
  // ---------- the bamboo pipe that fills, tips and says tok ----------
  const pipe = g.add(new THREE.Group()); pipe.position.set(-22.6, 0, -2.9); g.make([S(0.36, 0.16, 0.3, 0, 0.1, 0.02, '#8b8794', 12), C(0.23, 0.05, 0, 0.21, 0.02, '#6fb9c4', 12), C(0.035, 0.62, -0.42, 0, 0, '#a9b458', 7), C(0.035, 0.62, -0.42, 0, 0.22, '#a9b458', 7), C(0.045, 1.05, -0.86, 0, 0.1, '#9aa84c', 8), T(0.032, [[-0.86, 1, 0.1], [-0.6, 0.98, 0.1], [-0.34, 0.92, 0.1]], '#b9c062', 8), S(0.16, 0.1, 0.14, -0.72, 0.06, 0.22, '#a5a0ac', 9)], pipe);
  const arm = new THREE.Group(); arm.position.set(-0.42, 0.55, 0.11); pipe.add(arm); g.make([C(0.052, 0.8, 0, -0.36, 0, '#b9c062', 9), O(0.054, 0.008, 0, 0.1, 0, '#8f9c48', 12, { e: [90, 0, 0] }), O(0.054, 0.008, 0, -0.2, 0, '#8f9c48', 12, { e: [90, 0, 0] })], arm); const REST = 1.18; arm.rotation.z = REST; let fill = 0; let tip = 0; const tok = (): void => { if (!tip) tip = 0.001; };
  p.on('tok', () => { sfx.pop(); w.me.face(-22.6, -2.9); tok(); }); p.each((dt) => { fill += dt / 11; if (fill > 1) tok(); if (!tip) return; const was = tip; tip += dt; const a = tip < 0.5 ? tip * tip * 4 : tip < 1 ? 1 : Math.max(0, 1 - ((tip - 1) * 3.4) ** 2); arm.rotation.z = REST - a * 2.0; const near = Math.abs(w.me.x + 22.6) < 9; if (was < 0.45 && tip >= 0.45) { g.fx.burst([-22.6, 0.36, -2.8], { n: 14, up: 0.8, out: 0.6, size: 0.04, cols: ['#dff6fb', '#a9e0ea'] }); if (near) sfx.water(); } if (tip > 1.3) { if (near) { tone(410, 250, 0.09, 0.2, 'triangle'); tone(820, 500, 0.05, 0.08); } g.fx.jump(pipe, 0.03); tip = 0; fill = 0; } });
  // ---------- tea and dango on the red bench ----------
  p.on('dango', () => {
    let what = 'eat' as 'eat' | 'hold'; let left = 0; const mates = seats(k, [[[-25.75, 0.5, -4.72], 6], [[-24.25, 0.5, -4.72], -6]]); const tray = g.make([B(0.42, 0.025, 0.28, 0, 0, 0, '#5f3b34'), C(0.09, 0.014, -0.09, 0.025, 0, '#f4f1e8', 14), ...[-0.03, 0, 0.03].flatMap((z) => DANGO.map((q) => ({ ...q, p: [-0.09, 0, 0] as Vec3, e: [0, 0, 0] as Vec3 })).slice(1).map((q, i) => ({ ...q, p: [-0.15 + i * 0.055, 0.065, z * 2] as Vec3 }))), ...CUP.map((q) => ({ ...q, p: [0.12, q.p![1]! + 0.055, 0.02] as Vec3 }))]); tray.position.set(-24.6, 0.51, -4.62); tray.visible = false;
    const take = (l: typeof DANGO, how: typeof what): void => { const o = new THREE.Group(); g.make(l.map((q) => ({ ...q })), o); w.me.doll.give(o); what = how; w.me.sit([-25, 0.5, -4.72], 0, 'eat'); left = 6; sfx.pick(); g.later(0.9, () => { if (k.act) sfx.munch(); }); g.later(2.4, () => { if (k.act) sfx.munch(); }); };
    if (!k.open({ view: { at: v3(-24.7, 1.25, -4.6), tall: 3.5, wide: 2.7, pitch: 6, ease: 4, clear: 6, far: 700 }, pals: [[-25.75, -3.9, 0], [-24.25, -3.9, 0]], knobs: [{ pic: 'ag-dango', label: 'Dango', big: true, tap: () => take(DANGO, 'eat') }, { pic: 'as-cup', label: 'Tea', big: true, tap: () => take(CUP, 'hold') }],
      step: (dt) => { mates.step(); if (left > 0 && (left -= dt) <= 0) { w.me.doll.give(null); w.me.sit([-25, 0.5, -4.72], 0, 'sit'); g.fx.burst([-25, 1.5, -4.4], { n: 8, up: 0.8, cols: ['#ff9fc0', '#a6cf6a', '#fff3e2'] }); w.say(w.me, [what === 'eat' ? 'ag-dango' : 'as-cup', 'heart'], 1.8); } }, end: () => { mates.end(); g.drop(tray); w.me.doll.give(null); w.me.stand(); w.me.put([-25, -3.7], 0); } })) return; sfx.pop(); tray.visible = true; w.me.sit([-25, 0.5, -4.72], 0);
  });
  // ---------- the little train: it goes to and fro, stops, and takes her along ----------
  const T0 = -36; const T1 = STOP[0]; const train = v.train; let x = T1; let dir = -1; let wait = 9; let speed = 0; let aboard = false; let far = false; const SEAT: Vec3 = [0, 1.24, 0.12]; const pass: Person[] = [];
  const view = (): NonNullable<typeof w.focus> => far ? { at: v3(x, tall() ? 6 : 4.7, TRACK_Z), tall: tall() ? 12.4 : 8.6, wide: 6.4, pitch: -4, ease: 3, clear: 1.3, far: 700 } : { at: v3(x, RAIL + (tall() ? 2.5 : 2.2), TRACK_Z), tall: tall() ? 4.6 : 3.1, wide: 2.7, pitch: 0, ease: 9, clear: 1.3, far: 700 };
  p.each((dt, t) => {
    if (wait > 0) { wait -= dt; speed = 0; if (wait <= 0) { sfx.ding(); if (aboard || Math.abs(w.me.x - x) < 14) tone(520, 520, 0.3, 0.06, 'triangle'); } } else { const end = dir < 0 ? T0 : T1; const d = Math.abs(end - x); speed += (Math.min(aboard ? 3 : 4.6, 0.25 + d * 0.8) - speed) * Math.min(1, dt * 0.9); x += dir * Math.min(d, speed * dt); if (d < 0.02) { dir *= -1; wait = aboard ? 2.4 : 8; } }
    train.position.set(x, RAIL + Math.sin(t * 9) * 0.006 * Math.min(1, speed), TRACK_Z); if (aboard) { const y = train.position.y; w.me.sit([x + SEAT[0], y + SEAT[1], TRACK_Z + SEAT[2]], 0, w.me.doll.pose === 'wave' ? 'wave' : 'sit'); for (const [i, q] of pass.entries()) q.sit([x + (i ? 0.95 : -0.95), y + SEAT[1], TRACK_Z + SEAT[2]], i ? -8 : 8); if (w.focus) { w.focus.at.set(x + (far ? 0 : dir * 0.15), far ? (tall() ? 6 : 4.7) : RAIL + (tall() ? 2.5 : 2.2), TRACK_Z); } }
  });
  p.on('train', () => {
    if (w.busy || aboard) return; const go = (): void => { const mates = [...w.life.meeting.mates].map((m) => m.n.p).slice(0, 2); if (!k.open({ view: view(), pals: [[STOP[0] - 1, STOP[2], 0], [STOP[0] + 1, STOP[2], 0]], leave: 'Get off', knobs: [{ pic: 'ag-peaks', label: 'View', big: true, lit: () => far, tap: () => { far = !far; k.look(view()); sfx.whoosh(); } }, { pic: 'ag-hand', label: 'Wave', tap: () => { w.me.doll.pose = 'wave'; sfx.giggle(); g.later(1.8, () => { if (aboard) w.me.doll.pose = 'sit'; }); } }], end: () => { aboard = false; for (const q of pass) { q.stand(); q.put([STOP[0] + (q === pass[0] ? -1.3 : 1.3), STOP[2] - 0.1], 0); } pass.length = 0; w.me.stand(); w.me.put([STOP[0], STOP[2] + 0.1], 0); } })) return; far = false; x = T1; dir = -1; wait = 1.2; aboard = true; pass.push(...mates); };
    sfx.door(); void w.blink(go);
  });
  // ---------- the garden house ----------
  p.on('home', () => { sfx.pop(); if (behind('as-garden.home', store.get()).length) void w.go('as-house'); else w.sheet('homes', { at: 'as-garden.home', pick: 'as-house' }); });
  // ---------- people ----------
  const l: Person[] = []; const came = (o: Parameters<typeof bayFolk>[1], at: readonly [number, number], face: number, then?: (q: Person) => void): void => { const { look, outfit } = bayFolk(season, { spot: 'garden', ...o }); g.join(look, outfit, [at[0], at[1]], face, (q) => { l.push(q); then?.(q); }); };
  came({ old: true }, [-17.2, -5.2], 0, (q) => q.sit([-17.2, 0.5, -4.5], 8)); came({ guy: true, old: true }, [-16.3, -5.2], 0, (q) => q.sit([-16.3, 0.5, -4.5], -8)); came({}, [21.2, 1], 30); came({ guy: true }, [22, 1.1], -40); came({ guy: true }, [28.6, 0.2], 10); came({}, [40.6, -12.3], 0, (q) => q.act('phone', 999)); came({}, [-17.4, 1.2], 20, (q) => { let t = rnd(3, 7); p.each((dt) => { if (q.walking || (t -= dt) > 0) return; t = rnd(5, 12); q.go(p.grid, [any([-20, -17.4, -14.4, -12]), any([0.4, 1.4, 2.2])], () => q.faceAngle(rnd(-30, 30))); }); }); crowd(w, p, l);
}
