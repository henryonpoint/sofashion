import type { Object3D } from 'three';
import { sfx, tone } from '../../audio/sfx';
import { kit } from '../../game/guys';
import { fitLook, files, START, type Look } from '../../game/look';
import { recipe, useUp } from '../../game/pantry';
import type { Part, Spot2, Vec3 } from '../../game/types';
import { store } from '../../store';
import type { Decorator } from '../decorate';
import { dish, loadFood, plated } from '../food';
import type { Person } from '../person';
import { B, C, F, L, O, S, T } from '../rides/kit';
import { BAKES, causeSign, CAUSES, fromHome, fruitBowl, fruitOf, KEPT, labelOf, OWN, picOf, type Cause } from './bakes';
import { midOf } from './rooms';
import type { Choice, Stage } from './stage';
import { thanks } from './welcome';

/** Whom they have helped before: it can still be seen in the front garden. */
export const helped = (): Cause[] => CAUSES.filter((c) => store.did(`so:cause:${c.id}`));
/** What is ready for the table. It keeps while she is about in the game, so she can bake now and sell later. */
let ready: { cause: Cause['id'] | null; treats: string[] } = { cause: null, treats: [] };

const g = (hair: string, skin: number, hairCol: number, more: Partial<Look> = {}): Look => fitLook({ ...START, hair: files.hair.indexOf(hair), skin, hairCol, ...more });
const m = (hair: string, skin: number, hairCol: number, more: Partial<Look> = {}): Look => fitLook({ ...START, guy: 1, fringe: 3, lash: 0, hair: files.guys.indexOf(hair), skin, hairCol, brow: 1, ...more });
type Wish = 1 | 2 | 'any' | 'all';
interface Guest { look: () => Look; wear: string; wish: Wish; prof?: boolean; hi: string; yum: string }
/** Students and professors of Maple Hill, in the order they come by. */
const GUESTS: Guest[] = [
  { look: () => g('cloud', 9, 2, { tex: 3, eyeCol: 1 }), wear: 'maple-sweatshirt:0 campus-cord-skirt:1 canvas-lows:0', wish: 1, hi: 'I smelled this from the library.', yum: 'I would like to live in this.' },
  { look: () => m('crop', 12, 13, { beard: 3, eyeCol: 6 }), wear: 'oxford-shirt:0 cable-vest:3 corduroy-trousers:0 brogues:0 reading-glasses:0', wish: 2, prof: true, hi: 'One for me. One for my other pocket.', yum: 'Today everybody gets a gold star. Also the cookie.' },
  { look: () => g('pony', 2, 7, { eyeCol: 6, freckles: 1 }), wear: 'art-tee:0 straight-jeans:3 canvas-lows:1', wish: 'any', hi: 'You choose! I trust you with snacks.', yum: 'How did you know? I did not know!' },
  { look: () => m('curltop', 5, 3, { tex: 2, eye: 2 }), wear: 'maple-hoodie:1 straight-jeans:1 canvas-lows:2', wish: 1, hi: 'My roommate says hi. She is asleep.', yum: 'I will tell her about it. In detail.' },
  { look: () => g('lowbun', 7, 13, { eye: 2 }), wear: 'tie-blouse:0 tweed-jacket:0 pleated-trousers:1 chunky-loafers:0', wish: 'all', prof: true, hi: 'One of everything, please. For science.', yum: 'The results are in. They are delicious.' },
  { look: () => m('quiff', 1, 9, { freckles: 1, eyeCol: 6 }), wear: 'breton-tee:0 tailored-shorts:2 boat-shoes:0', wish: 2, hi: 'I counted my coins twice. It is a yes.', yum: 'Worth every step up the hill.' },
  { look: () => g('boxbraids', 10, 1, { eyeCol: 2 }), wear: 'maple-varsity:0 boxy-tee:0 straight-jeans:3 canvas-lows:4', wish: 1, hi: 'I have been thinking about this one all day.', yum: 'Better than in my head. And my head is good.' },
  { look: () => g('bob', 12, 2, { fringe: 1, eye: 1, eyeCol: 1 }), wear: 'cable-vest:1 corduroy-trousers:2 sock-loafers:0 study-glasses:0', wish: 'any', hi: 'Surprise me. But gently.', yum: 'A gentle surprise. My favorite kind.' },
];
const CLOTHS = [['#cdb6ee', '#fff8ee'], ['#f2b8cf', '#fff8ee'], ['#f3cf72', '#fff8ee'], ['#8fbfae', '#fff8ee']] as const;
const SIGNS = [['#5d4b8f', '#fff2c8'], ['#fff8ee', '#8f73c9'], ['#c65b7c', '#fff8ee'], ['#3f6f5f', '#f3cf72']] as const;
const DECO = ['flowers', 'balloons', 'lanterns'] as const;
const X = midOf('garden') - 0.35; const Z = 1.0; const TOP = 0.74;

