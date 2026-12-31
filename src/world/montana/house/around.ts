import * as THREE from 'three';
import { calm } from '../../../view/calm';
import { store } from '../../../store';
import { blend, Mold } from '../../drive/mesh';
import type { House } from '../../house';
import { Play } from '../../play';
import type { Place, World } from '../../world';
import { aspens, drifts, flowers, grass, pines, plant, rocks, sage, season, strew, turf } from '../nature';

/** What stands round the mountain house, close by: the slope below its stone foot, pines and aspens behind the open deck, snow on the rail in winter, and snow that falls. */
export function around(w: World, p: Place, h: House): void {
  const g = new Play(w, p); const s = season(); const cold = s === 'winter'; const [x0, , x1, front] = p.def.area; const deck = h.room('mt-house-deck'); const dx = deck.at.x; const back = deck.at.z - deck.room.d / 2; const half = deck.room.w / 2; const [a, b] = turf(s);
  // In front and below: a bank that goes down, and what grows on it.
  const low = (x: number, z: number): number => -1.05 - Math.max(0, z - front - 0.3) * 0.62 + Math.sin(x * 0.7) * 0.06 + Math.sin(x * 0.23 + 1) * 0.1; const m = new Mold(); m.fade = 0; const L = x0 - 16; const R = x1 + 16;
  const tint = (x: number, z: number): string => blend(a, b, 0.5 + 0.28 * Math.sin(x * 1.3 + z * 0.6) + 0.22 * Math.sin(x * 0.47 - z * 1.1));
  const strip = (f: (x: number, z: number) => number, from: number, to: number, z0: number, z1: number, nx: number, nz: number): void => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const u0 = from + (to - from) * i / nx; const u1 = from + (to - from) * (i + 1) / nx; const v0 = z0 + (z1 - z0) * j / nz; const v1 = z0 + (z1 - z0) * (j + 1) / nz; m.up([u0, f(u0, v1), v1], [u1, f(u1, v1), v1], [u1, f(u1, v0), v0], [u0, f(u0, v0), v0], [tint(u0, v1), tint(u1, v1), tint(u1, v0), tint(u0, v0)]); } };
  strip(low, L, R, front - 0.1, front + 5.5, 70, 5); const near = { ground: low }; const line = (n: number, seed: number, z0: number, z1: number, gap: number): [number, number, number][] => strew(n, [x0 - 2, front + z0, x1 + 2, front + z1], { seed, gap });
  rocks(m, line(22, 3, 0.15, 2.6, 1.6), { size: 0.7, ...near }); pines(m, line(16, 5, 0.7, 2.4, 2.6), { size: 0.95, how: 'mid', ...near }); if (cold) drifts(m, line(26, 7, 0.1, 1.6, 1.4), { size: 2.4, high: 0.3, ...near }); else { sage(m, line(24, 8, 0.2, 2, 1), { size: 0.55, ...near }); grass(m, line(50, 9, 0.1, 1.6, 0.4), { size: 0.4, ...near }); flowers(m, line(90, 10, 0.1, 1.5, 0.2), { size: 0.34, ...near }); }
  // Behind the deck: the meadow begins right below the rail, with trees left and right so that the mountain stays free.
  const far = (x: number, z: number): number => -0.75 - (back - z) * 0.42 + Math.sin(x * 0.5 + z * 0.3) * 0.12; strip(far, dx - half - 14, dx + half + 1.2, back - 12, back + 0.05, 24, 8); const n2 = { ground: far };
  pines(m, [[dx - 5.1, back - 1.5, 1.15], [dx - 6.6, back - 3.2, 1.3], [dx - 4.5, back - 5.0, 1.0], [dx - 7.9, back - 5.6, 1.5], [dx - 3.0, back - 7.6, 0.8], [dx + 3.9, back - 6.6, 1.05], [dx + 2.4, back - 9.5, 0.9], [dx - 9.8, back - 2.6, 1.3]], { size: 4.6, how: 'near', ...n2 }); aspens(m, [[dx + 3.4, back - 3.0, 1.0], [dx + 4.3, back - 4.4, 1.2], [dx - 3.6, back - 3.0, 0.8]], { size: 3.9, ...n2 });
  const field = strew(cold ? 14 : 60, [dx - half - 3, back - 6, dx + half, back - 0.4], { seed: 12, gap: cold ? 1.3 : 0.3 }); if (cold) drifts(m, field, { size: 2.6, high: 0.34, ...n2 }); else { flowers(m, field, { size: 0.42, ...n2 }); grass(m, field.map(([x, z, k]) => [x + 0.3, z - 0.2, k]), { size: 0.45, ...n2 }); }
  // A soft white cushion lies on the rail.
  if (cold) { const top = 1.02; for (let i = 0; i < 17; i++) { const x = dx - half + (i + 0.5) * half * 2 / 17; m.ball(half / 17 + 0.07, 0.06 + 0.02 * (i % 3), 0.085, x, top, back - 0.02, i % 2 ? '#ffffff' : '#f3f8ff', 8, { half: true }); } for (let i = 0; i < 10; i++) m.ball(0.085, 0.06 + 0.02 * (i % 3), 0.32, dx - half + 0.02, top, back + 0.3 + i * 0.55, '#ffffff', 8, { half: true }); }
  // Deep snow on the low roofs beside the great room.
  if (cold) for (const [q0, q1] of [['kitchen', 'bunk'], ['bath', 'closet']] as const) { const r0 = h.room(`mt-house-${q0}`); const r1 = h.room(`mt-house-${q1}`); const u0 = r0.at.x - r0.room.w / 2 - 0.2; const u1 = r1.at.x + r1.room.w / 2 + 0.2; const n = Math.round((u1 - u0) / 0.9); m.box(u1 - u0, 0.2, 1.72, (u0 + u1) / 2, r0.room.h + 0.38, -3.05, '#ffffff'); for (let i = 0; i < n; i++) m.ball((u1 - u0) / n * 0.62, 0.15 + 0.04 * (i % 3), 0.2, u0 + (i + 0.5) * (u1 - u0) / n, r0.room.h + 0.42, -2.22, i % 2 ? '#ffffff' : '#f3f8ff', 8); }
  plant(g, m); if (cold) snowfall(g, p, [dx - half - 4, back - 6, dx + half - 0.15, front + 0.2]);
}

