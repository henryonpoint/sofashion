import type { Floor, Sound } from '../../game/club';
import type { Place, World } from '../world';
import { Set_ } from './set';
import { ClubSound, startSound as sound } from './sound';

/** The house music of the club. It mixes itself; she can take over with `playSet`. */
export const startSound = (_w: World, p: Place): ClubSound => sound(p);
/** She steps up as the DJ. `done` is called when she leaves the desk, however she does. */
export function playSet(w: World, p: Place, floor: Floor, s: Sound, done: () => void): void { if (s instanceof ClubSound) new Set_(w, p, floor, s, done); else done(); }
/** From outside the hall the music comes through the wall; `open` when she is in. */
export type { Air } from '../../audio/club';
