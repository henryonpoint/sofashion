import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { cupParts, treatParts, TREATS } from '../game/cafe';
import { kit } from '../game/guys';
import type { Part, Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { clothesOf, lookOf, type Who } from '../world/crew';
import { roomDoor, elevator, party, present, thin, type Present } from '../world/hospital';
import type { Person } from '../world/person';
import { Play } from '../world/play';
import { Hud } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

const pick = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
/** A bunch of flowers in paper, for her hands. */
const bunch = (cols: string[], paper: string): Part[] => [{ s: 'cone', d: [0.085, 0.2], p: [0, 0.06, 0], e: [180, 0, 0], c: paper, n: 12 }, { s: 'torus', d: [0.035, 0.012], p: [0, -0.04, 0], e: [90, 0, 0], c: cols[0]!, n: 12 }, ...Array.from({ length: 9 }, (_, i): Part => { const a = i * 2.4; const r = 0.085 * Math.sqrt(i / 9); return { s: 'ball', d: [0.038, 0.032, 0.038], p: [Math.sin(a) * r, 0.105 - r * 0.25, Math.cos(a) * r], c: cols[i % cols.length]!, n: 8 }; }), ...[0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.05, 0.012, 0.026], p: [Math.sin(i * 1.6) * 0.09, 0.06, Math.cos(i * 1.6) * 0.09], e: [0, i * 92 - 90, 20], c: '#7fb77a', n: 7 }))];
const TEDDY: Part[] = [{ s: 'ball', d: [0.075, 0.085, 0.065], c: '#c99a6c', n: 12 }, { s: 'ball', d: [0.066, 0.06, 0.058], p: [0, 0.105, 0.005], c: '#c99a6c', n: 12 }, { s: 'ball', d: [0.026, 0.026, 0.014], p: [0.046, 0.155, 0], c: '#c99a6c', n: 8, mir: 'x' }, { s: 'ball', d: [0.028, 0.03, 0.026], p: [0.05, -0.07, 0.03], c: '#b58658', n: 8, mir: 'x' }, { s: 'ball', d: [0.026, 0.02, 0.018], p: [0, 0.09, 0.055], c: '#fff3e2', n: 8 }, { s: 'ball', d: [0.008, 0.009, 0.006], p: [0.024, 0.115, 0.055], c: 'ink', n: 6, mir: 'x' }, { s: 'ball', d: [0.009, 0.007, 0.007], p: [0, 0.098, 0.073], c: 'ink', n: 6 }, { s: 'flat', shape: 'heart', d: [0.06, 0.056, 0.014], p: [0, -0.015, 0.062], c: '#e8807f' }];
const PRESENTS: (Present & { label: string })[] = [{ pic: 'hp-flowers', label: 'Roses', parts: bunch(['#e8807f', '#f7b8b4', '#fffaf4'], '#f8e3da') }, { pic: 'hp-sunny', label: 'Sunny', parts: bunch(['#f6cf6e', '#fffaf4', '#f0a86c'], '#dcebd8') }, { pic: 'hp-tulips', label: 'Tulips', parts: bunch(['#b9a4e2', '#e3d4f7', '#f3b1c4'], '#fff6e4') }, { pic: 'hp-teddy', label: 'Teddy', parts: TEDDY }];
/** What the coffee bar hands over, one after the other. */
const SERVES: { parts: () => Part[]; pic: string; eat: boolean }[] = [
  { parts: () => cupParts({ size: 's', drink: 'latte', top: 'heart', treat: 'none', col: 0 }), pic: 'coffee', eat: false }, { parts: () => treatParts(TREATS[0]!.id, 0), pic: 'yum', eat: true },
  { parts: () => cupParts({ size: 's', drink: 'matcha', top: 'leaf', treat: 'none', col: 0 }), pic: 'coffee', eat: false }, { parts: () => treatParts(TREATS[1]!.id, 1), pic: 'yum', eat: true }];
