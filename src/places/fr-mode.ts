import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { store } from '../store';
import { buildProp } from '../view/build';
import { backroom, Panel } from '../world/backroom';
import { sendHome } from '../world/deliver';
import { gownItem, gownOwn, NEW_GOWN, PINS, SPOTS, surpriseGown, trimParts, type GownPlan } from '../world/france/gown';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

export interface GownState { phase: 'design' | 'pin' | 'show' | 'done'; plan: GownPlan; n: number; full: boolean }
export interface GownCtl { get(): GownState; sub(f: () => void): () => void; cost(): number; change(q: Partial<GownPlan>): void; dice(): void; make(): boolean; pin(): void; again(): void; stop(): void }
const POD = new THREE.Vector3(0.15, 0.18, -1.9); const COST = 15; const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12);

const code: PlaceCode = (w, p) => {
  const k = backroom(w, p); const { fx } = k; const stand = new THREE.Group(); stand.position.copy(POD); k.keep(stand); let gown: THREE.Group | null = null; const pins: THREE.Group[] = []; let on = false; let turn = -14; let vel = 0; let pop = 1; let sway = 0; let run = 0;
  const s = new Panel<GownState>({ phase: 'design', plan: { ...NEW_GOWN }, n: 0, full: false }); let maker: Person | null = null; const guests: Person[] = [];
  const show = (pinned = false): void => { k.drop(gown); for (const o of pins.splice(0)) k.drop(o); gown = k.keep(buildProp({ use: gownItem(s.s.plan, pinned), own: gownOwn(s.s.plan) }), stand); pop = 0; };
  show(true);
  // The next place glitters until something is pinned there.
  const glow = k.keep(new THREE.Mesh(new THREE.RingGeometry(0.05, 0.075, 28), new THREE.MeshBasicMaterial({ color: '#ff5a92', transparent: true, depthTest: false })), stand); k.extra.push(glow.material as THREE.Material); glow.visible = false; glow.renderOrder = 3;
  p.each((dt, t) => {
    const { phase, n, plan } = s.s; vel *= Math.exp(-dt * 3); sway *= Math.exp(-dt * 3.5); if (phase === 'show') turn += dt * 62; else if (phase === 'pin' && n < PINS) { const want = -SPOTS[plan.cut][n]![3] * 0.7; turn = ((turn + 540) % 360) - 180; turn += (want - turn) * (1 - Math.exp(-dt * 5)); } else turn += vel * dt; stand.rotation.y = turn * Math.PI / 180;
    pop = Math.min(1, pop + dt * 2.6); const e = Math.sin(pop * 7) * (1 - pop) * 0.12; if (gown) { gown.scale.set(1 - e, 1 + e, 1 - e); gown.rotation.z = Math.sin(t * 11) * sway * 0.03; }
    glow.visible = on && phase === 'pin' && n < PINS; if (glow.visible) { const [x, y, z, ry, sc] = SPOTS[plan.cut][n]!; const a = ry * Math.PI / 180; glow.position.set(x + Math.sin(a) * 0.05, y, z + Math.cos(a) * 0.05); glow.rotation.y = a; glow.scale.setScalar(sc * (1.05 + Math.sin(t * 5) * 0.16)); }
    if (on && phase !== 'done' && phase !== 'show') w.me.doll.pose = phase === 'pin' ? 'work' : 'idle';
  });
  const near = (tall = 2.05): void => { w.focus = { at: new THREE.Vector3(POD.x, 1.0, POD.z), tall, wide: 1.5, pitch: 7, ease: 4, clear: 3 }; };
  const cost = (): number => (store.get().free || !store.get().done.includes('fr:gown') ? 0 : COST);
  const dark = (yes: boolean): void => { w.extraLamps.length = 0; if (yes) w.extraLamps.push({ at: new THREE.Vector3(POD.x, 2.6, POD.z + 1.3), col: '#fff0c8', r: 3.6 }, { at: new THREE.Vector3(POD.x - 1.5, 1.4, POD.z + 1), col: '#ff9ec4', r: 2.4 }, { at: new THREE.Vector3(POD.x + 1.5, 1.4, POD.z + 1), col: '#b9a0ff', r: 2.4 }); };
  /** The show: music, the gown turns in the light, cameras flash, and the whole house claps. */
  const parade = (): void => {
    const mine = ++run; const here = (): boolean => on && run === mine; const { plan } = s.s; s.set({ phase: 'show' }); show(true); dark(true); w.me.put([POD.x - 1.0, -0.95], 22); w.me.act('model', 5.4); w.focus = { at: new THREE.Vector3(POD.x - 0.3, 1.35, POD.z + 0.3), tall: 2.9, wide: 2.3, pitch: 7, ease: 2, clear: 3 };
    const beat = 0.24; [[69, 0], [72, 2], [76, 3], [81, 4], [79, 6], [76, 7], [77, 8], [74, 10], [71, 11], [74, 12], [72, 14], [76, 15], [69, 16], [72, 18], [76, 19], [81, 20]].forEach(([n, i]) => tone(hz(n!), hz(n!), beat * 1.7, 0.045, 'triangle', i! * beat)); for (let i = 0; i < 22; i += 2) tone(hz([45, 50, 52, 45][Math.floor(i / 6)]!), hz([45, 50, 52, 45][Math.floor(i / 6)]!), beat, 0.07, 'sine', i * beat);
    for (let i = 0; i < 9; i++) k.later(0.7 + i * 0.52, () => { if (!here()) return; if (i % 3 === 0) sfx.camera(); const q = guests[i % Math.max(1, guests.length)]; if (q) { fx.burst([q.x, 1.25, q.z - 0.1], { n: 3, cols: ['#ffffff'], up: 0.1, out: 0.1, fall: 0, size: 0.34, secs: 0.22 }); } if (i % 2) fx.burst([POD.x, 1.7, POD.z + 0.3], { n: 14, up: 1.1, out: 1.4, fall: 0.9, secs: 2, size: 0.07, cols: [plan.main, plan.second, plan.tint, '#ffe9a8'] }); });
    k.later(5.4, () => { if (!here()) return; sfx.applause(); for (const [i, q] of [...guests, ...(maker ? [maker] : [])].entries()) { if (!q.sitting) q.act('cheer', 2.6); w.say(q, [['s-wow', 'heart'], ['f-gown', 'heart'], ['star']][i % 3]!, 2.4); } w.me.faceAngle(0); w.me.act('cheer', 2.4); fx.burst([POD.x, 2.2, POD.z + 0.6], { n: 60, up: 1.6, out: 2.2, fall: 1.1, secs: 2.6 }); const first = store.once('fr:gown'); store.earn(first ? 15 : 8, first ? 1 : 0); sfx.star(); });
    k.later(7.2, () => { if (here()) { dark(false); s.set({ phase: 'done' }); near(2.5); } });
    void sendHome(gownItem(plan), 0, gownOwn(plan)).then((ok) => { if (!ok) s.set({ full: true }); });
  };
  const ctl: GownCtl = {
    get: s.get, sub: s.sub, cost, change: (q) => { s.set({ plan: { ...s.s.plan, ...q } }); show('trim' in q || 'tint' in q); sfx.pop(); }, dice: () => { s.set({ plan: surpriseGown() }); show(true); vel = 200; sfx.shuffle(); },
    make: () => { const c = cost(); if (c && store.get().coins < c) { sfx.nope(); return false; } if (c) { store.set({ coins: store.get().coins - c }); sfx.coin(); } sfx.snip(); s.set({ phase: 'pin', n: 0, full: false }); show(); near(1.75); fx.burst([POD.x, 1.5, POD.z + 0.3], { n: 18, up: 1.4, out: 1, size: 0.07, cols: [s.s.plan.main, s.s.plan.second] }); return true; },
    pin: () => { const { phase, n, plan } = s.s; if (phase !== 'pin' || n >= PINS) return; const [x, y, z, ry, sc] = SPOTS[plan.cut][n]!; const o = k.make({ parts: trimParts(plan.trim).map((q) => ({ ...q, c: q.c === 'c' ? plan.tint : q.c })) }, stand); o.position.set(x, y, z); o.rotation.y = ry * Math.PI / 180; k.play(0.3, (u) => o.scale.setScalar(Math.max(0.01, sc * u * (1 + Math.sin(u * 3.14) * 0.6)))); pins.push(o); sway = 1; sfx.pick(); tone(hz(72 + [0, 4, 7, 12, 16, 19][n]!), hz(72 + [0, 4, 7, 12, 16, 19][n]!), 0.35, 0.05, 'triangle', 0.05); const at = stand.localToWorld(new THREE.Vector3(x, y, z)); fx.burst(at, { n: 9, up: 0.7, out: 0.6, size: 0.045, secs: 0.8, cols: [plan.tint, '#ffe9a8'] }); s.set({ n: n + 1 }); if (n + 1 === PINS) k.later(0.7, () => { if (on && s.s.phase === 'pin') parade(); }); },
    again: () => { s.set({ phase: 'design', n: 0, plan: surpriseGown(), full: false }); show(true); near(); },
    stop: () => { if (!on) return; on = false; run++; dark(false); w.grab = null; w.focus = null; w.hidePins(false); if (s.s.phase === 'pin') { void sendHome(gownItem(s.s.plan), 0, gownOwn(s.s.plan)); w.say(w.me, ['f-gown', 'home']); } s.set({ phase: 'design', n: 0 }); show(true); w.me.act('idle', 0.01); },
  };
  p.on('make', () => {
    if (on) return; on = true; w.hidePins(true); s.set({ phase: 'design', n: 0 }); w.me.put([POD.x - 1.25, -1.15], 28); near(); w.sheet('fr-gown', ctl);
    w.grab = { down: () => true, up: () => {}, drag: (_q, dx) => { if (s.s.phase === 'design' || s.s.phase === 'done') { turn += dx * 0.6; vel = dx * 16; } }, tap: () => { if (s.s.phase === 'pin') ctl.pin(); else if (s.s.phase === 'design') { sway = 1; sfx.pop(); } return true; } };
  });

  // ---------- things that answer ----------
  p.on('dresses', () => { sfx.shuffle(); w.sheet('shop', { slot: 'dress' }); });
  let ting = 0; const lamp = p.built.props.get('lamp'); p.on('lamp', () => { ting = 1; [84, 88, 91, 96, 91, 100].forEach((n, i) => tone(hz(n), hz(n), 0.7, 0.03, 'sine', i * 0.09)); fx.burst([0.15, 3.0, 0.55], { n: 22, up: 0.2, out: 0.9, fall: 1.0, secs: 1.8, size: 0.05, cols: ['#ffffff', '#ffe9a8', '#dff0ff'] }); }); p.each((dt, t) => { ting *= Math.exp(-dt * 1.1); if (lamp) lamp.visible = !on; if (lamp) lamp.rotation.z = Math.sin(t * 5) * 0.05 * ting; });
  p.on('rolls', () => { fx.jump(p.built.props.get('rolls'), 0.03); sfx.shuffle(); fx.burst([-2.2, 1.4, -2.5], { n: 24, up: 1.5, out: 1, size: 0.1, cols: ['#f7a8bf', '#8fb4e6', '#c8344c', '#a9d8bd', '#f3c24a'] }); if (maker) w.say(maker, ['s-mx-fabric', 'heart']); });
  let cake = 0; p.on('cakes', () => { const c = ['#f7a8bf', '#a9d8bd', '#ffd97a', '#8a5240'][cake++ % 4]!; fx.hold({ parts: [{ s: 'cyl', d: [0.045, 0.035, 0.05], p: [0, 0, 0], c: '#e0a05a', n: 12 }, { s: 'ball', d: [0.045, 0.035, 0.045], p: [0, 0.02, 0], c, n: 12 }, { s: 'ball', d: [0.016, 0.016, 0.016], p: [0, 0.08, 0], c: '#e8384f', n: 8 }] }, 6, true); });
  p.on('scent', () => { sfx.splash(); const [x, , z] = [1.95, 0, 1.75]; fx.jump(p.built.props.get('scent'), 0.03); for (let i = 0; i < 4; i++) k.later(i * 0.1, () => fx.burst([x - 0.1, 0.98, z], { n: 9, up: 0.5, out: 0.9, fall: -0.1, secs: 1.6, size: 0.12, cols: ['#ffd9e6', '#fff0f6', '#f7c3cc'] })); w.me.act('laugh', 1.4); k.later(0.5, () => w.say(w.me, ['s-flower', 'heart'])); });
  let pats = 0; const dog = p.built.props.get('dog'); let wag = 0; p.on('dog', () => { wag = 1; [620, 700].forEach((f, i) => tone(f, f * 0.62, 0.09, 0.09, 'square', i * 0.17)); fx.jump(dog, 0.1); w.me.act('hold', 1.2); w.say(new THREE.Vector3(-2.75, 1.2, 1.45), [['heart'], ['s-bow', 'heart'], ['f-gown', 's-wow']][pats++ % 3]!); if (pats === 3) fx.secret('fr-mode-poodle', [-2.75, 1.2, 1.45]); }); p.each((dt, t) => { wag *= Math.exp(-dt * 0.9); if (dog) dog.rotation.z = Math.sin(t * 16) * wag * 0.06; });

  // ---------- people ----------
  void k.join({ skin: 2, hair: 11, hairCol: 7, fringe: 2, eyeCol: 3 }, { top: { id: 'mock-neck-shell', col: 0 }, bottom: { id: 'pencil-skirt', col: 0 }, shoes: { id: 'slingbacks', col: 0 }, jewelry: { id: 'pearl-drops', col: 0 }, glasses: { id: 'cat-readers', col: 0 } }, [1.55, -1.25], -40, (q) => { maker = q; k.later(0.9, () => { if (!on) { q.act('wave', 1.6); w.say(q, ['f-gown', 'heart']); } }); });
  const a = k.guest(true); void k.join(a.look, a.outfit, [-1.75, 0.35], 142, (q) => { guests.push(q); q.sit([-1.75, 0.47, 0.35], 142); }); const c = k.guest(false, 'chic'); void k.join(c.look, c.outfit, [2.05, -0.45], -118, (q) => { guests.push(q); q.sit([2.05, 0.47, -0.45], -118); });
  let chat = 9; p.each((dt) => { if (on || (chat -= dt) > 0) return; chat = 9 + Math.random() * 8; const q = guests[Math.floor(Math.random() * guests.length)]; if (q) w.say(q, [['f-gown', 's-wow'], ['s-bow'], ['heart']][Math.floor(Math.random() * 3)]!); });
};
export default code;
