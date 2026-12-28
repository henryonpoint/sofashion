import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import type { Spot2 } from '../../../game/types';
import { store } from '../../../store';
import { duckParts } from '../../../view/animals';
import { toyFar, toyTown } from '../../../view/material';
import type { Block, Driving } from '../index';
import type { Folk } from '../folk';
import { props } from '../kit';
import type { Land } from '../land';
import { dice, mold, type Mold } from '../mesh';
import type { Town } from './build';
import { balloon, cabin, donut, hang, tube, wheel } from './marks';

const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const S = new THREE.Vector3();
const many = (d: Driving, m: Mold, n: number, far = false): THREE.InstancedMesh => { const o = d.g.add(new THREE.InstancedMesh(m.geometry(), far ? toyFar : toyTown, n)); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return o; };
const put = (o: THREE.InstancedMesh, i: number, x: number, y: number, z: number, ry = 0, k = 1, rx = 0): void => { o.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0, 'YXZ')), S.setScalar(k))); };
/** A cow, more or less. */
export const moo = (k = 1): void => { tone(150 * k, 104 * k, 0.9, 0.07, 'sawtooth', 0); tone(152 * k, 208 * k, 0.25, 0.04, 'triangle', 0); };

/** The rides on the pier, the windmill, the doughnut and the balloons: all that turns and floats. */
export function turning(d: Driving, t: Town): void {
  const [px, pz] = t.pier; const [x, y, z] = [px + 27, 15.6, pz - 18]; const R = 13; const N = 12; const w = hang(d, wheel(R, N), x, y, z); hang(d, mold((m) => { m.fade = 0; for (const s of [-1.9, 1.9]) for (const k of [-6, 6]) tube(m, [[s * 1.3, -15.4, k], [s, 0, 0]], 0.32, '#fffaf6', 5); m.box(6, 0.6, 15, 0, -15.5, 0, '#a37bff', {}); }), x, y, z);
  const cab = ['#ff8fb8', '#ffd45c', '#6fc7e8'].map((c) => many(d, cabin(c), N / 3, true)); const car = many(d, mold((m) => { m.fade = 0; m.box(1.3, 0.7, 1.7, 0, 0.15, 0, '#ff5f9f', { under: true }); m.box(1.34, 0.14, 1.74, 0, 0.8, 0, '#ffd95e', {}); for (const s of [-0.3, 0.3]) { m.cyl(0.18, 0.14, 0.4, s, 0.8, 0, s > 0 ? '#6fc7e8' : '#ffd45c', 6); m.ball(0.2, 0.22, 0.2, s, 1.4, 0, s > 0 ? '#f0c29a' : '#8a5a44', 6); m.ball(0.22, 0.15, 0.22, s, 1.52, -0.02, '#4a2f3a', 6); } }), 5, true); const sails = hang(d, props.sails(), t.mill[0] + 2.1, d.y(t.mill[0], t.mill[1]) + 8.6, t.mill[1]); const ring = hang(d, donut(2.1), ...t.donut);
  const air = [balloon(['#ff8fb8', '#ffd45c', '#8fd8f0']), balloon(['#a88bf0', '#ff9d7a'])].map((m) => hang(d, m)); let run = 0;
  d.also((dt, time) => {
    const near = Math.hypot(x - d.s.x, z - d.s.z) < 190; w.visible = near; w.rotation.x = -time * 0.16; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + time * 0.16; put(cab[i % 3]!, Math.floor(i / 3), x, y + Math.sin(a) * R, z + Math.cos(a) * R, 0, 1); } for (const c of cab) { c.visible = near; c.instanceMatrix.needsUpdate = true; }
    car.visible = near; if (near) { const h = t.train.getPointAt(run % 1).y; run = (run + dt * (0.035 + Math.max(0, 17 - h) * 0.0038)) % 1; for (let i = 0; i < 5; i++) { const u = (run - i * 0.0135 + 1) % 1; const p = t.train.getPointAt(u); const q = t.train.getTangentAt(u); put(car, i, px + p.x, p.y + 0.1, pz + p.z, Math.atan2(q.x, q.z), 1, -Math.asin(q.y)); } car.instanceMatrix.needsUpdate = true; }
    sails.rotation.set(0, Math.PI / 2, 0); sails.rotateZ(time * 0.5); ring.rotation.y = time * 0.7;
    air.forEach((o, i) => { const a = time * 0.012 + i * 2.6; o.position.set((i ? 60 : -60) + Math.sin(a) * (i ? 130 : 150), 30 + i * 9 + Math.sin(time * 0.3 + i) * 1.6, (i ? 40 : -10) + Math.cos(a) * 105); o.rotation.y = time * 0.05; });
  });
}
/** A duck and her four little ones cross the park road, whenever there is time for it. */
export function ducks(d: Driving, near: Spot2): void {
  const n = d.roads.near(...near); const big = many(d, mold((m) => { m.fade = 0; m.parts(duckParts('#fff6ec', '#5fb98a'), 0, 0.2, 0, 0, 1.9); }), 1); const small = many(d, mold((m) => { m.fade = 0; m.parts(duckParts('#ffe07a', '#ffe07a'), 0, 0.12, 0, 0, 1.05); }), 4); const [ux, uz] = [Math.cos(n.a), -Math.sin(n.a)]; const W = n.w + 5; let [at, dir, wait] = [-W, 1, 3]; const own: Block[] = [0, 1, 2].map(() => ({ x: 1e5, z: 0, r: 0.5 })); for (const b of own) d.blocks.add(b); let said = false;
  d.also((dt, t) => {
    const gone = Math.hypot(n.x - d.s.x, n.z - d.s.z); const v = Math.abs(d.s.v); wait -= dt; const go = wait < 0; if (go && !(Math.abs(at) >= W && gone < 14 + v * 1.6 && v > 0.8)) at += dir * dt * 1.15; if (at * dir > W + 3.4) { dir = -dir; at = dir * -(W); wait = 9; } if (gone > 150) return; if (gone < 16 && v < 1.5 && go && Math.abs(at) < W - 1 && !said) { said = true; d.w.say(d.head(), ['t-duck', 'heart'], 2.4); sfx.giggle(); }
    for (let i = 0; i < 5; i++) { const s = at - dir * (i ? 0.5 + i * 0.72 : 0); const x = n.x + ux * s + Math.sin(n.a) * Math.sin(t * 1.2 + i) * 0.1; const z = n.z + uz * s + Math.cos(n.a) * Math.sin(t * 1.2 + i) * 0.1; const y = d.y(x, z) + (Math.abs(s) < n.w ? 0.07 : 0.03) + Math.abs(Math.sin(t * 9 + i)) * 0.04 * (go ? 1 : 0); put(i ? small : big, i ? i - 1 : 0, x, y, z, Math.atan2(ux * dir, uz * dir) + (go ? Math.sin(t * 9 + i) * 0.12 : 0)); if (i % 2 === 0) { const b = own[i / 2]!; b.x = Math.abs(s) < n.w + 1 ? x : 1e5; b.z = z; } } big.instanceMatrix.needsUpdate = small.instanceMatrix.needsUpdate = true;
  });
}
/** Puddles, heaps of leaves or snow, by the season: drive through them. */
export function splashes(d: Driving, every = 95): void {
  const season = store.get().season; const wet = season === 'summer' || season === 'spring'; const cols = season === 'autumn' ? ['#f08a3c', '#ffc04a', '#d9593f', '#ffdf7a'] : season === 'winter' ? ['#ffffff', '#e4eeff', '#cfe0ff'] : ['#8fdcf5', '#d6f5ff', '#5fb9e6']; const r = dice(31); const spots: { x: number; z: number; t: number; a: number }[] = []; for (const l of d.roads.lines) { let run = 30 + r() * 40; for (let i = 3; i < l.pts.length - 3; i++) { run -= Math.hypot(l.pts[i]![0] - l.pts[i - 1]![0], l.pts[i]![1] - l.pts[i - 1]![1]); if (run > 0) continue; run = every * (0.7 + r() * 0.6); const n = d.roads.nodes[l.first + i]!; const s = (r() < 0.75 ? -1 : 1) * (n.w * 0.42 + r() * 1.1); spots.push({ x: n.x + Math.cos(n.a) * s, z: n.z - Math.sin(n.a) * s, t: 0, a: r() * 6 }); } }
  const m = mold((q) => { q.fade = 0; if (wet) { const N = 14; for (const [k, y, c] of [[1.12, 0.085, '#7a7196'], [1, 0.095, '#9ed9f2'], [0.6, 0.1, '#c4ecfb']] as const) for (let i = 0; i < N; i++) { const v = (e: number): [number, number, number] => { const a = e / N * Math.PI * 2; const b = k * (1 + 0.16 * Math.sin(a * 3 + 1)); return [Math.cos(a) * b, y, Math.sin(a) * b * 0.72]; }; q.up([0, y, 0], v(i), v((i + 1) % N), [0, y, 0], c, 'road'); } } else { const e = dice(4); for (let i = 0; i < 16; i++) { const [a, b] = [e() * 6.28, Math.sqrt(e()) * 0.9]; q.ball(0.34, 0.13 + (1 - b) * 0.2, 0.3, Math.cos(a) * b, 0.1 + (1 - b) * 0.2, Math.sin(a) * b * 0.8, cols[i % cols.length]!, 5); } } });
  const o = many(d, m, spots.length); const draw = (i: number): void => { const s = spots[i]!; const k = wet ? 1 : s.t > 0 ? Math.max(0.05, Math.min(1, (3 - s.t) / 3)) : 1; put(o, i, s.x, d.y(s.x, s.z), s.z, s.a, k); o.instanceMatrix.needsUpdate = true; }; spots.forEach((_, i) => draw(i));
  d.also((dt) => { const v = Math.abs(d.s.v); spots.forEach((s, i) => { if (s.t > 0) { s.t -= dt; if (!wet) draw(i); } else if (v > 2 && Math.hypot(s.x - d.s.x, s.z - d.s.z) < 1.7) { s.t = wet ? 1.4 : 24; const y = d.y(s.x, s.z) + 0.25; const k = Math.min(1, v / 10); for (const q of [0.9, -0.9]) d.g.fx.burst([s.x + Math.cos(d.s.a) * q, y, s.z - Math.sin(d.s.a) * q], { n: wet ? 16 : 22, up: 1.6 + k * 2.4, out: 1.2 + k * 1.8, cols, secs: wet ? 0.8 : 1.4, fall: wet ? 7 : 2.4 }); if (wet) sfx.splash(); else sfx.brush(); if (!wet) draw(i); } }); });
}
/** Gold stars float over the road, a few each day. */
export const STARS = 10;
export function stars(d: Driving): void {
  const { life } = d.w; const s0 = store.get(); const day = [...s0.today.date].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7); const r = dice(day + 1); const list: { x: number; y: number; z: number; on: boolean; i: number }[] = []; for (let i = 0; i < STARS; i++) { let n = d.roads.nodes[0]!; for (let k = 0; k < 40; k++) { n = d.roads.nodes[Math.floor(r() * d.roads.nodes.length)]!; if (!list.some((q) => Math.hypot(q.x - n.x, q.z - n.z) < 60)) break; } const s = -n.w * 0.4; const [x, z] = [n.x + Math.cos(n.a) * s, n.z - Math.sin(n.a) * s]; list.push({ x, z, y: d.y(x, z) + 1.15, on: !s0.today.n[`road-star:${i}`], i }); }
  const o = many(d, mold((m) => { m.fade = 0; const p = (i: number, z: number): [number, number, number] => { const a = i / 10 * Math.PI * 2; const q = i % 2 ? 0.25 : 0.55; return [Math.sin(a) * q, Math.cos(a) * q, z]; }; for (let i = 0; i < 10; i++) { m.tri([0, 0, 0.2], p(i + 1, 0), p(i, 0), i % 2 ? '#ffd23f' : '#ffe584', 'glow'); m.tri([0, 0, -0.2], p(i, 0), p(i + 1, 0), i % 2 ? '#ffc72e' : '#ffdc6a', 'glow'); } }), STARS);
  d.also((_dt, t) => { for (const q of list) { put(o, q.i, q.x, q.y + Math.sin(t * 2 + q.i) * 0.14, q.z, t * 1.6 + q.i, q.on ? 1 : 0.0001); if (q.on && Math.hypot(q.x - d.s.x, q.z - d.s.z) < 2.1) { q.on = false; life.bump(`road-star:${q.i}`); store.earn(2); sfx.coin(); d.g.fx.burst([q.x, q.y, q.z], { n: 18, up: 2.4, cols: ['#ffd23f', '#fff3c4', '#ffffff'] }); if (list.every((e) => !e.on)) { store.earn(10); sfx.star(); d.w.say(d.head(), ['star', 'heart'], 2.4); } } } o.instanceMatrix.needsUpdate = true; });
}
/** Somebody plays the guitar in front of the mall. */
export function musician(d: Driving, folk: Folk, land: Land, at: Spot2): void {
  const f = folk.stand(at[0], at[1], 0.1, 'him'); f.beat = 3; const y = d.y(...at) + 0.2; f.up = 0.2; hang(d, mold((m) => { m.fade = 0; m.cyl(0.19, 0.19, 0.08, 0.02, 0.62, 0.24, '#e89a4a', 10, { under: true }); m.ball(0.2, 0.22, 0.05, 0.02, 0.86, 0.26, '#e89a4a', 9); m.ball(0.14, 0.15, 0.05, -0.14, 1, 0.26, '#e89a4a', 8); m.ball(0.06, 0.06, 0.02, -0.02, 0.9, 0.31, '#7b4a34', 7); tube(m, [[-0.1, 0.96, 0.28], [-0.62, 1.26, 0.28]], 0.03, '#7b4a34', 4); m.box(0.55, 0.12, 0.4, 0.75, 0, 0.5, '#7a55b8', { top: '#ff8fb8' }); m.ball(0.08, 0.03, 0.08, 0.7, 0.14, 0.5, '#ffd23f', 6); m.box(0.5, 0.6, 0.35, -0.8, 0, -0.1, '#3b3558', { top: '#5a5078' }); m.cyl(0.17, 0.17, 0.02, -0.8, 0.3, 0.09, '#8a82a8', 8); }), at[0], y, at[1]); let [beat, said] = [0, 0]; void land;
  d.also((dt) => { const gone = Math.hypot(at[0] - d.s.x, at[1] - d.s.z); if (gone > 45) return; beat -= dt; said -= dt; if (beat < 0) { beat = 0.7; d.g.fx.burst([at[0], y + 1.7, at[1]], { n: 2, up: 1.4, out: 0.6, fall: -0.4, secs: 1.8, size: 1.4, cols: ['#ff8fb8', '#a88bf0', '#6fc7e8'] }); if (gone < 26 && d.radio.n < 0) tone([392, 440, 523, 587, 659][Math.floor(Math.random() * 5)]!, [392, 440, 523, 587, 659][Math.floor(Math.random() * 5)]!, 0.4, 0.035 * (1 - gone / 30), 'triangle', 0); } if (said < 0 && gone < 17) { said = 14; d.w.say(new THREE.Vector3(at[0], y + 2.1, at[1]), ['music', 'heart'], 2.4); } });
}
