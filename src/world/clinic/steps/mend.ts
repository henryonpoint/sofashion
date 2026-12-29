import * as THREE from 'three';
import * as snd from '../../../audio/clinic';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import type { Touch } from '../../../view/stage';
import { toyMaterial } from '../../../view/material';
import { paint } from '../../../view/material';
import { Bits } from '../bits';
import { BONE, FaceFilm, PersonBody, type Hit } from '../body';
import { image } from '../card';
import type { Choice } from '../hud';
import { blob } from '../signs';
import { clamp, ease, spot, Step, wayOut, type View } from '../step';

const V = new THREE.Vector3(); const DIR = new THREE.Vector3(0.64279, -0.76604, 0);
const COLS: [string, string][] = [['Rose', '#f5a3b5'], ['Mint', '#8fd3bd'], ['Sky', '#8fc1ea'], ['Lemon', '#ffd970'], ['Lilac', '#c3a8ee'], ['Coral', '#ff9a80'], ['Cream', '#fff3df'], ['Night', '#4b4a78']];
const STICK = ['s-star', 's-heart', 's-flower', 'x-cl-frog', 's-strawberry', 's-moon', 't-paw', 's-cupcake'];

// ---------- a pattern in two colors ----------
export type Print = 'plain' | 'dots' | 'stripes' | 'hearts' | 'stars' | 'check' | 'daisy' | 'leopard' | 'rainbow';
export const PRINTS: Print[] = ['plain', 'dots', 'stripes', 'hearts', 'stars', 'check', 'daisy', 'leopard', 'rainbow'];
export function pattern(x: CanvasRenderingContext2D, W: number, H: number, col: string, p: Print, k = 1): void {
  x.fillStyle = col; x.fillRect(0, 0, W, H); const dark = col === '#4b4a78'; const ink = dark ? '#ffe9a8' : '#ffffff'; x.fillStyle = x.strokeStyle = ink; const S = 32 * k; const each = (f: (a: number, b: number, i: number) => void): void => { let i = 0; for (let b = 0; b <= H / S + 1; b++) for (let a = 0; a <= W / S + 1; a++) f((a + (b % 2) * 0.5) * S, b * S, i++); };
  if (p === 'dots') each((a, b) => { x.beginPath(); x.arc(a, b, S * 0.18, 0, 7); x.fill(); }); if (p === 'stripes') { x.lineWidth = S * 0.36; for (let i = -H; i < W + H; i += S) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H * 0.6, H); x.stroke(); } }
  if (p === 'hearts') each((a, b) => { const r = S * 0.24; x.beginPath(); x.moveTo(a, b + r); x.bezierCurveTo(a - r * 2, b - r * 0.2, a - r, b - r * 1.4, a, b - r * 0.4); x.bezierCurveTo(a + r, b - r * 1.4, a + r * 2, b - r * 0.2, a, b + r); x.fill(); });
  if (p === 'stars') each((a, b, i) => { const r = S * (i % 3 ? 0.18 : 0.28); x.beginPath(); for (let j = 0; j < 10; j++) { const q = j * 0.6283 - 1.57; const s = j % 2 ? r * 0.45 : r; x.lineTo(a + Math.cos(q) * s, b + Math.sin(q) * s); } x.fill(); });
  if (p === 'check') { x.globalAlpha = 0.45; for (let a = 0; a < W; a += S) x.fillRect(a, 0, S / 2, H); for (let b = 0; b < H; b += S) x.fillRect(0, b, W, S / 2); x.globalAlpha = 1; }
  if (p === 'daisy') each((a, b) => { x.fillStyle = ink; for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(a + Math.cos(j * 1.047) * S * 0.16, b + Math.sin(j * 1.047) * S * 0.16, S * 0.11, 0, 7); x.fill(); } x.fillStyle = '#ffc94d'; x.beginPath(); x.arc(a, b, S * 0.09, 0, 7); x.fill(); });
  if (p === 'leopard') each((a, b, i) => { x.lineWidth = S * 0.12; x.strokeStyle = dark ? '#ffe9a8' : '#6b4a3a'; x.beginPath(); x.arc(a, b, S * 0.2, i * 1.3, i * 1.3 + 4.2); x.stroke(); x.fillStyle = '#c98a5a'; x.beginPath(); x.arc(a, b, S * 0.1, 0, 7); x.fill(); });
  if (p === 'rainbow') ['#ff9a9a', '#ffc98a', '#ffe88a', '#a8e0b0', '#9cc8f2', '#c9b0f0'].forEach((c, i, l) => { x.fillStyle = c; x.fillRect(0, H * i / l.length, W, H / l.length + 1); });
}
const prints = new Map<string, string>();
/** A small picture of a print for the tray. */
export function swatch(p: Print, col: string): string { const k = p + col; let s = prints.get(k); if (!s) { const c = document.createElement('canvas'); c.width = c.height = 64; pattern(c.getContext('2d')!, 64, 64, col, p, 0.8); s = c.toDataURL('image/png'); prints.set(k, s); } return s; }

