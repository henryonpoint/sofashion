import { GENTLE, myHorse, PLAIN, type Horse, type HorseLook } from '../../game/horses';
import { store } from '../../store';
import type { World } from '../world';

/** A horse she can ride: one of hers, or one of the stable's, which anybody may take out. */
export interface Mount { id: string; name: string; look: HorseLook }
export const CLOVER: Mount = { id: 'clover', name: 'Clover', look: GENTLE };
/** The stable's own horses. */
export const HOUSE: readonly Mount[] = [
  { id: 'juniper', name: 'Juniper', look: { ...PLAIN, breed: 'riding', coat: 'grey', mark: 'none', socks: 'none', bridle: 'halter', ribbon: '#2f4a7a', pad: 'quilt', padA: '#2f4a7a', padB: '#e9c98a' } },
  { id: 'domino', name: 'Domino', look: { ...PLAIN, breed: 'pony', coat: 'pinto', mark: 'blaze', socks: 'four', bridle: 'halter', saddle: 'none', ribbon: '#7d2f4a', pad: 'gingham', padA: '#fff6ec', padB: '#8fae8a', leather: '#a8683a' } },
  { id: 'onyx', name: 'Onyx', look: { ...PLAIN, breed: 'baroque', coat: 'black', mark: 'star', socks: 'none', bridle: 'halter', ribbon: '#3f7a5a', pad: 'quilt', padA: '#7d2f4a', padB: '#f3b6c6', leather: '#2e2428' } }
];
export const asMount = (h: Horse): Mount => ({ id: h.id, name: h.name || 'My horse', look: h.look });
/** Everybody who lives here: hers first, then Clover until she is hers, then the others. */
export function stabled(): Mount[] { const s = store.get(); return [...s.horses.map(asMount), ...(s.done.includes('horse:friend') ? [] : [CLOVER]), ...HOUSE]; }
export const mountOf = (id: string): Mount => stabled().find((m) => m.id === id) ?? first();
export const first = (): Mount => { const h = myHorse(store.get()); return h ? asMount(h) : CLOVER; };
/** Whom she rides now. Empty: her own, or Clover. */
export const ride: { id: string } = { id: '' };
/** Off to the trail. */
export function saddleUp(w: World, id = ''): void { ride.id = id; void w.go('trail'); }
