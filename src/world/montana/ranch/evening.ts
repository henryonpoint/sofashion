import type { TimeOfDay } from '../../../game/types';
import { store } from '../../../store';
import type { Play } from '../../play';

/** Night for as long as something lasts that needs lights or stars; afterwards it is as late as it was. */
export class Evening {
  private was: TimeOfDay | null = null;
  constructor(readonly g: Play) { g.p.leave(() => { if (this.was) store.set({ time: this.was }); this.was = null; }); }
  begin(): void { const t = store.get().time; if (t === 'night' || this.was) return; this.was = t; this.g.w.setTime('night'); }
  end(): void { const t = this.was; if (!t) return; this.was = null; if (store.get().time === 'night') this.g.w.setTime(t); }
}