// ---------- a designer cast ----------
const ROLL: Part[] = [{ s: 'cyl', d: [0.030, 0.052], p: [0, -0.026, 0.034], c: '#fffaf0', n: 20 }, { s: 'cyl', d: [0.012, 0.054], p: [0, -0.027, 0.034], c: '#e2bd92', n: 12 }];
const SEG = 26; const RND = 26;
/** Wind it round and round, then make it beautiful: a color, a print, stickers, and whatever a finger draws. It stays on. */
export class Cast extends Step {
  private cv = document.createElement('canvas'); private art = document.createElement('canvas'); private tex!: THREE.CanvasTexture; private mesh!: THREE.Mesh<THREE.BufferGeometry, THREE.Material>; private col = '#fff3df'; private print: Print = 'plain'; private deco = false; private tab: 'color' | 'print' | 'sticker' | 'pen' = 'color'; private pen = '#f0788c'; private stick = ''; private last: THREE.Vector2 | null = null; private from: THREE.Vector3 | null = null; private wound = 0; private made2 = 0; private tabs: HTMLElement | null = null; private marks = 0;
  start(): void {
    this.v.hold = 'arm'; this.v.cast = this; this.secs = 2.6; this.cv.width = this.art.width = 512; this.cv.height = this.art.height = 512; this.tex = this.v.keep(new THREE.CanvasTexture(this.cv)); this.tex.colorSpace = THREE.NoColorSpace; this.tex.anisotropy = 4; const mat = this.v.keep(toyMaterial({ map: this.tex, cloth: true })); this.repaint();
    // round the forearm, a little wider at the elbow, with an opening for the thumb
    const g = new THREE.BufferGeometry(); const P: number[] = []; const U: number[] = []; const I: number[] = []; const n = new THREE.Vector3(0, 0, 1); const b = new THREE.Vector3().crossVectors(DIR, n); const from = new THREE.Vector3(0.247, 0.879, 0); const len = 0.212;
    for (let i = 0; i <= SEG; i++) { const k = i / SEG; const r = 0.0465 - 0.0125 * ease(clamp(k * 1.25)) + 0.004 * Math.max(0, k - 0.8) * 5; const lip = i === 0 || i === SEG ? 0.90 : 1; for (let j = 0; j <= RND; j++) { const a = j / RND * Math.PI * 2; const p = from.clone().addScaledVector(DIR, len * (k + j / RND / SEG * 0.6)).addScaledVector(n, Math.cos(a) * r * lip).addScaledVector(b, Math.sin(a) * r * lip); P.push(p.x, p.y, p.z); U.push(1 - k, j / RND + 0.25); } }
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RND; j++) { const q = i * (RND + 1) + j; I.push(q, q + RND + 1, q + 1, q + 1, q + RND + 1, q + RND + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); paint(g, '#ffffff'); this.tex.wrapT = THREE.RepeatWrapping; this.tex.needsUpdate = true;
    (mat as THREE.ShaderMaterial).side = THREE.DoubleSide; this.mesh = this.v.add(new THREE.Mesh(g, mat), (this.v.body as PersonBody).bone(BONE.foreL)); this.mesh.frustumCulled = false; g.setDrawRange(0, 0); this.tool = this.make(ROLL); this.tool.visible = false; this.v.later(0.5, () => { this.v.again('arm'); });
  }
  private along(u: number, side = 0): THREE.Vector3 { const m = this.v.q!.doll.limb(BONE.foreL, new THREE.Matrix4()); return new THREE.Vector3(0.247 + 0.136 * u, 0.879 - 0.162 * u, 0.045).addScaledVector(V.set(0.766, 0.643, 0), side * 0.05).applyMatrix4(m); }
  view(): View { const s = this.v.who?.size ?? 1; return { at: this.along(0.55).add(V.set(0, this.deco ? 0.02 : 0.06, 0)), tall: (this.deco ? 0.46 : 0.60) * s, wide: (this.deco ? 0.36 : 0.46) * s, pitch: 6 }; }
  hint(u: number): THREE.Vector3 { if (this.deco) return this.along(0.3 + 0.4 * u, Math.sin(u * 14) * 0.45); return this.along(u, Math.sin(u * 26) * 0.75); }
  override each(): void {
    const p = this.at; if (this.deco || !p || !this.held) { if (this.tool) this.tool.visible = false; return; } const q = this.along(this.share); const f = this.plane(q, p); const on = f.distanceTo(q) < 0.16; if (this.from && on) { this.wound += Math.min(0.05, f.distanceTo(this.from)); } this.from = f.clone(); const turns = this.wound / 0.078; this.share = Math.min(1, turns / 11);
    if (turns > this.made2 + 0.9) { this.made2 = turns; snd.rip(0.6 + this.share); } this.mesh.geometry.setDrawRange(0, Math.floor(this.share * SEG * RND) * 6); const t = this.tool!; t.visible = on; const a = turns * Math.PI * 2; const m = this.v.q!.doll.limb(BONE.foreL, new THREE.Matrix4()); t.position.copy(this.along(this.share, Math.sin(a) * 0.9)).add(V.set(0, 0, Math.max(-0.02, Math.cos(a) * 0.03))); t.quaternion.setFromRotationMatrix(m).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR)); this.ring(this.share < 1 ? q : null);
    if (this.share >= 1) { t.visible = false; this.hud.ring(null); this.decorate(); }
  }
  private decorate(): void {
    this.deco = true; this.held = false; sfx.sparkle(); this.v.laugh(0.8); this.v.refocus(); this.pick('color'); const auto = this.auto; this.auto = false; if (auto) { this.v.later(0.5, () => this.surprise()); return; }
    this.hud.corner(() => this.v.leave(false), { pic: 'x-cl-ok', label: 'Ready', tap: () => { sfx.pick(); this.finish(); } });
  }
  override doIt(): void { if (this.deco) this.surprise(); else super.doIt(); }
  /** A design made for her: a lovely one every time. */
  private surprise(): void { const c = COLS[Math.floor(Math.random() * COLS.length)]!; this.col = c[1]; this.print = PRINTS[1 + Math.floor(Math.random() * (PRINTS.length - 1))]!; this.repaint(); sfx.sparkle(); const l = [...STICK].sort(() => Math.random() - 0.5).slice(0, 3); l.forEach((s, i) => this.v.later(0.35 + i * 0.3, () => { this.put(s, 120 + i * 130, 256 + (i % 2 ? 48 : -40)); })); this.v.later(1.6, () => this.finish()); }
  private pick(tab: typeof this.tab): void {
    this.tab = tab; const l: Choice[] = tab === 'color' ? COLS.map(([n, c]) => ({ id: c, label: n, col: c })) : tab === 'print' ? PRINTS.map((p) => ({ id: p, label: p, img: swatch(p, this.col) })) : tab === 'pen' ? COLS.map(([n, c]) => ({ id: c, label: n, col: `radial-gradient(circle,${c} 42%,#0000 45%)` })) : STICK.map((s) => ({ id: s, label: s.replace(/^.*-/, ''), pic: s })); if (tab === 'sticker') this.stick ||= STICK[0]!;
    this.hud.choices(l, tab === 'color' ? this.col : tab === 'print' ? this.print : tab === 'pen' ? this.pen : this.stick, (id) => { sfx.pop(); if (tab === 'color') { this.col = id; this.repaint(); } else if (tab === 'print') { this.print = id as Print; this.repaint(); } else if (tab === 'pen') this.pen = id; else this.stick = id; this.g.fx.jump(this.mesh, 0.05); });
    if (this.tabs) this.hud.take(this.tabs); const b = document.createElement('div'); b.className = 'cl-tray cl-tabs'; for (const [id, pic, label] of [['color', 's-drop', 'Color'], ['print', 's-flower', 'Print'], ['pen', 'x-cl-pen', 'Draw'], ['sticker', 's-star', 'Stickers']] as const) { const q = document.createElement('button'); q.setAttribute('aria-label', label); q.setAttribute('aria-pressed', String(id === tab)); q.innerHTML = this.hud.icon(pic); q.onclick = () => { sfx.tap(); this.pick(id); }; b.append(q); } this.tabs = this.hud.put(b);
  }
  private repaint(): void { const x = this.cv.getContext('2d')!; pattern(x, 512, 512, this.col, this.print, 1.9); x.strokeStyle = '#00000010'; x.lineWidth = 3; for (let i = 0; i <= 11; i++) { x.beginPath(); x.moveTo(i * 47, 0); x.lineTo(i * 47 + 20, 512); x.stroke(); } x.drawImage(this.art, 0, 0); if (this.tex) this.tex.needsUpdate = true; }
  private uv(p: Touch): THREE.Vector2 | null { this.mesh.updateWorldMatrix(true, false); const h = this.v.w.aim(p).intersectObject(this.mesh, false)[0]; return h?.uv ? new THREE.Vector2(h.uv.x * 512, ((1 - h.uv.y) % 1 + 1) % 1 * 512) : null; }
  /** One line on the cast by somebody else: `p` from 0 to 512 each way. */
  scribble(a: [number, number], b: [number, number], col: string, wide = 11): void { const c = this.art.getContext('2d')!; c.strokeStyle = col; c.lineWidth = wide; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + 0.1, b[1]); c.stroke(); this.repaint(); }
  /** Where on the cast a finger is, or null. */
  under(p: Touch): THREE.Vector2 | null { return this.uv(p); }
  /** A place on the cast in the world: along it 0 to 1, and to the side. */
  place(u: number, side = 0): THREE.Vector3 { return this.along(u, side); }
  put(name: string, x: number, y: number): void { void image(name).then((i) => { if (!i) return; const c = this.art.getContext('2d')!; for (const o of [-512, 0, 512]) { c.save(); c.translate(x, y + o); c.rotate(-0.7 + this.marks * 0.4 % 0.8); c.shadowColor = '#4a435655'; c.shadowBlur = 5; c.drawImage(i, -44, -38, 88, 76); c.restore(); } this.marks++; this.repaint(); sfx.pop(); }); }
  override press(p: Touch): void { this.from = null; if (!this.deco) return; this.last = this.uv(p); if (!this.last) return; if (this.tab === 'sticker') { this.put(this.stick, this.last.x, this.last.y); this.last = null; return; } this.line(this.last, this.last); }
  override move(p: Touch): void { if (!this.deco || !this.last || this.auto) return; const q = this.uv(p); if (!q) return; if (Math.abs(q.y - this.last.y) < 180) this.line(this.last, q); this.last = q; if (this.beat <= 0) { this.beat = 0.14; sfx.brush(); } }
  private line(a: THREE.Vector2, b: THREE.Vector2): void { const c = this.art.getContext('2d')!; c.strokeStyle = this.tab === 'pen' ? this.pen : this.col === '#fff3df' || this.col === '#ffd970' ? '#f0788c' : '#ffffff'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x + 0.1, b.y); c.stroke(); this.repaint(); }
}

