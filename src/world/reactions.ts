import { perch } from '../game/holidays';
import * as THREE from 'three';
import { cozyOf } from '../game/rest';
import { sfx, tone } from '../audio/sfx';
import { play, strum } from '../audio/tunes';
import { ownTracks, playOwn } from './dj/athome';
import type { ItemDef, Placed } from '../game/types';
import { ITEMS } from '../view/build';
import { calm } from '../view/calm';
import { hinge, type Live } from '../view/furniture';
import { store } from '../store';
import type { Decorator } from './decorate';
import { inKitchen } from './kitchen';

const CONFETTI = ['#ff9ec4', '#ffd95e', '#9be8cc', '#8fd3ff', '#cdb1ff'];
/** Her wardrobe is another panel. Doors simply swing if it is not there. */
const WARDROBE = Object.keys(import.meta.glob('../ui/sheets/wardrobe.tsx')).length > 0;
interface Going { music: string | null; /** Which of her own tracks is on, and how to stop it. */ disc: number; own: (() => void) | null; loose: Set<Live>; turn: number; n: number; nap: Nap | null }
/** Pillows that make room while she sits or lies here. `x`, `z`: how far each one goes; `hide`: there is no room beside her. */
interface Nap { id: string; k: number; kids: { id: string; x: number; z: number; hide: boolean }[] }
const all = new WeakMap<Decorator, Going>();
const going = (d: Decorator): Going => { let g = all.get(d); if (!g) { g = { music: null, disc: 0, own: null, loose: new Set(), turn: 0, n: 0, nap: null }; all.set(d, g); } return g; };
const ease = (k: number): number => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
/** Up quickly, stay, and down again. */
const visit = (k: number, a = 0.18, b = 0.8): number => (k < a ? ease(k / a) : k > b ? 1 - ease((k - b) / (1 - b)) : 1);

