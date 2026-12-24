import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx, tone } from '../audio/sfx';
import soft from '../data/plush.json';
import { CHUTE, fill, inPit, nearest, PRIZE_COINS, type Plush, type Prize } from '../game/claw';
import { BEAT, dancePay, press, song, songSecs, type Dir, type Hit, type Note } from '../game/dance';
import { BALL, BALLS, BOARD, CUPS, PEGS, release, step, type Ball } from '../game/drop';
import { garment } from '../game/outfit';
import type { Part, Vec3 } from '../game/types';
import { store } from '../store';
import { buildProp, ITEMS } from '../view/build';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

const PLUSHES = soft as unknown as Record<Plush, Part[]>;
/** What a panel can listen to. */
class Ctl<T> { private subs = new Set<() => void>(); constructor(private s: T) {} get = (): T => this.s; sub = (f: () => void): (() => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; }; set(n: Partial<T>): void { this.s = { ...this.s, ...n }; for (const f of this.subs) f(); } }
export interface ClawState { phase: 'aim' | 'busy' | 'won'; prize: Prize | null; list: Prize[]; x: number; z: number; star: boolean }
export interface DanceState { phase: 'play' | 'won'; hits: number; run: number; last: Hit | null; beat: number; won: { coins: number; stars: number } | null }
export interface DropState { phase: 'play' | 'won'; left: number; coins: number; x: number; got: number[] }
export interface ClawGame { game: 'claw'; s: Ctl<ClawState>; move(x: number, z: number): void; grab(): void; again(): void; wear(): void; stop(): void }
export interface DanceGame { game: 'dance'; s: Ctl<DanceState>; notes(): Note[]; done(): ReadonlySet<number>; time(): number; press(d: Dir): Hit; again(): void; stop(): void }
export interface DropGame { game: 'drop'; s: Ctl<DropState>; aim(x: number): void; drop(): void; again(): void; stop(): void }
export type ArcadeGame = ClawGame | DanceGame | DropGame;