// ---------- pull it off ----------
const TWEEZ: Part[] = [{ s: 'box', d: [0.006, 0.003, 0.11], p: [0.006, 0, 0.062], e: [0, 7, 0], c: '#cfd8df', r: 0.001, f: 'metal' }, { s: 'box', d: [0.006, 0.003, 0.11], p: [-0.006, 0, 0.062], e: [0, -7, 0], c: '#b9c5ce', r: 0.001, f: 'metal' }, { s: 'ball', d: [0.010, 0.006, 0.010], p: [0, -0.004, 0.118], c: '#8fb596', n: 9 }];
/** Take hold and pull: it stretches, it creaks, and then it pops off. */
export class Tug extends Step {
  private id = ''; private o!: THREE.Object3D; private rest = new THREE.Vector3(); private pull = new THREE.Vector3(); private vel = new THREE.Vector3(); private from: THREE.Vector3 | null = null; private strain = 0; private string: THREE.Mesh | null = null; private spotAt = new THREE.Vector3(); private last = 0; private inv = new THREE.Matrix4();
  start(): void {
    this.id = this.a[0] ?? 'splinter'; this.v.hold = this.id === 'splinter' || this.id === 'vase' || this.id === 'bracelet' ? 'hand' : 'still'; const o = this.v.things.get(this.id); this.o = o ?? this.v.make([]); this.o.visible = true; this.rest.copy(this.o.position); this.secs = 2.0; if (this.id === 'splinter' || this.id === 'gum') { this.tool = this.make(TWEEZ); this.tool.visible = false; }
    if (this.id === 'gum') { this.string = this.v.add(new THREE.Mesh(paint(new THREE.CylinderGeometry(0.004, 0.008, 1, 8, 1, true).translate(0, 0.5, 0), '#ff8fc0'), toyMaterial())); this.v.keep(this.string.material as THREE.Material); this.string.visible = false; }
  }
  /** Where it sits now, and which way it comes off. */
  private seat(): THREE.Vector3 { this.o.parent!.updateWorldMatrix(true, false); return this.spotAt.copy(this.rest).applyMatrix4(this.o.parent!.matrixWorld); }
  private way(): THREE.Vector3 { return this.id === 'gum' ? V.set(0.45, 0.85, 0.2).normalize() : this.id === 'key' ? V.set(0.45, 0.85, 0.2).normalize() : this.id === 'splinter' ? V.set(-0.5, -0.3, 0.6).normalize() : V.copy(DIR).transformDirection(this.v.q!.doll.limb(BONE.handL, new THREE.Matrix4())).normalize(); }
  view(): View { const p = this.seat().clone(); const near = this.id === 'splinter'; const s = this.v.who?.size ?? 1; return { at: p.add(V.set(near ? -0.01 : -0.05, near ? 0.0 : this.id === 'gum' ? 0.04 : this.id === 'key' ? 0.10 : 0.02, 0)), tall: (near ? 0.36 : 0.72) * s, wide: (near ? 0.30 : 0.56) * s, pitch: 4 }; }
  private get far(): number { return this.id === 'splinter' ? 0.085 : 0.17; }
  hint(u: number): THREE.Vector3 { const w = this.way().clone(); return this.seat().clone().addScaledVector(w, 0.02 + ease(clamp((u - 0.1) / 0.6)) * this.far * 1.5); }
  override press(p: Touch): void { if (this.gap(this.seat(), p) < 0.13) { this.from = this.plane(this.seat(), p, new THREE.Vector3()); sfx.pick(); } } override lift(): void { this.from = null; }
  override each(dt: number): void {
    if (this.over) return; const s = this.seat(); const goal = new THREE.Vector3(); if (this.from && this.at && this.held) goal.copy(this.plane(s)).sub(this.from).clampLength(0, this.far * 1.6);
    const len = goal.length(); const k = clamp(len / this.far); // it gives a little, and then less and less
    goal.setLength(this.far * 0.5 * (1 - Math.exp(-k * 1.6)) * (len > 0.001 ? 1 : 0)); this.vel.addScaledVector(goal.sub(this.pull), dt * 260).multiplyScalar(Math.exp(-dt * 12)); this.pull.addScaledVector(this.vel, dt); const shake = k > 0.75 ? Math.sin(this.t * 60) * 0.0016 : 0;
    this.inv.copy(this.o.parent!.matrixWorld).invert(); const at = s.clone().add(this.pull); at.x += shake; this.o.position.copy(at.clone().applyMatrix4(this.inv)); const l = this.pull.length(); this.o.scale.set(1 - l * 0.8, 1 + l * 1.6, 1 - l * 0.8);
    if (this.tool) { this.tool.visible = !!this.from; this.tool.position.copy(at); this.tool.lookAt(V.copy(this.w.cam.position).add(new THREE.Vector3(0.5, 0.2, 0))); } if (this.string) { this.string.visible = l > 0.012; const d = this.pull.clone(); this.string.position.copy(s); this.string.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.string.scale.set(1 - k * 0.5, l, 1 - k * 0.5); }
    if (k > 0.8) this.strain += dt; else this.strain = Math.max(0, this.strain - dt); this.share = Math.max(this.share * 0.995, k * 0.6 + clamp(this.strain / 0.5) * 0.4); if (this.from && this.beat <= 0 && Math.abs(k - this.last) > 0.03) { this.beat = 0.1; this.last = k; snd.creak(k); } if (this.from && k > 0.4) this.v.move = (f) => { f.r.spine[2]! += 0.03 * k; f.r.head[2]! += 0.05 * k * Math.sin(this.t * 30); }; this.ring(this.from ? at : null, this.strain / 0.5);
    if (this.strain > 0.5) this.pop(at);
  }
  private pop(at: THREE.Vector3): void {
    snd.plop(); this.v.foam?.near(at, 1, 0); this.hud.ring(null); if (this.string) this.string.visible = false; const o = this.o; const root = this.g.root; const q = new THREE.Quaternion(); o.getWorldQuaternion(q); const s = o.getWorldScale(new THREE.Vector3()); root.add(o); o.position.copy(at); o.quaternion.copy(q); o.scale.setScalar(this.id === 'splinter' ? s.x * 1.25 : s.x); this.g.fx.burst(at, { n: 20, up: 1.2, out: 0.9, fall: 2.4, secs: 0.9, size: 0.04 }); this.v.move = (f) => { const k = Math.max(0, 1 - (this.t - t0) / 0.7); f.r.spine[0]! -= 0.10 * k; f.r.head[0]! -= 0.12 * k; }; const t0 = this.t;
    if (this.tool) { this.tool.visible = false; } const to = at.clone().add(V.set(this.id === 'splinter' ? 0.10 : 0.30, this.id === 'splinter' ? -0.10 : -0.24, 0.10)); this.v.play(0.75, (k) => { o.position.lerpVectors(at, to, k); o.position.y += Math.sin(k * Math.PI) * (this.id === 'splinter' ? 0.10 : 0.22); o.rotateZ(0.16 * (1 - k)); }, () => { sfx.pop(); if (this.id === 'splinter') this.v.say(['x-cl-splinter', 'laugh'], 1.4); else this.v.say([this.id === 'gum' ? 'x-cl-gum' : this.id === 'key' ? 'x-cl-key' : this.id === 'vase' ? 'x-cl-vase' : 'x-cl-bracelet', 'heart'], 1.4); this.v.later(0.5, () => { this.v.things.delete(this.id); this.v.drop(o); }); }); this.finish();
  }
  override end(): void { if (!this.over) { this.o.position.copy(this.rest); this.o.scale.setScalar(1); } super.end(); }
}

