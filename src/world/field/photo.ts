import { sfx } from '../../audio/sfx';
import { snap } from '../rides/kit';
import type { Day } from './day';

/** A picture of this very moment, then the way to the album. */
export function shoot(d: Day, x: number, z: number, tall = 3.4, yaw = 0, y = 1.05): void {
  const { k, w } = d; if (!k.act) return; for (const q of k.guests) if (!q.walking && !q.sitting) q.doll.pose = 'cheer'; const url = snap(w, { at: [x, y, z], tall, wide: tall * 0.7, yaw, pitch: 5, clear: 3 }); sfx.camera(); k.close(); w.sheet('fr-river', { urls: [url] });
}
export const snapGoal = (d: Day): void => { d.w.me.doll.pose = 'cheer'; shoot(d, d.w.me.x, d.w.me.z - 0.1, 3.4, 30); };
