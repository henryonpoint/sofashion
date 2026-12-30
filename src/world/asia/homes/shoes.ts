import type { Outfit } from '../../../game/outfit';
import { store } from '../../../store';
import type { Neighbour } from '../../neighbours';
import type { Place, World } from '../../world';

const without = (o: Outfit): Outfit => { const { shoes: _, ...rest } = o; return rest; };

/** In a house with straw mats everybody leaves their shoes at the door. While she stands before her wardrobe she sees them on, to choose. */
export function shoesOff(w: World, p: Place): void {
  const real = w.dress.bind(w); const trying = (): boolean => !!document.querySelector('.sheet[aria-label="wardrobe"], .sheet[aria-label="creator"]'); let on = false; let gone = false; let t = 0; const done = new Set<Neighbour>();
  const put = async (): Promise<void> => { on = trying(); try { await (on ? real() : w.me.doll.dress(store.me.look, without(store.me.outfit))); } catch { /* not on this device: she stays as she is */ } };
  w.dress = put; void put(); p.leave(() => { gone = true; delete (w as { dress?: unknown }).dress; void real(); });
  p.each((dt) => {
    if ((t -= dt) > 0 || gone) return; t = 0.3; if (trying() !== on) void put();
    for (const n of w.life.here) if (!done.has(n)) { done.add(n); void w.life.wear(n, (_, own) => without(own)).catch(() => { /* as they are */ }); }
  });
}
