import { sfx } from '../audio/sfx';
import type { World } from './world';

/** Something driving along the street. `half` is half its length, `wide` half its width. It stops for her, rings once, and goes on when she has crossed. */
export class Car {
  private now = 1; private rang = false;
  constructor(readonly o: { x: number; z: number; v: number }, readonly half: number, readonly wide: number) {}
  update(w: World, dt: number, others: readonly Car[] = []): void {
    const c = this.o; const m = w.me; const dir = Math.sign(c.v); const free = (x: number, z: number, r: number): boolean => { const ahead = (x - c.x) * dir; return Math.abs(z - c.z) > this.wide + 0.5 || ahead < -this.half - 0.3 || ahead > this.half + r; };
    const go = free(m.x, m.z, 2.6) && others.every((q) => q === this || (q.o.x - c.x) * dir < 0 || free(q.o.x, q.o.z, 1 + q.half + 1.6));
    if (!go && !this.rang && !free(m.x, m.z, 2.6)) { this.rang = true; sfx.ding(); } if (go) this.rang = false;
    this.now += ((go ? 1 : 0) - this.now) * (1 - Math.exp(-dt * (go ? 1.6 : 7))); c.x += c.v * this.now * dt;
    // Nobody walks through a car: she stays beside it.
    const dz = m.z - c.z; if (!m.sitting && Math.abs(m.x - c.x) < this.half + 0.1 && Math.abs(dz) < this.wide + 0.12) { if (m.walking) m.halt(); m.z = c.z + (dz < 0 ? -1 : 1) * (this.wide + 0.13); }
  }
}
