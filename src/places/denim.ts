import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx, tone } from '../audio/sfx';
import { COST, mixed, priceOf, recut, slotOf, startOf } from '../game/denim';
import { MAX_DESIGNS, shapeOf, toGarment, type Draft } from '../game/design';
import { someGuy } from '../game/guys';
import { garment, type Garment, type Slot } from '../game/outfit';
import type { Part } from '../game/types';
import { store } from '../store';
import { sew, wearMat } from '../view/wear';
import { drawWith } from '../view/wearpic';
import type { Person } from '../world/person';
import { Ctl, shopkit } from '../world/shopkit';
import type { PlaceCode } from '../world/world';

export interface DenimState { phase: 'work' | 'done'; d: Draft; full: boolean }
export interface DenimCtl { s: Ctl<DenimState>; cost(): number; change(p: Partial<Draft>, how: 'swap' | 'dye' | 'print' | 'press'): void; wear(): boolean; again(): void; stop(): void }
const TRY = 'own:try'; const VAT = { x: 0, z: 0.4, top: 0.6 }; const UP = 2.06; const K = 1.12;
type How = 'swap' | 'dye' | 'print' | 'press';

const code: PlaceCode = (w, p) => {
  const k = shopkit(w, p); const { fx, root } = k; let keeper: Person | null = null; const crowd: Person[] = [];
  // ---------- the hoist: what hangs there is the real thing she will wear ----------
  const s = new Ctl<DenimState>({ phase: 'work', d: startOf('boxy-tee'), full: false }); const mat = wearMat(true); const bones = mat.uniforms.bones!.value as Float32Array; for (let i = 0; i < bones.length / 12; i++) bones[i * 12] = bones[i * 12 + 5] = bones[i * 12 + 10] = 1; p.leave(() => { mat.dispose(); garment.delete(TRY); });
  const hook = new THREE.Group(); hook.position.set(VAT.x, UP, VAT.z); root.add(hook); hook.visible = false; const cloth = new THREE.Mesh(new THREE.BufferGeometry(), mat); cloth.frustumCulled = false; k.keep(cloth, hook); k.make([{ s: 'tube', d: [0.011], pts: [[-0.2, -0.05, 0], [0, 0.05, 0], [0.2, -0.05, 0]], p: [0, 0, 0], c: '#ffd33d', n: 10 }, { s: 'cyl', d: [0.007, 1.2], p: [0, 0.05, 0], c: '#26375f', n: 6 }], hook);
  const water = (c: string): THREE.Group => k.make([{ s: 'cyl', d: [0.535, 0.02], p: [VAT.x, 0.588, VAT.z], c, n: 34, f: 'gloss' }]); let vat = water('#3f5f9a'); let tint = '#3f5f9a'; let gone = false; p.leave(() => { gone = true; });
  /** The arms of what hangs there are down, as they are on her while she waits. */
  const pose = (): void => { w.me.doll.group.traverse((o) => { if (o instanceof THREE.Mesh && o.material instanceof THREE.ShaderMaterial && o.material.uniforms.bones) bones.set(o.material.uniforms.bones.value as Float32Array); }); };
  let turn = 0; let len = 0.6; const hang = async (d: Draft): Promise<void> => {
    const mine = ++turn; const id = TRY; garment.set(id, toGarment({ ...d, id, name: '' })); const { geo } = await sew({ [slotOf(d.cut)]: { id, col: 0 } }, store.me.look, { alone: true }); if (gone || mine !== turn) { geo.dispose(); return; }
    cloth.geometry.dispose(); cloth.geometry = geo; geo.computeBoundingBox(); const b = geo.boundingBox!; len = (b.max.y - b.min.y) * K; cloth.scale.setScalar(K); cloth.position.set(0, -b.max.y * K - (slotOf(d.cut) === 'bottom' ? 0.07 : 0), 0); hook.visible = k.busy() === 'make' && s.get().phase === 'work';
  };
  let job: { how: How; t: number; d: Draft; hit: boolean } | null = null; let next: { how: How; d: Draft } | null = null; const frame = k.make([{ s: 'box', d: [1.05, 0.05, 0.05], p: [0, 0, 0], c: '#ff7a45', r: 0.015 }, { s: 'box', d: [0.98, 0.012, 0.055], p: [0, -0.02, 0], c: '#8fdcc6' }]); frame.visible = false;
  const press = k.make([{ s: 'cyl', d: [0.13, 0.05], p: [0, 0, 0], c: '#26375f', n: 24, e: [90, 0, 0] }, { s: 'cyl', d: [0.1, 0.02], p: [0, 0, 0.03], c: '#ffd33d', n: 24, e: [90, 0, 0] }, { s: 'cyl', d: [0.025, 0.2], p: [0, -0.04, 0.12], c: '#ff7a45', n: 12, e: [90, 0, 0] }]); press.visible = false;
  const begin = (how: How, d: Draft): void => { if (job) { next = { how, d }; return; } job = { how, t: 0, d, hit: false }; if (how === 'dye') tone(300, 160, 0.4, 0.05, 'triangle'); if (how === 'print') sfx.zip(); if (how === 'press') sfx.whoosh(); if (how === 'swap') sfx.shuffle(); };
  p.each((dt, t) => {
    let y = UP + Math.sin(t * 1.4) * 0.008; let sx = 1; frame.visible = press.visible = false;
    if (job) {
      const j = job; j.t += dt / (j.how === 'dye' ? 1.15 : j.how === 'print' ? 0.75 : 0.6); const u = Math.min(1, j.t); const half = 1 - Math.abs(u * 2 - 1); const e = half * half * (3 - 2 * half); const z = VAT.z + 0.24;
      if (j.how === 'dye') y -= e * Math.min(UP - VAT.top + 0.02, len + 0.85); else if (j.how === 'swap') sx = Math.max(0.02, 1 - e); else if (j.how === 'print') { frame.visible = true; frame.position.set(VAT.x, UP + 0.05 - (u < 0.5 ? u * 2 : 2 - u * 2) * (len + 0.1), z); } else { press.visible = true; press.position.set(VAT.x, UP - 0.32, VAT.z + 0.62 - e * 0.42); }
      if (!j.hit && u >= 0.5) { j.hit = true; void hang(j.d); if (j.how === 'dye') { sfx.splash(); k.drop(vat); tint = j.d.a; vat = water(tint); fx.burst([VAT.x, 0.7, VAT.z], { n: 30, up: 2.6, out: 1.3, size: 0.09, cols: [tint, '#ffffff', tint] }); } else if (j.how === 'press') { sfx.steam(); fx.burst([VAT.x, UP - 0.3, VAT.z + 0.25], { n: 16, up: 1, out: 0.8, fall: 0.3, size: 0.13, secs: 1, cols: ['#ffffff', '#f4efff'] }); } else if (j.how === 'print') fx.burst([VAT.x, UP - 0.4, VAT.z + 0.25], { n: 14, up: 0.8, out: 0.8, size: 0.05, cols: [j.d.b, '#ffd33d'] }); else sfx.pop(); }
      if (j.how === 'dye' && u > 0.55 && Math.random() < dt * 22) fx.burst([VAT.x + (Math.random() - 0.5) * 0.4, y - len, VAT.z], { n: 1, up: 0, out: 0.05, fall: 5, size: 0.05, secs: 0.5, cols: [tint] });
      if (j.t >= 1) { job = null; if (next) { const n = next; next = null; begin(n.how, n.d); } }
      if (w.me.doll.pose === 'idle' && k.busy()) w.me.act('work', 0.5);
    }
    hook.position.y = y; hook.scale.x = sx; hook.rotation.y = Math.sin(t * 0.8) * 0.16 + spin; spin *= Math.exp(-dt * 1.1);
  });
  let spin = 0; const has = (g: Garment): boolean => store.has(g.id, g.price); const first = (): boolean => !store.get().done.includes('denim:first'); const near = (): void => { w.me.put([-0.86, 0.86], 38); w.focus = { at: new THREE.Vector3(-0.3, 1.36, VAT.z), tall: 2.0, wide: 1.55, pitch: 9 }; };
  const ctl: DenimCtl = {
    s, cost: () => (store.get().free ? 0 : priceOf(s.get().d.cut, first(), has)), change: (q, how) => { const d = q.cut ? recut(s.get().d, q.cut) : mixed(s.get().d, q); s.set({ d }); begin(how, d); },
    wear: () => {
      const { d } = s.get(); if (store.get().designs.length >= MAX_DESIGNS) { s.set({ full: true }); sfx.nope(); return false; } const c = ctl.cost(); if (store.get().coins < c) { sfx.nope(); return false; } const made = store.design(d); if (!made) { sfx.nope(); return false; }
      const base = shapeOf(d.cut)!; if (!has(base)) store.buy(base.id, base.price); const rest = store.get().free || first() ? 0 : COST; if (rest) store.set({ coins: store.get().coins - rest }); store.once('denim:first'); const slot: Slot = slotOf(d.cut); if (slot === 'bottom' && store.me.outfit.dress) store.dress('dress', null); store.dress(slot, { id: made.id, col: 0 }); void w.dress();
      s.set({ phase: 'done' }); hook.visible = false; job = next = null; sfx.sparkle(); sfx.coin(); w.me.put([0, 1.5], 0); w.focus = { at: new THREE.Vector3(0, 0.95, 1.5), tall: 2.15, wide: 1.4, pitch: 7, ease: 5 }; fx.burst([0, 1.5, 1.5], { n: 40, up: 3, out: 1.6, secs: 1.8 }); w.me.act('model', 4); k.later(0.5, () => sfx.applause()); for (const q of [keeper, ...crowd]) if (q) { q.act('cheer', 2.2); w.say(q, ['s-wow', 'heart']); } return true;
    },
    again: () => { s.set({ phase: 'work', full: false }); near(); void hang(s.get().d); }, stop: () => { if (!k.end('make')) return; hook.visible = false; job = next = null; s.set({ phase: 'work', full: false }); },
  };
  p.on('make', () => { drawWith(w.stage.renderer); k.begin('make'); near(); w.me.doll.pose = 'idle'; k.later(0.35, pose); s.set({ phase: 'work' }); void hang(s.get().d); w.sheet('denim', ctl); w.grab = { down: () => true, up: () => {}, drag: (_q, dx) => { spin += dx * 0.012; }, tap: () => { spin += 1.2; sfx.whoosh(); return true; } }; });

  // ---------- racks, mirror, paint, board, music ----------
  p.on('rack', (q) => w.sheet('shop', { slot: ({ jackets: 'coat', jeans: 'bottom', shoes: 'shoes' } as Record<string, Slot>)[q.id]! }));
  p.on('mirror', () => { w.me.act('model', 3.2); sfx.sparkle(); fx.burst([1.62, 1.6, -2.6], { n: 18, up: 1.4, out: 1, cols: ['#fff3cf', '#ffd33d', '#ffffff'] }); const q = keeper ?? crowd[0]; if (q) k.later(0.8, () => w.say(q, ['s-wow', 'heart'])); });
  const cols = ['#ff7a45', '#8fdcc6', '#ffd33d', '#ef6a8f', '#3f5f9a', '#8a6fc0']; const marks: THREE.Group[] = []; let shots = 0;
  p.on('paint', () => {
    const n = shots++; const c = cols[n % cols.length]!; w.me.act('work', 0.9); tone(2600, 1900, 0.5, 0.03, 'sawtooth'); sfx.steam(); const x = 2.96 + [-0.32, 0.3, 0, -0.35, 0.36, 0.02, -0.1, 0.2][n % 8]!; const y = [1.95, 1.7, 1.35, 1.1, 2.1, 2.2, 0.85, 1.0][n % 8]!; fx.burst([x, y, -2.95], { n: 22, up: 0.6, out: 0.8, fall: 1, size: 0.07, cols: [c] });
    k.later(0.35, () => { const shape = (['heart', 'star', 'cloud', 'moon', 'bow'] as const)[n % 5]!; const r = n % 3 === 2 ? 0.52 : 0.4; const parts: Part[] = [{ s: 'flat', d: [r * 1.18, r * 1.12, 0.004], p: [0, 0, 0], shape, c: '#26375f', n: 7 }, { s: 'flat', d: [r, r * 0.95, 0.006], p: [0, 0, 0.002], shape, c, n: 7 }, ...[-0.12, 0.05, 0.14].map((d, i): Part => ({ s: 'cap', d: [0.012, 0.1 + i * 0.03], p: [d * r * 2, -r * 0.62 - i * 0.02, 0.003], c, n: 6 }))]; const g = k.make(parts); g.position.set(x, y, -3.035 + (n % 8) * 0.003); g.rotation.z = (n % 3 - 1) * 0.22; marks.push(g); if (marks.length > 8) k.drop(marks.shift()); });
    if (shots === 6) fx.secret('denim-mural', [2.96, 1.7, -2.8]);
  });
  let roll = 0; p.on('skate', () => { if (roll > 0) return; roll = 1; tone(90, 170, 0.7, 0.08, 'sawtooth'); k.later(0.7, () => { sfx.whoosh(); }); k.later(1.45, () => { tone(120, 70, 0.12, 0.14, 'square'); w.me.act('cheer', 1.4); if (crowd[0]) w.say(crowd[0], ['s-wow', 's-mx-board']); }); });
  p.each((dt) => { const o = p.built.props.get('board'); if (!o || roll <= 0) return; roll = Math.max(0, roll - dt * 0.62); const u = 1 - roll; const up = Math.sin(Math.min(1, u) * Math.PI); o.position.set(-3.75, 0.07 + up * up * 0.72 + (u > 0.35 && u < 0.65 ? Math.sin((u - 0.35) / 0.3 * Math.PI) * 0.35 : 0), 1.2 - up * 1.1); o.rotation.set(-up * 0.75, u > 0.35 && u < 0.65 ? (u - 0.35) / 0.3 * Math.PI * 2 : 0, 0); if (!roll) o.rotation.set(0, 0, 0); });
  let song = 2; let beat = 0; p.on('boom', () => { song = song % 5 + 1; music.tune(song); beat = 1; sfx.tap(); w.me.act('dance', 6); fx.burst([4.2, 1.2, 0.1], { n: 16, up: 1.6, out: 0.8, cols }); for (const q of crowd) q.act('dance', 6); });
  p.each((dt, t) => { const o = p.built.props.get('boom'); if (!o) return; beat *= Math.exp(-dt * 0.12); o.scale.y = 1 + Math.abs(Math.sin(t * 6.4)) * 0.05 * beat; }); p.leave(() => music.tune(0));

  // ---------- people ----------
  void k.join({ skin: 8, hair: 5, hairCol: 2, fringe: 0, eyeCol: 1 }, { top: { id: 'band-tee', col: 1 }, bottom: { id: 'cargo-trousers', col: 0 }, shoes: { id: 'skate-shoes', col: 0 }, jewelry: { id: 'hoop-earrings', col: 0 } }, [2.15, 0.55], -40, (q) => { keeper = q; k.later(0.9, () => { q.act('wave', 1.6); w.say(q, ['s-mx-jeans', 'heart']); }); });
  const guy = someGuy(store.get().season); void k.join(guy.look, guy.outfit, [-2.55, -0.35], 40, (q) => { crowd.push(q); });
  let chat = 8; p.each((dt) => { if (k.busy() || (chat -= dt) > 0) return; chat = 10 + Math.random() * 8; const q = crowd[0]; if (q) w.say(q, [['s-mx-sneaker', 's-wow'], ['s-mx-jeans', 'heart'], ['s-notes']][Math.floor(Math.random() * 3)]!); });
};
export default code;
