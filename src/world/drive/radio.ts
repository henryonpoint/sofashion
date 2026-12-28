import { music } from '../../audio/music';
import { play } from '../../audio/tunes';
import { store } from '../../store';

/** The car radio: the map's own music, then the tunes everybody knows, then quiet. */
export class Radio {
  /** Which tune, 0 to 5; 6 is the map's own music, -1 is off. */
  n = store.get().music ? 6 : -1;
  next(): number { this.n = this.n === 6 ? 0 : this.n === 5 ? -1 : this.n < 0 ? 6 : this.n + 1; music.on(this.n >= 0); play(this.n >= 0 && this.n < 6 ? this.n : -1); return this.n; }
  leave(): void { music.on(store.get().music); play(-1); }
}
