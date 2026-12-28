import { nicker, snort } from '../../audio/horse';
import { tacked } from '../../game/horses';
import type { Spot2 } from '../../game/types';
import * as THREE from 'three';
import { HorseView } from '../../view/horse';
import type { Place, World } from '../world';
import { first } from './mount';

/** Her horse (or Honey) waits at a rail somewhere, saddled. It looks at her when she comes near. With `loose` it grazes there by itself, without a saddle. `face` in radians. */
export async function tied(w: World, p: Place, at: Spot2, face: number, loose = false): Promise<HorseView | null> {
  let gone = false; p.leave(() => { gone = true; }); const { look } = first(); const h = await HorseView.make(loose ? { ...look, saddle: 'none' } : tacked(look), true); if (gone || w.place !== p) { h.dispose(); return null; }
  p.leave(() => h.dispose()); h.group.position.set(at[0], 0, at[1]); h.group.rotation.y = face; h.shine = 0.8; h.pose = loose ? 'graze' : 'idle'; p.built.root.add(h.group); h.snap(); h.update(0, 0); let wait = 4; let near = false; const V = new THREE.Vector3();
  p.each((dt, t) => {
    h.update(dt, t); const d = Math.hypot(w.me.x - at[0], w.me.z - at[1]); const now = d < (near ? 3.2 : 2.5); if (now !== near) { near = now; if (near) { h.pose = 'idle'; nicker(); } else { h.lookAt(null); if (loose) h.pose = 'graze'; } } if (near) h.lookAt(V.set(w.me.x, 1.45, w.me.z));
    if ((wait -= dt) < 0) { wait = 6 + Math.random() * 8; const q = Math.random(); if (q < 0.4) h.swishTail(); else if (q < 0.6 && !loose) { h.shakeHead(); if (d < 5) snort(0.3); } else if (!near && !loose) h.pose = h.pose === 'doze' ? 'idle' : 'doze'; }
  });
  return h;
}
