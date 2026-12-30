import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { art } from '../../ui/art';
import type { World } from '../world';
import './library.css';

const btn = (cls: string, label: string, inner: string, tap: () => void): HTMLButtonElement => { const b = document.createElement('button'); b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = inner; b.onclick = () => { sfx.tap(); tap(); }; return b; };
/** The few things over the picture while she studies, reads or rides the ladder: a way back, what to do now, and a hand that shows it. */
export class Hud {
  private el = document.createElement('div'); private step = document.createElement('div'); private row = document.createElement('div'); private hand = document.createElement('div'); private go = btn('lb-do', 'Do it for me', 'Do it', () => this.help?.()); private help: (() => void) | null = null; private extra: HTMLElement | null = null;
  constructor(private w: World) { this.el.className = 'lb'; this.el.hidden = true; this.step.className = 'lb-step'; this.step.setAttribute('role', 'status'); this.row.className = 'lb-row'; this.hand.className = 'lb-hand'; this.hand.innerHTML = art.finger ?? art.hand ?? ''; w.pins.root.parentElement!.append(this.el); }
  get on(): boolean { return !this.el.hidden; }
  private wall = document.createElement('div'); private timer = 0;
  /** Swallows the second half of a quick double tap, which would touch whatever comes up behind the button. */
  private shield(): void { this.wall.className = 'lb-wall'; this.w.pins.root.parentElement!.append(this.wall); clearTimeout(this.timer); this.timer = window.setTimeout(() => this.wall.remove(), 380); }
  open(leave: () => void): void { this.el.hidden = false; this.el.replaceChildren(btn('lb-x', 'Done', art['go-out'] ?? '', leave), this.step, this.row, this.go, this.hand); this.say(null); this.keys([]); this.point(null); this.can(null); this.w.pins.root.classList.add('hush'); this.w.life.ui.hold(true); this.shield(); }
  close(): void { if (this.on) { this.shield(); this.w.life.ui.hold(false); } this.el.hidden = true; this.el.replaceChildren(); this.extra = null; this.w.pins.root.classList.remove('hush', 'mute'); }
  gone(): void { this.close(); clearTimeout(this.timer); this.wall.remove(); this.el.remove(); }
  say(pic: string | null, text = ''): void { this.step.hidden = !pic; if (pic) { this.step.innerHTML = `${art[pic] ?? ''}<span></span>`; this.step.lastElementChild!.textContent = text; } }
  /** Lets the game do this step by itself. */
  can(f: (() => void) | null): void { this.help = f; this.go.hidden = !f; }
  keys(l: { pic: string; label: string; tap: () => void; on?: boolean }[]): void { this.row.hidden = !l.length; this.row.replaceChildren(...l.map((k) => { const b = btn(k.on ? 'on' : '', k.label, art[k.pic] ?? '', k.tap); b.title = k.label; return b; })); }
  /** Something of its own over the picture, or nothing. */
  put(e: HTMLElement | null): void { this.w.pins.root.classList.toggle('mute', !!e?.classList.contains('lb-shelf')); this.extra?.remove(); this.extra = e; if (e) this.el.append(e); }
  private page = 0; private names = '';
  /** Covers on a bookcase board, a few big ones at a time; arrows or a swipe bring the next ones. */
  shelf(l: { pic: string; label: string; tap: () => void; /** Chosen. */ on?: boolean; /** A small picture on the corner, and paler. */ off?: string }[]): void {
    const names = l.map((k) => k.label).join(); if (names !== this.names) { this.names = names; this.page = 0; } if (!l.length) { this.put(null); return; }
    const { clientWidth: W, clientHeight: H } = this.w.stage.canvas; const up = H > W; const room = up ? Math.min(W - 24, 460) - 20 : Math.min(W - 180, 940) - 20; const fits = Math.floor(room / (up ? 98 : 96)); const rows = up && l.length > fits ? 2 : 1; const cols = l.length <= fits * rows ? Math.min(fits, Math.ceil(l.length / rows)) : up ? fits : Math.max(1, Math.floor((room - 104) / 96)); const n = cols * rows; const last = Math.ceil(l.length / n) - 1;
    const d = document.createElement('div'); d.className = 'lb-shelf'; const track = document.createElement('div'); track.className = 'track'; const dots = document.createElement('div'); dots.className = 'dots'; const turn = (k: number): void => { this.page = Math.max(0, Math.min(last, k)); track.style.transform = `translateX(${-100 * this.page}%)`; back.hidden = this.page <= 0; on.hidden = this.page >= last; [...dots.children].forEach((c, i) => c.classList.toggle('on', i === this.page)); [...track.children].forEach((c, i) => { (c as HTMLElement).inert = i !== this.page; }); };
    const arrow = '<svg viewBox="0 0 32 32"><path d="M12 6l10 10-10 10" fill="none" stroke="#8e2f4f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'; const back = btn('turn back', 'Back', arrow, () => turn(this.page - 1)); const on = btn('turn', 'More books', arrow, () => turn(this.page + 1));
    for (let i = 0; i <= last; i++) { const g = document.createElement('div'); g.className = 'page'; g.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`; g.append(...l.slice(i * n, i * n + n).map((k) => { const b = btn(k.on ? 'cover on' : k.off ? 'cover off' : 'cover', k.label, `${art[k.pic] ?? ''}<em></em>${k.on || k.off ? `<i class="tick">${art[k.off ?? 'heart'] ?? ''}</i>` : ''}`, () => { if (!swiped) k.tap(); }); if (k.on) b.setAttribute('aria-pressed', 'true'); b.querySelector('em')!.textContent = k.label; return b; })); track.append(g); if (last) dots.append(document.createElement('b')); }
    let from = 0; let swiped = false; d.onpointerdown = (e) => { from = e.clientX; swiped = false; }; d.onpointermove = (e) => { if (!swiped && e.buttons && Math.abs(e.clientX - from) > 34) { swiped = true; turn(this.page + (e.clientX < from ? 1 : -1)); } };
    const win = document.createElement('div'); win.className = 'win'; win.style.width = `${cols * (up ? 98 : 96)}px`; win.append(track); const row = document.createElement('div'); row.className = 'case'; if (up) { row.append(win); if (last) { const b = document.createElement('div'); b.className = 'bar'; b.append(back, dots, on); row.append(b); } } else row.append(...(last ? [back, win, on] : [win])); d.append(row); turn(this.page); this.put(d);
  }
  found(l: { pic: string; on: boolean }[]): void { const d = document.createElement('div'); d.className = 'lb-found'; d.innerHTML = l.map((k) => `<span class="${k.on ? 'on' : ''}">${art[k.pic] ?? ''}</span>`).join(''); this.put(d); }
  /** The hand points at a spot in the world. */
  point(at: THREE.Vector3 | null, k = 1): void { if (!at) { this.hand.style.opacity = '0'; return; } const c = this.w.stage.canvas; const v = at.clone().project(this.w.cam); this.hand.style.opacity = String(k); this.hand.style.transform = `translate(${((v.x + 1) / 2 * c.clientWidth).toFixed(1)}px,${((1 - v.y) / 2 * c.clientHeight).toFixed(1)}px)`; }
}
/** Only the closest few markers are shown, so the hall stays a picture. `lone` ones wait until she is right there. */
export class Marks {
  private t = 0; constructor(private w: World, private at: Map<string, [number, number]>, private lone: Record<string, number>, private most = 3) {}
  step(dt: number): void { if ((this.t -= dt) > 0) return; this.t = 0.25; const { me } = this.w; const l = [...this.w.pins.root.querySelectorAll<HTMLElement>('.spot[aria-label]')].map((e) => { const n = e.getAttribute('aria-label')!; const q = this.at.get(n); const d = q ? Math.hypot(q[0] - me.x, q[1] - me.z) : 0; return { e, d: d > (this.lone[n] ?? 99) ? 99 : d, q }; }).filter((o) => o.q).sort((a, b) => a.d - b.d); l.forEach((o, i) => o.e.classList.toggle('lb-far', i >= this.most || o.d === 99)); }
}
