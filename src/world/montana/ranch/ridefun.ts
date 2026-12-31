import * as THREE from 'three';
import { bird, cricket } from '../../../audio/horse';
import { sfx } from '../../../audio/sfx';
import type { Part, Season, Spot2 } from '../../../game/types';
import { store } from '../../../store';
import { toyTown } from '../../../view/material';
import { mold } from '../../drive/mesh';
import { flutter } from '../../ride/fun';
import { Herd } from '../../ride/herd';
import { buck, deer } from '../../ride/pieces';
import type { RideState } from '../../../game/riding';
import type { Next, Trail } from '../../ride/trail';
import { peaks, stars } from '../nature';
import { BEACH, CAMP, LOOK, SHOES, TURN } from './valley';
import { tube, type P3 } from './land';

/** What lives in the valley and what there is to do on the way: ten lucky horseshoes, elk to watch from afar, a seat with a view, lunch in the pines, a splash in the river. */
const { sin, cos, abs, PI, hypot } = Math; const D = 180 / PI; const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const V = new THREE.Vector3(); const S = new THREE.Vector3(); const UP = new THREE.Vector3(0, 1, 0);
 const found = new Set<number>();
const shoe = (): THREE.BufferGeometry => mold((m) => { m.fade = 0; m.cyl(0.05, 0.045, 1.35, 0, -0.1, 0, '#a9764e', 6); tube(m, Array.from({ length: 12 }, (_, i): P3 => { const a = 0.5 + i / 11 * (2 * PI - 1); return [sin(a) * 0.23, 1.52 + cos(a) * 0.26, 0.05]; }), 0.045, 0.045, '#ffc94a', 7); for (const s of [-1, 1]) for (const y of [1.38, 1.55]) m.ball(0.017, 0.017, 0.012, s * 0.225, y, 0.095, '#a8742a', 5); m.ball(0.06, 0.05, 0.03, 0, 1.24, 0.07, '#e2574c', 7); }).geometry();
const BITES: Part[][] = [[{ s: 'cyl', d: [0.055, 0.03, 0.055], p: [0, 0.02, 0], c: '#f2bf52', n: 14 }, { s: 'ball', d: [0.02, 0.012, 0.02], p: [0, 0.055, 0], c: '#fff0a4', n: 6 }], [{ s: 'ball', d: [0.05, 0.05, 0.05], p: [0, 0.03, 0], c: '#e2574c', n: 10 }, { s: 'ball', d: [0.012, 0.02, 0.012], p: [0, 0.085, 0], c: '#6fae5a', n: 5 }]];
export function life(t: Trail, season: Season): void {
  const { g, l, shade, w } = t; const fx = g.fx; const cold = season === 'winter'; const night = (): boolean => store.get().time === 'night'; flutter(t, season); const sky = stars(g); if (sky) sky.renderOrder = -60;
  // The big peaks: always the same far away, in front of nothing and behind everything.
  const far = new THREE.Group(); g.root.add(far); const top = peaks(g, { list: [[8, 0, 66, 58], [-52, 10, 36, 44], [-100, 0, 48, 54], [-150, 6, 34, 46], [58, 8, 40, 46], [106, -2, 52, 56], [156, 4, 36, 48]], y: -5, z: -190, air: 0.14, nx: 150, woods: -0.6, ...(cold ? {} : { snow: season === 'summer' ? 0.5 : 0.4 }) }, far); top.renderOrder = -50; top.frustumCulled = false; top.onAfterRender = (r) => r.clearDepth(); t.also(() => { far.position.set(t.eye.x, 0, t.eye.z); });
  // Elk in their meadow. They look up and step aside long before anybody is close.
  const herd = new Herd(g, l, deer(), [[98, 58], [104, 50], [96, 44], [108, 60]].map(([x, z], i) => ({ at: [x!, z!] as Spot2, r: 7, k: i === 3 ? 0.95 : 1.35 })), 0.5, 15, 24); const bull = new Herd(g, l, buck(), [{ at: [102, 54] as Spot2, r: 6, k: 1.55 }], 0.45, 15, 24); let chirp = 3; let seen = false;
  t.also((dt, T) => { const who = { ...t.at, v: t.mode === 'ride' ? t.s.v : 0.5 }; herd.step(dt, T, who, t.eye, shade); bull.step(dt, T, who, t.eye, shade); if (!seen && hypot(t.at.x - 100, t.at.z - 52) < 34) { seen = true; w.say(t.head(), ['mr-elk', 'heart'], 2.6); } if (dt && (chirp -= dt) < 0) { chirp = 3 + Math.random() * 7; if (night()) { if (!cold) cricket(); } else bird(); } if (t.gone > 120 && store.once('mt:ride')) { store.earn(15, 2); sfx.star(); w.say(t.head(), ['h-horse', 'heart', 'star'], 2.6); } });
  // Ten lucky horseshoes on stakes.
  if (found.size >= SHOES.length) found.clear(); const o = g.add(new THREE.InstancedMesh(shoe(), toyTown, SHOES.length)); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  t.also((_dt, T) => { let n = 0; const { x, z } = t.at; SHOES.forEach(([p, q], i) => { if (found.has(i)) return; if (hypot(p - x, q - z) < 2.1) { found.add(i); const k = found.size; sfx.sparkle(); fx.burst([p, l.y(p, q) + 1.5, q], { n: 20, up: 2, out: 1.4, cols: ['#ffc94a', '#fff0b8', '#e2574c', '#fff6ec'] }); t.note('h-shoe', `${k} of ${SHOES.length}`, k / SHOES.length, 3); if (k === SHOES.length) { store.earn(20, 1); g.later(0.6, () => { sfx.star(); fx.burst(t.head(), { n: 60, up: 3.4, out: 2.6 }); w.say(t.head(), ['h-shoe', 'star', 'coin'], 3); t.horse.joy(2); }); } return; } if (t.eye.sees(p, q, 1, 90) < 0) return; o.setMatrixAt(n++, M.compose(V.set(p, l.y(p, q), q), Q.setFromAxisAngle(UP, Math.atan2(t.eye.x - p, t.eye.z - q)), S.set(1.1, 1.1 + sin(T * 2 + i) * 0.015, 1.1))); shade.add(p, q, 0.3); }); o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = true; });
  let seat: null | 'bench' | 'camp' = null; let nth = 0; let splash = 0; const start = (kind: 'bench' | 'camp', f: () => void): void => { const go = (): void => { seat = kind; f(); }; if (t.mode === 'ride') t.getOff(go); else void w.blink(go); };
  /** The picture, once more when friends have caught up, so that no horse stands before them. */
  // The horses stand aside from the first moment and stay there: a friend's horse would follow and end up in front of her. One that finds no place is not drawn meanwhile.
  const pins = new Map<object, { s: RideState; to: [number, number, number]; o: THREE.Object3D }>(); let all = 0; const free = (): void => { for (const q of pins.values()) q.o.visible = true; pins.clear(); all = 0; };
  const look = (f: () => void): void => { free(); f(); again = f; pin(); }; let again: () => void = () => {};
  const pin = (): void => { const v = w.focus; if (!v) return; const y = (v.yaw ?? 0) / D; const l = [{ s: t.s, h: t.horse }, ...(t.pals?.l ?? [])]; all = l.length; for (const { s, h } of l) { const [dx, dz] = [s.x - v.at.x, s.z - v.at.z]; const near = dx * sin(y) + dz * cos(y); const side = abs(dx * cos(y) - dz * sin(y)); pins.set(s, { s, to: [s.x, s.z, s.a], o: h.group }); h.group.visible = !(near > -1.5 && near < 15 && side < 6); } };
  t.also(() => { if (!seat || !pins.size) { if (pins.size) free(); return; } if (1 + (t.pals?.l.length ?? 0) !== all) { again(); pin(); } for (const q of pins.values()) { [q.s.x, q.s.z, q.s.a] = q.to; q.s.v = q.s.w = 0; } });
  t.offers.push(() => {
    if (seat || t.mode === 'seat') return seat === 'camp' ? { pic: 'h-picnic', label: 'Snack', tap: () => { t.pals?.snack(BITES[(nth + 1) % 2]!); fx.hold({ parts: BITES[nth++ % 2]! }, 5); w.me.doll.pose = 'eat'; g.later(3.4, () => { if (seat === 'camp') w.me.doll.pose = 'sit'; }); } } : null;
    if (t.near?.id === 'look') return { pic: 'h-hill', label: 'Enjoy the view', tap: () => start('bench', () => { const b = 8 / D; const e = t.pals?.l.length ? 0.4 : 0; const by = (k: number): P3 => [LOOK[0] + sin(b) * 0.05 + cos(b) * k, l.bed(...LOOK) + 0.52, LOOK[1] + cos(b) * 0.05 - sin(b) * k]; t.sit(by(e), b, 'sit', [{ p: by(-0.4), ry: b }, { p: by(-1.35), ry: b + 0.2, stand: true }]); const n = t.pals?.l.length ?? 0; look(() => t.view([LOOK[0] + (n > 1 ? -0.35 : n ? 0.1 : 0.6), l.y(...LOOK) + (n ? 2.1 : 1.75), LOOK[1] - 1], n ? 4.6 : 4.2, -0.12, n ? 2 : 0, n > 1 ? 2.9 : 2.6, n ? 31 : 38)); }) };
    if (t.near?.id === 'camp') return { pic: 'h-picnic', label: 'Picnic', tap: () => start('camp', () => { const q = TURN; const on = (x: number, z: number, ry: number): Next => { const e: Spot2 = [CAMP[0] + x * cos(q) + z * sin(q), CAMP[1] - x * sin(q) + z * cos(q)]; return { p: [e[0], l.y(...e) + 0.2, e[1]], ry: q + ry }; }; const me = on(-0.8, 0.1, 0.35); t.sit(me.p, me.ry, 'sit', [on(0.95, 0.1, -0.35), on(0.1, -0.62, 0)]); look(() => t.view([CAMP[0], l.y(...CAMP) + 1.1, CAMP[1]], 4, TURN - 0.12, 8, 3)); }) };
    if (t.near?.id === 'beach' && splash <= 0) return { pic: 'mr-splash', label: 'Splash', tap: () => { splash = 3; t.stop(); sfx.splash(); t.horse.joy(2); g.later(0.5, sfx.splash); const { x, z } = t.at; const a = Math.atan2(BEACH[0] - x, 14 - z); for (let i = 0; i < 4; i++) g.later(i * 0.25, () => fx.burst([x + sin(a) * 2, l.y(x, z) + 0.5, z + cos(a) * 2], { n: 26, up: 3.4, out: 2, fall: 6, secs: 1.1, size: 0.09, cols: ['#ffffff', '#cdeefa', '#8fd6ea'], soft: true })); w.say(t.head(), ['mr-splash', 'heart'], 2); } }; return null;
  });
  t.also((dt) => { splash = Math.max(0, splash - dt); });
  t.leaveSeat = () => { const s = seat; seat = null; void w.blink(() => { if (s === 'bench') t.rise([LOOK[0] + 0.4, LOOK[1] + 2.4], 0.3); else t.rise([CAMP[0] + 2.8, CAMP[1] + 1.6], 0.8); }); };
}
