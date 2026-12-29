import * as THREE from 'three';
import * as snd from '../../../audio/clinic';
import { sfx } from '../../../audio/sfx';
import { DROPS, fizz, taste, WISHES } from '../../../game/clinic';
import type { Part } from '../../../game/types';
import type { Touch } from '../../../view/stage';
import { paint, toyMaterial } from '../../../view/material';
import { stretch } from '../moods';
import { clamp, ease, spot, Step, type View } from '../step';

const V = new THREE.Vector3(); const INK = '#4a4356';
const some = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;

// ---------- the knee that kicks ----------
const HAMMER: Part[] = [{ s: 'box', d: [0.075, 0.034, 0.034], p: [0, -0.017, 0.020], c: '#f0907f', r: 0.012 }, { s: 'tube', d: [0.0078], pts: [[0, 0, 0.022], [0, -0.075, 0.040], [0, -0.165, 0.052]], c: '#e2bd92', n: 6 }];
const DUCK: Part[] = [{ s: 'ball', d: [0.040, 0.030, 0.034], p: [0, -0.03, 0], c: '#ffd34d', n: 14 }, { s: 'ball', d: [0.024, 0.024, 0.024], p: [0.018, 0.012, 0], c: '#ffd34d', n: 12 }, { s: 'cone', d: [0.010, 0.022], p: [0.046, 0.022, 0], e: [0, 0, -90], c: '#ff9a4d', n: 8 }, { s: 'ball', d: [0.0045, 0.0045, 0.0045], p: [0.030, 0.036, 0.016], c: INK, n: 6 }, { s: 'ball', d: [0.0045, 0.0045, 0.0045], p: [0.030, 0.036, -0.016], c: INK, n: 6 }];
/** Tap the knee and the leg kicks all by itself. The third one is a big one. */
export class Hammer extends Step {
  private n = 0; private armed = true; private kickT = 9; private size = 0;
  start(): void { this.tool = this.make(HAMMER); this.tool.visible = false; this.v.hold = 'still'; this.secs = 3.2; this.v.at('knee'); this.v.move = (f) => { const k = this.kickT < 0.16 ? this.kickT / 0.16 : Math.max(0, 1 - (this.kickT - 0.16) / 0.55); const s = this.size * Math.sin(k * Math.PI / 2); f.leg[0].p[2]! += 0.26 * s; f.leg[0].p[1]! += 0.20 * s; f.r.spine[0]! -= 0.10 * s; f.r.head[0]! -= 0.14 * s; }; }
  view(): View { const s = this.v.who?.size ?? 1; return { at: spot(this.v.at('knee')).add(V.set(-0.02, 0.09, 0)), tall: 0.95 * s, wide: 0.72 * s, pitch: 8 }; }
  hint(u: number): THREE.Vector3 { const k = Math.abs(Math.cos(clamp(u) * Math.PI * 3)); return spot(this.v.at('knee'), 0.02).add(V.set(0.13 * k, 0.12 * k, 0)); }
  override press(): void { this.armed = true; }
  override each(dt: number): void {
    this.kickT += dt; if (this.over) return; const p = spot(this.v.at('knee')); const t = this.tool!; t.visible = this.held; if (!this.held) return; const g = this.gap(p); const q = this.plane(p).clone(); t.position.copy(q).add(V.set(0, 0, 0.07)); t.lookAt(this.w.cam.position); t.rotateZ(clamp(g / 0.15) * -0.7);
    if (g > 0.10) this.armed = true; if (g < 0.065 && this.armed && this.kickT > 0.5) { this.armed = false; this.n++; this.kickT = 0; this.size = [0.35, 0.65, 1.25][Math.min(2, this.n - 1)]!; snd.boing(0.8 + this.n * 0.25); this.share = this.n / 3; this.g.fx.burst(p.clone().add(V.set(0, 0, 0.04)), { n: 8 + this.n * 4, up: 0.8, out: 0.7, fall: 1.4, secs: 0.7, size: 0.035 }); this.v.laugh(0.8); this.v.say(this.n < 3 ? ['Boing'] : ['Whoa', 'laugh'], 1.1); if (this.n >= 3) this.duck(p); }
  }
  /** The big kick sends a rubber duck flying; nobody knows where it came from. */
  private duck(p: THREE.Vector3): void { const o = this.v.make(DUCK); const a = p.clone().add(V.set(0, -0.12, 0.14)); this.v.play(1.0, (k) => { o.position.set(a.x + k * 0.36, a.y + Math.sin(k * 2.3) * 0.62, a.z + k * 0.1); o.rotation.set(0, k * 5, k * 11); o.scale.setScalar(1.1); }, () => { sfx.giggle(); this.g.fx.burst(o.position, { n: 12, up: 0.8, out: 0.7, fall: 1.4, secs: 0.8, size: 0.04, cols: ['#ffd34d', '#ffffff'] }); this.v.drop(o); }); this.finish(); }
  override end(): void { this.v.move = null; super.end(); }
}

