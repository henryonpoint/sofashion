import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Vec3 } from '../game/types';
import { buildProp } from '../view/build';
import type { PlaceCode } from '../world/world';

/** Where the doors stand; the same numbers are in tools/campus.py. */
const LIB = -21.4; const STAR = 18.6;

const code: PlaceCode = (w, p) => {
  const own: THREE.Object3D[] = []; p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); w.me.doll.group.rotation.x = 0; });
  // The steps of the library and the porch of the white house can be walked on.
  p.ground((x, z) => { if (Math.abs(x - LIB) < 6.9 && z < -9.2 && z > -13.2) return Math.min(0.75, Math.max(0, Math.ceil((-9.22 - z) / 0.36) * 0.15)); if (Math.abs(x - STAR) < 3.3 && z < -7.9 && z > -10.6) return z > -8.3 ? 0.15 : 0.3; return 0; });

  // The clock shows what time it really is.
  const hand = (l: number, t: number): THREE.Group => { const o = buildProp({ parts: [{ s: 'box', d: [t, l, 0.03], p: [0, -l * 0.18, 0], c: '#4b3a66', r: 0 }, { s: 'cyl', d: [t * 0.9, 0.05], p: [0, -0.02, 0], c: '#4b3a66', n: 10, e: [90, 0, 0] }] }); own.push(o); p.built.root.add(o); return o; };
  const big = hand(1.05, 0.07); const small = hand(0.72, 0.1); big.position.set(0, 8.45, -13.99); small.position.set(0, 8.45, -14.02); let look = 0;
  p.each((dt) => { if ((look -= dt) > 0) return; look = 5; const d = new Date(); const m = d.getMinutes() + d.getSeconds() / 60; big.rotation.z = -m * Math.PI / 30; small.rotation.z = -(d.getHours() % 12 + m / 60) * Math.PI / 6; });

  // Two swings: one in the old maple, one on the porch.
  const swing = (id: string, x: number, y: number, z: number, down: number, big2: number, pace: number): void => {
    const o = p.built.props.get(id)!; const at: Vec3 = [x, y - down, z]; let on = false; let a = 0.03; let creak = 0;
    p.on(id as 'treeswing', () => { if (on) return; on = true; sfx.pop(); w.me.sit(at, 0); w.say(w.me, ['cu-swing', 'heart']); });
    p.each((dt, t) => { if (on && !w.me.sitting) { on = false; w.me.doll.group.rotation.x = 0; } a += ((on ? big2 : 0.03) - a) * (1 - Math.exp(-dt * 0.8)); const r = Math.sin(t * pace) * a; o.rotation.x = r; if (on) { at[1] = y - down * Math.cos(r); at[2] = z - down * Math.sin(r); w.me.doll.group.rotation.x = r; if ((creak -= dt) < 0) { creak = Math.PI * 2 / pace; sfx.tap(); } } });
  };
  swing('treeswing', -10.35, 3.42, -4.92, 2.86, 0.5, 1.8); swing('porchswing', STAR - 2.15, 2.62, -9.6, 1.9, 0.16, 1.7);

  p.on('notice', () => { sfx.pop(); w.sheet('fd-notice'); });

  // People, games and stands come a moment later. A tap that was quicker is kept until then.
  let early = ''; for (const a of ['pile', 'frisbee', 'snowballs', 'picnic', 'snowman', 'squirrels', 'coffee', 'waffle', 'photo', 'sing', 'moon', 'garden', 'paint', 'juggle', 'knit', 'bells'] as const) p.on(a, () => { early = a; });
  void import('../world/campus').then((m) => { if (w.place !== p) return; m.start(w, p); if (early && !w.busy) w.use(early); }).catch(() => { /* not on this device: the grounds are quiet today */ });
};
export default code;
