import { STEMS, type Shout, type Stem, type Track } from '../../audio/club-synth';
import type { Side } from '../../audio/club';
import { art } from '../../ui/art';
import { calm } from '../../view/calm';
import type { World } from '../world';
import { disc, cover } from './covers';
import { lookOf } from './mine';
import type { ClubSound } from './sound';
import './dj.css';

export const el = <T extends HTMLElement = HTMLElement>(cls: string, html = '', tag = 'div'): T => { const e = document.createElement(tag) as T; e.className = cls; e.innerHTML = html; return e; };
export const pic = (n: string): string => art[n] ?? '';
export const button = (cls: string, html: string, label: string, tap?: () => void): HTMLButtonElement => { const b = el<HTMLButtonElement>(cls, html, 'button'); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; if (tap) b.onclick = tap; return b; };
/** A drawing of our own: every place that shows it needs its own copy. */
export const copy = (k: HTMLCanvasElement): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = k.width; c.height = k.height; c.getContext('2d')!.drawImage(k, 0, 0); return c; };

export const PADS: readonly { id: Shout; pic: string; name: string; col: string }[] = [{ id: 'trumpet', pic: 'x-dj-horn', name: 'Trumpet', col: '#ffe49a' }, { id: 'claps', pic: 'x-dj-clap', name: 'Claps', col: '#ffd3c2' }, { id: 'laser', pic: 'x-dj-laser', name: 'Laser', col: '#c4fbf0' }, { id: 'hey', pic: 'x-dj-hey', name: 'Hey!', col: '#ffc9e2' }, { id: 'meow', pic: 'x-dj-meow', name: 'Meow', col: '#ffe0bd' }, { id: 'choir', pic: 'x-dj-choir', name: 'Choir', col: '#e2d6ff' }];
export type Fx = 'beams' | 'screen' | 'phone' | 'smoke' | 'party' | 'hands';
export const FX: readonly { id: Fx; name: string }[] = [{ id: 'beams', name: 'Light beams' }, { id: 'screen', name: 'Big screen' }, { id: 'phone', name: 'Phone lights' }, { id: 'smoke', name: 'Smoke' }, { id: 'party', name: 'Confetti' }, { id: 'hands', name: 'Hands up' }];
const PARTS: Record<Stem, [string, string]> = { drums: ['x-dj-drums', 'Drums'], bass: ['x-dj-bass', 'Bass'], chords: ['x-dj-chords', 'Chords'], lead: ['x-dj-tune', 'Melody'], voice: ['x-dj-voice', 'Voice'] };
const ARM = '<svg viewBox="0 0 40 78" class="dj-arm"><circle cx="31" cy="11" r="9" fill="#bdb2e6"/><circle cx="31" cy="11" r="4.500" fill="#ffd27a"/><path d="M31 12v26L13 63" stroke="#8d80c4" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 58l-8 11" stroke="#ff6fae" stroke-width="8" stroke-linecap="round"/></svg>';

