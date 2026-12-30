import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Kit } from '../../campus/kit';
import { B, C, S } from '../../rides/kit';
import { noodles } from './foods';
import { both, fly, reward, tint, TOP, treat, upright, v3, type Steam } from './kit';

/** The noodle bar: the middle of the counter, where she stands behind it, and where her food is. */
export const CZ = -0.95; const BACK = CZ - 0.52;
export const post = (k: Kit, x: number): void => k.w.me.put([x, BACK], 0);
export const front = (k: Kit, x: number): void => k.w.me.put([x, CZ + 0.65], 0);
/** Friends watch from beside the door, where they hide neither her nor a guest. */
export const BY_DOOR = [[-2.3, -1.75, 45], [-2.95, -1.15, 50]] as const;
const MAX = 32; const TOPS = [['i-egg', 'Egg', 'egg'], ['i-shrimp', 'Shrimp', 'shrimp'], ['i-spinach', 'Greens', 'green']] as const;

/** Noodles pulled by hand: apart, together, apart again, and every time there are twice as many. Then into the pot. */
export function pull(k: Kit, x: number, steam: Steam): () => void {
  const { g, w } = k;
  const run = (): void => {
    if (k.act) return; let n = 1; let far = 0; let want = 0; let folding = 0; let hold = false; let touch = false; let phase: 'pull' | 'cook' | 'top' | 'done' = 'pull'; let sound = 0; let still = 0; const palm = new THREE.Vector3(); const M = new THREE.Matrix4();
    // One strand from hand to hand: a tube along x from -1 to 1 that hangs by 1 in the middle.
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => v3(i / 6 - 1, (i / 6 - 1) ** 2 - 1, 0))); const geo = new THREE.TubeGeometry(curve, 18, 1, 6); const mat = new THREE.MeshBasicMaterial({ vertexColors: true }); const rope = k.g.add(new THREE.InstancedMesh(geo, mat, MAX)); g.keep(geo); g.keep(mat); rope.frustumCulled = false;
    // Thickness has to stay round while the length grows, so points move here and not in a matrix.
    const shade = new Float32Array(19 * 7 * 3); for (let i = 0; i < 19 * 7; i++) { const c = new THREE.Color('#c99a5e').lerp(new THREE.Color('#fff2d2'), 0.55 + 0.45 * Math.cos((i % 7) / 6 * Math.PI * 2)); shade.set([c.r, c.g, c.b], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(shade, 3)); const mids = Array.from({ length: 19 }, (_, i) => curve.getPointAt(i / 18));
    const draw = (): void => {
      w.me.doll.palm(palm); const dx = Math.max(0.05, Math.abs(palm.x - w.me.x)); const y = palm.y; const z = palm.z + 0.03; const sag = 0.16 * (1 - far) + 0.03 + folding * 0.12; const r = Math.max(0.0036, 0.034 / Math.sqrt(n) * (1.15 - far * 0.45)); const P = geo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i <= 18; i++) { const m = mids[i]!; const slope = Math.atan2(2 * m.x * sag, dx); for (let j = 0; j <= 6; j++) { const q = i * 7 + j; const a = -j / 6 * Math.PI * 2; const up = Math.cos(a) * r; P.setXYZ(q, m.x * dx - Math.sin(slope) * up, m.y * sag + Math.cos(slope) * up, Math.sin(a) * r); } } P.needsUpdate = true;
      rope.count = n; for (let i = 0; i < n; i++) { const c = n === 1 ? 0 : i - (n - 1) / 2; const row = Math.ceil(Math.sqrt(n)); const u = n === 1 ? 0 : (i % row) - (row - 1) / 2; const v = n === 1 ? 0 : Math.floor(i / row) - (Math.ceil(n / row) - 1) / 2; M.makeTranslation(w.me.x, y + v * r * 2.3 + Math.sin(c * 3.1) * 0.002, z + u * r * 2.6); rope.setMatrixAt(i, M); } rope.instanceMatrix.needsUpdate = true;
    };
    const lump = [-1, 1].map(() => g.make([S(0.05, 0.05, 0.05, 0, -0.05, 0, '#ffedc4', 11)])); const pot = tint(k, [S(0.19, 0.1, 0.19, 0, 0, 0, '#ffffff', 14)]); pot.visible = false; let bowl: THREE.Group | null = null; let top: (typeof TOPS)[number] = TOPS[0];
    const dust = (m: number): void => g.fx.burst([x, 1.25, CZ + 0.1], { n: m, up: 0.8, out: 1.1, size: 0.05, cols: ['#ffffff', '#fff3dc', '#ffe3b0'] });
    const dots = (): void => k.hud.count(Array.from({ length: 5 }, (_, i) => (2 ** (i + 1) <= n ? 1 : 0)), 'ab-double');
    const pulls = (): void => k.knobs([{ pic: 'ab-pull', label: 'Pull', big: true, hold: (on) => { hold = on; } }]);
    const twice = (): void => { n = Math.min(MAX, n * 2); folding = 1; want = 0; sfx.snap(); dust(n > 8 ? 14 : 8); dots(); if (n >= MAX) g.later(0.75, ready); else if (n === 4) w.say(w.me, ['ab-double', 'heart'], 1.4); };
    const ready = (): void => { if (!k.act) return; phase = 'cook'; hold = touch = false; w.me.act('cheer', 1.2); sfx.star(); k.hud.meter(null); k.hud.count([], 'ab-double'); k.knobs([{ pic: 'ab-boil', label: 'Boil', big: true, tap: boil }]); };
    const boil = (): void => {
      if (phase !== 'cook') return; phase = 'top'; w.me.doll.tune = null; w.me.act('work', 1.4); rope.visible = false; lump.forEach((o) => { o.visible = false; }); sfx.bubbles(); steam.from.push({ at: [x + 0.42, TOP + 0.1, CZ + 0.05], k: 0.9, on: () => !!k.act }); g.later(0.9, () => sfx.steam());
      k.knobs([]); g.later(1.3, () => { if (!k.act) return; bowl = g.make(noodles('plain')); bowl.scale.setScalar(1.7); bowl.position.set(x, TOP + 0.5, CZ - 0.1); fly(k, bowl, v3(x, TOP, CZ + 0.06), 0.4, 0.15, () => { sfx.snap(); g.fx.jump(bowl!, 0.08); }); k.look({ at: v3(x, 1.08, CZ), tall: 1.75, wide: 1.25, pitch: 20 }); k.knobs(TOPS.map((t) => ({ pic: t[0], label: t[1], tap: () => garnish(t) }))); });
    };
    const garnish = (t: (typeof TOPS)[number]): void => { if (phase !== 'top' || !bowl) return; phase = 'done'; top = t; g.drop(bowl); bowl = g.make(noodles(t[2])); bowl.scale.setScalar(1.7); bowl.position.set(x, TOP, CZ + 0.06); g.fx.jump(bowl, 0.16); sfx.ding(); g.fx.burst([x, 1.3, CZ + 0.1], { n: 26, up: 1.6, cols: ['#ff8fb8', '#ffd95e', '#8fe0ff'] }); w.me.act('cheer', 1.4); reward(k, 'as:pull', 15, 1, 'ab-soup'); k.knobs([{ pic: 'again', label: 'Again', tap: () => { k.close(); g.later(0.05, run); } }, { pic: 'ab-chop', label: 'Eat', big: true, tap: () => { k.close(); treat(k, () => noodles(top[2]), 9, 1.05); w.say(w.me, ['ab-soup', 'heart'], 2); } }]); };
    const clean = (): void => { for (const o of [rope, pot, ...lump]) g.drop(o); if (bowl) g.drop(bowl); }; const f = upright();
    if (!k.open({ view: { at: v3(x, f ? 1.14 : 1.12, CZ - 0.2), tall: 1.75, wide: 1.55, pitch: 11, ease: 5, clear: 3 }, knobs: [], pals: BY_DOOR,
      down: () => { touch = true; still = 0; }, up: () => { touch = false; }, drag: (_, dx, dy) => { still = 0; want = Math.min(1, want + (Math.abs(dx) + Math.abs(dy) * 0.6) * 0.0034); },
      step: (dt, t) => {
        if (phase === 'pull' || phase === 'cook') {
          folding = Math.max(0, folding - dt * 2); still += dt; if (phase === 'pull' && !folding) { if (hold) want = Math.min(1, want + dt * 0.95); else if (!touch && still > 0.6) want = Math.max(0, want - dt * 0.25); } far += ((phase === 'cook' ? 0.75 : want) - far) * (1 - Math.exp(-dt * 7));
          const wave = Math.sin(t * 9) * 0.02 * far; w.me.doll.pose = 'hold'; w.me.doll.tune = (q) => { both(q, 0.05 + far * 0.36, 0.19 + wave + far * 0.08, 0.08 - far * 0.07); }; draw(); const y = palm.y; const dx = Math.abs(palm.x - w.me.x); lump.forEach((o, i) => o.position.set(w.me.x + (i ? 1 : -1) * dx, y, palm.z + 0.03));
          if (phase === 'pull') { k.hud.meter(want); if ((hold || (touch && still < 0.1)) && (sound -= dt) < 0) { sound = 0.55; sfx.whoosh(); } if (!folding && want >= 1 && far > 0.86) twice(); }
        }
      },
      end: () => { w.me.doll.tune = null; w.me.doll.pose = 'idle'; clean(); const i = steam.from.findIndex((q) => q.at[0] === x + 0.42 && q.at[2] === CZ + 0.05); if (i >= 0) steam.from.splice(i, 1); front(k, x); },
    })) { clean(); return; }
    post(k, x); w.me.doll.pose = 'hold'; pulls(); dots(); dust(10); void B; void C;
  };
  return run;
}
