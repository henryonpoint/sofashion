import './stick.css';

/** A small joystick for a thumb, bottom left. It rests as a faint ring, wakes where the thumb lands, and fades again when let go. A short tap in its corner still counts as a tap on the picture. */
export class Stick {
  /** Where the thumb pushes: right and towards the camera, together at most 1 long. */
  x = 0; z = 0;
  private el = document.createElement('div'); private base = document.createElement('i'); private knob = document.createElement('b'); private id: number | null = null; private from = [0, 0]; private far = 0; private shown = false; private next = 0;
  constructor(host: HTMLElement, before: HTMLElement, tap: (x: number, y: number) => void) {
    const { el } = this; el.className = 'stick off'; el.setAttribute('aria-hidden', 'true'); this.base.append(this.knob); el.append(this.base); host.insertBefore(el, before);
    el.addEventListener('pointerdown', (e) => {
      if (this.id !== null) return; this.id = e.pointerId; this.far = 0; const r = el.getBoundingClientRect(); this.from = [e.clientX, e.clientY]; el.classList.add('held'); this.base.style.translate = `${e.clientX - r.left - r.width / 2}px ${e.clientY - r.top - r.height / 2}px`;
      try { el.setPointerCapture(e.pointerId); } catch { /* fine */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.id) return; const dx = e.clientX - this.from[0]!; const dy = e.clientY - this.from[1]!; const d = Math.hypot(dx, dy); this.far = Math.max(this.far, d); const k = Math.min(1, 34 / (d || 1));
      this.knob.style.translate = `${dx * k}px ${dy * k}px`; const s = d < 8 ? 0 : Math.min(1, d / 34) / d; this.x = dx * s; this.z = dy * s;
    });
    const up = (e: PointerEvent): void => { if (e.pointerId !== this.id) return; const short = this.far < 8 && e.type === 'pointerup'; this.drop(); if (short) tap(e.clientX, e.clientY); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    addEventListener('blur', () => this.drop());
  }
  private drop(): void { this.id = null; this.x = this.z = 0; this.el.classList.remove('held'); this.base.style.translate = this.knob.style.translate = ''; }
  /** Only on touch screens, and only while she can walk about. It sits above the row of room buttons. */
  show(on: boolean, now: number): void {
    if (on !== this.shown) { this.shown = on; this.el.classList.toggle('off', !on); if (!on) this.drop(); else this.next = 0; }
    if (on && now > this.next) { this.next = now + 0.5; const bar = document.querySelector('.home-go'); const r = bar?.getBoundingClientRect(); const b = this.el.parentElement!.getBoundingClientRect(); this.el.style.setProperty('--up', `${r && r.height && r.left < b.left + 140 ? Math.max(0, Math.round(b.bottom - r.top)) : 0}px`); }
  }
}
