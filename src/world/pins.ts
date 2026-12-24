import * as THREE from 'three';

/** Floating picture buttons and speech bubbles that follow things in the world. Ordinary page elements, so they are sharp and can be read aloud. */
export interface Pin { el: HTMLElement; at: () => THREE.Vector3; near: number; until: number; }
const v = new THREE.Vector3();
export class Pins {
  readonly root = document.createElement('div');
  private list = new Set<Pin>();
  constructor(host: HTMLElement) { this.root.className = 'pins'; host.append(this.root); }
  /** `near`: only shown when the player is this close, in metres. `secs`: goes away by itself. */
  add(el: HTMLElement, at: () => THREE.Vector3, near = Infinity, secs = Infinity): Pin {
    const p: Pin = { el, at, near, until: secs === Infinity ? Infinity : performance.now() / 1000 + secs }; el.classList.add('pin'); el.style.opacity = '0'; this.root.append(el); this.list.add(p); return p;
  }
  remove(p: Pin): void { p.el.remove(); this.list.delete(p); }
  clear(): void { for (const p of [...this.list]) this.remove(p); }
  update(cam: THREE.Camera, w: number, h: number, me: { x: number; z: number }): void {
    const now = performance.now() / 1000;
    for (const p of [...this.list]) {
      if (now > p.until) { this.remove(p); continue; }
      const a = p.at(); const far = Math.hypot(a.x - me.x, a.z - me.z) > p.near; v.copy(a).project(cam);
      const show = !far && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98 && v.z < 1;
      // Hidden buttons leave the tab order too.
      p.el.style.visibility = show ? 'visible' : 'hidden'; p.el.style.opacity = show ? '1' : '0';
      let x = (v.x + 1) / 2 * w; if (show && p.el.dataset.whole) { const q = (p.el.firstElementChild as HTMLElement).offsetWidth / 2 + 8; x = Math.max(q, Math.min(w - q, x)); } // a sign is never cut off by the edge
      if (show) p.el.style.transform = `translate(${x.toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`;
    }
  }
}