/** The table with its cloth, and the string of little flags behind it. */
function table(cloth: number): Part[] {
  const [a, b] = CLOTHS[cloth]!; const W = 1.62; const n = 9;
  return [B(W, 0.035, 0.66, 0, TOP - 0.035, 0, b, { r: 0.012 }), B(W + 0.02, 0.6, 0.012, 0, 0.12, 0.335, a, { r: 0.004 }), ...[-1, 1].map((k) => B(0.012, 0.6, 0.66, k * (W / 2 + 0.004), 0.12, 0, a, { r: 0.004 })), ...Array.from({ length: 7 }, (_, i) => B(0.055, 0.6, 0.004, -0.72 + i * 0.24, 0.12, 0.343, b)), ...Array.from({ length: n }, (_, i) => S(W / n / 2, 0.075, 0.012, -W / 2 + W / n * (i + 0.5), TOP - 0.115, 0.349, b, 10)), F('star', 0.16, 0.16, 0.014, -0.24, 0.42, 0.356, '#e8b04a', 3), F('heart', 0.15, 0.15, 0.014, 0, 0.415, 0.356, '#c65b7c', 8), F('moon', 0.15, 0.15, 0.014, 0.24, 0.415, 0.356, '#8f73c9', 16)];
}
function sign(k: number, cause: Cause['id']): Part[] {
  const [a, b] = SIGNS[k]!; const lean = 0; return [...[-1, 1].flatMap((q) => [B(0.045, 0.98, 0.03, q * 0.25, 0, 0, '#b98a5e', { e: [lean, 0, 0], r: 0.006 }), B(0.04, 0.9, 0.03, q * 0.25, 0, -0.26, '#a9784c', { e: [14, 0, 0], r: 0.006 })]), { ...B(0.62, 0.72, 0.03, 0, 0.22, 0.0, '#b98a5e', { r: 0.02 }), e: [lean, 0, 0] } as Part, { ...B(0.55, 0.65, 0.012, 0, 0.255, 0.012, a, { r: 0.012 }), e: [lean, 0, 0] } as Part,
    ...causeSign(cause, b).map((p) => ({ ...p, p: [p.p![0] * 1.35, 0.7 + p.p![1] * 1.35, (p.p![2] ?? 0) + 0.03] as Vec3, d: p.d!.map((v, i) => (i < 2 ? v * 1.35 : v)) }) as Part), F('heart', 0.1, 0.1, 0.014, 0, 0.4, 0.03, '#e8b04a', 8)];
}
const tint = ['#c9b3f2', '#ffd0dc', '#f3cf72', '#fff6e4', '#a9d6c6'];
function trim(kind: (typeof DECO)[number]): Part[] {
  const out: Part[] = []; const y = 1.92; for (const k of [-1, 1]) out.push(C(0.024, y, k * 1.02, 0, -0.42, '#fff8ee', 10), S(0.05, 0.05, 0.05, k * 1.02, y, -0.42, '#e8b04a', 10));
  const sag = (q: number): number => y - 0.16 * (1 - (q / 1.02) ** 2); out.push(T(0.006, Array.from({ length: 7 }, (_, i) => { const q = -1.02 + i * 0.34; return [q, sag(q), -0.42]; }), '#8f73c9', 2));
  for (let i = 0; i < 9; i++) { const q = -0.88 + i * 0.22; out.push(F('tri', 0.15, 0.17, 0.008, q, sag(q) - 0.09, -0.415, tint[i % 5]!, 1, { e: [0, 0, 180] })); }
  if (kind === 'flowers') for (const k of [-1, 1]) for (let i = 0; i < 11; i++) { const a = i * 2.4; const r = 0.13 * Math.sqrt(i / 10); out.push(S(0.055, 0.05, 0.055, k * 1.02 + Math.cos(a) * r, y - 0.13 + Math.sin(a) * r, -0.35 - r * 0.2, i % 3 ? tint[i % 5]! : '#8fae7a', 7)); }
  else if (kind === 'balloons') for (const k of [-1, 1]) for (const [i, [dx, dy]] of ([[0, 0.32], [-0.17, 0.2], [0.17, 0.18]] as const).entries()) { const x = k * 1.02 + dx; out.push(S(0.12, 0.145, 0.12, x, y + dy, -0.4 + i * 0.03, tint[(i * 2 + (k > 0 ? 1 : 0)) % 5]!, 14, { f: 'gloss' }), T(0.0025, [[k * 1.02, y, -0.42], [x, y + dy, -0.4]], '#fff8ee', 0)); }
  else for (const [i, q] of [-0.75, -0.38, 0, 0.38, 0.75].entries()) out.push(L([[0, 0], [0.09, 0.02], [0.125, 0.1], [0.09, 0.19], [0, 0.21]], i % 2 ? '#e3d2ff' : '#ffe2a0', 12, { p: [q, sag(q) - 0.38, -0.42], g: 'glow' }), C(0.045, 0.02, q, sag(q) - 0.17, -0.42, '#8f73c9', 8));
  return out;
}
/** Two steps up: every plate has its own small stand, so all of them can be seen. */
const stand = (h: number): Part[] => [L([[0, 0], [0.08, 0], [0.08, 0.01], [0.022, 0.03], [0.02, h - 0.02], [0.06, h - 0.012], [0.168, h - 0.008], [0.17, h], [0, h]], '#fffaf2', 26, { f: 'gloss' }), O(0.168, 0.004, 0, h - 0.004, 0, '#e8b04a', 28, { e: [90, 0, 0], f: 'metal' })];
/** Crates with flowers for the lawn in front, where an upright phone would only show grass. */
const crate = (): Part[] => [B(0.62, 0.05, 0.3, 0, 0, 0, '#a9784c'), ...[0.06, 0.15].flatMap((y) => [B(0.62, 0.07, 0.018, 0, y, 0.145, '#c4935f'), B(0.62, 0.07, 0.018, 0, y, -0.145, '#c4935f')]), ...[-1, 1].map((k) => B(0.018, 0.17, 0.3, k * 0.31, 0.05, 0, '#b98a5e')), ...Array.from({ length: 18 }, (_, i) => S(0.075, 0.065, 0.07, -0.25 + (i % 6) * 0.1, 0.24 + (i % 3) * 0.035, -0.09 + Math.floor(i / 6) * 0.09, i % 4 === 3 ? '#8fae7a' : tint[(i * 3) % 5]!, 8))];
const jar = (n: number): Part[] => { const h = Math.min(0.17, 0.012 + n * 0.011); return [C(0.072, h, 0, 0.006, 0, '#e8b04a', 18), ...Array.from({ length: Math.min(8, n) }, (_, i) => C(0.021, 0.006, Math.sin(i * 2.4) * 0.044, h + 0.002 + (i % 2) * 0.004, Math.cos(i * 2.4) * 0.044, i % 2 ? '#ffd45e' : '#f0bf55', 10, { f: 'metal', e: [(i % 3) * 9, 0, 6] })), C(0.082, 0.2, 0, 0, 0, '#e6f2f5', 20, { g: 'glass' }), O(0.08, 0.008, 0, 0.2, 0, '#8f73c9', 22, { e: [90, 0, 0] })]; };
const bag = (c: string): Part[] => [B(0.11, 0.13, 0.07, 0, -0.03, 0.02, c, { r: 0.006 }), B(0.1, 0.03, 0.05, 0, 0.095, 0.02, '#fffaf2'), F('heart', 0.05, 0.05, 0.01, 0, 0.035, 0.058, '#fffaf2', 6)];

