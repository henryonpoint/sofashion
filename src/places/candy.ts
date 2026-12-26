import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { CANDIES, JARS, lies, packParts, piece, price, ROOM, SCOOP, type Pack } from '../game/candy';
import { someGuy } from '../game/guys';
import type { Part } from '../game/types';
import { store } from '../store';
import type { Person } from '../world/person';
import { Ctl, shopkit } from '../world/shopkit';
import { takeaway } from '../world/stairs';
import type { PlaceCode } from '../world/world';

export interface MixState { phase: 'fill' | 'done'; pack: Pack; n: number; gave: boolean }
export interface MixCtl { s: Ctl<MixState>; pack(p: Pack): void; pour(i: number): void; back(): void; done(): boolean; take(): void; give(): void; stop(): void }
const C = new THREE.Vector3(-0.6, 0, -0.2); const PAN = new THREE.Vector3(-0.6, 1.005, -0.08);
const LOLLY: Part[] = [{ s: 'cyl', d: [0.008, 0.2], p: [0, -0.1, 0], c: '#fffaf2', n: 6 }, { s: 'cyl', d: [0.075, 0.022], p: [0, 0.09, 0], c: '#ff5a9a', n: 22, e: [90, 0, 0] }, { s: 'torus', d: [0.052, 0.007], p: [0, 0.1, 0.012], c: '#ffffff', n: 18 }, { s: 'torus', d: [0.026, 0.007], p: [0, 0.1, 0.012], c: '#ffffff', n: 12 }];
const FLOSS: Part[] = [{ s: 'cone', d: [0.025, 0.2], p: [0, -0.1, 0], c: '#fff3d9', n: 10, e: [180, 0, 0] }, ...([[0, 0.05, 0, 0.1], [0.06, 0.09, 0.02, 0.07], [-0.06, 0.1, 0.01, 0.075], [0.01, 0.17, 0, 0.075], [0, 0.1, 0.05, 0.07]] as const).map(([x, y, z, r]): Part => ({ s: 'ball', d: [r, r * 0.9, r], p: [x, y, z], c: '#ffc2d8', n: 11, f: 'boucle' }))];
const DIP: Part[] = [{ s: 'cyl', d: [0.006, 0.16], p: [0, -0.1, 0], c: '#d9b48a', n: 6 }, { s: 'ball', d: [0.045, 0.055, 0.045], p: [0, 0.03, 0], c: '#6b3a26', n: 12 }, { s: 'cone', d: [0.026, 0.03], p: [0, 0.13, 0], c: '#e8384f', n: 9 }];

