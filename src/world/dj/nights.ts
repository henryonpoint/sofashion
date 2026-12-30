import type { Shout } from '../../audio/club-synth';
import type { Set_ } from './set';
/** A special evening: what is different, and how it answers what she does. */
export interface Night { step?(dt: number): void; pad?(k: Shout): void; scratch?(): void; drop?(): void; end?(): void }
export interface NightDef { id: string; pic: string; name: string; /** Sets played before it is on the poster. */ need: number; /** Something the hall must be able to do for it. */ floor?: never; make(s: Set_): Night }
export const NIGHTS: readonly NightDef[] = [];
