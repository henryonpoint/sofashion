import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx, tone } from '../audio/sfx';
import { kit } from '../game/guys';
import type { Part } from '../game/types';
import { store } from '../store';
import { frenchFolk } from '../world/france/folk';
import { backroom, Panel } from '../world/backroom';
import { sendHome } from '../world/deliver';
import { boxParts, FLAVORS, leaning, lying, patterned, PLACES, topParts, towerOwn, towerParts, type Top } from '../world/france/macaron';
import type { Person } from '../world/person';
import { takeaway } from '../world/stairs';
import type { Touch } from '../view/stage';
import type { PlaceCode } from '../world/world';

export interface MacaronState { mode: 'tower' | 'box'; phase: 'build' | 'party' | 'done'; pick: number; n: number; all: number; ready: boolean; top: Top | null; ribbon: string | null; full: boolean }
export interface MacaronCtl { get(): MacaronState; sub(f: () => void): () => void; cost(): number; flavor(f: number): void; dice(): void; crown(t: Top): void; tie(c: string): void; finish(): boolean; again(): void; stop(): void }
const V = THREE.Vector3; const T = new V(-0.75, 0.78, 0.05); const K = 1.25; const BOX = new V(-0.2, 1.0, -1.93); const COST = 10; const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12); const NOTES = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81];

