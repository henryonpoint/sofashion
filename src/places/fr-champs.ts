import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx, tone } from '../audio/sfx';
import { kit } from '../game/guys';
import type { Part, TimeOfDay } from '../game/types';
import { store } from '../store';
import { buildProp } from '../view/build';
import { paint, toy } from '../view/material';
import { frenchFolk } from '../world/france/folk';
import type { Outfit } from '../game/outfit';
import { crowd } from '../world/atrium';
import { backroom, Panel } from '../world/backroom';
import { sendHome } from '../world/deliver';
import { latestGown } from '../world/france/gown';
import { Fireworks, type Shape } from '../world/france/fireworks';
import type { Person } from '../world/person';
import { carryOn } from '../world/stairs';
import type { PlaceCode } from '../world/world';

export interface ArchCtl { get(): { finale: boolean }; sub(f: () => void): () => void; fire(k: Shape): void; finale(): void; stop(): void }
const ARC = -22; const FRONT = ARC + 1.5; const BED = -7.3; const V = THREE.Vector3; const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, r = 0, g?: string): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r, ...(g ? { g } : {}) });
/** A small round car, nose to +x. */
const car = (c: string, c2: string, taxi = false): Part[] => [
  box(2.2, 0.5, 1.12, 0, 0.24, 0, c, 0.2), box(1.25, 0.52, 0.98, -0.12, 0.66, 0, '#bfe0f2', 0.2), box(1.02, 0.08, 0.84, -0.14, 1.13, 0, c2), box(0.1, 0.5, 1.0, -0.1, 0.66, 0, c, 0), box(2.24, 0.07, 1.14, 0, 0.4, 0, c2), box(2.3, 0.12, 0.9, 0, 0.22, 0, '#d9d4e2'),
  ...[-0.66, 0.68].flatMap((x): Part[] => [{ s: 'cyl', d: [0.24, 1.16], p: [x, -0.34, 0], e: [90, 0, 0], c: '#3a3552', n: 10 }, { s: 'cyl', d: [0.12, 1.18], p: [x, -0.35, 0], e: [90, 0, 0], c: '#e8e4ee', n: 8 }]),
  ...[-0.36, 0.36].flatMap((z): Part[] => [{ s: 'ball', d: [0.05, 0.1, 0.11], p: [1.07, 0.44, z], c: '#fff3c4', n: 7, g: 'glow' }, { s: 'ball', d: [0.04, 0.07, 0.09], p: [-1.09, 0.46, z], c: '#ff4a55', n: 6, g: 'glow' }]), ...(taxi ? [box(0.3, 0.15, 0.5, -0.12, 1.22, 0, '#fff3c4', 0, 'glow')] : []),
];
const CAFE: Part[] = [{ s: 'cyl', d: [0.1, 0.012], c: '#fffaf2', n: 16 }, { s: 'cyl', d: [0.045, 0.075, 0.062], p: [-0.01, 0.012, 0], c: '#fffaf2', n: 14 }, { s: 'cyl', d: [0.054, 0.006], p: [-0.01, 0.079, 0], c: '#a8693f', n: 12 }, { s: 'torus', d: [0.024, 0.007], p: [0.058, 0.05, 0], c: '#fffaf2', n: 9 }];
const CROISSANT: Part[] = [{ s: 'cyl', d: [0.12, 0.012], c: '#fffaf2', n: 16 }, ...[-2, -1, 0, 1, 2].map((i): Part => ({ s: 'ball', d: [0.034 - Math.abs(i) * 0.006, 0.03 - Math.abs(i) * 0.005, 0.042 - Math.abs(i) * 0.008], p: [i * 0.037, 0.012, Math.abs(i) * 0.016], c: i % 2 ? '#d98f45' : '#eab068', n: 9 }))];
const TREATS: Part[][] = [CROISSANT, [{ s: 'cyl', d: [0.12, 0.012], c: '#fffaf2', n: 16 }, { s: 'cyl', d: [0.075, 0.03, 0.085], p: [0, 0.012, 0], c: '#e0a05a', n: 14 }, { s: 'ball', d: [0.075, 0.03, 0.075], p: [0, 0.03, 0], c: '#ffe9a8', n: 12 }, ...[0, 1, 2, 3, 4, 5].map((i): Part => ({ s: 'ball', d: [0.022, 0.024, 0.022], p: [Math.sin(i * 1.05) * 0.045, 0.05, Math.cos(i * 1.05) * 0.045], c: '#e8384f', n: 7 }))], [{ s: 'cyl', d: [0.12, 0.012], c: '#fffaf2', n: 16 }, { s: 'ball', d: [0.055, 0.045, 0.055], p: [0, 0.01, 0], c: '#7a4530', n: 12 }, { s: 'ball', d: [0.035, 0.032, 0.035], p: [0, 0.085, 0], c: '#7a4530', n: 10 }, { s: 'ball', d: [0.045, 0.012, 0.045], p: [0, 0.08, 0], c: '#fff0dc', n: 10 }]];
const ROSES = [['#ff5a80', '#ff7f9c'], ['#ffd45e', '#ffbe5a'], ['#fff6ea', '#ffd9e2'], ['#c9a0ee', '#9f86dc'], ['#7fa6ee', '#a9c4f4'], ['#ff8a5a', '#ffb37a']] as const;
const bunch = ([a, b]: readonly [string, string]): Part[] => [{ s: 'cone', d: [0.13, 0.3], p: [0, -0.1, 0], e: [180, 0, 0], c: '#fff0dc', n: 9 }, { s: 'torus', d: [0.05, 0.014], p: [0, -0.02, 0], e: [90, 0, 0], c: '#ff9ebd', n: 10 }, ...Array.from({ length: 11 }, (_, i): Part[] => { const q = i * 2.4; const r = 0.035 * Math.sqrt(i); return [{ s: 'ball', d: [0.045, 0.042, 0.045], p: [Math.sin(q) * r, 0.2 - r * 0.35, Math.cos(q) * r], c: i % 2 ? b : a, n: 8 }, { s: 'ball', d: [0.03, 0.02, 0.03], p: [Math.sin(q + 0.6) * (r + 0.03), 0.17 - r * 0.3, Math.cos(q + 0.6) * (r + 0.03)], c: '#5f9c6d', n: 5 }]; }).flat()];
/** A little waltz of our own: beats of a third, [note, length]. */
const WALTZ: [number, number][] = [[76, 2], [79, 1], [83, 2], [81, 1], [79, 1], [78, 1], [79, 1], [76, 3], [74, 2], [77, 1], [81, 2], [79, 1], [77, 1], [76, 1], [77, 1], [74, 3], [71, 2], [74, 1], [79, 2], [77, 1], [76, 1], [75, 1], [76, 1], [84, 2], [83, 1], [81, 1], [79, 1], [78, 1], [79, 3]]; const BASS = [52, 52, 52, 52, 50, 50, 50, 50, 55, 55, 48, 48, 50, 55];
const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12);

