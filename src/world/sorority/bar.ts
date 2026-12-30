import { sfx } from '../../audio/sfx';
import { art } from '../../ui/art';
import type { World } from '../world';
import type { RoomId } from './rooms';

const ROW: [RoomId, string, string][] = [['garden', 'so-garden', 'Garden'], ['living', 'd-sofa', 'Living room'], ['foyer', 'so-foyer', 'Foyer'], ['kitchen', 'd-kitchen', 'Kitchen'], ['dressing', 'so-dress', 'Dressing room']];
/** The rooms of the house, and one button for everything they do together. */
export class RoomBar {
  private el = document.createElement('div'); private by = new Map<RoomId, HTMLButtonElement>(); private more = document.createElement('button');
  constructor(w: World, go: (id: RoomId) => void, together: () => void) {
    this.el.className = 'so-bar'; const box = document.createElement('div'); for (const [id, pic, name] of ROW) { const b = document.createElement('button'); b.innerHTML = art[pic] ?? ''; b.setAttribute('aria-label', name); b.title = name; b.onclick = () => { sfx.tap(); go(id); }; this.by.set(id, b); box.append(b); }
    this.more.className = 'so-more'; this.more.setAttribute('aria-label', 'Together'); this.more.innerHTML = `${art['so-together'] ?? ''}<span>Together</span>`; this.more.onclick = () => { sfx.tap(); together(); }; this.el.append(box, this.more); w.pins.root.parentElement!.append(this.el);
  }
  step(now: RoomId, show: boolean, call: boolean): void { this.el.hidden = !show; if (!show) return; for (const [id, b] of this.by) b.setAttribute('aria-pressed', String(id === now)); this.more.classList.toggle('call', call); }
  gone(): void { this.el.remove(); }
}
