import { kit } from '../../game/guys';
import type { Outfit } from '../../game/outfit';
import { store } from '../../store';
import type { Place, World } from '../world';

/** Her jacket, apron and what is on her head, by color. The last one is what she has on herself. */
const SUITS: readonly (readonly string[] | null)[] = [
  ['chef-jacket:0', 'chef-apron:0', 'chef-hat:0'], ['chef-jacket:2', 'chef-apron:2', 'chef-hat:2'], ['chef-jacket:4', 'chef-apron:1', 'scarf-headband:0'], ['chef-jacket:3', 'chef-apron:3', 'chef-hat:3'],
  ['chef-jacket:1', 'chef-apron:1', 'chef-hat:1'], ['chef-jacket:6', 'chef-apron:6', 'scarf-headband:1'], ['chef-jacket:5', 'chef-apron:5', 'chef-hat:5'], ['chef-jacket:7', 'chef-apron:7', 'chef-hat:7'], null,
];
export const SUIT_COUNT = SUITS.length;
/** In her kitchen she looks like the head chef. Only her figure is dressed: what she has chosen herself is never touched, and it is back when she leaves. */
export function coat(w: World, p: Place): { wear: () => void; next: () => boolean } {
  const own = store.me.outfit; let here = true;
  const wear = (): void => {
    if (!here) return; const suit = SUITS[store.get().whites] ?? null; if (!suit) { void w.dress().catch(() => { /* as she is */ }); return; }
    const o: Outfit = { ...kit([...suit, 'pleated-trousers:0', 'clogs:0']) }; if (own.glasses) o.glasses = own.glasses; if (own.jewelry) o.jewelry = own.jewelry; void w.me.doll.dress(store.me.look, o).catch(() => { /* not on this device: her own clothes are fine */ });
  };
  wear(); const stop = store.sub(() => { if (here && store.me.outfit !== own) here = false; }); p.leave(() => { here = false; stop(); void w.dress().catch(() => { /* as she is */ }); });
  return { wear, next: () => { store.set({ whites: (store.get().whites + 1) % SUIT_COUNT }); wear(); return !!SUITS[store.get().whites]; } };
}
