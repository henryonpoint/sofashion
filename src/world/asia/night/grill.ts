import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import { buildProp } from '../../../view/build';
import type { Kit } from '../../campus/kit';
import { stickParts, satay } from './foods';
import { behind, both, outside, reward, ST, TOP, treat, upright, v3, type Steam } from './kit';

const N = 7; const RAW = new THREE.Color('#e87a5e'); const GOLD = new THREE.Color('#d08038'); const DEEP = new THREE.Color('#a85a2a');
/** Satay over glowing coals: she turns each stick with a tap, brushes them, and they go golden. They wait for her and never burn. */
export function grill(k: Kit, x: number, steam: Steam): () => void {
  const { g, w, p } = k; const z = ST + 0.24; const parts = stickParts('#ffffff', '#ffffff'); const model = buildProp({ parts: parts.slice(1) }); const wood = buildProp({ parts: [parts[0]!] }); const mesh = (o: THREE.Group): THREE.Mesh => o.children[0] as THREE.Mesh; const inst = (o: THREE.Group): THREE.InstancedMesh => { const m = mesh(o); const q = g.add(new THREE.InstancedMesh(m.geometry, m.material as THREE.Material, N)); q.frustumCulled = false; return q; };
  const meat = inst(model); const sticks = inst(wood); const at = (i: number): number => x + (i - (N - 1) / 2) * 0.2; const M = new THREE.Matrix4(); const E = new THREE.Euler(); const Q = new THREE.Quaternion(); const P = new THREE.Vector3(); const C = new THREE.Color(); const one = new THREE.Vector3(1.4, 1.35, 1.4);
  const st = Array.from({ length: N }, () => ({ a: 1, b: 1, spin: 0, to: 0, glaze: 0, lift: 0 })); for (let i = 0; i < N; i++) meat.setColorAt(i, GOLD); steam.from.push({ at: [x, TOP + 0.45, z - 0.1], col: '#ffe2c4', on: () => meat.visible, up: 1.15, k: 1.1 }, { at: [x - 0.4, TOP + 0.45, z - 0.1], col: '#fff0de', on: () => meat.visible, up: 1.0 });
  let busy = false; p.each((dt) => { meat.visible = sticks.visible = p.built.props.get('eve-a')?.visible ?? true; if (!meat.visible) return; st.forEach((s, i) => { s.spin += (s.to - s.spin) * (1 - Math.exp(-dt * 9)); s.lift *= Math.exp(-dt * 5); const down = Math.round(s.to / Math.PI) % 2; if (busy) { if (down) s.b = Math.min(1, s.b + dt * 0.22); else s.a = Math.min(1, s.a + dt * 0.22); } const k1 = (s.a + s.b) / 2; Q.setFromEuler(E.set(-Math.PI / 2, s.spin, 0, 'XYZ')); P.set(at(i), TOP + 0.265 + s.lift, z + 0.3); M.compose(P, Q, one); meat.setMatrixAt(i, M); sticks.setMatrixAt(i, M); C.copy(RAW).lerp(GOLD, k1).lerp(DEEP, s.glaze * 0.55); meat.setColorAt(i, C); }); meat.instanceMatrix.needsUpdate = sticks.instanceMatrix.needsUpdate = true; if (meat.instanceColor) meat.instanceColor.needsUpdate = true; });
  return () => {
    if (k.act) return; let sound = 0; let done = false; const V = new THREE.Vector3();
    const turn = (i: number): void => { const s = st[i]!; s.to += Math.PI; s.lift = 0.1; sfx.pick(); g.fx.burst([at(i), TOP + 0.35, z], { n: 4, up: 0.8, out: 0.3, size: 0.03, cols: ['#ffd27a', '#ff9f5a'], secs: 0.7 }); };
    const brush = (): void => { if (done) return; st.forEach((s, i) => g.later(i * 0.07, () => { s.glaze = Math.min(1, s.glaze + 0.5); })); sfx.brush(); w.me.act('work', 0.8); };
    const all = (): void => { if (done) return; st.forEach((_, i) => g.later(i * 0.08, () => { if (!done) turn(i); })); };
    const knobs = (): void => { k.knobs([{ pic: 'ab-flip', label: 'Turn', big: true, tap: all }, { pic: 'brush', label: 'Brush', tap: brush }]); k.hud.meter(0); };
    const fresh = (): void => { done = false; for (const s of st) Object.assign(s, { a: 0, b: 0, glaze: 0, to: 0, spin: 0 }); knobs(); };
    if (!k.open({ view: { at: v3(x, upright() ? 1.14 : 1.18, ST), tall: 1.85, wide: 1.5, pitch: 27, ease: 5, clear: 3 }, knobs: [], pals: [[x - 1.05, ST + 1.35, 40], [x + 1.05, ST + 1.35, -40]],
      down: (q) => { if (done) return; const c = w.stage.canvas; let best = -1; let far = 46; for (let i = 0; i < N; i++) for (const d of [-0.1, 0, 0.12, 0.24]) { V.set(at(i), TOP + 0.28, z + d).project(w.cam); const l = Math.hypot((V.x + 1) / 2 * c.clientWidth - q.x, (1 - V.y) / 2 * c.clientHeight - q.y); if (l < far) { far = l; best = i; } } if (best >= 0) turn(best); },
      step: (dt) => { w.me.doll.pose = w.me.doll.pose === 'cheer' ? 'cheer' : 'work'; w.me.doll.tune = w.me.doll.pose === 'work' ? (f) => both(f, 0.12, 0.05, 0.03) : null; if ((sound -= dt) < 0) { sound = 1.5; sfx.brush(); } const c = st.reduce((a, s) => a + (s.a + s.b) / 2, 0) / N; k.hud.meter(done ? null : c); if (!done && c > 0.985) { done = true; sfx.ding(); w.me.act('cheer', 1.6); g.fx.burst([x, 1.5, z], { n: 28, up: 2 }); reward(k, 'as:satay', 10, 1, 'ab-satay'); k.knobs([{ pic: 'again', label: 'Again', tap: fresh }, { pic: 'ab-satay', label: 'Eat', big: true, tap: () => { k.close(); treat(k, satay, 9); w.say(w.me, ['ab-satay', 'heart']); } }]); } },
      end: () => { busy = false; for (const s of st) Object.assign(s, { a: 1, b: 1 }); w.me.doll.tune = null; w.me.doll.pose = 'idle'; outside(k, x); },
    })) return;
    busy = true; behind(k, x); fresh();
  };
}
