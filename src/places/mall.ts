import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx, tone } from '../audio/sfx';
import { surprise, WEAR_STYLES } from '../game/closet';
import { someGuy } from '../game/guys';
import { CLOTHES, type Outfit } from '../game/outfit';
import type { Part } from '../game/types';
import { store } from '../store';
import type { Pose } from '../view/poses';
import { crowd, Ctl, escalators, kit, skylight } from '../world/atrium';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import { carryOn } from '../world/stairs';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

export interface ShowState { phase: 'pick' | 'walk' | 'pose' | 'end'; styles: string[]; look: number; poses: number; coins: number }
export interface ShowGame { game: 'show'; s: Ctl<ShowState>; pick(style: string): void; pose(p: Pose): void; next(): void; again(): void; stop(): void }
export interface PianoGame { game: 'piano'; s: Ctl<{ song: boolean }>; song(): void; key(i: number): void; stop(): void }
export interface BalloonGame { game: 'balloon'; take(shape: number, col: string): void; stop(): void }
export type MallGame = ShowGame | PianoGame | BalloonGame;
export const SHOW = { looks: 3, poses: 2, coins: 12 } as const;
export const BALLOON = { price: 5, shapes: ['Round', 'Heart', 'Star'], cols: ['#ff5a92', '#ffc93f', '#5fb0ec', '#a57bf0', '#5fcfa8'] } as const;
/** Her own tune for the floor piano: which key, and how many beats. */
const TUNE: [number, number][] = [[0, 1], [2, 1], [4, 1], [2, 1], [5, 1.5], [4, 0.5], [2, 2], [1, 1], [3, 1], [5, 1], [3, 1], [6, 1.5], [5, 0.5], [4, 2], [7, 1], [6, 0.5], [5, 0.5], [4, 1], [2, 1], [3, 1], [1, 1], [0, 2]];
const NOTE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16].map((n) => 261.63 * 2 ** (n / 12)); const RAIN = ['#ff6f8f', '#ff9d4d', '#ffd95e', '#6fd3a8', '#5fb0ec', '#8f7fe8', '#ff8fc0', '#ff6f8f', '#ff9d4d', '#ffd95e'];
const PIANO = { x: 7.6, z: 2.75, w: 0.42 };

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); carryOn(p, fx); const { make, drop, later } = kit(p); const join = cast(w, p); const prop = (id: string): THREE.Object3D | undefined => p.built.props.get(id); const season = store.get().season;
  let on: MallGame['game'] | null = null; p.leave(() => { w.hidePins(false); if (on) void w.dress(); });

  // ---------- people ----------
  const folk: Person[] = []; const fans: Person[] = []; const homes: [number, number, number][] = [[-1.72, 1.5, 45], [1.75, 1.2, -45], [1.85, 2.5, -80]]; let seller: Person | null = null; const guy = someGuy(season); const guy2 = someGuy(season);
  const fan = (q: Person): void => { folk.push(q); fans.push(q); };
  void join({ skin: 8, hair: 5, hairCol: 3, fringe: 1, eyeCol: 1 }, surprise(CLOTHES, { style: 'romantic', season }), [homes[0]![0], homes[0]![1]], homes[0]![2], fan);
  void join(guy.look, guy.outfit, [homes[1]![0], homes[1]![1]], homes[1]![2], fan);
  void join({ skin: 3, hair: 2, hairCol: 9, fringe: 2, eyeCol: 3 }, surprise(CLOTHES, { style: 'street', season }), [homes[2]![0], homes[2]![1]], homes[2]![2], fan);
  void join(guy2.look, guy2.outfit, [-7.95, 0.75], 25, (q) => { folk.push(q); seller = q; later(1.2, () => q.act('wave', 1.6)); });
  // one waits by the runway; the others come when a show starts, and afterwards they go into a shop
  const waits = (q: Person): boolean => Math.abs(q.x - homes[1]![0]) < 0.05 && Math.abs(q.z - homes[1]![1]) < 0.05; crowd(w, p, folk, (q) => on === 'show' || q === seller || waits(q) || q.walking);
  const places = (): void => fans.forEach((q, i) => q.put([homes[i]![0], homes[i]![1]], homes[i]![2]));
  const home = (): void => fans.forEach((q, i) => { if (waits(q)) return; const d = p.def.taps.find((t) => t.id === (i % 2 ? 'denim' : 'records')); if (d?.stand) q.go(p.grid, [d.stand[0], d.stand[1] - 0.2]); });
  const cheer = (pose: Pose, secs = 2): void => fans.forEach((q, i) => later(i * 0.12, () => q.act(pose, secs)));

  // ---------- the clock tells the real time ----------
  const hands = (): void => { const d = new Date(); const m = d.getMinutes() + d.getSeconds() / 60; const a = prop('minute'); const b = prop('hour'); if (a) a.rotation.z = -m / 60 * Math.PI * 2 + spin; if (b) b.rotation.z = -((d.getHours() % 12) + m / 60) / 12 * Math.PI * 2 + spin / 12; }; let spin = 0; p.each((dt) => { spin *= Math.exp(-dt * 1.6); if (Math.abs(spin) < 0.002) spin = 0; hands(); });
  p.on('clock', () => { spin = Math.PI * 6; [4, 2, 0, 4].forEach((n, i) => { tone(NOTE[n]!, NOTE[n]!, 1.2, 0.12, 'triangle', i * 0.42); tone(NOTE[n]! * 2, NOTE[n]! * 2, 0.8, 0.04, 'sine', i * 0.42); }); fx.burst([0, 5.2, -5.5], { n: 40, up: 2.4, out: 2.2, secs: 1.8, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); fx.secret('mall-clock', [0, 5.1, -5.4]); });

  // ---------- shop windows ----------
  const peek = (x: number, secs = 3.4): void => { w.focus = { at: new THREE.Vector3(x + (x < -10 && x > -14 ? -0.25 : 0.1), 1.4, -6.2), tall: 2.5, wide: 1.6, pitch: 7, ease: 4 }; w.busy = true; w.hidePins(true); later(secs, () => { w.focus = null; w.busy = false; w.hidePins(false); }); const side = x < -10 && x > -14 ? -1 : 1; w.me.put([x + side * 1.05, -4.75], side * -150); };
  let disc = 0.6; let chug = 0; let turn = 0; const train = prop('train'); const rail = train?.position.clone(); let along = 0;
  p.each((dt) => {
    disc += (0.6 - disc) * dt * 0.4; const d = prop('disc'); if (d) d.rotation.y -= dt * disc * 5; turn *= Math.exp(-dt * 1.2); const f = prop('form'); if (f) f.rotation.y += dt * (0.25 + turn); const r = prop('rack'); if (r) r.rotation.y += dt * 0.35;
    chug = Math.max(0, chug - dt); along += dt * (chug > 0 ? 2.6 : 0.5); if (train && rail) { train.position.set(rail.x + Math.cos(along) * 0.5, rail.y, rail.z - Math.sin(along) * 0.38); train.rotation.y = along + Math.PI / 2 + Math.PI; train.scale.setScalar(0.9); }
  });
  p.on('look-records', (q) => { peek(q.at[0]); disc = 3; [0, 4, 2, 5, 4, 7].forEach((n, i) => tone(NOTE[n]! / 2, NOTE[n]! / 2, 0.45, 0.1, 'triangle', 0.3 + i * 0.32)); later(0.5, () => fx.burst([q.at[0], 1.0, -6.3], { n: 14, up: 1.8, out: 0.6, fall: 1, secs: 2, cols: ['#ff6fb0', '#5fe0ff', '#ffe14d'] })); });
  p.on('look-toys', (q) => { peek(q.at[0]); chug = 3; for (let i = 0; i < 9; i++) tone(520 - (i % 2) * 90, 300, 0.07, 0.05, 'square', 0.4 + i * 0.24); later(0.7, () => { sfx.ding(); }); });
  p.on('look-candy', (q) => { peek(q.at[0]); fx.jump(prop('gum'), 0.12); for (let i = 0; i < 10; i++) later(0.3 + i * 0.17, () => { sfx.pop(); fx.burst([q.at[0], 1.25, -6.35], { n: 4, up: 1.5, out: 0.7, size: 0.11, secs: 1.2, cols: ['#ff5a92', '#ffd95e', '#8fe0c8', '#8fb8ff'] }); }); });
  p.on('look-denim', (q) => { peek(q.at[0]); turn = 6; sfx.whoosh(); later(0.9, () => { sfx.camera(); fx.burst([q.at[0], 1.6, -6.1], { n: 16, up: 1, out: 1, fall: 1, cols: ['#ffd95e', '#ffffff'] }); }); });
  // The easel in the art shop paints itself, a new picture each time.
  let strokes: THREE.Group[] = []; let art = 0;
  p.on('look-artshop', (q) => {
    peek(q.at[0], 4); for (const s of strokes) drop(s); strokes = []; art++; const X = q.at[0]; const Z = -6.38; const cols = RAIN; const petal = (x: number, y: number, r: number, c: string): Part[] => [{ s: 'flat', d: [r, r, 0.02], p: [x, y, Z], shape: 'flower', c, n: 3 }];
    const list: Part[][] = art % 3 === 1 ? [[{ s: 'box', d: [0.03, 0.4, 0.01], p: [X, 1.05, Z - 0.03], c: '#4fa878', r: 0 }], petal(X, 1.55, 0.42, '#ff5a92'), petal(X - 0.3, 1.8, 0.24, '#ffc93f'), petal(X + 0.31, 1.84, 0.26, '#8f7fe8'), petal(X + 0.27, 1.24, 0.22, '#5fb0ec'), petal(X - 0.29, 1.24, 0.24, '#ff9d4d')] : art % 3 === 2 ? [0, 1, 2, 3, 4, 5].map((i): Part[] => [{ s: 'tube', d: [0.026], pts: Array.from({ length: 7 }, (_, k) => { const a = Math.PI * k / 6; const r = 0.44 - i * 0.055; return [X + Math.cos(a) * r, 1.22 + Math.sin(a) * r * 1.35, Z]; }), c: cols[i]!, n: 3 }]) : [0, 1, 2, 3, 4, 5].map((i): Part[] => [{ s: 'flat', d: [0.24 + (i % 2) * 0.12, 0.24 + (i % 2) * 0.12, 0.02], p: [X - 0.32 + (i % 3) * 0.32, i < 3 ? 1.75 : 1.3, Z], shape: i % 2 ? 'heart' : 'star', c: cols[i]!, n: 4 }]);
    list.forEach((l, i) => later(0.4 + i * 0.4, () => { sfx.brush(); const g = make(l); strokes.push(g); fx.burst([X, 1.5, -6.2], { n: 3, up: 0.8, out: 0.4, size: 0.05, secs: 0.6 }); }));
  });
  p.on('clips', () => { sfx.sparkle(); w.sheet('shop', { slot: 'clip' }); });

  // ---------- the fashion show ----------
  const R0 = -0.6; const R1 = 3.35; const s = new Ctl<ShowState>({ phase: 'pick', styles: [], look: 0, poses: 0, coins: 0 }); let walk = 0; const cam = new THREE.Vector3(0, 1.25, 0); let tall = 3; let flash = 0;
  const stage = (x: number, z: number): number => (z > -1 && z < R1 - 0.05 && Math.abs(x) < 1.02) || Math.hypot(x, z - 3.3) < 1.5 ? 0.262 : 0; const inPiano = (x: number, z: number): number => (Math.abs(z - PIANO.z) < 0.7 ? Math.floor((x - PIANO.x) / PIANO.w + 5) : -1);
  let hop = 1; p.ground((x, z) => { const k = inPiano(x, z); return stage(x, z) || (k >= 0 && k < 10 ? 0.066 + (on === 'piano' && Math.hypot(x - w.me.x, z - w.me.z) < 0.01 ? Math.sin(Math.min(1, hop) * Math.PI) * 0.16 : 0) : 0); });
  const deal = (): string[] => [...WEAR_STYLES.map((q) => q.id)].filter((q) => q !== 'beach').sort(() => Math.random() - 0.5).slice(0, 3); const look = (z: number, h: number): void => { cam.set(0, 1.2 + (h > 3 ? 0.15 : 0), z); tall = h; w.focus = { at: cam, tall, wide: h * 0.62, pitch: 8, ease: 3.5 }; };
  const snaps = (n: number): void => { for (let i = 0; i < n; i++) later(i * 0.16, () => { sfx.camera(); const q = fans[i % Math.max(1, fans.length)]; fx.burst([(q?.x ?? 2) * 0.94, 1.55, (q?.z ?? 1) + 0.2], { n: 1, up: 0, out: 0, fall: 0, size: 0.75, secs: 0.22, cols: ['#ffffff'] }); }); };
  const showGame: ShowGame = {
    game: 'show', s,
    pick: (style) => { if (s.get().phase !== 'pick') return; s.set({ phase: 'walk' }); const o: Outfit = surprise(CLOTHES, { style, season }); const me = w.me; sfx.whoosh(); for (const y of [0.5, 1, 1.5]) fx.burst([me.x, y + 0.2, me.z + 0.25], { n: 26, up: 1.2, out: 1.3, fall: 0.8, size: 0.2, secs: 0.9, cols: ['#ffe3ef', '#ffffff', '#ffd95e', '#e0d0ff'] }); void me.doll.dress(store.me.look, o).then(() => { if (on !== 'show') { void w.dress(); return; } sfx.sparkle(); later(0.7, () => { walk = 1; }); }); },
    pose: (q) => { if (s.get().phase !== 'pose') return; w.me.act(q, 2.6); const n = s.get().poses + 1; s.set({ poses: n }); snaps(3); cheer(n % 2 ? 'cheer' : 'wave', 1.8); if (n === SHOW.poses) { sfx.applause(); fx.burst([-1.2, 0.5, 3.4], { n: 20, up: 4, out: 0.7 }); fx.burst([1.2, 0.5, 3.4], { n: 20, up: 4, out: 0.7 }); } },
    next: () => { const l = s.get().look + 1; if (l < SHOW.looks) { walk = -1; s.set({ phase: 'walk', look: l }); return; } store.earn(SHOW.coins, 1); s.set({ phase: 'end', coins: SHOW.coins }); sfx.applause(); sfx.star(); look(2.9, 3.3); w.me.act('model', 60); cheer('dance', 5); for (let i = 0; i < 4; i++) later(i * 0.45, () => fx.burst([(i % 2 ? 1 : -1) * (0.8 + i * 0.2), 0.6, 2.8], { n: 34, up: 5, out: 1.2, secs: 2, size: 0.1 })); },
    again: () => { w.me.put([0, R0], 0); s.set({ phase: 'pick', styles: deal(), look: 0, poses: 0 }); look(R0, 2.7); }, stop: () => { if (on !== 'show') return; on = null; walk = 0; w.focus = null; void w.dress(); w.me.put([0, w.me.z < 1 ? -1.6 : 2.6], 0); music.duck(0.1); places(); home(); },
  };
  p.on('show', () => { places(); on = 'show'; fx.drop(); showGame.again(); w.sheet('mallfun', showGame); sfx.sparkle(); });
  p.each((dt) => {
    if (on !== 'show' || !walk) return; const me = w.me; me.z += dt * walk * (walk > 0 ? 1.45 : 3); me.faceAngle(walk > 0 ? 0 : 180); me.doll.pose = 'walk'; look(Math.min(me.z, 2.6) + 0.1, 3.1); flash -= dt; if (walk > 0) { const b = Math.floor(me.z * 3.4); if (b !== beat) { beat = b; tone(b % 2 ? 2400 : 130, b % 2 ? 1500 : 55, 0.09, b % 2 ? 0.03 : 0.16, b % 2 ? 'square' : 'sine'); } if (flash <= 0) { flash = 0.5; snaps(1); } }
    if (walk > 0 && me.z >= R1) { walk = 0; me.z = R1; me.act('model', 60); s.set({ phase: 'pose', poses: 0 }); snaps(2); look(R1 - 0.25, 3.2); } else if (walk < 0 && me.z <= R0) { walk = 0; me.put([0, R0], 0); s.set({ phase: 'pick', styles: deal() }); look(R0, 2.7); }
  }); let beat = 0;

  // ---------- the floor piano ----------
  const lit = Array.from({ length: 10 }, (_, i) => { const g = make([{ s: 'box', d: [PIANO.w - 0.05, 0.012, 1.3], p: [PIANO.x + (i - 4.5) * PIANO.w, 0.064, PIANO.z], c: RAIN[i]!, r: 0, g: 'glow' }]); g.visible = false; return g; }); const glow = new Array<number>(10).fill(0); let last = -1; let song = -1; let left = 0; let goal: number | null = null; const ps = new Ctl<{ song: boolean }>({ song: false });
  const strike = (i: number, secs = 0.5): void => { const f = NOTE[i]!; tone(f, f, secs, 0.16, 'triangle'); tone(f * 2, f * 2, secs * 0.6, 0.05); glow[i] = 0.45; lit[i]!.visible = true; fx.burst([PIANO.x + (i - 4.5) * PIANO.w, 0.12, PIANO.z + 0.3], { n: 5, up: 1.7, out: 0.4, size: 0.08, secs: 0.8, cols: [RAIN[i]!, '#ffffff'] }); };
  const to = (i: number): void => { goal = i; hop = 0; last = i; strike(i); if (w.me.doll.pose !== 'dance') w.me.doll.pose = 'dance'; };
  p.each((dt) => {
    glow.forEach((v, i) => { if (v > 0) { glow[i] = v - dt; if (v - dt <= 0) lit[i]!.visible = false; } }); const me = w.me; const k = inPiano(me.x, me.z); const here = k >= 0 && k < 10 ? k : -1; if (on !== 'piano') { if (here >= 0 && here !== last) strike(here); last = here; return; }
    hop += dt * 4; if (goal !== null) me.x += (PIANO.x + (goal - 4.5) * PIANO.w - me.x) * (1 - Math.exp(-dt * 13)); me.z += (PIANO.z + 0.25 - me.z) * (1 - Math.exp(-dt * 13)); me.faceAngle(0);
    if (song >= 0 && (left -= dt) <= 0) { if (song >= TUNE.length) { song = -1; ps.set({ song: false }); me.act('cheer', 2); sfx.applause(); if (store.once('mall:song')) store.earn(5, 1); fx.burst([me.x, 1, me.z], { n: 34, up: 3.4 }); return; } const [n, b] = TUNE[song++]!; left = b * 0.36; to(n); const low = NOTE[n]! / 4; tone(low, low, 0.3, 0.07, 'triangle'); }
  });
  const pianoGame: PianoGame = { game: 'piano', s: ps, song: () => { song = 0; left = 0.2; ps.set({ song: true }); }, key: (i) => { song = -1; if (ps.get().song) ps.set({ song: false }); to(i); }, stop: () => { if (on !== 'piano') return; on = null; song = -1; w.grab = null; w.focus = null; w.me.put([w.me.x, PIANO.z + 0.25], 0); music.duck(0.1); } };
  p.on('piano', () => {
    on = 'piano'; last = 4; goal = 4; ps.set({ song: false }); w.me.put([PIANO.x, PIANO.z + 0.25], 0); music.duck(120); w.focus = { at: new THREE.Vector3(PIANO.x, 0.85, PIANO.z), tall: 3.1, wide: 4.5, pitch: 34 }; w.sheet('mallfun', pianoGame);
    const at = (q: Parameters<typeof w.floor>[0]): number => { const f = w.floor(q, 0.06); const i = f && Math.abs(f.z - PIANO.z) < 1 ? inPiano(f.x, f.z) : -1; return i >= 0 && i < 10 ? i : -1; }; let was = -1; w.grab = { down: (q) => { was = at(q); if (was >= 0) pianoGame.key(was); return true; }, drag: (q) => { const i = at(q); if (i >= 0 && i !== was) pianoGame.key(i); was = i; }, up: () => {}, tap: () => true };
  });

  // ---------- balloons ----------
  p.on('balloon', () => { on = 'balloon'; seller?.act('wave', 1.6); fx.jump(prop('balloons'), 0.06); w.focus = { at: new THREE.Vector3(-6.7, 1.75, 1.2), tall: 3.3, wide: 2.3, pitch: 7, ease: 4 }; w.me.put([-5.75, 1.9], -20); w.sheet('mallfun', balloonGame); });
  const balloonGame: BalloonGame = {
    game: 'balloon', stop: () => { if (on !== 'balloon') return; on = null; w.focus = null; },
    take: (n, c) => {
      if (n > 0) { const have = store.get().coins; if (!store.get().free && have < BALLOON.price) { sfx.nope(); if (seller) w.say(seller, ['heart']); n = 0; } else if (!store.get().free) store.set({ coins: have - BALLOON.price }); }
      const top: Part = n === 0 ? { s: 'ball', d: [0.2, 0.24, 0.2], p: [0, 1.0, 0], c, n: 18, f: 'gloss' } : { s: 'flat', d: [0.46, 0.44, 0.2], p: [0, 1.02, 0], shape: n === 1 ? 'heart' : 'star', c, n: 7 };
      sfx.pop(); seller?.act('hold', 1.2); fx.hold({ parts: [top, { s: 'tube', d: [0.005], pts: [[0, 0, 0], [0.03, 0.35, 0], [0, 0.8, 0]], c: '#ffffff', n: 4 }] }, 180, false); fx.burst([w.me.x, 2.2, w.me.z], { n: 16, up: 1.4, out: 1, fall: 1.5, cols: [c, '#ffffff'] });
    },
  };

  skylight(p, -16);
  escalators(w, p, 'enter', [{ from: [3.6, -3.3, 0], to: [-11.1, 4.2], go: 'mallup.start' }, { from: [-3.6, -11.1, 4.2], to: [-3.3, 0], land: [-3.6, -2.6] }]);
};
export default code;