const code: PlaceCode = (w, p) => {
  const b = backroom(w, p); const { fx, join, make, later, play } = b; const season = store.get().season; const winter = season === 'winter'; carryOn(p, fx); const sky = new Fireworks(p);

  // ---------- traffic: round the arch, down the avenue, round the flowers and up again, never past the chain ----------
  const loop = new THREE.CatmullRomCurve3(([[1.15, -10.5], [1.15, -13.5], [1.2, -16.6], [2.4, -18.2], [4.9, -19.6], [5.8, -22.2], [4.6, -24.8], [0, -26.3], [-4.6, -24.8], [-5.8, -22.2], [-4.9, -19.6], [-2.4, -18.2], [-1.2, -16.6], [-1.15, -13.5], [-1.15, -10.5], [-1.7, -8.6], [-1.95, -7.2], [-1.3, -5.7], [0, -5.2], [1.3, -5.7], [1.95, -7.2], [1.7, -8.6]] as const).map(([x, z]) => new V(x, 0, z)), true, 'centripetal'); const long = loop.getLength(); loop.arcLengthDivisions = 400;
  const N = 6; const kinds = [car('#e8697f', '#fff3dd'), car('#7fb8d8', '#fff6ea'), car('#fff3dd', '#e8b45a', true)]; const fleet = kinds.map((k, i) => { const o = make(k); o.removeFromParent(); return (o.children as THREE.Mesh[]).map((m) => { const q = new THREE.InstancedMesh(m.geometry, m.material as THREE.Material, N / 3); q.frustumCulled = false; b.keep(q); b.extra.push(q); return { q, i }; }); }).flat();
  const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const S = new V(0.62, 0.62, 0.62); const UP = new V(0, 1, 0); let drive = 0; let honk = 6;
  // Out of sight behind the houses they are not drawn.
  const inSight = (): boolean => Math.abs(w.cam.position.x) < 2.6 + w.cam.aspect * 0.3 * (w.cam.position.z + 7);
  p.each((dt) => { drive += dt * 2.3; const near = inSight(); for (const f of fleet) f.q.visible = near; if (near) for (let i = 0; i < N; i++) { const u = ((drive / long + i / N) % 1 + 1) % 1; const at = loop.getPointAt(u); const t = loop.getTangentAt(u); Q.setFromAxisAngle(UP, Math.atan2(-t.z, t.x)); M.compose(at, Q, S); for (const f of fleet) if (f.i === i % 3) f.q.setMatrixAt(Math.floor(i / 3), M); } for (const f of fleet) f.q.instanceMatrix.needsUpdate = true; if ((honk -= dt) < 0) { honk = 14 + Math.random() * 16; if (Math.abs(w.me.x) < 4 && !w.busy) { tone(392, 392, 0.09, 0.025, 'square'); tone(494, 494, 0.12, 0.025, 'square', 0.12); } } });

  // ---------- the flag in the arch, and the little jets of the fountain ----------
  const flag = b.keep(new THREE.Mesh(paint(new THREE.PlaneGeometry(1.45, 2.7, 12, 9).toNonIndexed(), '#ffffff'), toy)); flag.position.set(0, 2.75, FRONT - 0.4); { const c = flag.geometry.attributes.color!; const at = flag.geometry.attributes.position!; const T = ['#3f63b5', '#fffaf2', '#e23f52'].map((x) => new THREE.Color(x)); for (let i = 0; i < at.count; i += 3) { const k = T[Math.min(2, Math.floor(((at.getX(i) + at.getX(i + 1) + at.getX(i + 2)) / 3 / 1.45 + 0.5) * 3))]!; for (let j = 0; j < 3; j++) c.setXYZ(i + j, k.r, k.g, k.b); } }
  const rest = Float32Array.from(flag.geometry.attributes.position!.array); let gust = 0; p.each((dt, t) => { gust = Math.max(0, gust - dt * 0.25); const at = flag.geometry.attributes.position!; for (let i = 0; i < at.count; i++) { const x = rest[i * 3]!; const y = rest[i * 3 + 1]!; const k = (1.35 - y) / 2.7; at.setXYZ(i, x + Math.sin(t * 0.9) * 0.05 * k, y, (Math.sin(x * 3.4 + t * 2.1 + y * 1.6) * 0.17 + Math.sin(t * 1.1 + y) * 0.12) * k * (1 + gust)); } at.needsUpdate = true; flag.geometry.computeVertexNormals(); });
  if (!winter) { const jets = make(Array.from({ length: 10 }, (_, i): Part => { const a = (i / 10) * 6.283; return { s: 'tube', d: [0.02], pts: [0, 0.3, 0.6, 1].map((k) => [Math.sin(a) * (0.1 + k * 0.32), 0.88 + 4 * k * (1 - k) * 0.42 - k * 0.38, Math.cos(a) * (0.1 + k * 0.32)]), c: '#e4f7ff', g: 'glass', n: 2 }; })); jets.position.z = BED; p.each((_, t) => { jets.scale.y = 1 + Math.sin(t * 1.7) * 0.08; jets.rotation.y = Math.sin(t * 0.5) * 0.1; }); }

  // ---------- the arch at night: lights run up its edges, and she lets off the fireworks ----------
  const edge: [number, number][] = []; const X = 3.42; for (let y = 0.5; y < 7.05; y += 0.3) edge.push([X - (y > 5.2 ? 0.05 : y > 4.4 ? -0.1 : 0.1), y]); for (let x = X; x > 0.1; x -= 0.3) edge.push([x, 7.08], [x, 5.3]); for (let a = 0; a < 90; a += 9) edge.push([Math.cos(a * Math.PI / 180) * 1.32, 3.1 + Math.sin(a * Math.PI / 180) * 1.32]); for (let y = 0.5; y < 3.1; y += 0.3) edge.push([1.32, y]); edge.sort((a, q) => a[1] - q[1]);
  const bulb = new THREE.InstancedMesh(paint(new THREE.SphereGeometry(0.055, 6, 4), '#fff0b8'), new THREE.MeshBasicMaterial({ color: '#ffe9a8' }), edge.length * 2); bulb.frustumCulled = false; bulb.visible = false; b.keep(bulb); b.extra.push(bulb, bulb.material as THREE.Material); let lit = 0; let on = false; let was: TimeOfDay = 'day'; const show = new Panel({ finale: false }); let shots = 0;
  p.each((dt, t) => { lit = Math.max(0, Math.min(1, lit + dt * (on ? 0.55 : -1.6))); bulb.visible = lit > 0; if (!bulb.visible) return; edge.forEach(([x, y], i) => { const k = Math.max(0, Math.min(1, (lit * 1.25 - y / 7.1 * 1) * 7)) * (1 + 0.35 * Math.sin(t * 6 + i * 1.9)); for (const s of [0, 1]) { M.makeScale(k, k, k).setPosition(s ? x : -x, y, FRONT + 0.32); bulb.setMatrixAt(i * 2 + s, M); } }); bulb.instanceMatrix.needsUpdate = true; });
  const fire = (k: Shape, x?: number, top?: number, size = 1): void => { shots++; const side = shots % 2 ? 1 : -1; sky.launch(k, x ?? side * (0.6 + Math.random() * 3), 4, ARC - 3.5, top ?? 9 + Math.random() * 2.6, size); if (shots % 4 === 0) w.me.act(pick(['cheer', 'wave', 'laugh']), 1.6); };
  const ctl: ArchCtl = {
    get: show.get, sub: show.sub, fire: (k) => { sfx.whoosh(); fire(k); },
    finale: () => { if (show.s.finale) return; show.set({ finale: true }); gust = 1.6; const all: Shape[] = ['flag', 'bloom', 'heart', 'bloom', 'star', 'willow', 'bloom', 'flag', 'heart', 'star', 'willow', 'bloom', 'flag', 'willow', 'heart']; all.forEach((k, i) => later(i * 0.38, () => { if (on) fire(k, [-3.4, 3.2, 0, -2, 2.2, 0][i % 6]!, 8.6 + ((i * 7) % 5) * 0.75, i === all.length - 1 ? 1.5 : 1.05); })); later(all.length * 0.38 + 1.4, () => { if (!on) { show.set({ finale: false }); return; } w.me.act('cheer', 2.4); sfx.applause(); show.set({ finale: false }); if (store.once('fr:arch')) { store.earn(10, 1); sfx.star(); w.say(w.me, ['star', 'coin']); } else w.say(w.me, ['s-wow', 'heart']); }); },
    stop: () => { if (!on) return; on = false; w.grab = null; w.focus = null; w.hidePins(false); if (store.get().time === 'night') w.setTime(was); },
  };
  p.on('arc', () => {
    if (on) return; on = true; was = store.get().time; w.hidePins(true); w.me.put([0, -2.5], 180); w.setTime('night'); sfx.sparkle(); [0, 1, 2, 3, 4, 5, 6].forEach((i) => tone(hz(67 + [0, 4, 7, 12, 16, 19, 24][i]!), hz(67 + [0, 4, 7, 12, 16, 19, 24][i]!), 0.5, 0.04, 'triangle', i * 0.22)); gust = 1; w.focus = { at: new V(0, 5.6, ARC), tall: 12.5, wide: 8.6, pitch: 1.5, ease: 2.2, clear: 40 }; w.sheet('fr-arch', ctl); later(1.7, () => { if (on) fire('flag', 0, 10.2, 1.2); });
    // A tap anywhere in the sky sends one there.
    w.grab = { down: () => true, up: () => {}, drag: () => {}, tap: (q) => { const r = w.aim(q).ray; const k = (ARC - 3.5 - r.origin.z) / r.direction.z; const x = r.origin.x + r.direction.x * k; const y = r.origin.y + r.direction.y * k; sfx.whoosh(); fire(pick(['bloom', 'heart', 'star', 'willow', 'flag']), Math.max(-5, Math.min(5, x)), Math.max(6.5, y)); return true; } };
  }); p.leave(() => { if (on && store.get().time === 'night') store.set({ time: was }); on = false; });

  // ---------- pigeons: they walk about, and fly up when she comes ----------
  { const body: Part[] = [{ s: 'ball', d: [0.055, 0.05, 0.1], p: [0, 0.05, 0], e: [-14, 0, 0], c: '#a9aec4', n: 8 }, { s: 'ball', d: [0.035, 0.05, 0.035], p: [0, 0.12, 0.075], c: '#6f9c98', n: 7 }, { s: 'ball', d: [0.034, 0.034, 0.036], p: [0, 0.175, 0.09], c: '#8f94b0', n: 7 }, { s: 'cone', d: [0.012, 0.04], p: [0, 0.185, 0.135], e: [90, 0, 0], c: '#f0b080', n: 4 }, { s: 'box', d: [0.06, 0.012, 0.12], p: [0, 0.08, -0.13], e: [12, 0, 0], c: '#7f84a2', r: 0 }, { s: 'cyl', d: [0.007, 0.06], p: [0.022, 0, 0], c: '#e88a7a', n: 3 }, { s: 'cyl', d: [0.007, 0.06], p: [-0.022, 0, 0], c: '#e88a7a', n: 3 }]; const wing: Part[] = [{ s: 'ball', d: [0.09, 0.008, 0.06], p: [0.085, 0, 0], c: '#c9cde0', n: 7 }];
    const n = 8; const inst = (parts: Part[], k: number): THREE.InstancedMesh => { const o = make(parts); o.removeFromParent(); const m = o.children[0] as THREE.Mesh; const q = new THREE.InstancedMesh(m.geometry, m.material as THREE.Material, k); q.frustumCulled = false; b.keep(q); b.extra.push(q); return q; }; const B = inst(body, n); const W = inst(wing, n * 2); const homes = [[-1.9, 3.2], [2.2, 3.3], [-17.6, 1.8], [18.8, 2.2]] as const; const flock = Array.from({ length: n }, (_, i) => { const [x, z] = homes[i % 4 < 2 ? i % 2 : i % 4]!; return { x: x + (Math.random() - 0.5) * 1.4, y: 0, z: z + (Math.random() - 0.5) * 0.7, a: Math.random() * 6, t: Math.random() * 3, fly: -1, fx: 0, fz: 0, tx: 0, tz: 0 }; }); const A = new THREE.Matrix4(); const C = new THREE.Matrix4(); const E = new THREE.Euler(); const one = new V(1.15, 1.15, 1.15); let coo = 0;
    p.each((dt, t) => { coo -= dt; flock.forEach((q, i) => {
      if (q.fly < 0) { q.t -= dt; if (q.t < 0) { q.t = 1 + Math.random() * 3; q.a = Math.random() * 6.283; } if (q.t > 1.4) { const nx = q.x + Math.sin(q.a) * dt * 0.28; const nz = q.z + Math.cos(q.a) * dt * 0.28; if (nz < 3.8 && nz > 1.3) { q.x = nx; q.z = nz; } else q.a += Math.PI; } if (Math.hypot(w.me.x - q.x, w.me.z - q.z) < 1.05) { q.fly = 0; q.fx = q.x; q.fz = q.z; const s = Math.random() < 0.5 ? -1 : 1; q.tx = Math.max(-26, Math.min(26, w.me.x + s * (2.2 + Math.random() * 2.6))); q.tz = 1.6 + Math.random() * 2; if (coo < 0) { coo = 1.6; sfx.whoosh(); tone(420, 330, 0.16, 0.03, 'triangle', 0.05); tone(400, 320, 0.18, 0.03, 'triangle', 0.22); } } }
      else { q.fly += dt / 1.9; const k = Math.min(1, q.fly); const e = k * k * (3 - 2 * k); q.x = q.fx + (q.tx - q.fx) * e; q.z = q.fz + (q.tz - q.fz) * e; q.y = Math.sin(k * Math.PI) * 2.1; q.a = Math.atan2(q.tx - q.fx, q.tz - q.fz); if (k >= 1) { q.fly = -1; q.y = 0; q.t = 2; } }
      const peck = q.fly < 0 && q.t < 1.2 ? Math.max(0, Math.sin(t * 7 + i)) * 0.5 : 0; A.compose(S2.set(q.x, q.y, q.z), Q.setFromEuler(E.set(peck, q.a, 0, 'YXZ')), one); B.setMatrixAt(i, A); const flap = q.fly < 0 ? -1.15 : Math.sin(t * 26 + i) * 0.9; for (const s of [0, 1]) { C.makeRotationFromEuler(E.set(0, s ? Math.PI : 0, s ? flap : flap)); if (q.fly < 0) C.scale(tmp.set(0.62, 1, 1.25)); C.setPosition(0, 0.105, 0); C.premultiply(A); W.setMatrixAt(i * 2 + s, C); } }); B.instanceMatrix.needsUpdate = true; W.instanceMatrix.needsUpdate = true; }); }

  // ---------- people ----------
  const folk: Person[] = []; let waiter: Person | null = null; let player: Person | null = null; const DOOR: [number, number] = [10.6, -0.95]; const wear = (...l: string[]): ReturnType<typeof kit> => kit(l); const g1 = b.guest(true); const g2 = b.guest(true);
  void join(g1.look, wear('oxford-shirt:0', 'waistcoat:0', 'pleated-trousers:0', 'slim-loafers:0'), DOOR, 0, (q) => { waiter = q; folk.push(q); });
  void join(g2.look, wear(winter ? 'turtleneck:1' : 'breton-tee:0', 'straight-jeans:1', 'soft-cap:0', 'brogues:0', ...(winter ? ['wool-coat:0'] : [])), [-12, -1], 0, (q) => { player = q; folk.push(q); q.sit([-12, 0.47, -0.96], 0); });
  void join({ skin: 3, hair: 4, hairCol: 4, fringe: 1, eyeCol: 2 }, winter ? wear('tweed-coat:0', 'pencil-skirt:0', 'knee-boots:0', 'tweed-beret:0') : wear('breton-tee:1', 'pencil-skirt:0', 'slingbacks:0', 'silk-scarf:0', 'cat-readers:0'), [8.9, -0.85], 0, (q) => { folk.push(q); q.sit([8.9, 0.46, -0.83], -14); });
  // Two who stroll along the avenue all day.
  const stroll = (l: string[] | Outfit, look: object, x0: number, z: number, dir: number): void => { void join(look, Array.isArray(l) ? wear(...l) : l, [x0, z], dir * 90, (q) => { folk.push(q); q.pace = 1.15; let to = dir; p.each(() => { if (q.walking || q.doll.pose === 'wave') return; if (Math.hypot(q.x - w.me.x, q.z - w.me.z) < 1.1 && Math.random() < 0.02) { q.faceAngle(Math.atan2(w.me.x - q.x, w.me.z - q.z) * 180 / Math.PI); q.act('wave', 1.6); return; } to = q.x > 24 ? -1 : q.x < -24 ? 1 : to; q.go(p.grid, [q.x + to * 3.2, z]); }); }); };
  const f = frenchFolk(store.get().season); stroll(f.outfit, f.look, -5.5, 0.55, -1);
  crowd(w, p, folk);

  // ---------- the accordion ----------
  const acc = make([box(0.12, 0.32, 0.2, -0.17, 0, 0, '#c8344c', 0.03), box(0.12, 0.32, 0.2, 0.17, 0, 0, '#c8344c', 0.03), ...[-0.17, 0.17].flatMap((x) => [0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.012, 0.012, 0.01], p: [x, 0.06 + i * 0.06, 0.1], c: '#fffaf2', n: 6 }))), box(0.13, 0.02, 0.21, -0.17, 0.3, 0, '#ffc94d'), box(0.13, 0.02, 0.21, 0.17, 0.3, 0, '#ffc94d')]); const bellows = make(Array.from({ length: 6 }, (_, i): Part => box(0.03, 0.28, 0.17, -0.09 + i * 0.036, 0.02, 0, i % 2 ? '#fff3dd' : '#3a3552'))); acc.position.set(-12, 0.62, -0.68); bellows.position.copy(acc.position); let tune = 0; const idle = (): boolean => tune <= 0;
  p.each((dt, t) => { tune = Math.max(0, tune - dt); const k = idle() ? 0.06 : 0.5 + 0.5 * Math.sin(t * 4.2); acc.children.forEach((m) => { m.scale.x = 1 + k * 0.28; }); bellows.scale.x = 1 + k * 0.62; acc.rotation.z = bellows.rotation.z = Math.sin(t * 2.1) * (idle() ? 0.01 : 0.05); if (player && !idle()) player.doll.group.rotation.z = Math.sin(t * 2.1) * 0.03; });
  p.on('tune', () => {
    if (!idle()) { w.me.act('dance', tune); return; } const beat = 0.21; let at = 0; for (const [n, l] of WALTZ) { const f = hz(n); const d = l * beat * 1.05; tone(f, f, d, 0.034, 'sawtooth', at); tone(f * 1.009, f * 1.009, d, 0.028, 'sawtooth', at); at += l * beat; } BASS.forEach((n, i) => { const t0 = i * 3 * beat; if (t0 > at - 0.1) return; tone(hz(n), hz(n), beat * 1.2, 0.05, 'triangle', t0); for (const k of [1, 2]) { tone(hz(n + 12), hz(n + 12), beat * 0.5, 0.02, 'sawtooth', t0 + k * beat); tone(hz(n + 16), hz(n + 16), beat * 0.5, 0.018, 'sawtooth', t0 + k * beat); } });
    tune = at; music.duck(at + 0.4); w.me.faceAngle(10); w.me.act('dance', at); for (let i = 0; i < 5; i++) later(i * at / 5, () => { fx.burst([-12 + (Math.random() - 0.5), 1.4, -0.4], { n: 7, up: 1.2, out: 0.5, fall: -0.1, secs: 1.6, size: 0.09, cols: ['#ff7fab', '#ffd95e', '#8fb8f7'] }); if (i % 2) w.say(player ?? w.me, ['music']); }); later(at, () => { sfx.applause(); w.say(w.me, ['music', 'heart']); });
  });

  // ---------- a table on the terrace: she sits, and the waiter brings something ----------
  let order = 0; let served: THREE.Group[] = []; const cleared = (): void => { served.forEach((o) => b.drop(o)); served = []; }; let mine = ''; p.each(() => { if (mine && !w.me.sitting) { mine = ''; later(1.2, () => { if (!mine) cleared(); }); } });
  p.on('terrace', (t) => {
    cleared(); mine = t.id; const n = ++order; const tx = t.at[0] + 0.5; w.me.sit([t.at[0], 0.46, -0.83], 14); sfx.pop(); w.say(w.me, ['coffee', 'fc-croissant']); const here = (): boolean => mine === t.id && n === order;
    const serve = (): void => { if (!here()) return; const a = make(CAFE); a.position.set(tx - 0.13, 0.737, -0.55); const c = make(TREATS[n % 3]!); c.position.set(tx + 0.02, 0.737, -0.7); served = [a, c]; for (const o of served) { o.scale.setScalar(0.01); play(0.35, (k) => o.scale.setScalar(1.25 * k * (1 + Math.sin(k * 3.14) * 0.25))); } sfx.ding(); for (let i = 0; i < 3; i++) later(2.4 + i * 1.8, () => { if (!here() || !served[1]) return; const o = served[1]; sfx.munch(); play(0.3, (k) => o.scale.setScalar(1.25 * (1 - i * 0.3 - 0.3 * k) + 0.001)); if (i === 2) { w.say(w.me, ['heart']); sfx.giggle(); if (store.once('fr:terrace')) store.earn(5); } }); later(1, () => { if (here()) sfx.coffee(); }); };
    const m = waiter; if (!m) { later(1, serve); return; } m.go(p.grid, [tx - 0.95 < 5.4 ? tx + 0.35 : tx - 1.15, 0.05], () => { m.face(tx, -0.8); m.act('hold', 1.4); later(0.35, serve); later(1.5, () => { w.say(m, ['heart'], 1.5); m.go(p.grid, DOOR, () => m.faceAngle(0)); }); });
  });

  // Her newest gown stands in the window of the fashion house.
  { const g = latestGown(store.get()); if (g) { const o = b.keep(buildProp({ use: g.item, col: g.col, ...(g.own ? { own: g.own } : {}) })); o.position.set(-13.13, 0.48, -2.1); o.scale.set(0.72, 0.72, 0.4); } }

  // ---------- flowers, a poster to take home, posters that turn, and somebody on the balcony ----------
  let rose = 0; p.on('roses', () => { const c = ROSES[rose++ % ROSES.length]!; fx.hold({ parts: bunch(c), sc: 1.1 }, 40, false); sfx.pick(); w.me.faceAngle(15); fx.burst([21.4, 1.1, -0.3], { n: 16, up: 1.6, cols: [...c, '#8fc7ab'] }); w.say(w.me, ['s-flower', 'heart']); });
  p.on('news', () => { const first = store.once('fr:poster'); sfx.shuffle(); w.me.faceAngle(15); fx.hold({ parts: [{ s: 'cyl', d: [0.035, 0.42], p: [0, -0.1, 0], c: '#fff6ea', n: 10 }, { s: 'cyl', d: [0.037, 0.04], p: [0, 0.09, 0], c: '#e8485e', n: 10 }] }, 12, false); if (first) { void sendHome('poster-paris').then((ok) => { if (ok) w.say(w.me, ['f-eiffel', 'home']); }); sfx.star(); fx.burst([-21.2, 1.4, -0.2], { n: 24 }); } else w.say(w.me, ['f-eiffel', 'heart']); });
  let turn = 0; const col = p.built.props.get('column'); p.on('column', () => { turn += 75; sfx.whoosh(); w.me.act('work', 0.7); fx.burst([-4, 2.5, -0.2], { n: 10, up: 1, cols: ['#ffd95e', '#fff6ea'] }); }); p.each((dt) => { if (col) col.rotation.y += (-turn * Math.PI / 180 - col.rotation.y) * (1 - Math.exp(-dt * 5)); });
  const cat = p.built.props.get('cat'); let tail = 0; p.on('cat', (t) => { tail = 2; sfx.meow(); fx.jump(cat, 0.14); w.say(new V(t.at[0], t.at[1] + 0.9, t.at[2]), ['heart']); fx.secret('fr-champs-cat', fx.mid(t)); }); p.each((dt, t) => { tail = Math.max(0, tail - dt); if (cat) cat.rotation.z = Math.sin(t * (tail ? 7 : 1.3)) * (tail ? 0.06 : 0.02); });
  // The camera steps back and looks up, so that the whole arch is in the picture.
  let snap = false; p.on('photo', () => { w.me.put([0, 1.35], 0); sfx.tap(); w.life.camera(); snap = true; });
  p.each(() => { const f = w.focus; if (snap && f && w.life.ui.get().photo) { snap = false; f.tall = 5.3; f.pitch = 3.5; } });
};
const S2 = new THREE.Vector3(); const tmp = new THREE.Vector3();
export default code;
