import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part } from '../game/types';
import { buildProp } from '../view/build';
import { hire } from '../world/crew';
import { Fx } from '../world/fx';
import { office } from '../world/office';
import type { PlaceCode } from '../world/world';

const plane = (c: string): Part[] => [{ s: 'flat', d: [0.3, 0.34, 0.008], shape: 'tri', e: [90, 0, 0], c, n: 1 }, { s: 'box', d: [0.012, 0.05, 0.3], p: [0, -0.05, 0], c: '#ffffff', r: 0 }];
const CUPS: Part[] = [0, 1, 2, 3, 4, 5].flatMap((i): Part[] => [{ s: 'cyl', d: [0.045, 0.1, 0.055], p: [(i % 2) * 0.03 - 0.015, i * 0.115, 0], c: ['#ff5a92', '#fff4f8', '#7fd6c8'][i % 3]!, n: 12 }, { s: 'cyl', d: [0.058, 0.014], p: [(i % 2) * 0.03 - 0.015, i * 0.115 + 0.1, 0], c: '#5a3f8f', n: 12 }]);

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const o = office(w, p, fx); p.on('lift', o.lift); p.on('cover', o.cover); p.on('chair', o.chair); p.on('plant', o.plant); const own: THREE.Group[] = []; p.leave(() => own.forEach((g) => g.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); })));
  const later = (ms: number, f: () => void): void => { setTimeout(() => { if (w.place === p) f(); }, ms); };
  // Paper planes always find the basket, but each takes its own way there.
  const COLS = ['#ff9dc0', '#8fc9f7', '#ffd95e', '#b8ecd0']; const air: { g: THREE.Group; t: number; a: THREE.Vector3; how: number }[] = []; let n = 0; const v = new THREE.Vector3(); const u = new THREE.Vector3(); const end = new THREE.Vector3(2.3, 0.45, 0.75);
  const way = (q: { a: THREE.Vector3; how: number }, t: number, to: THREE.Vector3): THREE.Vector3 => { to.lerpVectors(q.a, end, t); const s = Math.sin(t * Math.PI); if (q.how === 0) { to.y += s * 1.0; to.x += Math.sin(t * Math.PI * 2) * 0.9 * s; to.y += Math.max(0, -Math.cos(t * Math.PI * 2)) * 0.7 * s; } else if (q.how === 1) { to.y += s * 1.5; to.z -= s * 1.6; } else { to.y += s * 0.9 + Math.sin(t * 16) * 0.1; to.x -= s * 2.2; } return to; };
  p.on('plane', () => { const g = buildProp({ parts: plane(COLS[n % 4]!) }); own.push(g); p.built.root.add(g); w.me.act('wave', 1.1); sfx.pick(); air.push({ g, t: 0, a: new THREE.Vector3(w.me.x + 0.25, 1.15, w.me.z), how: n++ % 3 }); g.position.copy(air[air.length - 1]!.a); });
  p.each((dt) => { for (let i = air.length - 1; i >= 0; i--) { const q = air[i]!; q.t += dt / 2.1; if (q.t >= 1) { q.g.removeFromParent(); air.splice(i, 1); sfx.drop(); fx.jump(p.built.props.get('bin')); fx.burst(end, { n: 16, up: 2 }); w.say(w.me, ['k-plane', 'star'], 1.6); if (n >= 3) fx.secret('work-planes', end); continue; } way(q, q.t, v); way(q, Math.min(1, q.t + 0.03), u); q.g.position.copy(v); q.g.lookAt(u); if (Math.random() < dt * 14) fx.burst(v, { n: 1, up: 0.1, out: 0.2, fall: 0.2, size: 0.05 }); } });
  // Somebody runs past with far too many cups, every single time.
  const cups = buildProp({ parts: CUPS }); own.push(cups);
  void hire(w, p, 'runner', [4.2, 1.7], -90).then((q) => { if (!q) return; q.doll.give(cups); let side = 0; q.pace = 1.5; const run = (): void => { side ^= 1; q.go(p.grid, side ? [-3.9, 1.7] : [4.1, 1.7], () => { q.act('hold', 2.5); w.say(q, side ? ['k-cup', 'k-cup', 'k-cup'] : ['k-cup', 'k-shuffle'], 2); later(3600, run); }); }; later(2500, run); p.each((_, t) => { cups.rotation.z = Math.sin(t * 5) * (q.walking ? 0.14 : 0.03); }); });
};
export default code;
