import * as THREE from 'three';
import { baa, bird, cricket } from '../../audio/horse';
import { sfx, tone } from '../../audio/sfx';
import type { Part, Season, Spot2 } from '../../game/types';
import { store } from '../../store';
import { toyTown } from '../../view/material';
import { blend, mold } from '../drive/mesh';
import { flutter } from '../ride/fun';
import { Herd } from '../ride/herd';
import { limb, sheep } from '../ride/pieces';
import type { Next, Trail } from '../ride/trail';
import { sails } from './drive-pieces';
import { MILL, RUG, SEAT } from './vale';

const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const V = new THREE.Vector3(); const S = new THREE.Vector3(); const UP = new THREE.Vector3(0, 1, 0); const { sin, cos, PI, hypot } = Math; const D = 180 / PI;
/** Bunches of lavender on a stake, between the rows and by the way. */
const BUNCH: readonly Spot2[] = [[-26, 12], [-53.8, 27], [-37.6, -8], [-72, 12], [-88, 22], [31, 12], [53.5, 28], [66, -8], [20, -66], [2, 66]];
const found = new Set<number>();
const bunch = (): THREE.BufferGeometry => mold((m) => { m.fade = 0; m.box(0.05, 1.35, 0.05, 0, -0.05, 0, '#f5e6cf'); for (let i = 0; i < 15; i++) { const t = i * 2.4; const e = Math.sqrt((i + 0.5) / 15); const at = (k: number): [number, number, number] => [sin(t) * e * (0.05 + k * 0.24), 1.12 + k * 0.62 - e * k * 0.10, 0.06 + cos(t) * e * (0.05 + k * 0.22)]; limb(m, [at(-0.45), at(0.45)], 0.011, 0.011, '#8fb07a', 3); limb(m, [at(0.42), at(0.7), at(1)], 0.05, 0.018, i % 3 ? '#8f62da' : '#b492ee', 5); } for (const s of [-1, 1]) { m.ball(0.15, 0.09, 0.05, s * 0.14, 1.14, 0.13, '#ff8fb4', 8); limb(m, [[s * 0.03, 1.1, 0.14], [s * 0.1, 0.94, 0.16], [s * 0.08, 0.78, 0.13]], 0.035, 0.04, '#ff8fb4', 4); } m.ball(0.055, 0.06, 0.05, 0, 1.14, 0.16, blend('#ff8fb4', '#7a1f45', 0.2), 7); }).geometry();
/** What lives in the valley and what there is to do. */
export function life(t: Trail, season: Season, secret: (at: THREE.Vector3) => void): void {
  const { g, l, shade, w } = t; const fx = g.fx; const cold = season === 'winter'; const night = (): boolean => store.get().time === 'night'; flutter(t, season);
  // ---------- sheep under the olives ----------
  const flock = new Herd(g, l, sheep(), Array.from({ length: 7 }, (_, i) => ({ at: [-22, -58] as Spot2, r: 8, k: i % 3 === 2 ? 0.68 : 1 })), 0.6, 2.6, 7); let chirp = 3;
  t.also((dt, T) => { flock.step(dt, T, { ...t.at, v: t.mode === 'ride' ? t.s.v : 0.5 }, t.eye, shade); if (dt && (chirp -= dt) < 0) { chirp = 3 + Math.random() * 7; if (night()) { if (!cold) cricket(); } else bird(); } });
  t.taps.push((ray) => { const q = flock.hit(ray, 0.6); if (!q) return false; baa(0.9 + Math.random() * 0.3 + (q.k < 1 ? 0.4 : 0)); q.to = null; q.wait = 4; w.say(new THREE.Vector3(q.x, l.y(q.x, q.z) + 1.3 * q.k, q.z), [Math.random() < 0.5 ? 'heart' : 'music'], 1.3); return true; });
  // ---------- the mill: tap it and its sails whirl ----------
  const a = 205 / D; const hub = new THREE.Group(); hub.position.set(MILL[0] + sin(a) * 2.6, l.bed(...MILL) + 7.3, MILL[1] + cos(a) * 2.6); hub.rotation.y = a; g.root.add(hub); const wings = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; m.parts(sails(5.6)); }).geometry(), toyTown), hub); let wind = 0.45; let gust = 0;
  t.also((dt) => { gust = Math.max(0, gust - dt); wind += ((gust > 0 ? 3.2 : 0.45) - wind) * (1 - Math.exp(-dt * 0.9)); wings.rotation.z -= wind * dt; wings.visible = hypot(t.eye.x - MILL[0], t.eye.z - MILL[1]) < 170; });
  t.taps.push((ray) => { const d = hypot(t.at.x - MILL[0], t.at.z - MILL[1]); if (d > 60 || ray.distanceToPoint(V.set(hub.position.x, hub.position.y - 2, hub.position.z)) > 3.6) return false; gust = 5; sfx.whoosh(); tone(220, 330, 0.5, 0.02, 'triangle', 0.1); g.later(1.2, () => { const p = hub.position; fx.burst([p.x, p.y, p.z], { n: 26, up: 1.6, out: 4, fall: 0.4, secs: 2.4, size: 0.14, cols: cold ? ['#ffffff'] : ['#cdb1ff', '#ffd95e', '#fff6ec'] }); secret(t.head()); }); return true; });
  // ---------- ten bunches of lavender ----------
  if (found.size >= BUNCH.length) found.clear(); const o = g.add(new THREE.InstancedMesh(bunch(), toyTown, BUNCH.length)); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  t.also((_dt, T) => { let n = 0; const { x, z } = t.at; BUNCH.forEach(([p, q], i) => { if (found.has(i)) return; if (hypot(p - x, q - z) < 1.9) { found.add(i); const k = found.size; sfx.sparkle(); fx.burst([p, l.y(p, q) + 1.4, q], { n: 20, up: 2, out: 1.4, cols: ['#8a5bd6', '#b492ee', '#ffd1dc', '#fff6ec'] }); t.note('f-lavender', `${k} of ${BUNCH.length}`, k / BUNCH.length, 3); if (k === BUNCH.length) { store.earn(20, 1); g.later(0.6, () => { sfx.star(); fx.burst(t.head(), { n: 60, up: 3.4, out: 2.6 }); w.say(t.head(), ['f-lavender', 'star', 'coin'], 3); t.horse.joy(2); }); } return; } if (t.eye.sees(p, q, 1, 90) < 0) return; o.setMatrixAt(n++, M.compose(V.set(p, l.y(p, q), q), Q.setFromAxisAngle(UP, Math.atan2(t.eye.x - p, t.eye.z - q)), S.set(1.15, 1.15 + sin(T * 2 + i) * 0.015, 1.15))); shade.add(p, q, 0.3); }); o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = true; });
  // ---------- a seat with a view, and lunch by the lavender ----------
  let seat: null | 'bench' | 'picnic' = null; let nth = 0; const start = (kind: 'bench' | 'picnic', f: () => void): void => { const go = (): void => { seat = kind; f(); }; if (t.mode === 'ride') t.getOff(go); else void w.blink(go); };
  const BITES: Part[][] = [[{ s: 'ball', d: [0.075, 0.03, 0.035], p: [0, 0.03, 0], c: '#e8a85a', n: 10 }, { s: 'ball', d: [0.045, 0.036, 0.04], p: [0, 0.035, 0], c: '#d99348', n: 9 }], [{ s: 'ball', d: [0.05, 0.05, 0.05], p: [0, 0.03, 0], c: '#f6a55c', n: 10 }, { s: 'ball', d: [0.02, 0.012, 0.02], p: [0, 0.078, 0], c: '#6fae5a', n: 5 }], [{ s: 'cyl', d: [0.06, 0.02, 0.06], p: [0, 0.025, 0], c: '#e2b06a', n: 14 }, { s: 'ball', d: [0.045, 0.02, 0.045], p: [0, 0.045, 0], c: '#e0405e', n: 9 }]];
  t.offers.push(() => { if (seat || t.mode === 'seat') return seat === 'picnic' ? { pic: 'h-picnic', label: 'Snack', tap: () => { t.pals?.snack(BITES[(nth + 1) % 3]!); fx.hold({ parts: BITES[nth++ % 3]! }, 5); w.me.doll.pose = 'eat'; g.later(3.4, () => { if (seat === 'picnic') w.me.doll.pose = 'sit'; }); } } : null;
    if (t.near?.id === 'mill') return { pic: 'h-hill', label: 'Enjoy the view', tap: () => start('bench', () => { const b = Math.atan2(-30 - SEAT[0], 20 - SEAT[1]); const e = t.pals?.l.length ? 0.4 : 0; const by = (k: number): [number, number, number] => [SEAT[0] + sin(b) * 0.05 + cos(b) * k, l.bed(...SEAT) + 0.52, SEAT[1] + cos(b) * 0.05 - sin(b) * k]; t.sit(by(e), b, 'sit', [{ p: by(-0.4), ry: b }, { p: by(-1.35), ry: b + 0.3, stand: true }]); t.view([SEAT[0] + sin(b) * 2, l.y(...SEAT) + 1.5, SEAT[1] + cos(b) * 2], 3.5, b + PI - 0.3, 11, 2.2, 46); }) };
    if (t.near?.id === 'picnic') return { pic: 'h-picnic', label: 'Picnic', tap: () => start('picnic', () => { const q = 24 / D; const f = (x: number, z: number): Spot2 => [RUG[0] + x * cos(q) + z * sin(q), RUG[1] - x * sin(q) + z * cos(q)]; const on = (u: number, v: number, ry: number): Next => { const e = f(u, v); return { p: [e[0], l.y(...e) + 0.2, e[1]], ry: q + ry }; }; const me = on(-0.72, 0.4, 1.9); t.sit(me.p, me.ry, 'sit', [on(0.92, 0.42, -1.7), on(0.12, -0.78, 0)]); t.view([RUG[0], l.y(...RUG) + 0.75, RUG[1]], 3.4, t.pals?.l.length ? 0.3 : 0.75, 14, 3); }) }; return null; });
  t.leaveSeat = () => { const s = seat; seat = null; void w.blink(() => { if (s === 'bench') t.rise([SEAT[0] - 0.4, SEAT[1] + 2.2], -0.6); else t.rise([RUG[0] + 2.6, RUG[1] + 2], 0.8); }); };
}
