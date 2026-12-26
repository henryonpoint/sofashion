import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx, tone } from '../audio/sfx';
import { someGuy } from '../game/guys';
import { DJ, flip, LABEL, leaf, POSTERS, TUNE } from '../game/records';
import { store } from '../store';
import { ITEMS } from '../view/build';
import { SLEEVES } from '../view/sleeves';
import { sendHome } from '../world/deliver';
import type { Person } from '../world/person';
import { Ctl, shopkit } from '../world/shopkit';
import type { PlaceCode } from '../world/world';

export interface DigState { phase: 'dig' | 'play'; i: number; now: number | null; dj: number }
export interface DigCtl { kind: 'dig'; s: Ctl<DigState>; pics: string[]; go(i: number): void; play(): void; dance(): void; back(): void; stop(): void }
export interface PosterCtl { kind: 'posters'; s: Ctl<{ id: string; sent: string[] }>; pick(id: string): void; buy(): boolean; stop(): void }
const BIN = new THREE.Vector3(-0.75, 0.65, -0.55); const DECK = new THREE.Vector3(1.23, 0.765, 0.45); const REST = new THREE.Vector3(1.35, 0.68, 0.21); const S = 0.42; const D = Math.PI / 180;

const code: PlaceCode = (w, p) => {
  const k = shopkit(w, p); const { fx, root } = k; const crowd: Person[] = []; let keeper: Person | null = null;
  // ---------- the records ----------
  const cv = k.canvas(816, 612); SLEEVES.forEach((f, i) => { cv.x.save(); cv.x.translate((i % 4) * 204 + 2, Math.floor(i / 4) * 204 + 2); cv.x.beginPath(); cv.x.rect(-1, -1, 202, 202); cv.x.clip(); f(cv.x); cv.x.restore(); }); cv.redraw();
  let pics: string[] = []; const draw = (): string[] => { if (pics.length) return pics; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d')!; pics = SLEEVES.map((_, i) => { x.drawImage(cv.c, (i % 4) * 204 + 2, Math.floor(i / 4) * 204 + 2, 200, 200, 0, 0, 96, 96); return c.toDataURL('image/jpeg', 0.85); }); return pics; };
  const sleeves = SLEEVES.map((_, i) => { const g = new THREE.Group(); const m = k.sheet(cv, S, S, [((i % 4) * 204 + 3) / 816, (Math.floor(i / 4) * 204 + 3) / 612, 198 / 816, 198 / 612]); m.position.set(0, S / 2, 0.004); g.add(m); return k.keep(g); });
  const platter = new THREE.Group(); platter.position.copy(DECK); root.add(platter); let disc: THREE.Group | null = null; const arm = k.make([{ s: 'tube', d: [0.008], pts: [[0, 0.05, 0], [0, 0.055, 0.12], [-0.03, 0.045, 0.21]], c: '#d8d2e0', n: 6 }, { s: 'box', d: [0.03, 0.016, 0.045], p: [-0.035, 0.034, 0.22], c: '#e8613c', r: 0.004 }]); arm.position.set(1.65, 0.745, 0.31);
  const s = new Ctl<DigState>({ phase: 'dig', i: 4, now: null, dj: 0 }); let pos = 4; let out: number | null = null; let fly = 1; let from = new THREE.Vector3(); let drop = 1; let spin = 0; let push = 0; let armTo = 0; const heard = new Set<number>(); let glow = 0;
  const cut = (i: number): void => { k.drop(disc); const [a, b] = LABEL[i]!; disc = k.make([{ s: 'cyl', d: [0.195, 0.008], p: [0, 0, 0], c: '#2c1f42', n: 40 }, ...[0.165, 0.13, 0.1].map((r) => ({ s: 'torus' as const, d: [r, 0.0035], p: [0, 0.008, 0] as [number, number, number], c: '#54406b', e: [90, 0, 0] as [number, number, number], n: 34 })), { s: 'cyl', d: [0.07, 0.004], p: [0, 0.008, 0], c: a, n: 26 }, { s: 'flat', d: [0.075, 0.075, 0.004], p: [0.0, 0.013, 0.02], shape: 'star', c: b, e: [-90, 0, 0], n: 1 }, { s: 'cyl', d: [0.008, 0.02], p: [0, 0.01, 0], c: '#fff0d6', n: 8 }], platter); };
  p.each((dt, t) => {
    pos += (s.get().i - pos) * (1 - Math.exp(-dt * 11)); fly = Math.min(1, fly + dt * 1.7);
    sleeves.forEach((g, i) => { if (i === out) { const e = fly * fly * (3 - 2 * fly); g.position.lerpVectors(from, REST, e); g.position.y += Math.sin(e * Math.PI) * 0.5; g.rotation.set((-13 + e * 2) * D, 0, Math.sin(e * Math.PI) * 0.25); return; } const q = leaf(i, pos); g.position.set(BIN.x, BIN.y + q.up, BIN.z + q.z); g.rotation.set(q.lean * D, 0, 0); });
    if (disc) { drop = Math.min(1, drop + dt * 1.8); platter.position.y = DECK.y + (1 - drop * drop) * 0.42; push *= Math.exp(-dt * 5); const held = Math.abs(push) > 0.15; spin += (drop < 1 ? 1 : held ? push : 3.5) * dt; platter.rotation.y = -spin; } arm.rotation.y += (armTo - arm.rotation.y) * (1 - Math.exp(-dt * 5));
    glow *= Math.exp(-dt * 4); if (s.get().now !== null) { const b = Math.max(0, Math.sin(t * 6.3)) ** 6; for (const n of ['box0', 'box1']) p.built.props.get(n)?.scale.setScalar(1 + b * 0.025 + glow * 0.06); }
  });
  const party = (secs = 9): void => { crowd.forEach((q, i) => k.later(0.3 + i * 0.35, () => { if (q.sitting) w.say(q, ['t-music', 'heart']); else q.act('dance', secs); })); };
  let beat = 0; p.each((dt) => { if (s.get().now === null || (beat -= dt) > 0) return; beat = 8 + Math.random() * 6; party(6); });
  const nearBin = (): void => { w.me.put([BIN.x, -1.4], 0); w.me.doll.pose = 'work'; w.focus = { at: new THREE.Vector3(BIN.x, 1.0, BIN.z), tall: 1.62, wide: 1.25, pitch: 20 }; };
  const nearDeck = (): void => { w.focus = { at: new THREE.Vector3(0.95, 0.98, 0.5), tall: 2.35, wide: 2.0, pitch: 17, ease: 3 }; };
  const play = (): void => {
    const i = s.get().i; if (out === i && s.get().now === i) { s.set({ phase: 'play' }); nearDeck(); w.me.put([0.35, 0.75], 20); w.me.doll.pose = 'dance'; return; } sfx.whoosh(); music.tune(null); armTo = 0; k.drop(disc); disc = null; from = sleeves[i]!.position.clone(); out = i; fly = 0; w.me.put([0.35, 0.75], 40); w.me.act('cheer', 1.2); s.set({ phase: 'play', now: null }); nearDeck();
    k.later(0.62, () => { if (out !== i) return; cut(i); drop = 0; tone(420, 620, 0.4, 0.05, 'triangle'); });
    k.later(1.25, () => { if (out !== i) return; sfx.tap(); armTo = -28 * D; });
    k.later(1.75, () => { if (out !== i) return; music.tune(TUNE[i]!); s.set({ now: i }); beat = 0.1; glow = 1; fx.burst([DECK.x, 1.0, DECK.z], { n: 20, up: 2, out: 0.9, size: 0.07, cols: [...LABEL[i]!, '#ffffff'] }); if (k.busy() === 'dig' && s.get().phase === 'play') { w.me.faceAngle(10); w.me.doll.pose = 'dance'; }
      heard.add(i); s.set({ dj: heard.size }); if (heard.size === DJ) k.later(1.2, () => { store.earn(8, store.once('records:dj') ? 1 : 0); sfx.applause(); sfx.coin(); if (keeper) { keeper.act('cheer', 2.4); w.say(keeper, ['s-shades', 'heart']); } for (const x of [-1, 1]) fx.burst([1 + x * 0.7, 1.4, 0.8], { n: 26, up: 3, out: 1.2, secs: 1.6 }); }); });
  };
  let slide = 0; let last = 0;
  const dig: DigCtl = {
    kind: 'dig', s, get pics() { return draw(); }, go: (i) => { const n = flip(i, 0); if (n !== s.get().i) { sfx.pick(); tone(210 + n * 14, 150, 0.05, 0.05, 'triangle'); } if (s.get().phase === 'play') { s.set({ phase: 'dig' }); nearBin(); } s.set({ i: n }); }, play,
    dance: () => { glow = 1; w.me.doll.pose = 'dance'; party(7); sfx.sparkle(); fx.burst([0.6, 1.5, 0.9], { n: 26, up: 2.6, out: 1.4, secs: 1.4 }); if (keeper) keeper.act('dance', 5); }, back: () => { s.set({ phase: 'dig' }); nearBin(); }, stop: () => { if (k.end('dig')) s.set({ phase: 'dig' }); },
  };
  const open = (): void => {
    k.begin('dig'); slide = 0; w.sheet('records', dig);
    w.grab = {
      down: () => { slide = 0; return true; }, up: () => {},
      drag: (_q, dx, dy) => { if (s.get().phase === 'dig') { slide += Math.abs(dx) > Math.abs(dy) ? -dx : dy; const n = Math.trunc(slide / 34); if (n) { slide -= n * 34; dig.go(flip(s.get().i, n)); } } else if (disc && drop >= 1) { push = Math.max(-26, Math.min(26, dx * 2.6)); const now = performance.now(); if (Math.abs(dx) > 1 && now - last > 70) { last = now; music.duck(0.5); const f = 260 + Math.abs(dx) * 34; tone(dx > 0 ? f : f * 1.7, dx > 0 ? f * 1.7 : f, 0.07, 0.05, 'sawtooth'); glow = 0.7; } } },
      tap: (q) => { if (s.get().phase === 'dig') { const h = w.aim(q).intersectObjects(sleeves, true)[0]; const n = h ? sleeves.findIndex((g) => g === h.object.parent) : -1; if (n === s.get().i) play(); else if (n >= 0) dig.go(n); } else dig.dance(); return true; },
    };
  };
  p.on('dig', () => { s.set({ phase: 'dig' }); open(); nearBin(); }); p.on('spin', () => { open(); if (s.get().now === null) s.set({ i: out ?? s.get().i }); play(); });

  // ---------- posters ----------
  const wall = new THREE.Group(); wall.position.set(-0.65, 2.3, -3.0); root.add(wall); let shown: THREE.Group | null = null; const ps = new Ctl<{ id: string; sent: string[] }>({ id: POSTERS[0], sent: [] });
  const hang = (id: string): void => { k.drop(shown); shown = k.make({ use: id, col: 0 }, wall); const z = ITEMS[id]!.size; shown.scale.setScalar(1.3 / Math.max(z[1], z[0] * 1.15)); shown.position.y = -0.02; shown.position.z = 0.09; shown.rotation.z = 0.05; tilt = 1; }; let tilt = 0; p.each((dt, t) => { if (!shown) return; tilt *= Math.exp(-dt * 3); shown.rotation.z = Math.sin(t * 11) * 0.06 * tilt; });
  const posters: PosterCtl = {
    kind: 'posters', s: ps, pick: (id) => { sfx.shuffle(); ps.set({ id }); hang(id); },
    buy: () => { const { id, sent } = ps.get(); const cost = ITEMS[id]!.price ?? 0; if (cost && !store.buy(`item:${id}`, cost)) { sfx.nope(); return false; } ps.set({ sent: [...sent, id] }); void sendHome(id); sfx.coin(); sfx.ding(); tilt = 1; fx.burst([-0.65, 2.0, -2.6], { n: 32, up: 2.6, out: 1.4, secs: 1.4 }); w.me.act('cheer', 2); if (keeper) w.say(keeper, ['heart', 'home']); return true; },
    stop: () => { if (!k.end('posters')) return; k.drop(shown); shown = null; },
  };
  p.on('posters', () => { k.begin('posters'); w.me.put([0.55, -2.2], -35); hang(ps.get().id); w.focus = { at: new THREE.Vector3(-0.5, 2.1, -3), tall: 2.1, wide: 1.7, pitch: 7 }; w.sheet('records', posters); });

  // ---------- things that answer ----------
  let post = -1; p.on('listen', (q) => { const i = +q.id.slice(-1); const o = p.built.props.get(`post${i}`); fx.jump(o, 0.06); if (post === i && s.get().now === null) { post = -1; music.tune(null); sfx.tap(); w.me.act('idle', 0.1); return; } post = i; out = out ?? null; s.set({ now: null }); armTo = 0; music.tune([4, 1, 5][i]!); sfx.ding(); w.say(w.me, ['s-mx-phones', 't-music'], 3); k.later(0.2, () => { w.me.faceAngle(0); w.me.act('dance', 5); }); fx.burst([q.at[0], 1.9, q.at[2] + 0.2], { n: 14, up: 1.4, out: 0.5, fall: 1, size: 0.07 }); });
  p.on('boom', (q) => { fx.jump(p.built.props.get(q.id.replace('boom', 'box')), 0.12); [0, 0.22, 0.44].forEach((t) => tone(120, 46, 0.18, 0.22, 'sine', t)); fx.burst([q.at[0], 0.9, q.at[2] + 0.4], { n: 16, up: 1.6, out: 1.2, ring: true, size: 0.16, fall: 1 }); w.me.act('laugh', 1.4); if (s.get().now !== null) party(6); });
  let hum = 0; let bang = false; p.on('neon', () => { bang = !bang; sfx.sparkle(); hum = 1; }); p.each((dt, t) => { const o = p.built.props.get('neon'); if (!o) return; hum *= Math.exp(-dt * 1.4); o.visible = hum < 0.08 || Math.sin(t * 34) > -0.4; o.rotation.z += dt * (bang ? 0 : 0.0); o.scale.setScalar(1 + hum * 0.14 + (s.get().now !== null ? Math.max(0, Math.sin(t * 6.3)) ** 6 * 0.06 : 0)); });
  let lava = 0; p.on('lava', () => { fx.jump(p.built.props.get('lava'), 0.12); tone(300, 520, 0.4, 0.06, 'sine'); tone(420, 260, 0.4, 0.05, 'sine', 0.18); fx.burst([1.62, 1.5, -1.75], { n: 12, up: 1, out: 0.3, fall: -0.4, secs: 1.5, size: 0.1, cols: ['#ff9dc0', '#ffd95e'] }); if (++lava === 5) fx.secret('records-lava', [1.62, 1.6, -1.75]); });
  p.on('strum', () => { fx.jump(p.built.props.get('guitar'), 0.1); [196, 247, 294, 392, 494].forEach((f, i) => tone(f, f, 0.7, 0.07, 'triangle', i * 0.05)); w.say(w.me, ['s-guitar'], 1.6); });

  // The listening corner is a step up.
  p.ground((x, z) => (z < -0.88 ? 0.15 * Math.min(1, Math.max(0, (-2.45 - x) / 0.2)) : z < -0.68 && x < -2.5 ? 0.15 * (-0.68 - z) / 0.2 : 0));

  // ---------- people ----------
  void k.join({ skin: 9, hair: 21, hairCol: 1, fringe: 0, eyeCol: 1 }, { top: { id: 'band-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'high-tops', col: 0 }, glasses: { id: 'round-shades', col: 0 } }, [2.75, -2.45], 0, (q) => { keeper = q; k.later(1, () => { q.act('wave', 1.6); w.say(q, ['s-mx-record', 'heart']); }); });
  const guy = someGuy(store.get().season); void k.join(guy.look, guy.outfit, [-2.3, 1.05], 60, (q) => { crowd.push(q); });
  void k.join({ skin: 4, hair: 5, hairCol: 9, fringe: 1, eyeCol: 3 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'pleated-skirt', col: 0 }, shoes: { id: 'skate-shoes', col: 0 } }, [0.0, 1.75], -30, (q) => { crowd.push(q); });
  let chat = 7; p.each((dt) => { if (k.busy() || s.get().now !== null || (chat -= dt) > 0) return; chat = 9 + Math.random() * 8; const q = crowd[Math.floor(Math.random() * crowd.length)]; if (q) w.say(q, [['s-mx-sleeve', 's-wow'], ['s-mx-phones'], ['t-music', 'heart']][Math.floor(Math.random() * 3)]!); });
};
export default code;
