import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part, Vec3 } from '../game/types';
import { buildProp } from '../view/build';
import { store } from '../store';
import { calm } from '../view/calm';
import type { House } from './house';
import type { Place, World } from './world';

const LILO: Part[] = [...[-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].map((x, i): Part => ({ s: 'box', d: [0.122, 0.13, 1.75], r: 0.05, p: [x, 0, 0.05], c: i % 2 ? '#fbf6ec' : '#2f4a63' })), { s: 'box', d: [0.84, 0.2, 0.3], r: 0.09, p: [0, 0.03, -0.76], c: '#fbf6ec' }];
/** A round float with wide stripes. */
const RING: Part[] = Array.from({ length: 12 }, (_, i): Part => ({ s: 'torus', d: [0.3, 0.1, 31], p: [0, 0.07, 0], e: [90, 0, i * 30], c: i % 2 ? '#fbf6ec' : '#c98262', n: 4 }));
/** Paper lanterns on little trays, put out in the evening. */
const LANTERN: Part[] = [{ s: 'cyl', d: [0.15, 0.03], p: [0, 0, 0], c: '#8a6a4a', n: 14 }, { s: 'cyl', d: [0.1, 0.19, 0.115], p: [0, 0.03, 0], c: '#ffe2ab', n: 14, g: 'glow' }, { s: 'torus', d: [0.113, 0.009], p: [0, 0.22, 0], e: [90, 0, 0], c: '#8a6a4a', n: 14 }, { s: 'halo', d: [0.42, 0.42], p: [0, 0.13, 0.02], c: '#ffb95e', n: 14, g: 'halo' }];

/** Water to float in, for a home whose place has a tap called `pool` with the act `float`: a striped air bed, a ring, lanterns in the evening and glints. */
export function pool(w: World, p: Place, h: House): void {
  // The pool: nobody walks on the water.
  const t = p.def.taps.find((q) => q.id === 'pool')!; const [cx, , cz] = t.at; const [pw, , pd] = t.box; h.home.walls.push([cx, cz, pw + 0.3, pd + 0.3]); h.rooms[0]!.ready();
  const root = new THREE.Group(); p.built.root.add(root); const own: THREE.Group[] = []; const make = (parts: Part[]): THREE.Group => { const o = buildProp({ parts }); own.push(o); root.add(o); return o; };
  p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); root.removeFromParent(); });
  const glints = make(Array.from({ length: 16 }, (_, i): Part => ({ s: 'box', d: [0.16 + (i * 7 % 5) * 0.06, 0.006, 0.022], r: 0, p: [((i * 0.37) % 1 - 0.5) * (pw - 0.7), 0.016, ((i * 0.61) % 1 - 0.5) * (pd - 0.8) + 0.12], c: '#e9fcff' }))); glints.position.set(cx, 0, cz);
  const lilo = make(LILO); const ring = make(RING); const lights = [[-0.39, 0.3], [-0.16, -0.3], [0.24, -0.33], [0.41, -0.05]].map(([x, z]) => ({ x: x!, z: z!, o: make(LANTERN) })); const seat: Vec3 = [cx, 0.16, cz]; let on = 0; let turn = 1; let wet = 0;
  p.on('float', () => {
    turn = -turn; on = 0.001; wet = 1.2; w.me.sit(seat, 0, 'lie'); sfx.splash(); h.fx.burst([seat[0], 0.15, seat[2]], { n: 40, up: 2.6, out: 1.6, cols: ['#ffffff', '#bfeeff', '#8fe0ff'], secs: 0.9, size: 0.07 }); setTimeout(() => { if (w.place === p) w.say(w.me, [['sun', 'heart'], ['pool', 'laugh']][turn > 0 ? 0 : 1]!, 2.4); }, 700);
  });
  let pin = true; const show = (v: boolean): void => { if (v === pin) return; pin = v; p.tap({ ...t, icon: v ? t.icon : undefined }); };
  p.each((dt, time) => {
    const k = calm() ? 0.25 : 1; const lies = on > 0 && w.me.sitting && w.me.doll.group.position.distanceToSquared(lilo.position) < 1; if (on > 0 && !lies && on > 0.2) { on = 0; sfx.splash(); } if (on > 0) on += dt;
    const a = Math.sin(time * 0.16 * k) * 0.45 + 1.15; const x = cx + Math.sin(time * 0.21 * k) * pw * 0.17; const z = cz + 0.1 + Math.sin(time * 0.29 * k + 1) * pd * 0.09; const bob = Math.sin(time * 1.7) * 0.016 * k; const dip = Math.max(0, wet) * Math.sin(wet * 14) * 0.05 * k; if (wet > 0) wet -= dt;
    show(!lies); lilo.position.set(x, 0.01 + bob + dip, z); lilo.rotation.set(Math.sin(time * 1.3) * 0.02 * k, a, Math.sin(time * 1.1) * 0.03 * k); seat[0] = x; seat[1] = 0.14 + bob + dip; seat[2] = z; if (lies || on > 0) w.me.ry = a;
    ring.position.set(cx + pw * 0.36 + Math.sin(time * 0.3 * k) * 0.12, 0.005 + Math.sin(time * 1.9 + 1) * 0.014 * k, cz + pd * 0.24); ring.rotation.y = time * 0.08 * k;
    const dusk = store.get().time !== 'day'; lights.forEach(({ x: u, z: v, o }, i) => { o.visible = dusk; o.position.set(cx + pw * u + Math.sin(time * 0.23 * k + i * 2) * 0.09, 0.012 + Math.sin(time * 1.6 + i) * 0.01 * k, cz + pd * v + Math.sin(time * 0.19 * k + i) * 0.06); }); glints.position.x = cx + Math.sin(time * 0.6 * k) * 0.1; glints.scale.z = 1 + Math.sin(time * 1.2 * k) * 0.06;
  });
}
