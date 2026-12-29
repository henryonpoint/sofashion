import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { PAINTS } from '../../game/boss';
import type { Part } from '../../game/types';
import type { Person } from '../person';
import { B, C, D, F, GOLD, S, T } from '../rides/kit';
import { bubbles, disco, pose } from './gags';
import { ease, mix, spring, TOP, v3, type Board } from './room';

type Fx = 'float' | 'tiny' | 'giant' | 'spin' | 'flowers' | 'bubbles' | 'hop' | 'disco';
/** What a sample does to whoever tries it. Everything wears off after a moment. */
const DOES: Record<Fx, { pic: string; label: string }> = { float: { pic: 'bz-balloons', label: 'Floaty' }, tiny: { pic: 'k-gem', label: 'Tiny' }, giant: { pic: 'k-tower', label: 'Giant' }, spin: { pic: 'bz-again', label: 'Twirly' }, flowers: { pic: 'flower', label: 'Blooming' }, bubbles: { pic: 'bz-bubbles', label: 'Bubbly' }, hop: { pic: 't-duck', label: 'Bouncy' }, disco: { pic: 'k-mirrorball', label: 'Funky' } };
const FOODS: ((c: string) => Part[])[] = [
  (c) => [C(0.12, 0.11, 0, 0, 0, '#fff4e6', 20, { d: [0.09, 0.11, 0.13], f: 'fluted' }), S(0.135, 0.075, 0.135, 0, 0.09, 0, c, 16), S(0.09, 0.06, 0.09, 0, 0.17, 0, c, 14), S(0.045, 0.045, 0.045, 0, 0.245, 0, '#ffd23f', 10, { f: 'gloss' })],
  (c) => [C(0.1, 0.02, 0, 0, 0, '#dff2f7', 18), C(0.02, 0.1, 0, 0.02, 0, '#dff2f7', 10), C(0.05, 0.14, 0, 0.11, 0, c, 20, { d: [0.05, 0.14, 0.115] }), D(0.115, 0.07, 0.115, 0, 0.25, 0, '#fffaf2', 18), T(0.011, [[0.04, 0.2, 0], [0.09, 0.4, 0]], '#f04e8c', 1), F('heart', 0.07, 0.065, 0.02, 0, 0.35, 0.06, '#f04e8c', 5)],
  (c) => [C(0.085, 0.19, 0, 0, 0, c, 20, { r: 0.03 }), C(0.045, 0.04, 0, 0.19, 0, '#fffaf2', 14), C(0.05, 0.07, 0, 0.225, 0, GOLD, 14, { f: 'metal' }), B(0.1, 0.075, 0.01, 0, 0.055, 0.083, '#fffaf2', { r: 0.004 }), F('star', 0.055, 0.055, 0.012, 0, 0.092, 0.092, '#f6b53d', 1)],
];
const CLOCHE: Part[] = [D(0.25, 0.42, 0.25, 0, 0.01, 0, '#dfe4ee', 28, { f: 'metal' }), S(0.034, 0.034, 0.034, 0, 0.425, 0, GOLD, 12), C(0.265, 0.014, 0, 0, 0, GOLD, 30, { f: 'metal' })];

