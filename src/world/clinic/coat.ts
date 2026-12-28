import { kit } from '../../game/guys';
import type { Outfit } from '../../game/outfit';
import { store } from '../../store';
import type { Place, World } from '../world';

const WORK = /scrub|doctor-coat/;
/** At work she looks like a doctor: a white coat over scrubs and a stethoscope. Only her figure is dressed, what she has chosen herself is never touched; it is back when she leaves. */
export function coat(w: World, p: Place): () => void {
  const own = store.me.outfit; if (Object.values(own).some((q) => WORK.test(q?.id ?? ''))) return () => { /* dressed for it already */ };
  const o: Outfit = { ...kit(['doctor-coat:1', 'scrub-top:0', 'scrub-trousers:0', 'cloud-sneakers:0', 'stethoscope:0']) }; if (own.glasses) o.glasses = own.glasses; if (own.clip) o.clip = own.clip;
  let here = true; const wear = (): void => { if (here) void w.me.doll.dress(store.me.look, o).catch(() => { /* not on this device: her own clothes are fine */ }); }; wear();
  const stop = store.sub(() => { if (here && store.me.outfit !== own) here = false; }); p.leave(() => { here = false; stop(); void w.dress().catch(() => { /* as she is */ }); });
  return wear;
}
