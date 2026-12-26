import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { SHELVES } from '../game/market';
import type { Part } from '../game/types';
import { whole } from '../view/food-parts';
import type { Person } from '../world/person';
import { shopping } from '../world/shopping';
import type { PlaceCode } from '../world/world';

/** The grocery Downtown: every aisle opens for the hand, the till beeps, and there is plenty to touch in between. */
const COLS = ['#ff7f5c', '#3f9d63', '#4f9fe0', '#e8649a', '#e8a62a'];
const CART = (n: number): Part[] => { const c = COLS[n % COLS.length]!; return [
  { s: 'box', d: [0.66, 0.025, 0.44], p: [0, 0.44, 0], c: '#cfd6dc', r: 0.01 }, { s: 'box', d: [0.7, 0.03, 0.025], p: [0, 0.72, 0.235], c, r: 0.01, mir: 'z' }, { s: 'box', d: [0.025, 0.03, 0.47], p: [-0.345, 0.72, 0], c, r: 0.01, mir: 'x' },
  ...[0.52, 0.61].flatMap((y): Part[] => [{ s: 'box', d: [0.68, 0.012, 0.012], p: [0, y, 0.228], c: '#cfd6dc', r: 0, mir: 'z' }, { s: 'box', d: [0.012, 0.012, 0.46], p: [-0.336, y, 0], c: '#cfd6dc', r: 0, mir: 'x' }]),
  ...[-0.33, -0.2, -0.066, 0.066, 0.2, 0.33].map((x): Part => ({ s: 'box', d: [0.012, 0.28, 0.012], p: [x, 0.45, 0.23], c: '#cfd6dc', r: 0, mir: 'z' })), ...[-0.12, 0, 0.12].map((z): Part => ({ s: 'box', d: [0.012, 0.28, 0.012], p: [-0.338, 0.45, z], c: '#cfd6dc', r: 0, mir: 'x' })),
  { s: 'box', d: [0.03, 0.36, 0.03], p: [0.32, 0.1, 0.19], c, r: 0.01, mir: 'z', e: [0, 0, -4] }, { s: 'box', d: [0.03, 0.36, 0.03], p: [-0.28, 0.1, 0.19], c, r: 0.01, mir: 'z' }, { s: 'box', d: [0.66, 0.03, 0.03], p: [0.02, 0.13, 0.19], c, r: 0.01, mir: 'z' }, { s: 'box', d: [0.56, 0.02, 0.36], p: [0, 0.16, 0], c: '#cfd6dc', r: 0.01 },
  ...[-0.27, 0.32].map((x): Part => ({ s: 'cyl', d: [0.055, 0.035], p: [x, 0.055, 0.205], c: '#4a4356', n: 12, e: [90, 0, 0], mir: 'z' })), { s: 'box', d: [0.03, 0.2, 0.03], p: [0.37, 0.72, 0.2], c, r: 0.01, mir: 'z', e: [0, 0, -18] }, { s: 'cap', d: [0.022, 0.42], p: [0.42, 0.7, 0], c, e: [90, 0, 0], n: 10 },
]; };
const APRON = (c: string, d: string): Part[] => [{ s: 'box', d: [0.24, 0.34, 0.02], p: [0, 0.48, 0.13], c, r: 0.02, e: [-6, 0, 0] }, { s: 'ball', d: [0.045, 0.042, 0.01], p: [0, 0.63, 0.15], c: d, n: 11, e: [-6, 0, 0] }, { s: 'flat', shape: 'leaf', d: [0.03, 0.05, 0.01], p: [0.012, 0.67, 0.15], c: '#8ed08c', n: 3, e: [0, 0, -30] }];
const ORANGE: Part[] = [{ s: 'ball', d: [0.092, 0.088, 0.092], p: [0, 0, 0], c: '#ff9a2e', n: 12 }, { s: 'ball', d: [0.014, 0.008, 0.014], p: [0, 0.087, 0], c: '#4fae5f', n: 6 }];
const POPS = ['#ff7aa8', '#ffd15f', '#7fd8b0', '#b48cf0', '#ff8a5c'];
const POP = (i: number): Part[] => [{ s: 'cap', d: [0.034, 0.1], p: [0, 0.1, 0], c: POPS[i % 5]! }, { s: 'cap', d: [0.0345, 0.03], p: [0, 0.1, 0], c: POPS[(i + 1) % 5]! }, { s: 'box', d: [0.016, 0.1, 0.008], p: [0, 0, 0], c: '#dba56a', r: 0.003 }];
const ROLL: Part[] = [{ s: 'ball', d: [0.075, 0.05, 0.06], p: [0, 0.05, 0], c: '#d9964e', n: 12 }, { s: 'ball', d: [0.05, 0.02, 0.04], p: [0, 0.088, 0], c: '#f0c078', n: 9 }];
const BLOOMS = ['#ff8fae', '#ffd15f', '#c79bf2', '#ff7f5c', '#ffffff']; const BUNCH = (k: number): Part[] => [{ s: 'cone', d: [0.085, 0.24], p: [0, 0.0, 0], c: '#fff0dc', n: 12, e: [180, 0, 0] }, ...Array.from({ length: 7 }, (_, i): Part => ({ s: 'ball', d: [0.042, 0.04, 0.042], p: [i ? Math.sin(i * 1.05) * 0.075 : 0, 0.28 + (i ? 0 : 0.045), i ? Math.cos(i * 1.05) * 0.075 : 0], c: BLOOMS[(i + k) % 5]!, n: 8 })), ...[0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.03, 0.01, 0.05], p: [Math.sin(i * 1.6 + 0.5) * 0.1, 0.22, Math.cos(i * 1.6 + 0.5) * 0.1], c: '#5fae6c', n: 6 }))];