const code: PlaceCode = (w, p) => {
  const k = backroom(w, p); const { fx } = k; let on = false; let run = 0; const s = new Panel<MacaronState>({ mode: 'tower', phase: 'build', pick: 0, n: 0, all: PLACES.length, ready: false, top: null, ribbon: null, full: false }); let server: Person | null = null; const guests: Person[] = [];
  // ---------- the tower ----------
  const stand = new THREE.Group(); stand.position.copy(T); stand.scale.setScalar(K); k.keep(stand); let tower: THREE.Group | null = null; let crown: THREE.Group | null = null; let l: (number | null)[] = patterned(() => 0.13); let wob = 0; let stale = true; const fresh: { o: THREE.Group; t: number }[] = [];
  const crowned = (t: Top | null): void => { k.drop(crown); crown = t ? k.make(topParts(t), stand) : null; if (crown) { const o = crown; k.play(0.35, (u) => { o.position.y = (1 - u) * 0.3; o.scale.setScalar(0.6 + 0.4 * u); }); } }; crowned('berry');
  p.each((dt, t) => { if (stale) { stale = false; k.drop(tower); tower = k.make(towerParts(l), stand); } wob *= Math.exp(-dt * 4); stand.rotation.z = Math.sin(t * 19) * wob * 0.03; for (const q of [...fresh]) { q.t += dt * 5; const u = Math.min(1, q.t); q.o.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.12); if (u >= 1) { fresh.splice(fresh.indexOf(q), 1); k.drop(q.o); } } });
  const world = (i: number): THREE.Vector3 => { const q = PLACES[i]!; return stand.localToWorld(new V(q.at[0], q.at[1] + 0.02, q.at[2])); };
  const put = (i: number, f: number): void => {
    if (l[i] === f) return; const was = l[i]; l[i] = f; stale = true; const q = PLACES[i]!; fresh.push({ o: k.make(leaning(q.at, q.a, f, 0.0575), stand), t: 0 }); wob = Math.min(1, wob + 0.35); tone(hz(NOTES[f]!), hz(NOTES[f]!), 0.22, 0.05, 'triangle'); sfx.pop(); fx.burst(world(i), { n: 5, up: 0.4, out: 0.35, size: 0.03, secs: 0.6, cols: [...FLAVORS[f]!] });
    if (was === null) { const n = l.filter((x) => x !== null).length; const ready = n === PLACES.length; s.set({ n, ready }); if (ready) { sfx.sparkle(); fx.burst([T.x, T.y + 0.7, T.z], { n: 24, up: 1.2, out: 0.8, size: 0.06 }); } }
  };
  /** The place under her finger, or the nearest one to it. */
  const under = (q: Touch): number => { const r = w.aim(q).ray; let best = -1; let d = 0.11; PLACES.forEach((_, i) => { const e = r.distanceToPoint(world(i)); if (e < d) { d = e; best = i; } }); return best; };
  // ---------- the box ----------
  let six: number[] = []; let box: THREE.Group | null = null; const flying: THREE.Group[] = []; const packed = (): void => { k.drop(box); box = k.make(boxParts(six, s.s.ribbon), p.built.root, BOX.toArray()); box.rotation.x = 0.1; box.scale.setScalar(1.3); };
  const pack = (f: number): void => { if (six.length >= 6) { six = [...six.slice(1), f]; sfx.pop(); packed(); return; } const i = six.length; six.push(f); const o = k.make(lying(0, 0, 0, f, 0.06)); flying.push(o); const from = new V(-1.2 + (f % 10) * 0.375, 0.72, -1.75); const to = new V(BOX.x - 0.1365 + (i % 3) * 0.1365, 1.09, BOX.z + (i < 3 ? -0.07 : 0.07)); tone(hz(NOTES[f]!), hz(NOTES[f]! + 5), 0.2, 0.05, 'triangle'); const mine = run; const ready = six.length === 6; const all = [...six]; k.play(0.34, (u) => { o.position.lerpVectors(from, to, u); o.position.y += Math.sin(u * Math.PI) * 0.3; o.rotation.x = u * 6.283; }, () => { flying.splice(flying.indexOf(o), 1); k.drop(o); if (!on || mine !== run) return; sfx.pop(); k.drop(box); box = k.make(boxParts(all, null), p.built.root, BOX.toArray()); box.rotation.x = 0.1; box.scale.setScalar(1.3); fx.burst(to, { n: 5, up: 0.5, out: 0.3, size: 0.03, secs: 0.5, cols: [...FLAVORS[f]!] }); if (ready) { s.set({ ready: true }); sfx.sparkle(); } }); s.set({ n: six.length }); };

  const home = (): void => server?.put([1.75, -1.2], 0);
  const near = (): void => { w.focus = s.s.mode === 'tower' ? { at: new V(T.x, T.y + 0.4, T.z), tall: 1.18, wide: 0.92, pitch: 8, ease: 4, clear: 2 } : { at: new V(BOX.x, 0.98, BOX.z), tall: 0.8, wide: 0.82, pitch: 34, ease: 4, clear: 1.6 }; };
  const cost = (): number => (store.get().free || !store.get().done.includes(`fr:mac-${s.s.mode}`) ? 0 : COST);
  /** Everyone gets one from the tower. */
  const party = (): void => {
    const mine = run; const here = (): boolean => on && run === mine; s.set({ phase: 'party' }); const keep = [...l]; const { top } = s.s; w.me.put([T.x - 0.55, T.z + 0.8], 20); server?.put([T.x + 0.85, T.z - 0.1], -20); w.me.act('cheer', 1.6); w.focus = { at: new V(T.x + 0.12, 1.0, T.z + 0.2), tall: 2.7, wide: 2.3, pitch: 10, ease: 2.4, clear: 3 };
    [67, 72, 76, 79, 76, 79, 84].forEach((n, i) => tone(hz(n), hz(n), 0.3, 0.05, 'triangle', i * 0.13)); fx.burst([T.x, T.y + 0.8, T.z], { n: 40, up: 1.8, out: 1.3, secs: 1.8 });
    const who = [...guests, ...(server ? [server] : [])].slice(0, 3); who.forEach((q, j) => k.later(0.9 + j * 0.55, () => { if (!here()) return; const i = [3, 9, 15][j]!; const f = l[i]; if (f === null || f === undefined) return; l[i] = null; stale = true; const o = k.make(lying(0, 0, 0, f, 0.07)); const a = world(i); const e = new V(q.x, q.sitting ? 1.08 : 1.3, q.z + 0.12); sfx.whoosh(); k.play(0.6, (u) => { o.position.lerpVectors(a, e, u); o.position.y += Math.sin(u * Math.PI) * 0.5; o.rotation.z = u * 6.283; }, () => { k.drop(o); if (!here()) return; sfx.munch(); if (!q.sitting) q.act('cheer', 1.6); w.say(q, [['heart'], ['s-wow', 'heart'], ['f-macaron', 'heart']][j]!, 2.2); }); }));
    k.later(2.9, () => { if (!here()) return; const f = l[18] ?? 0; l[18] = null; stale = true; w.me.faceAngle(0); fx.hold({ parts: lying(0, -0.03, 0, f, 0.075) }, 3, true); });
    k.later(4.4, () => { if (!here()) return; sfx.applause(); const first = store.once('fr:tea-party'); store.earn(first ? 12 : 6, first ? 1 : 0); s.set({ phase: 'done' }); l = keep; stale = true; });
    void sendHome(`own-macarons-${top ?? 'berry'}`, 0, towerOwn(keep)).then((ok) => { if (!ok) s.set({ full: true }); });
  };
  let bag: Part[] | null = null; let carry = 0; p.each(() => { carry = bag ? fx.holds(bag) : 0; }); p.leave(() => { if (carry > 0) { takeaway.parts = bag; takeaway.sc = 0.95; } });
  const take = (): void => { bag = boxParts([...six], s.s.ribbon); k.drop(box); box = null; s.set({ phase: 'done' }); w.me.put([-0.2, -1.2], 0); w.focus = { at: new V(-0.2, 1.05, -1.2), tall: 2.1, wide: 1.5, pitch: 8, ease: 3 }; fx.hold({ parts: bag, sc: 0.95 }, 60, false); sfx.star(); w.say(w.me, ['f-macaron', 'heart']); if (server) { server.act('wave', 1.6); w.say(server, ['heart']); } if (store.once('fr:mac-first-box')) store.earn(5); };
  const start = (mode: 'tower' | 'box'): void => { run++; s.set({ mode, phase: 'build', n: 0, all: mode === 'tower' ? PLACES.length : 6, ready: false, top: null, ribbon: null, full: false }); if (mode === 'tower') { l = PLACES.map(() => null); stale = true; crowned(null); w.me.put([T.x - 0.85, T.z + 0.35], 110); } else { six = []; packed(); w.me.put([BOX.x - 0.85, -1.2], 150); } near(); };
  const ctl: MacaronCtl = {
    get: s.get, sub: s.sub, cost,
    flavor: (f) => { s.set({ pick: f }); if (s.s.phase !== 'build') return; if (s.s.mode === 'box') { pack(f); return; } const i = l.indexOf(null); if (i >= 0) put(i, f); else sfx.tap(); },
    dice: () => { sfx.shuffle(); const q = patterned(); const mine = run; if (s.s.mode === 'box') { const six6 = FLAVORS.map((_, i) => i).sort(() => Math.random() - 0.5); for (let i = six.length; i < 6; i++) k.later((i - six.length) * 0.12, () => { if (on && mine === run && six.length < 6) pack(six6[i]!); }); return; } q.forEach((f, i) => k.later(i * 0.05, () => { if (on && mine === run && s.s.phase === 'build') put(i, f); })); },
    crown: (t) => { s.set({ top: t }); crowned(t); sfx.pick(); wob = 1; }, tie: (c) => { s.set({ ribbon: c }); packed(); sfx.zip(); fx.jump(box ?? undefined, 0.05); fx.burst([BOX.x, 1.15, BOX.z + 0.1], { n: 12, up: 0.9, out: 0.6, size: 0.05, cols: [c, '#fff6e8'] }); },
    finish: () => { const c = cost(); if (c && store.get().coins < c) { sfx.nope(); return false; } if (c) store.set({ coins: store.get().coins - c }); store.once(`fr:mac-${s.s.mode}`); sfx.coin(); if (s.s.mode === 'tower') party(); else take(); return true; },
    again: () => { fx.drop(); bag = null; home(); start(s.s.mode); },
    stop: () => { if (!on) return; on = false; run++; home(); w.grab = null; w.focus = null; w.hidePins(false); k.drop(box); box = null; for (const o of flying.splice(0)) k.drop(o); if (s.s.mode === 'tower' && l.includes(null)) { l = patterned(); crowned('berry'); } stale = true; w.me.act('idle', 0.01); if (bag && carry > 0) fx.hold({ parts: bag, sc: 0.95 }, 60, false); },
  };
  const open = (mode: 'tower' | 'box'): void => {
    if (on) return; on = true; w.hidePins(true); start(mode); w.sheet('fr-macaron', ctl); const paint = (q: Touch): void => { if (s.s.phase !== 'build' || s.s.mode !== 'tower') return; const i = under(q); if (i >= 0) put(i, s.s.pick); };
    w.grab = { down: (q) => { paint(q); return true; }, up: () => {}, drag: (q) => paint(q), tap: (q) => { if (s.s.mode === 'box' && s.s.phase === 'build') pack(s.s.pick); else paint(q); return true; } };
  };
  p.on('tower', () => open('tower')); p.on('box', () => open('box'));

  // ---------- things that answer ----------
  let bite = 0; let spin = 0; const tree = p.built.props.get('tree'); p.on('tree', () => { const f = bite++ % FLAVORS.length; spin = 5; sfx.pick(); fx.hold({ parts: lying(0, -0.03, 0, f, 0.075) }, 6, true); }); p.each((dt) => { spin *= Math.exp(-dt * 1.2); if (tree) tree.rotation.y += dt * (0.25 + spin); });
  let dings = 0; let peek = 0; const mouse = p.built.props.get('mouse'); const low = mouse?.position.y ?? 0; p.on('bell', () => { sfx.ding(); fx.jump(p.built.props.get('bell'), 0.05); dings++; if (server) { server.act('wave', 1.4); w.say(server, [['f-macaron'], ['heart'], ['s-tea', 'heart']][dings % 3]!); } if (dings % 3 === 0) { peek = 4; sfx.giggle(); fx.secret('fr-macarons-mouse', [2.25, 1.35, -2.2]); } }); p.each((dt, t) => { peek = Math.max(0, peek - dt); if (mouse) { mouse.position.y += (low + (peek > 0 ? 0.13 : -0.12) - mouse.position.y) * (1 - Math.exp(-dt * 6)); mouse.rotation.z = Math.sin(t * 9) * 0.1; mouse.visible = mouse.position.y > low - 0.1; } });
  let sipped = 0; const pot = p.built.props.get('pot'); p.on('tea', () => { const mine = ++sipped; w.me.sit([3.17, 0.47, 0.65], -50); k.later(0.4, () => { if (!pot || mine !== sipped) return; const y = pot.position.y; const x = pot.position.x; sfx.steam(); k.play(1.5, (u) => { const a = Math.sin(u * Math.PI); pot.position.y = y + a * 0.16; pot.position.x = x + a * 0.05; pot.rotation.z = -a * 0.7; }, () => { pot.position.y = y; pot.position.x = x; pot.rotation.z = 0; }); }); k.later(1.1, () => fx.burst([2.76, 0.85, 0.6], { n: 10, up: 0.6, out: 0.12, fall: -0.2, secs: 1.6, size: 0.08, cols: ['#ffffff', '#fff6ee'] })); k.later(2, () => { if (w.me.sitting && mine === sipped) { w.say(w.me, ['s-tea', 'heart']); sfx.giggle(); if (store.once('fr:tea')) store.earn(5); } }); });
  let tune = 0; p.on('music', () => { if (tune > 0) return; const m = [[72, 0], [76, 1], [79, 2], [84, 3], [83, 5], [79, 6], [81, 8], [77, 9], [74, 10], [79, 11], [77, 13], [74, 14], [76, 16], [72, 17], [79, 18], [76, 19], [74, 21], [71, 22], [72, 24]] as const; const beat = 0.2; tune = 27 * beat; music.duck(tune); for (const [n, i] of m) tone(hz(n), hz(n), beat * 1.8, 0.045, 'triangle', i * beat); for (let i = 0; i < 24; i += 4) { tone(hz([48, 53, 55, 48, 55, 48][i / 4]!), hz([48, 53, 55, 48, 55, 48][i / 4]!), beat * 2, 0.07, 'sine', i * beat); tone(hz(64), hz(64), beat, 0.02, 'triangle', (i + 2) * beat); } w.me.act('dance', tune); fx.burst([3.5, 1.4, -1.0], { n: 16, up: 1.2, out: 0.6, fall: -0.1, secs: 2, size: 0.08, cols: ['#ff9ebd', '#ffd86a', '#9ccfb4'] }); guests.forEach((q) => w.say(q, ['music', 'heart'])); }); p.each((dt) => { tune = Math.max(0, tune - dt); });

  // ---------- people ----------
  void k.join(k.guest(true).look, kit(['oxford-shirt:1', 'waistcoat:0', 'pleated-trousers:0', 'slim-loafers:0', 'soft-cap:0']), [1.75, -1.2], 0, (q) => { server = q; k.later(0.9, () => { if (!on) { q.act('wave', 1.6); w.say(q, ['f-macaron', 'heart']); } }); });
  const a = frenchFolk(store.get().season); void k.join(a.look, a.outfit, [1.93, 0.5], 90, (q) => { guests.push(q); q.sit([1.93, 0.47, 0.5], 60); });
  let chat = 9; p.each((dt) => { if (on || (chat -= dt) > 0) return; chat = 9 + Math.random() * 8; const q = guests[0]; if (q) w.say(q, [['f-macaron', 'heart'], ['s-tea'], ['s-wow']][Math.floor(Math.random() * 3)]!); });
};
export default code;
