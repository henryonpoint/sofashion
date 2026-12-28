import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import type { CarView } from '../../view/cars';
import { Hud } from '../rides/kit';
import type { Place, World } from '../world';
import { clunk } from './parked';

/** She stands in the open glass roof of her parked limousine and waves, and whoever is near waves back. `back`: where she stands again afterwards. */
export function sunroof(w: World, p: Place, v: CarView, back: Spot2): void {
  const { me } = w; if (w.busy || !v.hatch) return; const at = v.group.localToWorld(new THREE.Vector3(...v.hatch)); const tall = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; const hud = new Hud(w.pins.root.parentElement!); let up = false; let over = false; let t = 0; let hello = 0; let shut = 0;
  w.busy = true; w.hidePins(true); clunk(); v.roof(true); sfx.whoosh(); w.focus = { at: new THREE.Vector3(at.x, tall ? 1.9 : 1.75, at.z), tall: tall ? 6 : 4, wide: 4.6, pitch: 6, ease: 2.4, clear: 9 };
  const grab: NonNullable<World['grab']> = { down: () => true, drag: () => {}, up: () => {}, tap: () => { if (up && !over) { me.doll.pose = me.doll.pose === 'wave' ? 'cheer' : 'wave'; sfx.giggle(); hello = 0; } return true; } };
  const down = (): void => { if (over) return; over = true; hud.gone(); if (w.place !== p) return; w.focus = null; if (w.grab === grab) w.grab = null; w.hidePins(false); v.roof(false); sfx.whoosh(); me.doll.duck?.(false); me.put(back, 0); clunk(0.15); w.busy = false; };
  const near = (): void => { for (const q of p.people) if (!q.sitting && q !== me && Math.hypot(q.x - at.x, q.z - at.z) < 9 && q.doll.pose === 'idle') { q.doll.pose = 'wave'; q.face(at.x, at.z); setTimeout(() => { if (w.place === p && q.doll.pose === 'wave') q.doll.pose = 'idle'; }, 2200); if (Math.random() < 0.5) w.say(q, ['hand', 'heart'], 2); } };
  p.each((dt) => {
    if (over) { if ((shut += dt) < 2.5) v.step(dt, { v: 0, steer: 0 }); return; } t += dt; v.step(dt, { v: 0, steer: 0 }); if (!up && t > 0.8) { up = true; me.doll.give(null); me.sit([at.x, at.y, at.z], 0, 'wave'); me.doll.seated = false; w.busy = false; w.grab = grab; sfx.pop(); w.say(new THREE.Vector3(at.x, at.y + 1.95, at.z), ['hand', 'heart'], 2); hud.show([{ pic: 'hand', label: 'Wave', tap: () => { me.doll.pose = 'wave'; hello = 0; sfx.pop(); } }, { pic: 'c-horn', label: 'Horn', tap: () => { sfx.ding(); me.doll.pose = 'cheer'; hello = 0; } }], { pic: 'go-out', label: 'Down', tap: down }); }
    if (up && !me.sitting) { down(); return; } if (up && (hello -= dt) < 0) { hello = 6; near(); }
  });
  p.leave(() => { over = true; hud.gone(); w.grab = null; });
}
