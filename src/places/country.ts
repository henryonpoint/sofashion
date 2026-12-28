import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { surprise } from '../game/closet';
import { BONUS, COLS, count, CUSTOMERS, FULL, goodParts, listOf, makeBaskets, makePatch, moodOf, plantParts, TIP, type Basket } from '../game/farm';
import { behind } from '../game/homes';
import { someGuy } from '../game/guys';
import { homegrown } from '../game/kitchen';
import { randomLook, START } from '../game/look';
import { CLOTHES, START_OUTFIT } from '../game/outfit';
import type { Part, Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import { basketArt } from '../ui/art/farm';
import { duckParts, makeAnimal, type Beast } from '../view/animals';
import { buildProp } from '../view/build';
import { calm } from '../view/calm';
import { Fx } from '../world/fx';
import { Person, WALK } from '../world/person';
import type { PlaceCode } from '../world/world';

export interface FarmState { phase: 'pick' | 'coming' | 'order' | 'react' | 'done'; patch: (string | null)[]; crops: string[]; want: Basket | null; made: Basket; n: number; moods: ('love' | 'giggle' | 'silly')[] }
/** What the farm stand's panel is given. */
export interface FarmCtl { get(): FarmState; sub(f: () => void): () => void; pick(i: number): void; add(id: string): void; take(id: string): void; give(): void; again(): void; stop(): void }

const PATCH: Vec3 = [-4.85, 0, -2.7]; const MINE: Spot2 = [0.5, -3.72]; const GUEST: Spot2 = [2.15, -2.75]; const ROAD: Spot2 = [7.4, 0.9]; const BASKET: Vec3 = [1.2, 0.965, -2.86];
const slot = (i: number): [number, number] => [PATCH[0] + (i % COLS - 1.5) * 0.94, PATCH[2] + (Math.floor(i / COLS) - 1) * 0.76];
const inPond = (x: number, z: number, k = 1): boolean => ((x - 6.35) / 3.05) ** 2 + ((z + 4.45) / 2.0) ** 2 < k;
const HAMPER: Part[] = [{ s: 'cyl', d: [0.2, 0.17, 0.26], c: '#d99a62', n: 16 }, { s: 'torus', d: [0.255, 0.024], p: [0, 0.17, 0], e: [90, 0, 0], c: '#f0c491', n: 18 }, { s: 'torus', d: [0.232, 0.012], p: [0, 0.09, 0], e: [90, 0, 0], c: '#c28350', n: 18 }, { s: 'cyl', d: [0.235, 0.02], p: [0, 0.13, 0], c: '#8a5a3c', n: 14 }, { s: 'torus', d: [0.245, 0.014, 180], p: [0, 0.17, 0], c: '#c28350', n: 16 }];
const free = (o: THREE.Object3D): void => { o.removeFromParent(); o.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); };

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const root = p.built.root; const season = store.get().season; const winter = season === 'winter'; const own: THREE.Object3D[] = []; let gone = false;
  const add = (parts: Part[], x = 0, y = 0, z = 0): THREE.Group => { const o = buildProp({ parts }); o.position.set(x, y, z); root.add(o); own.push(o); return o; };
  const jobs: { left: number; all: number; f: ((k: number) => void) | null; end: () => void }[] = [];
  /** Waits, or plays something from 0 to 1. Both simply stop when she leaves. */
  const play = (secs: number, f: ((k: number) => void) | null = null): Promise<void> => new Promise((end) => { jobs.push({ left: secs, all: secs, f, end }); });
  p.each((dt) => { for (const j of [...jobs]) { j.left -= dt; j.f?.(Math.min(1, 1 - j.left / j.all)); if (j.left <= 0) { jobs.splice(jobs.indexOf(j), 1); j.end(); } } });
  p.leave(() => { gone = true; for (const o of own) free(o); });
  if (!winter) for (let x = 3; x < 9.8; x += 0.25) for (let z = -6.8; z < -2.2; z += 0.25) if (inPond(x, z)) p.grid.block(x, z, 0.02, 0.02, 0, 0.14);

  p.on('house', () => { sfx.pop(); const mine = behind('country.house', store.get()); if (mine.length === 1) void w.go(`${mine[0]!.id}.door`); else w.sheet('homes', { at: 'country.house' }); });

  /* ---------- The animals ---------- */
  // A horse of her own grazes on the lawn between the pond and the house.
  if (store.get().horses.length) void import('../world/ride/tied').then((q) => q.tied(w, p, [7.1, -7.75], -1.75, true)).catch(() => { /* not on this device: the lawn stays empty */ });
  const moo = (): void => { tone(155, 118, 0.95, 0.16, 'triangle'); tone(158, 120, 0.9, 0.05, 'sawtooth'); }; const baa = (f = 430): void => { for (let i = 0; i < 6; i++) tone(f * (1 + (i % 2) * 0.09), f * 0.94, 0.08, 0.06, 'sawtooth', i * 0.07); }; const cluck = (): void => { [0, 0.11, 0.24].forEach((s, i) => tone(720 + i * 90, 520, 0.07, 0.06, 'triangle', s)); };
  interface Roamer { b: Beast; x: number; z: number; to: Spot2; wait: number; pace: number; zone: [number, number, number, number]; step: number; graze: number; down: number }
  const herd: Roamer[] = []; const roam = (kind: Parameters<typeof makeAnimal>[0], k: number, zone: Roamer['zone'], pace: number, down: number): Roamer => { const b = makeAnimal(kind, k); root.add(b.root); own.push(b.root); const x = zone[0] + Math.random() * (zone[2] - zone[0]); const z = zone[1] + Math.random() * (zone[3] - zone[1]); const r: Roamer = { b, x, z, to: [x, z], wait: Math.random() * 4, pace, zone, step: Math.random() * 6, graze: 0, down }; b.root.rotation.y = Math.random() * 6; herd.push(r); return r; };
  const cow = roam('cow', 1.15, [-11.4, -5.0, -10.1, -3.7], 0.3, 1.0); const flock = [roam('sheep', 1.1, [-15.6, -6.0, -12.9, -3.5], 0.42, 0.95), roam('star', 1.0, [-15.6, -6.0, -12.9, -3.5], 0.42, 0.95), roam('sheep', 0.72, [-15.6, -5.6, -12.9, -3.3], 0.55, 0.95)];
  roam('hen', 1.25, [1.9, -5.8, 2.9, -4.2], 0.5, 1.5); roam('hen', 1.15, [-1.3, -5.9, 1.2, -4.9], 0.5, 1.5); [0, 1, 2].forEach(() => { roam('chick', 1.3, [1.6, -5.6, 2.9, -4.0], 0.6, 1.4); });
  let count3 = 0; let show = 0;
  p.each((dt, t) => {
    for (const r of herd) {
      const o = r.b.root; if (show > 0 && flock.includes(r)) continue; const dx = r.to[0] - r.x; const dz = r.to[1] - r.z; const d = Math.hypot(dx, dz);
      if (d > 0.06 && r.wait <= 0) { const want = Math.atan2(dx, dz); const turn = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += turn * (1 - Math.exp(-dt * 4)); const go = Math.min(d, r.pace * dt * Math.max(0, 1 - Math.abs(turn))); r.x += dx / d * go; r.z += dz / d * go; r.step += dt * r.pace * 14; r.graze += (0 - r.graze) * (1 - Math.exp(-dt * 6)); }
      else { r.wait -= dt; r.graze += ((Math.sin(t * 0.4 + r.step) > -0.3 ? r.down : 0) - r.graze) * (1 - Math.exp(-dt * 2)); if (r.wait <= 0 && d <= 0.06) { r.wait = 2 + Math.random() * 6; if (Math.random() < 0.75) r.to = [r.zone[0] + Math.random() * (r.zone[2] - r.zone[0]), r.zone[1] + Math.random() * (r.zone[3] - r.zone[1])]; } }
      o.position.set(r.x, Math.abs(Math.sin(r.step)) * 0.025 * (d > 0.06 && r.wait <= 0 ? 1 : 0), r.z); r.b.head.rotation.x = r.graze + Math.sin(t * 5 + r.step) * 0.06 * Math.min(1, r.graze); r.b.head.rotation.y = r.graze > 0.3 ? 0 : Math.sin(t * 0.7 + r.step) * 0.3;
    }
  });
  p.on('cow', () => { cow.to = [-10.6, -3.6]; cow.wait = 0; w.me.act('wave', 1.4); void (async () => { await play(1.0); const y = cow.b.root.rotation.y; moo(); w.say(new THREE.Vector3(cow.x, 1.75, cow.z), ['t-cow', 'heart']); await play(1.2, (k) => { cow.wait = 2; cow.graze = -0.35 * Math.sin(k * Math.PI); cow.b.root.rotation.y = y + (0.35 - y) * k; }); fx.burst([cow.x, 1.3, cow.z + 0.3], { n: 10, cols: ['#ff5a92', '#ffb3cd'], up: 1.4, fall: 0.6, secs: 1.4 }); sfx.ding(); })(); });
  // Counting sheep: over the invisible fence they go, and she can hardly keep her eyes open.
  p.on('sheep', (t) => {
    if (show > 0) return; show = 1; count3 = 0; baa(); void (async () => {
      for (const [i, r] of flock.entries()) { const from: Spot2 = [r.x, r.z]; const side = -15.4 + i * 0.1; const y0 = r.b.root.rotation.y; r.b.head.rotation.x = 0; await play(0.35, (k) => { r.b.root.position.set(from[0] + (side - from[0]) * k, Math.abs(Math.sin(k * 6)) * 0.08, from[1] + (-3.7 - from[1]) * k); r.b.root.rotation.y = y0 + (Math.PI / 2 - y0) * k; });
        baa(400 + i * 90); w.say(w.me, [String(++count3), 't-sheep'], 1.3); await play(1.0, (k) => { r.b.root.position.set(side + k * 2.6 - i * 0.02 * k, Math.sin(k * Math.PI) * (i === 1 ? 1.7 : 1.05), -3.7); r.b.root.rotation.x = i === 1 ? -k * Math.PI * 2 : (k - 0.5) * 0.7; }); r.b.root.rotation.x = 0; sfx.drop(); r.x = side + 2.6 - i * 0.6; r.z = -3.7 - i * 0.5; r.to = [r.x, r.z]; r.wait = 2; r.b.root.position.set(r.x, 0, r.z); }
      w.say(w.me, ['sleep', 'sleep'], 2.2); await play(0.9); fx.secret('country-sheep', fx.mid(t)); show = 0;
    })();
  });
  // A goat has the best view of all.
  const goat = makeAnimal('goat', 1.25); root.add(goat.root); own.push(goat.root); let dance = 0; const G: Vec3 = [-13, 5.02, -7.75]; goat.root.position.set(...G);
  p.each((dt, t) => { dance = Math.max(0, dance - dt); const k = dance ? 1 : 0; goat.root.position.y = G[1] + k * Math.abs(Math.sin(t * 9)) * 0.34; goat.root.rotation.y = k ? t * 5 : 0.5 + Math.sin(t * 0.35) * 0.6; goat.head.rotation.x = k ? Math.sin(t * 18) * 0.3 : Math.max(0, Math.sin(t * 0.8)) * 0.5; goat.head.rotation.y = k ? 0 : Math.sin(t * 0.6) * 0.5; });
  p.on('goat', (t) => { dance = 2.6; baa(300); setTimeout(() => { if (!gone) baa(340); }, 700); [0, 1, 2, 3, 4, 5].forEach((i) => setTimeout(() => { if (!gone) sfx.tap(); }, 200 + i * 350)); w.say(w.me, ['t-goat', 'question'], 2); fx.secret('country-goat', fx.mid(t)); });
  // The scarecrow cannot scare anybody, but it can dance.
  const straw = p.built.props.get('scarecrow')!; let jig = 0; const sx = straw.position.x; const ry = straw.rotation.y;
  p.on('scarecrow', (t) => { jig = 4; sfx.shuffle(); w.me.act('dance', 4); w.say(new THREE.Vector3(t.at[0], 2.6, t.at[2]), ['t-music', 't-scarecrow'], 3); [1, 2, 3].forEach((i) => setTimeout(() => { if (!gone) { (i % 2 ? sfx.sparkle : sfx.shuffle)(); fx.burst([t.at[0], 1.6, t.at[2]], { n: 9, cols: ['#ffd97a', '#f3c65f', '#ff8fb8'], up: 2 }); } }, i * 900)); cluck(); fx.secret('country-scarecrow', fx.mid(t)); });
  p.each((dt, t) => { if (jig > 0) { jig = Math.max(0, jig - dt); const k = Math.min(1, jig); straw.position.set(sx + Math.sin(t * 6) * 0.13 * k, Math.abs(Math.sin(t * 9)) * 0.2 * k, straw.position.z); straw.rotation.set(0, ry + Math.sin(t * 4.5) * 0.9 * k, Math.sin(t * 9) * 0.2 * k); } else straw.rotation.z = Math.sin(t * 1.1) * 0.025; });

  /* ---------- Hay, flowers, sails, smoke, pond ---------- */
  const pile = p.built.props.get('hay')!;
  p.on('hay', () => { w.busy = true; const at: Vec3 = [-6.2, 0.2, -4.4]; w.me.sit(at, 90, 'sit'); sfx.whoosh(); void play(0.75, (k) => { at[0] = -6.2 - 1.0 * k; at[1] = 0.2 + Math.sin(k * Math.PI) * 1.4 + 0.42 * k; at[2] = -4.4 - 0.4 * k; w.me.ry = Math.PI / 2 - Math.PI / 2 * k; }).then(() => { sfx.drop(); sfx.giggle(); fx.jump(pile, 0.3); fx.burst([-7.2, 0.9, -4.6], { n: calm() ? 14 : 60, cols: ['#ffe29a', '#f3c65f', '#dba23e'], up: 3.6, out: 2.4, secs: 1.6, fall: 4 }); w.say(w.me, ['t-hay', 'laugh']); w.busy = false; }); });
  p.on('bouquet', () => { fx.hold({ parts: goodParts(season === 'summer' ? 'sunflower' : 'tulip'), sc: 1.15 }, 12, false); sfx.pick(); w.say(w.me, ['t-bouquet', 'heart']); fx.burst([3.6, 0.5, 3.2], { n: 12, cols: ['#ff9ec4', '#ffd95e', '#cdb1ff'], up: 1.8, fall: 3 }); });
  const sails = p.built.props.get('sails'); const smoke = [0, 1, 2, 3].map(() => add([{ s: 'ball', d: [0.2], p: [0, -0.2, 0], c: '#fffaf6', n: 9 }]));
  p.each((_, t) => { if (sails) sails.rotation.z = -t * (calm() ? 0.08 : 0.32); smoke.forEach((o, i) => { const k = (t * 0.16 + i / 4) % 1; o.position.set(14.8 + Math.sin(k * 4 + i) * 0.12 + k * 0.7, 5.95 + k * 1.7, -8.2); o.scale.setScalar(Math.sin(Math.min(1, k * 1.15) * Math.PI) * (0.5 + k) + 0.001); }); });
  if (!winter) {
    const ducks = [1.4, 0.75, 0.72].map((k, i) => { const o = add(duckParts(i ? '#ffe07a' : '#fffaf6', i ? '#ffe07a' : '#fffaf6')); o.scale.setScalar(k); return o; }); let feed = 0; let near = 0; let turn = 0;
    p.on('ducks', () => { feed = 6; sfx.pop(); w.me.act('wave', 1.6); fx.burst([7.9, 0.7, -2.4], { n: 14, cols: ['#fff0b8', '#f0c491'], up: 1.8, out: 0.8 }); setTimeout(() => { if (!gone) { sfx.splash(); w.say(new THREE.Vector3(7.9, 0.8, -3.6), ['t-duck', 'heart']); } }, 700); });
    p.each((dt, t) => { feed = Math.max(0, feed - dt); near += ((feed > 0 ? 1 : 0) - near) * (1 - Math.exp(-dt * 1.4)); turn += dt * 0.2 * (1 - near); ducks.forEach((o, i) => { const a = turn - i * 0.36; const x = 6.35 + Math.cos(a) * 2.0; const z = -4.75 + Math.sin(a) * 0.95; o.position.set(x + (7.7 + i * 0.42 - x) * near, Math.sin(t * 2 + i) * 0.012, z + (-3.7 + (i % 2) * 0.35 - z) * near); o.rotation.y = near > 0.5 ? Math.sin(t * 1.5 + i) * 0.3 : Math.atan2(-Math.sin(a) * 2.0, Math.cos(a) * 0.95); o.rotation.x = near > 0.8 ? Math.max(0, Math.sin(t * 4 + i * 2)) * 0.5 : 0; }); });
  } else {
    p.each(() => { const ice = inPond(w.me.x, w.me.z); w.me.gait = ice ? 'idle' : 'walk'; w.me.pace = ice ? 3.4 : WALK; });
    p.on('skate', () => { w.me.act('cheer', 2.2); sfx.shuffle(); w.say(w.me, ['t-skate', 'heart']); const from = w.me.ry; void play(2.1, (k) => { w.me.ry = from + (1 - (1 - k) ** 2) * Math.PI * 8; if (Math.random() < 0.4) fx.burst([w.me.x, 0.05, w.me.z], { n: 2, cols: ['#ffffff', '#cfe8fb'], up: 1.2, out: 1.4, size: 0.06, secs: 0.7 }); }); });
  }
  if (season === 'spring' || season === 'summer') {
    const flies = ['#ff8fb8', '#ffd95e', '#8fbcff'].map((c) => add([{ s: 'ball', d: [0.09, 0.008, 0.07], p: [0.08, 0, 0], c, n: 8, g: 'r' }, { s: 'ball', d: [0.09, 0.008, 0.07], p: [-0.08, 0, 0], c, n: 8, g: 'l' }, { s: 'ball', d: [0.012, 0.012, 0.07], c: 'ink', n: 5 }])); const home = [[-8, 3.2], [3.8, 3.2], [12.4, -3.4]];
    p.each((_, t) => flies.forEach((o, i) => { const q = t * 0.6 + i * 2; const [x, z] = home[i]!; o.position.set(x! + Math.sin(q) * 1.4, 0.9 + Math.sin(q * 3.1) * 0.25, z! + Math.cos(q * 1.3) * 0.6); o.rotation.set(0.5, q, 0); for (const c of o.children) if (c.userData.g) c.rotation.z = (c.userData.g === 'r' ? 1 : -1) * (0.2 + Math.abs(Math.sin(t * 11 + i)) * 0.9); }));
  }

  /* ---------- The farm stand: pick what is ripe, then fill the baskets ---------- */
  const plants: (THREE.Group | null)[] = []; let crops = makePatch(season);
  const sow = (): void => { crops = makePatch(season); crops.forEach((id, i) => { const old = plants[i]; if (old) free(old); const o = buildProp({ parts: plantParts(id, 2) }); const [x, z] = slot(i); o.position.set(x, 0, z); o.rotation.y = ((i * 37) % 9 - 4) * 0.12; o.scale.setScalar(1.3); root.add(o); plants[i] = o; }); };
  sow(); p.leave(() => plants.forEach((o) => o && free(o)));
  p.each((_, t) => plants.forEach((o, i) => { if (o) o.rotation.z = Math.sin(t * 1.3 + i) * 0.03; }));
  const hamper = add(HAMPER, ...BASKET); hamper.visible = false; hamper.scale.setScalar(1.1); const inside: THREE.Group[] = [];
  const fill = (b: Basket, to: THREE.Object3D): THREE.Group[] => listOf(b).map((id, i) => { const o = buildProp({ parts: goodParts(id) }); const a = i * 2.4; const r = i === 5 ? 0 : 0.12; o.position.set(Math.cos(a) * r, 0.13 + (i > 2 ? 0.07 : 0), Math.sin(a) * r * 0.8); o.rotation.set(0.12, a, Math.cos(a) * -0.25); o.scale.setScalar(0.95); to.add(o); return o; });
  const empty = (): void => { for (const o of inside.splice(0)) free(o); };
  const walk = async (q: Person, to: Spot2): Promise<void> => { let there = false; await Promise.race([new Promise<void>((r) => q.go(p.grid, to, () => { there = true; r(); })), play(8)]); if (!there && (q === w.me || p.people.includes(q))) q.put(to, q.ry * 180 / Math.PI); };
  p.on('farm', () => { void job(); });
  async function job(): Promise<void> {
    const subs = new Set<() => void>(); let on = true; let given: (() => void) | null = null; let more: ((v: boolean) => void) | null = null; let picked: (() => void) | null = null; const crowd: Person[] = []; let visit = store.did('farm-1') ? 1 : 0;
    let s: FarmState = { phase: 'pick', patch: [...crops], crops: [...new Set(crops)].sort(), want: null, made: {}, n: 0, moods: [] }; const set = (x: Partial<FarmState>): void => { s = { ...s, ...x }; for (const f of subs) f(); };
    const stop = (): void => { if (!on) return; on = false; for (const q of crowd) if (p.people.includes(q)) { w.say(q, ['heart'], 0.1); w.remove(q); } if (gone) return; w.focus = null; w.me.pace = WALK; empty(); hamper.visible = false; w.me.put([0.3, -1.6], 0); sow(); };
    const ctl: FarmCtl = {
      get: () => s, sub: (f) => { subs.add(f); return () => subs.delete(f); }, stop, again: () => more?.(true),
      pick: (i) => {
        const id = s.patch[i]; if (s.phase !== 'pick' || !id) return; const left = s.patch.map((x, k) => (k === i ? null : x)); set({ patch: left }); sfx.pop(); const food = homegrown(store.get().pantry, id, 1); if (food) { store.set({ pantry: food }); w.say(w.me, [`crop-${id}`, 'next', 'kt-fridge'], 1.3); } const o = plants[i]; plants[i] = null; const [x, z] = slot(i); w.me.act('work', 0.9); fx.burst([x, 0.2, z], { n: 7, cols: ['#8a6250', '#8fdc8a', '#ffffff'], up: 1.8, secs: 0.7 });
        if (o) free(o); const up = buildProp({ parts: goodParts(id) }); up.position.set(x, 0.1, z); up.scale.setScalar(1.7); root.add(up); own.push(up); void play(0.7, (k) => { up.position.set(x + (w.me.x - x) * k * k, 0.1 + Math.sin(k * Math.PI * 0.8) * 1.3, z + (w.me.z + 0.2 - z) * k * k); up.rotation.y = k * 5; up.scale.setScalar(1.7 * (1 - k * 0.75)); }).then(() => { free(up); own.splice(own.indexOf(up), 1); });
        if (left.every((q) => !q)) picked?.();
      },
      add: (id) => { if (s.phase !== 'order' || count(s.made) >= FULL) return; const made = { ...s.made, [id]: (s.made[id] ?? 0) + 1 }; set({ made }); sfx.drop(); w.me.act('work', 0.7); empty(); inside.push(...fill(made, hamper)); fx.jump(hamper, 0.14); },
      take: (id) => { const n = s.made[id] ?? 0; if (s.phase !== 'order' || !n) return; const made = { ...s.made }; if (n > 1) made[id] = n - 1; else delete made[id]; set({ made }); sfx.pick(); empty(); inside.push(...fill(made, hamper)); },
      give: () => { if (s.phase === 'order' && count(s.made)) given?.(); },
    };
    const field = (): void => { w.me.put([PATCH[0], -4.28], 0); w.focus = { at: new THREE.Vector3(PATCH[0], 0.62, -2.95), tall: 3.3, wide: 4.3, pitch: 24 }; }; const shop = (): void => { w.focus = { at: new THREE.Vector3(1.28, 1.22, -3.0), tall: 2.55, wide: 2.75, pitch: 9 }; };
    field(); w.sheet('farm', ctl);
    const make = async (): Promise<Person | null> => { const guy = Math.random() < 0.45 ? someGuy(season) : null; const face = guy?.look ?? { ...randomLook(START), fade: 0 }; const q = await Person.make(face, guy?.outfit ?? surprise(CLOTHES, { season })).catch(() => Person.make(face, START_OUTFIT)).catch(() => null); if (!q) { if (on) stop(); return null; } if (!on || gone) { q.doll.dispose(); return null; } crowd.push(w.add(q)); q.pace = 3; q.put(ROAD, -90); return q; };
    for (;;) {
      const orders = makeBaskets(season, visit); await new Promise<void>((r) => { picked = r; }); picked = null; if (!on) return; let next = make(); set({ phase: 'coming', n: 0, moods: [], made: {}, want: null }); sfx.sparkle(); w.me.act('cheer', 1); await play(0.8); if (!on) return;
      w.me.put(MINE, 20); hamper.visible = true; empty(); shop();
      for (let i = 0; i < CUSTOMERS; i++) {
        const q = await next; if (!q || !on) return; await walk(q, GUEST); if (!on) return; q.faceAngle(-62); next = i < CUSTOMERS - 1 ? make().then((x) => { x?.go(p.grid, [3.5, -1.3], () => x.faceAngle(-60)); return x; }) : Promise.resolve(null);
        const want = orders[i]!; art[`farm-w${i}`] = `<svg viewBox="0 0 32 32" aria-hidden="true">${basketArt(listOf(want))}</svg>`; sfx.pop(); w.say(q, [`farm-w${i}`], 900); q.act('wave', 1); hamper.visible = true; empty(); set({ phase: 'order', n: i, want, made: {} });
        await new Promise<void>((r) => { given = r; }); given = null; if (!on) return; const m = moodOf(want, s.made); set({ phase: 'react', moods: [...s.moods, m] }); w.me.act('hold', 0.8); sfx.ding();
        const g = buildProp({ parts: HAMPER }); fill(s.made, g); g.scale.setScalar(0.72); g.position.y = -0.08; const hand = new THREE.Group(); hand.add(g); hamper.visible = false; empty(); q.doll.give(hand); store.earn(TIP); sfx.coin(); const at = q.doll.group.position; fx.burst([1.7, 1.4, -2.5], { n: 6, cols: ['#ffc94d', '#ffe08a'], up: 1.6 });
        if (m === 'love') { fx.burst([at.x, 1.7, at.z + 0.2], { n: 14, cols: ['#ff5a92', '#ffb3cd'], up: 1.6, fall: 1.4 }); w.say(q, ['heart', 'yum', 'heart'], 1.7); sfx.sparkle(); q.act(i % 2 ? 'dance' : 'cheer', 1.6); await play(1.6, (k) => { at.y = i % 2 ? 0 : Math.abs(Math.sin(k * Math.PI * 4)) * 0.09; }); }
        else if (m === 'giggle') { q.act('laugh', 1.6); sfx.giggle(); w.say(q, ['laugh', 'heart'], 1.7); await play(1.6, (k) => { at.y = Math.abs(Math.sin(k * Math.PI * 7)) * 0.03; }); }
        else { w.say(q, ['silly', 'question'], 1); sfx.undo(); await play(0.9, (k) => { q.ry += Math.sin(k * 40) * 0.02; }); q.act('laugh', 1.3); sfx.giggle(); w.say(q, ['laugh', 'heart'], 1.3); fx.burst([at.x, 1.6, at.z], { n: 16 }); await play(1.1, (k) => { at.y = Math.abs(Math.sin(k * Math.PI * 3)) * 0.11; }); }
        at.y = 0; if (!on) return; q.go(p.grid, ROAD, () => { if (p.people.includes(q)) { q.doll.give(null); free(hand); w.remove(q); } }); set({ phase: 'coming', want: null });
      }
      store.once('farm-1'); visit = 1; store.earn(BONUS, 1); await play(0.3); if (!on) return; sfx.star(); fx.burst([1, 1.8, -2.6], { n: 40, up: 3.2 }); w.me.act('cheer', 2.6); w.say(w.me, ['star', 'coin', 'heart'], 3); set({ phase: 'done' });
      if (!await new Promise<boolean>((r) => { more = r; })) return; more = null; if (!on) return; hamper.visible = false; sow(); set({ phase: 'pick', patch: [...crops], moods: [], n: 0, made: {}, want: null }); field();
    }
  }
};
export default code;