// ---------- the eye test and new glasses ----------
export const GLASSES: [string, number, string][] = [['reading-glasses', 1, 'Round'], ['cat-readers', 0, 'Cat eye'], ['browline-glasses', 1, 'Browline'], ['chain-glasses', 1, 'With a chain'], ['big-round-shades', 0, 'Big round'], ['oval-shades', 1, 'Oval'], ['aviators', 0, 'Aviators'], ['big-square-shades', 1, 'Big square']];
const ROWS = [['t-cat'], ['s-star', 's-heart'], ['s-moon', 'x-cl-frog', 's-flower'], ['s-strawberry', 't-paw', 's-cupcake', 's-star']];
/** For children: who is that? */
const ZOO = [['t-cow'], ['t-duck', 't-cat'], ['t-sheep', 'x-cl-frog', 't-goat'], ['t-crab', 't-bird', 't-paw', 'x-cl-fox']];
/** Turn the dial until the pictures are sharp, then find a pair that suits. */
export class Eyes extends Step {
  private chart = document.createElement('div'); private dial = document.createElement('div'); private x = 0.08; private want = 0.62; private got = 0; private second = false; private shown = -1; private wearing = 0;
  start(): void {
    const rows = this.a[0] === 'animals' ? ZOO : ROWS; this.want = 0.35 + Math.random() * 0.5; this.x = this.want > 0.6 ? 0.06 : 0.96; this.chart.className = 'cl-chart'; this.chart.innerHTML = rows.map((r, i) => `<div>${r.map((n) => `<p style="width:${[54, 40, 30, 22][i]}px;height:${[54, 40, 30, 22][i]}px">${this.hud.icon(n)}</p>`).join('')}</div>`).join(''); this.hud.put(this.chart); this.dial.className = 'cl-dial'; this.dial.innerHTML = '<i></i><b></b>'; this.hud.put(this.dial); this.secs = 2.2; this.v.hold = 'still'; this.set();
  }
  private set(): void { const b = Math.abs(this.x - this.want) * 22; this.chart.querySelectorAll<HTMLElement>('div').forEach((d) => { d.style.filter = b < 0.5 ? 'none' : `blur(${b.toFixed(1)}px)`; }); (this.dial.lastElementChild as HTMLElement).style.left = `${8 + this.x * 84}%`; }
  view(): View { const s = this.v.who?.size ?? 1; const p = spot(this.v.at('nose')); return this.second ? { at: p.add(V.set(0, 0.05, 0)), tall: 0.62 * s, wide: 0.46 * s, pitch: 2 } : { at: p.add(V.set(0, this.hud.wide ? 0 : 0.17, 0)), tall: (this.hud.wide ? 0.85 : 1.05) * s, wide: 0.6 * s, pitch: 2, yaw: 0 }; }
  private box(): { x: number; y: number; w: number } { const r = this.dial.getBoundingClientRect(); const c = this.w.stage.canvas.getBoundingClientRect(); return { x: r.left - c.left, y: r.top - c.top + r.height / 2, w: r.width }; }
  hint(u: number): [number, number] | null { if (this.second) return null; const b = this.box(); const from = this.want > 0.6 ? 0.06 : 0.96; const k = from + (this.want - from) * ease(clamp(u / 0.55)); return [b.x + b.w * (0.08 + k * 0.84), b.y]; }
  override each(dt: number): void {
    if (this.second || this.over) return; if (this.held && this.at) { const b = this.box(); const g = clamp(((this.at.x - b.x) / b.w - 0.08) / 0.84); this.x += (g - this.x) * Math.min(1, dt * 14); this.set(); const n = Math.round(this.x * 14); if (n !== this.shown) { this.shown = n; sfx.tap(); } } const near = Math.abs(this.x - this.want) < 0.045; if (near && this.held) { this.got += dt; } this.share = clamp(this.got / 0.55); this.chart.style.boxShadow = near ? '0 0 0 8px #8fd3bd,0 14px 30px #4a435644' : ''; if (this.share >= 1) this.frames();
  }
  private frames(): void {
    if (this.a[0] === 'animals') { sfx.ding(); this.v.say(['t-cow', 't-duck', 't-cat'], 1.8); this.v.laugh(1); this.v.later(0.6, () => { this.hud.take(this.dial); this.hud.take(this.chart); }); this.finish(); return; }
    this.second = true; this.held = false; sfx.ding(); this.v.say(['x-cl-glasses', '!'], 1.4); this.v.laugh(0.8); this.hud.take(this.dial); this.v.later(0.35, () => this.hud.take(this.chart)); this.v.refocus(); const auto = this.auto; this.auto = false; if (auto) { this.v.later(0.7, () => this.pick(Math.floor(Math.random() * GLASSES.length))); this.v.later(2.0, () => this.finish()); return; }
    this.hud.choices(GLASSES.map(([, c, n], i) => ({ id: String(i), label: n, pic: `x-cl-g${i}`, n: c })), '', (id) => this.pick(+id)); this.hud.corner(() => this.v.leave(false), { pic: 'x-cl-ok', label: 'Ready', tap: () => { sfx.pick(); if (!this.wearing) this.pick(0); this.v.later(0.3, () => this.finish()); } });
  }
  override doIt(): void { if (!this.second) { super.doIt(); return; } this.pick(Math.floor(Math.random() * GLASSES.length)); this.v.later(0.9, () => this.finish()); }
  private pick(i: number): void { const [id, col] = GLASSES[i]!; const w = this.v.who; const q = this.v.q; if (!w || !q) return; this.wearing++; w.outfit = { ...w.outfit, glasses: { id, col } }; delete w.outfit.hat; sfx.pop(); void q.doll.dress(w.look, w.outfit).then(() => { if (this.v.gone) return; this.v.body.fresh(); this.g.fx.burst(spot(this.v.at('nose'), 0.08), { n: 12, up: 0.5, out: 0.5, fall: 0.8, secs: 0.8, size: 0.03, cols: ['#ffffff', '#ffd95e'] }); this.v.laugh(0.7); if (this.wearing % 3 === 1) this.v.say([some(['thumbs', 'heart', 's-star', 's-wow'])], 1.1); }).catch(() => { /* those stay in the drawer */ }); }
  override end(): void { this.hud.choices(null, '', () => {}); super.end(); }
}

