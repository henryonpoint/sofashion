import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import { buildProp } from '../../../view/build';
import { calm } from '../../../view/calm';
import type { House } from '../../house';
import type { Place, World } from '../../world';

/** A koi, 32 cm long, seen from above: a white body with patches, fins and a soft tail. It looks along +z. */
const koi = (spot: string, more: string): Part[] => [
  { s: 'ball', d: [0.05, 0.03, 0.13], p: [0, 0, 0], c: '#fffaf0', n: 10 }, { s: 'ball', d: [0.04, 0.026, 0.05], p: [0.004, 0.009, 0.05], c: spot, n: 9 }, { s: 'ball', d: [0.036, 0.022, 0.035], p: [-0.006, 0.01, -0.045], c: more, n: 8 },
  { s: 'ball', d: [0.045, 0.006, 0.022], p: [0.055, -0.004, 0.035], e: [0, 30, 0], c: '#fff1e2', n: 7, mir: 'x' }, { s: 'ball', d: [0.018, 0.005, 0.05], p: [0.018, 0, -0.155], e: [0, -16, 0], c: spot, n: 7, mir: 'x' },
];
const COLORS: [string, string][] = [['#f0703c', '#f0703c'], ['#e8543c', '#4a3f48'], ['#f3b23c', '#f3b23c'], ['#f0703c', '#fffaf0']];

/** Koi in the pond of a garden, whose place has a tap called `pond` with the act `koi`: they swim in slow rounds, and come to her when she calls. */
export function koiPond(w: World, p: Place, h: House): void {
  const t = p.def.taps.find((q) => q.id === 'pond')!; const [cx, , cz] = t.at; const [pw, , pd] = t.box; h.home.walls.push([cx, cz, pw + 0.2, pd + 0.2]); h.rooms[0]!.ready();
  const root = new THREE.Group(); root.position.set(cx, 0.016, cz); p.built.root.add(root);
  const fish = COLORS.map((c, i) => { const o = buildProp({ parts: koi(...c) }); o.scale.setScalar(0.92 + (i % 3) * 0.12); root.add(o); return { o, x: 0, z: 0, a: i * 1.6 }; }); let here = 0;
  p.leave(() => { for (const f of fish) f.o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); root.removeFromParent(); });
  p.on('koi', () => { here = 7; sfx.splash(); h.fx.burst([cx - 0.2, 0.12, cz + pd * 0.3], { n: 14, up: 1.2, out: 0.5, cols: ['#ffffff', '#c9f0ee'], secs: 0.7, size: 0.045 }); setTimeout(() => { if (w.place === p) w.say(w.me, ['ae-koi', 'heart'], 2.2); }, 500); });
  p.each((dt, time) => {
    const k = calm() ? 0.35 : 1; if (here > 0) here -= dt;
    fish.forEach((f, i) => {
      f.a += dt * k * (0.32 + i * 0.05) * (here > 0 ? 0.6 : 1); const near = here > 0; const u = near ? -0.2 + (i - 1.5) * 0.26 + Math.sin(time * 1.4 + i * 2) * 0.05 : Math.cos(f.a) * pw * (0.2 + (i % 2) * 0.1); const v = near ? pd * 0.24 + Math.sin(time * 1.1 + i) * 0.04 : Math.sin(f.a * (i % 2 ? 1 : 2)) * pd * 0.2;
      const s = 1 - Math.exp(-dt * (near ? 2.4 : 1.6)); const dx = (u - f.x) * s; const dz = (v - f.z) * s; f.x += dx; f.z += dz; if (Math.hypot(dx, dz) > dt * 0.03) { const to = Math.atan2(dx, dz); const d = Math.atan2(Math.sin(to - f.o.rotation.y), Math.cos(to - f.o.rotation.y)); f.o.rotation.y += d * Math.min(1, dt * 4); }
      f.o.position.set(f.x, 0.004 * Math.sin(time + i), f.z); f.o.rotation.z = Math.sin(time * 5 * k + i) * 0.06;
    });
  });
}