/** Stop music and everything that is still moving. */
export function stopAll(d: Decorator): void {
  const g = going(d); quiet(d); endNap(d); for (const l of g.loose) d.furniture.free(l); d.w.me.doll.give(null); g.loose.clear(); d.finish();
}
function quiet(d: Decorator): void { const g = going(d); play(-1); g.own?.(); g.own = null; if (!g.music) return; const id = g.music; g.music = null; if (d.item(id)?.lit) d.patch(id, { lit: 0 }); d.hold(id, false); }
function endNap(d: Decorator): void { const g = going(d); const q = g.nap; if (!q) return; g.nap = null; for (const k of q.kids) { const l = d.furniture.live.get(k.id); if (l) { l.o.visible = true; l.o.scale.setScalar(1); } } d.hold(q.id, false); }
function nap(d: Decorator, dt: number): void {
  const g = going(d); const q = g.nap; if (!q) return; if (!d.item(q.id)) { g.nap = null; return; } const on = d.w.me.sitting; q.k = Math.min(1, Math.max(0, q.k + dt * (on ? 4 : -4))); const e = q.k * q.k * (3 - 2 * q.k);
  for (const k of q.kids) { const l = d.furniture.live.get(k.id); const i = d.item(k.id); if (!l || !i) continue; l.o.position.set(i.x + k.x * e, i.y + (k.hide ? 0 : Math.sin(e * Math.PI) * 0.12), i.z + k.z * e); if (k.hide) { l.o.scale.setScalar(Math.max(0.02, 1 - e)); l.o.visible = e < 0.98; } } if (!on && !q.k) endNap(d);
}
/** Make room among the pillows on this seat. Gives how far forward she sits, so that a pillow stays behind her back. */
function room4(d: Decorator, i: Placed, def: ItemDef, p: readonly number[], ry: number, lie: boolean): number {
  endNap(d); const a = ry * Math.PI / 180; const fx = Math.sin(a); const fz = Math.cos(a); const kids: Nap['kids'] = []; let on = 0; const half = Math.abs(fz) > 0.5 ? def.size[0] / 2 : def.size[2] / 2; const base = Math.abs(fz) > 0.5 ? p[0]! * fz : -p[2]! * fx; const all = d.state.items.filter((k) => k.on === i.id);
  for (const k of all) {
    const o = ITEMS[k.item]!; const kind = cozyOf(o); if (kind === 'lie') continue; const turned = (k.rot + Math.round(ry / 90)) % 2 !== 0; const w = turned ? o.size[2] : o.size[0]; const l = turned ? o.size[0] : o.size[2]; const x = k.x - p[0]!; const z = k.z - p[2]!; const f = x * fx + z * fz; const s = x * fz - z * fx; const mine = lie ? 0.3 : 0.17; if (Math.abs(s) > w / 2 + mine - 0.03) continue;
    if (!lie) { const front = f + l / 2 + 0.1; if (front <= 0) continue; if (kind === 'lean' && f < 0 && front < 0.17) { on = Math.max(on, front); continue; } }
    const ways = [s < 0 ? -1 : 1, s < 0 ? 1 : -1].map((v) => v * (mine + w / 2)).filter((v) => Math.abs(base + v) + w / 2 < half + 0.06); const to = ways[0]; if (to === undefined) { kids.push({ id: k.id, x: 0, z: 0, hide: true }); continue; }
    const near = all.some((q) => q !== k && cozyOf(ITEMS[q.item]!) === 'lean' && Math.hypot(q.x - p[0]! - (fz * to + fx * f), q.z - p[2]! - (-fx * to + fz * f)) < 0.24); const push = near ? 0.16 : 0; kids.push({ id: k.id, x: fz * (to - s) + fx * push, z: -fx * (to - s) + fz * push, hide: false });
  }
  if (kids.length) { going(d).nap = { id: i.id, k: 0, kids }; d.hold(i.id, true); } return on;
}
/** Called every frame. */
export function whirl(d: Decorator, dt: number, t: number): void {
  nap(d, dt); const g = going(d); if (!g.music) return; const l = d.furniture.live.get(g.music); if (!l) return; g.turn += dt; const m = l.parts.get('spin'); if (m) spinPart(m, g.turn * 3, l.def.id === 'speaker' || l.def.id === 'jukebox' || l.def.id === 'karaoke');
  const b = Math.abs(Math.sin(t * 6.6)) * 0.018; l.o.scale.set(1 - b * 0.5, 1 + b, 1 - b * 0.5); if (Math.floor(g.turn * 2.2) !== Math.floor((g.turn - dt) * 2.2)) { const i = d.item(g.music); if (i) d.puff(d.top(i), { cols: [CONFETTI[g.n++ % 5]!], n: 1, up: 1, out: 0.3, size: 0.05, life: 1.2, fall: -0.1 }); }
}
/** Turn a part around its own middle: like a record, or like a wheel. */
function spinPart(m: THREE.Mesh, a: number, wheel = false): void { const c = m.geometry.boundingBox!.getCenter(new THREE.Vector3()); if (wheel) { m.rotation.z = a; m.position.set(c.x - (c.x * Math.cos(a) - c.y * Math.sin(a)), c.y - (c.x * Math.sin(a) + c.y * Math.cos(a)), 0); } else { m.rotation.y = a; m.position.set(c.x - (c.x * Math.cos(a) + c.z * Math.sin(a)), 0, c.z - (-c.x * Math.sin(a) + c.z * Math.cos(a))); } }
/** Grow or shrink a part around the middle of its foot. */
function sizePart(m: THREE.Mesh, k: number): void { const b = m.geometry.boundingBox!; const c = b.getCenter(new THREE.Vector3()); m.visible = k > 0.02; m.scale.setScalar(Math.max(0.02, k)); m.position.set(c.x * (1 - k), b.min.y * (1 - k), c.z * (1 - k)); }