/** What her hands can do. The desk itself decides nothing: the set listens. */
export interface Ears { touch(): void; pad(k: Shout): void; fx(k: Fx): void; hold(on: boolean): void; scratch(side: Side | null): void; crate(side: Side): void; mix(): void }
/** The desk under her fingers: records to turn, a slider, a knob, big pads and the great button. All of it lands on the beat. */
export class Desk {
  readonly root = el('djx'); readonly box = el('dj-desk'); private recs: { box: HTMLElement; rec: HTMLElement; pick: HTMLButtonElement; id: string; turn: number; back: number }[] = []; private knob = el('dj-knob', '<i></i>'); private fade = el('dj-fade', '<i></i>'); private drop: HTMLButtonElement; private stems = new Map<Stem, HTMLButtonElement>(); private pads = new Map<Shout, HTMLButtonElement>(); private fxs = new Map<Fx, HTMLButtonElement>(); private was = { fade: 9, knob: 9, k: -1, cols: '', front: -1 }; private held: Side | null = null; private wide = 1; private look: ResizeObserver; private undo: (() => void)[] = [];
  /** How far each record has turned, for the ones in the room. */ get turns(): [number, number] { return [this.recs[0]!.turn, this.recs[1]!.turn]; }
  constructor(w: World, readonly snd: ClubSound, readonly on: Ears) {
    const deck = (side: Side): HTMLElement => { const b = el(`dj-deck ${side ? 'r' : 'l'}`); const rec = el('dj-rec'); rec.setAttribute('role', 'img'); rec.setAttribute('aria-label', 'Record: turn it by hand'); const pick = button('dj-pick', '', 'Choose a record', () => this.on.crate(side)); b.append(rec); b.insertAdjacentHTML('beforeend', ARM); b.append(pick); this.recs.push({ box: b, rec, pick, id: '', turn: 0, back: 0 }); this.wheel(rec, side); return b; };
    this.drop = button('dj-drop', 'Drop', 'Hold, then let go'); const top = el('dj-top'); top.append(deck(0), this.drop, deck(1)); const line = el('dj-line'); this.knob.setAttribute('role', 'slider'); this.knob.setAttribute('aria-label', 'Filter'); this.fade.setAttribute('role', 'slider'); this.fade.setAttribute('aria-label', 'From one record to the other'); for (const e of [this.knob, this.fade]) { e.tabIndex = 0; e.setAttribute('aria-valuemin', '-1'); e.setAttribute('aria-valuemax', '1'); } line.append(this.knob, this.fade);
    const stems = el('dj-row dj-stems'); for (const s of STEMS) { const b = button('', pic(PARTS[s][0]), PARTS[s][1], () => { this.on.touch(); this.part(s); }); b.setAttribute('aria-pressed', 'true'); this.stems.set(s, b); stems.append(b); }
    const pads = el('dj-row dj-pads'); for (const q of PADS) { const b = button('', pic(q.pic), q.name); b.style.setProperty('--p', q.col); this.press(b, () => this.on.pad(q.id)); this.pads.set(q.id, b); pads.append(b); }
    const fx = el('dj-row dj-fx'); for (const q of FX) { const b = button('', pic(`x-dj-${q.id}`), q.name, () => this.on.fx(q.id)); this.fxs.set(q.id, b); fx.append(b); }
    this.box.append(top, line, stems, pads, fx); this.root.append(this.box); w.pins.root.parentElement!.append(this.root); this.hold(); this.slide(); this.round(); const size = (): void => { this.wide = Math.max(1, this.fade.clientWidth - 58); this.was.fade = 9; }; this.look = new ResizeObserver(size); this.look.observe(this.fade);
  }
  /** How much of the picture the desk covers, 0 to 1. */
  get share(): number { return this.box.offsetHeight / Math.max(1, this.root.clientHeight); }
  /** Sounds at the moment she touches, not when she lets go; keys and helpers still work. */
  private press(b: HTMLButtonElement, f: () => void): void { let by = 0; b.onpointerdown = (e) => { if (e.button) return; by = e.timeStamp; f(); }; b.onclick = (e) => { if (e.timeStamp - by > 900 || !by) f(); by = 0; }; }
  private part(s: Stem): void { const c = this.snd.club; const live = c.decks[c.front].on; const off = live[s]; const last = off && STEMS.every((q) => q === s || !live[q]); for (const side of [0, 1] as const) if (last) for (const q of STEMS) c.part(side, q, q !== s || STEMS.length < 2); else c.part(side, s, !off); }
  /** The great button: held it builds up, let go it falls. */
  private hold(): void {
    let down = false; const b = this.drop; const go = (v: boolean): void => { if (v === down) return; down = v; b.classList.toggle('down', v); this.on.touch(); this.on.hold(v); };
    b.onpointerdown = (e) => { if (e.button) return; try { b.setPointerCapture(e.pointerId); } catch { /* fine */ } go(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => go(false); b.oncontextmenu = (e) => e.preventDefault(); b.onkeydown = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) go(true); }; b.onkeyup = (e) => { if (e.key === ' ' || e.key === 'Enter') go(false); }; b.onblur = () => go(false); this.undo.push(() => go(false));
  }
  private drag(e: HTMLElement, start: (x: number, y: number) => void, move: (x: number, y: number, dt: number) => void, end: () => void): void {
    let id = -1; let t = 0; e.onpointerdown = (q) => { if (id >= 0 || q.button) return; id = q.pointerId; t = q.timeStamp; try { e.setPointerCapture(id); } catch { /* fine */ } q.preventDefault(); start(q.clientX, q.clientY); }; e.onpointermove = (q) => { if (q.pointerId !== id) return; move(q.clientX, q.clientY, Math.max(0.004, (q.timeStamp - t) / 1000)); t = q.timeStamp; };
    const up = (q: PointerEvent): void => { if (q.pointerId !== id) return; id = -1; end(); }; e.onpointerup = up; e.onpointercancel = up; e.onlostpointercapture = up;
  }
  private slide(): void {
    const at = (x: number): void => { const r = this.fade.getBoundingClientRect(); let v = ((x - r.left - 29) / this.wide) * 2 - 1; if (Math.abs(v) > 0.93) v = Math.sign(v); this.snd.club.cross(v); }; this.drag(this.fade, (x) => { this.on.touch(); this.fade.classList.remove('hint'); at(x); }, at, () => this.on.mix());
    this.fade.onkeydown = (e) => { const d = e.key === 'ArrowLeft' ? -0.2 : e.key === 'ArrowRight' ? 0.2 : 0; if (d) { e.preventDefault(); e.stopPropagation(); this.on.touch(); this.snd.club.cross(this.snd.club.fade + d); this.on.mix(); } };
  }
  private round(): void {
    let x0 = 0; let y0 = 0; let v0 = 0; let last = 0; const set = (v: number): void => { this.snd.club.turn(Math.abs(v) < 0.09 ? 0 : v); };
    this.drag(this.knob, (x, y) => { this.on.touch(); const n = performance.now(); if (n - last < 320) set(0); last = n; x0 = x; y0 = y; v0 = this.snd.club.filter; }, (x, y) => set(v0 + (x - x0 - (y - y0)) / 90), () => { /* it stays where she left it */ }); this.knob.onkeydown = (e) => { const d = e.key === 'ArrowLeft' ? -0.2 : e.key === 'ArrowRight' ? 0.2 : 0; if (d) { e.preventDefault(); e.stopPropagation(); this.on.touch(); set(this.snd.club.filter + d); } };
  }
  /** Her finger on a record: it follows her exactly, and sounds as fast as she turns. */
  private wheel(rec: HTMLElement, side: Side): void {
    let mid = [0, 0]; let a = 0; let sum = 0; const angle = (x: number, y: number): number => Math.atan2(y - mid[1]!, x - mid[0]!) / 6.28319;
    this.drag(rec, (x, y) => { const r = rec.parentElement!.getBoundingClientRect(); mid = [r.left + r.width / 2, r.top + r.height / 2]; a = angle(x, y); sum = 0; if (this.held !== null) this.snd.club.grab(this.held, false); this.held = side; this.on.touch(); this.on.scratch(side); this.snd.club.grab(side, true); }, (x, y, dt) => { const b = angle(x, y); let d = b - a; d -= Math.round(d); a = b; if (this.held !== side) return; sum += d; this.recs[side]!.turn += d; this.snd.club.drag(sum, dt); }, () => { if (this.held !== side) return; this.held = null; this.snd.club.grab(side, false); this.on.scratch(null); });
  }
  /** Something the helper pressed: show it. */
  flash(k: Shout | 'drop'): void { const b = k === 'drop' ? this.drop : this.pads.get(k); if (!b) return; b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 260); }
  lit(k: Fx, on: boolean): void { this.fxs.get(k)?.classList.toggle('on', on); }
  hint(on: boolean): void { this.fade.classList.toggle('hint', on); }
  get grabbed(): Side | null { return this.held; }
  private show(side: Side, t: Track): void { const q = this.recs[side]!; if (q.id === t.id + t.cols[0]) return; q.id = t.id + t.cols[0]; q.rec.replaceChildren(copy(disc(t, lookOf(t.id)))); q.pick.replaceChildren(copy(cover(t, lookOf(t.id)))); this.fade.style.setProperty(side ? '--a1' : '--a0', t.cols[side ? 2 : 0]); }
  step(dt: number): void {
    const c = this.snd.club; const W = this.was; for (const side of [0, 1] as const) { const d = c.decks[side]; const q = this.recs[side]!; if (d.track) this.show(side, d.track); if (this.held !== side && d.track) q.turn += dt * (calm() ? 0.2 : 0.556); q.rec.style.transform = `rotate(${(q.turn % 1 * 360).toFixed(1)}deg)`; const wait = !c.silent && !!d.track && Object.keys(d.bufs).length < STEMS.length; q.pick.classList.toggle('wait', wait); if (wait) q.pick.style.setProperty('--w', `${Object.keys(d.bufs).length / STEMS.length}turn`); }
    if (c.front !== W.front) { W.front = c.front; this.recs.forEach((q, i) => q.box.classList.toggle('on', i === c.front)); } if (Math.abs(c.fade - W.fade) > 0.002) { W.fade = c.fade; (this.fade.firstChild as HTMLElement).style.transform = `translateX(${((c.fade + 1) / 2 * this.wide).toFixed(1)}px)`; this.fade.setAttribute('aria-valuenow', c.fade.toFixed(1)); } if (Math.abs(c.filter - W.knob) > 0.004) { W.knob = c.filter; this.knob.style.setProperty('--r', `${Math.round(c.filter * 135)}deg`); this.knob.setAttribute('aria-valuenow', c.filter.toFixed(1)); }
    if (Math.abs(c.build - W.k) > 0.008) { W.k = c.build; this.drop.style.setProperty('--k', c.build.toFixed(2)); } this.drop.classList.toggle('down', c.holding); const live = c.decks[c.front].on; for (const [s, b] of this.stems) { const v = String(live[s]); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }
    const cols = this.snd.pulse().cols; if (cols.join() !== W.cols) { W.cols = cols.join(); cols.forEach((q, i) => this.root.style.setProperty(`--c${i}`, q)); }
  }
  gone(): void { for (const f of this.undo) f(); this.look.disconnect(); this.root.remove(); }
}