// ---------- a fizzy drink ----------
const bottle = (c: string): Part[] => [{ s: 'lathe', d: [24], pts: [[0.0, 0], [0.030, 0.002], [0.034, 0.010], [0.034, 0.066], [0.030, 0.078], [0.013, 0.090], [0.011, 0.108], [0.0, 0.110]], p: [0, -0.115, 0], c }, { s: 'cyl', d: [0.0348, 0.028], p: [0, -0.092, 0], c: '#fffdf8', n: 24, r: 0.001 }, { s: 'ball', d: [0.012, 0.011, 0.006], p: [0, -0.089, 0.0335], c, n: 10 }, { s: 'cyl', d: [0.0135, 0.020], p: [0, -0.012, 0], c: '#fffdf8', n: 16 }];
const TABLE: Part[] = [{ s: 'cyl', d: [0.30, 0.022], p: [0, -0.022, 0], c: '#f3dcc0', n: 32 }, { s: 'cyl', d: [0.022, 0.62], p: [0, -0.64, 0], c: '#dcb268', n: 12 }, { s: 'cyl', d: [0.18, 0.016], p: [0, -0.655, 0], c: '#dcb268', n: 24 }];
/** Drops of color into a glass, as in the picture they dream of. Any drink fizzes; a right one sparkles. */
export class Fizz extends Step {
  private wish: readonly number[] = [1, 1, 0]; private n = [0, 0, 0]; private o: THREE.Group[] = []; private glass!: THREE.Group; private drink!: THREE.Mesh<THREE.BufferGeometry, THREE.Material>; private level = 0; private col = new THREE.Color('#e9f7fb'); private to = new THREE.Color('#e9f7fb'); private armed = [true, true, true]; private pour = 0; private root!: THREE.Group; private dream: HTMLElement | null = null; private order: number[] = []; private wait = 0; private drinkT = -1;
  start(): void {
    this.wish = some(WISHES); this.order = this.wish.flatMap((k, i) => Array<number>(k).fill(i)); this.secs = 1.4 * this.order.length + 0.6; this.root = this.make(TABLE); const h = this.v.body.top(); this.root.position.set(h.x + 0.02, 0.86 * (this.v.who && this.v.who.size < 0.9 ? 0.94 : 1), h.z + 0.62); DROPS.forEach((c, i) => { const b = this.make(bottle(c), this.root); b.position.set((i - 1) * 0.115, 0.118, 0.10 - Math.abs(i - 1) * 0.03); this.o.push(b); });
    this.glass = this.make([{ s: 'cyl', d: [0.036, 0.010], p: [0, 0, 0], c: '#ffffff', n: 20 }, { s: 'torus', d: [0.044, 0.0032], p: [0, 0.115, 0], e: [90, 0, 0], c: '#ffffff', n: 24 }, { s: 'tube', d: [0.0055], pts: [[0.01, 0.02, 0], [0.030, 0.13, 0], [0.036, 0.155, 0], [0.066, 0.170, 0]], c: '#f0907f', n: 8 }], this.root); this.glass.position.set(0, 0, -0.06);
    const g = new THREE.CylinderGeometry(0.0425, 0.036, 1, 22).translate(0, 0.5, 0); paint(g, '#ffffff'); this.drink = this.v.add(new THREE.Mesh(g, this.v.keep(toyMaterial())), this.glass); this.drink.position.y = 0.010; this.drink.scale.y = 0.001; const wall = this.v.add(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.0375, 0.112, 22, 1, true).translate(0, 0.06, 0), this.v.keep(new THREE.MeshBasicMaterial({ color: '#e4f4f8', transparent: true, opacity: 0.30, depthWrite: false }))), this.glass); wall.renderOrder = 3;
    this.dream = document.createElement('div'); this.dream.className = 'cl-wish'; this.dream.innerHTML = `<svg viewBox="0 0 32 32"><path d="M8 7h16l-2.500 21h-11z" fill="#eef8fa"/><path d="M8.700 12h14.600l-1.900 15h-10.800z" fill="${fizz(this.wish)}"/><path d="M8 7h16l-2.500 21h-11z" fill="none" stroke="#4a4356" stroke-width="1.600" stroke-linejoin="round"/><path d="M19 7l3-5h4" fill="none" stroke="#f0907f" stroke-width="2.200" stroke-linecap="round"/><g fill="#fff"><circle cx="13" cy="21" r="1.300"/><circle cx="17" cy="17" r="1.600"/><circle cx="18" cy="24" r="1"/></g></svg><i></i><i></i>`; this.hud.put(this.dream); this.v.hold = 'still'; this.v.eyes(this.root.position.clone());
  }
  view(): View { return { at: this.root.position.clone().add(V.set(0, 0.17, -0.1)), tall: 0.74, wide: 0.52, pitch: 9 }; }
  private neck(i: number): THREE.Vector3 { return this.o[i]!.getWorldPosition(new THREE.Vector3()).add(V.set(0, -0.06, 0.03)); }
  hint(u: number): THREE.Vector3 { const n = this.order.length; const at = clamp(u) * n; const i = Math.min(n - 1, Math.floor(at)); const k = clamp((at - i) / 0.4); return this.neck(this.order[i]!).add(V.set(0, -0.13 * (1 - ease(k)), 0)); }
  override press(): void { this.armed = [true, true, true]; }
  override each(dt: number): void {
    if (this.dream) { const [a, b] = this.hud.at(this.v.body.top()); this.dream.style.transform = `translate(${clamp(a + 44, 10, this.hud.size[0] - 90)}px,${Math.max(66, b - 40)}px)`; }
    const all = this.n.reduce((s, q) => s + q, 0); const most = this.order.length; this.level += (all / most * 0.092 - this.level) * Math.min(1, dt * 3.5); this.drink.scale.y = Math.max(0.001, this.level); this.drink.visible = this.level > 0.002; this.col.lerp(this.to, Math.min(1, dt * 4)); if (this.drinkT < 0) paint(this.drink.geometry, `#${this.col.getHexString()}`);
    this.pour = Math.max(0, this.pour - dt); this.o.forEach((b, i) => { const on = this.pour > 0 && this.now === i; const k = on ? Math.sin(Math.min(1, (0.85 - this.pour) / 0.3) * Math.PI / 2) : 0; const x = (i - 1) * 0.115; b.rotation.z += ((on ? (i === 2 ? 1.9 : -1.9) : 0) - b.rotation.z) * Math.min(1, dt * 10); b.position.lerp(V.set(on ? (i === 2 ? 0.075 : -0.075) : x, 0.118 + k * 0.13, on ? -0.05 : 0.10 - Math.abs(i - 1) * 0.03), Math.min(1, dt * 10)); });
    if (this.over) return; if (this.beat <= 0 && all) { this.beat = 0.22; const p = this.glass.getWorldPosition(new THREE.Vector3()).add(V.set((Math.random() - 0.5) * 0.05, 0.02 + this.level, 0.02)); this.g.fx.burst(p, { n: 2, up: 0.35, out: 0.1, fall: -0.3, secs: 0.7, size: 0.016, cols: ['#ffffff'], ring: true }); }
    if (all >= most) { this.wait += dt; if (this.wait > 1.0 && this.drinkT < 0) this.sip(); return; }
    if (this.held && this.pour <= 0) this.o.forEach((_, i) => { const g = this.gap(this.neck(i)); if (g > 0.085) this.armed[i] = true; if (g < 0.056 && this.armed[i] && this.pour <= 0) { this.armed[i] = false; this.now = i; this.pour = 0.85; sfx.pick(); this.v.later(0.32, () => { this.n[i]!++; this.to.set(fizz(this.n)); this.share = this.n.reduce((s, q) => s + q, 0) / most; sfx.bubbles(); const p = this.glass.getWorldPosition(new THREE.Vector3()).add(V.set(0, 0.11, 0)); this.g.fx.burst(p, { n: 9, up: 0.5, out: 0.2, fall: 1.4, secs: 0.6, size: 0.022, cols: [DROPS[i]!, '#ffffff'] }); }); } });
  }
  private now = 0;
  private sip(): void {
    this.drinkT = 0; const good = taste(this.n, this.wish) > 0.98; if (this.dream) { this.hud.take(this.dream); this.dream = null; } const g = this.glass; const from = g.position.clone(); const mouth = spot(this.v.at('mouth'), 0.05).add(V.set(-0.05, -0.13, 0)); this.root.worldToLocal(mouth); this.share = 1; const full = this.level;
    this.v.play(0.55, (k) => { g.position.lerpVectors(from, mouth, ease(k)); g.position.y += Math.sin(k * Math.PI) * 0.05; }, () => { for (let i = 0; i < 3; i++) this.v.later(i * 0.3, () => snd.gulp()); this.v.play(0.95, (k) => { this.level = full * (1 - k); this.drink.scale.y = Math.max(0.001, this.level); this.n = [0, 0, 0]; g.rotation.z = -0.3 * k; }, () => { g.visible = false; this.v.later(0.25, () => { snd.burp(); this.v.talk(0.6); const m = spot(this.v.at('mouth'), 0.04); this.g.fx.burst(m, { n: 14, up: 0.6, out: 0.4, fall: -0.4, secs: 1.4, size: 0.05, cols: [fizz(this.wish), '#ffffff'], ring: true }); this.v.say(good ? ['heart', 's-star'] : ['Burp', 'laugh'], 1.5); this.finish(); }); }); });
  }
  override end(): void { this.v.eyes(null); super.end(); }
}

