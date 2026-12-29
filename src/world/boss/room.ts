import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { bestGood, worked, type Desk, type Good, type Work } from '../../game/boss';
import type { Company } from '../../game/company';
import { kit } from '../../game/guys';
import { START, type Look } from '../../game/look';
import type { Own, Part } from '../../game/types';
import { store } from '../../store';
import { colorOf, drawEmblem } from '../../view/emblem';
import { buildProp } from '../../view/build';
import { pictureOf } from '../../view/bosspic';
import { paint, toyMaterial } from '../../view/material';
import { Vista } from '../../view/vista';
import { dealDone } from '../dealdone';
import { detail } from '../lod';
import { Person } from '../person';
import { Play } from '../play';
import type { Place, World } from '../world';
import { Deck } from './deck';
import { goodProp } from './goods';

export const TOP = 0.79; export const MID = new THREE.Vector3(0, TOP, -0.63); export const SEAT: [number, number, number] = [0, 0.49, -1.98];
export const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z); export const ease = (k: number): number => k * k * (3 - 2 * k); export const spring = (k: number): number => 1 - Math.exp(-6 * k) * Math.cos(11 * k);
export const some = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
export const mix = <T>(l: readonly T[]): T[] => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export const GUY = { guy: 1, fringe: 3, lash: 0 };
/** The people who sit at her table, and what they like. */
const TEAM: { look: Partial<Look>; wear: string[]; likes: string[] }[] = [
  { look: { skin: 8, hair: 14, tex: 3, hairCol: 1, eyeCol: 1, lipCol: 5, eye: 4, shape: 1 }, wear: ['blazer-dress:1', 'chain-glasses:0', 'slim-loafers:0', 'big-hoops:0'], likes: ['heart', 'k-sparkle', 'laugh'] },
  { look: { ...GUY, skin: 2, hair: 5, tex: 1, hairCol: 10, eyeCol: 5, beard: 3, freckles: 1 }, wear: ['turtleneck:2', 'waistcoat:1', 'pleated-trousers:0', 'slim-loafers:0', 'reading-glasses:0'], likes: ['bz-ok', 'star', 'cake'] },
  { look: { skin: 4, hair: 6, tex: 0, hairCol: 1, eyeCol: 2, eye: 3, fringe: 1, lipCol: 3 }, wear: ['bow-blouse:1', 'wide-trousers:1', 'ballet-flats:0', 'pearl-necklace:0'], likes: ['heart', 'music', 'k-party'] },
  { look: { ...GUY, skin: 12, hair: 2, tex: 3, hairCol: 1, eyeCol: 1, shape: 4 }, wear: ['oxford-shirt:1', 'tweed-jacket:0', 'straight-jeans:1', 'brogues:2'], likes: ['laugh', 'k-bolt', 'star'] },
];
const CHAIRS = [-2.75, -1.42, 1.42, 2.75];

/** What stands on the shelf until there are products. */
const book = (x: number, h: number, c: string): Part => ({ s: 'box', d: [0.07, h, 0.22], p: [x, 0, 0], c, r: 0.004 });
const DECOR: Part[][] = [
  [book(-0.14, 0.34, '#c9667a'), book(-0.06, 0.4, '#f0b84e'), book(0.02, 0.36, '#3f8f8a'), { ...book(0.13, 0.38, '#8a78c8'), e: [0, 0, 14] }],
  [{ s: 'cyl', d: [0.1, 0.16, 0.14], c: '#fff4e8', n: 18, r: 0.02 }, ...Array.from({ length: 9 }, (_, i): Part => ({ s: 'ball', d: [0.055, 0.16, 0.03], p: [Math.sin(i * 2.4) * 0.07, 0.13 + (i % 3) * 0.05, Math.cos(i * 2.4) * 0.07], e: [Math.cos(i * 2.4) * 28, 0, -Math.sin(i * 2.4) * 28], c: ['#5f9a63', '#7fb77a', '#4c8558'][i % 3]!, n: 7 }))],
  [{ s: 'cyl', d: [0.12, 0.05], c: '#4a2330', n: 20 }, { s: 'lathe', d: [22], p: [0, 0.05, 0], pts: [[0.001, 0], [0.07, 0], [0.02, 0.05], [0.02, 0.12], [0.1, 0.2], [0.115, 0.36], [0.1, 0.36], [0.001, 0.2]], c: '#f0c766', f: 'metal' }, { s: 'torus', d: [0.055, 0.012], p: [0.13, 0.31, 0], c: '#f0c766', n: 14 }, { s: 'torus', d: [0.055, 0.012], p: [-0.13, 0.31, 0], c: '#f0c766', n: 14 }],
  [{ s: 'box', d: [0.36, 0.09, 0.26], c: '#8a78c8', r: 0.01 }, { s: 'box', d: [0.32, 0.08, 0.24], p: [0.01, 0.09, 0], e: [0, 8, 0], c: '#f0a9ae', r: 0.01 }, { s: 'ball', d: [0.09, 0.09, 0.09], p: [0, 0.17, 0], c: '#f0c766', f: 'metal', n: 16 }],
];