const PENTA = [0, 2, 4, 7, 9]; const pitch = (n: number): number => 392 * 2 ** ((PENTA[((n % 5) + 5) % 5]! + 12 * Math.floor(n / 5)) / 12);
const HUE = ['#ff5a92', '#3fbf9a', '#5a9bf0', '#ffb52e']; const BALLCOL = ['#ff5fae', '#ffe14d', '#4fe3ff', '#7dffb8', '#b57bff'];
/** The round capsule that something to wear comes in. */
const capsule = (i: number): Part[] => { const c = ['#4fe3ff', '#ffe14d', '#7dffb8', '#b57bff'][i % 4]!; return [{ s: 'ball', d: [0.13], p: [0, 0, 0], c: '#fff6fb', n: 18 }, { s: 'dome', d: [0.133, 0.133], p: [0, 0.13, 0], c, n: 18 }, { s: 'cyl', d: [0.136, 0.022], p: [0, 0.12, 0], c: '#ffffff', n: 20 }, { s: 'flat', d: [0.13, 0.09, 0.03], p: [0, 0.15, 0.125], shape: 'bow', c: '#ff3f86', n: 4 }]; };

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const root = p.built.root; const own: THREE.Object3D[] = []; const mats: THREE.Material[] = []; const join = cast(w, p);
  const free = (o: THREE.Object3D): void => o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); const make = (parts: Part[], to: THREE.Object3D = root): THREE.Group => { const o = buildProp({ parts }); to.add(o); own.push(o); return o; }; const drop = (o: THREE.Object3D): void => { free(o); o.removeFromParent(); const i = own.indexOf(o); if (i >= 0) own.splice(i, 1); };
  p.leave(() => { for (const o of own) free(o); for (const m of mats) m.dispose(); w.hidePins(false); });
  const wait: { t: number; f: () => void }[] = []; const later = (t: number, f: () => void): void => { wait.push({ t, f }); }; p.each((dt) => { for (const q of [...wait]) if ((q.t -= dt) <= 0) { wait.splice(wait.indexOf(q), 1); q.f(); } });
  let playing: ArcadeGame['game'] | null = null; const begin = (g: ArcadeGame['game']): void => { playing = g; w.hidePins(true); }; const end = (g: ArcadeGame['game']): void => { if (playing !== g) return; playing = null; w.grab = null; w.focus = null; w.hidePins(false); w.me.doll.pose = 'idle'; };

  // ---------- people ----------
  let host: Person | null = null; const crowd: Person[] = []; const cheer = (secs = 2): void => { for (const q of crowd) { if (q.sitting) w.say(q, ['s-wow', 'heart']); else q.act('cheer', secs); } };
  void join({ skin: 10, hair: 21, hairCol: 17, fringe: 0, eyeCol: 0 }, { top: { id: 'sport-tee', col: 1 }, bottom: { id: 'track-pants', col: 0 }, shoes: { id: 'high-tops', col: 1 }, glasses: { id: 'heart-shades', col: 0 } }, [4.42, 0.5], -90, (q) => { host = q; later(1, () => q.act('wave', 1.6)); });
  void join({ skin: 2, hair: 5, hairCol: 14, fringe: 1, eyeCol: 3 }, { dress: { id: 'party-dress', col: 1 }, shoes: { id: 'ankle-boots', col: 0 } }, [-1.62, -0.7], 25, (q) => { crowd.push(q); });
  void join({ skin: 6, hair: 2, hairCol: 1, fringe: 2, eyeCol: 1 }, { top: { id: 'stripe-tee', col: 1 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'high-tops', col: 2 }, hat: { id: 'beanie', col: 0 } }, [-3.6, 0.6], 80, (q) => { q.sit([-4.3, 0.44, 0.6], 75); crowd.push(q); });
  let groove = 3; p.each((dt) => { if ((groove -= dt) > 0) return; groove = 6 + Math.random() * 5; const q = crowd[0]; if (q && !q.sitting && q.doll.pose === 'idle') q.act('dance', 5); });
  p.on('snack', () => { host?.act('hold', 1.6); if (host) w.say(host, ['t-popcorn']); sfx.pop(); later(0.6, () => { fx.hold({ use: 'popcorn' }, 10); fx.burst([3.7, 1.7, 0], { n: 16, up: 2.4, out: 0.8, cols: ['#fff3cf', '#ffe08a'], size: 0.09 }); }); });
  let tune = Math.floor(Math.random() * 6); p.on('tunes', () => { music.tune(tune++ % 6); sfx.ding(); fx.jump(p.built.props.get('jukebox'), 0.08); fx.burst([-4.6, 1.6, -0.85], { n: 18, up: 2, out: 0.9, size: 0.09 }); w.me.act('dance', 5); });

  // ---------- lights ----------
  const spots = new THREE.BufferGeometry(); { const pos: number[] = []; const col: number[] = []; const c = new THREE.Color(); for (let i = 0; i < 46; i++) { const a = i * 2.4; const r = 0.6 + Math.sqrt(i / 46) * 4.6; const R = 0.09 + (i % 3) * 0.03; c.set(BALLCOL[i % 5]!).multiplyScalar(0.5); for (let k = 0; k < 10; k++) for (const j of [-1, k, k + 1]) { const b = j * 0.6283; pos.push(Math.cos(a) * r + (j < 0 ? 0 : Math.cos(b) * R), 0, Math.sin(a) * r + (j < 0 ? 0 : -Math.sin(b) * R * 0.8)); col.push(c.r, c.g, c.b); } } spots.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); spots.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
  const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); mats.push(lightMat); const disco = new THREE.Mesh(spots, lightMat); disco.position.set(0, 0.012, -0.4); root.add(disco); own.push(disco);
  const barGeo = new THREE.BoxGeometry(0.13, 1, 0.03).translate(0, 0.5, 0); const bars = Array.from({ length: 12 }, (_, i) => { const m = new THREE.MeshBasicMaterial({ color: ['#ff5fae', '#ff8f6b', '#ffe14d', '#7dffb8', '#4fe3ff', '#b57bff'][i % 6]! }); mats.push(m); const b = new THREE.Mesh(barGeo, m); b.position.set(-1 + i * 0.182, 1.32, -2.83); root.add(b); own.push(b); return b; });
  const ball = p.built.props.get('ball'); let kick = 0;
  p.each((dt, t) => { disco.rotation.y = t * 0.22; if (ball) ball.rotation.y = -t * 0.5; kick *= Math.exp(-dt * 6); bars.forEach((b, i) => { const v = 0.22 + 0.32 * Math.abs(Math.sin(t * (1.7 + (i * 0.37) % 1.3) + i * 1.9)) + 0.2 * Math.abs(Math.sin(t * 5.1 + i)) + kick * (0.35 - Math.abs(i - 5.5) * 0.04); b.scale.y = Math.max(0.05, Math.min(1.1, v)); }); });

  // ---------- claw machine ----------
  const C = new THREE.Vector3(-3.45, 0.885, -2.4); const pit = new THREE.Group(); pit.position.copy(C); root.add(pit); const claw = make([{ s: 'cyl', d: [0.075, 0.07], p: [0, 0.1, 0], c: '#ffd95e', n: 16 }, { s: 'ball', d: [0.07, 0.05, 0.07], p: [0, 0.14, 0], c: '#fff3fa', n: 12 }, { s: 'cyl', d: [0.011, 1.4], p: [0, 0.2, 0], c: '#8d84a8', n: 6 }], pit); const HIGH = 0.94;
  const fingers = [0, 1, 2].map((i) => { const f = new THREE.Group(); f.rotation.y = i * 2.0944; claw.add(f); const g = make([{ s: 'tube', d: [0.0125], pts: [[0, 0, 0], [0, -0.03, 0.09], [0, -0.13, 0.115], [0, -0.2, 0.06]], c: '#e9e4f5', n: 6 }, { s: 'ball', d: [0.018], p: [0, -0.215, 0.058], c: '#ff5a92', n: 8 }], f); g.position.set(0, 0.12, 0.05); return g; });
  const cart = make([{ s: 'box', d: [0.26, 0.06, 0.2], p: [0, 1.255, 0], c: '#ff5fae', r: 0.02 }], pit); const rail = make([{ s: 'box', d: [0.05, 0.035, 0.84], p: [0, 1.29, 0], c: '#d9d0f0' }], pit); const shade = make([{ s: 'cyl', d: [0.12, 0.002], p: [0, 0.004, 0], c: '#7fb4d6', n: 20 }], pit);
  const has = (id: string): boolean => store.has(id, 1); let pile = new Map<Prize, THREE.Group>(); let list: Prize[] = [];
  const stock = (): void => { for (const o of pile.values()) drop(o); pile = new Map(); list = fill(has); list.forEach((q, i) => { let o: THREE.Group; if (q.kind === 'item') { o = buildProp({ use: q.id }); const z = ITEMS[q.id]!.size; o.scale.setScalar(0.36 / Math.max(...z)); own.push(o); pit.add(o); } else o = make(q.kind === 'plush' ? PLUSHES[q.id as Plush] : capsule(i), pit); const g = o; g.position.set(q.x, 0, q.z); g.rotation.y = q.ry * Math.PI / 180; if (q.kind === 'plush') g.scale.setScalar(0.86); pile.set(q, g); }); }; stock();
  let cx = 0.1; let cz = 0; let cy = HIGH; let open = 1; let ph: 'aim' | 'down' | 'shut' | 'up' | 'carry' | 'let' | 'fall' = 'aim'; let clock = 0; let got: Prize | null = null; let tx = cx; let tz = cz; let hum = 0; let starred = false;
  const cs = new Ctl<ClawState>({ phase: 'aim', prize: null, list, x: 0, z: 0, star: false });
  p.each((dt, t) => {
    const k = 1 - Math.exp(-dt * 9); const go = (x: number, z: number, v: number): boolean => { const dx = x - cx; const dz = z - cz; const d = Math.hypot(dx, dz); const s = Math.min(d, v * dt); if (d > 1e-4) { cx += dx / d * s; cz += dz / d * s; } return d <= v * dt + 1e-3; };
    clock += dt; const o = got ? pile.get(got) : undefined; const low = got ? 0.3 : 0.3;
    if (ph === 'aim') { const far = Math.hypot(tx - cx, tz - cz); go(tx, tz, 1.5); if (playing === 'claw' && far > 0.05 && (hum -= dt) <= 0) { hum = 0.11; tone(190, 210, 0.07, 0.025, 'triangle'); } if (playing !== 'claw') { tx = Math.sin(t * 0.5) * 0.4; tz = Math.cos(t * 0.37) * 0.2; } }
    else if (ph === 'down') { if (got) go(got.x, got.z, 0.9); cy = Math.max(low, cy - dt * 0.85); if (cy <= low && clock > 0.5) { ph = 'shut'; clock = 0; sfx.pick(); } }
    else if (ph === 'shut') { open += (0 - open) * k; if (clock > 0.45) { ph = 'up'; clock = 0; tone(260, 520, 0.7, 0.05, 'triangle'); } }
    else if (ph === 'up') { cy = Math.min(HIGH, cy + dt * 0.75); if (cy >= HIGH) { ph = 'carry'; clock = 0; } }
    else if (ph === 'carry') { if (go(CHUTE.x, CHUTE.z, 0.75)) { ph = 'let'; clock = 0; sfx.pop(); } }
    else if (ph === 'let') { open += (1 - open) * k; if (o) { o.position.y = Math.max(-0.4, o.position.y - clock * dt * 9); o.rotation.z += dt * 2; if (o.position.y <= -0.35) { ph = 'fall'; prize(); } } }
    if (ph === 'aim' || ph === 'down') open += (1 - open) * k;
    if (o && (ph === 'up' || ph === 'carry')) { o.position.set(cx, cy - 0.3 + (got!.kind === 'plush' ? 0.02 : 0.03), cz); o.rotation.z = Math.sin(t * 7) * 0.07; }
    claw.position.set(cx, cy, cz); claw.rotation.z = ph === 'carry' ? Math.sin(t * 7) * 0.05 : 0; cart.position.set(cx, 0, cz); rail.position.x = cx; shade.position.set(cx, 0, cz); shade.visible = playing === 'claw' && ph === 'aim'; for (const f of fingers) f.rotation.x = -0.15 - open * 0.55;
  });
  const prize = (): void => {
    const q = got!; const o = pile.get(q)!; drop(o); pile.delete(q); list = list.filter((x) => x !== q); got = null; const at: Vec3 = [C.x - 0.5, 0.6, C.z + 0.8]; fx.burst(at, { n: 34, up: 3.4, out: 1.3, secs: 1.5 }); sfx.star(); const star = !starred; starred = true; store.earn(PRIZE_COINS, star ? 1 : 0);
    if (q.kind !== 'plush') store.set({ owned: [...new Set([...store.get().owned, q.kind === 'item' ? `item:${q.id}` : q.id])] });
    if (playing === 'claw') { w.focus = { at: new THREE.Vector3(-2.75, 1.05, -1.3), tall: 2.1, wide: 1.9, pitch: 9, ease: 4 }; w.me.put([-2.75, -1.25], 0); if (q.kind === 'plush') fx.hold({ parts: PLUSHES[q.id as Plush], sc: 0.8 }, 40, false); else { fx.drop(); if (q.kind === 'item') { const z = ITEMS[q.id]!.size; fx.hold({ use: q.id, sc: 0.3 / Math.max(...z) }, 40, false); } w.me.act('cheer', 2.4); } }
    cheer(1.6); cs.set({ phase: 'won', prize: q, list, star });
  };
  const nearClaw = (): void => { w.focus = { at: new THREE.Vector3(C.x, C.y + 0.64, C.z), tall: 1.84, wide: 1.66, pitch: 19 }; w.me.put([-2.25, -1.55], -150); };
  const clawGame: ClawGame = {
    game: 'claw', s: cs, move: (x, z) => { if (ph !== 'aim') return; [tx, tz] = inPit(x, z); cs.set({ x: tx, z: tz }); },
    grab: () => { if (ph !== 'aim') return; got = nearest(list, tx, tz); if (!got) return; ph = 'down'; clock = 0; sfx.tap(); tone(520, 260, 0.6, 0.05, 'triangle'); cs.set({ phase: 'busy' }); },
    again: () => { fx.drop(); if (list.length < 5) stock(); ph = 'aim'; tx = 0.1; tz = 0; cs.set({ phase: 'aim', prize: null, list, x: tx, z: tz }); nearClaw(); },
    wear: () => { const q = cs.get().prize; const g = q && garment.get(q.id); if (g) { store.dress(g.slot, { id: g.id, col: 0 }); sfx.sparkle(); } }, stop: () => { if (ph === 'fall') ph = 'aim'; end('claw'); },
  };
  p.on('claw', () => {
    begin('claw'); if (list.length < 5) stock(); if (ph === 'fall') ph = 'aim'; tx = cx; tz = cz; cs.set({ phase: ph === 'aim' ? 'aim' : 'busy', prize: null, list, x: tx, z: tz }); nearClaw(); w.sheet('arcade', clawGame);
    // The spot under the finger, on the floor of the machine.
    const to = (q: Parameters<typeof w.floor>[0]): void => { const f = w.floor(q, C.y + 0.12); if (f) clawGame.move(f.x - C.x, f.z - C.z); }; w.grab = { down: (q) => { to(q); return true; }, drag: (q) => to(q), up: () => {}, tap: (q) => { to(q); return true; } };
  });

  // ---------- dance floor ----------
  const S = [0, -1.35] as const; const TILE: [number, number][] = [[-0.66, 0], [0, 0.62], [0, -0.62], [0.66, 0]]; let hop = 0;
  p.ground((x, z) => (Math.abs(x - S[0]) < 1.16 && Math.abs(z - S[1]) < 1.06 ? 0.08 : 0) + (playing === 'dance' ? Math.sin(Math.min(1, hop) * Math.PI) * 0.13 : 0));
  const tiles = TILE.map(([x, z], i) => { const o = make([{ s: 'box', d: [0.6, 0.012, 0.56], p: [0, 0, 0], c: HUE[i]!, g: 'glow', r: 0 }, { s: 'flat', d: [0.34, 0.3, 0.012], p: [0, 0.018, 0], e: [-90, [90, 180, 0, -90][i]! + 180, 0], shape: 'tri', c: '#ffffff', g: 'glow', n: 1 }]); o.position.set(S[0] + x, 0.094, S[1] + z); o.visible = false; return o; }); const lit = [0, 0, 0, 0];
  let notes: Note[] = []; const done = new Set<number>(); let time = 0; let beat = -1; let run = 0; let spin = 0; let goal: [number, number] = [0, 0]; let back = 0; const ds = new Ctl<DanceState>({ phase: 'play', hits: 0, run: 0, last: null, beat: 0, won: null });
  const BASS = [0, 0, -3, -3, 5, 5, 7, 7];
  p.each((dt) => {
    lit.forEach((v, i) => { lit[i] = Math.max(0, v - dt); tiles[i]!.visible = lit[i]! > 0; }); if (playing !== 'dance') return; const me = w.me; hop += dt * 4.2; if ((back -= dt) < 0) goal = [0, 0]; const k = 1 - Math.exp(-dt * 13); me.x += (S[0] + goal[0] * 0.72 - me.x) * k; me.z += (S[1] + goal[1] * 0.72 - me.z) * k; spin = Math.max(0, spin - dt * 9); me.ry = spin > 0 ? spin : Math.max(-0.45, Math.min(0.45, goal[0] * 0.7)) * Math.max(0, back) * 2;
    if (ds.get().phase !== 'play') return; if (me.doll.pose !== 'dance') me.doll.pose = 'dance'; time += dt; const b = Math.floor(time / (BEAT / 2)); if (b !== beat) { beat = b; const n = 98 * 2 ** (BASS[Math.floor(b / 8) % 8]! / 12); if (b % 2 === 0) { tone(150, 48, 0.13, 0.2); kick = 1; ds.set({ beat: b / 2 }); } else tone(7200, 5200, 0.03, 0.02, 'square'); if (b % 4 === 2) tone(1900, 900, 0.05, 0.05, 'triangle'); if (b % 4 !== 1) tone(n, n, 0.16, 0.09, 'triangle'); if (b % 8 === 0) for (const h of [2, 2.52, 3]) tone(n * h, n * h, 0.5, 0.025, 'sine'); }
    if (time > songSecs) { const pay = dancePay(ds.get().hits, notes.length); store.earn(pay.coins, pay.stars); ds.set({ phase: 'won', won: pay }); sfx.applause(); me.put([S[0], S[1]], 0); me.act('cheer', 3); cheer(3); for (const x of [-1, 1]) fx.burst([x, 0.4, -1], { n: 34, up: 4.2, out: 1, secs: 1.8, size: 0.08 }); }
  });
  const danceStart = (): void => { notes = song(); done.clear(); time = 0; beat = -1; run = 0; spin = 0; ds.set({ phase: 'play', hits: 0, run: 0, last: null, beat: 0, won: null }); fx.drop(); w.me.put([S[0], S[1]], 0); w.me.doll.pose = 'dance'; w.focus = { at: new THREE.Vector3(0, 1.02, -1.35), tall: 2.75, wide: 2.5, pitch: 13, ease: 4 }; music.duck(songSecs + 1); };
  const danceGame: DanceGame = {
    game: 'dance', s: ds, notes: () => notes, done: () => done, time: () => time,
    press: (d) => {
      if (ds.get().phase !== 'play') return 'free'; const r = press(notes, done, time, d); goal = TILE[d]!; back = 0.42; hop = 0; lit[d] = 0.32; if (w.me.doll.pose !== 'dance') w.me.doll.pose = 'dance';
      if (r.i >= 0) { done.add(r.i); run++; const n = notes[r.i]!; const f = 440 * 2 ** (n.p / 12); tone(f, f, 0.22, 0.13, 'triangle'); tone(f * 2, f * 2, 0.16, r.hit === 'wow' ? 0.05 : 0.02); if (run % 8 === 0) { spin = Math.PI * 2; cheer(1.4); sfx.sparkle(); fx.burst([w.me.x, 0.9, w.me.z], { n: 20, up: 2.4 }); } else if (r.hit === 'wow') fx.burst([S[0] + TILE[d]![0], 0.15, S[1] + TILE[d]![1]], { n: 6, up: 1.8, out: 0.6, size: 0.06, secs: 0.7, cols: [HUE[d]!, '#ffffff'] }); ds.set({ hits: ds.get().hits + 1, run, last: r.hit }); } else { sfx.tap(); }
      return r.hit;
    }, again: danceStart, stop: () => { end('dance'); music.duck(0.1); w.me.put([w.me.x, w.me.z], 0); },
  };
  p.on('dance', () => { begin('dance'); danceStart(); w.sheet('arcade', danceGame); w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => true }; });

  // ---------- music drop ----------
  const D = new THREE.Vector3(3.0, 0.85, -2.375); const sphere = new THREE.SphereGeometry(BALL, 16, 12); const orbs = Array.from({ length: BALLS + 1 }, (_, i) => { const m = new THREE.MeshBasicMaterial({ color: BALLCOL[i % 5]! }); mats.push(m); const o = new THREE.Mesh(sphere, m); o.visible = false; root.add(o); own.push(o); return o; }); const next = orbs[BALLS]!;
  const flashes = Array.from({ length: 8 }, () => { const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); mats.push(m); const o = new THREE.Mesh(sphere, m); o.visible = false; root.add(o); own.push(o); return { o, m, t: 0 }; }); let fl = 0;
  let balls: (Ball & { n: number })[] = []; const os = new Ctl<DropState>({ phase: 'play', left: BALLS, coins: 0, x: 0, got: [] });
  p.each((dt, t) => {
    for (const f of flashes) { f.t -= dt * 3; f.o.visible = f.t > 0; f.m.opacity = Math.max(0, f.t); f.o.scale.setScalar(0.8 + (1 - f.t) * 1.6); }
    const st = os.get(); next.visible = playing === 'drop' && st.phase === 'play' && st.left > 0; next.position.set(D.x + st.x, D.y + BOARD.top + Math.sin(t * 5) * 0.012, D.z + 0.03); (next.material as THREE.MeshBasicMaterial).color.set(BALLCOL[(BALLS - st.left) % 5]!);
    for (const b of balls) { if (b.cup >= 0) continue; for (const i of step(b, dt)) { const g = PEGS[i]!; const f = flashes[fl++ % 8]!; f.t = 1; f.m.color.set(BALLCOL[b.n % 5]!); f.o.position.set(D.x + g.x, D.y + g.y, D.z + 0.03); const h = pitch(g.note - 2); tone(h, h, 0.28, 0.09, 'triangle'); tone(h * 2, h * 2, 0.12, 0.03); }
      orbs[b.n]!.position.set(D.x + b.x, D.y + b.y, D.z + 0.03);
      if (b.cup >= 0) { const c = CUPS[b.cup]!; for (let i = 0; i < (c > 4 ? 4 : 2); i++) { const h = pitch(5 + i * 2); tone(h, h, 0.3, 0.09, 'triangle', i * 0.07); } fx.burst([D.x + b.x, D.y + 0.2, D.z + 0.1], { n: 6 + c * 3, up: 1.6 + c * 0.12, out: 0.7, size: 0.06, cols: [BALLCOL[b.n % 5]!, '#ffffff', '#ffe14d'] }); os.set({ coins: os.get().coins + c, got: [...os.get().got, c] }); if (c === 8) { sfx.star(); cheer(1.6); } if (balls.length === BALLS && balls.every((q) => q.cup >= 0)) later(0.8, finish); } }
  });
  const finish = (): void => { if (os.get().phase === 'won') return; store.earn(os.get().coins, 1); sfx.coin(); os.set({ phase: 'won' }); if (playing !== 'drop') return; w.focus = { at: new THREE.Vector3(2.1, 1.1, -1.3), tall: 2.3, wide: 2, pitch: 9, ease: 4 }; w.me.put([2.0, -1.25], 0); w.me.act('cheer', 2.6); fx.burst([2, 1.6, -1.2], { n: 26, up: 2.8 }); };
  const dropStart = (): void => { if (balls.length === BALLS && os.get().phase === 'play' && balls.some((b) => b.cup < 0)) return; balls = []; for (const o of orbs) o.visible = false; os.set({ phase: 'play', left: BALLS, coins: 0, x: 0, got: [] }); w.focus = { at: new THREE.Vector3(D.x, D.y + 0.82, D.z), tall: 1.92, wide: 1.62, pitch: 4 }; w.me.put([1.72, -1.7], 150); };
  const dropGame: DropGame = { game: 'drop', s: os, aim: (x) => os.set({ x: release(x).x }), drop: () => { const st = os.get(); if (st.phase !== 'play' || st.left < 1) return; const n = BALLS - st.left; balls.push({ ...release(st.x + (Math.random() - 0.5) * 0.02), n }); orbs[n]!.visible = true; (orbs[n]!.material as THREE.MeshBasicMaterial).color.set(BALLCOL[n % 5]!); sfx.pop(); os.set({ left: st.left - 1 }); }, again: dropStart, stop: () => end('drop') };
  p.on('drop', () => {
    begin('drop'); dropStart(); w.sheet('arcade', dropGame); const to = (q: Parameters<typeof w.aim>[0]): void => { const r = w.aim(q).ray; const k = (D.z - r.origin.z) / r.direction.z; dropGame.aim(r.origin.x + r.direction.x * k - D.x); };
    w.grab = { down: (q) => { to(q); return true; }, drag: (q) => to(q), up: (_q, off) => { if (!off) dropGame.drop(); }, tap: () => true };
  });
};
export default code;