// ---------- rub it in, wipe it off, roll it up ----------
const PAD: Record<string, Part[]> = {
  cream: [{ s: 'ball', d: [0.018, 0.018, 0.010], p: [0, -0.018, 0.006], c: '#fffdf6', n: 12 }, { s: 'tube', d: [0.0050], pts: [[0, 0, 0.010], [0.03, -0.045, 0.030], [0.055, -0.095, 0.042]], c: '#e2bd92', n: 6 }], wipe: [{ s: 'box', d: [0.085, 0.065, 0.016], p: [0, -0.032, 0.006], c: '#bfe3ef', r: 0.008 }, { s: 'box', d: [0.086, 0.010, 0.017], p: [0, 0.010, 0.006], c: '#ffffff', r: 0.003 }, { s: 'box', d: [0.086, 0.010, 0.017], p: [0, -0.022, 0.006], c: '#ffffff', r: 0.003 }],
  soap: [{ s: 'box', d: [0.075, 0.048, 0.026], p: [0, -0.024, 0.014], c: '#f7c6d0', r: 0.012 }, { s: 'flat', shape: 'heart', d: [0.022, 0.022, 0.004], p: [0, 0, 0.029], c: '#ffffff', n: 3 }], roller: [{ s: 'cyl', d: [0.022, 0.085], p: [0.0425, 0, 0.022], e: [0, 0, 90], c: '#fffaf0', n: 18 }, { s: 'tube', d: [0.0035], pts: [[0.046, 0, 0.022], [0.056, 0, 0.024], [0.056, -0.02, 0.05], [0.0, -0.028, 0.06], [0, -0.05, 0.075]], c: '#9aa7b5', n: 4 }, { s: 'cyl', d: [0.010, 0.07], p: [0, -0.052, 0.076], e: [152, 0, 0], c: '#8fb596', n: 10 }],
};
const CELLS = 24;
/** Go over it with a finger: cream sinks in, a cloth takes paint off, soap makes foam and a roller picks up every cat hair. */
export class Rub extends Step {
  private how = ''; private where = ''; private map = new Float32Array(CELLS * CELLS); private total = 1; private base: HTMLCanvasElement | null = null; private cream: HTMLCanvasElement | null = null; private white = 0; private first = 0; private last = new THREE.Vector3(); private rolled = 0; private soaped = 0; private easy = 0;
  constructor(v: ConstructorParameters<typeof Step>[0], a: string[], how: string) { super(v, a); this.how = how; }
  start(): void {
    this.where = this.a[0] ?? 'face'; this.tool = this.make(PAD[this.how]!); this.tool.visible = false; this.secs = this.where === 'face' ? 3.6 : 3.2; this.v.hold = this.where === 'hand' ? 'hand' : this.where === 'arm' ? 'arm' : 'still';
    if (this.where === 'face') { const f = (this.v.film ??= new FaceFilm(this.v.q!)); this.base = document.createElement('canvas'); this.base.width = this.base.height = FaceFilm.SIZE; this.base.getContext('2d')!.drawImage(f.cv, 0, 0); this.cream = document.createElement('canvas'); this.cream.width = this.cream.height = FaceFilm.SIZE; const d = f.cx.getImageData(0, 0, FaceFilm.SIZE, FaceFilm.SIZE).data; let n = 0; const s = FaceFilm.SIZE / CELLS; for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) { const a = d[(Math.floor((j + 0.5) * s) * FaceFilm.SIZE + Math.floor((i + 0.5) * s)) * 4 + 3]!; const rx = (i + 0.5) / CELLS * 0.4 - 0.2; const ry = 0.2 - (j + 0.5) / CELLS * 0.4; if (a > 40 && (rx / 0.15) ** 2 + ((ry + 0.01) / 0.13) ** 2 < 1) { this.map[j * CELLS + i] = 1; n++; } } this.total = Math.max(1, n); }
    else if (this.how === 'soap') { this.v.foam = new Bits(this.v.body, this.g.root, 'foam', 90); this.v.later(0.5, () => this.v.again('hand')); } else { if (!this.v.fuzz) this.v.bits(this.where === 'arm' ? 'bites' : 'fuzz'); this.first = Math.max(1, this.v.fuzz!.left); }
  }
  view(): View { const s = this.v.who?.size ?? 1; if (this.where === 'face') { const p = spot(this.v.at('nose')); return { at: p.add(V.set(0, 0.03, 0)), tall: 0.62 * s, wide: 0.47 * s, pitch: 2 }; } if (this.how === 'soap') { const p = spot(this.v.at('hand')); return { at: p.add(V.set(-0.04, -0.02, 0)), tall: 0.56 * s, wide: 0.44 * s, pitch: 4 }; } if (this.where === 'arm') return { at: spot(this.v.at('arm')).add(V.set(0, 0.06, 0)), tall: 0.52 * s, wide: 0.44 * s, pitch: 4 }; if (this.where === 'dog') return { at: spot(this.v.at('dog')).add(V.set(0, 0.06, 0)), tall: 0.74, wide: 0.6, pitch: 4 }; return { at: spot(this.v.at('heart')).add(V.set(-0.03, -0.02, 0)), tall: 0.84 * s, wide: 0.62 * s, pitch: 4 }; }
  /** Zigzag over everything that is left. */
  hint(u: number): THREE.Vector3 | null {
    if (this.where === 'face') { const m = this.v.q!.doll.shell.head; m.updateWorldMatrix(true, false); const paint = this.v.plan.trouble.sign !== 'sun'; const k = clamp(u); const y = paint ? 0.085 - k * 0.20 : 0.085 - k * 0.17; const x = Math.sin(k * 32) * 0.125; return new THREE.Vector3(x, y - 0.01, 0.13 - x * x * 3).applyMatrix4(m.matrixWorld); }
    if (this.how === 'soap') { const p = spot(this.v.at('hand')); return p.add(V.set(Math.sin(u * 24) * 0.035, 0.05 - u * 0.12 + Math.cos(u * 24) * 0.02, 0)); }
    const p = this.v.fuzz?.some(this.how === 'roller' ? Math.floor(this.t * 3) : 0); return p ? p.clone() : null;
  }
  override each(dt: number): void {
    const f = this.v.film; if (this.white > 0 && !this.held && this.cream && f) { this.fade(dt); } if (this.over) { if (this.cream) this.fade(dt * 1.5); return; } const h = this.held ? this.hit() ?? this.air() : null; const t = this.tool!; t.visible = !!h; if (!h) { this.ring(null); return; } this.lay(h, 0.006, 0.5); t.rotateZ(Math.sin(this.t * 10) * 0.16); const moved = h.at.distanceTo(this.last); this.last.copy(h.at); this.easy += (Math.min(1, moved / dt / 0.4) - this.easy) * Math.min(1, dt * 8); let got = 0;
    if (this.where === 'face') { if (h.rest) got = this.dab(h.rest, dt); this.share = clamp((1 - this.left() / this.total) / 0.9); this.fade(dt * 0.35); this.compose(); } else if (this.how === 'soap') { const near = h.at.distanceTo(spot(this.v.at('hand'))) < 0.12 || !h.head; if (near && moved > 0.0008 && this.beat <= 0) { const b = this.v.foam!; for (let i = 0; i < 2; i++) { const q: Hit = { ...h, at: h.at.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.045, (Math.random() - 0.5) * 0.045, 0.004)) }; b.add(q, BONE.handL, 0.008 + Math.random() * 0.012); } this.soaped++; got = 1; } this.share = clamp(this.soaped / 26); }
    else { const b = this.v.fuzz!; for (const q of b.list) if (q.to > 0.5 && this.gap(q.world) < (this.how === 'roller' ? 0.055 : 0.030)) { q.need -= dt; if (q.need <= 0) { q.to = 0; got++; if (this.how === 'cream') { sfx.sparkle(); this.g.fx.burst(q.world, { n: 6, up: 0.4, out: 0.3, fall: 0.4, secs: 0.7, size: 0.022, cols: ['#ffffff', '#fff1b8'] }); } } } this.rolled += got; this.share = clamp(1 - (b.left - 1) / this.first); if (b.left <= 0) this.share = 1; }
    if (this.beat <= 0 && (moved > 0.001 || got)) { this.beat = this.how === 'roller' ? 0.13 : 0.24; if (this.how === 'soap') { sfx.bubbles(); this.beat = 0.09; } else if (this.how === 'roller') snd.rip(got ? 1.2 : 0.4); else if (this.how === 'wipe') sfx.brush(); else sfx.brush(); const at = h.at.clone().addScaledVector(h.n, 0.02); if (got > 0.01) this.g.fx.burst(at, { n: this.how === 'soap' ? 2 : 3, up: 0.4, out: 0.3, fall: this.how === 'soap' ? -0.3 : 0.8, secs: 0.8, size: this.how === 'soap' ? 0.04 : 0.02, cols: this.how === 'soap' ? ['#ffffff', '#d8f2ff'] : this.how === 'roller' ? ['#e0a866', '#f3cf9a'] : ['#ffffff', '#fff3c4'], ring: this.how === 'soap' }); }
    if (this.easy > 0.5 && Math.random() < dt * 0.5) this.v.laugh(0.5); this.ring(h.at, this.share); if (this.share >= 1) this.done();
  }
  /** Just beside somebody: the edge of a sleeve still gets clean. */
  private air(): Hit | null { const b = this.v.fuzz; if (!b || this.where === 'face') return null; const q = b.list.find((x) => x.to > 0.5 && this.gap(x.world) < 0.08); return q ? { at: this.plane(q.world).clone(), n: new THREE.Vector3(0, 0, 1), head: false, rest: null } : null; }
  private left(): number { let n = 0; for (const v of this.map) if (v > 0.4) n++; return n; }
  private dab(p: THREE.Vector3, dt: number): number {
    const r = this.how === 'cream' ? 0.042 : 0.046; let off = 0; for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) { const c = j * CELLS + i; if (!this.map[c]) continue; const rx = (i + 0.5) / CELLS * 0.4 - 0.2; const ry = 0.2 - (j + 0.5) / CELLS * 0.4; const d = Math.hypot(rx - p.x, ry - p.y) / r; if (d < 1.15) { const n = Math.max(0, this.map[c]! - dt * 11 * (1.2 - d)); off += this.map[c]! - n; this.map[c] = n; } }
    const b = this.base!.getContext('2d')!; b.globalCompositeOperation = 'destination-out'; blob(b, p.x, p.y, r * 1.35, '#000000', this.how === 'cream' ? 0.30 : 0.55); b.globalCompositeOperation = 'source-over'; if (this.how === 'cream') { const c = this.cream!.getContext('2d')!; blob(c, p.x, p.y, r * 0.85, '#fffdf7', 0.55); this.white = 1; } return off;
  }
  /** Cream sinks in slowly. */
  private fade(dt: number): void { if (!this.cream || this.white <= 0) return; this.white = Math.max(0, this.white - dt * 0.45); const c = this.cream.getContext('2d')!; c.globalCompositeOperation = 'destination-out'; c.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 1.6)})`; c.fillRect(0, 0, FaceFilm.SIZE, FaceFilm.SIZE); c.globalCompositeOperation = 'source-over'; if (!this.held || this.over) this.compose(); }
  private compose(): void { const f = this.v.film!; f.cx.clearRect(0, 0, FaceFilm.SIZE, FaceFilm.SIZE); if (this.base) f.cx.drawImage(this.base, 0, 0); if (this.cream) f.cx.drawImage(this.cream, 0, 0); f.done(); }
  private done(): void { this.tool!.visible = false; if (this.base) { const b = this.base.getContext('2d')!; b.clearRect(0, 0, FaceFilm.SIZE, FaceFilm.SIZE); this.compose(); } if (this.where === 'face') for (let i = 0; i < 4; i++) this.v.later(i * 0.12, () => { this.g.fx.burst(spot(this.v.at('nose'), 0.05).add(V.set((i - 1.5) * 0.07, 0.05 * (i % 2), 0)), { n: 5, up: 0.3, out: 0.2, fall: 0, secs: 0.7, size: 0.03, cols: ['#ffffff', '#fff1b8'] }); }); this.v.say(this.how === 'roller' ? ['t-cat', 'heart'] : ['heart', 's-star'], 1.5); this.finish(); }
  override end(): void { if (this.cream && this.v.film) { this.cream = null; this.compose(); } super.end(); }
}

// ---------- hold it there ----------
const HOLDT: Record<string, Part[]> = {
  ice: [{ s: 'ball', d: [0.050, 0.048, 0.022], p: [0, -0.052, 0.016], c: '#9fd0f0', n: 18 }, { s: 'cyl', d: [0.022, 0.022], p: [0, 0.030, 0.018], c: '#ffffff', n: 14 }, { s: 'cyl', d: [0.026, 0.012], p: [0, 0.050, 0.018], c: '#f0a9a0', n: 14 }, { s: 'flat', shape: 'star', d: [0.034, 0.034, 0.004], p: [0, -0.008, 0.037], c: '#ffffff', n: 3 }], warm: [{ s: 'box', d: [0.11, 0.075, 0.034], p: [0, -0.037, 0.016], c: '#f3b48e', r: 0.016 }, { s: 'flat', shape: 'sun', d: [0.001, 0.001, 0.001], p: [0, 0, 0], c: '#f3b48e', n: 2 }, { s: 'flat', shape: 'heart', d: [0.034, 0.034, 0.004], p: [0, 0, 0.034], c: '#fff3e4', n: 3 }],
  temp: [{ s: 'cyl', d: [0.014, 0.05], p: [0, 0, 0.03], e: [90, 0, 0], c: '#ffffff', n: 16 }, { s: 'box', d: [0.034, 0.040, 0.07], p: [0, -0.016, 0.105], c: '#fffdf8', r: 0.012 }, { s: 'box', d: [0.026, 0.085, 0.030], p: [0, -0.088, 0.112], e: [-14, 0, 0], c: '#a9c2ac', r: 0.010 }, { s: 'box', d: [0.026, 0.026, 0.004], p: [0, -0.009, 0.140], c: '#cdf3e4', r: 0.004, g: 'glow' }],
};
/** An ice pack on a bump, a warm one on a stiff neck, a thermometer at the forehead: find the place and stay. */
export class Hold extends Step {
  private how: string; private where = ''; private got = 0; private need = 2.2;
  constructor(v: ConstructorParameters<typeof Step>[0], a: string[], how: string) { super(v, a); this.how = how; }
  private get name(): string { return { bump: 'forehead', gum: 'crown', neck: 'neck', ankle: 'ankle', knee: 'knee' }[this.where] ?? 'forehead'; }
  start(): void { this.where = this.a[0] ?? 'bump'; this.need = this.how === 'temp' ? 1.3 : 2.2; this.secs = this.need + 1; this.tool = this.make(HOLDT[this.how]!.filter((p) => p.shape !== 'sun')); this.tool.visible = false; this.v.hold = this.where === 'ankle' ? 'leg' : this.where === 'neck' ? 'neck' : 'still'; this.v.at(this.name); if (this.where !== 'gum') this.v.later(0.5, () => this.v.again(this.name)); }
  view(): View { const p = spot(this.v.at(this.name)); const s = this.v.who?.size ?? 1; const low = this.where === 'ankle' || this.where === 'knee'; return { at: p.add(V.set(low ? 0 : -0.03, this.where === 'knee' ? 0.16 : low ? 0.06 : -0.05, 0)), tall: (this.where === 'knee' ? 0.95 : low ? 0.62 : 0.60) * s, wide: (low ? 0.5 : 0.46) * s, pitch: low ? 5 : 3 }; }
  hint(u: number): THREE.Vector3 { const k = ease(clamp(1 - u / 0.24)); return spot(this.v.at(this.name), 0.02).add(V.set(0.14 * k, -0.14 * k, 0)); }
  override each(dt: number): void {
    const p = spot(this.v.at(this.name)); if (this.over) return; const near = this.held && this.gap(p) < 0.060; const h = this.held ? this.hit() : null; const t = this.tool!; t.visible = this.held; if (this.held && this.at) { if (near || !h) { const q = near ? p.clone().addScaledVector(wayOut(this.v.at(this.name)), this.how === 'temp' ? 0.035 : 0.012) : this.plane(p).clone().add(V.set(0, 0, 0.04)); t.position.lerp(q, Math.min(1, dt * 18)); const d = near ? wayOut(this.v.at(this.name)).lerp(V.copy(this.w.cam.position).sub(p).normalize(), 0.5) : V.copy(this.w.cam.position).sub(p).normalize(); t.lookAt(t.position.clone().add(d)); } else this.lay(h, 0.012, 0.8); if (this.how !== 'temp' && near) { const s = 1 + Math.sin(this.t * 5) * 0.03; t.scale.set(s, 1 / s, 1); } }
    if (near) { this.got += dt; if (this.beat <= 0) { this.beat = this.how === 'temp' ? 0.26 : 0.42; if (this.how === 'temp') snd.beep(); else { const at = p.clone().add(V.set((Math.random() - 0.5) * 0.09, 0.03, 0.05)); this.g.fx.burst(at, { n: 4, up: 0.45, out: 0.25, fall: -0.1, secs: 1, size: 0.03, cols: this.how === 'ice' ? ['#dff3ff', '#ffffff', '#aadcf7'] : ['#ffe3cc', '#ffffff'], ring: this.how === 'warm' }); if (this.how === 'warm') sfx.steam(); else sfx.sparkle(); } } if (this.how === 'ice' && this.got > 0.15 && this.got < 0.9) this.v.move = (f, q) => { const s = Math.sin(q * 34) * 0.006; f.r.head[2]! += s * 2; for (const a of f.arm) a.h[0]! += s; }; else this.v.move = null; if (this.got - dt < 0.2 && this.got >= 0.2 && this.how !== 'temp') this.v.say([this.how === 'ice' ? 'Brr' : 'Ahh'], 1.1); if (this.got - dt < 1.5 && this.got >= 1.5 && this.how === 'ice') this.v.say(['Ahh'], 1.1); }
    this.share = clamp(this.got / this.need); this.ring(near ? p : null); const b = this.v.things.get(this.where); if (b && this.where === 'bump') b.scale.setScalar(Math.max(0.001, 1 - this.share * 0.98)); if (b && this.where === 'gum' && this.beat > 0.4) b.scale.setScalar(1 - this.share * 0.12);
    if (this.share >= 1) { this.v.move = null; t.visible = this.how === 'temp'; if (b && this.where === 'bump') b.visible = false; if (this.how === 'temp') { snd.beep(true); this.v.say(['x-cl-temp', 'thumbs'], 1.6); } else if (this.where === 'gum') { snd.bone(5); this.v.say(['ice', '!'], 1.4); } this.finish(); }
  }
}

// ---------- a plaster with a print ----------
const SHAPE: [Print, string][] = [['hearts', '#f5a3b5'], ['stars', '#4b4a78'], ['daisy', '#8fd3bd'], ['leopard', '#f3c98a'], ['dots', '#8fc1ea'], ['rainbow', '#ffffff'], ['check', '#ff9a80'], ['stripes', '#c3a8ee']];
/** Choose a print, bring it to the place, smooth it down. */
export class Plaster extends Step {
  private n = 0; private mesh!: THREE.Mesh; private cv = document.createElement('canvas'); private tex!: THREE.CanvasTexture; private on = false; private flat = 0; private last: THREE.Vector3 | null = null; private smooth = 0;
  private get name(): string { return { hand: 'palm', plush: 'seam', dog: 'paw' }[this.a[0] ?? ''] ?? this.a[0] ?? 'hand'; }
  start(): void {
    const w = this.a[0]; this.v.hold = w === 'hand' ? 'hand' : w === 'arm' ? 'arm' : 'still'; this.secs = 2.4; this.n = Math.floor(Math.random() * SHAPE.length); this.cv.width = 192; this.cv.height = 76; this.tex = this.v.keep(new THREE.CanvasTexture(this.cv)); this.tex.colorSpace = THREE.NoColorSpace; this.paint(); const mat = this.v.keep(new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, side: THREE.DoubleSide, vertexColors: true, alphaTest: 0.4 }));
    const k = w === 'plush' ? 1.7 : w === 'forehead' ? 1.15 : w === 'dog' ? 0.9 : 1; const g = new THREE.PlaneGeometry(0.074 * k, 0.029 * k, 14, 2); this.geo = g; paint(g, '#ffffff'); this.bend(0); this.mesh = this.v.add(new THREE.Mesh(g, mat)); this.mesh.visible = false; this.mesh.renderOrder = 2; this.v.at(this.name); this.v.later(0.5, () => this.v.again(this.name)); if (w === 'arm' || w === 'hand') this.v.later(0.8, () => { if (this.v.step === this && !this.over) this.v.refocus(); }); // the arm is up only now
    this.hud.choices(SHAPE.map(([p, c], i) => ({ id: String(i), label: p, img: swatch(p, c) })), String(this.n), (id) => { this.n = +id; sfx.pop(); this.paint(); if (!this.on) { this.mesh.visible = true; this.mesh.position.copy(spot(this.v.at(this.name), 0.05).add(V.set(-0.05, -0.08, 0))); this.mesh.quaternion.copy(this.w.cam.quaternion); this.g.fx.jump(this.mesh, 0.2); } });
  }
  private geo!: THREE.PlaneGeometry;
  /** It hangs loose at first and then follows the round of an arm. */
  private bend(k: number): void { const P = this.geo.getAttribute('position'); const C = this.geo.getAttribute('color'); const w = this.geo.parameters.width; const r = this.a[0] === 'forehead' ? 0.15 : this.a[0] === 'plush' ? 0.13 : 0.034; for (let i = 0; i < P.count; i++) { const u = ((i % 15) / 14 - 0.5); const a = u * w / r * k; const x = k > 0.01 ? Math.sin(a) * r : u * w; const lift = (1 - k) * Math.abs(u) * 0.026; P.setX(i, x); P.setZ(i, (k > 0.01 ? (Math.cos(a) - 1) * r : 0) + lift + 0.0025); const l = 1 - Math.abs(u) * 0.2; C.setXYZ(i, l, l, l); } P.needsUpdate = C.needsUpdate = true; }
  private paint(): void { const x = this.cv.getContext('2d')!; const [p, c] = SHAPE[this.n]!; x.clearRect(0, 0, 192, 76); x.save(); x.beginPath(); x.roundRect(2, 2, 188, 72, 36); x.clip(); pattern(x, 192, 76, c, p, 0.8); x.fillStyle = '#ffffff66'; x.fillRect(64, 0, 64, 76); x.fillStyle = '#ffffffaa'; for (const a of [18, 34, 158, 174]) for (const b of [24, 52]) { x.beginPath(); x.arc(a, b, 3.4, 0, 7); x.fill(); } x.restore(); this.tex.needsUpdate = true; }
  view(): View { const p = spot(this.v.at(this.name)); const s = this.v.who?.size ?? 1; const w = this.a[0]; return { at: p.add(V.set(-0.01, w === 'forehead' ? -0.04 : 0, 0)), tall: (w === 'forehead' ? 0.56 : w === 'plush' || w === 'dog' ? 0.6 : 0.42) * s, wide: (w === 'forehead' ? 0.42 : 0.34) * s, pitch: w === 'dog' ? 14 : 3 }; }
  hint(u: number): THREE.Vector3 { const a = this.v.at(this.name); const p = spot(a, 0.006); if (this.on) return p.add(V.set(Math.sin(u * 14) * 0.035, 0, 0)); const k = ease(clamp(1 - u / 0.35)); return u > 0.4 ? p.add(V.set(Math.sin((u - 0.4) * 18) * 0.035, 0, 0)) : p.add(V.set(-0.06 * k, -0.11 * k, 0)); }
  override press(): void { this.last = null; if (!this.on) { this.mesh.visible = true; sfx.pick(); } }
  override each(dt: number): void {
    if (this.over) return; const a = this.v.at(this.name); const p = spot(a, 0.002); if (!this.on) { if (!this.held || !this.at) return; const q = this.plane(p).clone().addScaledVector(V.copy(this.w.cam.position).sub(p).normalize(), 0.03); this.mesh.position.lerp(q, Math.min(1, dt * 20)); this.mesh.quaternion.slerp(this.w.cam.quaternion, Math.min(1, dt * 12)); if (this.gap(p) < 0.030) { this.on = true; sfx.pop(); a.o.add(this.mesh); this.mesh.position.set(0, 0, this.a[0] === 'plush' ? 0.008 : this.a[0] === 'dog' ? 0.016 : 0.001); this.mesh.rotation.set(0, 0, -0.22); this.g.fx.jump(this.mesh, 0.12); this.share = 0.4; } return; }
    if (this.held && this.at) { const f = this.plane(p).clone(); if (this.last && this.gap(p) < 0.075) { const d = f.distanceTo(this.last); this.smooth += Math.min(d, 0.03); if (d > 0.001 && this.beat <= 0) { this.beat = 0.16; sfx.brush(); } } this.last = f; } this.flat += (clamp(this.smooth / 0.11) - this.flat) * Math.min(1, dt * 9); this.bend(this.flat); this.share = 0.4 + 0.6 * clamp(this.smooth / 0.12); this.ring(this.held ? p : null); if (this.share >= 1) { this.bend(1); this.v.say(['x-cl-plaster', 'heart'], 1.4); this.g.fx.burst(p, { n: 12, up: 0.7, out: 0.5, fall: 1, secs: 0.8, size: 0.03, cols: ['#ff9fb4', '#ffffff', '#ffd95e'] }); this.finish(); }
  }
  override end(): void { this.hud.choices(null, '', () => {}); super.end(); }
}

// ---------- round and round ----------
const BANDS: [string, string][] = [['Cream', '#fff3df'], ['Rose', '#f5a3b5'], ['Mint', '#8fd3bd'], ['Sky', '#8fc1ea'], ['Lemon', '#ffd970'], ['Lilac', '#c3a8ee']];
/** Circle with a finger: the bandage goes round and round, and ends in a bow. */
export class Wrap extends Step {
  private mesh!: THREE.Mesh<THREE.BufferGeometry, THREE.Material>; private angle: number | null = null; private turned = 0; private lastTurn = 0; private bow: THREE.Group | null = null; private at0 = { bone: 10, p: new THREE.Vector3(), d: new THREE.Vector3(0, -1, 0), r: 0.05, len: 0.09 }; private count = 0; private N = 5; private front = 0.04; private col = '#fff3df';
  start(): void {
    const hand = this.a[0] === 'hand'; this.v.hold = hand ? 'back' : 'leg'; this.secs = 3; this.at0 = hand ? { bone: BONE.handL, p: new THREE.Vector3(0.352, 0.755, 0), d: DIR.clone(), r: 0.029, len: 0.062 } : { bone: BONE.shinL, p: new THREE.Vector3(0.0965, 0.185, 0.002), d: new THREE.Vector3(0.02, -1, 0.03).normalize(), r: 0.048, len: 0.088 };
    const g = new THREE.BufferGeometry(); const S = 26; const T = this.N * S; const P: number[] = []; const I: number[] = []; const { d, p, r, len } = this.at0; const n = new THREE.Vector3(0, 0, 1).addScaledVector(d, -d.z).normalize(); const b = new THREE.Vector3().crossVectors(d, n); const wide = len / this.N * 1.75;
    // how thick it is there, all round: felt from outside, so that it fits a slim ankle and a wide trouser leg
    const M = this.v.q!.doll.limb(this.at0.bone, new THREE.Matrix4()); const ray = new THREE.Raycaster(); const size = M.getMaxScaleOnAxis(); const A = 10; const fat = [0.1, 0.55, 1].map((k) => Array.from({ length: A }, (_, i) => { const a = i / A * Math.PI * 2; const c = p.clone().addScaledVector(d, len * k); const o = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); const from = c.clone().addScaledVector(o, 0.16).applyMatrix4(M); const dir = o.clone().negate().transformDirection(M); ray.set(from, dir); const h = this.v.body.touch(ray); const dist = h ? 0.16 - h.at.distanceTo(from) / size : r; return dist > 0.012 && dist < 0.085 ? dist : r; })); const round = (k: number, a: number): number => { const y = clamp((k - 0.1) / 0.9) * 2; const i = Math.min(1, Math.floor(y)); const x = ((a / (Math.PI * 2)) % 1 + 1) % 1 * A; const j = Math.floor(x); const at = (l: number[]): number => l[j % A]! + (l[(j + 1) % A]! - l[j % A]!) * (x - j); return at(fat[i]!) + (at(fat[i + 1]!) - at(fat[i]!)) * (y - i); };
    for (let i = 0; i <= T; i++) { const a = i / S * Math.PI * 2; const s = i / T * (len - wide * 0.4); const sm = (k: number): number => (round(k, a) * 2 + round(k, a - 0.5) + round(k, a + 0.5)) / 4; for (const [w, o] of [[0, -0.0018], [0.5, 0.0015], [1, -0.0018]] as const) { const rr = sm((s + w * wide) / len) + 0.0035 + 0.0012 * (i / S) + o; const q = p.clone().addScaledVector(d, s + w * wide).addScaledVector(n, Math.cos(a) * rr).addScaledVector(b, Math.sin(a) * rr); P.push(q.x, q.y, q.z); } }
    for (let i = 0; i < T; i++) for (const j of [0, 1]) { const q = i * 3 + j; I.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } this.front = round(0.45, 0); this.count = I.length; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); paint(g, this.col); g.setDrawRange(0, 0); const mat = this.v.keep(toyMaterial({ double: true })); this.mesh = this.v.add(new THREE.Mesh(g, mat), (this.v.body as PersonBody).bone(this.at0.bone)); this.mesh.frustumCulled = false; this.tool = this.make(ROLL.map((q) => ({ ...q }))); this.tool.visible = false; this.tool.scale.setScalar(0.8);
    this.hud.choices(BANDS.map(([n2, c]) => ({ id: c, label: n2, col: c })), this.col, (id) => { this.col = id; sfx.pop(); paint(this.mesh.geometry, id); this.tie(!!this.bow); });
  }
  private mid(): THREE.Vector3 { const { bone, p, d, len } = this.at0; return p.clone().addScaledVector(d, len * 0.5).applyMatrix4(this.v.q!.doll.limb(bone, new THREE.Matrix4())); }
  view(): View { const s = this.v.who?.size ?? 1; const hand = this.a[0] === 'hand'; return { at: this.mid().add(V.set(0, hand ? 0.02 : 0.03, 0)), tall: (hand ? 0.46 : 0.56) * s, wide: 0.42 * s, pitch: hand ? 3 : 6 }; }
  hint(u: number): THREE.Vector3 { const a = u * Math.PI * 2 * (this.auto ? this.N + 0.3 : 1.6); return this.mid().add(V.set(Math.sin(a) * 0.075, Math.cos(a) * 0.045, 0)); }
  override press(): void { this.angle = null; }
  override each(): void {
    if (this.over) return; const m = this.mid(); const t = this.tool!; if (!this.held || !this.at) { t.visible = false; return; } const [x, y] = this.hud.at(m); const dx = this.at.x - x; const dy = this.at.y - y; const r = Math.hypot(dx, dy) * this.metre(m); if (r > 0.012 && r < 0.2) { const a = Math.atan2(dy, dx); if (this.angle !== null) { let d = a - this.angle; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; this.turned += Math.min(0.9, Math.abs(d)) * (this.auto ? 1 : 1.5); } this.angle = a; }
    this.share = clamp(this.turned / (this.N * Math.PI * 2)); this.mesh.geometry.setDrawRange(0, Math.floor(this.share * this.count / 6) * 6); const a = this.share * this.N * Math.PI * 2; t.visible = true; const { d, len } = this.at0; const M = this.v.q!.doll.limb(this.at0.bone, new THREE.Matrix4()); const w = d.clone().transformDirection(M); t.position.copy(m).addScaledVector(w, (this.share - 0.5) * len).add(V.set(Math.sin(a) * 0.075, 0, Math.cos(a) * 0.075)); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), w); if (a - this.lastTurn > 2.4) { this.lastTurn = a; snd.rip(0.7 + this.share * 0.6); } this.ring(m); if (this.share >= 1) { t.visible = false; this.tie(true); sfx.pop(); this.v.say(['x-cl-wrap', 'heart'], 1.4); this.finish(); }
  }
  private tie(on: boolean): void { if (!on) return; if (this.bow) this.v.drop(this.bow); const { p, d, len } = this.at0; this.bow = this.v.make([{ s: 'flat', shape: 'bow', d: [0.052, 0.034, 0.010], p: [0, 0, 0], c: this.col === '#fff3df' ? '#f5a3b5' : '#ffffff', n: 4 }], (this.v.body as PersonBody).bone(this.at0.bone)); this.bow.position.copy(p).addScaledVector(d, len * 0.45); this.bow.position.z += this.front + 0.012; this.g.fx.jump(this.bow, 0.4); }
  override end(): void { this.hud.choices(null, '', () => {}); super.end(); }
}
