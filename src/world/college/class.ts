import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import type { ClassId } from '../../game/works';
import { store } from '../../store';
import { art } from '../../ui/art';
import type { Touch } from '../../view/stage';
import type { Person } from '../person';
import { Play } from '../play';
import { Hud, type Knob, type View } from '../rides/kit';
import { newYear, studied } from '../studied';
import type { Place, World } from '../world';
import { celebrate } from './cheer';
import './class.css';

/** One thing to pick from the tray: a picture, a color, or a little drawing. */
export interface Choice { label: string; pic?: string; col?: string; svg?: string }
export interface Tray { l: Choice[]; at?: () => number; pick: (i: number) => void; /** Drag one out: it is taken up right where the finger is. */ take?: boolean }
class Desk extends Hud {
  private tip = document.createElement('div'); private trays = document.createElement('div'); private said = '';
  constructor(host: HTMLElement) { super(host); this.el.classList.add('coc'); this.tip.className = 'coc-tip'; this.tip.setAttribute('role', 'status'); this.tip.hidden = true; this.trays.className = 'coc-trays'; host.append(this.tip); }
  busy(on: boolean): void { this.el.classList.toggle('on', on); }
  hint(pic: string, text: string): void { const k = `${pic}:${text}`; if (k === this.said) return; this.said = k; this.tip.hidden = !text; this.tip.innerHTML = `<i>${art[pic] ?? ''}</i><b></b>`; this.tip.lastElementChild!.textContent = text; }
  /** How many rows of choices lie over the picture right now. */
  lanes = 0;
  open(knobs: Knob[], trays: Tray[], leave: { pic: string; label: string; tap: () => void }): void {
    const { said } = this; this.show(knobs, leave); this.said = said; this.tip.hidden = !said; this.trays.replaceChildren(); this.el.lastElementChild!.before(this.trays); this.trays.hidden = !trays.length;
    for (const t of trays) {
      const row = document.createElement('div'); row.className = 'coc-tray'; this.trays.append(row);
      const bs = t.l.map((c, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', c.label); if (c.col) { b.innerHTML = '<u></u>'; b.style.setProperty('--c', c.col); } else b.innerHTML = `<span>${c.svg ?? art[c.pic ?? ''] ?? ''}</span>`; b.onclick = () => { t.pick(i); this.tick(); }; row.append(b); return b; });
      if (t.at) this.poll.push(() => { const k = t.at!(); bs.forEach((b, i) => { b.classList.toggle('lit', i === k); b.setAttribute('aria-pressed', String(i === k)); }); });
    } this.tick();
    this.lanes = trays.length; // showing the buttons clears everything first
  }
  override hide(): void { super.hide(); this.lanes = 0; if (this.tip) { this.tip.hidden = true; this.said = ''; } }
  override gone(): void { super.gone(); this.tip.remove(); }
}

/** What a class says about itself. Everything it puts on the stage goes away by itself afterwards. */
export interface Lesson { /** Where she and her professor stand meanwhile, and which way they look. */ me?: [Spot2, number]; prof?: [Spot2, number]; start(): void; step?(dt: number, t: number): void; view(): View; /** The picture for the hall. */ photo(): View; down?(q: Touch): void; move?(q: Touch, dx: number, dy: number): void; up?(q: Touch): void; pinch?(k: number): void; end?(): void }
export type Teach = (c: Class) => Lesson;

const p1 = (a: Spot2, b: Spot2): Spot2[] => { const [l, r] = a[0] < b[0] ? [a, b] : [b, a]; return [[l[0] - 0.85, l[1]], [r[0] + 0.85, r[1]]]; };
/** Friends who came along watch from the ends of the table, with their faces to the picture. They follow her again afterwards. */
function beside(w: World, at: Spot2[]): { free(): void } {
  const seat = { t: 999 }; const l = w.life.meeting.mates.filter((m) => !m.table).slice(0, 2).map((m, i) => { m.table = seat; m.walks++; m.seat = null; m.n.p.halt(); const q = m.n.p; const was: Spot2 = [q.x, q.z]; q.stand(); q.put(at[i]!, i ? -14 : 14); return { m, was }; });
  return { free: () => { for (const { m, was } of l) if (m.table === seat) { m.table = null; m.own = 0.5; m.tried = false; m.n.p.put(was, 0); } } };
}

/** Runs one class at a time in a room: takes the picture and the finger, tidies up, and writes down what came out of it. */
export class Class {
  readonly g: Play; readonly hud: Desk; on: ClassId | null = null; t = 0; prof: Person | null = null; mates: Person[] = []; private l: Lesson | null = null; private own: THREE.Object3D[] = []; private junk: { dispose(): void }[] = []; private back: { at: Spot2; face: number; who: [Person, Spot2, number][] } | null = null; private hid: Person[] = []; private pals: { free(): void } | null = null; private ending = false; private card: HTMLElement | null = null; private n = 0; private waits: { t: number; f: () => void }[] = [];
  constructor(readonly w: World, readonly p: Place, g?: Play) {
    this.g = g ?? new Play(w, p); this.hud = new Desk(w.pins.root.parentElement!);
    p.each((dt) => { if (!this.l) return; this.t += dt; for (const q of [...this.waits]) if ((q.t -= dt) <= 0) { this.waits.splice(this.waits.indexOf(q), 1); q.f(); if (!this.l) return; } this.l.step?.(dt, this.t); if (this.l && !this.ending) { const v = this.l.view(); this.unblock(v); this.look(this.aside(v)); } });
    p.leave(() => { this.n++; this.l?.end?.(); this.l = null; this.on = null; this.card?.remove(); this.hud.gone(); w.pins.root.classList.remove('hush'); for (const j of this.junk) j.dispose(); });
  }
  get tall(): boolean { const c = this.w.stage.canvas; return c.clientHeight > c.clientWidth; }
  /** Low and wide, like a phone on its side: the buttons are at the right. */
  /** On a wide screen the choices lie at the right or below, so what she works on moves out from under them. */
  private aside(v: View): View { const n = this.hud.lanes; if (this.tall || !n) return v; const [x, y, z] = v.at; if (this.flat) return { ...v, at: [x + v.tall * 0.24, y, z] }; const d = v.tall * (0.05 + 0.055 * n); const a = (v.pitch ?? 0) * Math.PI / 180; return { ...v, tall: v.tall * (1 + 0.05 * n), at: [x, y - Math.cos(a) * d, z + Math.sin(a) * d] }; }
  get flat(): boolean { return this.w.stage.canvas.clientHeight < 460; }
  /** For work on a table nobody may stand between her hands and the picture: whoever does is not drawn meanwhile. */
  private unblock(v: View): void { const l = this.on !== 'lemon' && (v.wide ?? 9) < 2 ? this.p.people.filter((q) => q !== this.prof && q.z > v.at[2] + 0.45 && Math.abs(q.x - v.at[0]) < 2.6) : []; for (const q of this.hid) if (!l.includes(q)) q.doll.group.visible = true; for (const q of l) q.doll.group.visible = false; this.hid = l; }
  look(v: View): void { this.w.focus = { at: new THREE.Vector3(...v.at), tall: v.tall, wide: v.wide, yaw: v.yaw, pitch: v.pitch, clear: v.clear, ease: v.ease ?? 6 }; }
  /** Something on the stage for this class only. */
  add<T extends THREE.Object3D>(o: T, to?: THREE.Object3D): T { this.own.push(o); return this.g.add(o, to); }
  make(parts: Parameters<Play['make']>[0], to?: THREE.Object3D): THREE.Group { const o = this.g.make(parts, to); this.own.push(o); return o; }
  drop(o: THREE.Object3D): void { const i = this.own.indexOf(o); if (i >= 0) this.own.splice(i, 1); this.g.drop(o); }
  keep<T extends { dispose(): void }>(j: T): T { this.junk.push(j); return j; }
  later(t: number, f: () => void): void { this.waits.push({ t, f }); }
  /** A drawing on a flat thing. `draw` it, then `show`. */
  canvas(w: number, h: number, W: number, H: number, clear = false, to?: THREE.Object3D): { c: HTMLCanvasElement; x: CanvasRenderingContext2D; mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; show(): void } {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: false })!; const map = this.keep(new THREE.CanvasTexture(c)); map.anisotropy = 4; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter;
    const mesh = this.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.keep(new THREE.MeshBasicMaterial({ map, transparent: clear, toneMapped: false })))) as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; if (to) to.add(mesh); return { c, x, mesh, show: () => { map.needsUpdate = true; } };
  }
  /** Where a finger meets the flat front (z = 0) of a thing, measured on it. */
  spot(q: Touch, o: THREE.Object3D, z = 0): [number, number] | null { o.updateWorldMatrix(true, false); const m = new THREE.Matrix4().copy(o.matrixWorld).invert(); const r = this.w.aim(q).ray.clone().applyMatrix4(m); const k = (z - r.origin.z) / r.direction.z; return k > 0 && Number.isFinite(k) ? [r.origin.x + r.direction.x * k, r.origin.y + r.direction.y * k] : null; }
  open(knobs: Knob[], ...trays: Tray[]): void { this.hud.open(knobs, trays, { pic: 'co-x', label: 'Leave', tap: () => this.stop() }); }
  hint(pic: string, text: string): void { this.hud.hint(pic, text); }
  /** The professor, or whoever is around, says something in pictures. */
  say(pics: string[], secs = 2): void { const q = this.prof ?? this.mates[0]; if (q) this.w.say(q, pics, secs); }
  cheer(secs = 2): void { for (const q of [this.prof, ...this.mates]) if (q) { if (q.sitting) { const s = q; const was = s.doll.pose; if (was !== 'sit') continue; s.doll.pose = 'laugh'; this.g.later(secs, () => { if (s.sitting) s.doll.pose = 'sit'; }); } else q.act('cheer', secs); } }

  run(id: ClassId, teach: Teach): void {
    const { w } = this; if (this.on || w.busy) return; this.on = id; const n = ++this.n; const { me } = w; me.stand(); me.halt(); w.busy = true; w.pins.root.classList.add('hush'); w.hidePins(true); sfx.pop();
    this.hud.busy(true); void w.blink(() => {
      if (n !== this.n || w.place !== this.p) return; const l = teach(this); this.t = 0; this.ending = false; this.back = { at: [me.x, me.z], face: me.ry * 180 / Math.PI, who: [] };
      if (l.me) me.put(...l.me); if (this.prof && l.prof) { const q = this.prof; this.back.who.push([q, [q.x, q.z], q.ry * 180 / Math.PI]); q.put(...l.prof); }
      if (l.me && l.prof && this.prof) this.pals = beside(w, p1(l.me[0], l.prof[0]));
      this.l = l; l.start(); if (this.l !== l) return; this.look({ ...this.aside(l.view()), ease: 1e7 });
      w.grab = { down: (q) => { if (!this.ending) l.down?.(q); return true; }, drag: (q, dx, dy) => { if (!this.ending) l.move?.(q, dx, dy); }, up: (q) => { if (!this.ending) l.up?.(q); }, tap: () => true, pinch: (k) => { if (!this.ending) l.pinch?.(k); } };
    });
  }
  private clear(): void { this.pals?.free(); this.pals = null; for (const q of this.hid) q.doll.group.visible = true; this.hid = []; this.l?.end?.(); this.l = null; this.waits = []; this.hud.hide(); this.card?.remove(); this.card = null; for (const o of this.own) this.g.drop(o); this.own = []; for (const j of this.junk) j.dispose(); this.junk = []; const b = this.back; this.back = null; if (b) { this.w.me.doll.give(null); this.w.me.doll.lookAt(null); this.w.me.put(b.at, b.face); for (const [q, at, face] of b.who) { q.doll.give(null); q.put(at, face); } } this.w.focus = null; this.w.grab = null; }
  /** Out of the class again. Nothing is lost, and nothing is counted. */
  stop(): void { if (!this.l || this.ending) return; this.ending = true; sfx.pop(); this.leave(); }
  private leave(then?: () => void): void { const n = this.n; const { w } = this; this.hud.hide(); void w.blink(() => { if (n !== this.n) return; this.clear(); this.hud.busy(false); this.on = null; this.ending = false; w.busy = false; w.pins.root.classList.remove('hush'); w.hidePins(false); then?.(); }); }
  /** Done: a picture for the hall, applause, one more class towards her degree. */
  finish(say: string[] = ['heart', 'star']): void {
    const { l, on: id, w } = this; if (!l || !id || this.ending) return; this.ending = true; this.hud.hide(); sfx.camera(); const n = this.n; const v = l.photo(); const url = shot(w, v); this.look({ ...v, tall: v.tall * 1.15 });
    store.set({ works: { ...store.get().works, [id]: url } }); studied(); w.life.bump('class');
    const el = document.createElement('div'); el.className = 'coc-card'; el.innerHTML = `<img alt="" src="${url}"><i>${art['co-leaf']}</i>`; w.pins.root.parentElement!.append(el); this.card = el; this.cheer(2.4); this.say(say, 2.4);
    this.g.later(0.5, () => { if (n === this.n) { sfx.applause(); sfx.coin(); } });
    this.g.later(2.7, () => { if (n !== this.n) return; el.classList.add('off'); this.leave(() => { const y = newYear(); if (y) void celebrate(w, this.p, y); }); });
  }
}
/** A picture of this moment, small enough to keep twelve of them. */
export function shot(w: World, v: View, W = 240, H = 320): string {
  const c = w.stage.canvas; const [cw, ch] = [c.clientWidth, c.clientHeight]; const f = w.focus; const tall = v.tall * ch / (Math.min(cw / 3, ch / 4) * 4);
  w.focus = { at: new THREE.Vector3(...v.at), tall, yaw: v.yaw, pitch: v.pitch, clear: v.clear, ease: 1e7 }; w.frame(0.0005, 0, cw, ch); const o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d')!; const k = Math.min(c.width / 3, c.height / 4); x.imageSmoothingQuality = 'high'; x.drawImage(c, (c.width - k * 3) / 2, (c.height - k * 4) / 2, k * 3, k * 4, 0, 0, W, H);
  w.focus = f ? { ...f, ease: 1e7 } : null; w.frame(0.0005, 0, cw, ch); w.focus = f; return o.toDataURL('image/jpeg', 0.8);
}
