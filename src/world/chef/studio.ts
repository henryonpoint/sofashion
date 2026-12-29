import * as THREE from 'three';
import * as snd from '../../audio/chef';
import { sfx } from '../../audio/sfx';
import { arrange, BASES, courseOf, DUSTS, FORM, GARNISHES, LAYOUTS, MAINS, MAX_BITS, MAX_LINES, nextDish, PLATES, rest, SAUCES, silk, thin, topAt, withDish, WORDS, type Bit, type Creation, type How, type Line } from '../../game/menu';
import { store } from '../../store';
import { buildBit, buildCreation, freeCreation, seedOf, toneOf } from '../../view/gourmet';
import { bitPicture, floorOf, platePicture } from '../../view/gourmet/pic';
import type { Touch } from '../../view/stage';
import type { Part } from '../../game/types';
import type { Play } from '../play';
import type { World } from '../world';
import type { Brigade } from './brigade';
import { el, pic, type Btn, type Choice, type ChefHud } from './hud';

type Draft = Pick<Creation, 'plate' | 'base' | 'main' | 'sauce' | 'garnish' | 'bits' | 'lines'>; type Tab = 'plate' | 'base' | 'main' | 'sauce' | 'garnish' | 'dust';
const TABS: { id: Tab; pic: string; label: string }[] = [{ id: 'plate', pic: 'x-ch-dish', label: 'Plate' }, { id: 'base', pic: 'x-ch-base', label: 'Base' }, { id: 'main', pic: 'x-ch-main', label: 'Main' }, { id: 'sauce', pic: 'x-ch-sauce', label: 'Sauce' }, { id: 'garnish', pic: 'x-ch-garnish', label: 'Garnish' }, { id: 'dust', pic: 'x-ch-dust', label: 'Gold' }];
const HOWS: { id: How; pic: string; label: string }[] = [{ id: 'dots', pic: 'x-ch-dots', label: 'Dots' }, { id: 'swirl', pic: 'x-ch-swirl', label: 'Swirl' }, { id: 'brush', pic: 'x-ch-brush', label: 'Brush' }, { id: 'pool', pic: 'x-ch-pool', label: 'Pool' }];
const of = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!; const MAIN = new Set(MAINS.map((q) => q.id)); const SMALL = new Set(GARNISHES.map((q) => q.id));
const group = (k: string): Tab => (MAIN.has(k) ? 'main' : SMALL.has(k) ? 'garnish' : k.startsWith('d-') ? 'dust' : 'base');
/** Where the plate turns: on the island, under its lamp. */
export const TABLE = new THREE.Vector3(0.35, 0.94, 0.20);
/** Dark velvet with a golden seam under the plate, so that the food shines. */
export const CLOTH: Part[] = [{ s: 'box', d: [1.10, 0.006, 0.92], c: '#17302f', r: 0, f: 'velvet' }, { s: 'box', d: [1.04, 0.0015, 0.006], p: [0, 0.006, 0.43], c: '#c99a4a', r: 0 }, { s: 'box', d: [1.04, 0.0015, 0.006], p: [0, 0.006, -0.43], c: '#c99a4a', r: 0 }, { s: 'box', d: [0.006, 0.0015, 0.86], p: [0.52, 0.006, 0], c: '#c99a4a', r: 0 }, { s: 'box', d: [0.006, 0.0015, 0.86], p: [-0.52, 0.006, 0], c: '#c99a4a', r: 0 }];
/** What she was making when she stopped, kept until the game is closed. */
let kept: { d: Draft; id: string | null; name: [string, string]; on: boolean } | null = null;

