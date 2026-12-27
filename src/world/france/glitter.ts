import * as THREE from 'three';
import { store } from '../../store';
import type { Place } from '../world';

/** Little lights that wink on the iron tower after dark. `at` its foot, `k` its height. One draw. */
export function glitter(p: Place, at: readonly [number, number, number], k: number, n = 190): { flash(secs: number): void } {
  const P: readonly (readonly [number, number])[] = [[0, 0.19], [0.09, 0.145], [0.19, 0.105], [0.33, 0.065], [0.5, 0.038], [0.72, 0.02], [0.9, 0.011]]; const pos = new Float32Array(n * 3); const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { const y = Math.random() ** 1.25 * 0.9; let j = 0; while (j < P.length - 2 && P[j + 1]![0] < y) j++; const [y0, a0] = P[j]!; const [y1, a1] = P[j + 1]!; const a = a0 + (a1 - a0) * (y - y0) / (y1 - y0); const side = Math.random() < 0.68 ? (Math.random() < 0.5 ? -1 : 1) : Math.random() * 2 - 1; pos.set([at[0] + side * a * k, at[1] + y * k, at[2] + a * k + 0.05], i * 3); seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('s', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, h: { value: 800 }, k: { value: 0 } }, vertexShader: 'attribute float s; uniform float t,h; varying float a; void main(){ float q=fract(t*(.7+s*1.3)+s*17.); a=smoothstep(0.,.06,q)*(1.-smoothstep(.1,.42,q)); vec4 v=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=(.22+.3*s)*h*2.4/-v.z; }', fragmentShader: 'uniform float k; varying float a; void main(){ vec2 p=gl_PointCoord-.5; float d=length(p); float r=smoothstep(.5,0.,d); float c=max(0.,1.-abs(p.x)*22.)*smoothstep(.5,.0,abs(p.y))+max(0.,1.-abs(p.y)*22.)*smoothstep(.5,.0,abs(p.x)); gl_FragColor=vec4(vec3(1.,.93,.74)*(r*r*r+c*.55)*a*k,1.); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; o.onBeforeRender = (r) => { m.uniforms.h!.value = r.domElement.height; }; p.built.root.add(o); let show = 0;
  p.each((dt) => { show = Math.max(0, show - dt); const want = store.get().time === 'night' || show > 0 ? 1 : 0; const u = m.uniforms.k!; u.value += (want - (u.value as number)) * Math.min(1, dt * 2.5); m.uniforms.t!.value += dt; o.visible = (u.value as number) > 0.02; }); p.leave(() => { g.dispose(); m.dispose(); }); return { flash: (s) => { show = s; } };
}
