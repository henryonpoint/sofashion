import * as THREE from 'three';
import { art } from '../../ui/art';
import type { World } from '../world';
import './chef.css';

export interface Choice { id: string; label: string; pic?: string; col?: string; img?: string }
export interface Btn { pic: string; label: string; tap: () => void; cls?: string }
const V = new THREE.Vector3(); export const pic = (n: string): string => art[n] ?? '';
export const el = (cls: string, html = '', tag = 'div'): HTMLElement => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
export function button(b: Btn): HTMLButtonElement { const q = el(`ck-b ${b.cls ?? ''}`, pic(b.pic), 'button') as HTMLButtonElement; q.setAttribute('aria-label', b.label); q.title = b.label; q.onclick = b.tap; return q; }

/** Everything flat that lies over the kitchen: steps, trays, buttons and the hand that shows the way. */
export class ChefHud {
  readonly root = el('ck'); private steps = el('ck-steps'); private ringEl = el('ck-ring'); private hand = el('ck-hand', pic('x-ch-hand')); private side = el('ck-side'); private left = document.createElement('span'); private right = document.createElement('span'); private mid = el('ck-mid'); private tray = el('ck-tray'); private row = document.createElement('div'); private foot = el('ck-foot'); private extra: HTMLElement[] = [];
  constructor(readonly w: World) { this.root.hidden = true; this.row.style.maxWidth = '100%'; this.mid.append(this.tray, this.row); this.foot.append(this.left, this.mid, this.right); this.root.append(this.steps, this.ringEl, this.side, this.foot, this.hand); this.clear(); w.pins.root.parentElement!.append(this.root); }
  get size(): [number, number] { const c = this.w.stage.canvas; return [c.clientWidth, c.clientHeight]; }
  get wide(): boolean { const [a, b] = this.size; return a > b; }
  show(on: boolean): void { this.root.hidden = !on; if (!on) this.clear(); }
  progress(l: string[], now: number): void { this.steps.hidden = !l.length; this.steps.innerHTML = l.map((n, i) => `<i class="${i < now ? 'ok' : i === now ? 'on' : ''}">${pic(n)}${i < now ? `<b>${pic('x-ch-ok')}</b>` : ''}</i>`).join(''); }
  corner(l: Btn | null, r: Btn | null): void { this.left.replaceChildren(...(l ? [button(l)] : [])); this.right.replaceChildren(...(r ? [button(r)] : [])); }
  /** Small round buttons under each other at the right. */
  sides(l: Btn[]): void { this.side.replaceChildren(...l.map(button)); }
  /** Trays as wide as the screen, with the corner buttons under them on a phone. */
  roomy(on: boolean): void { this.foot.classList.toggle('wide', on); }
  below(...e: HTMLElement[]): void { this.row.replaceChildren(...e); }
  tabs(l: Btn[], on: number): void { const b = el('ck-tabs'); b.append(...l.map((t, i) => { const q = document.createElement('button'); q.innerHTML = pic(t.pic); q.setAttribute('aria-label', t.label); q.title = t.label; q.setAttribute('aria-pressed', String(i === on)); q.onclick = t.tap; return q; })); this.below(b); }
  choices(l: Choice[] | null, on: string, tap: (id: string) => void, dark = false): void {
    this.tray.hidden = !l; this.tray.classList.toggle('dark', dark); if (!l) { this.tray.replaceChildren(); return; } let lit: HTMLElement | null = null;
    this.tray.replaceChildren(...l.map((c) => { const b = document.createElement('button'); b.setAttribute('aria-label', c.label); b.title = c.label; b.setAttribute('aria-pressed', String(c.id === on)); if (c.id === on) lit = b; b.innerHTML = c.img ? `<img alt="" src="${c.img}">` : c.col ? `<u style="background:${c.col}"></u>` : pic(c.pic ?? ''); b.onclick = () => { for (const q of this.tray.children) q.setAttribute('aria-pressed', String(q === b)); tap(c.id); }; return b; }));
    this.tray.scrollLeft = lit ? Math.max(0, (lit as HTMLElement).offsetLeft - this.tray.clientWidth / 2) : 0;
  }
  put(e: HTMLElement): HTMLElement { this.extra.push(e); this.root.insertBefore(e, this.foot); return e; }
  take(e: HTMLElement): void { e.remove(); this.extra = this.extra.filter((q) => q !== e); }
  at(p: THREE.Vector3): [number, number] { const [a, b] = this.size; V.copy(p).project(this.w.cam); return [(V.x + 1) / 2 * a, (1 - V.y) / 2 * b]; }
  point(p: [number, number] | null, down = 0): void { this.hand.classList.toggle('on', !!p); if (p) this.hand.style.transform = `translate(${p[0]}px,${p[1]}px) scale(${1 - down * 0.12}) rotate(-12deg)`; }
  ring(p: [number, number] | null, k = 0): void { this.ringEl.hidden = !p || k <= 0; if (p) { this.ringEl.style.transform = `translate(${p[0]}px,${p[1]}px)`; this.ringEl.style.setProperty('--k', String(Math.min(1, k))); } }
  ends(l: (Btn & { text: string })[]): void { const box = el('ck-end'); box.append(...l.map((b) => { const q = el(b.cls ?? '', `${pic(b.pic)}<span>${b.text}</span>`, 'button') as HTMLButtonElement; q.setAttribute('aria-label', b.label); q.onclick = b.tap; return q; })); this.below(box); }
  wipe(): void { for (const e of this.extra) e.remove(); this.extra = []; }
  clear(): void { this.wipe(); this.choices(null, '', () => {}); this.below(); this.sides([]); this.corner(null, null); this.progress([], 0); this.ring(null); this.point(null); this.roomy(false); }
  gone(): void { this.root.remove(); }
}
