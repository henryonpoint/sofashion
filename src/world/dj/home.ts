import { Club } from '../../audio/club';
import { recordOf } from '../../audio/club-mix';
import { audio } from '../../audio/engine';
import { music } from '../../audio/music';
import type { Mix } from '../../game/mixes';

/** One of her own tracks on a record player at home, instead of the room's music. Gives back how to stop it. */
export function spin(m: Mix): () => void {
  const a = audio(); if (!a) return () => { /* no sound on this device */ }; music.rest(true); const c = new Club(a.c, a.music, a.fx); c.fade = 0; void c.load(0, recordOf(m)); let over = false;
  return () => { if (over) return; over = true; c.stop(); music.rest(false); };
}
