import { perch } from '../game/holidays';
import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { store } from '../store';
import { buildProp, ITEMS } from '../view/build';
import { COLSETS } from '../view/shapes';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

export interface ShowState { id: string; col: number; trying: boolean }
export interface Showroom { get(): ShowState; sub(f: () => void): () => void; pick(id: string): void; color(i: number): void; buy(): boolean; sit(): void; stop(): void }
/** Where she stands on the shop floor, and the middle of the turning stage. */
const AT = new THREE.Vector3(-1.5, 0.12, 1.15); let last = 'clam-chair';

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const root = p.built.root; const join = cast(w, p); const stage = new THREE.Group(); stage.position.copy(AT); root.add(stage); let thing: THREE.Group | null = null; let low = new THREE.Vector3();
  const free = (): void => { thing?.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); thing?.removeFromParent(); thing = null; }; p.leave(() => { free(); w.hidePins(false); });
  let s: ShowState = { id: last, col: 0, trying: false }; const subs = new Set<() => void>(); const set = (n: Partial<ShowState>): void => { s = { ...s, ...n }; for (const f of subs) f(); }; let on = false; let turn = -0.5; let vel = 0; let grow = 1; let size = new THREE.Vector3(1, 1, 1);
  /** Put a thing on the stage, standing on its feet even if it normally hangs. */
  const show = (): void => { free(); const o = buildProp({ use: s.id, col: s.col }); const box = new THREE.Box3().setFromObject(o); low = new THREE.Vector3((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2); size = box.getSize(new THREE.Vector3()); const g = new THREE.Group(); o.position.set(-low.x, -low.y + (box.min.y < -0.05 ? 0.35 : 0), -low.z); g.add(o); stage.add(g); thing = g; grow = 0; if (on) look(); };
  const look = (): void => { const sit = s.trying && ITEMS[s.id]!.seats?.[0]?.pose !== 'lie'; const h = Math.max(size.y * 1.45, size.x * 1.25, sit ? 2.05 : 1.5); w.focus = { at: new THREE.Vector3(AT.x, AT.y + Math.max(sit ? 0.82 : 0.42, size.y * 0.52), AT.z), tall: h, wide: Math.max(1.7, Math.hypot(size.x, size.z) * 1.12), pitch: 15 }; };
  p.each((dt) => { grow = Math.min(1, grow + dt * 2.6); if (thing) { const e = 1 + Math.sin(grow * 8) * (1 - grow) * 0.22; thing.scale.set(2 - e, e, 2 - e).multiplyScalar(Math.min(1, 0.4 + grow * 2)); } vel *= Math.exp(-dt * 3); if (s.trying) turn += (0 - Math.atan2(Math.sin(turn), Math.cos(turn))) * Math.min(1, dt * 9); else turn += vel * dt + dt * (on ? 0.45 : 0.22); stage.rotation.y = turn; });
  const up = (): void => { if (!s.trying) return; set({ trying: false }); w.me.stand(); w.me.put([0.1, 1.7], -100); look(); };
  const ctl: Showroom = {
    get: () => s, sub: (f) => { subs.add(f); return () => { subs.delete(f); }; }, pick: (id) => { up(); last = id; set({ id, col: 0 }); show(); sfx.pop(); }, color: (col) => { set({ col }); show(); sfx.tap(); },
    buy: () => { const d = ITEMS[s.id]!; if (!store.buy(`item:${s.id}`, d.price!)) { sfx.nope(); return false; } sfx.coin(); sfx.ding(); fx.burst([AT.x, 0.8 + size.y * 0.5, AT.z + 0.3], { n: 34, up: 3, out: 1.4, secs: 1.5 }); if (thing) fx.jump(thing, 0.12); if (keeper) { keeper.act('cheer', 2); w.say(keeper, ['heart', 'home']); } if (!s.trying) w.me.act('cheer', 2); return true; },
    sit: () => { const it = ITEMS[s.id]!; const r = it.seats?.[0]; if (!r) return; const q = { ...r, p: perch(it, r) }; if (s.trying) { up(); return; } turn = 0; set({ trying: true }); look(); w.me.sit([AT.x + q.p[0] - low.x, AT.y + q.p[1] - low.y, AT.z + q.p[2] - low.z], q.ry ?? 0, q.pose); sfx.giggle(); if (thing) fx.jump(thing, 0.06); w.say(w.me, ['heart'], 1.8); },
    stop: () => { if (!on) return; up(); on = false; w.grab = null; w.focus = null; w.hidePins(false); },
  };
  show();
  p.on('shop', () => { on = true; w.hidePins(true); look(); w.me.put([0.1, 1.7], -100); w.sheet('showroom', ctl); w.grab = { down: () => true, drag: (_q, dx) => { if (s.trying) return; turn += dx * 0.012; vel = dx * 0.3; }, up: () => {}, tap: () => { const n = COLSETS[ITEMS[s.id]!.cols]?.length ?? 1; if (!s.trying && n > 1) ctl.color((s.col + 1) % n); else if (thing) fx.jump(thing, 0.08); return true; } }; });
  let keeper: Person | null = null; let guest: Person | null = null;
  void join({ skin: 12, hair: 11, hairCol: 2, fringe: 0, eyeCol: 1 }, { top: { id: 'puff-top', col: 1 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'ballet-flats', col: 0 }, jewelry: { id: 'hoop-earrings', col: 0 } }, [4.65, 1.35], -90, (q) => { keeper = q; });
  void join({ skin: 4, hair: 8, hairCol: 5, fringe: 3, eyeCol: 4 }, { top: { id: 'cozy-sweater', col: 1 }, bottom: { id: 'leggings', col: 0 }, shoes: { id: 'high-tops', col: 0 }, glasses: { id: 'round-shades', col: 0 } }, [0.82, -1.5], 160, (q) => { q.sit([0.8, 0.45, -2.35], -18); guest = q; });
  let chat = 1.2; let hello = false; p.each((dt) => { if (on || (chat -= dt) > 0) return; chat = 12 + Math.random() * 8; if (!hello && keeper) { hello = true; keeper.act('wave', 1.6); } else if (guest && Math.random() < 0.5) w.say(guest, ['s-sofa', 'heart']); else if (keeper) w.say(keeper, [['s-bed', 's-wow'], ['s-tag', 's-sofa'], ['heart', 'home']][Math.floor(Math.random() * 3)]!); });
};
export default code;
