import type { Mix } from '../../game/mixes';
import { store } from '../../store';

/** Small, for the first download: the player itself comes when she has a track and puts it on. */
export const ownTracks = (): readonly Mix[] => [...store.get().mixes].sort((a, b) => Number(!!b.star) - Number(!!a.star));
/** Put one of her tracks on. Gives back how to stop it, also while it is still loading. */
export function playOwn(m: Mix): () => void { let over = false; let stop: (() => void) | null = null; void import('./home').then((h) => { if (!over) stop = h.spin(m); }, () => { /* offline: the room stays as it is */ }); return () => { over = true; stop?.(); stop = null; }; }