/** Short talks at the desk: the receptionist is quick, and always on her side. */
const DESK: { r: string[]; m: string[]; end: string[] }[] = [
  { r: ['hello', 'hp-steth'], m: ['coffee', 'question'], end: ['coffee', 'coffee', 'thumbs'] }, { r: ['phone', 'phone', 'phone!'], m: ['wow'], end: ['pizza', 'laugh'] },
  { r: ['shoe', 'music', 'ouch'], m: ['laugh'], end: ['shoe', 'heart', 'thumbs'] }, { r: ['cat', 'nose', 'achoo!'], m: ['cat', 'question'], end: ['cat', 'laugh'] },
  { r: ['hp-lift', 'dance', 'question'], m: ['dance', 'thumbs'], end: ['music', 'heart'] }, { r: ['hp-robot', 'sleep'], m: ['shh!'], end: ['laugh', 'hp-heart'] }];
let turn = Math.floor(Math.random() * DESK.length); let served = 0;

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { fx } = g; const hud = new Hud(w.pins.root.parentElement!); p.leave(() => hud.gone());
  elevator(w, p, g, 'lift'); roomDoor(w, p, 'clinic'); roomDoor(w, p, 'kids'); party(w, p, g); thin(w, p);
  let desk: Person | null = null; let bar: Person | null = null; let porter: Person | null = null; const staff = (id: Who, at: Spot2, face: number, then: (q: Person) => void): void => g.join(lookOf(id), clothesOf(id), at, face, then);

  // ---------- the desk ----------
  staff('hp-desk', [0.75, -2.72], 0, (q) => { desk = q; g.later(0.9, () => { if (Math.abs(w.me.x) < 7 || w.me.x < -9) { q.act('wave', 1.6); w.say(q, store.get().doctor ? ['hp-steth', 'you', 'heart'] : ['hello', 'hp-heart'], 2.2); } }); });
  p.on('hello', () => {
    const l = DESK[turn++ % DESK.length]!; if (!desk) return; const q = desk; sfx.ding(); w.me.act('wave', 1); q.act('laugh', 1.4); w.say(q, l.r, 2);
    g.later(1.7, () => { w.me.act('laugh', 1.2); w.say(w.me, l.m, 1.6); }); g.later(3.1, () => { q.act('cheer', 1.2); w.say(q, l.end, 2.2); });
  });

  // ---------- the fish: they swim round, and come when she says hello ----------
  const tank = p.built.props.get('tank'); const fish = (['#ff9a5c', '#ffd45e', '#e8807f', '#8f9bea', '#ff9a5c', '#fffaf4'] as const).map((c, i) => {
    const o = g.make([{ s: 'ball', d: [0.028, 0.045, 0.075], c, n: 10 }, { s: 'cone', d: [0.045, 0.07], p: [0, 0, -0.115], e: [90, 0, 0], sc: [0.35, 1, 1], c, n: 8 }, { s: 'ball', d: [0.029, 0.04, 0.012], p: [0, 0.002, 0.012], c: '#fffaf4', n: 8 }, { s: 'ball', d: [0.008, 0.008, 0.008], p: [0.022, 0.012, 0.048], c: 'ink', n: 5, mir: 'x' }], tank ?? g.root); return { o, k: i * 1.05, y: 0.86 + (i % 3) * 0.2, s: 0.5 + (i % 4) * 0.12, r: 0.55 + (i % 3) * 0.14 };
  }); let come = 0;
  p.each((dt, t) => { come = Math.max(0, come - dt * 0.35); const c = Math.min(1, come); fish.forEach((f, i) => { f.k += dt * f.s * (1 + c); const x = Math.sin(f.k) * f.r * (1 - c * 0.6) + (c * (i - 2.5) * 0.09); const z = Math.cos(f.k) * 0.13 * (1 - c) + c * 0.17; f.o.position.set(x, f.y + Math.sin(t * 1.3 + i) * 0.03, z); const vx = Math.cos(f.k) * f.r; const vz = -Math.sin(f.k) * 0.13; f.o.rotation.set(0, Math.atan2(vx, vz) * (1 - c) + Math.sin(t * 14 + i) * 0.12, 0); }); });
  p.on('fish', () => { come = 2; sfx.bubbles(); w.me.act('wave', 1.2); fx.burst([-4.35, 1.2, -3.1], { n: 12, up: 1, out: 0.7, fall: -0.4, size: 0.05, cols: ['#e8fbff', '#bff0f4'] }); g.later(0.7, () => w.say(new THREE.Vector3(-4.35, 1.75, -3.2), pick([['hello'], ['fish', 'heart'], ['heart', 'heart']]), 1.8)); });

  // ---------- coffee ----------
  staff('hp-barista', [11.2, -3.05], 0, (q) => { bar = q; });
  const steam = (): void => fx.burst([10.1, 1.5, -2.3], { n: 14, up: 1, out: 0.3, fall: -0.2, size: 0.09, secs: 1.2, cols: ['#ffffff', '#f4efe8'] });
  p.on('coffee', () => {
    const s = SERVES[served++ % SERVES.length]!; sfx.coffee(); steam(); bar?.act('work', 1.3); if (bar) w.say(bar, ['coffee', 'heart'], 1.4);
    g.later(1.4, () => { if (w.place !== p) return; sfx.ding(); bar?.act('cheer', 1); fx.hold({ parts: s.parts() }, 14, s.eat); w.say(w.me, [s.pic, 'heart'], 1.8); });
  });

  // ---------- flowers to take along ----------
  let open = false; const shut = (): void => { if (!open) return; open = false; hud.hide(); g.end(); };
  p.on('gifts', () => {
    if (open) return; open = true; sfx.pop(); g.begin({ at: new THREE.Vector3(-8, 1.25, -2.6), tall: 3.3, wide: 2.9, pitch: 9 });
    hud.show(PRESENTS.map((q) => ({ pic: q.pic, label: q.label, tap: () => { present.now = q; sfx.sparkle(); shut(); fx.hold({ parts: q.parts, sc: 1.25 }, 60, false); fx.burst([w.me.x, 1.5, w.me.z], { n: 16, up: 1.4, out: 0.9, cols: ['#f7b8b4', '#fffaf4', '#f6cf6e'] }); w.say(w.me, [q.pic, 'hp-bed', 'heart'], 2.4); } })), { pic: 'fe-off', label: 'Close', tap: shut });
  });
  if (present.now) fx.hold({ parts: present.now.parts, sc: 1.25 }, 60, false);

  // ---------- people who wait: nobody is in a hurry, and everybody is in a good mood ----------
  const lines = new Map<Person, string[][]>(); const crowd: Person[] = [];
  const wait = (o: { look: Parameters<Play['join']>[0]; wear: string[]; at: Spot2; face: number; say: string[][]; seat?: Vec3; k?: number; pose?: Parameters<Person['act']>[0] }, i: number): void => g.join(o.look, kit(o.wear), o.at, o.face, (q) => {
    if (o.k) q.doll.group.scale.setScalar(o.k); if (o.seat) q.sit(o.seat, o.face); else if (o.pose) q.doll.pose = o.pose; crowd.push(q); lines.set(q, o.say);
    p.tap({ id: `guest${i}`, label: 'Say hi', at: [q.x, 0, q.z], box: [0.6, o.seat ? 1.3 : 1.7 * (o.k ?? 1), 0.6], act: `guest${i}`, stand: o.seat ? [o.seat[0] + 0.75, o.seat[2] + 0.5] : [q.x + 0.75, q.z + 0.25] });
    p.on(`guest${i}`, () => { const a = q.ry; w.me.act('wave', 1.2); sfx.giggle(); w.say(q, pick(o.say), 2.4); if (!q.sitting) { q.face(w.me.x, w.me.z); q.act('laugh', 1.6); g.later(2.2, () => q.faceAngle(a * 57.3)); } fx.burst([q.x, 1.5, q.z], { n: 8, up: 1, out: 0.6, cols: ['#f7b8b4', '#f2cf6a'] }); });
  });
  ([
    { look: { guy: 1, fringe: 3, lash: 0, skin: 6, hair: 2, tex: 2, hairCol: 21, eyeCol: 2, beard: 1, shape: 6 }, wear: ['oxford-shirt:0', 'straight-jeans:1', 'slim-loafers:0'], at: [-5.5, 0], face: 70, seat: [-6.05, 0.43, -0.2], say: [['music', 'shoe', 'laugh'], ['dance', 'ouch', 'dance']] },
    { look: { skin: 3, hair: 9, hairCol: 5, eyeCol: 4, freckles: 2 }, wear: ['stripe-tee:0', 'bermuda-shorts:0', 'cloud-sneakers:1'], at: [-4.15, 1.45], face: 175, k: 0.72, pose: 'work', say: [['finger', 'ouch', 'laugh'], ['hp-cast', 'star', 'question']] },
    { look: { skin: 3, hair: 5, hairCol: 5, eyeCol: 4, mouth: 1 }, wear: ['cozy-sweater:0', 'wide-trousers:0', 'ballet-flats:0'], at: [-5.2, 1.75], face: 100, say: [['kids', 'heart'], ['t-paint', 'nose', 'laugh']] },
    { look: { skin: 8, hair: 0, tex: 3, hairCol: 1, eyeCol: 1, lipCol: 3 }, wear: ['bow-blouse:1', 'pleated-trousers:0', 'slim-loafers:0'], at: [2.6, 1.2], face: -20, pose: 'phone', say: [['hp-flowers', 'hp-bed', 'heart'], ['nose', 'sun', 'laugh']] },
  ] as Parameters<typeof wait>[0][]).forEach(wait);
  let chat = 5; p.each((dt) => { if (open || w.busy || (chat -= dt) > 0) return; chat = 7 + Math.random() * 6; const q = pick(crowd); if (q) w.say(q, pick(lines.get(q)!), 2.2); });

  // ---------- the porter: he brings things, and any floor is a dance floor ----------
  const spots: Spot2[] = [[6.2, 0.9], [2.2, 1.7], [-2.2, 1.9], [-7.2, 0.9], [9.0, 0.2]]; let rest = 2; let step = 0; let moves = 0;
  staff('hp-porter', [5.6, 0.6], 20, (q) => { porter = q; q.pace = 1.5; tap(q); });
  const tap = (q: Person): void => p.tap({ id: 'porter', label: 'Dance', at: [q.x, 0, q.z], box: [0.7, 1.75, 0.7], act: 'porter', stand: [q.x + 0.9, q.z + 0.2], face: 0 });
  p.on('porter', () => { const q = porter; if (!q) return; rest = 9; q.halt(); q.faceAngle(0); w.me.faceAngle(0); q.act('dance', 5); w.me.act('dance', 5); w.say(q, ['music', 'hp-heart'], 2); [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1].forEach((t, i) => g.later(t, () => tone([392, 494, 587, 494, 659, 587, 494, 784][i]!, [392, 494, 587, 494, 659, 587, 494, 784][i]!, 0.22, 0.05, 'triangle')));
    if (++moves === 3) g.later(1.5, () => { for (const x of [desk, bar, ...crowd]) if (x && !x.sitting) x.act('dance', 4); fx.secret('hospital-dance', [q.x, 2, q.z]); }); });
  p.each((dt) => { const q = porter; if (!q || open || q.walking || (rest -= dt) > 0) return; rest = 1e9; p.untap('porter'); q.go(p.grid, spots[step++ % spots.length]!, () => { rest = 5 + Math.random() * 5; q.faceAngle(0); q.act('dance', 2.6); tap(q); }); });
};
export default code;
