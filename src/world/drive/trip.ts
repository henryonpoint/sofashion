import { areaOf } from '../../data/travel';
import type { CarLook } from '../../game/cars';
import { inFrance } from '../../game/homes';
import type { World } from '../world';
import type { Driving } from './index';

/** The drive she is on: where it began, where she wants to go (a stop's id, or '' for just driving), and a car from the showroom she is only trying. */
export const trip: { from: string; to: string; test: { model: string; /** The color she chose. */ look?: CarLook } | null; back: string } = { from: '', to: '', test: null, back: '' };
/** Off she goes, from wherever she is. `to`: a stop, to be driven there by itself. `test`: a car she does not own, `back` to the showroom afterwards. */
export function setOff(w: World, o: { to?: string; test?: string; look?: CarLook; back?: string } = {}): void {
  const here = w.place?.def.id ?? 'street'; const a = areaOf(here); trip.from = a === 'home' ? (inFrance(here) ? 'fr-champs' : 'street') : a; trip.to = o.to ?? ''; trip.test = o.test ? { model: o.test, ...(o.look ? { look: o.look } : {}) } : null; trip.back = o.back ?? '';
  void w.go(inFrance(here) ? 'fr-drive' : 'drive');
}
export const onDrive: ((d: Driving) => void)[] = [];