// ---------- hiccups ----------
const CURES = [['x-cl-breath', 'Hold your breath'], ['x-cl-surprise', 'Surprise'], ['x-cl-tickle', 'Tickle'], ['x-cl-sip', 'Sip'], ['music', 'Sing']] as const;
/** Everybody knows a cure for hiccups. The first ones only make it sillier. */
export class Hiccup extends Step {
  private used: number[] = []; private on = false; private hicT = 9; private next = 1.4;
  start(): void { this.v.hold = 'still'; this.tray(); this.v.move = (f) => { const k = this.hicT < 0.22 ? Math.sin(this.hicT / 0.22 * Math.PI) : 0; f.hip[1]! += k * 0.05; f.r.chest[0]! -= k * 0.12; f.r.head[0]! -= k * 0.25; for (const l of f.leg) l.p[1]! += k * 0.05; }; }
  private tray(): void { this.hud.choices(CURES.map(([p, n], i) => ({ id: String(i), label: n, pic: p })).filter((_, i) => !this.used.includes(i)), '', (id) => this.cure(+id)); }
  view(): View { const s = this.v.who?.size ?? 1; const p = this.v.body.top(); return { at: p.add(V.set(0, -0.22 * s, 0)), tall: 1.12 * s, wide: 0.86 * s, pitch: 4 }; }
  hint(): null { return null; }
  override each(dt: number): void {
    this.hicT += dt; if (this.over) return; if (this.auto && !this.on) { const l = CURES.map((_, i) => i).filter((i) => !this.used.includes(i)); this.cure(some(l)); } if (!this.on && (this.next -= dt) < 0) { this.next = 2.3; this.hic(); }
  }
  private hic(): void { this.hicT = 0; snd.hic(); this.v.say(['Hic!'], 0.9); this.v.talk(0.25); this.g.fx.burst(spot(this.v.at('mouth'), 0.04), { n: 4, up: 0.7, out: 0.3, fall: -0.2, secs: 0.9, size: 0.04, cols: ['#bfe6f2', '#ffffff'], ring: true }); }
  private cure(i: number): void {
    if (this.on || this.over) return; this.on = true; this.used.push(i); this.hud.choices(null, '', () => {}); const v = this.v; const m = spot(v.at('mouth'), 0.05); const last = this.used.length >= 3; let secs = 2.2; sfx.pick();
    if (i === 0) { const o = v.make([{ s: 'ball', d: [0.05, 0.056, 0.05], p: [0, 0, 0], c: '#f58fa8', n: 20 }, { s: 'cone', d: [0.012, 0.018], p: [0, -0.016, 0], c: '#e8708c', n: 10 }]); v.play(1.3, (k) => { const s = 0.3 + ease(k) * 1.7 + Math.sin(k * 40) * 0.02; o.scale.setScalar(s); o.position.copy(m).add(V.set(0, -0.02 - s * 0.01, 0.05 + s * 0.02)); if (this.beat <= 0) { this.beat = 0.3; snd.creak(k); } }, () => { sfx.whoosh(); snd.burp(); const a = o.position.clone(); v.play(0.9, (k) => { o.position.set(a.x + Math.sin(k * 17) * 0.24 * k, a.y + k * 0.42 + Math.cos(k * 13) * 0.1, a.z + 0.05); o.rotation.z = k * 20; o.scale.setScalar(2 * (1 - k * 0.8)); }, () => { sfx.pop(); v.drop(o); }); }); secs = 2.5; }
    if (i === 1) { const o = v.make([{ s: 'box', d: [0.16, 0.13, 0.16], p: [0, 0, 0], c: '#8fd3bd', r: 0.014 }, { s: 'box', d: [0.166, 0.03, 0.05], p: [0, 0.05, 0.06], c: '#f5a3b5', r: 0.008 }, { s: 'flat', shape: 'star', d: [0.07, 0.07, 0.006], p: [0, 0.025, 0.083], c: '#ffd95e', n: 3 }]); const j = v.make([...Array.from({ length: 6 }, (_, q): Part => ({ s: 'torus', d: [0.028, 0.006], p: [0, q * 0.018, 0], e: [84, 0, 0], c: q % 2 ? '#ffffff' : '#f5a3b5', n: 14 })), ...DUCK.map((d): Part => ({ ...d, p: [d.p![0], d.p![1] + 0.14, d.p![2]] }))], o); j.visible = false; const p0 = v.body.top().add(V.set(0.27, -0.42, 0.22)); v.play(0.45, (k) => { o.position.copy(p0).add(V.set(0.3 * (1 - k), -0.3 * (1 - ease(k)), 0)); }, () => { for (let q = 0; q < 6; q++) v.later(q * 0.13, () => snd.bone(q % 5)); v.later(0.85, () => { j.visible = true; snd.boing(1.3); this.hicT = 0; v.say(['!'], 0.8); v.laugh(1.2); this.g.fx.burst(p0.clone().add(V.set(0, 0.2, 0)), { n: 20, up: 1.6, out: 1.1, fall: 2.4, secs: 1, size: 0.045 }); v.play(0.9, (k) => { const s = 1 + Math.sin(k * 22) * 0.4 * (1 - k); j.scale.set(1.2, 1.2 * s, 1.2); j.position.y = 0.10; }, () => { v.later(0.4, () => v.drop(o)); }); }); }); secs = 3; }
    if (i === 2) { const o = v.make([{ s: 'tube', d: [0.003], pts: [[0, 0, 0], [0.01, 0.08, 0.006], [0.0, 0.18, 0.012]], c: '#fffdf8', n: 6 }, ...Array.from({ length: 7 }, (_, q): Part => ({ s: 'ball', d: [0.022 - q * 0.002, 0.014, 0.004], p: [0.002, 0.072 + q * 0.016, 0.008], c: q % 2 ? '#c3a8ee' : '#dccbf6', n: 10 }))]); const p = spot(v.at('neck')).add(V.set(-0.02, -0.20, 0.10)); v.play(1.7, (k) => { o.position.copy(p).add(V.set(Math.sin(k * 40) * 0.035, 0.02, 0.02)); o.rotation.z = -2.5 + Math.sin(k * 40) * 0.35; if (this.beat <= 0) { this.beat = 0.42; sfx.giggle(); v.laugh(0.5); } }, () => v.drop(o)); }
    if (i === 3) { const o = v.make([{ s: 'cyl', d: [0.036, 0.10, 0.030], p: [0, -0.05, 0], c: '#cfeaf5', n: 20 }, { s: 'torus', d: [0.036, 0.003], p: [0, 0.05, 0], e: [90, 0, 0], c: '#ffffff', n: 20 }, { s: 'flat', shape: 'heart', d: [0.03, 0.03, 0.003], p: [0, -0.012, 0.0355], c: '#f0907f', n: 3 }]); v.play(1.7, (k) => { const q = ease(clamp(k * 3)); o.position.copy(m).add(V.set(-0.16 * (1 - q), -0.20 * (1 - q) - 0.045, 0.035)); o.rotation.x = -0.5 * clamp((k - 0.3) * 2); if (k > 0.33 && this.beat <= 0) { this.beat = 0.3; snd.gulp(); } }, () => v.drop(o)); }
    if (i === 4) { for (let q = 0; q < 6; q++) v.later(q * 0.27, () => { snd.song(q, 0.12); v.talk(0.18); this.g.fx.burst(m.clone().add(V.set((q % 2 ? 1 : -1) * 0.05, 0.04, 0)), { n: 3, up: 0.7, out: 0.4, fall: -0.2, secs: 1, size: 0.04, cols: ['#8a6fd0', '#f0788c', '#ffcf4d'] }); }); v.say(['music', 'music', 'music'], 1.7); }
    this.share = this.used.length / 3; v.later(secs, () => { if (this.over) return; if (last) { v.say(['...'], 0.9); v.later(1.1, () => { sfx.star(); v.say(['!', 'heart'], 1.6); this.finish(); }); } else { this.hic(); v.later(0.7, () => { this.on = false; this.next = 2.3; if (!this.auto) this.tray(); }); } });
  }
  override end(): void { this.v.move = null; this.hud.choices(null, '', () => {}); super.end(); }
}

