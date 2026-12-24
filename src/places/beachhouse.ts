import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import bed from '../data/rooms/beachhouse-bed.json';
import deck from '../data/rooms/beachhouse-deck.json';
import living from '../data/rooms/beachhouse.json';
import type { Part, RoomDef, Vec3 } from '../game/types';
import { buildProp } from '../view/build';
import { calm } from '../view/calm';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

const LILO: Part[] = [...[-0.29, 0, 0.29].map((x, i): Part => ({ s: 'box', d: [0.3, 0.13, 1.75], r: 0.06, p: [x, 0, 0.05], c: i === 1 ? '#fff4f8' : '#ff8fb8' })), { s: 'box', d: [0.86, 0.2, 0.3], r: 0.09, p: [0, 0.03, -0.76], c: '#ff5a92' }];
const DUCK: Part[] = [{ s: 'torus', d: [0.27, 0.1], p: [0, 0.07, 0], e: [90, 0, 0], c: '#ffd95e', n: 22 }, { s: 'ball', d: [0.13, 0.125, 0.12], p: [0, 0.14, 0.29], c: '#ffd95e', n: 14 }, { s: 'ball', d: [0.06, 0.022, 0.06], p: [0, 0.24, 0.42], c: '#ff9d4d', n: 9 }, { s: 'ball', d: [0.018, 0.024, 0.012], p: [0.055, 0.28, 0.4], c: 'ink', n: 7, mir: 'x' }];
const BALL: Part[] = ['#ff5a92', '#fff4f8', '#6fcbe8', '#fff4f8', '#ffd95e', '#fff4f8'].map((c, i): Part => ({ s: 'dome', d: [0.2, 0.2, 0.2, 180], az: [i * 60, i * 60 + 60], p: [0, 0.14, 0], c, n: 4 }));

/** The beach house: bedroom, living room, and a deck by the sea with a pool she floats in. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  const h = makeHouse(w, p, [{ def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' }, { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' }, { def: deck as unknown as RoomDef, name: 'Pool', icon: 'pool' }],
    { out: 'beach.house', outer: '#cbb8a0', vista: { kind: 'sea', z: -17, wide: 74, low: -14, high: 13, level: -0.4 } });
  // The pool: nobody walks on the water.
  const t = p.def.taps.find((q) => q.id === 'pool')!; const [cx, , cz] = t.at; const [pw, , pd] = t.box; h.home.walls.push([cx, cz, pw + 0.3, pd + 0.3]); h.rooms[0]!.ready();
  const root = new THREE.Group(); p.built.root.add(root); const own: THREE.Group[] = []; const make = (parts: Part[]): THREE.Group => { const o = buildProp({ parts }); own.push(o); root.add(o); return o; };
  p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); root.removeFromParent(); });
  const glints = make(Array.from({ length: 16 }, (_, i): Part => ({ s: 'box', d: [0.16 + (i * 7 % 5) * 0.06, 0.006, 0.022], r: 0, p: [((i * 0.37) % 1 - 0.5) * (pw - 0.7), 0.016, ((i * 0.61) % 1 - 0.5) * (pd - 0.8) + 0.12], c: '#e9fcff' }))); glints.position.set(cx, 0, cz);
  const lilo = make(LILO); const duck = make(DUCK); const ball = make(BALL); const seat: Vec3 = [cx, 0.16, cz]; let on = 0; let turn = 1; let wet = 0;
  p.on('float', () => {
    turn = -turn; on = 0.001; wet = 1.2; w.me.sit(seat, 0, 'lie'); sfx.splash(); h.fx.burst([seat[0], 0.15, seat[2]], { n: 40, up: 2.6, out: 1.6, cols: ['#ffffff', '#bfeeff', '#8fe0ff'], secs: 0.9, size: 0.07 }); setTimeout(() => { if (w.place === p) w.say(w.me, [['sun', 'heart'], ['pool', 'laugh']][turn > 0 ? 0 : 1]!, 2.4); }, 700);
  });
  let pin = true; const show = (v: boolean): void => { if (v === pin) return; pin = v; p.tap({ ...t, icon: v ? t.icon : undefined }); };
  p.each((dt, time) => {
    const k = calm() ? 0.25 : 1; const lies = on > 0 && w.me.sitting && w.me.doll.group.position.distanceToSquared(lilo.position) < 1; if (on > 0 && !lies && on > 0.2) { on = 0; sfx.splash(); } if (on > 0) on += dt;
    const a = Math.sin(time * 0.16 * k) * 0.45 + 1.15; const x = cx + Math.sin(time * 0.21 * k) * pw * 0.17; const z = cz + 0.1 + Math.sin(time * 0.29 * k + 1) * pd * 0.09; const bob = Math.sin(time * 1.7) * 0.016 * k; const dip = Math.max(0, wet) * Math.sin(wet * 14) * 0.05 * k; if (wet > 0) wet -= dt;
    show(!lies); lilo.position.set(x, 0.01 + bob + dip, z); lilo.rotation.set(Math.sin(time * 1.3) * 0.02 * k, a, Math.sin(time * 1.1) * 0.03 * k); seat[0] = x; seat[1] = 0.14 + bob + dip; seat[2] = z; if (lies || on > 0) w.me.ry = a;
    duck.position.set(cx + pw * 0.36 + Math.sin(time * 0.3 * k) * 0.12, 0.005 + Math.sin(time * 1.9 + 1) * 0.014 * k, cz + pd * 0.24); duck.rotation.y = -0.5 + Math.sin(time * 0.24 * k) * 0.5; ball.position.set(cx - pw * 0.38, 0.03 + Math.sin(time * 2.1 + 2) * 0.018 * k, cz + pd * 0.28 + Math.sin(time * 0.26 * k) * 0.08); ball.rotation.set(0.3, time * 0.2 * k, 0.3); glints.position.x = cx + Math.sin(time * 0.6 * k) * 0.1; glints.scale.z = 1 + Math.sin(time * 1.2 * k) * 0.06;
  });
};
export default code;
