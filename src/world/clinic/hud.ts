import * as THREE from 'three';
import { art } from '../../ui/art';
import type { World } from '../world';
import './clinic.css';

export interface Choice { id: string; label: string; /** A picture by name, a plain color, or an image. */ pic?: string; col?: string; img?: string }
const V = new THREE.Vector3();
const el = (cls: string, html = '', tag = 'div'): HTMLElement => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const pic = (n: string): string => art[n] ?? '';

/** Everything flat that lies over the exam room: the steps so far, tools to choose from, a tray with choices, the hand that shows the way. */
export class ClinicHud {
  readonly root = el('cl'); private steps = el('cl-steps'); private foot = el('cl-foot'); private left = document.createElement('span'); private mid = el('cl-mid'); private right = document.createElement('span'); private hand = el('cl-hand', pic('x-cl-hand')); private ringEl = el('cl-ring'); private tray = el('cl-tray'); private extra: HTMLElement[] = []; private row = document.createElement('div'); private boxed = false;
  constructor(readonly w: World) { this.root.hidden = true; this.ringEl.hidden = this.tray.hidden = true; this.mid.append(this.tray, this.row); this.foot.append(this.left, this.mid, this.right); this.root.append(this.steps, this.ringEl, this.foot, this.hand); w.pins.root.parentElement!.append(this.root); }
  readonly icon = pic;
  show(on: boolean): void { this.root.hidden = !on; if (!on) this.clear(); }
  get size(): [number, number] { const c = this.w.stage.canvas; return [c.clientWidth, c.clientHeight]; }
  get wide(): boolean { const [a, b] = this.size; return a > b; }
  /** Pictures of what there is to do, `now` is the one being done. */
  progress(l: string[], now: number): void { this.steps.hidden = !l.length; this.steps.innerHTML = l.map((n, i) => `<i class="${i < now ? 'ok' : i === now ? 'on' : ''}">${pic(n)}${i < now ? `<b>${pic('x-cl-ok')}</b>` : ''}</i>`).join(''); }
  private button(n: string, label: string, tap: () => void, cls = ''): HTMLButtonElement { const b = el(`cl-b ${cls}`, pic(n), 'button') as HTMLButtonElement; b.setAttribute('aria-label', label); b.title = label; b.onclick = tap; return b; }
  /** The two round buttons in the corners. */
  corner(out: (() => void) | null, act: { pic: string; label: string; tap: () => void } | null): void { this.left.replaceChildren(...(out ? [this.button('x-cl-out', 'Done', out)] : [])); this.right.replaceChildren(...(act ? [this.button(act.pic, act.label, act.tap, 'do')] : [])); }
  /** Three tools; after a moment the right one hops. */
  tools(l: { id: string; pic: string }[], tap: (id: string, b: HTMLButtonElement) => void): (id: string) => void { const box = el('cl-tools'); const all = new Map<string, HTMLButtonElement>(); for (const t of l) { const b: HTMLButtonElement = this.button(t.pic, t.id, () => tap(t.id, b)); all.set(t.id, b); box.append(b); } this.row.replaceChildren(box); return (id) => all.get(id)?.classList.add('lit'); }
  noTools(): void { this.row.replaceChildren(); }
  /** Things to pick from in a row that slides. */
  choices(l: Choice[] | null, on: string, tap: (id: string) => void): void {
    this.tray.hidden = !l; if (!l) { this.tray.replaceChildren(); return; } this.tray.setAttribute('role', 'group');
    this.tray.replaceChildren(...l.map((c) => { const b = document.createElement('button'); b.setAttribute('aria-label', c.label); b.title = c.label; b.setAttribute('aria-pressed', String(c.id === on)); b.innerHTML = c.img ? `<img alt="" src="${c.img}">` : c.col ? `<u style="background:${c.col}"></u>` : pic(c.pic ?? ''); b.onclick = () => { for (const q of this.tray.children) q.setAttribute('aria-pressed', String(q === b)); tap(c.id); }; return b; }));
  }
  /** Any other flat thing; gone with the step. */
  put(e: HTMLElement): HTMLElement { this.extra.push(e); this.root.insertBefore(e, this.foot); return e; }
  take(e: HTMLElement): void { e.remove(); this.extra = this.extra.filter((q) => q !== e); }
  /** From the world to the screen. */
  at(p: THREE.Vector3): [number, number] { const [a, b] = this.size; V.copy(p).project(this.w.cam); return [(V.x + 1) / 2 * a, (1 - V.y) / 2 * b]; }
  /** The hand that shows what to do, or null. */
  point(p: [number, number] | null, down = 0): void { this.hand.classList.toggle('on', !!p); if (p) this.hand.style.transform = `translate(${p[0]}px,${p[1]}px) scale(${1 - down * 0.12}) rotate(-14deg)`; }
  ring(p: [number, number] | null, k = 0): void { this.ringEl.hidden = !p || k <= 0; if (p) { this.ringEl.style.transform = `translate(${p[0]}px,${p[1]}px)`; this.ringEl.style.setProperty('--k', String(Math.min(1, k))); } }
  /** The thank-you card with what to do next. */
  card(src: string, next: () => void, done: () => void): void {
    this.boxed = true; const c = el('cl-card', `<img alt="" src="${src}">`); this.put(c); const box = el('cl-end'); const b = (n: string, t: string, f: () => void, cls = ''): HTMLButtonElement => { const q = el(cls, `${pic(n)}<span>${t}</span>`, 'button') as HTMLButtonElement; q.onclick = f; return q; };
    box.append(b('x-cl-out', 'Done', done), b('x-cl-next', 'Next patient', next, 'go')); this.row.replaceChildren(box); this.foot.style.gridTemplateColumns = '0 1fr 0'; this.corner(null, null);
  }
  /** The flat things of one step go; buttons stay. */
  wipe(): void { for (const e of this.extra) e.remove(); this.extra = []; this.choices(null, '', () => {}); }
  clear(): void { for (const e of this.extra) e.remove(); this.extra = []; this.tray.hidden = true; this.row.replaceChildren(); this.ring(null); this.point(null); this.corner(null, null); if (this.boxed) { this.boxed = false; this.foot.style.gridTemplateColumns = ''; } }
  gone(): void { this.root.remove(); }
}
