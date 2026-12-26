import * as THREE from 'three';
import { outlineOf, POOLS, river, RIVER, waveAt, within, type PoolId } from '../../game/slides';
import { world } from '../../view/material';

/** All the water of the park. The pools are only painted deep: tiles, light and depth are drawn on a flat sheet, so nothing has to be dug and it costs one draw. */
const NOISE = /* glsl */ `
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.0), f.x), f.y); }`;
const vert = /* glsl */ `
attribute vec4 wet; attribute vec2 flow; varying vec3 w; varying vec4 k; varying vec2 fl;
void main(){ w = position; k = wet; fl = flow; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
const frag = /* glsl */ `
uniform vec3 uAmbient, uGlint, uGlintCol; uniform float uTime, uNight, uCold; varying vec3 w; varying vec4 k; varying vec2 fl; ${NOISE}
// k: metres from the edge, depth, slope of a wave, warmth (hot pool)
float net(vec2 p, float t) { vec2 q = p; float c = 0.0; for (int i = 0; i < 3; i++) { float a = t * (0.7 - 0.12 * float(i)); q = p + vec2(cos(a - q.x) + sin(a + q.y), sin(a - q.y) + cos(a + q.x)); c += 1.0 / length(vec2(p.x / (sin(q.x + a) / 0.09), p.y / (cos(q.y + a) / 0.09))); } return pow(clamp(1.17 - pow(c / 3.0, 1.35) * 0.9, 0.0, 1.0), 7.0); }
void main() {
  float T = uTime; vec3 V = normalize(cameraPosition - w); vec2 drift = fl * T * 0.85;
  // Two-phase flow, so the current runs on and on without smearing.
  float moving = step(0.01, dot(fl, fl)); float ph = fract(T * 0.33); float ph2 = fract(ph + 0.5); float mixk = abs(ph * 2.0 - 1.0);
  vec2 qa = w.xz - fl * (ph - 0.5) * 2.4; vec2 qb = w.xz - fl * (ph2 - 0.5) * 2.4 + 5.3; if (moving < 0.5) { qa = qb = w.xz; }
  float ra = noise(qa * 2.3 + T * 0.25) + noise(qa * vec2(4.7, 5.6) - T * 0.35) * 0.5; float rb = moving > 0.5 ? noise(qb * 2.3 + T * 0.25) + noise(qb * vec2(4.7, 5.6) - T * 0.35) * 0.5 : ra; float rip = mix(ra, rb, mixk) - 0.75;
  // Look down to the floor of the pool, bent by the ripples.
  float dep = k.y * smoothstep(0.0, 0.35, k.x); float film = step(k.y, 0.1); vec2 f = w.xz - V.xz / max(0.3, V.y) * dep * 0.62 + rip * 0.075;
  vec2 g = f / 0.3; vec2 e = abs(fract(g) - 0.5); vec2 fw = fwidth(g) + 0.015; float line = max(smoothstep(0.47 - fw.x, 0.48, e.x), smoothstep(0.47 - fw.y, 0.48, e.y)); line *= 1.0 - smoothstep(0.35, 0.9, max(fw.x, fw.y));
  vec3 tile = mix(vec3(0.80, 0.985, 0.96), vec3(0.62, 0.95, 0.945), hs(floor(g))); tile = mix(tile, vec3(0.97, 1.0, 0.99), line * 0.75);
  float sun = net(mod(f * 1.9 + drift * 0.3, 6.2832) - 250.0, T * 0.55 + 20.0);
  // The deeper, the bluer: pale at the steps, turquoise in the middle.
  float deep = 1.0 - exp(-k.y * 2.3 * smoothstep(-0.1, 1.25, k.x)); vec3 c = tile * mix(vec3(0.99, 1.0, 0.98), mix(vec3(0.13, 0.76, 0.80), vec3(0.06, 0.60, 0.74), smoothstep(0.55, 1.0, k.y)), deep * 0.93);
  c = mix(c, c * vec3(1.10, 1.02, 0.93), k.w); c = mix(c, tile * vec3(0.66, 0.92, 0.93), film);
  c += sun * 0.20 * (1.0 - 0.35 * deep) * vec3(1.0, 1.0, 0.92) * (1.0 - uNight * 0.55);
  // The wall on this side is in the shade of the rim.
  c *= 1.0 - 0.16 * smoothstep(0.22, 0.0, k.x) * step(0.2, k.y);
  // The sky lies on it, more when looking along it.
  float fr = pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0); vec3 sky = mix(vec3(0.86, 0.96, 1.0), vec3(0.33, 0.30, 0.55), uNight); c = mix(c, sky, clamp(fr * 0.32 + rip * 0.10, 0.0, 0.4));
  // Waves: the front is lit through, the top turns white.
  float up = clamp(k.z, -1.0, 1.0); c += vec3(0.02, 0.17, 0.13) * max(0.0, up) - vec3(0.10, 0.05, 0.02) * max(0.0, -up); float foam = smoothstep(0.2, 0.42, w.y + noise(w.xz * vec2(3.0, 5.0) + T) * 0.16 - 0.06) * step(0.09, w.y); c = mix(c, vec3(1.0), foam * (0.55 + 0.4 * noise(w.xz * 7.0 - T)));
  vec3 lit = uAmbient; c *= lit;
  // In the evening lamps under the water make it glow.
  vec3 glow = mix(vec3(0.05, 0.62, 0.66), vec3(0.62, 0.34, 0.30), k.w * 0.7) * (0.45 + 0.55 * smoothstep(1.1, 0.0, abs(k.x - 0.35))) + sun * vec3(0.10, 0.34, 0.33); c += glow * uNight * 0.62;
  // A thin bright line where it touches the rim, and glitter.
  float lap = 0.045 + 0.022 * sin(T * 1.3 + w.x * 3.0 + w.z * 2.0) + rip * 0.03; c = mix(c, vec3(1.0) * mix(vec3(1.0), uAmbient, 0.75), smoothstep(lap + 0.02, lap - 0.01, k.x) * 0.75);
  float sp = noise(w.xz * vec2(7.0, 12.0) + vec2(T * 0.6, -T * 0.9)) * noise(w.xz * vec2(13.0, 9.0) - T * 0.5); float gx = (gl_FragCoord.x - uGlint.x) / uGlint.z; c += uGlintCol * smoothstep(0.56, 0.66, sp + exp(-gx * gx * 14.0) * 0.07) * (0.35 + 0.65 * uGlint.y);
  gl_FragColor = vec4(c, 1.0);
}`;
export const wetMaterial = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide, uniforms: { ...world, uCold: { value: 0 } } });

class Mesh { pos: number[] = []; wet: number[] = []; flow: number[] = []; ix: number[] = [];
  v(x: number, y: number, z: number, e: number, d: number, warm = 0, fx = 0, fz = 0): number { this.pos.push(x, y, z); this.wet.push(e, d, 0, warm); this.flow.push(fx, fz); return this.pos.length / 3 - 1; }
  geo(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('wet', new THREE.Float32BufferAttribute(this.wet, 4)); g.setAttribute('flow', new THREE.Float32BufferAttribute(this.flow, 2)); g.setIndex(this.ix); return g; } }
const Y = 0.012;
/** The still pools and the river, in one sheet. */
export function stillWater(): THREE.BufferGeometry {
  const m = new Mesh(); const deepIn = [0, 0.08, 0.3, 0.75, 1.4];
  for (const id of ['lagoon', 'hot', 'tube', 'fast', 'boat', 'splash'] as PoolId[]) {
    const q = POOLS[id]; const most = Math.min(q.w, q.d) * 0.98; const rings = deepIn.filter((d) => d < most); let last: number[] = []; const warm = id === 'hot' ? 1 : 0; const y = id === 'splash' ? 0.004 : Y;
    for (const d of rings) { const now = outlineOf(q, d, 5).map(([x, z]) => m.v(x, y, z, d, q.deep, warm)); if (last.length) now.forEach((_, i) => { const j = (i + 1) % now.length; m.ix.push(last[i]!, last[j]!, now[i]!, last[j]!, now[j]!, now[i]!); }); last = now; }
    const c = m.v(q.x, y, q.z, most, q.deep, warm); last.forEach((a, i) => m.ix.push(a, last[(i + 1) % last.length]!, c));
  }
  const r = river(); const n = 96; const over = [-1, -0.9, -0.6, 0, 0.6, 0.9, 1]; let last: number[] = [];
  for (let i = 0; i <= n; i++) { const s = i / n * r.len; const [x, , z] = r.at(s); const [dx, , dz] = r.dir(s); const now = over.map((k) => m.v(x - dz * k * RIVER.half, Y, z + dx * k * RIVER.half, (1 - Math.abs(k)) * RIVER.half, RIVER.deep, 0, dx * (1 - 0.5 * Math.abs(k)), dz * (1 - 0.5 * Math.abs(k)))); if (last.length) for (let j = 0; j < over.length - 1; j++) m.ix.push(last[j]!, last[j + 1]!, now[j]!, last[j + 1]!, now[j + 1]!, now[j]!); last = now; }
  return m.geo();
}
/** The wave pool: rows from the back wall to the beach. `move` lifts them. */
export function waveWater(): { geo: THREE.BufferGeometry; move(t: number): void } {
  const q = POOLS.wave; const m = new Mesh(); const rows = 44; const across = [-1, -0.985, -0.93, -0.6, 0, 0.6, 0.93, 0.985, 1]; const zs: number[] = []; const k = across.length;
  for (let i = 0; i <= rows; i++) { const z = q.z - q.d + q.d * 2 * i / rows; const b = Math.max(0, Math.abs(z - q.z) - q.d + q.r); const half = q.w - q.r + Math.sqrt(Math.max(0, q.r * q.r - b * b)); zs.push(z); for (const a of across) { const x = q.x + a * half; m.v(x, Y, z, Math.max(0, within(q, x, z)), q.deep * Math.min(1, Math.max(0.04, (0.95 - z) / 2.6))); } if (i) for (let j = 0; j < k - 1; j++) { const o = i * k + j; m.ix.push(o - k, o - k + 1, o, o - k + 1, o + 1, o); } }
  const geo = m.geo(); const p = geo.attributes.position as THREE.BufferAttribute; const w = geo.attributes.wet as THREE.BufferAttribute; let flat = true;
  return { geo, move: (t) => { if (t < 0 && flat) return; flat = t < 0; zs.forEach((z, i) => { const h = waveAt(z, t); const slope = (waveAt(z + 0.1, t) - waveAt(z - 0.1, t)) * -3.2; for (let j = 0; j < k; j++) { p.setY(i * k + j, Y + h); w.setZ(i * k + j, slope); } }); p.needsUpdate = w.needsUpdate = true; } };
}

const fallV = 'attribute vec3 way; varying vec3 u; varying vec3 w; uniform float uTime; void main(){ u=way; w=(modelMatrix*vec4(position,1.)).xyz; w.z+=sin(uTime*2.+w.x*5.+w.y*3.)*.018*way.y; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }';
const fallF = /* glsl */ `uniform vec3 uAmbient; uniform float uTime, uNight; varying vec3 u; varying vec3 w; ${NOISE}
void main(){ float x = u.x; float s = noise(vec2(x * 9.0, u.y * 1.1 - uTime * 1.9)) * 0.6 + noise(vec2(x * 23.0, u.y * 2.4 - uTime * 3.1)) * 0.4; float edge = smoothstep(0.0, 0.10, u.z) * smoothstep(1.0, 0.90, u.z); float foam = smoothstep(0.50, 0.66, s) + smoothstep(0.78, 1.0, u.y / 1.9) * 0.45;
  vec3 c = mix(vec3(0.36, 0.85, 0.90), vec3(1.0), clamp(foam, 0.0, 1.0)) * mix(uAmbient, vec3(0.72, 0.95, 1.0), uNight * 0.45); float a = edge * (0.50 + 0.42 * clamp(foam, 0.0, 1.0)) * (0.7 + 0.3 * smoothstep(0.32, 0.44, s)); if (a < 0.03) discard; gl_FragColor = vec4(c, a); }`;
export const fallMaterial = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({ vertexShader: fallV, fragmentShader: fallF, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...world } });
/** Curtains of falling water: from x0 to x1 at z, from y1 down to y0, leaning out a little. */
export function falls(list: readonly { x: number; z: number; w: number; y0: number; y1: number; out?: number }[]): THREE.BufferGeometry {
  const pos: number[] = []; const way: number[] = []; const ix: number[] = [];
  for (const f of list) { const o = pos.length / 3; const nx = 6; const ny = 8; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const t = j / ny; const u = i / nx; pos.push(f.x + (u - 0.5) * f.w, f.y1 + (f.y0 - f.y1) * t * (0.35 + 0.65 * t), f.z + (f.out ?? 0.2) * Math.sqrt(t)); way.push(u * f.w + f.x, t * 1.9, u); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('way', new THREE.Float32BufferAttribute(way, 3)); g.setIndex(ix); return g;
}
const steamV = 'attribute vec3 at; attribute vec2 k; varying vec2 u; varying float a; uniform float uTime, big; void main(){ float t=fract(k.x+uTime*(.05+.03*k.y)); vec4 v=viewMatrix*vec4(at+vec3(sin(uTime*.3+k.x*20.)*.3,t*(1.3+k.y),0.),1.); u=position.xy; a=smoothstep(0.,.25,t)*smoothstep(1.,.4,t); v.xy+=position.xy*(.5+t*.7+.3*k.y); gl_Position=projectionMatrix*v; }';
const steamF = 'varying vec2 u; varying float a; uniform float big, uNight; uniform vec3 uAmbient; void main(){ float d=dot(u,u); if(d>1.) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.93,.86,.95),uNight),(1.-d)*(1.-d)*a*big); }';
export const steamMaterial = (big: number): THREE.ShaderMaterial => new THREE.ShaderMaterial({ vertexShader: steamV, fragmentShader: steamF, transparent: true, depthWrite: false, uniforms: { ...world, big: { value: big } } });
/** Soft puffs that rise from warm water. */
export function steam(at: readonly [number, number, number][]): THREE.BufferGeometry {
  const pos: number[] = []; const c: number[] = []; const k: number[] = []; const ix: number[] = []; at.forEach((q, i) => { const o = i * 4; const a = (i * 0.618) % 1; const b = (i * 0.377) % 1; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { pos.push(x, y, 0); c.push(...q); k.push(a, b); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('at', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 2)); g.setIndex(ix); return g;
}