const FUNNY: Record<string, string[]> = {
  'cute-fridge': ['cake', 'pizza', 'donuts', 'boba', 'open-book'], 'retro-fridge': ['cake', 'boba', 'ramen', 'plush-bow'], stove: ['berry-pie', 'pizza', 'cupcake'], cooler: ['boba', 'coral', 'popcorn'], 'bbq-grill': ['pizza', 'cupcake', 'fruit-tray'], counter: ['donuts', 'toaster', 'plush-bow'], 'wall-cabinet': ['ramen', 'macarons', 'popcorn'],
  'jewel-box': ['cupcake', 'perfume', 'gem-lamp'], 'gift-stack': ['plush-bow', 'party-hats', 'cake', 'camera'], 'library-shelf': ['magazines', 'pizza', 'cactus'], 'writing-desk': ['cupcake', 'bottle-note', 'popcorn'], 'slab-desk': ['ramen', 'camera', 'cupcake'], 'plate-dresser': ['berry-pie', 'tea-set', 'bunny-lamp'], 'sweet-dresser': ['plush-bow', 'pizza', 'cactus', 'boba'], sideboard: ['popcorn', 'rotary-phone', 'cake'], 'side-table': ['donuts', 'perfume', 'cupcake'],
};
/** Something in her hand for a moment. */
function hold(d: Decorator, item: string, col: number, only: string | null, secs: number): void {
  const g = going(d); const l = d.furniture.loose(item, col); l.o.removeFromParent(); if (only) for (const [k, m] of l.parts) { m.visible = k === only; if (k === only) m.position.y = -m.geometry.boundingBox!.min.y; } l.o.scale.setScalar(only ? 0.42 : 0.6); d.w.me.doll.give(l.o); g.loose.add(l); d.w.me.act('hold', secs);
  d.later(secs, () => { if (g.loose.delete(l)) d.w.me.doll.give(null); });
}
const SHAKY = (id: string): boolean => /garland|bunting|pompoms|photo-string/.test(id);

