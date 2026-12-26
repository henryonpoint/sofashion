import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { addTop, FROSTS, NEW_CAKE, review, undoTop, type Cake, type Review, type TopId, type Topping } from '../game/cake';
import type { Part } from '../game/types';
import { store } from '../store';
import { buildProp } from '../view/build';
import { cakeParts, frostParts, pipeParts, PLATE, spongeParts, TALL, topParts } from '../view/cake';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import type { Person } from '../world/person';
import { takeaway } from '../world/stairs';
import type { PlaceCode } from '../world/world';

/** What the decorating panel sees and can do. */
export interface CakeState { cake: Cake; top: TopId; phase: 'make' | 'look' | 'done'; won: Review | null }
export interface CakeCtl { get(): CakeState; sub(f: () => void): () => void; change(c: Cake): void; pick(t: TopId): void; undo(): void; done(): void; again(): void; take(): void; stop(): void }
/** The last cake she made stays on the counter while the game is open. */
let shown: Cake | null = null;
const AT = new THREE.Vector3(-2.15, 0.835, 1.15);
const ring = (k: number): Part[] => Array.from({ length: 7 }, (_, i): Part => { const a = (i - 3) * 0.42; const r = (0.105 - Math.abs(i - 3) * 0.02) * k; return { s: 'ball', d: [0.052 * k, r * 0.78, r], p: [Math.sin(a) * 0.17 * k, 0, (Math.cos(a) * 0.13 - 0.13) * k], e: [0, a * 57.3, 0], c: i % 2 ? '#d4893c' : '#e2a050', n: 9 }; });

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const root = p.built.root; const own: THREE.Object3D[] = []; const join = cast(w, p); const free = (o: THREE.Object3D): void => o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); });
  const make = (parts: Part[], to: THREE.Object3D): THREE.Group => { const o = buildProp({ parts }); to.add(o); own.push(o); return o; }; const drop = (o: THREE.Object3D | null): void => { if (!o) return; free(o); o.removeFromParent(); own.splice(own.indexOf(o), 1); };
  p.leave(() => { for (const o of own) free(o); w.hidePins(false); });
  const wait: { t: number; f: () => void }[] = []; const later = (t: number, f: () => void): void => { wait.push({ t, f }); }; p.each((dt) => { for (const q of [...wait]) if ((q.t -= dt) <= 0) { wait.splice(wait.indexOf(q), 1); q.f(); } });

  // Her cake on show.
  const stand = new THREE.Group(); stand.position.set(-0.2, 1.215, -1.35); stand.scale.setScalar(0.72); root.add(stand); let onShow: THREE.Group | null = null; const show = (): void => { drop(onShow); onShow = shown ? make(cakeParts(shown), stand) : null; }; show();
  if (shown) p.tap({ id: 'mine', label: 'My cake', at: [-0.2, 1.1, -1.35], box: [0.6, 0.5, 0.6], stand: [-0.2, -0.5], act: 'mine' }); p.on('mine', () => { fx.jump(stand, 0.12); sfx.sparkle(); w.say(w.me, ['heart']); });

  // ---------- the decorating table ----------
  const table = new THREE.Group(); table.position.copy(AT); root.add(table); let s: CakeState = { cake: { ...NEW_CAKE }, top: 'strawberry', phase: 'make', won: null }; const subs = new Set<() => void>(); const set = (n: Partial<CakeState>): void => { s = { ...s, ...n }; for (const f of subs) f(); };
  const bits: Record<'plate' | 'sponge' | 'frost' | 'pipe' | 'tops' | 'last', THREE.Group | null> = { plate: null, sponge: null, frost: null, pipe: null, tops: null, last: null }; let spin = 0; let turn = 0; let on = false; const grow = new Map<THREE.Group, number>();
  const swap = (k: keyof typeof bits, parts: Part[], pop = false): void => { drop(bits[k]); bits[k] = parts.length ? make(parts, table) : null; if (pop && bits[k]) grow.set(bits[k]!, 0); };
  const draw = (was: Cake | null): void => {
    const c = s.cake; if (!was || was.shape !== c.shape || was.sponge !== c.sponge) swap('sponge', spongeParts(c), true); if (!was || was.shape !== c.shape || was.frost !== c.frost) swap('frost', frostParts(c), true); if (!was || was.shape !== c.shape || was.pipe !== c.pipe || was.pipeCol !== c.pipeCol) swap('pipe', pipeParts(c), true);
    // The newest topping pops up on its own; the others are one piece.
    const more = was && c.tops.length > was.tops.length; const last = more ? c.tops.at(-1)! : null; swap('tops', (last ? c.tops.slice(0, -1) : c.tops).flatMap(topParts)); drop(bits.last); bits.last = null;
    if (last) { const g = new THREE.Group(); const o = buildProp({ parts: topParts(last) }); o.position.set(-last.at[0], -last.at[1], -last.at[2]); g.position.set(...last.at); g.add(o); table.add(g); own.push(g); bits.last = g; grow.set(g, 0); }
  };
  p.each((dt, t) => {
    for (const [o, k] of grow) { const n = k + dt * 3.2; if (n >= 1) { o.scale.setScalar(1); grow.delete(o); } else { grow.set(o, n); const e = 1 + Math.sin(n * 7) * (1 - n) * 0.35; if (o === bits.last) o.scale.setScalar(Math.max(0.01, Math.min(1, n * 3) * e)); else if (o === bits.frost) o.scale.set(1, 1, 1).multiplyScalar(0.96 + 0.04 * Math.min(1, n * 2)); else o.scale.set(2 - e, e, 2 - e); } }
    spin *= Math.exp(-dt * 3); turn += spin * dt; if (s.phase !== 'make' && on) turn += dt * 0.9; table.rotation.y = turn; if (on && s.phase === 'make' && Math.floor(t * 2) % 2 === 0) w.me.doll.pose = 'work';
  });
  const ray = (q: Parameters<typeof w.aim>[0]): Topping | null => {
    const l = [bits.sponge, bits.frost].filter((x) => x) as THREE.Group[]; const h = w.aim(q).intersectObjects(l, true)[0]; if (!h?.face) return null; const at = table.worldToLocal(h.point.clone()); const n = h.face.normal.clone().transformDirection(h.object.matrixWorld).applyAxisAngle(new THREE.Vector3(0, 1, 0), -table.rotation.y); return { id: s.top, at: at.toArray() as [number, number, number], n: n.y > 0.45 ? [0, 1, 0] : (n.setY(0).normalize().toArray() as [number, number, number]), seed: Math.floor(Math.random() * 1000) };
  };
  const put = (q: Topping): void => { const was = s.cake; set({ cake: addTop(was, q) }); draw(was); sfx.pop(); const at = table.localToWorld(new THREE.Vector3(...q.at)); fx.burst(at, { n: 5, up: 0.6, out: 0.3, fall: 2, size: 0.03, secs: 0.5 }); };
  const near = (): void => { w.focus = { at: new THREE.Vector3(AT.x, 1.12, AT.z), tall: 1.46, wide: 1.14, pitch: 24 }; };
  const ctl: CakeCtl = {
    get: () => s, sub: (f) => { subs.add(f); return () => subs.delete(f); },
    change: (c) => { const was = s.cake; set({ cake: c }); draw(was); if (c.frost !== was.frost) { sfx.drop(); const col = FROSTS[c.frost]!; for (const k of [-1, 0, 1]) fx.burst([AT.x + k * 0.18, AT.y + TALL, AT.z + 0.1], { n: 5, up: 0.8, out: 0.4, fall: 3, size: 0.04, secs: 0.6, cols: [col] }); } else sfx.pop(); },
    pick: (top) => { set({ top }); }, undo: () => { if (!s.cake.tops.length) return; const was = s.cake; set({ cake: undoTop(was) }); draw(was); sfx.undo(); },
    done: () => finish(), again: () => { drop(bits.last); bits.last = null; set({ cake: { ...NEW_CAKE, tops: [] }, phase: 'make', won: null }); turn = 0; spin = 0; draw(null); near(); w.me.put([-2.15, 0.42], 0); home(); },
    take: () => { const parts = cakeParts(s.cake); carry = 45; fx.hold({ parts, sc: 0.5 }, 45); bag = parts; leave = true; }, stop: () => stop(),
  };
  let leave = false; let carry = 0; let bag: Part[] | null = null; // Something from the kitchen, still warm in her hands.
  if (takeaway.parts) { bag = takeaway.parts; takeaway.parts = null; carry = 40; fx.hold({ parts: bag, sc: 0.9 }, 40); }
  p.each((dt) => { carry = Math.max(0, carry - dt); });
  // If the cake is still in her hands at the door, it comes along to the avenue.
  p.leave(() => { takeaway.parts = carry > 6 ? bag : null; });
  const stop = (): void => { if (!on) return; on = false; w.grab = null; w.focus = null; w.me.doll.pose = 'idle'; w.hidePins(false); for (const k of Object.keys(bits) as (keyof typeof bits)[]) { drop(bits[k]); bits[k] = null; } grow.clear(); if (leave) { leave = false; w.me.act('hold', 2.4); } home(); };
  p.on('cake', () => {
    on = true; turn = 0; set({ cake: { ...NEW_CAKE, tops: [] }, phase: 'make', won: null }); swap('plate', PLATE); draw(null); near(); w.hidePins(true); w.sheet('cake', ctl); let moved = 0;
    w.grab = {
      down: () => { moved = 0; return true; }, drag: (_q, dx) => { moved += Math.abs(dx); if (s.phase === 'make') { turn += dx * 0.012; spin = dx * 0.35; } }, up: () => {},
      tap: (q) => { if (s.phase !== 'make' || moved > 12) return true; const t = ray(q); if (t) put(t); return true; },
    };
  });

  // ---------- people ----------
  let baker: Person | null = null; let guest: Person | null = null; const POST: [number, number] = [0.75, -2.15];
  const home = (): void => { if (baker && Math.hypot(baker.x - POST[0], baker.z - POST[1]) > 0.3) baker.go(p.grid, POST, () => baker?.faceAngle(0)); };
  void join({ skin: 3, hair: 13, hairCol: 10, fringe: 2, eyeCol: 2, freckles: 1, blush: 2 }, { top: { id: 'bow-blouse', col: 0 }, bottom: { id: 'pleated-skirt', col: 0 }, shoes: { id: 'ballet-flats', col: 0 }, clip: { id: 'hair-bow', col: 0 } }, POST, 0, (q) => {
    baker = q; const o = buildProp({ parts: APRON }); own.push(o); q.doll.group.add(o); if (Math.random() < 0.7) later(0.8, () => { q.act('wave', 1.6); w.say(q, ['s-croissant', 'heart']); });
  });
  void join({ skin: 7, hair: 7, hairCol: 2, fringe: 3, eyeCol: 1 }, { dress: { id: 'sundress', col: 1 }, shoes: { id: 'sandals', col: 0 }, jewelry: { id: 'hoop-earrings', col: 0 } }, [3.58, 0.75], -90, (q) => { q.sit([3.56, 0.46, 0.75], -65); guest = q; });
  let chat = 9; p.each((dt) => { if (on || (chat -= dt) > 0) return; chat = 11 + Math.random() * 9; if (guest && Math.random() < 0.6) w.say(guest, [['s-cake', 'heart'], ['s-macaron', 's-wow'], ['s-croissant']][Math.floor(Math.random() * 3)]!); else if (baker) baker.act('work', 2.5); });
  const finish = (): void => {
    if (s.phase !== 'make') return; const r = review(s.cake); set({ phase: 'look', won: r }); sfx.ding(); w.me.doll.pose = 'idle'; w.focus = { at: new THREE.Vector3(-1.75, 1.15, 0.9), tall: 2.3, wide: 2.1, pitch: 14, ease: 3 }; shown = s.cake; show();
    const react = (): void => {
      if (!on || s.phase !== 'look') return; if (baker) { baker.faceAngle(-15); baker.act(r.mood === 'laugh' ? 'laugh' : 'cheer', 3); w.say(baker, r.pics, 4); } w.me.act('cheer', 2.4); if (r.mood === 'laugh') sfx.giggle(); else sfx.applause();
      for (const k of [-1, 1]) fx.burst([AT.x + k * 0.5, 1.1, 1.0], { n: 26, up: 3.2, out: 1, fall: 3.4, secs: 1.8, size: 0.07 }); store.earn(r.coins, r.stars); later(0.9, () => { sfx.coin(); if (on) set({ phase: 'done' }); });
    };
    if (baker) { let went = false; const go = (): void => { if (went) return; went = true; react(); }; baker.pace = 2.8; baker.go(p.grid, [-1.02, 0.72], go); later(4.5, go); } else later(0.6, react);
  };

  // ---------- treats ----------
  const warm = (): void => { const at: [number, number, number] = [-3.55, 1.3, -1.8]; fx.burst(at, { n: 12, up: 1.1, out: 0.5, fall: -0.2, secs: 1.6, size: 0.22, cols: ['#ffffff', '#fff3e4'] }); };
  p.on('oven', () => { sfx.ding(); fx.jump(p.built.props.get('oven'), 0.05); warm(); later(0.35, () => { sfx.steam(); fx.hold({ parts: ring(0.75) }, 9); }); if (baker) w.say(baker, ['s-croissant', 'heart']); });
  let n = 0; p.on('case', () => { const i = n++ % 4; baker?.act('hold', 1.5); sfx.pick(); later(0.4, () => { sfx.pop(); fx.hold(i === 0 ? { use: 'cupcake' } : i === 1 ? { parts: ring(0.75) } : i === 2 ? { parts: stack } : { use: 'cake', sc: 0.7 }, 9); }); });
};
const stack: Part[] = ['#ff9ec4', '#a5ecd4', '#cdb1ff'].flatMap((c, i): Part[] => [{ s: 'ball', d: [0.055, 0.022, 0.055], p: [0, i * 0.066, 0], c, n: 12 }, { s: 'cyl', d: [0.047, 0.014], p: [0, 0.038 + i * 0.066, 0], c: '#fff6ea', n: 12 }]);
/** Worn over the baker's clothes. */
const APRON: Part[] = [{ s: 'box', d: [0.24, 0.34, 0.02], p: [0, 0.5, 0.125], c: '#fff6fa', r: 0.02, e: [-6, 0, 0] }, { s: 'box', d: [0.12, 0.09, 0.02], p: [0, 0.6, 0.142], c: '#ff8fb8', r: 0.015, e: [-6, 0, 0] }];
export default code;