/** The effect itself, on one person, for a few seconds. It runs after they have moved, so it wins. */
export async function feel(b: Board, id: Fx, q: Person, secs = 3.2): Promise<void> {
  const g = q.doll.group; const e = (k: number): number => ease(Math.min(1, k * 5)) * ease(Math.min(1, (1 - k) * 6)); const head = (): THREE.Vector3 => v3(g.position.x, g.position.y + 1.25 * g.scale.x, g.position.z + 0.2);
  if (id === 'bubbles') { pose(b, q, 'laugh', secs); void bubbles(b, head(), secs - 0.6); await b.wait(secs); return; } if (id === 'disco') { pose(b, q, 'cheer', secs + 0.6); await disco(b, secs - 0.8); return; }
  if (id === 'flowers') { sfx.sparkle(); const l = Array.from({ length: 9 }, (_, i) => b.make([F('flower', 0.13, 0.13, 0.03, 0, 0, 0, ['#f04e8c', '#ffd23f', '#8a63d2', '#ff8a7a'][i % 4]!, 5), S(0.025, 0.025, 0.025, 0, -0.025, 0.02, '#fff4e6', 8)])); const stop = b.each((_dt, t) => l.forEach((o, i) => { const a = i / 9 * Math.PI * 2 + t * 0.7; const h = head(); o.position.set(h.x + Math.sin(a) * 0.36, h.y + 0.1 + Math.sin(t * 3 + i) * 0.04, g.position.z + Math.cos(a) * 0.34); })); await b.move(secs, (k) => l.forEach((o) => o.scale.setScalar(Math.max(0.01, e(k))))); stop(); for (const o of l) b.drop(o); return; }
  tone(id === 'tiny' ? 900 : 200, id === 'tiny' ? 1500 : id === 'giant' ? 90 : 700, 0.5, 0.1, 'triangle'); if (id === 'float' || id === 'giant') q.doll.pose = id === 'float' ? 'float' : 'cheer'; const y0 = g.position.y; const r0 = g.rotation.y;
  await b.move(secs, (k) => { const q2 = e(k); if (id === 'float') { g.position.y = y0 + q2 * (0.62 + Math.sin(k * 14) * 0.06); g.rotation.z = Math.sin(k * 9) * 0.16 * q2; } if (id === 'tiny') { g.scale.setScalar(1 - 0.55 * q2); g.position.y = y0 + 0.32 * q2; } if (id === 'giant') g.scale.setScalar(1 + 0.5 * q2); if (id === 'spin') g.rotation.y = r0 + ease(k) * Math.PI * 10; if (id === 'hop') { const h = Math.abs(Math.sin(k * 24)); g.position.y = y0 + h * 0.4 * q2; g.scale.set(1 + (0.5 - h) * 0.12 * q2, 1 - (0.5 - h) * 0.18 * q2, 1 + (0.5 - h) * 0.12 * q2); } });
  g.scale.setScalar(1); g.rotation.z = 0; if (q.sitting) q.doll.pose = 'sit'; if (id === 'tiny') tone(500, 220, 0.2, 0.08, 'triangle');
}
/** Three silver covers, three samples nobody has tried before. She tries them all and picks what goes on sale. */
export async function samples(b: Board): Promise<void> {
  const { deck, w } = b; const { me } = w; b.look({ at: [0, 1.3, -1.0], tall: 2.1, wide: 1.85, pitch: 12 }); const xs = [-0.58, 0, 0.58]; const fx = mix(Object.keys(DOES) as Fx[]).slice(0, 3); const cols = mix([0, 2, 4, 6, 7, 9, 1]).slice(0, 3); const plate = b.p.built.props.get('plate'); if (plate) { plate.visible = false; b.tidy(() => { plate.visible = true; }); }
  const food = xs.map((x, i) => { const o = b.make(FOODS[i]!(PAINTS[cols[i]!]!), [x, TOP, -0.6]); o.scale.setScalar(1.15); return o; }); const lids = xs.map((x, i) => { const o = b.make(CLOCHE, [x + 4, TOP, -0.6]); void b.move(0.7 + i * 0.12, (k) => { o.position.x = x + 4 * (1 - ease(k)); food[i]!.position.x = o.position.x; }).then(() => sfx.drop()); return o; }); await b.wait(1.1);
  const left = new Set([0, 1, 2]); const seen: Fx[] = []; let test = 0;
  while (left.size) {
    deck.hint('bz-samples', left.size === 3 ? 'Lift a cover' : 'And the next'); const bob = b.each((_dt, t) => { for (const i of left) lids[i]!.position.y = TOP + Math.max(0, Math.sin(t * 3 + i * 1.3)) * 0.03; });
    const i = await new Promise<number>((r) => { const go = (n: number): void => { if (left.has(n)) r(n); }; const near = (p: { x: number; y: number }): void => { const h = w.aim({ ...p, moved: 0 }).ray.intersectPlane(new THREE.Plane(v3(0, 0, 1), 0.5), v3(0, 0, 0)); if (!h || h.y > TOP + 0.55 || h.y < TOP - 0.25) return; go(xs.reduce((a, x, n) => (Math.abs(x - h.x) < Math.abs(xs[a]! - h.x) ? n : a), 0)); }; b.touch({ tap: near }); deck.tiles([...left].map((n) => ({ pic: 'bz-samples', label: ['Left', 'Middle', 'Right'][n]!, big: true })), -1, (n) => go([...left][n]!)); }); b.touch(null); deck.clear(); bob(); left.delete(i);
    const lid = lids[i]!; const o = food[i]!; sfx.whoosh(); b.g.fx.burst(v3(xs[i]!, TOP + 0.3, -0.5), { n: 22, cols: ['#ffffff', PAINTS[cols[i]!]!], up: 1.5 }); void b.move(0.6, (k) => { lid.position.y = TOP + ease(k) * 1.8; lid.rotation.z = k; }).then(() => b.drop(lid)); await b.wait(0.5); me.doll.lookAt(o.position); await b.wait(0.4);
    // Usually she tries it herself; once somebody at the table is quicker.
    const other = test++ === 1 ? b.team[i === 0 ? 1 : 2] : undefined; const who = other ?? me; const mouth = v3(who.doll.group.position.x, who.doll.group.position.y + 0.66, who.doll.group.position.z + 0.36); const was = o.position.clone(); if (other) { w.say(other, ['yum', '!'], 1.6); b.look({ at: [other.x * 0.55, 1.3, -1.1], tall: 2.3, wide: 2.1, pitch: 12 }); } await b.fly(o, mouth, 0.55, 0.15, 0.7); who.doll.pose = 'eat'; for (let k = 0; k < 3; k++) { sfx.munch?.(); await b.wait(0.28); } void b.fly(o, was, 0.5, 0.1, 1.15); who.doll.pose = 'sit'; await b.wait(0.35);
    const f = fx[i]!; seen.push(f); deck.hint(DOES[f].pic, `${DOES[f].label}!`); b.team.forEach((q) => { if (q !== who) q.doll.lookAt(mouth); }); await feel(b, f, who); if (other) { w.say(me, ['laugh'], 1.5); b.look({ at: [0, 1.3, -1.0], tall: 2.1, wide: 1.85, pitch: 12 }); } sfx.giggle();
  }
  deck.hint('star', 'Which one do we sell?'); const n = await deck.choose(xs.map((_, i) => ({ pic: DOES[fx[i]!].pic, label: DOES[fx[i]!].label, big: true, word: true }))); const win = food[n]!; food.forEach((o, i) => { if (i !== n) void b.fly(o, v3(xs[i]! * 5, TOP, -0.6), 0.6, 0.2).then(() => b.drop(o)); });
  deck.hint(DOES[fx[n]!].pic, 'A hit!'); await b.fly(win, v3(-0.62, TOP + 0.02, -0.5), 0.6, 0.3, 1.7); const ros = b.make([C(0.1, 0.02, 0, 0, 0, GOLD, 24, { e: [90, 0, 0] }), ...Array.from({ length: 12 }, (_, i): Part => S(0.032, 0.032, 0.012, Math.sin(i * 0.524) * 0.1, Math.cos(i * 0.524) * 0.1 - 0.02, 0, b.tint.hex, 8)), F('star', 0.1, 0.1, 0.02, 0, 0.01, 0.02, '#fffaf2', 1), ...[-1, 1].map((x) => B(0.05, 0.16, 0.008, x * 0.045, -0.22, -0.01, b.tint.hex, { e: [0, 0, x * -12] }))], [-0.36, TOP + 0.22, -0.35]); ros.scale.setScalar(0.01); await b.move(0.4, (k) => ros.scale.setScalar(Math.max(0.01, spring(k)))); sfx.star();
  // Now the whole table wants one.
  b.look({ at: [0, 1.4, -1.1], tall: 2.6, wide: 2.9 }); b.cheer(); await b.wait(1); const f = fx[n]!; if (f === 'disco' || f === 'bubbles') await feel(b, f, me); else await Promise.all([me, ...b.team].filter(Boolean).map((q) => feel(b, f, q))); void seen;
}