/** What happens when she uses something. She is already standing next to it. */
export function react(d: Decorator, i: Placed, def: ItemDef): void {
  if (inKitchen(d, i)) return; const { w } = d; const me = w.me; const X = d.at.x; const Z = d.at.z; const g = going(d); const n = g.n++; const id = i.id; const top = d.top(i); const pose = d.furniture.pose(i); const food = (f: string): boolean => ITEMS[f]?.tap === 'eat';
  const wobble = (secs = 0.7, size = 0.1, k = calm() ? size * 0.2 : size): void => d.play1(id, secs, (q, l) => { const a = Math.sin(q * Math.PI * 5) * (1 - q) * k; if (def.place === 'wall') l.o.rotation.set(0, pose.rot * Math.PI / 2, a, 'YXZ'); else if (def.place === 'hang') l.o.rotation.set(a * 1.6, pose.rot * Math.PI / 2, a * 2, 'YXZ'); else { l.o.rotation.set(0, pose.rot * Math.PI / 2, a, 'YXZ'); l.o.scale.y = 1 + Math.sin(q * Math.PI * 4) * (1 - q) * k * 0.4; } });
  const petals = (cols: string[], many = 14): void => d.puff(top, { cols, n: many, up: 1.1, out: 0.7, size: 0.035, life: 1.3, fall: 0.35, flat: true });
  // Turn a little towards us, so her face shows.
  if (def.tap !== 'seat' && !def.seats) { const a = Math.atan2(X + pose.x - me.x, Z + pose.z - me.z) * 180 / Math.PI; if (Math.abs(a) > 75) me.faceAngle(Math.sign(a || 1) * 75); }
  switch (def.tap) {
    case 'lamp': { const lit = i.lit ? 0 : 1; tone(lit ? 900 : 700, lit ? 1400 : 420, 0.07, 0.1, 'triangle'); d.patch(id, { lit }); d.play1(id, 0.35, (q, l) => l.o.scale.setScalar(1 + Math.sin(q * Math.PI) * 0.05)); if (lit) d.puff(top, { cols: ['#fff1b8', '#ffd95e'], n: 7, up: 0.7, out: 0.4, size: 0.025, life: 0.7, fall: 0 }); break; }
    // One more candle each time; after the last one they go out together.
    case 'candles': { const all = def.parts.reduce((m, q) => Math.max(m, /^glow\d$/.test(q.g ?? '') ? +q.g![4]! : 0), 1); const lit = (i.lit ?? 0) >= all ? 0 : (i.lit ?? 0) + 1; const f = lit ? 520 + lit * 55 : 500; tone(f, lit ? f * 1.02 : 300, lit ? 0.5 : 0.2, 0.08, 'triangle'); d.patch(id, { lit }); if (lit) d.puff(top, { cols: ['#fff1b8', '#ffd95e'], n: 5, up: 0.7, out: 0.3, size: 0.02, life: 0.7, fall: 0 }); if (lit === all) { w.say(me, ['star', 'heart'], 1.8); me.act('cheer', 1.4); } break; }
    case 'tv': { const lit = ((i.lit ?? 0) + 1) % 4; sfx.tap(); d.patch(id, { lit }); if (lit) { w.say(me, [['cat', 'hanger', 'note'][lit - 1]!], 1.8); me.act('laugh', 1.6); [523, 659, 784].forEach((f, k) => tone(f * [1, 1.12, 0.9][lit - 1]!, f, 0.14, 0.06, 'triangle', k * 0.09)); } else tone(600, 200, 0.12, 0.07); break; }
    case 'open': {
      const list = FUNNY[def.id] ?? ['plush-bow', 'cupcake', 'boba']; const what = list[n % list.length]!; const l = d.furniture.loose(what, n % 3, ITEMS[what]!.light ? 1 : 0); g.loose.add(l); l.o.visible = false; const s = Math.sin(pose.rot * Math.PI / 2); const c = Math.cos(pose.rot * Math.PI / 2); const wall = def.place === 'wall'; const h = wall ? pose.y - 0.1 : pose.y + Math.min(def.size[1] * 0.55, 1.05); let said = false; let gone = false; tone(240, 420, 0.16, 0.09, 'triangle');
      d.play1(id, 3, (q, o) => {
        hinge(o, visit(q, 0.13, 0.86)); const u = (q - 0.12) / 0.7; l.o.visible = u > 0 && u < 1; if (!l.o.visible) return; if (!said) { said = true; sfx.pop(); w.say(me, [food(what) ? 'yum' : 'laugh'], 1.8); me.act('laugh', 1.7); }
        const out = visit(u, 0.25, food(what) ? 0.72 : 0.8); const bite = food(what) && u > 0.72; if (bite && !gone) { gone = true; sfx.pop(); d.puff(l.o.position, { cols: ['#f0c68a', '#ffd0e2', '#c98f5f'], n: 14, up: 0.6, out: 0.5, size: 0.025, life: 0.6 }); }
        l.o.position.set(pose.x + s * (def.size[2] / 2 - 0.15 + out * 0.45), h + out * 0.12 + Math.sin(Math.min(1, u * 4) * Math.PI) * 0.3, pose.z + c * (def.size[2] / 2 - 0.15 + out * 0.45)); l.o.rotation.y = pose.rot * Math.PI / 2 + Math.sin(u * 14) * 0.4; l.o.scale.setScalar(Math.max(0.02, bite ? 1 - (u - 0.72) / 0.28 : out));
      }, () => { g.loose.delete(l); d.furniture.free(l); });
      break;
    }
    case 'seat': case 'water': if (def.seats && (def.tap === 'seat' || n % 2 === 0 || def.id === 'claw-tub' || def.id === 'hot-tub' || def.id === 'mh-hot-tub')) {
      const spots = def.seats.map((r) => { const q = { ...r, p: perch(def, r) }; const s = Math.sin(pose.rot * Math.PI / 2); const c = Math.cos(pose.rot * Math.PI / 2); return { q, x: X + pose.x + q.p[0] * c + q.p[2] * s, y: pose.y + q.p[1], z: Z + pose.z - q.p[0] * s + q.p[2] * c }; }); spots.sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)); const s = spots[0]!;
      const on = room4(d, i, def, s.q.p, s.q.ry ?? 0, s.q.pose === 'lie'); const face = (pose.rot * 90 + (s.q.ry ?? 0)) * Math.PI / 180;
      me.sit([s.x + Math.sin(face) * on, s.y, s.z + Math.cos(face) * on], pose.rot * 90 + (s.q.ry ?? 0), s.q.pose); tone(300, 180, 0.14, 0.12); d.play1(id, 0.6, (k, l) => { const a = Math.sin(k * Math.PI * 3) * (1 - k) * 0.05; l.o.scale.set(1 + a, 1 - a, 1 + a); }); if (s.q.pose === 'lie') { d.puff(top.clone().setY(pose.y + 0.7), { cols: ['#fffaf6', '#ffe9f2'], n: 10, up: 0.5, out: 0.8, size: 0.05, life: 0.6, fall: 0 }); d.later(0.9, () => { if (me.sitting && me.doll.pose === 'lie') w.say(me, ['sleep'], 2.4); }); }
      if (def.tap === 'water') { sfx.splash(); d.later(0.3, () => suds(d, top)); }
      break;
    }
      sfx.splash(); suds(d, top); d.play1(id, 1.1, (q, l) => { const m = l.parts.get('water'); if (m) m.position.y = Math.sin(q * Math.PI * 6) * 0.012 * (1 - q); }); if (def.id === 'toilet') { [500, 400, 300, 220].forEach((f, k) => tone(f, f * 0.6, 0.25, 0.05, 'sine', 0.1 + k * 0.12)); sfx.giggle(); me.act('laugh', 1.4); } else me.act('work', 1.4); break;
    case 'music': { const own = ownTracks(); const nth = g.music === id ? g.disc + 1 : 0; // her own tracks first, one tap each, then the record that belongs to it, then quiet
      if (nth > own.length) { quiet(d); sfx.tap(); me.act('idle', 0.1); break; } quiet(d); g.music = id; g.turn = 0; d.patch(id, { lit: 1 }); d.hold(id, true); g.disc = nth; if (own[nth]) g.own = playOwn(own[nth]!); else play(def.tune ?? 0); me.faceAngle(0); me.act('dance', 14); w.say(me, ['note', 'heart'], 2.2); break; }
    case 'eat': {
      if (d.eaten.has(id)) { wobble(0.5); w.say(me, ['laugh'], 1.4); break; } d.eaten.add(id); const cols = d.colours(i); let bites = 0; hold(d, def.id, i.col, d.furniture.shapes(def.id, i.col).has('food') ? 'food' : null, 2);
      d.play1(id, 5, (q, l) => { const b = q < 0.08 ? 0 : q < 0.18 ? 1 : q < 0.28 ? 2 : 3; if (b > bites && bites < 3) { bites = b; tone(500 - b * 60, 260, 0.06, 0.12, 'triangle'); d.puff(top, { cols: [...cols, '#f0c68a'], n: 10, up: 0.6, out: 0.45, size: 0.02, life: 0.6 }); if (b === 3) w.say(me, ['yum', 'heart'], 1.8); } const k = q > 0.86 ? ease((q - 0.86) / 0.14) : [1, 0.75, 0.45, 0][b]!; const f = l.parts.get('food'); if (f) sizePart(f, k); else l.o.scale.setScalar(Math.max(0.02, k)); }, () => { d.eaten.delete(id); if (!d.on) sfx.pop(); });
      break;
    }
    case 'spin': { const disco = !!def.light; if (disco) { d.patch(id, { lit: i.lit ? 0 : 1 }); if (!i.lit) { me.faceAngle(0); me.act('dance', 4); d.puff(top, { cols: CONFETTI, n: 26, up: 0.5, out: 2.2, size: 0.03, life: 1.6, fall: 0.25 }); } } sfx.shuffle(); d.play1(id, 2.6, (q, l) => { const m = l.parts.get('spin'); if (m) spinPart(m, ease(q) * Math.PI * 8); }); break; }
    case 'strum': strum(n); wobble(0.8, 0.05); d.puff(top, { cols: CONFETTI, n: 6, up: 1, out: 0.5, size: 0.04, life: 1, fall: -0.05 }); w.say(me, ['note'], 1.6); me.act('dance', 1.6); break;
    case 'closet': {
      const mirror = !def.id.startsWith('closet-') && (def.place !== 'floor' || def.id === 'arch-mirror'); if (mirror) { sfx.sparkle(); d.puff(top, { cols: ['#ffffff', '#ffe08a', '#ffc4d9'], n: 12, up: 0.4, out: 0.6, size: 0.022, life: 0.9, fall: 0 }); me.act(n % 2 ? 'cheer' : 'wave', 1.6); w.say(me, ['heart'], 1.6); wobble(0.5, 0.02); if (!def.id.startsWith('arch')) break; }
      if (def.hinge) { tone(240, 420, 0.16, 0.09, 'triangle'); d.play1(id, 2.4, (q, l) => hinge(l, visit(q, 0.18, 0.82))); d.puff(d.top(i, -def.size[1] / 2), { cols: CONFETTI, n: 10, up: 0.8, out: 0.6, size: 0.03, life: 0.9, flat: true }); } else if (!mirror) { wobble(0.6, 0.03); sfx.pop(); }
      if (WARDROBE) d.later(0.55, () => w.sheet('wardrobe', def.opens ? { slot: def.opens } : undefined)); else if (!mirror) { w.say(me, ['hanger', 'heart'], 1.8); me.act('cheer', 1.5); }
      break;
    }
    case 'dispense': { [0, 1, 2, 3, 4].forEach((k) => tone(700 + k * 90, 500, 0.05, 0.07, 'triangle', k * 0.07)); wobble(0.7, 0.05); const s = Math.sin(pose.rot * Math.PI / 2); const c = Math.cos(pose.rot * Math.PI / 2); const at = new THREE.Vector3(pose.x + s * 0.28, 0.5, pose.z + c * 0.28); [0, 0.15, 0.3].forEach((t) => d.later(t, () => d.puff(at, { cols: ['#ff5a92', '#ffd95e', '#5fc9b8', '#5a9bf0', '#ff9d4d', '#9a72e8'].slice(n % 3), n: 5, up: 0.5, out: 0.7, size: 0.05, life: 1.9, fall: 1.4, box: [0.03, 0.02, 0.03] }))); w.say(me, ['yum'], 1.6); me.act('laugh', 1.5); break; }
    case 'type': { me.act('work', 1.8); for (let k = 0; k < 9; k++) tone(900 + (k * 37 % 5) * 90, 700, 0.03, 0.05, 'square', k * 0.13); d.play1(id, 1.5, (q, l) => { const m = l.parts.get('spin'); if (m) spinPart(m, q * 20, true); l.o.position.y = pose.y + Math.abs(Math.sin(q * 28)) * 0.006 * (1 - q); }); [0.2, 0.6, 1].forEach((t) => d.later(t, () => d.puff(top, { cols: CONFETTI, n: 5, up: 0.8, out: 0.6, size: 0.035, life: 0.8, flat: def.id !== 'easel' }))); d.later(1.6, () => w.say(me, ['star'], 1.6)); break; }
    case 'ring': { if (def.id === 'rotary-phone') { [0, 0.45].forEach((t) => { for (let k = 0; k < 5; k++) tone(k % 2 ? 1500 : 1260, 1300, 0.05, 0.05, 'triangle', t + k * 0.05); }); d.play1(id, 1, (q, l) => { const m = l.parts.get('wig'); if (m) { m.position.y = Math.abs(Math.sin(q * 30)) * 0.03 * (1 - q); m.rotation.z = Math.sin(q * 40) * 0.08 * (1 - q); } }); d.later(0.9, () => { me.act('phone', 2.2); w.say(me, [['laugh', 'heart'], ['yum', 'laugh'], ['cat', 'heart']][n % 3]!, 2.2); }); } else { const k = def.id === 'tall-clock' ? 0.5 : 1; [0, 1, 2].forEach((q) => tone([784, 659, 523][q]! * k, [784, 659, 523][q]! * k, 0.5, 0.09, 'triangle', q * 0.3)); if (def.id === 'cuckoo-clock') w.say(top.clone().add(d.at), ['bird'], 1.6); d.play1(id, 1.6, (q, l) => { const m = l.parts.get('sway'); const a = Math.sin(q * Math.PI * 6) * (1 - q); if (m) m.rotation.z = a * 0.02; l.o.rotation.set(0, pose.rot * Math.PI / 2, a * 0.03, 'YXZ'); }); } break; }
    case 'gaze': { const time = store.get().time; sfx.sparkle(); d.play1(id, 1.6, (q, l) => l.o.rotation.set(0, pose.rot * Math.PI / 2 + Math.sin(q * Math.PI * 2) * 0.35, 0)); d.later(0.7, () => { w.say(me, [[['star', 'moon'], ['moon', 'heart']], [['bird', 'heart'], ['sun', 'laugh']]][time === 'night' ? 0 : 1]![n % 2]!, 2.2); me.act('cheer', 1.4); }); if (time === 'night') d.puff(top, { cols: ['#fff6d8', '#ffd95e'], n: 12, up: 1.4, out: 0.8, size: 0.03, life: 1.4, fall: 0 }); break; }
    case 'bloom': { const cols = d.colours(i); [0, 2, 4].forEach((k) => tone(660 + k * 110, 700 + k * 130, 0.2, 0.06, 'triangle', k * 0.05)); d.play1(id, 1.1, (q, l) => { const m = l.parts.get('sway') ?? l.o; const s = 1 + Math.sin(Math.min(1, q * 1.6) * Math.PI) * 0.18; if (m === l.o) m.scale.setScalar(s); else sizePart(m as THREE.Mesh, s); l.o.rotation.set(0, pose.rot * Math.PI / 2, Math.sin(q * 16) * 0.05 * (1 - q), 'YXZ'); }); petals([...cols, '#ff9ec4', '#fff1b8', '#8fd6a0']); w.say(me, ['spring'], 1.5); break; }
    case 'read': if (i.item === 'city-storybook') { me.act('phone', 2.4); w.sheet('books', { open: i.col }); break; }
      if (i.item.startsWith('lib-')) { void import('./library/athome').then((h) => h.readAtHome(d, i), () => { wobble(0.6, 0.06); }); break; } // a picture book from the library
      d.puff(top, { cols: ['#fffaf0', '#fff1d8'], n: 9, up: 1, out: 0.5, size: 0.05, life: 0.9, flat: true }); [0, 1, 2].forEach((k) => tone(1800, 1200, 0.04, 0.03, 'triangle', k * 0.14)); wobble(0.6, 0.06); me.act('phone', 2.4); w.say(me, [['heart', 'laugh'], ['star', 'moon'], ['cat', 'yum'], ['map', 'star']][n % 4]!, 2.4); break;
    case 'steam': sfx.steam(); wobble(1.2, 0.04); [0, 0.25, 0.5, 0.75].forEach((t) => d.later(t, () => d.puff(top, { cols: ['#ffffff', '#fdf3fa'], n: 4, up: 0.7, out: 0.12, size: 0.055, life: 1.1, fall: -0.15, box: [0.03, 0.01, 0.03] }))); if (def.id === 'kettle') tone(1500, 2300, 0.9, 0.035, 'sine', 0.3); d.later(1, () => { hold(d, 'boba', 2, null, 2.4); w.say(me, ['mug', 'heart'], 2); }); break;
    case 'pop': if (def.id === 'party-hats') { sfx.star(); wobble(0.6, 0.12); petals(CONFETTI, 24); me.act('cheer', 1.8); break; } tone(500, 90, 0.09, 0.2, 'square'); d.puff(d.top(i, -0.35), { cols: CONFETTI, n: 46, up: 1.1, out: 1.2, size: 0.045, life: 1.5, fall: 0.6, flat: def.id !== 'pinata', box: [0.25, 0.25, 0.2] }); me.act('cheer', 2); d.play1(id, 3, (q, l) => { const k = q < 0.06 ? 1 + q * 3 : q < 0.6 ? 0.02 : ease((q - 0.6) / 0.4); const m = l.parts.get('sway'); if (m) sizePart(m, k); }, () => { if (!d.on) sfx.pop(); }); break;
    case 'fish': sfx.splash(); d.play1(id, 6, (q, l) => { for (const [k, s] of [['swim', 1], ['swim2', -1]] as const) { const m = l.parts.get(k); if (m) { const c = m.geometry.boundingBox!.getCenter(new THREE.Vector3()); const a = Math.sin(q * Math.PI * 6) * s; const f = Math.cos(q * Math.PI * 6) * s >= 0 ? 1 : -1; m.scale.x = f; m.position.set(a * 0.14 + (f < 0 ? c.x * 2 : 0), Math.sin(q * 30 + s) * 0.02, 0); } } }); [0, 0.8, 1.6].forEach((t) => d.later(t, () => d.puff(top, { cols: ['#ffffff', '#cfeeff'], n: 5, up: 0.8, out: 0.2, size: 0.03, life: 0.9, fall: -0.1, box: [0.3, 0.02, 0.05] }))); w.say(me, ['fish', 'heart'], 2); me.act('wave', 1.6); break;
    case 'snap': if (def.id === 'toaster') { tone(500, 900, 0.05, 0.12, 'square'); sfx.pop(); d.play1(id, 1.2, (q, l) => { const m = l.parts.get('food'); if (m) m.position.y = Math.max(0, Math.sin(Math.min(1, q * 1.5) * Math.PI)) * 0.4; l.o.scale.y = 1 - Math.sin(Math.min(1, q * 4) * Math.PI) * 0.1; }); w.say(me, ['yum'], 1.5); me.act('laugh', 1.3); break; } me.faceAngle(0); me.act('cheer', 2.2); d.later(0.8, () => { sfx.snip(); d.puff(me.doll.group.position.clone().sub(d.at).setY(1.1), { cols: ['#ffffff', '#fff1b8'], n: 24, up: 0.6, out: 1.2, size: 0.03, life: 0.6, fall: 0 }); w.say(me, ['camera', 'heart'], 1.8); }); wobble(0.5, 0.03); break;
    case 'unpack': d.play1(id, 0.55, (q, l) => { hinge(l, ease(q * 1.4)); l.o.scale.y = 1 + Math.sin(q * Math.PI * 2) * 0.1; }, () => d.unpack(id)); tone(300, 520, 0.2, 0.09, 'triangle'); break;
    default: {
      if (def.place === 'rug') { sfx.pop(); d.play1(id, 0.8, (q, l) => { const a = Math.sin(q * Math.PI * 3) * (1 - q); l.o.scale.set(1 + a * 0.05, 1, 1 - a * 0.05); }); me.act('dance', 2); d.puff(new THREE.Vector3(me.x - X, 0.06, me.z - Z), { cols: ['#fffaf6', ...d.colours(i)], n: 10, up: 0.4, out: 0.7, size: 0.035, life: 0.7 }); break; }
      if (SHAKY(def.id)) { sfx.sparkle(); wobble(0.9, 0.05); d.puff(d.top(i, -0.2), { cols: CONFETTI, n: 16, up: 0.2, out: 0.4, size: 0.03, life: 1.6, fall: 0.3, flat: true, box: [0.7, 0.1, 0.1] }); me.act('cheer', 1.4); break; }
      if (def.id === 'plush-bow' || def.id === 'jumbo-pillow') { [900, 1250].forEach((f, k) => tone(f, f * 1.3, 0.08, 0.09, 'triangle', k * 0.1)); d.play1(id, 0.7, (q, l) => { const a = Math.sin(q * Math.PI * 4) * (1 - q) * 0.25; l.o.scale.set(1 + a, 1 - a, 1 + a); }); w.say(me, ['heart'], 1.6); me.act('laugh', 1.4); break; }
      if (def.id === 'royal-cat') { sfx.meow(); w.say(top.clone().add(d.at), ['cat'], 1.6); wobble(0.7, 0.05); me.act('laugh', 1.5); break; }
      const kids = d.state.items.filter((k) => k.on === id); if (def.surfaces && kids.length) { sfx.drop(); d.play1(id, 0.9, (q, l) => { kids.forEach((k, m) => { const c = d.furniture.live.get(k.id); if (c) c.o.position.y = k.y + Math.max(0, Math.sin(Math.min(1, Math.max(0, q * 1.7 - m * 0.12)) * Math.PI)) * 0.16; }); l.o.scale.y = 1 + Math.sin(q * Math.PI * 4) * (1 - q) * 0.02; }); me.act('laugh', 1.3); break; }
      sfx.pop(); wobble(); d.puff(top, { cols: d.colours(i), n: 8, up: 0.8, out: 0.5, size: 0.03, life: 0.8, fall: 0.2 }); w.say(me, [['heart', 'star', 'laugh'][n % 3]!], 1.5); if (def.place === 'wall') me.act('cheer', 1.2); else me.act('laugh', 1.2);
    }
  }
}
const suds = (d: Decorator, at: THREE.Vector3): void => [0, 0.3, 0.6].forEach((t) => d.later(t, () => d.puff(at.clone().setY(Math.min(at.y, 1.2)), { cols: ['#ffffff', '#cfeeff', '#ffe3f0', '#e4d9ff'], n: 7, up: 0.8, out: 0.5, size: 0.045, life: 1.4, fall: -0.08, box: [0.25, 0.05, 0.15] })));