// ---------- eyes that follow a light ----------
/** Move the little light and both eyes go with it. Collect the stars. */
export class Follow extends Step {
  private stars: { o: THREE.Object3D; p: THREE.Vector3; got: boolean }[] = []; private lamp = new THREE.Vector3();
  start(): void {
    this.v.hold = 'still'; this.secs = 3.4; this.tool = this.make([{ s: 'ball', d: [0.013, 0.013, 0.013], p: [0, -0.013, 0], c: '#fff3b0', n: 14, g: 'glow' }, { s: 'cyl', d: [0.0105, 0.075], p: [0, -0.095, 0], c: '#8fb596', n: 14 }, { s: 'cyl', d: [0.013, 0.014], p: [0, -0.028, 0], c: '#fffdf8', n: 14 }]); this.tool.visible = false; const s = this.v.who?.size ?? 1; const c = spot(this.v.at('nose')).add(V.set(0, 0.03, 0.10));
    ([[-0.20, 0.02], [-0.11, 0.19], [0.10, 0.20], [0.21, 0.03], [0.0, -0.13]] as const).forEach(([x, y], i) => { const o = this.make([{ s: 'flat', shape: 'star', d: [0.055, 0.055, 0.014], p: [0, 0, 0], c: ['#ffcf4d', '#f5a3b5', '#8fd3bd', '#8fc1ea', '#c3a8ee'][i]!, n: 4 }]); const p = c.clone().add(V.set(x * s, y * s, 0)); o.position.copy(p); this.g.fx.jump(o, 0.2); this.stars.push({ o, p, got: false }); });
  }
  view(): View { const s = this.v.who?.size ?? 1; return { at: spot(this.v.at('nose')).add(V.set(0, 0.04, 0)), tall: 0.74 * s, wide: 0.56 * s, pitch: 1 }; }
  hint(u: number): THREE.Vector3 | null { const l = this.auto ? this.stars : this.stars.filter((q) => !q.got); if (!l.length) return null; if (l.length === 1) return l[0]!.p.clone(); const at = clamp(u / 0.92) * (l.length - 1); const i = Math.min(l.length - 2, Math.floor(at)); return l[i]!.p.clone().lerp(l[i + 1]!.p, ease(at - i)); }
  override each(dt: number): void {
    this.stars.forEach((q, i) => { q.o.rotation.y = Math.sin(this.t * 2 + i) * 0.5; }); if (this.over) return; const t = this.tool!; t.visible = this.held; if (!this.held || !this.at) { return; } const q = this.plane(this.stars[0]!.p, this.at, this.lamp); t.position.copy(q); t.rotation.z = -0.25; this.v.eyes(V.copy(q).add(new THREE.Vector3(0, 0, 0.12))); this.v.move = (f) => { const c = this.stars[4]!.p; f.r.head[1]! += clamp((this.lamp.x - c.x) * 0.7, -0.2, 0.2); f.r.head[0]! -= clamp((this.lamp.y - c.y - 0.12) * 0.5, -0.12, 0.12); };
    if (this.beat <= 0) { this.beat = 0.09; this.g.fx.burst(q, { n: 1, up: 0.05, out: 0.05, fall: 0.2, secs: 0.6, size: 0.022, cols: ['#fff3b0'] }); }
    for (const s of this.stars) if (!s.got && this.gap(s.p) < 0.055) { s.got = true; const n = this.stars.filter((x) => x.got).length; snd.bone(n + 1); this.g.fx.burst(s.p, { n: 12, up: 0.5, out: 0.6, fall: 1, secs: 0.7, size: 0.035 }); this.share = n / 5; const b = this.v.things.get('swirl'); if (b) b.scale.setScalar(1 - n * 0.12); this.v.play(0.3, (k) => s.o.scale.setScalar(1 + k * 0.6 - k * k * 1.6), () => { s.o.visible = false; }); if (n >= 5) { t.visible = false; this.v.say(['x-cl-glasses', 'thumbs'], 1.4); this.finish(); } }
    void dt;
  }
  override end(): void { this.v.eyes(null); this.v.move = null; super.end(); }
}