/** The kitchen counter of the house, as far as cooking wants to know about a room. */
const counter = (s: Stage): Decorator => ({ w: s.w, p: s.p, at: { x: midOf('kitchen') - 0.1, z: 0 }, room: { w: 8.6, d: 4.3 }, furniture: { root: s.p.built.root, live: new Map(), pose: () => ({ x: 0, y: 0, z: 0, rot: 0 }) }, state: { items: [] }, hold: () => {}, colours: () => [] }) as unknown as Decorator;
/** One sweet, by hand. True when it got to the plate. */
async function bake(s: Stage, id: string): Promise<boolean> {
  const r = OWN[id] ?? recipe(id); if (!r) return false; const [{ cook }] = await Promise.all([import('../cooking'), loadFood()]); s.hush(); s.quiet(true); let made = false;
  try { made = await s.promise<boolean>((done) => cook(counter(s), r, (d) => done(!!d))); } finally { s.quiet(false); }
  // The panel is gone a moment later.
  await s.promise<void>((done) => s.each(() => { if (s.w.busy) return true; done(); return false; })); s.quiet(false); return made;
}

/** A bake sale for a good cause: bake, dress the table, and sell to whoever comes by. */
export async function sale(s: Stage, keep: () => void): Promise<void> {
  const { me, w } = s; const K = midOf('kitchen'); const at = (): void => { me.put([K - 0.75, 1.35], 14); s.put('so-priya', [K + 0.05, 1.3], -14); s.put('so-dot', [K + 0.95, 1.05], -26); s.company([{ at: [K - 1.6, 0, 1.1], face: 24, pose: 'idle' }, { at: [K + 1.75, 0, 0.95], face: -34, pose: 'idle' }]); s.look([K, 1.1, 0.7], 2.6, { pitch: 9, wide: 3.1, slim: [2.3, K - 0.05], ease: 20 }); };
  await s.blink(at); void loadFood().catch(() => {});
  // ---------- whom it is for ----------
  if (!ready.cause) {
    await s.say('so-priya', 'Bake sale! We bake, we sell, and all of it goes to a good cause.', ['so-sale', 'heart']); s.hush();
    const id = await s.pick(CAUSES.map((c) => ({ id: c.id, pic: c.pic, label: c.label, ok: store.did(`so:cause:${c.id}`) }))); const c = CAUSES.find((q) => q.id === id)!; ready = { cause: c.id, treats: [] }; await s.say('so-dot', c.ask, c.pics);
  }
  const cause = CAUSES.find((c) => c.id === ready.cause)!;
  // ---------- what is on the table: up to four things ----------
  for (let first = !ready.treats.length; ready.treats.length < 4; first = false) {
    if (first) await s.say('so-priya', 'What do we bake first?', ['s-oven', 'yum']); s.hush(); s.dots(ready.treats.map(picOf), 4); const home = fromHome(store.get().pantry, store.get().cooked, ready.treats);
    const l: Choice[] = BAKES.filter(([id]) => !ready.treats.includes(id)).map(([id, pic, label]) => ({ id, pic, label })); if (home.length) l.push({ id: 'home', pic: 'kt-fridge', label: 'From home' }); if (ready.treats.length) l.push({ id: 'go', pic: 'so-sale', label: 'Set the table', hot: true });
    const id = await s.pick(l); if (id === 'go') break;
    if (id === 'home') { const h = await s.pick([...home.map(([k, pic, label]) => ({ id: k, pic, label })), { id: 'back', pic: 'hand', label: 'Back' }]); if (h === 'back') continue; if (h === 'fruit') { const p = store.get().pantry; store.set({ pantry: useUp(p, fruitOf(p)) }); } ready.treats.push(h); sfx.pop(); await s.say('so-priya', h === 'fruit' ? 'Fruit from your own fridge! Somebody has to be healthy.' : 'You made that at home? Put it right in the middle.', [picOf(h), 'heart']); continue; }
    s.noDots(); if (await bake(s, id)) { ready.treats.push(id); await s.blink(at); sfx.star(); s.pose([me, s.who('so-priya')], 'cheer'); await s.say('so-priya', ['It looks too pretty to sell. We will sell it anyway.', 'The whole street can smell us. That is called advertising.', 'I counted them. Then I ate one. Then I counted again.'][ready.treats.length % 3]!, [picOf(id), 'yum']); } else await s.blink(at);
  }
  s.noDots();
  // ---------- the table on the lawn ----------
  const shown = [...ready.treats]; for (const b of BAKES) if (shown.length < 3 && !shown.includes(b[0])) shown.push(b[0]); // the sisters have baked, too
  await loadFood().catch(() => {}); const slots = shown.length === 4 ? [-0.6, -0.27, 0.06, 0.39] : [-0.55, -0.12, 0.31]; const plates: Object3D[] = []; let cloth = 0; let board = 0; let deco = 0; let sold = 0;
  let [tab, sig, flags, glass] = [null, null, null, null] as (Object3D | null)[]; const swap = (old: Object3D | null | undefined, parts: Part[], p: Vec3, ry = 0): Object3D => { if (old) s.g.drop(old); return s.make(parts, p, ry); };
  const up = w.cam.aspect < 0.8; const SIGN: Vec3 = up ? [X - 0.72, 0, Z + 0.95] : [X - 1.32, 0, Z + 0.3]; const look = (): void => s.look([X + 0.12, up ? 1.16 : 1.02, Z - 0.05], 2.75, { pitch: 9, wide: 3.9, slim: [2.75, X + 0.25], ease: 20 });
  await s.blink(() => {
    s.home('so-dot'); s.put('so-imani', [1.0, 1.5]); me.put([X - 0.32, Z - 0.66], 6); s.put('so-priya', [X + 0.36, Z - 0.66], -4); s.company([{ at: [X - 1.0, 0, Z - 0.7], face: 18, pose: 'idle' }, { at: [X - 1.62, 0, Z - 0.35], face: 26, pose: 'idle' }]); look();
    tab = swap(tab, table(cloth), [X, 0, Z]); sig = swap(sig, sign(board, cause.id), SIGN, 14); flags = swap(flags, trim(DECO[deco]!), [X, 0, Z - 0.55]); glass = swap(glass, jar(0), [X + 0.7, TOP, Z + 0.12]);
    if (up) { s.make(crate(), [X - 0.05, 0, Z + 2.0], -10); s.make(crate(), [X + 1.15, 0, Z + 1.75], 14); }
    shown.forEach((id, i) => { const x = X + slots[i]!; const back = i % 2; const h = back ? 0.15 : 0.07; s.make(stand(h), [x, TOP, Z + (back ? -0.12 : 0.1)]); const o = plated(id === 'fruit' ? fruitBowl() : dish(id)); o.position.set(x, TOP + h, Z + (back ? -0.12 : 0.1)); s.g.add(o); s.keepMade(o); plates.push(o); });
  });
  await s.say('so-priya', 'Now make it pretty. A pretty table sells the crumbs, too.', ['so-cloth', 'so-star']);
  for (;;) { s.hush(); const id = await s.pick([{ id: 'cloth', pic: 'so-cloth', label: 'Cloth' }, { id: 'sign', pic: 'so-sign', label: 'Sign' }, { id: 'deco', pic: ['t-flowers', 's-balloon', 'so-lantern'][(deco + 1) % 3]!, label: ['Flowers', 'Balloons', 'Lanterns'][(deco + 1) % 3]! }, { id: 'open', pic: 'so-sale', label: 'Open!', hot: true }]); if (id === 'open') break; sfx.pop(); if (id === 'cloth') { tab = swap(tab, table(cloth = (cloth + 1) % CLOTHS.length), [X, 0, Z]); s.g.fx.jump(tab, 0.05); } else if (id === 'sign') { sig = swap(sig, sign(board = (board + 1) % SIGNS.length, cause.id), SIGN, 14); s.g.fx.jump(sig, 0.08); } else { flags = swap(flags, trim(DECO[deco = (deco + 1) % 3]!), [X, 0, Z - 0.55]); s.g.fx.burst([X, 1.8, Z - 0.4], { n: 16, up: 0.5, out: 1.1, size: 0.05 }); } }
  // ---------- the guests ----------
  [523, 659, 784].forEach((f, i) => tone(f, f, 0.25, 0.08, 'triangle', i * 0.1)); s.pose([me, s.who('so-priya')], 'cheer'); s.confetti([X, 1.9, Z], 30); const HERE: Spot2 = [X + 1.2, Z + 0.12]; const WAIT: Spot2 = [X + 1.95, Z - 0.35];
  const call = (i: number): Promise<Person | null> => { const c = GUESTS[i % GUESTS.length]!; return s.visitor(c.look(), kit(c.wear.split(' ')), [X + 4.2, Z - 0.2], -80); };
  let next = call(0); let left: Person | null = null; let i = 0;
  for (let round = 0; ; round++) {
    for (let n = 0; n < 5; n++, i++) {
      const c = GUESTS[i % GUESTS.length]!; s.hush(); const q = await s.promise<Person | null>((done) => { void next.then(done); }); next = call(i + 1); s.bye(left); left = null; if (!q) continue; void next.then((o) => { if (o && s.on) void s.walk(o, WAIT, -60).catch(() => {}); });
      s.pose([me, s.who('so-priya')], 'idle'); await s.walk(q, HERE, -52); me.doll.lookAt(null); q.doll.pose = 'wave'; const want = c.wish === 'any' ? [] : c.wish === 'all' ? [...shown] : Array.from({ length: c.wish }, (_, k) => shown[(i + k * 2 + (k ? 1 : 0)) % shown.length]!); const wish = [...new Set(want)]; let open = [...wish]; const say = (): void => { w.say(q, c.wish === 'any' && !open.length ? ['question', 'yum'] : open.map(picOf), 90); }; say();
      await s.say(null, `<b>${c.prof ? 'Professor' : 'Student'}</b>${c.hi}`); say(); q.doll.pose = 'idle'; let any = c.wish === 'any';
      while (any || open.length) {
        s.hush(); const id = await s.pick(shown.map((k) => ({ id: k, pic: picOf(k), label: labelOf(k) }))); const k = shown.indexOf(id); const o = plates[k]!; s.g.fx.jump(o, 0.12); me.doll.pose = 'hold'; const wanted = any || open.includes(id); any = false; open = open.filter((e) => e !== id);
        const p = s.make(bag(CLOTHS[(i + k) % 4]![0]), [o.position.x, o.position.y + 0.1, o.position.z]); const from = p.position.clone(); sfx.drop(); await s.tween(0.45, (e) => { p.position.lerpVectors(from, q.doll.group.position, e); p.position.y = from.y + (1.0 - from.y) * e + Math.sin(e * Math.PI) * 0.35; p.position.z += e * 0.22; }); s.g.drop(p); q.doll.pose = 'cheer';
        sold++; glass = swap(glass, jar(sold), [X + 0.7, TOP, Z + 0.12]); s.g.fx.jump(glass, 0.08); sfx.coin(); s.g.fx.burst([X + 0.7, TOP + 0.25, Z + 0.12], { n: 8, up: 1.0, out: 0.4, size: 0.035, cols: ['#ffd45e', '#e8b04a'] }); if (!wanted) { w.say(q, ['wow', picOf(id), 'heart'], 1.6); await s.say(null, `<b>${c.prof ? 'Professor' : 'Student'}</b>Oh, that one, too? Yes, please!`, [], 1.7); } if (open.length) say(); await s.wait(0.25); me.doll.pose = 'idle';
      }
      w.say(q, ['yum', 'heart'], 2.4); sfx.munch(); q.doll.pose = 'eat'; await s.say(null, `<b>${c.prof ? 'Professor' : 'Student'}</b>${c.yum}`); q.doll.pose = 'wave'; void s.walk(q, [X + 4.4, Z + 0.95], 90).catch(() => {}); left = q; await s.wait(0.5);
    }
    s.hush(); await s.say('so-priya', round ? 'They came back with their friends. And their friends are hungry.' : 'Look at that jar! Shall we go on?', ['coin', 'laugh']); s.hush(); if (await s.pick([{ id: 'count', pic: 'coin', label: 'Count it', hot: true }, { id: 'more', pic: 'cb-group', label: 'More guests' }]) === 'count') break;
  }
  void next.then((o) => s.bye(o)); s.bye(left);
  // ---------- where it goes ----------
  const J: Vec3 = [X + 0.7, TOP, Z + 0.12]; s.look([X + 0.5, 0.98, Z], 1.7, { pitch: 12, clear: 1.2 }); for (let k = 0; k < 6; k++) { tone(660 + k * 70, 660 + k * 70, 0.12, 0.07, 'triangle'); s.g.fx.burst([J[0], J[1] + 0.25, J[2]], { n: 7, up: 1.3, out: 0.5, size: 0.04, cols: ['#ffd45e', '#fff0b8'] }); await s.wait(0.24); }
  await s.say('so-priya', `${sold} treats sold. The jar needs a bigger jar.`, ['coin', 'wow']);
  const kept = KEPT[cause.id]; const old = store.did(`so:cause:${cause.id}`); const [cx, , cz] = kept.at; const side = cx > X ? -1 : 1; ready = { cause: null, treats: [] };
  await s.blink(() => { me.put([cx + side * 0.95, cz + 0.55], -side * 30); s.put('so-dot', [cx + side * 1.6, cz + 0.4], -side * 34); s.home('so-imani'); s.put('so-priya', [cx + side * 2.2, cz + 0.75], -side * 44); s.company([{ at: [cx + side * 0.75, 0, cz - 0.4], face: -side * 20, pose: 'idle' }, { at: [cx + side * 1.3, 0, cz - 0.3], face: -side * 25, pose: 'idle' }]); s.look([cx + side * 0.62, 0.85, cz + 0.3], 2.4, { pitch: 10, wide: 3.1, slim: [2.4, cx + side * 0.55], ease: 20 }); });
  sfx.whoosh(); store.once(`so:cause:${cause.id}`); keep(); s.g.fx.burst([cx, 0.6, cz + 0.2], { n: 34, up: 1.6, out: 1.2, size: 0.07, cols: ['#c9b3f2', '#fff6e4', '#f0bf55', '#ffd0dc'] }); sfx.sparkle(); s.pose([me, s.who('so-dot'), s.who('so-priya')], 'cheer'); s.confetti([cx, 1.7, cz + 0.3], 50);
  await s.say('so-dot', old ? 'Again! They sent a card. It has a paw print, a bookmark and a petal. I hug it daily.' : cause.thanks, cause.pics); thanks('so:sale', 20); await s.say('so-priya', 'We did that. With butter.', ['so-sale', 'heart']);
}