const code: PlaceCode = (w, p) => {
  let cashier: Person | null = null; let fish: Person | null = null; const Z = -4.4; const IZ = 0; const prop = (id: string): THREE.Object3D => p.built.props.get(id)!;
  const S = shopping(w, p, 'grocery', { cart: CART, cols: COLS.length, inside: [0.6, 0.4, 0.46], bay: [-9.35, 1.0], clerk: () => cashier, hello: (id) => (id === 'fish' ? fish : null), till: { from: [-5.15, 0.93, IZ - 0.04], scan: [-6.8, 0.96, IZ - 0.04], bag: [-7.35, 0.9, IZ - 0.02], cart: [-4.55, IZ + 0.45, 0], me: [-7.75, IZ + 0.72, 150], look: [-6.25, 1.3, IZ + 0.1], wide: 3.7 } });
  const { fx, make, later, play, join, guest, light } = S;
  // The signs over the aisles.
  for (const s of SHELVES.grocery) { const t = p.def.taps.find((q) => q.id === s.id)!; if (s.kind === 'stand') S.sign(s.sign, t.at[0], 1.86, IZ - 0.62, 0.42); else S.sign(s.sign, t.at[0] - 0.66, 2.96, Z + 1.05, 0.42); }
  // Two more carts wait by the wall.
  make(CART(2), p.built.root, [-9.35, 0, 1.55]); make(CART(1), p.built.root, [-9.35, 0, 2.05]); p.on('cart', () => { sfx.shuffle(); tone(900, 1100, 0.08, 0.08, 'triangle'); S.paint(); });

  // ---------- doors, mist and a drawer: each aisle greets her ----------
  const doors = [0, 1].map((i) => prop(`door${i}`)); let open = 0; let want = 0; p.each((dt) => { if (Math.abs(open - want) < 0.002) return; open += (want - open) * (1 - Math.exp(-dt * 6)); doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * open * 2.55; }); });
  const fog = (x: number, y: number, z: number, wide: number, n = 26): void => { for (let i = 0; i < 4; i++) fx.burst([x + (i / 3 - 0.5) * wide, y, z], { n: n / 4, up: 0.35, out: 0.5, fall: 0.35, size: 0.12, secs: 1.6, cols: ['#ffffff', '#e4f6ff', '#d3ecfb'] }); };
  S.doors.dairy = () => { want = 1; sfx.door(); fog(-0.62, 1.0, Z + 0.8, 1.8); return () => { want = 0; sfx.tap(); }; };
  const mist = (n: number): void => { for (let i = 0; i < 5; i++) fx.burst([-6.2 + i * 0.4, 2.12, Z + 0.52], { n, up: 0.1, out: 0.3, fall: 1.6, size: 0.05, secs: 0.9, cols: ['#d8f2ff', '#ffffff'] }); };
  let dew = 6; p.each((dt) => { if ((dew -= dt) < 0) { dew = 9; if (Math.abs(w.me.x + 5.4) < 6) { mist(5); later(0.25, () => mist(5)); } } }); S.doors.greens = () => { sfx.water(); [0, 0.25, 0.5, 0.75].forEach((t) => later(t, () => mist(7))); return () => {}; };
  const drawer = prop('drawer'); const z0 = drawer.position.z; let warm = false; p.on('drawer', () => { if (warm) return; warm = true; sfx.shuffle(); const move = (a: number, b: number, end?: () => void): void => play(0.5, (k) => { drawer.position.z = z0 + a + (b - a) * k * (2 - k); }, end); move(0, 0.34, () => { sfx.steam(); for (let i = 0; i < 3; i++) later(i * 0.25, () => fx.burst([-3.05, 0.6, Z + 0.95], { n: 7, up: 1.1, out: 0.4, fall: -0.3, size: 0.13, secs: 1.4, cols: ['#ffffff', '#fff3e0'] })); later(0.5, () => { fx.hold({ parts: ROLL, sc: 1 }, 7); w.say(w.me, ['yum'], 1.6); }); later(2.4, () => { move(0.34, 0, () => { warm = false; sfx.tap(); }); }); }); });

  // ---------- scale, tastings, ices, flowers ----------
  const pan = prop('pan'); const hand = prop('hand'); let on: THREE.Object3D | null = null; const WEIGH = ['pumpkin', 'banana', 'cabbage', 'lemon', 'corn', 'apple']; let nth = 0; let angle = 0; let goal = 0; let speed = 0; const y0 = pan.position.y;
  p.each((dt) => { speed += ((goal - angle) * 90 - speed * 5) * Math.min(dt, 0.03); angle += speed * Math.min(dt, 0.03); hand.rotation.z = -angle; pan.position.y = y0 - Math.min(0.05, angle * 0.012); if (on) on.position.y = pan.position.y + 0.02; });
  p.on('scale', () => { if (on) S.gone(on); const id = WEIGH[nth++ % WEIGH.length]!; const q = S.kit(id); const g = on = S.one(id); const k = Math.min(1.4, 0.34 / Math.max(q.size.w, q.size.d)); g.scale.setScalar(k); g.position.set(pan.position.x, y0 + 0.02, pan.position.z); goal = 0.5 + q.size.w * q.size.h * q.size.d * 900 % 4.6; sfx.drop(); later(0.3, () => sfx.ding()); play(0.25, (e) => { g.scale.setScalar(k * (0.5 + e * 0.5)); }); later(3.6, () => { if (on === g) { S.gone(g); on = null; goal = 0; sfx.pop(); } }); });
  let bites = 0; const TRY = ['cheddar', 'strawberry', 'mango', 'olives', 'chocolate', 'avocado']; p.on('taste', () => { const id = TRY[bites++ % TRY.length]!; const parts = whole(id); const k = 0.11 / Math.max(0.05, S.kit(id).size.h); sfx.pop(); fx.hold({ parts, sc: Math.min(1.1, k * 1.2) }, 4); later(0.4, () => { sfx.munch(); w.say(w.me, [`i-${id}`, bites % 3 === 0 ? 'heart' : 'yum'], 2); }); });
  const lid = prop('lid'); let pops = 0; let chill = false; p.on('ices', () => { if (chill) return; chill = true; sfx.whoosh(); play(0.45, (k) => { lid.rotation.x = -1.1 * k; }, () => { fog(5.15, 0.95, IZ, 1.1, 32); tone(1500, 900, 0.4, 0.03, 'sine'); const c = pops++; later(0.35, () => { fx.hold({ parts: POP(c), sc: 1.1 }, 9); sfx.pick(); }); later(1.5, () => play(0.4, (k) => { lid.rotation.x = -1.1 * (1 - k); }, () => { chill = false; sfx.tap(); })); }); });
  let bunch = 0; p.on('flowers', (t) => { const k = bunch++; sfx.sparkle(); fx.burst([t.at[0], 1.1, t.at[2] + 0.3], { n: 16, up: 1.6, out: 0.8, fall: 1.2, size: 0.07, cols: BLOOMS }); fx.hold({ parts: BUNCH(k) }, 14, false); w.me.act('hold', 1.8); });

  // ---------- the orange tower ----------
  const O = 30; const mesh = (() => { const g = make(ORANGE); g.visible = false; return g; })(); const many = g2(mesh, O); const spots: THREE.Vector3[] = []; for (let l = 4, y = 0.47; l > 0; l--, y += 0.138) for (let i = 0; i < l; i++) for (let j = 0; j < l; j++) spots.push(new THREE.Vector3(3.4 + (i - (l - 1) / 2) * 0.186, y, IZ + (j - (l - 1) / 2) * 0.186));
  const balls = spots.map((s) => ({ at: s.clone(), v: new THREE.Vector3(), r: 0 })); const m4 = new THREE.Matrix4(); const qu = new THREE.Quaternion(); const one = new THREE.Vector3(1, 1, 1); const ax = new THREE.Vector3(0.7, 0.2, 0.7).normalize(); let state: 'up' | 'fall' | 'back' = 'up'; let since = 0; let falls = 0;
  const draw = (): void => { balls.forEach((b, i) => { m4.compose(b.at, qu.setFromAxisAngle(ax, b.r), one); for (const q of many) q.setMatrixAt(i, m4); }); for (const q of many) q.instanceMatrix.needsUpdate = true; }; draw(); for (const q of many) S.keep(q);
  p.on('oranges', () => { if (state !== 'up') return; state = 'fall'; since = 0; falls++; sfx.whoosh(); w.me.act('laugh', 2); balls.forEach((b, i) => { const a = Math.random() * 6.28; b.v.set(Math.cos(a) * (0.5 + i * 0.03), 0.6 + i * 0.05, Math.sin(a) * 0.6 + 0.7); }); [0.25, 0.45, 0.6, 0.8].forEach((t) => later(t, () => sfx.drop())); later(0.7, () => { if (cashier) { cashier.act('laugh', 1.8); w.say(cashier, ['laugh'], 1.8); } }); if (falls === 1) later(3.6, () => fx.secret('grocery-oranges', [3.4, 1.4, IZ])); });
  p.each((dt) => {
    if (state === 'up') return; since += dt; const d = Math.min(dt, 0.03);
    if (state === 'fall') { for (const b of balls) { b.v.y -= 7 * d; b.at.addScaledVector(b.v, d); const top = Math.hypot(b.at.x - 3.4, b.at.z - IZ) < 0.62 ? 0.46 : 0.09; if (b.at.y < top && (top < 0.1 || b.at.y > 0.3)) { b.at.y = top; b.v.y = Math.abs(b.v.y) > 0.8 ? -b.v.y * 0.45 : 0; b.v.x *= 0.96; b.v.z *= 0.96; } b.at.z = Math.min(2.9, Math.max(Z + 1.2, b.at.z)); b.r += (Math.abs(b.v.x) + Math.abs(b.v.z)) * d * 9; } if (since > 2.6) { state = 'back'; since = 0; sfx.sparkle(); } }
    else { let still = true; balls.forEach((b, i) => { const k = since * 1.6 - i * 0.05; if (k < 0) { still = false; return; } if (k < 1) { still = false; b.at.lerp(spots[i]!, 1 - Math.exp(-d * 9)); b.at.y += Math.sin(k * 3.14) * d * 1.6; b.r *= 1 - d * 5; } else if (b.at.distanceToSquared(spots[i]!) > 0) { b.at.copy(spots[i]!); b.r = 0; tone(420 + i * 18, 420 + i * 18, 0.05, 0.05, 'triangle'); } }); if (still) { state = 'up'; fx.burst([3.4, 1.3, IZ], { n: 18, up: 1.6, out: 0.8 }); } }
    draw();
  });

  // ---------- people ----------
  p.on('shelf', (t) => S.open(t.id)); p.on('till', () => S.till()); p.on('job', () => S.startJob()); S.guard('go:street.grocery');
  void join({ skin: 9, hair: 6, hairCol: 1, fringe: 0, eyeCol: 1 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'sneakers', col: 0 } }, [-6.75, IZ - 0.86], 0, (q) => { cashier = q; make(APRON('#3f9d63', '#ff7f5c'), q.doll.group); later(1, () => q.act('wave', 1.6)); });
  void join({ guy: 1, skin: 4, hair: 1, hairCol: 4, eyeCol: 2, beard: 2, fringe: 1, lash: 0, tex: 0 }, { top: { id: 'turtleneck', col: 1 }, bottom: { id: 'cuffed-jeans', col: 0 }, shoes: { id: 'sneakers', col: 1 } }, [1.7, Z + 0.62], 10, (q) => { fish = q; make(APRON('#fffaf3', '#1f9c9c'), q.doll.group); light(q); });
  const shopper = (g: ReturnType<typeof guest>, x: number, at: readonly (readonly [number, number, number])[]): void => { void join(g.look, g.outfit, [x, at[0]![1]], at[0]![2], (q) => { light(q); S.extras.push(q); let i = 0; let t = 4 + Math.random() * 5; p.each((dt) => { if (q.walking || S.on || (t -= dt) > 0) return; t = 7 + Math.random() * 7; i = (i + 1) % at.length; const s = at[i]!; q.go(p.grid, [s[0], s[1]], () => { q.faceAngle(s[2]); q.act('work', 1.4); }); }); }); };
  shopper(guest(true), 6.3, [[6.3, Z + 1.6, 180], [4.9, Z + 1.6, 180], [6.9, IZ + 1.25, 180]]); shopper(guest(false), -1.4, [[-1.4, IZ + 1.25, 180], [-3.7, IZ + 1.25, 180], [-2.4, Z + 1.6, 180]]);
};
/** The same small thing many times over, in one go. */
function g2(o: THREE.Object3D, n: number): THREE.InstancedMesh[] { return o.children.map((c) => { const m = c as THREE.Mesh; const q = new THREE.InstancedMesh(m.geometry.clone(), m.material as THREE.Material, n); q.frustumCulled = false; q.castShadow = true; return q; }); }
export default code;