/** Snow that falls outside, never in the rooms. Slow big flakes; hardly moving when she likes it calm. */
function snowfall(g: Play, p: Place, [x0, z0, x1, z1]: [number, number, number, number]): void {
  const n = 260; const pos = new Float32Array(n * 3); const v = new Float32Array(n); const top = 7.5; for (let i = 0; i < n; i++) { pos[i * 3] = x0 + Math.random() * (x1 - x0); pos[i * 3 + 1] = Math.random() * top; pos[i * 3 + 2] = z0 + Math.random() * (z1 - z0); v[i] = 0.35 + Math.random() * 0.4; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const mat = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 800 }, a: { value: 1 } }, vertexShader: 'uniform float h; void main(){ vec4 v=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(.052*h*2.2/-v.z,h*.016); }', fragmentShader: 'uniform float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,1.,1.,(1.-smoothstep(.2,.5,d))*a); }' }));
  const o = g.add(new THREE.Points(geo, mat)); o.frustumCulled = false; o.renderOrder = 6; o.onBeforeRender = (r) => { mat.uniforms.h!.value = r.domElement.height; };
  p.each((dt, t) => { const k = calm() ? 0.15 : 1; mat.uniforms.a!.value = store.get().time === 'night' ? 0.8 : 0.95; for (let i = 0; i < n; i++) { let y = pos[i * 3 + 1]! - v[i]! * dt * k; if (y < 0.02) { y = top; pos[i * 3] = x0 + Math.random() * (x1 - x0); } pos[i * 3 + 1] = y; pos[i * 3]! += Math.sin(t * 0.7 + i) * 0.12 * dt * k; } geo.attributes.position!.needsUpdate = true; });
}
