import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import { MAX_PHOTOS } from '../../../game/save';
import { WILD, type WildId } from '../../../game/wild';
import { store } from '../../../store';
import { art } from '../../../ui/art';
import type { Play } from '../../play';
import type { Hud } from '../../rides/kit';
import { snug } from './beast';
import { FACTS } from './facts';
import { ground, type Meadow } from './land';
import type { Sight, Valley } from './wild';
import './valley.css';

/** The long lens: one looks from one spot, far into the valley. Drag to look around; it stays with an animal once it is in the frame. The same eye serves the camera on the bus and the scope at the lookout. */
const { sin, cos, tan, atan, atan2, hypot, max, min, abs, exp, PI } = Math; const D2 = 180 / PI; const wrap = (a: number): number => atan2(sin(a), cos(a));
export interface Peek { eye: THREE.Vector3; /** Which way it looks at first, and how far it turns to each side, in radians; 0 is north, west is above 0. */ yaw: number; range: number; round?: boolean; first?: Sight | null; leave: string; end: () => void; tick?: () => void }
const el = (c: string, html = ''): HTMLElement => { const o = document.createElement('div'); o.className = c; o.innerHTML = html; return o; };
export class Lens {
  on: Peek | null = null; private box = el('ma-eye', '<div class="ma-fr"><i></i><i></i><i></i><i></i><div class="ma-who"></div></div><div class="ma-flash"></div>'); private card = el('ma-card'); private yaw = 0; private pit = 0; private far = 60; private wide = 8; private level = 0; private lock: Sight | null = null; private hit: Sight | null = null; private who = ''; private at = new THREE.Vector3(); private v = new THREE.Vector3(); private moved = 0; private seen: Sight[] = []; private wheel: (e: WheelEvent) => void; /** Told when a picture was kept: who, and whether something special was going on. */ shot: (id: WildId, now: boolean, first: boolean) => void = () => {};
  constructor(readonly g: Play, readonly wild: Valley, readonly meadow: Meadow, readonly hud: Hud, host: HTMLElement) {
    this.box.hidden = this.card.hidden = true; host.append(this.box, this.card); const c = g.w.stage.canvas; this.wheel = (e) => { if (this.on && this.card.hidden) this.zoom(e.deltaY < 0 ? 1 : -1); }; c.addEventListener('wheel', this.wheel, { passive: true }); g.p.leave(() => { this.close(false); this.box.remove(); this.card.remove(); c.removeEventListener('wheel', this.wheel); });
  }
  /** The frame on the screen, in points: it has the shape of the picture. */
  private frame(): { w: number; h: number; t: number; cw: number; ch: number } { const c = this.g.w.stage.canvas; const [cw, ch] = [c.clientWidth, c.clientHeight]; const up = ch > cw; const h = up ? min(cw * 0.86 / 0.75, ch * 0.6) : ch * 0.8; return { w: h * 0.75, h, t: up ? (ch - h) * 0.42 : ch * 0.07, cw, ch }; }
  open(o: Peek): void {
    const { w } = this.g; this.on = o; this.yaw = o.yaw; this.pit = 0.05; this.level = 0; this.wide = 14; this.far = 60; this.seen = []; this.who = ''; this.lock = o.first ?? null; if (this.lock) this.point(this.lock, 1); this.box.hidden = false; this.box.classList.toggle('ma-rnd', !!o.round); sfx.snap(); w.me.halt();
    w.grab = { down: () => { this.moved = 0; return true; }, drag: (_p, dx, dy) => { this.moved += abs(dx) + abs(dy); if (this.moved < 6) return; this.lock = null; const k = this.fov() / D2 / w.stage.canvas.clientHeight; this.yaw += dx * k; this.pit -= dy * k; this.hold(); }, up: () => {}, tap: (p) => { const r = w.aim(p).ray; let best: Sight | null = null; let b = 0.05; for (const s of this.list()) { const a = r.direction.angleTo(this.v.copy(s.at()).sub(r.origin)) - s.size * 0.5 / s.at().distanceTo(r.origin); if (a < b) { b = a; best = s; } } if (best) { this.lock = best; this.level = max(1, this.level); sfx.snap(); } return true; } };
    this.hud.show([{ pic: 'ma-next', label: 'Find', tap: () => this.next() }, { pic: 'camera', label: 'Photo', big: true, lit: () => !!this.hit, tap: () => this.photo() }, { pic: 'ma-zoom', label: 'Zoom', tap: () => { this.level = (this.level + 1) % 3; sfx.snap(); } }], { pic: 'cu-done', label: o.leave, tap: () => { sfx.pop(); this.close(); } });
  }
  private zoom(d: number): void { this.level = max(0, min(2, this.level + d)); }
  private hold(): void { const o = this.on!; const d = wrap(this.yaw - o.yaw); this.yaw = o.yaw + max(-o.range, min(o.range, d)); this.pit = max(-0.6, min(0.42, this.pit)); }
  /** Everybody one can see from here. */
  private list(): Sight[] { const o = this.on!; return this.wild.sights.filter((s) => { if (s.hidden()) return false; const p = s.at(); return abs(wrap(atan2(o.eye.x - p.x, o.eye.z - p.z) - o.yaw)) < o.range && this.free(p, s.size); }); }
  /** Is there no hill in between? */
  private free(p: THREE.Vector3, size: number): boolean { const e = this.on!.eye; for (let i = 1; i < 12; i++) { const k = i / 12; if (ground(e.x + (p.x - e.x) * k, e.z + (p.z - e.z) * k) > e.y + (p.y + size * 0.15 - e.y) * k) return false; } return true; }
  /** The next animal, first those that are not in the album yet. */
  next(): void { const l = this.list(); const have = store.get().wild; const e = this.on!.eye; const kinds = [...new Set(l.map((s) => s.id))].map((id) => l.filter((s) => s.id === id).sort((a, b) => +!!b.star - +!!a.star || +b.now() - +a.now() || a.at().distanceTo(e) - b.at().distanceTo(e))[0]!); if (!kinds.length) return; const fresh = kinds.filter((s) => !this.seen.some((q) => q.id === s.id)); if (!fresh.length) { const last = this.seen[this.seen.length - 1]; this.seen = []; this.lock = kinds.find((s) => s.id !== last?.id) ?? kinds[0]!; } else this.lock = fresh.sort((a, b) => +!!have[a.id] - +!!have[b.id] || +b.now() - +a.now())[0]!; this.seen.push(this.lock); this.level = 1; sfx.whoosh(); }
  /** How large the animal looks from here, and the middle of what one sees. */
  private span(s: Sight): { w: number; h: number; at: THREE.Vector3 } { const p = s.at().clone(); if (!s.edge) return { w: s.size, h: s.size * 0.7, at: p }; const e = this.on!.eye; const d = p.clone().sub(e).normalize(); const r = new THREE.Vector3(-d.z, 0, d.x).normalize(); const u = new THREE.Vector3().crossVectors(r, d); let [a, b, c, f] = [9, -9, 9, -9]; for (const q of s.edge()) { q.sub(p); const [x, y] = [q.dot(r), q.dot(u)]; a = min(a, x); b = max(b, x); c = min(c, y); f = max(f, y); } return { w: b - a, h: f - c, at: p.addScaledVector(r, (a + b) / 2).addScaledVector(u, (c + f) / 2) }; }
  /** How high the frame is, in meters, when the animal fills it. */
  private snug(s: Sight): number { const { w, h } = this.span(s); return snug(w, h); }
  private point(s: Sight, k: number): void { const e = this.on!.eye; const p = this.span(s).at; const [dx, dy, dz] = [p.x - e.x, p.y - e.y, p.z - e.z]; const [a, b] = [atan2(-dx, -dz), -atan2(dy, hypot(dx, dz))]; const o = this.last; if (o.s === s) { this.yaw += wrap(a - o.a); this.pit += b - o.b; } o.s = s; o.a = a; o.b = b; this.yaw += wrap(a - this.yaw) * k; this.pit += (b - this.pit) * k; }
  /** Where the animal was a moment ago: the lens moves along with it. */ private last = { s: null as Sight | null, a: 0, b: 0 };
  private fov(): number { const f = this.frame(); return 2 * atan(this.wide * f.ch / f.h / 2 / this.far) * D2; }
  tick(dt: number): void {
    const o = this.on; if (!o) return; const { w } = this.g; w.busy = true; this.hud.tick(); o.tick?.(); if (this.lock?.hidden()) this.lock = null; if (this.lock) { this.point(this.lock, 1 - exp(-dt * 7)); this.hold(); }
    const [cy, sy, cp, sp] = [cos(this.yaw), sin(this.yaw), cos(this.pit), sin(this.pit)]; const dir = this.v.set(-sy * cp, -sp, -cy * cp); let far = 260; if (this.lock) far = this.lock.at().distanceTo(o.eye); else for (let q = 8; q < 260; q += 3) if (ground(o.eye.x + dir.x * q, o.eye.z + dir.z * q) > o.eye.y + dir.y * q) { far = q; break; } if (this.hit) far = this.hit.at().distanceTo(o.eye); far = max(4, min(far, 170)); this.far += (far - this.far) * (1 - exp(-dt * 6));
    const s = this.lock ?? this.hit; const want = (s ? this.snug(s) : 4) * [3.4, 1.35, 1][this.level]! * (s ? 1 : max(1, this.far / 45)); this.wide = exp(Math.log(this.wide) + (Math.log(want) - Math.log(this.wide)) * (1 - exp(-dt * 5)));
    this.aim(); const { x, z } = this.at; const f = this.frame(); this.meadow.look(x, z, max(9, min(46, this.wide * f.cw / f.h * 2.6))); this.find(); const st = this.box.style; st.setProperty('--w', `${f.w}px`); st.setProperty('--h', `${f.h}px`); st.setProperty('--t', `${f.t}px`); st.setProperty('--r', `${min(f.h * 0.56, f.cw * 0.48)}px`);
  }
  /** Puts the camera at the eye. The frame is a little above the middle of a tall screen, so the camera looks a little lower than the lens. */
  private aim(): void { const { w } = this.g; const e = this.on!.eye; const f = this.frame(); const fov = max(0.35, min(48, this.fov())); const drop = atan((f.ch / 2 - (f.t + f.h / 2)) / (f.ch / 2) * tan(fov / 2 / D2)); const pit = this.pit + drop; const dir = this.v.set(-sin(this.yaw) * cos(pit), -sin(pit), -cos(this.yaw) * cos(pit)); this.at.copy(e).addScaledVector(dir, this.far); /* Twigs right in front of the eye stay out, up to where the ground comes into the picture. */ const low = pit + fov / 2 / D2; const near = max(0.5, min(12, this.far * 0.4, low > 0.02 ? 0.85 * (e.y - ground(e.x, e.z)) / tan(low) : 12)); w.focus = { at: this.at, tall: this.far * 2 * tan(13 / D2), yaw: this.yaw * D2, pitch: pit * D2, clear: this.far - near, ease: 1e4, far: 1500 }; w.cam.fov = fov; }
  /** Who is in the frame. */
  private find(): void {
    const { w } = this.g; const f = this.frame(); let best: Sight | null = null; let top = 0; for (const s of this.list()) { this.v.copy(s.at()).project(w.cam); if (this.v.z > 1) continue; const [x, y] = [(this.v.x * 0.5 + 0.5) * f.cw - f.cw / 2, (0.5 - this.v.y * 0.5) * f.ch - f.t - f.h / 2]; const out = max(abs(x) / (f.w / 2), abs(y) / (f.h / 2)); const big = s.size / this.wide; if (out > 0.86 || big < 0.1) continue; const v = min(big, 0.5) * (1.2 - out) * (s === this.lock ? 20 : 1); if (v > top) { top = v; best = s; } }
    this.hit = best; const now = !!best?.now(); this.box.classList.toggle('got', !!best); this.box.classList.toggle('now', now); if (best && best.id !== this.who) { this.who = best.id; this.box.querySelector('.ma-who')!.innerHTML = art[`ma-${best.id}`] ?? ''; }
  }
  /** Takes the picture between two frames, exactly what is in the frame. */
  private take(): string { const { w } = this.g; const c = w.stage.canvas; const f = this.frame(); w.frame(0.0005, 0, f.cw, f.ch); const o = document.createElement('canvas'); o.width = 300; o.height = 400; const x = o.getContext('2d')!; x.imageSmoothingQuality = 'high'; const k = c.width / f.cw; x.drawImage(c, (f.cw - f.w) / 2 * k, f.t * k, f.w * k, f.h * k, 0, 0, 300, 400); return o.toDataURL('image/jpeg', 0.76); }
  /** Just before the picture the lens goes all the way in, so that the animal fills it. Two steps, so that it is drawn as finely as it then looks. */
  private near(): void { const s = this.hit; if (!s) return; const { w } = this.g; this.lock = s; this.level = 2; this.point(s, 1); this.hold(); this.far = s.at().distanceTo(this.on!.eye); this.wide = this.snug(s); const f = this.frame(); w.frame(0.0005, 0, f.cw, f.ch); }
  photo(): void { if (!this.card.hidden) return; sfx.camera(); this.near(); const u = this.take(); const fl = this.box.querySelector('.ma-flash')!; fl.classList.remove('on'); void (fl as HTMLElement).offsetWidth; fl.classList.add('on'); const s = this.hit; this.show(u, s ? s.id : null, !!s?.now()); }
  /** The print. An animal goes into the wildlife album by itself; the newest picture stays, unless the old one caught a special moment and this one does not. */
  show(u: string, id: WildId | null, now: boolean, then?: () => void): void {
    const { wild } = store.get(); const first = !!id && !wild[id]; if (id && (first || now || !store.did(`ma:star:${id}`))) store.set({ wild: { ...store.get().wild, [id]: u } }); const star = !!id && now && store.once(`ma:star:${id}`); if (id) this.shot(id, now, first); const q = id ? FACTS[id] : null; this.card.replaceChildren(); const p = el('ma-pho', `<img alt="" src="${u}">${q ? `<b>${q.name}</b><p>${q.fact}</p>` : ''}${id && (now || star) ? `<u>${art.star ?? ''}</u>` : ''}`); const row = el('ma-row'); const b = (pic: string, text: string, f: (e: HTMLButtonElement) => void): void => { const o = document.createElement('button'); o.innerHTML = `${art[pic] ?? ''}<span>${text}</span>`; o.setAttribute('aria-label', text); o.onclick = () => f(o); row.append(o); };
    b('heart', 'Keep', (o) => { const l = store.get().album; if (l.includes(u)) { store.set({ album: l.filter((e) => e !== u) }); o.setAttribute('aria-pressed', 'false'); sfx.undo(); } else if (l.length >= MAX_PHOTOS) { sfx.nope(); o.querySelector('span')!.textContent = 'Phone is full'; } else { store.set({ album: [...l, u] }); o.setAttribute('aria-pressed', 'true'); sfx.sparkle(); } }); b('cu-done', 'Go on', () => { sfx.pop(); this.card.hidden = true; then?.(); }); this.card.append(p, row); this.card.hidden = false; if (first || star) { sfx.star(); } }
  /** Puts the print away. */ hush(): void { this.card.hidden = true; }
  close(end = true): void { const o = this.on; this.card.hidden = true; if (!o) return; this.on = null; this.hit = this.lock = null; this.box.hidden = true; this.box.classList.remove('got', 'now'); const { w } = this.g; w.cam.fov = 26; w.grab = null; this.hud.hide(); if (end) o.end(); }
  get full(): number { const { wild } = store.get(); return WILD.filter((id) => wild[id]).length; }
}