const code: PlaceCode = (w, p) => {
  const k = shopkit(w, p, 1); const { fx, root } = k; let keeper: Person | null = null; const crowd: Person[] = [];
  // ---------- pick and mix ----------
  const s = new Ctl<MixState>({ phase: 'fill', pack: 'bag', n: 0, gave: false }); let got: number[] = []; const onPan = new THREE.Group(); onPan.position.copy(PAN); root.add(onPan); let pack: THREE.Group | null = null; let heap: THREE.Group | null = null; let fresh = 0;
  interface Fly { o: THREE.Group; from: THREE.Vector3; to: THREE.Vector3; t: number; wait: number } const air: Fly[] = []; const scoop = k.make([{ s: 'dome', d: [0.06, 0.06, 0.07], p: [0, 0, 0], c: '#e6e2f0', n: 16, e: [180, 0, 0] }, { s: 'cyl', d: [0.013, 0.16], p: [0.13, -0.08, 0], c: '#e8384f', n: 8, e: [0, 0, 74] }]); scoop.visible = false; let dip: { from: THREE.Vector3; t: number } | null = null; let sway = 0; let weight = 0;
  const picks = JARS.map(([x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.34, 0.29)); m.position.set(C.x + x, y + 0.15, C.z + z); m.visible = false; return k.keep(m); });
  const parts = (shut = false): Part[] => [...packParts(s.get().pack, shut), ...got.flatMap((c, i) => piece(c, i, lies(s.get().pack, i)))];
  const redo = (): void => { k.drop(heap); const settled = got.slice(0, got.length - air.length); heap = settled.length ? k.make(settled.flatMap((c, i) => piece(c, i, lies(s.get().pack, i))), onPan) : null; }; const wrap = (shut = false): void => { k.drop(pack); pack = k.make(packParts(s.get().pack, shut), onPan); fresh = 0; };
  const clear = (): void => { for (const f of air.splice(0)) k.drop(f.o); k.drop(heap); heap = null; k.drop(pack); pack = null; dip = null; scoop.visible = false; };
  p.each((dt, t) => {
    fresh = Math.min(1, fresh + dt * 3); if (pack && fresh < 1) { const e = 1 + Math.sin(fresh * 7) * (1 - fresh) * 0.25; pack.scale.set(2 - e, e, 2 - e); }
    let landed = false; for (const f of [...air]) { if ((f.wait -= dt) > 0) continue; f.o.visible = true; f.t = Math.min(1, f.t + dt * 2.3); f.o.position.lerpVectors(f.from, f.to, f.t); f.o.position.y += Math.sin(f.t * Math.PI) * 0.3; f.o.rotation.z = (1 - f.t) * 5; if (f.t >= 1) { k.drop(f.o); air.splice(air.indexOf(f), 1); landed = true; sway = 1; tone(900 + Math.random() * 500, 500, 0.05, 0.05, 'triangle'); } } if (landed) redo();
    if (dip) { dip.t += dt * 2.4; const a = Math.min(1, dip.t); const over = Math.min(1, Math.max(0, dip.t - 0.55)); const e = over * over * (3 - 2 * over); scoop.visible = true; scoop.position.set(dip.from.x + (PAN.x + 0.1 - dip.from.x) * e, dip.from.y + 0.32 - Math.sin(Math.min(1, a * 1.8) * Math.PI) * 0.16 + e * 0.12, dip.from.z + (PAN.z + 0.05 - dip.from.z) * e); scoop.rotation.z = e * 1.5; if (dip.t > 1.9) { dip = null; scoop.visible = false; } }
    sway *= Math.exp(-dt * 5); const j = Math.sin(t * 26) * sway * 0.008; onPan.position.y = PAN.y - weight * 0.012 + j; const pan = p.built.props.get('pan'); if (pan) pan.position.y = -weight * 0.012 + j; const at = s.get().phase === 'fill' || pack ? got.length / ROOM[s.get().pack] : 0; weight += ((pack ? at : 0) - weight) * (1 - Math.exp(-dt * 4)); const nd = p.built.props.get('needle'); if (nd) nd.rotation.z = 2 - weight * 4 + Math.sin(t * 20) * sway * 0.12;
    if (k.busy() === 'mix' && s.get().phase === 'fill') w.me.doll.pose = dip ? 'work' : 'idle';
  });
  const near = (): void => { w.me.put([C.x, -1.02], 0); w.focus = { at: new THREE.Vector3(C.x, 1.14, C.z), tall: 1.12, wide: 1.72, pitch: 24 }; }; let lastPour = 0;
  const ctl: MixCtl = {
    s, pack: (q) => { if (q === s.get().pack) return; got = got.slice(0, ROOM[q]); for (const f of air.splice(0)) k.drop(f.o); s.set({ pack: q, n: got.length }); wrap(); redo(); sfx.shuffle(); },
    pour: (i) => {
      const now = performance.now(); if (s.get().phase !== 'fill' || now - lastPour < 160) return; lastPour = now; const free = ROOM[s.get().pack] - got.length; if (free <= 0) { sfx.nope(); sway = 1; return; } const [x, y, z] = JARS[i]!; const from = new THREE.Vector3(C.x + x, y + 0.25, C.z + z); dip = { from, t: 0 }; sfx.shake(); fx.burst([from.x, from.y + 0.1, from.z], { n: 6, up: 0.8, out: 0.3, size: 0.035, secs: 0.5, cols: [...CANDIES[i]!.cols] });
      for (let n = 0; n < Math.min(SCOOP, free); n++) { const at = got.length; got.push(i); const o = k.make(piece(i, at)); o.visible = false; const to = new THREE.Vector3(...lies(s.get().pack, at)).add(PAN); air.push({ o, from: new THREE.Vector3(from.x + (PAN.x - from.x) * 0.55, from.y + 0.24, from.z + (PAN.z - from.z) * 0.55), to, t: 0, wait: 0.42 + n * 0.07 }); } s.set({ n: got.length });
    },
    back: () => { if (!got.length || s.get().phase !== 'fill') return; for (const f of air.splice(0)) k.drop(f.o); got = got.slice(0, Math.max(0, got.length - SCOOP)); s.set({ n: got.length }); redo(); sfx.undo(); },
    done: () => {
      const cost = store.get().free ? 0 : price(got.length); if (!got.length || store.get().coins < cost) { sfx.nope(); return false; } if (cost) store.set({ coins: store.get().coins - cost }); sfx.ding(); sfx.coin(); for (const f of air.splice(0)) k.drop(f.o); dip = null; scoop.visible = false; redo(); wrap(true); s.set({ phase: 'done' }); fx.burst([PAN.x, 1.4, PAN.z], { n: 30, up: 2.4, out: 1.2, secs: 1.4 }); w.me.act('cheer', 1.6); if (keeper) { keeper.act('cheer', 2); w.say(keeper, ['s-mx-candy', 'heart']); } return true;
    },
    take: () => { bag = parts(true); hands(); w.say(w.me, ['heart', 's-mx-candy']); },
    give: () => {
      const q = crowd[Math.floor(Math.random() * crowd.length)]; if (!q) { ctl.take(); return; } bag = parts(true); hands(); const a = q.ry; const at: [number, number] = [q.x + Math.sin(a) * 0.62, q.z + Math.cos(a) * 0.62]; const mine = bag; let went = false; w.busy = true;
      const hand = (): void => { if (went) return; went = true; w.busy = false; w.me.face(q.x, q.z); q.face(w.me.x, w.me.z); carry = 0; bag = null; fx.drop(); if (!q.sitting) q.act('hold', 7); const o = k.make(mine, new THREE.Group()); o.scale.setScalar(0.85); q.doll.give(o); k.later(9, () => { q.doll.give(null); k.drop(o); }); w.say(q, ['s-mx-candy', 'heart', 'thumbs'], 3.4); w.me.act('cheer', 1.8); sfx.giggle(); fx.burst([q.x, 1.6, q.z], { n: 24, up: 2.4, out: 1, cols: ['#ff5a92', '#ffc4d9', '#fff0f4'] }); store.earn(6, store.once('candy:gift') ? 1 : 0); sfx.coin(); };
      w.me.go(p.grid, at, hand); k.later(5, hand);
    },
    stop: () => { if (!k.end('mix')) return; const kept = s.get().phase === 'done' && !bag; if (kept) { bag = parts(true); hands(); } clear(); got = []; s.set({ phase: 'fill', n: 0 }); },
  };
  let bag: Part[] | null = null; let carry = 0; const hands = (): void => { carry = 60; fx.hold({ parts: bag!, sc: 0.85 }, 60, false); clear(); }; p.each(() => { carry = bag ? fx.holds(bag) : 0; }); p.leave(() => { if (carry > 0) { takeaway.parts = bag; takeaway.sc = 0.85; } });
  p.on('mix', () => { bag = null; fx.drop(); got = []; s.set({ phase: 'fill', n: 0 }); k.begin('mix'); wrap(); near(); w.sheet('candy', ctl); let from = -1; const hit = (q: Parameters<typeof w.aim>[0]): number => { const h = w.aim(q).intersectObjects(picks)[0]; return h ? picks.indexOf(h.object as (typeof picks)[number]) : -1; };
    w.grab = { down: (q) => { from = hit(q); return true; }, drag: () => {}, up: (_q, off) => { if (!off && from >= 0) ctl.pour(from); from = -1; }, tap: (q) => { const i = hit(q); if (i >= 0) ctl.pour(i); return true; } }; });

  // ---------- things that answer ----------
  let n = 0; p.on('taste', (q) => { const i = (n++ * 3 + +q.id.slice(-1)) % CANDIES.length; sfx.pop(); w.me.faceAngle(10); fx.hold({ parts: [0, 1, 2].flatMap((a) => piece(i, a + n, [(a - 1) * 0.035, a === 1 ? 0.025 : 0, 0])), sc: 1.8 }, 6); fx.burst([q.at[0], 1.3, q.at[2] + 0.2], { n: 10, up: 1.4, out: 0.6, size: 0.06, cols: [...CANDIES[i]!.cols] }); k.later(1.4, () => w.say(w.me, [i === 3 ? 'wow' : 'yum'], 1.6)); });
  p.on('floss', () => { fx.jump(p.built.props.get('floss'), 0.05); tone(180, 320, 0.9, 0.05, 'triangle'); for (let i = 0; i < 4; i++) k.later(i * 0.16, () => fx.burst([-4.0, 0.95, 0.15], { n: 8, up: 0.7, out: 0.9, fall: 0.6, secs: 1.2, size: 0.14, cols: ['#ffc2d8', '#ffe3ee', '#d9c2ff'] })); k.later(0.8, () => { fx.hold({ parts: FLOSS }, 11); sfx.sparkle(); }); });
  p.on('choc', () => { fx.jump(p.built.props.get('choc'), 0.07); sfx.splash(); fx.burst([1.9, 1.25, 0.75], { n: 16, up: 0.9, out: 0.6, size: 0.06, cols: ['#7a4630', '#a96a45'] }); k.later(0.4, () => fx.hold({ parts: DIP, sc: 1.4 }, 8)); });
  let spun = 0; p.on('lollies', () => { fx.jump(p.built.props.get('lollies'), 0.08); [523, 659, 784].forEach((f, i) => tone(f, f, 0.18, 0.07, 'triangle', i * 0.09)); fx.hold({ parts: LOLLY }, 12); if (++spun === 4) fx.secret('candy-lolly', [4.35, 1.7, 0.4]); });
  p.on('gum', () => { fx.jump(p.built.props.get('gum'), 0.1); sfx.zip(); k.later(0.35, () => { sfx.pop(); fx.hold({ parts: piece(0, Math.floor(Math.random() * 4)), sc: 2 }, 6); fx.burst([-4.3, 0.6, -1.1], { n: 8, up: 1.2, out: 0.5, size: 0.08, cols: [...CANDIES[0].cols] }); }); });
  let buzz = 0; p.on('neon', () => { buzz = 1; sfx.sparkle(); tone(110, 120, 0.4, 0.04, 'sawtooth'); }); p.each((dt, t) => { const o = p.built.props.get('neon'); if (!o) return; buzz *= Math.exp(-dt * 1.6); o.visible = buzz < 0.1 || Math.sin(t * 36) > -0.3; o.scale.setScalar(1 + buzz * 0.12); });

  // ---------- people ----------
  void k.join({ skin: 11, hair: 13, hairCol: 1, fringe: 1, eyeCol: 0 }, { top: { id: 'bow-blouse', col: 1 }, bottom: { id: 'pleated-skirt', col: 0 }, shoes: { id: 'ballet-flats', col: 0 }, jewelry: { id: 'hoop-earrings', col: 0 } }, [1.2, -1.45], -10, (q) => { keeper = q; k.later(0.9, () => { q.act('wave', 1.6); w.say(q, ['s-mx-candy', 'heart']); }); });
  const guy = someGuy(store.get().season); void k.join(guy.look, guy.outfit, [-2.55, 0.95], 60, (q) => { crowd.push(q); });
  void k.join({ skin: 5, hair: 9, hairCol: 12, fringe: 3, eyeCol: 4 }, { top: { id: 'boxy-tee', col: 2 }, bottom: { id: 'straight-jeans', col: 1 }, shoes: { id: 'high-tops', col: 1 } }, [2.95, 1.15], -70, (q) => { crowd.push(q); });
  let chat = 8; p.each((dt) => { if (k.busy() || (chat -= dt) > 0) return; chat = 10 + Math.random() * 8; const q = crowd[Math.floor(Math.random() * crowd.length)]; if (q) w.say(q, [['s-mx-candy', 's-wow'], ['s-mx-floss'], ['yum']][Math.floor(Math.random() * 3)]!); });
};
export default code;