// ---------- moving together ----------
/** Stand up and stretch, side by side: slide a finger the way the arms should go, and stay there a moment. Balancing works the same, on one leg. */
export class Together extends Step {
  private list: string[]; private i = 0; private k = 0; private k2 = 0; private from: Touch | null = null; private stay = 0; private side = 0; private tree: boolean;
  constructor(v: ConstructorParameters<typeof Step>[0], a: string[], tree: boolean) { super(v, a); this.tree = tree; this.list = tree ? ['tree'] : ['up', 'left', 'right']; }
  start(): void { this.secs = this.tree ? 4.6 : 5.4; this.v.stand(); const f = (fr: Parameters<typeof stretch>[0], t: number): void => { stretch(fr, this.list[Math.min(this.i, this.list.length - 1)]!, this.k2, t); if (this.tree) { fr.r.spine[2]! += this.side * 0.16 * this.k2; fr.r.head[2]! -= this.side * 0.12 * this.k2; } }; this.v.move = f; this.w.me.doll.tune = f; }
  view(): View { const [x, z] = this.v.site.front; return { at: new THREE.Vector3(x - 0.05, 0.92, z - 0.14), tall: 2.1, wide: 1.62, pitch: 5, clear: 2 }; }
  private way(): [number, number] { return ({ up: [0, -1], tree: [0, -1], left: [-1, -0.25], right: [1, -0.25] } as Record<string, [number, number]>)[this.list[Math.min(this.i, this.list.length - 1)]!]!; }
  hint(u: number): [number, number] { const [a, b] = this.hud.size; const [x, y] = this.way(); const n = this.auto ? this.list.length : 1; const l = (clamp(u, 0, 0.9999) * n) % 1; const k = ease(clamp(l / 0.35)) * Math.min(a, b) * 0.34; return [a * 0.5 + x * k - x * k * 0.3, b * 0.60 + y * k]; }
  override press(p: Touch): void { this.from = { ...p }; }
  override each(dt: number): void {
    const [a, b] = this.hud.size; const [x, y] = this.way(); let go = 0; if (this.held && this.at && !this.over) { this.from ??= { ...this.at }; const d = ((this.at.x - this.from.x) * x + (this.at.y - this.from.y) * y) / (Math.min(a, b) * 0.24); if (d < 0) this.from = { ...this.at }; go = clamp(d); this.side = clamp((this.at.x - a / 2) / (a * 0.35), -1, 1); } else { this.from = null; this.side *= 1 - Math.min(1, dt * 4); }
    this.k = go; if (this.over) this.k = Math.max(0, this.k2 - dt * 3); this.k2 += (this.k - this.k2) * Math.min(1, dt * 7); if (this.over) return; const need = this.tree ? 2.4 : 0.55; if (this.k2 > 0.8) { this.stay += dt * (this.tree ? 1 - Math.abs(this.side) * 0.5 : 1); if (this.beat <= 0) { this.beat = this.tree ? 0.4 : 0.2; if (this.tree) { snd.bone(Math.floor(this.stay / 0.4)); const q = this.v.q!; this.g.fx.burst(new THREE.Vector3(q.x - 0.36, 1.6, q.z + 0.1), { n: 4, up: 0.6, out: 0.7, fall: 0.8, secs: 0.9, size: 0.05 }); } else snd.creak(0.4 + this.stay); } } else this.stay = Math.max(0, this.stay - dt * 0.3);
    this.share = (this.i + clamp(this.stay / need)) / this.list.length; this.hud.ring(this.held && this.stay > 0 ? this.hud.at(V.set(this.v.q!.x - 0.36, 0.02, this.v.q!.z + 0.1)) : null, clamp(this.stay / need));
    if (this.stay >= need) { this.stay = 0; this.i++; this.from = null; snd.boing(1.2); this.v.laugh(0.7); this.v.say([this.i >= this.list.length ? 'thumbs' : 'Ahh'], 0.9); const b2 = this.v.things.get('swirl'); if (b2) this.v.play(0.4, (k) => b2.scale.setScalar(0.5 * (1 - k) + 0.001), () => { b2.visible = false; }); if (this.i >= this.list.length) this.finish(); }
  }
  override end(): void { this.w.me.doll.tune = null; this.v.move = null; this.v.sitDown(); super.end(); }
}

