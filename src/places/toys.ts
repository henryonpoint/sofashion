import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { someGuy } from '../game/guys';
import { FILL, NEW_PLUSH, PLUSH_COST, plushItem, plushOwn, STITCHES, surprise, type PlushPlan } from '../game/plush';
import { store } from '../store';
import { ITEMS } from '../view/build';
import { sendHome } from '../world/deliver';
import type { Person } from '../world/person';
import { Ctl, shopkit } from '../world/shopkit';
import type { PlaceCode } from '../world/world';

export interface PlushState { phase: 'design' | 'stuff' | 'sew' | 'done'; plan: PlushPlan; n: number; full: boolean }
export interface PlushCtl { s: Ctl<PlushState>; cost(): number; change(p: Partial<PlushPlan>): void; dice(): void; make(): boolean; tap(): void; again(): void; stop(): void }
/** The middle of the green mat on the table. */
const AT = new THREE.Vector3(0.12, 0.885, 0.57); const K = 1.15;

const code: PlaceCode = (w, p) => {
  const k = shopkit(w, p); const { fx, root } = k; let keeper: Person | null = null; const crowd: Person[] = [];
  const s = new Ctl<PlushState>({ phase: 'design', plan: { ...NEW_PLUSH }, n: 0, full: false }); const stand = new THREE.Group(); stand.position.copy(AT); root.add(stand); let toy: THREE.Group | null = null; let turn = -0.35; let vel = 0; let fat = 1; let wob = 0; let pop = 1; let heart: THREE.Group | null = null; let fall = 0; const thread: THREE.Group[] = [];
  const show = (): void => { k.drop(toy); toy = k.make({ use: plushItem(s.get().plan), own: plushOwn(s.get().plan) }, stand); pop = 0; }; const clear = (): void => { k.drop(toy); toy = null; k.drop(heart); heart = null; for (const o of thread.splice(0)) k.drop(o); };
  // The funnel that blows the fluff in, and the needle.
  const funnel = k.make([{ s: 'cyl', d: [0.09, 0.09, 0.15], p: [0, 0, 0], c: '#ffc94d', n: 20 }, { s: 'cyl', d: [0.03, 0.12, 0.05], p: [0, -0.11, 0], c: '#ffc94d', n: 14 }, { s: 'tube', d: [0.045], pts: [[0, 0.08, 0], [0.05, 0.4, -0.1], [0.6, 0.62, -0.6], [1.6, 0.3, -1.4], [2.3, 0.05, -2.0]], c: '#fff0dc', n: 16 }]); funnel.position.set(AT.x, AT.y + 2.2, AT.z); funnel.visible = false;
  const needle = k.make([{ s: 'cone', d: [0.009, 0.17], p: [0, 0, 0], c: '#dcd8ea', n: 8, e: [180, 0, 0] }, { s: 'torus', d: [0.011, 0.004], p: [0, 0.18, 0], c: '#dcd8ea', n: 10 }]); needle.visible = false; let poke = 0;
  p.each((dt, t) => {
    const { phase, n } = s.get(); vel *= Math.exp(-dt * 3); if (phase === 'design') turn += vel * dt; else turn += (0 - turn) * (1 - Math.exp(-dt * 6)); stand.rotation.y = turn; pop = Math.min(1, pop + dt * 3);
    const want = phase === 'stuff' ? 0.28 + 0.72 * n / FILL : 1; fat += (want - fat) * (1 - Math.exp(-dt * 8)); wob *= Math.exp(-dt * 4.5); const j = Math.sin(t * 24) * wob; const e = 1 + Math.sin(pop * 7) * (1 - pop) * 0.3; if (toy) toy.scale.set(K * (2 - e) * (1 - j + (1 - fat) * 0.18), K * e * fat * (1 + j), K * (2 - e) * (1 - j + (1 - fat) * 0.1));
    const h = ITEMS[plushItem(s.get().plan)]!.size[1] * K; funnel.visible = phase === 'stuff' && on(); funnel.position.y += ((funnel.visible ? AT.y + h + 0.24 + wob * 0.3 : AT.y + 2.2) - funnel.position.y) * (1 - Math.exp(-dt * 6));
    if (heart) { fall += dt; heart.position.y = AT.y + h + 0.5 - fall * fall * 2.4; heart.rotation.y = t * 4; if (heart.position.y < AT.y + h * 0.55) { k.drop(heart); heart = null; wob = 0.14; sfx.pop(); fx.burst([AT.x, AT.y + h * 0.7, AT.z + 0.1], { n: 14, up: 1.4, out: 0.8, cols: ['#ff5a92', '#ffc4d9'], size: 0.07 }); } }
    needle.visible = phase === 'sew' && on() && n < STITCHES; if (needle.visible) { poke *= Math.exp(-dt * 7); const [x, y, z] = seam(n); needle.position.set(AT.x + x + 0.02, AT.y + y - 0.02, AT.z + z + 0.05 + Math.sin(t * 3) * 0.012 - poke * 0.09); needle.rotation.set(-0.9, 0, -0.5); }
    if (on() && phase !== 'done') w.me.doll.pose = phase === 'design' ? 'idle' : 'work';
  });
  const on = (): boolean => k.busy() === 'make';
  /** Where the stitches go: a line down the middle of its front. */
  const seam = (i: number): [number, number, number] => { const id = s.get().plan.shape; const z = { bear: 0.13, bunny: 0.115, cat: 0.12, whale: 0.158, duck: 0.17 }[id] * K; return [0, (0.215 - i * 0.032) * K * (id === 'whale' || id === 'duck' ? 0.8 : 1), z - Math.abs(i - 2) * 0.006]; };
  const near = (): void => { w.me.put([AT.x - 0.4, -0.35], 12); w.focus = { at: new THREE.Vector3(AT.x, 1.2, AT.z), tall: 1.35, wide: 1.1, pitch: 16 }; };
  const cost = (): number => (store.get().free || !store.get().done.includes('toys:first') ? 0 : PLUSH_COST);
  const finish = (): void => {
    const { plan } = s.get(); s.set({ phase: 'done' }); sfx.star(); wob = 0.12; fx.burst([AT.x, 1.5, AT.z], { n: 40, up: 3, out: 1.5, secs: 1.7 });
    k.later(0.7, () => { if (!on()) return; clear(); w.me.put([AT.x - 0.05, 1.45], 0); w.focus = { at: new THREE.Vector3(AT.x, 1.05, 1.45), tall: 1.95, wide: 1.5, pitch: 9, ease: 4 }; hug(plan); });
    void sendHome(plushItem(plan), 0, plushOwn(plan)).then((ok) => { if (!ok) s.set({ full: true }); });
    if (keeper) { keeper.act('cheer', 2.2); w.say(keeper, ['s-hug', 'heart']); } crowd.forEach((q, i) => k.later(0.6 + i * 0.4, () => w.say(q, ['s-wow'])));
  };
  const hug = (plan: PlushPlan): void => { fx.hold({ use: plushItem(plan), own: plushOwn(plan), sc: 0.95 }, 60, false); w.me.act('hold', 5); w.say(w.me, ['heart']); sfx.giggle(); };
  const ctl: PlushCtl = {
    s, cost, change: (q) => { s.set({ plan: { ...s.get().plan, ...q } }); show(); sfx.pop(); }, dice: () => { s.set({ plan: surprise() }); show(); vel = 9; sfx.shuffle(); },
    make: () => { const c = cost(); if (c && store.get().coins < c) { sfx.nope(); return false; } if (c) store.set({ coins: store.get().coins - c }); store.once('toys:first'); sfx.coin(); sfx.snip(); turn = Math.atan2(Math.sin(turn), Math.cos(turn)); fat = 0.9; s.set({ phase: 'stuff', n: 0, full: false }); fx.burst([AT.x, 1.1, AT.z], { n: 16, up: 1.5, out: 1, size: 0.06, cols: [s.get().plan.body, s.get().plan.detail] }); w.focus = { at: new THREE.Vector3(AT.x, 1.26, AT.z), tall: 1.3, wide: 1.0, pitch: 16, ease: 3 }; return true; },
    tap: () => {
      const { phase, n } = s.get(); const h = ITEMS[plushItem(s.get().plan)]!.size[1] * K;
      if (phase === 'stuff' && n < FILL) { s.set({ n: n + 1 }); wob = 0.16; tone(200 + n * 60, 320 + n * 80, 0.16, 0.08, 'sine'); sfx.whoosh(); fx.burst([AT.x, AT.y + h + 0.1, AT.z], { n: 14, up: 0.7, out: 0.55, fall: 2.4, size: 0.12, secs: 0.8, cols: ['#ffffff', '#fff3e4'] }); if (n + 1 === FILL) k.later(0.4, () => { if (s.get().phase !== 'stuff') return; heart = k.make([{ s: 'flat', d: [0.13, 0.12, 0.05], p: [0, 0, 0], shape: 'heart', c: '#ff3f7f', n: 6 }]); fall = 0; heart.position.set(AT.x, AT.y + h + 0.5, AT.z + 0.06); sfx.sparkle(); s.set({ phase: 'sew', n: 0 }); }); }
      else if (phase === 'sew' && n < STITCHES) { poke = 1; const [x, y, z] = seam(n); const o = k.make([{ s: 'box', d: [0.05, 0.011, 0.011], p: [0, 0, 0], c: s.get().plan.accent, r: 0.004, e: [0, 0, n % 2 ? 24 : -24] }], stand); o.position.set(x, y, z); thread.push(o); s.set({ n: n + 1 }); sfx.zip(); tone(520 + n * 70, 640 + n * 70, 0.09, 0.05, 'triangle'); fx.jump(p.built.props.get('sewer'), 0.08); if (n + 1 === STITCHES) k.later(0.45, finish); }
    },
    again: () => { fx.drop(); s.set({ phase: 'design', n: 0, plan: surprise() }); show(); near(); }, stop: () => { if (!k.end('make')) return; const { phase, plan } = s.get(); if (phase === 'stuff' || phase === 'sew') { void sendHome(plushItem(plan), 0, plushOwn(plan)); hug(plan); } clear(); s.set({ phase: 'design', n: 0 }); },
  };
  p.on('make', () => { k.begin('make'); s.set({ phase: 'design', n: 0 }); show(); near(); w.sheet('toys', ctl); w.grab = { down: () => true, up: () => {}, drag: (_q, dx) => { if (s.get().phase !== 'design') return; turn += dx * 0.012; vel = dx * 0.35; }, tap: () => { if (s.get().phase === 'design') { wob = 0.12; sfx.pop(); } else ctl.tap(); return true; } }; });

  // ---------- things that answer ----------
  const shelf = [['toy0', 'toy1', 'toy2'], ['toy3', 'toy4', 'toy5'], ['toy6', 'toy7', 'toy8']]; let which = 0; let away: THREE.Object3D | null = null; const back = (): void => { if (away) away.visible = true; away = null; }; const toysHere = ['bear-bow', 'bunny', 'whale-crown', 'duck-scarf', 'cat', 'bunny-crown', 'whale', 'bear-scarf', 'cat-bow']; const cols = [1, 0, 2, 0, 3, 4, 5, 3, 1];
  p.on('hug', (q) => { back(); const l = shelf[+q.id.slice(-1)]!; const id = l[which++ % 3]!; const i = +id.slice(-1); away = p.built.props.get(id) ?? null; if (away) { fx.burst(away.position, { n: 8, up: 1, out: 0.5, size: 0.06 }); away.visible = false; } fx.hold({ use: `own-plush-${toysHere[i]}`, col: cols[i]!, sc: 0.95 }, 14, false); w.me.faceAngle(10); w.say(w.me, ['heart'], 1.6); sfx.giggle(); const mine = away; k.later(14, () => { if (away === mine) back(); }); });
  let tw = 0; p.on('mobile', () => { tw = 1; [523, 659, 784, 1047, 784].forEach((f, i) => tone(f, f, 0.9, 0.05, 'sine', i * 0.18)); fx.burst([0, 2.4, 0.35], { n: 20, up: 0.6, out: 1.1, fall: 1.2, secs: 1.8, size: 0.06, cols: ['#fff3c4', '#ffd95e', '#f0b6c2'] }); }); p.each((dt) => { tw *= Math.exp(-dt * 0.5); const o = p.built.props.get('mobile'); if (o) o.rotation.y += dt * (0.18 + tw * 3.2); });
  let puffs = 0; p.on('fluff', () => { fx.jump(p.built.props.get('fluff'), 0.07); sfx.whoosh(); tone(120, 260, 0.6, 0.09, 'triangle'); for (let i = 0; i < 3; i++) k.later(i * 0.18, () => fx.burst([2.3 + i * 0.1, 1.0, -1.8], { n: 14, up: 2.2, out: 1.2, fall: 1.4, secs: 2, size: 0.17, cols: ['#ffffff', '#fff3e4', '#ffeaf2'] })); w.me.act('laugh', 1.6); if (++puffs === 4) fx.secret('toys-snow', [2.4, 1.7, -1.8]); });
  p.on('rolls', () => { fx.jump(p.built.props.get('rolls'), 0.03); sfx.shuffle(); fx.burst([1.05, 1.5, -2.3], { n: 24, up: 1.8, out: 1.2, size: 0.1, cols: ['#f0b6c2', '#e08a6a', '#a9bf9c', '#c9b6e6', '#ecc04f'] }); if (keeper) w.say(keeper, ['s-mx-fabric', 'heart']); });
  p.on('sewer', () => { for (let i = 0; i < 7; i++) tone(190, 150, 0.04, 0.09, 'square', i * 0.07); let n = 0; const go = (): void => { fx.jump(p.built.props.get('sewer'), 0.06); if (++n < 3) k.later(0.2, go); }; go(); });
  p.on('ribbon', () => { sfx.snip(); w.me.act('hold', 1.2); fx.burst([4.3, 1.3, 0.5], { n: 26, up: 2.4, out: 1.1, size: 0.08 }); k.later(0.3, () => sfx.sparkle()); if (keeper) w.say(keeper, ['s-bow']); });

  // ---------- people ----------
  void k.join({ skin: 3, hair: 11, hairCol: 7, fringe: 2, eyeCol: 2, freckles: 1 }, { top: { id: 'puff-top', col: 0 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'ballet-flats', col: 0 }, glasses: { id: 'round-shades', col: 0 } }, [3.3, 0.35], -60, (q) => { keeper = q; k.later(0.9, () => { q.act('wave', 1.6); w.say(q, ['s-mx-bear', 'heart']); }); });
  const guy = someGuy(store.get().season); void k.join(guy.look, guy.outfit, [-1.95, -1.55], 150, (q) => { crowd.push(q); });
  let chat = 8; p.each((dt) => { if (k.busy() || (chat -= dt) > 0) return; chat = 10 + Math.random() * 8; const q = crowd[0]; if (q) { q.act('hold', 2); w.say(q, [['s-hug', 's-wow'], ['s-mx-bear', 'gift'], ['heart']][Math.floor(Math.random() * 3)]!); } });
};
export default code;