/** Her drawing table for food: choose by picture, then everything on the plate moves with her finger. */
export class Studio {
  private d: Draft; private id: string | null; private name: [string, string]; private on = true; private spin = new THREE.Group(); private cloth: THREE.Group; private body: THREE.Group | null = null; private live: THREE.Object3D | null = null; private tab: Tab = 'plate'; private how: How = 'dots'; private dust = 'd-gold'; private past: string[] = []; private own = false; private looks = 0; private seed = 1; private mode: 'edit' | 'name' | 'end' = 'edit';
  private carry: { b: Bit; dx: number; dz: number; x0: number; y0: number; moved: boolean } | null = null; private line: Line | null = null; private turning = false; private still = 0; private last: [number, number] | null = null; private sprinkled = 0; private wants = false; gone = false; private t = 0; private lineT = 0;
  constructor(private g: Play, private w: World, private hud: ChefHud, private team: Brigade, from: Creation | null, private over: (saved: Creation | null) => void) {
    const k = !from && kept ? kept : null; if (k) { this.d = k.d; this.id = k.id; this.name = k.name; this.on = k.on; this.own = true; }
    else if (from) { this.d = copy(from); this.id = from.id; this.name = [...from.name]; this.on = from.on; this.own = true; }
    else { const sweet = Math.random() < 0.4; const b = of(BASES.filter((q) => (q.course === 'sweet') === sweet)).id; const m = of(MAINS.filter((q) => (q.course === 'sweet') === sweet)).id; const r = { plate: of(PLATES).id, base: b, main: m, sauce: of(SAUCES).id, garnish: sweet ? ['raspberry', 'star'] : ['viola', 'sprig'] }; this.seed = Math.floor(Math.random() * 900); this.d = { ...r, ...arrange(r, 'moon', this.seed) }; this.id = null; this.name = [of(WORDS.first), of(WORDS.last)]; }
    const { x, y, z } = TABLE; this.cloth = g.make(CLOTH); this.cloth.position.set(x, y, z); g.make([{ s: 'cyl', d: [0.150, 0.012], c: '#c99a4a', n: 44, f: 'metal' }, { s: 'cyl', d: [0.144, 0.009], p: [0, 0.011, 0], c: '#1c2f33', n: 44, f: 'gloss' }], this.spin); this.spin.position.set(x, y, z); this.spin.scale.setScalar(0.01); g.add(this.spin);
    team.away = true; w.me.halt(); w.me.doll.group.visible = false; hud.show(true); this.build(); this.look(); this.edit(); w.busy = true; w.grab = { down: (q) => { this.down(q); return true; }, drag: (q, dx) => this.drag(q, dx), up: () => this.up(), tap: (q) => { this.tapped(q); return true; } }; sfx.sparkle();
  }
  private look(low = false): void { const wide = this.hud.wide; const at = TABLE.clone(); const small = this.hud.size[1] < 460; const tall = wide ? (low ? 0.38 : small ? 0.36 : 0.40) : 0.42; at.y += low ? 0.03 : 0.012; if (this.mode !== 'end') { at.z += !wide ? 0.045 : small ? 0.035 : 0.065; } this.g.begin({ at, tall, wide: 0.29, pitch: low ? 32 : 52, yaw: 0, clear: 0.6, ease: 5 }); }
  // ---------- the plate ----------
  private build(): void { if (this.body) freeCreation(this.body); this.body = buildCreation(this.d); this.body.position.y = 0.020; this.spin.add(this.body); }
  private put(o: THREE.Object3D | null): void { if (this.live) freeCreation(this.live); this.live = o; if (o) this.spin.add(o); }
  private note(): void { this.past.push(JSON.stringify(this.d)); if (this.past.length > 30) this.past.shift(); }
  private hop(k = 0.07): void { if (this.body) this.g.fx.jump(this.body, k); }
  private undo(): void { const q = this.past.pop(); if (!q) { this.hop(0.04); return; } this.d = JSON.parse(q) as Draft; sfx.undo(); this.build(); this.edit(); }
  /** Another picture was picked: only that part of the dish changes once she has arranged it herself. */
  private pick(tab: 'base' | 'main', id: string): void {
    this.note(); const d = this.d; const was = d[tab]; d[tab] = id; if (!this.own) { const other = (tab === 'main' ? BASES : MAINS).find((q) => q.id === (tab === 'main' ? d.base : d.main))?.course; const c = (tab === 'main' ? MAINS : BASES).find((q) => q.id === id)?.course; if (c && c !== other) { if (tab === 'main') d.base = c === 'sweet' ? of(['soil', 'sponge', 'vanilla', 'jelly']) : of(['pea', 'corn', 'golden', 'nest']); else d.main = c === 'sweet' ? of(['moonball', 'mirror', 'roseapple', 'cloud']) : of(['scallop', 'mushroom', 'parcel', 'salmon']); d.garnish = c === 'sweet' ? of([['raspberry', 'star'], ['blueberry', 'leafgold'], ['viola', 'gem']]) : of([['viola', 'sprig'], ['pearls', 'frond'], ['round', 'radish']]); } } const fresh = arrange(d, LAYOUTS[this.looks % LAYOUTS.length], this.seed);
    if (!this.own) { d.bits = [...fresh.bits, ...d.bits.filter((b) => group(b.k) === 'dust')]; d.lines = fresh.lines; }
    else { const old = d.bits.filter((b) => group(b.k) === tab); const now = fresh.bits.filter((b) => group(b.k) === tab); const at = old.length ? old : now; const n = Math.max(1, now.length); const bits = now.map((b, i) => { const q = at[i] ?? b; return n === old.length || (n === 1 && old.length) ? { ...b, x: q.x, z: q.z } : b; }); if (n === 1 && old.length > 1) { bits[0]!.x = Math.round(old.reduce((s, b) => s + b.x, 0) / old.length); bits[0]!.z = Math.round(old.reduce((s, b) => s + b.z, 0) / old.length); } const bases = tab === 'base' ? bits : d.bits.filter((b) => group(b.k) === 'base'); const mains = tab === 'main' ? bits : d.bits.filter((b) => group(b.k) === 'main'); d.bits = [...bases, ...mains, ...d.bits.filter((b) => !['base', 'main'].includes(group(b.k)))].slice(0, MAX_BITS); if (tab === 'base') { const l = fresh.lines.filter((q) => q.c === id); d.lines = [...(silk(id) ? l : []), ...d.lines.filter((q) => q.c !== was)].slice(0, MAX_LINES); } }
    sfx.pop(); this.build(); this.hop();
  }
  /** Something small lands near its friends; from there her finger takes it. */
  private add(k: string): void {
    const d = this.d; if (d.bits.length >= MAX_BITS) { this.note(); const i = d.bits.findIndex((b) => group(b.k) === 'garnish'); if (i >= 0) d.bits.splice(i, 1); } else this.note(); const main = d.bits.filter((b) => group(b.k) === 'main'); const n = d.bits.filter((b) => group(b.k) === 'garnish').length; let x = 0; let z = 0;
    for (let i = 0; i < 12; i++) { const m = main[(n + i) % Math.max(1, main.length)] ?? { x: 0, z: 0, k: '' }; const a = Math.random() * 6.3; const r = (FORM[m.k]?.[0] ?? 14) * (0.4 + Math.random()) + 6; x = Math.round(m.x + Math.sin(a) * r); z = Math.round(m.z + Math.cos(a) * r); if (Math.hypot(x, z) < 82 && !d.bits.some((b) => group(b.k) === 'garnish' && Math.hypot(b.x - x, b.z - z) < 11)) break; }
    d.bits.push({ k, x, z, t: Math.round(Math.random() * 359) }); this.own = true; snd.dab(Math.random()); this.build(); this.hop(0.05); const p = this.world(x, z, 0.03); this.g.fx.burst(p, { n: 6, up: 0.25, out: 0.12, fall: 0.5, secs: 0.6, size: 0.008, cols: ['#ffe08a', '#ffffff'] });
  }
  private world(x: number, z: number, up = 0): THREE.Vector3 { return this.spin.localToWorld(new THREE.Vector3(x / 1000, 0.02 + up, z / 1000)); }
  /** The finger on the plate, in millimeters from its middle. */
  private spot(q: Touch): [number, number] { const r = this.w.aim(q).ray; const y = TABLE.y + 0.026; const t = (y - r.origin.y) / r.direction.y; const p = this.spin.worldToLocal(r.origin.clone().addScaledVector(r.direction, t)); return [p.x * 1000, p.z * 1000]; }
  private under(q: Touch): number { // which piece is under the finger: tall things are picked by their middle on the screen
    let best = -1; let near = 1e9; const y = rest(this.d.bits); this.d.bits.forEach((b, i) => { const [r = 8, h = 0] = FORM[b.k] ?? []; if (!h) return; const [sx, sy] = this.hud.at(this.world(b.x, b.z, (y[i]! + h * 0.45) / 1000)); const px = this.px(); const R = Math.max(16, r * px * 0.95, h * px * 0.4); const e = Math.hypot(q.x - sx, q.y - sy) / R - y[i]! * 0.012; if (Math.hypot(q.x - sx, q.y - sy) < R + 5 && e < near) { near = e; best = i; } }); return best;
  }
  private px(): number { const a = this.hud.at(this.world(-50, 0)); const b = this.hud.at(this.world(50, 0)); return Math.hypot(a[0] - b[0], a[1] - b[1]) / 100 || 1; }
  // ---------- the finger ----------
  private down(q: Touch): void {
    this.still = 0; if (this.mode !== 'edit') { this.turning = true; return; } const [x, z] = this.spot(q); const on = Math.hypot(x, z) < 118;
    if (this.tab === 'sauce' && on) { if (this.d.lines.length >= MAX_LINES) { const i = this.d.lines.findIndex((l) => !BASES.some((b) => b.id === l.c)); this.note(); this.d.lines.splice(Math.max(0, i), 1); } else this.note(); this.line = { how: this.how, c: this.d.sauce, p: [Math.round(x), Math.round(z)] }; this.last = [x, z]; this.draw(); return; }
    if (this.tab === 'dust' && on) { this.note(); this.last = null; this.sprinkled = 0; this.shake(x, z); return; }
    const i = this.under(q); if (i < 0) { this.turning = true; return; }
    this.note(); const b = this.d.bits[i]!; this.d.bits.splice(i, 1); this.carry = { b, dx: b.x - x, dz: b.z - z, x0: b.x, y0: b.z, moved: false }; const o = buildBit(b.k, seedOf(b), 1, toneOf(this.d)); this.build(); this.put(o); this.hold(); sfx.pick();
  }
  private hold(): void { const c = this.carry; if (!c || !this.live) return; const { b } = c; const h = topAt(this.d.bits, rest(this.d.bits), b.x, b.z, Math.min(FORM[b.k]?.[0] ?? 8, 9)); const off = Math.hypot(b.x, b.z) > 122; this.live.position.set(b.x / 1000, 0.020 + (floorOf(this.d.plate, b.x, b.z) + h + 9) / 1000, b.z / 1000); this.live.rotation.y = b.t * Math.PI / 180; this.live.scale.setScalar(off ? 0.72 : 1.06); }
  private drag(q: Touch, dx: number): void {
    this.still = 0; if (this.turning) { this.spin.rotation.y += dx * 0.012; return; } const [x, z] = this.spot(q);
    if (this.carry) { const c = this.carry; c.b.x = Math.round(x + c.dx); c.b.z = Math.round(z + c.dz); if (Math.hypot(c.b.x - c.x0, c.b.z - c.y0) > 4) c.moved = true; this.hold(); return; }
    if (this.line) { const [u, v] = this.last!; if (Math.hypot(x - u, z - v) < (this.how === 'dots' ? 15 : 3) || Math.hypot(x, z) > 112) return; this.last = [x, z]; this.line.p.push(Math.round(x), Math.round(z)); this.draw(); if ((this.lineT -= 1) <= 0) { this.lineT = this.how === 'dots' ? 1 : 5; if (this.how === 'dots') snd.dab(Math.random()); else snd.pour(); } return; }
    if (this.tab === 'dust' && this.sprinkled) this.shake(x, z);
  }
  private draw(): void { if (this.line) { const o = buildCreation({ plate: this.d.plate, bits: [], lines: [{ ...this.line, p: thin(this.line.p) }] }, { bare: true }); o.position.y = 0.0206; this.put(o); } }
  private shake(x: number, z: number): void {
    if (Math.hypot(x, z) > 100 || (this.last && Math.hypot(x - this.last[0], z - this.last[1]) < 24)) return; this.last = [x, z]; this.sprinkled++; const n = this.d.bits.filter((b) => b.k.startsWith('d-')).length; if (n >= 12 || this.d.bits.length >= MAX_BITS) { const i = this.d.bits.findIndex((b) => b.k.startsWith('d-')); if (i < 0) return; this.d.bits.splice(i, 1); }
    this.d.bits.push({ k: this.dust, x: Math.round(x), z: Math.round(z), t: this.sprinkled * 53 % 360 }); this.own = true; if (this.dust === 'd-gold') snd.gold(); else snd.dab(0.6); this.g.fx.burst(this.world(x, z, 0.05), { n: 12, up: 0.05, out: 0.10, fall: 0.5, secs: 0.7, size: 0.006, cols: this.dust === 'd-gold' ? ['#ffd673', '#fff3c4'] : this.dust === 'd-snow' ? ['#ffffff'] : this.dust === 'd-petal' ? ['#ff9ab8', '#c79bf0', '#ffd04a'] : ['#fdf0cf', '#2a2228'] }); this.wants = true;
  }
  private up(): void {
    this.turning = false; const c = this.carry; this.carry = null;
    if (c) { this.put(null); if (Math.hypot(c.b.x, c.b.z) > 122) { this.own = true; sfx.whoosh(); } else { const r = Math.hypot(c.b.x, c.b.z); if (r > 104) { c.b.x = Math.round(c.b.x * 104 / r); c.b.z = Math.round(c.b.z * 104 / r); } if (!c.moved) c.b.t = (c.b.t + 40) % 360; else this.own = true; const dusts = this.d.bits.findIndex((b) => b.k.startsWith('d-')); if (dusts >= 0) this.d.bits.splice(dusts, 0, c.b); else this.d.bits.push(c.b); snd.dab(0.2); } this.build(); this.hop(0.035); }
    if (this.line) { const l = this.line; this.line = null; l.p = thin(l.p); this.d.lines.push(l); this.own = true; this.put(null); this.build(); this.edit(); } this.sprinkled = 0; if (this.wants) { this.wants = false; this.build(); }
  }
  private tapped(_q: Touch): void { if (this.mode === 'end') this.hop(0.08); }
  // ---------- the trays ----------
  private edit(): void {
    this.mode = 'edit'; const { hud, d } = this; const r = this.w.stage.renderer; const sheet = (l: readonly { id: string; name: string; col?: string }[], img: (id: string) => string | undefined): Choice[] => l.map((q) => { const i = img(q.id); return { id: q.id, label: q.name, ...(i ? { img: i } : { col: q.col ?? '#ffffff' }) }; });
    hud.roomy(true); hud.corner({ pic: 'x-ch-back', label: 'Back', tap: () => this.leave() }, { pic: 'x-ch-ok', label: 'Done', cls: 'do', tap: () => this.naming() });
    hud.sides([{ pic: 'x-ch-dice', label: 'Surprise me', tap: () => this.shuffle() }, { pic: 'x-ch-undo', label: 'Undo', tap: () => this.undo() }]);
    hud.tabs(TABS.map((t): Btn => ({ pic: t.pic, label: t.label, tap: () => { if (this.tab === t.id) return; this.tab = t.id; sfx.tap(); this.edit(); } })), TABS.findIndex((t) => t.id === this.tab)); hud.wipe();
    if (this.tab === 'plate') hud.choices(sheet(PLATES, (id) => platePicture(r, { plate: id, bits: [], lines: [] }, 116)), d.plate, (id) => { this.note(); d.plate = id; sfx.pop(); this.build(); this.hop(); }, true);
    else if (this.tab === 'base') hud.choices(sheet(BASES, (id) => (silk(id) ? undefined : bitPicture(r, arrange({ ...d, base: id }).bits[0]!.k, 116))), d.base, (id) => this.pick('base', id), true);
    else if (this.tab === 'main') hud.choices(sheet(MAINS, (id) => bitPicture(r, id, 116)), d.main, (id) => this.pick('main', id), true);
    else if (this.tab === 'garnish') hud.choices(sheet(GARNISHES, (id) => bitPicture(r, id, 116)), '', (id) => this.add(id), true);
    else if (this.tab === 'dust') hud.choices(sheet(DUSTS, (id) => bitPicture(r, id, 116)), this.dust, (id) => { this.dust = id; sfx.tap(); }, true);
    else { hud.choices(sheet(SAUCES, () => undefined), d.sauce, (id) => { d.sauce = id; sfx.tap(); }); const box = el('ck-tabs ck-how'); box.append(...HOWS.map((h) => { const b = document.createElement('button'); b.innerHTML = pic(h.pic); b.setAttribute('aria-label', h.label); b.title = h.label; b.setAttribute('aria-pressed', String(h.id === this.how)); b.onclick = () => { this.how = h.id; sfx.tap(); for (const q of box.children) q.setAttribute('aria-pressed', String(q === b)); }; return b; })); hud.put(box); }
  }
  private shuffle(): void { this.note(); this.looks++; this.seed = Math.floor(Math.random() * 900); this.own = false; const small = this.d.bits.filter((b) => group(b.k) === 'garnish').map((b) => b.k); this.d.garnish = [...new Set(small)].slice(0, 3); const q = arrange(this.d, LAYOUTS[this.looks % LAYOUTS.length], this.seed); this.d.bits = q.bits; this.d.lines = q.lines; sfx.shuffle(); this.build(); this.hop(0.12); this.g.fx.burst(this.world(0, 0, 0.05), { n: 14, up: 0.4, out: 0.3, fall: 0.8, secs: 0.7, size: 0.012, cols: ['#ffe08a', '#ffffff', '#ff9ab8'] }); }
  // ---------- its name ----------
  private naming(): void {
    this.mode = 'name'; const { hud } = this; sfx.sparkle(); this.look(true); hud.wipe(); hud.choices(null, '', () => {}); hud.sides([{ pic: 'x-ch-dice', label: 'Surprise me', tap: () => { this.name = [of(WORDS.first), of(WORDS.last)]; sfx.shuffle(); this.words(); } }]);
    hud.corner({ pic: 'x-ch-back', label: 'Back', tap: () => { sfx.tap(); this.mode = 'edit'; this.look(); this.edit(); } }, { pic: 'x-ch-ok', label: 'On the menu', cls: 'do lit', tap: () => this.save() }); this.words();
  }
  private words(): void {
    const box = el('ck-name'); const h = document.createElement('h2'); h.textContent = this.name.join(' '); box.append(h); ([WORDS.first, WORDS.last] as const).forEach((l, i) => { const r = document.createElement('div'); r.append(...l.map((x) => { const b = document.createElement('button'); b.textContent = x; b.setAttribute('aria-pressed', String(this.name[i] === x)); b.onclick = () => { this.name[i] = x; sfx.tap(); h.textContent = this.name.join(' '); for (const q of r.children) q.setAttribute('aria-pressed', String(q === b)); }; return b; })); box.append(r); }); this.hud.below(box);
    for (const r of box.querySelectorAll('div')) { const on = r.querySelector<HTMLElement>('[aria-pressed=true]'); if (on) r.scrollLeft = on.offsetLeft - r.clientWidth / 2 + on.clientWidth / 2; }
  }
  private save(): void {
    const { d, hud } = this; const small = [...new Set(d.bits.filter((b) => group(b.k) === 'garnish').map((b) => b.k))].slice(0, 3); const { menu } = store.get(); const c: Creation = { id: this.id ?? nextDish(menu), name: this.name, ...copy(d), garnish: small.length ? small : d.garnish.slice(0, 3), on: this.on }; const l = withDish(menu, c); if (!l) { this.leave(); return; } store.set({ menu: l }); kept = null; this.mode = 'end'; if (!this.id) { store.earn(6, 1); this.w.life.bump('newdish'); } this.id = c.id;
    hud.wipe(); hud.clear(); hud.show(true); this.look(true); sfx.applause(); sfx.star(); snd.gold(); this.g.later(0.5, () => this.team.yes()); for (let i = 0; i < 4; i++) this.g.later(i * 0.3, () => this.g.fx.burst(this.world(0, 0, 0.09), { n: 20, up: 0.6, out: 0.5, fall: 0.9, secs: 1.1, size: 0.013, cols: ['#ffd673', '#ffffff', '#ffb3c8'] })); const h = el('ck-title', '', 'h2'); h.textContent = this.name.join(' '); hud.put(h); this.g.later(2.9, () => { if (!this.gone) this.close(c); });
  }
  /** She stops: what is on the plate waits for her. */
  leave(): void { if (this.gone) return; sfx.tap(); if (this.mode !== 'end' && (this.own || this.past.length)) kept = { d: this.d, id: this.id, name: this.name, on: this.on }; this.close(null); }
  private close(c: Creation | null): void { if (this.gone) return; this.free(); this.w.busy = false; this.hud.show(false); this.g.end(); this.team.away = false; this.over(c); }
  free(): void { if (this.gone) return; this.gone = true; this.put(null); if (this.body) freeCreation(this.body); this.g.drop(this.spin); this.g.drop(this.cloth); this.w.me.doll.group.visible = true; }
  tick(dt: number): void {
    if (this.gone) return; this.w.me.doll.group.visible = false; this.t += dt; const k = Math.min(1, this.t * 2.2); this.spin.scale.setScalar(0.01 + 0.99 * (1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2)); this.still += dt; const busy = !!this.carry || !!this.line || this.turning; const v = busy ? 0 : this.mode === 'end' ? 1.1 : this.mode === 'name' ? 0.35 : this.still > 4 ? 0.18 * Math.min(1, this.still - 4) : 0; this.spin.rotation.y += v * dt;
  }
}
const copy = (d: Draft): Draft => ({ plate: d.plate, base: d.base, main: d.main, sauce: d.sauce, garnish: [...d.garnish], bits: d.bits.map((b) => ({ ...b })), lines: d.lines.map((l) => ({ ...l, p: [...l.p] })) });
export const waiting = (): boolean => !!kept; export const isSweet = (d: Pick<Creation, 'main'>): boolean => courseOf(d) === 'sweet';