// ---------- a plush with an open seam ----------
/** Zigzag across the seam with a big wool needle and it closes; a plush does not mind at all. */
export class Stitch extends Step {
  private pts: THREE.Vector3[] = []; private n = 0; private dots: THREE.Object3D[] = [];
  start(): void { const a = this.v.at('seam'); this.secs = 3; for (let i = 0; i < 7; i++) { const p = new THREE.Vector3((i % 2 ? 1 : -1) * 0.030, 0.045 - i * 0.015, 0.004); this.pts.push(p); const d = this.make([{ s: 'ball', d: [0.0055, 0.0055, 0.003], p: [0, -0.0055, 0], c: '#ffffff', n: 9 }], a.o); d.position.copy(p); this.dots.push(d); } this.tool = this.make([{ s: 'cone', d: [0.0035, 0.085], p: [0, 0, 0.0], e: [90, 0, 0], c: '#dcb268', n: 8 }, { s: 'torus', d: [0.007, 0.002], p: [0, 0, 0.006], c: '#dcb268', n: 12 }, { s: 'tube', d: [0.0024], pts: [[0, 0, 0.005], [0.03, 0.03, 0.02], [0.02, 0.07, 0.03], [0.07, 0.09, 0.03]], c: '#e8708c', n: 10 }]); this.tool.visible = false; }
  view(): View { return { at: spot(this.v.at('seam')).add(V.set(0, 0.03, 0)), tall: 0.42, wide: 0.34, pitch: 2 }; }
  private world(i: number): THREE.Vector3 { const o = this.v.at('seam').o; o.updateWorldMatrix(true, false); return this.pts[Math.min(6, i)]!.clone().applyMatrix4(o.matrixWorld); }
  hint(u: number): THREE.Vector3 { const from = this.auto ? 0 : Math.max(0, this.n - 1); const k = clamp(u / 0.95) * (6 - from) + from; const i = Math.min(5, Math.floor(k)); return this.world(i).lerp(this.world(i + 1), ease(k - i)); }
  override each(): void {
    this.dots.forEach((d, i) => { d.visible = i >= this.n; d.scale.setScalar(i === this.n ? 1.5 + Math.sin(this.t * 7) * 0.4 : 1); }); if (this.over) return; const t = this.tool!; t.visible = this.held; if (!this.held || !this.at) return; const c = this.world(3); t.position.copy(this.plane(c)).add(V.set(0, 0, 0.03)); t.lookAt(V.copy(this.w.cam.position).add(new THREE.Vector3(0.5, 0.7, 0))); let more = true; while (more && this.n < 7) { more = false; if (this.gap(this.world(this.n)) < 0.020) { more = true; if (this.n) this.thread(this.pts[this.n - 1]!, this.pts[this.n]!); this.n++; snd.stitch(); this.share = this.n / 7; const h = this.v.things.get('tear'); if (h) { h.scale.x = Math.max(0.12, 1 - this.share); h.scale.z = Math.max(0.05, 1 - this.share); } if (this.n % 3 === 0) sfx.giggle(); } }
    if (this.n >= 7) { t.visible = false; const h = this.v.things.get('tear'); if (h) h.visible = false; const b = this.v.make([{ s: 'flat', shape: 'heart', d: [0.018, 0.018, 0.006], p: [0, -0.060, 0.006], c: '#e8708c', n: 4 }], this.v.at('seam').o); this.g.fx.jump(b, 0.4); this.v.say(['heart', 'heart'], 1.6); this.finish(); }
  }
  private thread(a: THREE.Vector3, b: THREE.Vector3): void { const m = a.clone().lerp(b, 0.5); this.v.make([{ s: 'tube', d: [0.0030], pts: [[a.x, a.y, 0.002], [m.x, m.y, 0.0065], [b.x, b.y, 0.002]], c: '#e8708c', n: 6 }], this.v.at('seam').o); }
}
