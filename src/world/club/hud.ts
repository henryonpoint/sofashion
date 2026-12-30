import { art } from '../../ui/art';
import './club.css';
import { figure, MOVES } from './moves';

export interface Extra { id: string; label: string; pic: string; tap: () => void }
const INK: [string, string, string][] = [['#ff5f9e', '#5a4bd6', '#5b3527'], ['#22b8c4', '#ff9a3d', '#2f2433'], ['#ffb52e', '#3a7be0', '#a8553a'], ['#8a6bff', '#22a08a', '#e3a94c'], ['#ff7a4d', '#4a3f8f', '#2f2433'], ['#35b873', '#e0468a', '#6b4632']];
/** The buttons of the dance: a small dancing figure for every move, and what else can be done. */
export class DanceHud {
  private el = document.createElement('div'); private grid = document.createElement('div'); private top = document.createElement('div'); private by = new Map<string, HTMLButtonElement>(); private row = document.createElement('div');
  constructor(host: HTMLElement) { this.el.className = 'cb'; this.el.hidden = true; this.grid.className = 'cb-grid'; this.top.className = 'cb-chain'; this.row.className = 'cb-row'; this.el.append(this.top, this.row, this.grid); host.append(this.el); }
  private make(id: string, label: string, pic: string, tap: () => void, cls = ''): HTMLButtonElement { const b = document.createElement('button'); b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = pic; b.onclick = tap; this.by.set(id, b); return b; }
  show(go: (id: string) => void, extra: Extra[], out: () => void): void {
    this.el.hidden = false; this.by.clear(); this.grid.replaceChildren(...MOVES.map((m, i) => this.make(m.id, NAMES[m.id] ?? m.id, figure(m, ...INK[(i * 5 + Math.floor(i / 6)) % INK.length]!), () => go(m.id)))); this.row.replaceChildren(this.make('out', 'Stop dancing', art['go-out'] ?? '', out, 'cb-out'), ...extra.map((x) => this.make(x.id, x.label, `${art[x.pic] ?? ''}<em>${x.label}</em>`, x.tap, 'cb-more'))); this.chain(0, 0);
  }
  /** Which move is on, which extras are lit or taken away for a while. */
  mark(id: string, lit: readonly string[], off: readonly string[] = []): void { for (const [k, b] of this.by) { b.classList.toggle('on', k === id || lit.includes(k)); b.classList.toggle('dim', off.includes(k)); } }
  /** Stars for moves in a row: n of `of`. */
  chain(n: number, of: number): void { this.top.hidden = !of; if (of && this.top.dataset.n !== `${n}/${of}`) { this.top.dataset.n = `${n}/${of}`; this.top.innerHTML = Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); } }
  hide(): void { this.el.hidden = true; this.grid.replaceChildren(); this.row.replaceChildren(); this.by.clear(); }
  gone(): void { this.el.remove(); }
}
export const NAMES: Record<string, string> = { step: 'Step and clap', hands: 'Hands up', disco: 'Disco', wave: 'Arm wave', robot: 'Robot', run: 'Running step', kick: 'Kicks', roll: 'Arm roll', twist: 'Twist', star: 'Star jumps', glide: 'Glide', shoulder: 'Shoulders', swing: 'Swing', spin: 'Spin', heart: 'Heart', jump: 'Jump' };
/** One round button for the whole hall: start to dance right here. */
export class GoButton { private b = document.createElement('button'); constructor(host: HTMLElement, tap: () => void) { this.b.className = 'cb-go'; this.b.setAttribute('aria-label', 'Dance'); this.b.innerHTML = `${art['cb-dance'] ?? ''}<em>Dance</em>`; this.b.onclick = tap; this.b.hidden = true; host.append(this.b); } show(on: boolean): void { if (this.b.hidden === on) this.b.hidden = !on; } gone(): void { this.b.remove(); } }