/** A canvas that can hang anywhere in the room. */
export interface Sheet { mesh: THREE.Mesh; c: HTMLCanvasElement; x: CanvasRenderingContext2D; done(): void; free(): void }
export function sheetOf(w: number, h: number, px = 200): Sheet {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; const mat = toyMaterial({ map, soft: true }); const geo = paint(new THREE.PlaneGeometry(w, h), '#ffffff'); const mesh = new THREE.Mesh(geo, mat);
  return { mesh, c, x, done: () => { map.needsUpdate = true; }, free: () => { map.dispose(); mat.dispose(); geo.dispose(); mesh.removeFromParent(); } };
}
const load = async (src: string): Promise<HTMLImageElement | null> => { const im = new Image(); im.src = src; try { await im.decode(); return im; } catch { return null; } };
/** Fills a canvas with the newest poster of the company, or with its newest product on the company color. The same picture hangs outside, in her office and on the avenue. */
export async function drawPoster(r: THREE.WebGLRenderer, c: HTMLCanvasElement): Promise<void> {
  const { company, boss } = store.get(); const x = c.getContext('2d')!; const [W, H] = [c.width, c.height]; const last = boss.posters[boss.posters.length - 1]; const im = last ? await load(last) : null; if (im) { const k = Math.max(W / im.width, H / im.height); x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); return; }
  const o = company ?? { name: '', kind: 'fashion' as const, sign: 0, col: 0, deals: 0 }; const col = colorOf(o); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, col.pale); g.addColorStop(1, col.hex); x.fillStyle = g; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, H * 0.47); x.fillStyle = '#ffffff55'; for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(-W * 0.16, -H); x.lineTo(W * 0.16, -H); x.fill(); } x.restore();
  const pic = await load(pictureOf(r, goodProp(bestGood(boss, o.kind)), 256)); if (pic) x.drawImage(pic, W * 0.06, H * 0.47 - W * 0.44, W * 0.88, W * 0.88); drawEmblem(x, o, { x: W * 0.38, y: H * 0.86 - W * 0.12, size: W * 0.24 });
}

