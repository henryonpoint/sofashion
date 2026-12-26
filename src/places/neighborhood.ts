import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { HOMES, isMine } from '../game/homes';
import { START, type Look } from '../game/look';
import type { Outfit } from '../game/outfit';
import type { Part, TapDef, Vec3 } from '../game/types';
import { store } from '../store';
import { buildProp } from '../view/build';
import { calm } from '../view/calm';
import { FOR_SALE } from '../view/forsale';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import { Person } from '../world/person';
import { carryOn } from '../world/stairs';
import type { PlaceCode } from '../world/world';

/** Who opens the door at each house, and what they talk about. `y` is the height of the step. */
interface Host { y: number; look: Partial<Look>; wear: Outfit; talk: string[][] }
const HOSTS: Record<string, Host> = {
  brick: { y: 0.46, look: { skin: 8, hair: 11, hairCol: 2, fringe: 0, eyeCol: 1 }, wear: { top: { id: 'bow-blouse', col: 0 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'ballet-flats', col: 0 }, jewelry: { id: 'pearl-necklace', col: 0 } }, talk: [['t-latte', 'question'], ['s-notes', 'heart'], ['s-cake', 'yum']] },
  spanish: { y: 0.14, look: { skin: 5, hair: 8, hairCol: 4, fringe: 3, eyeCol: 3 }, wear: { dress: { id: 'sundress', col: 1 }, shoes: { id: 'sandals', col: 0 }, jewelry: { id: 'hoop-earrings', col: 0 } }, talk: [['s-lemon', 'heart'], ['t-cat', 'question'], ['sun', 't-music']] },
  cottage: { y: 0.14, look: { skin: 2, hair: 13, hairCol: 9, fringe: 2, eyeCol: 4, freckles: 1 }, wear: { top: { id: 'cardigan-set', col: 0 }, bottom: { id: 'pleated-skirt', col: 0 }, shoes: { id: 'ankle-boots', col: 0 } }, talk: [['flower', 'heart'], ['s-croissant', 'yum'], ['bird', 't-music']] },
  mid: { y: 0.14, look: { skin: 11, hair: 7, hairCol: 1, fringe: 0, eyeCol: 1 }, wear: { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'cuffed-jeans', col: 0 }, shoes: { id: 'sneakers', col: 0 }, glasses: { id: 'round-shades', col: 0 } }, talk: [['s-shades', 'heart'], ['s-dance', 'question'], ['s-guitar', 't-music']] },
  family: { y: 0.37, look: { skin: 3, hair: 8, hairCol: 5, fringe: 3, eyeCol: 2 }, wear: { top: { id: 'cozy-sweater', col: 1 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'ballet-flats', col: 0 } }, talk: [['home', 'heart'], ['s-cake', 'yum'], ['s-dog', 'heart']] },
};
const FZ = -4.7; const GREEN = 11.4;
const CUP: Part[] = [{ s: 'cyl', d: [0.042, 0.13, 0.034], c: '#fff6ea', n: 14 }, { s: 'cyl', d: [0.045, 0.05], p: [0, 0.035, 0], c: '#c9785c', n: 14 }, { s: 'cyl', d: [0.046, 0.016], p: [0, 0.13, 0], c: '#5a4a48', n: 14 }];
const posy = (cols: string[]): Part[] => [{ s: 'cone', d: [0.12, 0.26], p: [0, 0.02, 0], e: [180, 0, 0], c: '#f3e6d6', n: 12 }, { s: 'flat', d: [0.13, 0.09, 0.03], p: [0, 0.08, 0.07], shape: 'bow', c: '#e58f77' }, ...[0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((i): Part[] => { const a = i * 2.4; const r = 0.036 * Math.sqrt(i); const y = 0.3 + 0.05 * (i % 3) - i * 0.006; return [{ s: 'ball', d: [0.045, 0.04, 0.045], p: [Math.sin(a) * r, y, Math.cos(a) * r], c: cols[i % cols.length]!, n: 9 }, { s: 'ball', d: [0.04, 0.025, 0.04], p: [Math.sin(a) * r * 1.4, y - 0.05, Math.cos(a) * r * 1.4], c: '#6fc07c', n: 7 }]; })];
const BLOOMS: Record<string, string[]> = { spring: ['#ff8fae', '#ffffff', '#ffd15f', '#c79bf2'], summer: ['#ff9a6b', '#fff0dc', '#f0588a', '#ffc65a'], autumn: ['#e0713f', '#f6bd5f', '#b8486a', '#fff0dc'], winter: ['#e8505e', '#ffffff', '#c23b4a'] };
const free = (o: THREE.Object3D): void => { o.removeFromParent(); o.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); };

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); carryOn(p, fx); const join = cast(w, p); const root = p.built.root; const season = store.get().season; const winter = season === 'winter'; const own: THREE.Object3D[] = []; let gone = false;
  const add = (parts: Part[], x = 0, y = 0, z = 0): THREE.Group => { const o = buildProp({ parts }); o.position.set(x, y, z); root.add(o); own.push(o); return o; };
  const drop = (o: THREE.Object3D): void => { free(o); const i = own.indexOf(o); if (i >= 0) own.splice(i, 1); };
  const jobs: { left: number; all: number; f: ((k: number) => void) | null; end: () => void }[] = [];
  /** Waits, or plays something from 0 to 1. Both simply stop when she leaves. */
  const play = (secs: number, f: ((k: number) => void) | null = null): Promise<void> => new Promise((end) => { jobs.push({ left: secs, all: secs, f, end }); });
  p.each((dt) => { for (const j of [...jobs]) { j.left -= dt; j.f?.(Math.min(1, 1 - j.left / j.all)); if (j.left <= 0) { jobs.splice(jobs.indexOf(j), 1); j.end(); } } });
  p.leave(() => { gone = true; jobs.length = 0; for (const o of own) free(o); });
  const door = (id: string): THREE.Object3D => p.built.props.get(id)!; const near = (x: number, d = 9): boolean => Math.abs(w.me.x - x) < d;

  /* ---------- Two of the houses can be hers ---------- */
  const home = (id: string): (typeof HOMES)[number] | undefined => HOMES.find((h) => h.id === id);
  const enter = (id: string, doors: [string, number][]): void => {
    const h = home(id); if (!h) return; if (!isMine(h, store.get())) { sfx.pop(); w.sheet('homes', { pick: id }); return; }
    sfx.door(); w.busy = true; void play(0.45, (k) => { for (const [d, a] of doors) door(d).rotation.y = a * k; }).then(() => { w.busy = false; void w.go(`${id}.door`); });
  };
  p.on('bungalow', () => enter('bungalow', [['door-bungalow', 1.3]]));
  p.on('family', (t) => { if (home('family')) enter('family', [['door-family', 1.3], ['door-family2', -1.3]]); else void ring('family', t); });
  const b = home('bungalow'); if (b && isMine(b, store.get())) { door('sign').visible = false; p.untap('sign'); }

  /* ---------- The neighbours answer their doors ---------- */
  let busy = false; const turns: Record<string, number> = {};
  p.on('ring', (t) => { void ring(t.id.slice(5), t); });
  async function ring(id: string, t: TapDef): Promise<void> {
    if (busy) return; busy = true; const h = HOSTS[id]!; const two = id === 'family'; const x = t.at[0]; tone(784, 784, 0.5, 0.12, 'sine'); tone(622, 622, 0.7, 0.12, 'sine', 0.28); w.me.act('wave', 1.2);
    const [q] = await Promise.all([Person.make({ ...START, ...h.look }, h.wear).catch(() => null), play(0.9)]); if (gone) { q?.doll.dispose(); return; } if (!q) { busy = false; return; }
    const at: Vec3 = [x, h.y, FZ + 0.16]; w.add(q); q.sit(at, 0, 'idle'); q.doll.seated = false; q.doll.group.scale.setScalar(0.94); sfx.door();
    const swing = (k: number): void => { door(`door-${id}`).rotation.y = 1.35 * k; if (two) door('door-family2').rotation.y = -1.35 * k; };
    await play(0.45, swing); await play(0.4, (k) => { at[2] = FZ + 0.16 + k * 0.34; }); w.me.face(x, FZ); q.doll.pose = 'wave'; const n = turns[id] = (turns[id] ?? -1) + 1; w.say(q, ['heart'], 1.3); await play(1.5);
    w.say(q, winter && n % 2 ? ['t-cocoa', 'heart'] : h.talk[n % h.talk.length]!, 2.4); q.doll.pose = n % 2 ? 'laugh' : 'idle'; sfx.giggle(); await play(1.5); w.me.act('laugh', 1.2); if (store.once(`hood-hello:${id}`)) { store.earn(3); sfx.coin(); w.say(w.me, ['coin', 'heart'], 1.6); } await play(1.3);
    q.doll.pose = 'wave'; await play(0.9); q.doll.pose = 'idle'; await play(0.35, (k) => { at[2] = FZ + 0.5 - k * 0.34; }); await play(0.4, (k) => swing(1 - k)); sfx.door(); if (p.people.includes(q)) w.remove(q); busy = false;
  }

  /* ---------- The cart, and the cutting bed ---------- */
  let seller: Person | null = null; const cart = GREEN + 4.7;
  void join({ skin: 6, hair: 7, hairCol: 3, fringe: 3, eyeCol: 2 }, { top: { id: 'plain-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'sneakers', col: 0 }, hat: { id: 'beret', col: 0 } }, [cart + 0.15, -2.25], 0, (q) => { seller = q; });
  p.on('coffee', () => { sfx.coffee(); seller?.act('work', 1.4); w.busy = true; void play(1.3).then(() => { w.busy = false; sfx.ding(); fx.hold({ parts: CUP, sc: 1.25 }, 14); w.me.faceAngle(20); if (seller) w.say(seller, ['t-latte', 'heart'], 2); fx.burst([w.me.x, 1.5, w.me.z + 0.2], { n: 6, cols: ['#ffffff', '#fff0dc'], up: 0.9, out: 0.3, fall: 0.2 }); }); });
  const bunch = (at: Vec3): void => { fx.hold({ parts: posy(BLOOMS[season]!), sc: 1.15 }, 18, false); w.me.faceAngle(20); sfx.sparkle(); fx.burst(at, { n: 14, cols: BLOOMS[season]!, up: 1.9, fall: 3 }); };
  p.on('bunch', () => { sfx.pick(); seller?.act('hold', 1); bunch([w.me.x, 1.2, w.me.z - 0.3]); if (seller) w.say(seller, ['t-bouquet', 'heart'], 2); });
  p.on('cut', (t) => { w.me.act('work', 1.3); sfx.snip(); w.busy = true; const bed = door('cut'); void play(0.5).then(() => { sfx.snip(); fx.jump(bed, 0.08); return play(0.6); }).then(() => { w.busy = false; bunch(fx.mid(t)); w.say(w.me, ['t-bouquet', 'heart'], 2); }); });

  /* ---------- The yard sale: one lucky find a day ---------- */
  p.on('yard', (t) => {
    const n = store.get().today.n['yard'] ?? 0; const [x, , z] = t.at; w.me.act('work', 1.1); sfx.shuffle(); if (n) { void play(1.1).then(() => { w.say(w.me, n % 2 ? ['s-tag', 'sun'] : ['s-shades', 'laugh'], 2); sfx.giggle(); w.life.bump('yard'); }); return; }
    w.busy = true; w.life.bump('yard'); const left = FOR_SALE.filter((d) => d.place !== 'floor' && !store.get().owned.includes(`item:${d.id}`)); const d = left[Math.floor(Math.random() * Math.min(6, left.length))];
    void play(1.1).then(async () => {
      if (!d) { store.earn(10); sfx.coin(); w.say(w.me, ['coin', 'heart'], 2); w.busy = false; return; }
      store.set({ owned: [...new Set([...store.get().owned, `item:${d.id}`])] }); const o = buildProp({ use: d.id }); const box = new THREE.Box3().setFromObject(o); const c = box.getCenter(new THREE.Vector3()); const s = 0.62 / Math.max(...box.getSize(new THREE.Vector3()).toArray()); const g = new THREE.Group(); o.position.sub(c); g.add(o); root.add(g); own.push(g); sfx.sparkle();
      await play(0.7, (k) => { g.scale.setScalar(s * (0.2 + k * 0.8)); g.position.set(x + k * 0.75, 1.0 + k * 0.75, z + 0.4 + k * 0.45); g.rotation.y = k * 6.28; }); fx.burst([x + 0.75, 1.8, z + 0.9], { n: 30, up: 2.4, cols: ['#ffd95e', '#fff3c4', '#f2b8a8'] }); sfx.ding(); w.me.act('cheer', 2); w.me.faceAngle(0); w.say(w.me, ['home', 'heart'], 2.6);
      await play(1.6, (k) => { g.rotation.y = Math.sin(k * 6) * 0.4; }); await play(0.4, (k) => { g.scale.setScalar(s * (1 - k * 0.95)); g.position.y = 1.75 - k * 0.6; }); drop(g); w.busy = false;
    });
  });

  /* ---------- A ride down the lane ---------- */
  const bike = door('bike'); const spots = [-17.6, 30.3]; let side = 0; const ride = p.def.taps.find((t) => t.id === 'ride')!;
  p.on('ride', () => {
    const from = spots[side]!; const to = spots[1 - side]!; const dir = Math.sign(to - from); const secs = calm() ? 7 : 9; const at: Vec3 = [from, 0.87, 1.45]; w.busy = true; w.hidePins(true); fx.drop(); w.me.sit(at, 90 * dir); bike.rotation.y = dir > 0 ? 0 : Math.PI; sfx.pop(); tone(1400, 1400, 0.25, 0.08, 'sine'); tone(1400, 1400, 0.3, 0.08, 'sine', 0.18);
    w.focus = { at: new THREE.Vector3(from, 1.9, 0), tall: 6.2, wide: 4.8, pitch: 11 }; let bell = 0.5;
    void play(secs, (k) => {
      const e = k < 0.12 ? k * k / 0.24 : k > 0.88 ? 0.88 - (1 - k) ** 2 / 0.24 : k - 0.06; const x = from + (to - from) * Math.min(1, e / 0.88); const bob = Math.sin(k * 60) * 0.012; at[0] = x - dir * 0.02; at[1] = 0.87 + bob; at[2] = 1.45; bike.position.set(x, bob, 1.45); w.focus?.at.set(x + dir * 0.6, 1.9, 0);
      if (k > bell) { bell = 2; tone(1400, 1400, 0.25, 0.07, 'sine'); w.say(w.me, ['sun', 'heart'], 1.6); } if (Math.random() < 0.12) fx.burst([x - dir * 0.5, 0.3, 1.5], { n: 1, cols: BLOOMS[season]!, up: 1, out: 0.5, fall: 1.4, secs: 1 });
    }).then(() => {
      side = 1 - side; w.focus = null; w.me.stand(); w.me.put([to, 1.5], 0); w.busy = false; w.hidePins(false); bike.position.set(to, 0, 2.72); bike.rotation.y = 0; sfx.sparkle(); w.me.act('cheer', 1.4); p.untap('ride'); p.tap({ ...ride, at: [to, 0, 2.72], stand: [to, 1.75] });
    });
  });

  /* ---------- The porch swing ---------- */
  const swing = door('swing'); const sw = swing.position.clone(); let sway = 0; let mine: Vec3 | null = null;
  p.on('swing', (t) => { mine = [...t.seat!.p]; w.me.sit(mine, 0); sfx.pop(); sway = 1; w.say(w.me, ['heart'], 1.6); });
  p.each((dt, t) => { const on = mine !== null && w.me.sitting; if (!on) { mine = null; sway *= Math.exp(-dt * 0.7); } const a = Math.sin(t * 1.9) * (calm() ? 0.05 : 0.14) * sway; swing.position.z = sw.z + a; if (mine) mine[2] = sw.z + 0.05 + a; });

  /* ---------- Fountain ---------- */
  if (!winter) {
    const arc = (r0: number, y0: number, r1: number, y1: number, up: number, n: number, a: number): Part[] => Array.from({ length: n }, (_, i): Part => { const q = (i / n) * Math.PI * 2; const s = Math.sin(q); const c = Math.cos(q); return { s: 'tube', d: [a], pts: [0, 0.25, 0.5, 0.75, 1].map((k) => { const r = r0 + (r1 - r0) * k; return [s * r, y0 + (y1 - y0) * k + up * 4 * k * (1 - k), c * r]; }), c: '#dff6ff', g: 'glass', n: 2 }; });
    const lo = add([...arc(0.76, 1.28, 1.08, 0.44, 0.12, 12, 0.026), ...arc(0.4, 1.74, 0.66, 1.27, 0.1, 8, 0.02), ...arc(0.02, 1.9, 0.3, 1.72, 0.28, 6, 0.018)], GREEN, 0, -4.3); let gap = 0;
    p.each((dt, t) => { lo.rotation.y = Math.sin(t * 0.5) * 0.06; if (!near(GREEN) || (gap -= dt) > 0) return; gap = 0.06; const a = Math.random() * 6.283; fx.burst([GREEN + Math.sin(a) * 1.08, 0.47, -4.3 + Math.cos(a) * 1.08], { n: 2, up: 1, out: 0.3, fall: 6, secs: 0.5, size: 0.05, cols: ['#ffffff', '#c9f0ff', '#a9e2ff'] }); });
  } else add(Array.from({ length: 24 }, (_, i): Part => { const q = i * 2.399; const r = i % 2 ? 0.76 : 0.39; const y = i % 2 ? 1.27 : 1.72; const h = 0.14 + (i * 7 % 5) * 0.05; return { s: 'cone', d: [0.032, h], p: [Math.sin(q) * r, y - h, Math.cos(q) * r], e: [180, 0, 0], c: '#e4f6ff', n: 5 }; }), GREEN, 0, -4.3);
  p.on('fountain', () => {
    w.me.act('cheer', 0.9); const c = add([{ s: 'cyl', d: [0.07, 0.02], p: [0, -0.01, 0], c: 'gold', n: 14 }]); const x0 = w.me.x; sfx.pop();
    void play(0.9, (k) => { c.position.set(x0 + (GREEN + 0.5 - x0) * k, 1.2 - 0.75 * k + Math.sin(k * Math.PI) * 1.1, -2.6 - 0.9 * k); c.rotation.set(k * 15, 0, k * 4); }).then(() => { drop(c); if (winter) sfx.ding(); else sfx.splash(); fx.burst([GREEN + 0.5, 0.6, -3.5], { n: 24, up: 2.6, cols: ['#ffffff', '#bfeaff', '#ffd95e'] }); w.say(w.me, ['s-wish', (['home', 'heart', 's-dog', 't-bouquet'] as const)[Math.floor(Math.random() * 4)]!], 2); });
  });

  /* ---------- Hidden things ---------- */
  const birds = [1, 2, 3, 4].map((i) => door(`flamingo${i}`)); const stand = birds.map((o) => ({ y: o.position.y, r: o.rotation.y })); let party = 0;
  p.on('flamingos', (t) => { party = 4.2; sfx.shuffle(); [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => tone([523, 659, 784, 659, 587, 740, 880, 1047][i]!, 0, 0.16, 0.07, 'triangle', i * 0.24)); w.me.act('dance', 4); void play(1.6).then(() => fx.secret('hood-flamingos', fx.mid(t))); });
  p.each((dt, t) => { if (party <= 0) return; party = Math.max(0, party - dt); const k = Math.min(1, party * 2); birds.forEach((o, i) => { o.position.y = stand[i]!.y + Math.abs(Math.sin(t * 7 + i * 0.8)) * 0.22 * k; o.rotation.y = stand[i]!.r + Math.sin(t * 3.5 + i) * 1.1 * k; o.rotation.z = Math.sin(t * 7 + i) * 0.16 * k; }); });
  // A party behind the townhouse curtains: colored lights in every upstairs window.
  let glow: THREE.Group[] = []; let disco = 0; const PC = ['#ff8fae', '#8fd0ff', '#ffd95e', '#c79bf2'];
  p.on('party', (t) => { if (disco > 0) return; disco = 6; glow = PC.map((c, j) => add([-2.45, 0, 2.45].flatMap((x, i): Part[] => ((i + j) % 2 ? [] : [{ s: 'box', d: [0.98, 1.64, 0.02], p: [-21.4 + x, 3.78, FZ + 0.1], c, r: 0, g: 'glow' }])))); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((i) => tone(i % 2 ? 330 : 110, i % 2 ? 330 : 55, 0.14, 0.1, i % 2 ? 'square' : 'sine', i * 0.24)); w.me.act('dance', 5); w.say(w.me, ['t-music', 's-dance'], 2.4); void play(1.8).then(() => fx.secret('hood-party', fx.mid(t))); });
  p.each((dt, t) => { if (disco <= 0) return; disco -= dt; glow.forEach((o, i) => { o.visible = Math.floor(t * (calm() ? 1 : 3)) % glow.length === i; }); if (disco <= 0) { glow.forEach(drop); glow = []; } });
  // The cat on the garden wall.
  const cat = add([{ s: 'ball', d: [0.15, 0.13, 0.24], c: '#e8a35f', n: 14 }, { s: 'ball', d: [0.11, 0.1, 0.1], p: [0, 0.16, 0.22], c: '#f0b273', n: 14, g: 'head' }, { s: 'cone', d: [0.04, 0.08], p: [0.06, 0.32, 0.22], c: '#e8a35f', n: 4, mir: 'x', g: 'head' }, { s: 'ball', d: [0.013, 0.018, 0.01], p: [0.045, 0.25, 0.312], c: 'ink', n: 6, mir: 'x', g: 'head' }, { s: 'ball', d: [0.016, 0.01, 0.01], p: [0, 0.225, 0.325], c: '#e8705c', n: 6, g: 'head' }, { s: 'ball', d: [0.05, 0.05, 0.03], p: [0, 0.18, 0.3], c: '#fff6ea', n: 8, g: 'head' }, { s: 'ball', d: [0.05, 0.035, 0.08], p: [0.07, 0, 0.2], c: '#fff6ea', n: 8, mir: 'x' }, { s: 'tube', d: [0.03], pts: [[0, 0.1, -0.2], [0.12, 0.08, -0.32], [0.3, -0.02, -0.3], [0.36, -0.2, -0.22]], c: '#e8a35f', n: 4, g: 'tail' }], -15.3, 0.69, -1.2);
  const part = (g: string): THREE.Object3D[] => cat.children.filter((c) => c.userData.g === g); const [tail, head] = [part('tail'), part('head')]; let purr = 0; cat.rotation.y = 0.35; p.tap({ id: 'cat', label: 'Cat', at: [-15.3, 0.6, -1.2], box: [0.9, 0.6, 0.6], stand: [-15.3, -0.35], act: 'cat' });
  p.on('cat', () => { purr = 3; sfx.meow(); w.say(cat.position.clone().add(new THREE.Vector3(0, 0.75, 0)), ['t-cat', 'heart'], 2); w.me.act('wave', 1.2); fx.burst([-15.3, 1.2, -1.1], { n: 8, cols: ['#ff8fae', '#ffd0dc'], up: 1.4, fall: 1.2 }); void play(0.8).then(() => { sfx.purr(); fx.secret('hood-cat', cat.position); }); });
  p.each((dt, t) => { purr = Math.max(0, purr - dt); for (const o of tail) o.rotation.z = Math.sin(t * (purr ? 6 : 1.4)) * 0.12; for (const o of head) o.rotation.x = purr ? Math.sin(t * 5) * 0.08 : 0; });

  /* ---------- Air: petals and leaves, chimney smoke, butterflies ---------- */
  let gap = 0; const air: Record<string, string[]> = { spring: ['#ffc3d8', '#fff0f5', '#ffaecb'], autumn: ['#f2a452', '#e5834a', '#f8c564'] };
  if (air[season] && !calm()) p.each((dt) => { if ((gap -= dt) > 0) return; gap = 0.3; fx.burst([w.me.x + (Math.random() - 0.5) * 10, 4.6 + Math.random(), -1.6 + Math.random() * 3], { n: 1, cols: air[season]!, up: 0.1, out: 0.7, fall: 0.45, secs: 4.5, size: 0.1 }); });
  if (season === 'autumn' || winter) { const puffs = [0, 1, 2].map(() => add([{ s: 'ball', d: [0.2], p: [0, -0.2, 0], c: '#fffaf6', n: 9 }])); p.each((_, t) => puffs.forEach((o, i) => { const k = (t * 0.15 + i / 3) % 1; o.position.set(32.4 + k * 0.7, 7.3 + k * 1.6, -6.9); o.scale.setScalar(Math.sin(k * Math.PI) * (0.5 + k) + 0.001); })); }
  else { const flies = ['#ffffff', '#ffd95e', '#c9b0f5'].map((c) => add([{ s: 'ball', d: [0.07, 0.006, 0.055], p: [0.06, 0, 0], c, n: 7, g: 'r' }, { s: 'ball', d: [0.07, 0.006, 0.055], p: [-0.06, 0, 0], c, n: 7, g: 'l' }])); const at = [-4.4, 21, 34.6]; p.each((_, t) => flies.forEach((o, i) => { const q = t * 0.6 + i * 2; o.position.set(at[i]! + Math.sin(q) * 1.7, 1.15 + Math.sin(q * 3.1) * 0.25, -1.6 + Math.cos(q * 1.3) * 0.3); o.rotation.set(0.5, q, 0); for (const c of o.children) c.rotation.z = (c.userData.g === 'r' ? 1 : -1) * (0.2 + Math.abs(Math.sin(t * 11 + i)) * 0.9); })); }

  /* ---------- A jogger, end to end, in the daytime ---------- */
  if (store.get().time !== 'night') void join({ skin: 9, hair: 11, hairCol: 1, fringe: 0, eyeCol: 1 }, { top: { id: 'sport-tee', col: 1 }, bottom: { id: 'leggings', col: 0 }, shoes: { id: 'sneakers', col: 1 }, ...(winter ? { hat: { id: 'beanie', col: 0 } } : {}) }, [-22, 1.75], 90, (q) => { q.pace = 3.3; const run = (to: number): void => { q.go(p.grid, [to, 1.75], () => { q.act('hold', 1.2); void play(2.5).then(() => { if (p.people.includes(q)) run(to > 0 ? -22 : 47); }); }); }; run(47); let hi = false; p.each(() => { const c = Math.abs(q.x - w.me.x) < 2; if (c && !hi) w.say(q, ['sun', 'heart'], 1.4); hi = c; }); });
};
export default code;
