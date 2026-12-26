import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { addStem, EMPTY, inSeason, makeOrder, pay, stem, undoStem, vaseColors, type Bouquet, type Order } from '../game/bouquet';
import { someGuy } from '../game/guys';
import type { Part, Season, Vec3 } from '../game/types';
import { store } from '../store';
import { bloom, bouquetParts, paperParts, ribbonParts, stemParts } from '../view/bouquet';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import { sendHome } from '../world/parcel';
import type { Person } from '../world/person';
import { takeaway } from '../world/stairs';
import type { PlaceCode } from '../world/world';
import { Bits, Ctl } from '../world/xcity';

/** What the bouquet panel sees and can do. */
export interface FlowerState { b: Bouquet; phase: 'make' | 'done'; order: Order | null; won: { coins: number; stars: number } | null }
export interface FlowerCtl { get(): FlowerState; sub(f: () => void): () => void; add(id: string): void; undo(): void; paper(i: number): void; ribbon(i: number): void; done(): void; again(): void; end(how: 'take' | 'give' | 'home'): void; stop(): void }
const TABLE = new THREE.Vector3(-0.83, 0.8, 1.37); const SPOT: [number, number] = [-1.42, 0.62];
const APRON: Part[] = [{ s: 'box', d: [0.24, 0.36, 0.02], p: [0, 0.48, 0.125], c: '#4f8f86', r: 0.02, e: [-6, 0, 0] }, { s: 'flat', d: [0.09, 0.09, 0.012], p: [0, 0.7, 0.142], c: '#ffc0cf', shape: 'flower', n: 2 }, { s: 'box', d: [0.14, 0.09, 0.02], p: [0, 0.54, 0.145], c: '#3f7a6d', r: 0.015, e: [-6, 0, 0] }];
/** What stands in the buckets and hangs from the baskets now. */
const NOW: Record<Season, string> = { spring: '#ff8fb8 #ffd447 #b48cf0 #ffffff #ff7f9f #fff1b0 #d9a6ff', summer: '#ff9d8a #ffc62e #8fb0ff #ffffff #e0344f #b48cf0 #ffc0cf', autumn: '#e8743b #f5b832 #a35fc0 #fff1d6 #c8433f #f0954a #d98aa8', winter: '#d8283f #ffffff #8fb7e8 #f4e9ff #b5202f #ffffff #ffc0cf' };
/** A bucketful: leaves, then blooms of one color in one of four shapes. */
function bunch(x: number, y: number, z: number, c: string, kind: number, leaf = 'leaf', k = 1): Part[] {
  const one = (d: number[], p: Vec3, col: string, n: number, more: Partial<Part> = {}): Part => ({ s: 'ball', d: d.map((q) => q * k), p, c: col, n, g: 'sway', ...more }); const out = [one([0.17, 0.15, 0.15], [x, y - 0.02 * k, z], leaf, 8)];
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4; const q = 0.074 * Math.sqrt(i + 0.3) * k; const X = x + Math.cos(a) * q; const Z = z + Math.sin(a) * q * 0.9 + 0.02; const Y = y + (0.27 - 0.021 * i) * k;
    if (kind === 0) out.push(one([0.066, 0.06, 0.066], [X, Y - 0.05 * k, Z], c, 7)); else if (kind === 1) out.push(one([0.17, 0.17, 0.03], [X, Y, Z + 0.03], c, 1, { s: 'flat', shape: 'flower', e: [-38, 0, i * 40] }), one([0.03, 0.03, 0.03], [X, Y - 0.005, Z + 0.045], c === '#ffc62e' ? '#7a4a2a' : '#ffc62e', 6));
    else if (kind === 2) for (let j = 0; j < 4; j++) out.push(one([0.03, 0.036, 0.03], [X * 0.9 + x * 0.1, Y + (j * 0.055 - 0.12) * k, Z], c, 5)); else out.push(one([0.05, 0.12], [X, Y - 0.06 * k, Z], c, 6, { s: 'cone' }), one([0.05, 0.05, 0.05], [X, Y - 0.09 * k, Z], c, 7));
  }
  return out;
}
const HANG = [[-2.95, 2.6, -1.1], [-1.6, 2.95, -0.5], [0.35, 2.85, -0.7], [1.35, 2.5, -1.35], [-3.2, 2.55, 1.4], [3.9, 2.55, 0.4]] as const;
function seasonal(l: string[]): Part[] {
  const c = (i: number): string => l[i % 7]!; const dot = (x: number, y: number, z: number, i: number): Part => ({ s: 'ball', d: [0.055, 0.05, 0.055], p: [x, y, z], c: c(i), n: 6, g: 'sway' }); const X = -0.55;
  return [...([[0.605, -1.72], [0.925, -2.14], [1.245, -2.56]] as const).flatMap(([y, z], j) => Array.from({ length: 6 }, (_, i) => bunch(X - 1.68 + (i + 0.5 * (j % 2)) * 0.611, y, z, c(i * 2 + j * 3), (i + j * 2) % 4, ['leaf', 'leafd', 'tree'][(i + j) % 3])).flat()), ...bunch(3.68, 0.35, 0.35, c(0), 1, 'leaf', 1.25), ...bunch(4.1, 0.31, 0.47, c(2), 0, 'leaf', 1.1),
    ...HANG.flatMap(([x, y, z], i) => Array.from({ length: 9 }, (_, k) => dot(x + Math.cos(k * 0.7 + 0.2) * 0.24, y + 0.03 + 0.1 * (k % 2), z + Math.sin(k * 0.7 + 0.2) * 0.24, i * 2))), ...Array.from({ length: 15 }, (_, i) => { const a = ((i + 0.5) / 15) * Math.PI; return dot(X + Math.cos(a) * 2.34, 2.5 + Math.sin(a) * 1.5, -2.96, i % 3); })];
}
let grown = 0; // How far the seedlings are, kept while the game is open.

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const bits = new Bits(p); const root = p.built.root; const join = cast(w, p); const season = store.get().season; const stems = inSeason(season); let here = true; p.leave(() => { here = false; w.hidePins(false); });
  const cols = stems.filter((s) => !s.green).map((s) => s.c); const petals = (at: THREE.Vector3 | [number, number, number], n = 16): void => fx.burst(at, { cols, n, up: 1.2, out: 0.9, fall: 1.5, secs: 1.8, size: 0.06 });

  bits.make(seasonal(NOW[season].split(' ')));

  // ---------- the order: a picture made of flowers on the board ----------
  let order = makeOrder(season); let pic: THREE.Group | null = null; const board = p.built.props.get('board')!;
  const shift = (l: Part[], x: number, y: number, z: number): Part[] => l.map((q) => ({ ...q, p: [(q.p?.[0] ?? 0) + x, (q.p?.[1] ?? 0) + y, (q.p?.[2] ?? 0) + z] }));
  const showOrder = (): void => { bits.drop(pic); pic = bits.make(order.want.flatMap(([id, n], i) => Array.from({ length: n }, (_, k) => shift(bloom(stem(id)), -0.24 + i * 0.24 + (k % 2) * 0.03, 0.5 - k * 0.16, 0.08)).flat()), board); bits.pop(pic); };
  showOrder();

  // ---------- the bouquet on the table ----------
  const bunch = new THREE.Group(); bunch.position.copy(TABLE); root.add(bunch); const c = new Ctl<FlowerState>({ b: EMPTY, phase: 'make', order: null, won: null }); let on = false; let turn = 0; let spin = 0;
  let all: THREE.Group | null = null; let last: THREE.Group | null = null; let wrap: THREE.Group | null = null; let bow: THREE.Group | null = null; let fly = 0;
  const clear = (): void => { all = bits.drop(all); last = bits.drop(last); wrap = bits.drop(wrap); bow = bits.drop(bow); };
  // The newest stem glides in on its own; the others are one piece.
  const draw = (fresh: boolean): void => { const l = c.get().b.stems; all = bits.drop(all); last = bits.drop(last); const k = fresh ? l.length - 1 : l.length; if (k > 0) all = bits.make(l.slice(0, k).flatMap(stemParts), bunch); if (fresh) { last = bits.make(stemParts(l[k]!, k), bunch); fly = 1; } };
  p.each((dt, t) => {
    if (last && fly > 0) { fly = Math.max(0, fly - dt * 3); const k = fly * fly; last.position.set(-0.5 * k, 0.55 * k, 0.1 * k); last.rotation.z = k * 0.8; if (!fly) { last.position.set(0, 0, 0); last.rotation.z = 0; } }
    spin *= Math.exp(-dt * 3); turn += spin * dt; if (on && c.get().phase === 'done') turn += dt * 0.7; bunch.rotation.y = turn; if (on && c.get().phase === 'make') w.me.doll.pose = Math.floor(t * 0.7) % 3 ? 'work' : 'idle';
  });
  const near = (): void => { w.focus = { at: new THREE.Vector3(TABLE.x - 0.08, 1.12, TABLE.z), tall: 1.36, wide: 1.06, pitch: 17 }; };
  const start = (o: Order | null): void => {
    on = true; turn = 0; spin = 0; clear(); c.set({ b: EMPTY, phase: 'make', order: o, won: null }); w.me.put(SPOT, 12); near(); w.hidePins(true); w.sheet('bouquet', ctl);
    w.grab = { down: () => true, drag: (_q, dx) => { turn += dx * 0.012; spin = dx * 0.35; }, up: () => {}, tap: () => { if (c.get().b.stems.length) { fx.jump(bunch, 0.06); petals([TABLE.x, 1.2, TABLE.z], 5); sfx.pop(); } return true; } };
  };
  let ending: 'take' | 'give' | 'home' | null = null; let bag: Part[] | null = null; let carry = 0; p.each((dt) => { carry = Math.max(0, carry - dt); });
  // Still in her hands at the door: it comes along to the street.
  p.leave(() => { takeaway.parts = carry > 5 ? bag : null; takeaway.sc = 0.78; });
  const ctl: FlowerCtl = {
    get: c.get, sub: c.sub,
    add: (id) => { const was = c.get().b; const b = addStem(was, id); if (b === was) { sfx.nope(); fx.jump(bunch, 0.08); return; } c.set({ b }); draw(true); sfx.pick(); bits.later(0.3, () => { if (on) { sfx.pop(); fx.burst([TABLE.x, 1.15, TABLE.z], { cols: [stem(id).c, stem(id).c2], n: 5, up: 0.7, out: 0.4, fall: 1.6, size: 0.035, secs: 0.8 }); } }); },
    undo: () => { if (!c.get().b.stems.length) return; c.set({ b: undoStem(c.get().b) }); draw(false); sfx.undo(); },
    paper: (paper) => { c.set({ b: { ...c.get().b, paper } }); bits.drop(wrap); wrap = bits.make(paperParts(paper), bunch); bits.pop(wrap); sfx.shuffle(); },
    ribbon: (ribbon) => { c.set({ b: { ...c.get().b, ribbon } }); bits.drop(bow); bow = bits.make(ribbonParts(ribbon), bunch); bits.pop(bow); sfx.zip(); },
    done: () => {
      const { b, order: o } = c.get(); turn = 0; const won = o ? pay(b, o) : null; c.set({ phase: 'done', won }); sfx.sparkle(); w.me.act('cheer', 1.6); petals([TABLE.x, 1.3, TABLE.z], 26); w.focus = { at: new THREE.Vector3(TABLE.x - 0.25, 1.12, 1.0), tall: 1.75, wide: 1.35, pitch: 13, ease: 3 };
      if (keeper) { keeper.act('cheer', 2); w.say(keeper, ['t-bouquet', 'heart']); }
    },
    again: () => { clear(); c.set({ b: EMPTY, phase: 'make', won: null }); turn = 0; near(); w.me.put(SPOT, 12); },
    end: (how) => { ending = how; }, stop: () => stop(),
  };
  const stop = (): void => {
    if (!on) return; on = false; w.grab = null; w.focus = null; w.hidePins(false); w.me.act('idle', 0.1); const s = c.get(); const how = ending; ending = null; clear(); if (s.phase !== 'done' || !how) return; const parts = bouquetParts(s.b);
    if (how === 'home') { const v = vaseColors(s.b); void sendHome([{ item: 'city-bouquet', col: 0, own: { a: { c: v.a }, b: { c: v.b }, c: { c: v.c }, d: { c: v.d } } }]).then((h) => { if (here) w.say(w.me, [h.icon, 't-bouquet', 'heart'], 3.4); }); sfx.star(); petals([SPOT[0], 1.3, SPOT[1]], 24); w.me.act('cheer', 1.8); return; }
    bag = parts; carry = 40; fx.hold({ parts, sc: 0.78 }, 40, false); if (how === 'take') { sfx.star(); petals([w.me.x, 1.3, w.me.z]); return; }
    // She walks over and hands it to the customer.
    const g = guest; if (!g) return; w.busy = true; w.hidePins(true); let done = false; const hand = (): void => {
      if (done || !here) return; done = true; w.busy = false; w.hidePins(false); fx.drop(); carry = 0; bag = null; w.me.faceAngle(Math.atan2(g.x - w.me.x, g.z - w.me.z) * 57.3); g.faceAngle(Math.atan2(w.me.x - g.x, w.me.z - g.z) * 57.3); if (gift) g.doll.give(null); bits.drop(gift); gift = bits.make(parts); gift.children.forEach((m) => m.scale.setScalar(0.78)); g.doll.give(gift); g.act('cheer', 2.4); w.say(g, ['heart', 't-bouquet', 'heart'], 3.4); w.me.act('cheer', 1.8); petals([g.x, 1.4, g.z], 26); sfx.applause();
      const won = s.won ?? { coins: 6, stars: 0 }; bits.later(0.7, () => { sfx.coin(); store.earn(won.coins, won.stars); if (won.stars) sfx.star(); }); if (s.order) { order = makeOrder(season); bits.later(1.6, showOrder); }
    };
    w.me.go(p.grid, [1.0, 1.0], hand); bits.later(4.5, hand);
  };
  p.on('bouquet', () => start(null));
  p.on('order', () => { sfx.ding(); if (keeper) { keeper.act('work', 1.4); w.say(keeper, ['t-note', 't-bouquet']); } fx.jump(board, 0.06); w.busy = true; let went = false; const go = (): void => { if (went || !here) return; went = true; w.busy = false; start(order); }; w.me.go(p.grid, SPOT, go); bits.later(3.6, go); });

  // ---------- people ----------
  let keeper: Person | null = null; let guest: Person | null = null; let gift: THREE.Group | null = null;
  void join({ skin: 9, hair: 11, hairCol: 1, fringe: 0, eyeCol: 1, blush: 1 }, { top: { id: 'smocked-top', col: 0 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'sneakers', col: 0 } }, [2.5, -0.78], 0, (q) => { keeper = q; q.doll.group.add(bits.make(APRON)); bits.later(0.8, () => { q.act('wave', 1.6); w.say(q, ['t-flowers', 'heart']); }); });
  const guy = someGuy(season); void join(guy.look, guy.outfit, [0.62, 0.3], 60, (q) => { guest = q; bits.later(4, () => { if (!on && here) w.say(q, ['t-note', 't-bouquet'], 3); }); });
  let chat = 12; p.each((dt) => { if (on || (chat -= dt) > 0) return; chat = 10 + Math.random() * 8; if (keeper) keeper.act('work', 2.6); if (guest && !gift && Math.random() < 0.6) w.say(guest, ['t-note', 'heart']); });

  // ---------- small things ----------
  p.on('bell', () => { sfx.ding(); if (keeper) { keeper.act('wave', 1.4); w.say(keeper, [['laugh', 'heart'], ['t-flowers'], ['t-bouquet', 'star']][Math.floor(Math.random() * 3)]!); } });
  p.on('buckets', () => { const l = stems.filter((s) => !s.green); const s = l[Math.floor(Math.random() * l.length)]!; sfx.pick(); fx.hold({ parts: stemParts(s.id, 0), sc: 0.8 }, 12, false); petals([w.me.x, 1.2, w.me.z - 0.3], 12); w.say(w.me, ['heart']); });
  p.on('cooler', () => { sfx.steam(); fx.burst([-3.6, 1.0, -2.1], { n: 26, up: 0.5, out: 0.9, fall: -0.1, secs: 2, size: 0.26, cols: ['#ffffff', '#dff6fb'] }); bits.later(0.4, () => { sfx.pop(); fx.hold({ parts: [0, 1, 2].flatMap((i) => stemParts(['red', 'blush', 'cream'][i]!, i)), sc: 0.8 }, 12, false); w.say(w.me, ['winter', 'heart']); }); });
  p.on('basket', (t) => { sfx.shuffle(); for (const x of [-0.25, 0.25]) fx.burst([t.at[0] + x, 2.5, t.at[2]], { cols, n: 26, up: 0.5, out: 0.7, fall: 1.1, secs: 2.6, size: 0.07 }); w.me.act('dance', 2); });
  // Seedlings: every watering makes them bigger; at last they bloom.
  const beds = [-0.2, 0.45, 1.1, 1.75]; let plants: THREE.Group[] = []; const kinds = stems.filter((s) => s.when && !s.green).concat(stems).slice(0, 4);
  const grow = (pop: boolean): void => { plants.forEach((o) => bits.drop(o)); plants = beds.map((z, i) => { const h = 0.07 + grown * 0.075; const o = bits.make([{ s: 'cyl', d: [0.008, h], c: 'leaf', n: 5 }, ...[1, -1].map((k): Part => ({ s: 'ball', d: [0.05 + grown * 0.012, 0.012, 0.026], p: [k * 0.045, h * 0.55, 0], e: [0, 0, k * 24], c: 'leaf', n: 7 })), ...(grown < 3 ? [{ s: 'ball', d: [0.022, 0.026, 0.022], p: [0, h - 0.01, 0], c: 'leafl', n: 7 } as Part] : shift(bloom(kinds[i]!), 0, h + 0.03, 0))], root, [-4.18, 0.96, z]); if (pop) bits.pop(o); return o; }); };
  grow(false); const can = p.built.props.get('can')!; const rest = can.position.clone(); let pour = 0;
  p.on('water', () => { if (pour) return; pour = 2.2; sfx.water(); w.me.act('work', 2.2); });
  p.each((dt, t) => {
    if (!pour) return; pour = Math.max(0, pour - dt); const k = 1 - pour / 2.2; const up = Math.min(1, k * 6, (1 - k) * 6); const z = 2.0 - k * 2.3; can.position.lerpVectors(rest, new THREE.Vector3(-3.95, 1.42, z), up); can.rotation.set(0, Math.PI * up, -0.7 * up); if (up > 0.95 && Math.floor(t * 30) % 2) fx.burst([-4.18, 1.4, z], { n: 2, up: 0, out: 0.15, fall: 5, secs: 0.4, size: 0.035, cols: ['#8fd8f5', '#c4ecfb'] });
    if (!pour) { can.position.copy(rest); can.rotation.set(0, 0, 0); grown = grown >= 3 ? 0 : grown + 1; grow(true); sfx[grown === 3 ? 'sparkle' : 'pop'](); beds.forEach((q) => petals([-4.1, 1.3, q], grown === 3 ? 9 : 3)); if (grown === 3) { w.me.act('cheer', 1.6); w.say(w.me, ['t-flowers', 'heart']); } }
  });
  // A butterfly goes from flower to flower. When she sits down, it comes to her.
  const wing = (k: number): Part[] => [{ s: 'flat', d: [0.1, 0.1, 0.006], p: [k * 0.045, 0, -0.01], e: [-90, 0, k * 40], c: '#ff9d4d', shape: 'heart', n: 3 }, { s: 'ball', d: [0.02, 0.005, 0.02], p: [k * 0.05, 0.003, -0.01], c: '#fff0b0', n: 6 }]; const bug = new THREE.Group(); root.add(bug); bits.make([{ s: 'ball', d: [0.009, 0.009, 0.04], p: [0, -0.006, 0], c: '#4a3350', n: 6 }], bug); const wings = [1, -1].map((k) => bits.make(wing(k), bug)); bug.scale.setScalar(1.15);
  const STOPS = [[-1.6, 1.62, -2.3], [0.4, 1.3, -1.9], [-2.0, 1.28, 1.2], [1.45, 1.55, 0.2], [0.35, 2.95, -0.5], [-3.6, 1.6, 0.9]].map((q) => new THREE.Vector3(...(q as [number, number, number]))); let to = 0; let sat = 0; let hush = 2; const at = STOPS[0]!.clone(); const goal = new THREE.Vector3();
  p.each((dt, t) => {
    const calm = w.me.sitting && !on; sat = calm ? sat + dt : 0; if (calm && sat > 2) goal.set(w.me.x, 1.42, w.me.z + 0.05); else { goal.copy(STOPS[to]!); if ((hush -= dt) <= 0) { hush = 5 + Math.random() * 4; to = (to + 1 + Math.floor(Math.random() * 4)) % STOPS.length; } }
    const d = at.distanceTo(goal); const v = Math.min(d, dt * 0.9); if (d > 0.01) at.lerp(goal, v / d); bug.position.copy(at); if (d > 0.05) { bug.position.y += Math.sin(t * 7) * 0.05; bug.rotation.y = Math.atan2(goal.x - at.x, goal.z - at.z); } wings.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * (0.25 + Math.abs(Math.sin(t * (d > 0.05 ? 17 : 2.4))) * 0.9); }); if (calm && sat > 2 && d < 0.06) { sat = -999; fx.secret('florist-butterfly', at); w.say(w.me, ['heart']); }
  });
};
export default code;