export type View = { at: [number, number, number]; tall: number; wide: number; pitch?: number; yaw?: number; clear?: number; ease?: number; /** Without the tray there is no need to make room for it. */ full?: boolean };
/** The boardroom while she works in it. Everything a piece of work makes, waits for or moves belongs to that work and is gone when it ends. */
export class Board {
  readonly g: Play; readonly deck: Deck; readonly team: Person[] = []; readonly root: THREE.Group; job: Work | null = null; private turn = 0; private things = new Set<THREE.Object3D>(); private sheets = new Set<Sheet>(); private steps = new Set<(dt: number, t: number) => void>(); private guests = new Set<Person>(); private near = false; private ends: (() => void)[] = []; private outside: Sheet; goods: THREE.Object3D[] = []; readonly slide: Sheet; private now: View | null = null; private then: (() => void) | null = null;
  constructor(readonly w: World, readonly p: Place) {
    this.g = new Play(w, p); this.root = p.built.root; this.deck = new Deck(w.pins.root.parentElement!, () => this.stop());
    const far = new Vista('city', 0, -9.5, 34, -3, 13, 1.2); this.root.add(far.mesh); p.each(() => far.look(store.get().time)); far.look(store.get().time);
    // A tower across the street carries her newest poster; everybody at the table can see it.
    const tower = this.g.make([{ s: 'box', d: [3.1, 9, 1], p: [3.4, -5.4, -7.6], c: '#8d7fb0', r: 0.02 }, { s: 'box', d: [1.98, 2.62, 0.08], p: [3.4, 1.9, -6.96], c: '#fff4e8', r: 0.02 }, ...Array.from({ length: 5 }, (_, i): Part => ({ s: 'ball', d: [0.05, 0.05, 0.05], p: [2.6 + i * 0.4, 4.56, -6.8], c: '#fff0c0', n: 6, g: 'glow' })), ...Array.from({ length: 7 }, (_, i): Part => ({ s: 'box', d: [0.05, 5, 0.06], p: [1.96 + i * 0.48, -3.3, -7.08], c: '#a698c6', r: 0 }))]); tower.matrixAutoUpdate = true;
    this.outside = this.own(sheetOf(1.86, 2.48, 180), false); this.outside.mesh.position.set(3.4, 3.21, -6.82); this.root.add(this.outside.mesh); void this.poster();
    this.slide = this.own(sheetOf(2.8, 2.1, 200), false); this.slide.mesh.position.set(6.15, 2, -4.02); this.root.add(this.slide.mesh); this.screen(); this.stock();
    TEAM.forEach((t, i) => this.g.join(t.look, kit(t.wear), [CHAIRS[i]!, -2.6], 0, (q) => { this.team[i] = q; q.doll.group.userData.i = i; this.seat(i); }));
    p.each((dt, t) => { for (const f of [...this.steps]) f(dt, t); const l = this.job || this.near; for (const q of p.people) { const ours = this.team.includes(q) || this.guests.has(q); if (!ours) q.doll.group.visible = !l; } });
    p.leave(() => { this.turn++; for (const f of this.ends.splice(0)) f(); this.deck.gone(); far.dispose(); for (const s of [...this.sheets, this.outside, this.slide]) s.free(); this.steps.clear(); });
  }
  get company(): Company { return store.get().company ?? { name: '', kind: 'fashion', sign: 0, col: 0, deals: 0 }; }
  get desk(): Desk { return store.get().boss; }
  save(n: Partial<Desk>): void { store.set({ boss: { ...store.get().boss, ...n } }); }
  best(): Good { return bestGood(this.desk, this.company.kind); }
  seat(i: number): void { const q = this.team[i]; if (q) q.sit([CHAIRS[i]!, 0.5, -1.93], (1.5 - i) * 5); }
  async poster(): Promise<void> { await drawPoster(this.w.stage.renderer, this.outside.c); this.outside.done(); }
  /** How far the poster on the tower is unrolled, from the top. */
  outsideShow(k: number): void { const m = this.outside.mesh; m.scale.y = Math.max(0.001, k); m.position.y = 3.21 + 1.24 * (1 - k); }
  /** What the screen on the wall shows between calls: the emblem of the company. */
  screen(f?: (x: CanvasRenderingContext2D, w: number, h: number) => void): void { const { x, c } = this.slide; const o = this.company; const col = colorOf(o); const g = x.createLinearGradient(0, 0, c.width, c.height); g.addColorStop(0, '#2c2650'); g.addColorStop(1, col.deep); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); if (f) f(x, c.width, c.height); else drawEmblem(x, o, { x: c.width / 2 - c.height * 0.28, y: c.height * 0.22, size: c.height * 0.56 }); this.slide.done(); }
  /** Her products on the brass shelf, newest at eye height. */
  stock(): void { for (const o of this.goods) this.g.drop(o); this.goods = []; const y = [1.645, 0.895, 2.395, 0.145]; [...this.desk.goods].reverse().slice(0, 8).forEach((d, i) => { const o = goodProp(d); o.scale.multiplyScalar(0.86); o.position.set(-5.3 + (i % 2 ? 0.37 : -0.37), y[i >> 1]!, -3.76); o.rotation.y = 0.3; this.goods.push(this.g.add(o)); });
    for (let i = Math.min(8, this.desk.goods.length); i < 8; i++) { const o = this.g.make(DECOR[i % DECOR.length]!); o.position.set(-5.3 + (i % 2 ? 0.37 : -0.37), y[i >> 1]!, -3.76); this.goods.push(o); }
  }
  slot(): THREE.Vector3 { return v3(-5.67, 1.645, -3.76); }

  // ---------- belongs to one piece of work ----------
  private own(s: Sheet, job = true): Sheet { if (job) this.sheets.add(s); return s; }
  sheet(w: number, h: number, px = 200, to: THREE.Object3D = this.root): Sheet { const s = this.own(sheetOf(w, h, px)); to.add(s.mesh); return s; }
  make(parts: Part[], at: [number, number, number] = [0, 0, 0], ry = 0, o: { col?: string[]; own?: Own; to?: THREE.Object3D } = {}): THREE.Group { const q = buildProp({ parts, ...(o.col && { col: o.col }), ...(o.own && { own: o.own }) }); return this.put(q, at, ry, o.to); }
  put<T extends THREE.Object3D>(o: T, at: [number, number, number] = [0, 0, 0], ry = 0, to: THREE.Object3D = this.root): T { o.position.set(...at); o.rotation.y = ry * Math.PI / 180; this.g.add(o, to); this.things.add(o); return o; }
  drop(o: THREE.Object3D | null | undefined): void { if (o && this.things.delete(o)) this.g.drop(o); }
  /** Someone who comes for this piece of work only. */
  async guest(look: Partial<Look>, wear: string[], at: [number, number], face: number): Promise<Person> {
    const n = this.turn; const q = await Person.sure({ ...START, ...look }, kit(wear)); if (n !== this.turn || this.w.place !== this.p) { q.doll.dispose(); return new Promise(() => { /* she has left */ }); }
    q.put(at, face); this.w.add(q); detail(q.doll.group, false, 0.78); this.guests.add(q); return q;
  }
  leave(q: Person): void { if (this.guests.delete(q)) this.w.remove(q); }
  /** Runs once when this piece of work ends, also when she walks away from it. */
  tidy(f: () => void): void { this.ends.push(f); }
  each(f: (dt: number, t: number) => void): () => void { this.steps.add(f); return () => { this.steps.delete(f); }; }
  /** Waits that simply never end when she stops: nothing after them runs. */
  wait(secs: number): Promise<void> { const n = this.turn; return new Promise((r) => this.g.later(secs, () => { if (n === this.turn) r(); })); }
  move(secs: number, f: (k: number) => void): Promise<void> { return new Promise((r) => { let t = 0; f(0); const stop = this.each((dt) => { t += dt; const k = Math.min(1, t / secs); f(k); if (k >= 1) { stop(); r(); } }); }); }
  fly(o: THREE.Object3D, to: THREE.Vector3, secs = 0.8, up = 0.5, size = o.scale.x): Promise<void> { const a = o.position.clone(); const s = o.scale.clone(); const r = o.scale.x || 1; return this.move(secs, (k) => { const q = ease(k); o.position.lerpVectors(a, to, q); o.position.y += Math.sin(k * Math.PI) * up; o.scale.copy(s).multiplyScalar(1 + (size / r - 1) * q); }); }
  /** Points the camera, and leaves room for the tray: below on a phone, at the right on a wide screen. */
  look(v: View): void {
    this.now = v; const c = this.w.stage.canvas; const wide = c.clientWidth / c.clientHeight; const side = wide > 1; const tall = Math.max(v.tall * (v.full || side ? 1 : 1.3), v.wide / wide * (v.full ? 1 : side ? 1.4 : 1)); const y = (v.yaw ?? 0) * Math.PI / 180; const dx = v.full || !side ? 0 : tall * wide * 0.15; const at = v3(...v.at); at.x += Math.cos(y) * dx; at.z -= Math.sin(y) * dx; if (!side) at.y -= tall * (v.full ? 0.02 : 0.085);
    this.w.focus = { at, tall, pitch: (v.pitch ?? 14) + (side || v.full ? 0 : 5), yaw: v.yaw ?? 0, ease: v.ease ?? 3.2, ...(v.clear !== undefined && { clear: v.clear }) };
  }
  turned(): void { if (this.now) this.look(this.now); }
  touch(d: { drag?: (dx: number, dy: number, p: { x: number; y: number }) => void; tap?: (p: { x: number; y: number; moved: number }) => void; down?: (p: { x: number; y: number }) => void; up?: () => void } | null): void { this.w.grab = d ? { down: (p) => { d.down?.(p); return true; }, drag: (p, dx, dy) => d.drag?.(dx, dy, p), up: () => d.up?.(), tap: (p) => { d.tap?.(p); return true; } } : null; }
  say(i: number, ...pics: string[]): void { const q = this.team[i]; if (q) this.w.say(q, pics.length ? pics : [some(TEAM[i]!.likes)], 2.2); }
  /** The whole table is happy. */
  cheer(loud = true): void { sfx.applause(); this.team.forEach((q, i) => { this.g.later(i * 0.12, () => { q.doll.pose = 'cheer'; if (i % 2 === (loud ? 0 : 1)) this.say(i); }); this.g.later(2.6 + i * 0.1, () => { if (q.sitting) q.doll.pose = 'sit'; }); }); }
  gaze(at: THREE.Vector3 | null): void { for (const q of this.team) q.doll.lookAt(at); this.w.me.doll.lookAt(at); }
  confetti(at: THREE.Vector3 = v3(0, 2.6, -1), n = 60): void { this.g.fx.burst(at, { n, up: 2.4, out: 2.6, fall: 3.2, size: 0.07, secs: 2.2, cols: [this.tint.hex, this.tint.pale, '#ffd95e', '#ffffff', '#ff8fb8'] }); }
  get tint(): ReturnType<typeof colorOf> { return colorOf(this.company); }
  sit(): void { this.w.me.halt(); this.w.me.sit(SEAT, 0); }

  /** Starts a piece of work. When it is finished she can go on or go back to her office. */
  async start(id: Work, work: (b: Board) => Promise<void>, after: (id: Work) => void): Promise<void> {
    if (this.job) return; this.job = id; const n = ++this.turn; this.w.hidePins(true); this.then = () => after(id); await this.w.blink(() => { if (n !== this.turn) return; this.team.forEach((_, i) => this.seat(i)); this.sit(); this.deck.on(); this.deck.hint(null); this.look({ at: [0, 1.35, -1.2], tall: 2.7, wide: 2.7, ease: 1e4 }); });
    if (n !== this.turn) return; await work(this); if (n !== this.turn) return; const s = store.get(); store.set({ boss: worked(s.boss, id) }); dealDone(); this.confetti(); sfx.star(); await this.wait(1.4); if (n === this.turn) this.over();
  }
  /** Looking closely at one thing in the room, without working. */
  visit(v: View): void { this.near = true; this.w.hidePins(true); this.deck.on(); this.look(v); }
  idle(): void { this.clear(); }
  private over(): void { const f = this.then; this.clear(); f?.(); }
  /** She walks away in the middle: nothing is lost, the diary simply offers it again. */
  stop(): void { if (!this.job) { this.idle(); return; } this.clear(); void this.w.blink(() => { this.w.me.put([0, 0.75], 0); }); }
  private clear(): void {
    this.turn++; this.job = null; this.near = false; this.now = null; this.g.calm(); this.deck.off(); this.steps.clear(); for (const f of this.ends.splice(0)) f(); this.w.extraLamps.length = 0; this.w.focus = null; for (const o of [...this.things]) this.drop(o); for (const s of this.sheets) s.free(); this.sheets.clear(); for (const q of [...this.guests]) this.leave(q); this.slide.mesh.visible = true; this.screen(); this.outsideShow(1); this.gaze(null); this.w.me.doll.give(null); this.w.me.doll.group.scale.setScalar(1); this.w.me.doll.group.visible = true;
    this.team.forEach((q, i) => { q.doll.give(null); q.doll.group.scale.setScalar(1); q.doll.group.visible = true; this.seat(i); }); this.g.end();
  }
}
