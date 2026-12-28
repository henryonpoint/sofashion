import { art } from '../../ui/art';
import { Hud, type Knob } from '../rides/kit';
import './hud.css';

/** A button while she drives. `at`: small ones stand in a row at the top, `main` ones by her right thumb (that is normal), `park` in the middle. `pics` may change its picture, `off` dims it. */
export interface DriveKnob extends Knob { at?: 'top' | 'main' | 'park'; look?: () => { pic?: string; label?: string; dim?: boolean } }
const pic = (n: string): string => `<span>${art[n] ?? ''}</span>`;
/** Buttons over the road. The left corner belongs to the stick. */
export class DriveHud extends Hud {
  private way = document.createElement('div');
  constructor(host: HTMLElement) { super(host); this.el.classList.add('dr'); this.way.className = 'dr-way'; }
  override show(l: DriveKnob[], leave: { pic: string; label: string; tap: () => void }): void {
    super.show([], leave); const box = (n: string): HTMLDivElement => { const d = document.createElement('div'); d.className = `dr-${n}`; return d; }; const boxes = { top: box('top'), main: box('main'), park: box('park') }; this.el.replaceChildren(boxes.park, boxes.main, boxes.top, this.way); this.way.hidden = true;
    for (const k of [{ ...leave, at: 'top' as const }, ...l] as DriveKnob[]) {
      const b = document.createElement('button'); b.innerHTML = `${pic(k.pic)}<em>${k.label}</em>`; b.setAttribute('aria-label', k.label); b.title = k.label; if (k.tap) b.onclick = k.tap; if (k.hold) { const h = k.hold; b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); b.classList.add('on'); h(true); }; b.onpointerup = b.onpointercancel = () => { b.classList.remove('on'); h(false); }; }
      if (k.lit) this.poll.push(() => b.classList.toggle('lit', k.lit!())); if (k.gone) this.poll.push(() => { const g = k.gone!(); if (b.hidden !== g) b.hidden = g; });
      let was = `${k.pic}${k.label}`; if (k.look) this.poll.push(() => { const q = k.look!(); const now = `${q.pic ?? k.pic}${q.label ?? k.label}`; b.classList.toggle('off2', !!q.dim); if (now === was) return; was = now; b.innerHTML = `${pic(q.pic ?? k.pic)}<em>${q.label ?? k.label}</em>`; b.setAttribute('aria-label', q.label ?? k.label); b.title = q.label ?? k.label; }); boxes[k.at ?? 'main'].append(b);
    }
    this.tick();
  }
  /** Where the car is taking her and how much of the way is done (0 to 1), or null. */
  going(o: { icon: string; name: string; k: number } | null): void { const e = this.way; if (e.hidden !== !o) e.hidden = !o; if (!o) return; if (e.dataset.to !== o.icon + o.name) { e.dataset.to = o.icon + o.name; e.innerHTML = `<i>${art[o.icon] ?? ''}</i>${o.name ? `<span>${o.name}</span>` : ''}<b></b>`; } (e.lastChild as HTMLElement).style.setProperty('--k', o.k.toFixed(3)); }
}
