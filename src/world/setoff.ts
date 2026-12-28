import { regionOf } from '../game/homes';
import { setOff, trip } from './drive/trip';
import type { World } from './world';

/** Off she drives, on the roads of wherever she is. */
export function driveOff(w: World): void {
  if (regionOf(w.place?.def.id ?? '') !== 'italy') { setOff(w); return; }
  Object.assign(trip, { from: w.place?.def.id === 'it-villa' ? 'villa' : 'it-village', to: '', test: null, back: '' }); void w.go('it-drive');
}
