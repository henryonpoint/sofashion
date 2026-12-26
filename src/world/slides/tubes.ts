import * as THREE from 'three';
import { frameAt, lightsOf, pathOf, SLIDES, wallAt, type SlideId } from '../../game/slides';
import { world } from '../../view/material';

/** The slides themselves. Inside and outside are drawn by one material that knows how far along and how far up the wall it is: joints, running water, and the lights in the tunnel. */
const vert = /* glsl */ `attribute vec3 color; attribute vec4 way; varying vec3 c, n, w; varying vec4 k; void main(){ c = color; k = way; n = mat3(modelMatrix) * normal; w = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`;
const frag = /* glsl */ `
uniform vec3 uAmbient, uShade, uSun, uHaze, uHazeCol; uniform float uTime, uNight, wide, step_, off; uniform vec2 tun; varying vec3 c, n, w; varying vec4 k;
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.0), f.x), f.y); }
vec3 lamp(float i) { return 0.5 + 0.5 * cos(6.2832 * (i * 0.17 + vec3(0.0, 0.33, 0.67)) + vec3(0.3, 0.1, 0.0)); }
// k: metres along, angle (0 at the bottom, 1 at the top), 1 inside, how closed it is here
void main() {
  vec3 N = normalize(n); float l = dot(N, uSun) * 0.5 + 0.5; vec3 lit = mix(uShade, vec3(1.0), smoothstep(0.28, 0.72, l)) * uAmbient; vec3 b = c; float a = abs(k.y); float seam = abs(fract(k.x / 1.8) - 0.5) * 1.8;
  b *= 1.0 - 0.10 * smoothstep(0.045, 0.02, seam);
  if (k.z > 0.5) {
    // Soft stripes that show the speed, then the water running down the middle.
    b = mix(b, vec3(1.0), 0.30 * step(0.5, fract(k.x / 0.9 + a * 0.5)) * smoothstep(0.12, 0.3, a)); float run = a + (noise(vec2(k.x * 1.1 - uTime * 3.2, k.y * 5.0)) - 0.5) * 0.10; float film = smoothstep(wide + 0.03, wide - 0.03, run);
    float s = noise(vec2(k.x * 0.9 - uTime * 4.2, k.y * 26.0)) * 0.6 + noise(vec2(k.x * 2.2 - uTime * 6.5, k.y * 52.0)) * 0.4; vec3 wa = mix(vec3(0.42, 0.88, 0.92), vec3(1.0), smoothstep(0.5, 0.72, s) * 0.85 + smoothstep(0.05, 0.0, abs(run - wide)) * 0.6); b = mix(b, wa, film * 0.86);
    vec3 r = b * lit * (1.0 - 0.18 * smoothstep(0.55, 0.0, a));
    float dark = smoothstep(tun.x - 0.3, tun.x + 0.5, k.x) * smoothstep(tun.y + 0.3, tun.y - 0.5, k.x);
    if (dark > 0.0) { float q = (k.x - off) / step_; float i = floor(q + 0.5); float d = abs(q - i) * step_; float pulse = 0.75 + 0.25 * sin(uTime * 2.4 - i * 0.9); vec3 lc = lamp(i); float up = step(0.24, a);
      vec3 night = mix(b, vec3(0.42, 0.33, 0.72), 0.62) * 0.20; night += lc * (exp(-d * d * 9.0) * 0.42 * pulse + 0.10); night += lc * film * smoothstep(0.55, 0.75, s) * 0.5; night = mix(night, mix(lc, vec3(1.0), 0.45), smoothstep(0.055, 0.035, d) * up);
      vec2 st = vec2(k.x * 3.4, k.y * 13.0); vec2 g = floor(st); float tw = hs(g); night += vec3(1.0, 0.94, 0.8) * step(0.86, tw) * smoothstep(0.16, 0.04, length(fract(st) - 0.5)) * (0.5 + 0.5 * sin(uTime * 2.0 + tw * 40.0)) * up;
      r = mix(r, night, dark); }
    gl_FragColor = vec4(r, 1.0); return;
  }
  vec3 r = b * lit; r += pow(max(0.0, dot(reflect(-normalize(cameraPosition - w), N), uSun)), 18.0) * 0.22 * uAmbient;
  // Round windows along the tunnel, lit from inside.
  float win = smoothstep(tun.x + 0.2, tun.x + 0.4, k.x) * smoothstep(tun.y - 0.2, tun.y - 0.4, k.x); if (win > 0.0) { float q = (k.x - off) / step_; float i = floor(q + 0.5); float d = length(vec2((q - i) * step_, (a - 0.5) * 3.1)); float dim = mix(0.75, 1.0, uNight); r = mix(r, vec3(1.0, 0.97, 0.9) * uAmbient, smoothstep(0.25, 0.23, d) * win); r = mix(r, mix(lamp(i), vec3(1.0), 0.25) * dim, smoothstep(0.185, 0.165, d) * win); r += lamp(i) * exp(-d * d * 7.0) * uNight * 0.35 * win; }
  gl_FragColor = vec4(mix(r, uHazeCol, smoothstep(0.0, 1.0, (-w.z - uHaze.x) / uHaze.y) * uHaze.z), 1.0);
}`;
/** One slide, ready to be put in the place. */
/** `rough`: half as fine, for seeing it from the paths. */
export function slideMesh(id: SlideId, rough = false): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const d = SLIDES[id]; const L = pathOf(id).len; const pos: number[] = []; const nor: number[] = []; const col: number[] = []; const way: number[] = []; const ix: number[] = []; const n = Math.ceil(L / (rough ? 0.62 : 0.32)); const m = rough ? (id === 'coral' ? 12 : 8) : id === 'coral' ? 18 : 14; const Q = rough ? 4 : 6; const T = 0.055; const hex = d.cols.map((c) => new THREE.Color(c)); const D = Math.PI / 180;
  const v = (p: number[], q: number[], c: THREE.Color, k: number[]): number => { pos.push(...p); nor.push(...q); col.push(c.r, c.g, c.b); way.push(...k); return pos.length / 3 - 1; };
  let last: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const s = L * i / n; const f = frameAt(id, s); const edge = wallAt(d, i / n) * D; const rows: number[][] = [[], [], []]; const lip = 0.07 * Math.min(1, Math.max(0, 180 - edge / D) / 12);
    const at = (a: number, r: number): number[] => [0, 1, 2].map((j) => f.p[j]! + f.up[j]! * (d.r - Math.cos(a) * r) + f.right[j]! * Math.sin(a) * r); const out = (a: number, k: number): number[] => [0, 1, 2].map((j) => (f.right[j]! * Math.sin(a) - f.up[j]! * Math.cos(a)) * k);
    for (let j = 0; j <= m; j++) { const a = edge * (j / m * 2 - 1); const u = a / Math.PI; rows[0]!.push(v(at(a, d.r), out(a, -1), hex[1]!, [s, u, 1, 0])); rows[1]!.push(v(at(a, d.r + T), out(a, 1), hex[0]!, [s, u, 0, 0])); }
    // The rounded lip on both sides.
    for (const e of [-1, 1]) { const a = edge * e; const o = out(a, 1); const mid = at(a, d.r + T / 2); const along = [0, 1, 2].map((j) => (f.right[j]! * Math.cos(a) + f.up[j]! * Math.sin(a)) * e); for (let q = 0; q < Q; q++) { const b = q / Q * Math.PI * 2; const w = [0, 1, 2].map((j) => o[j]! * Math.cos(b) + along[j]! * Math.sin(b)); rows[2]!.push(v(mid.map((x, j) => x + w[j]! * lip), w, hex[2]!, [s, 0.9, 0, 0])); } }
    if (last.length) { for (let j = 0; j < m; j++) { const [a, b, c, e] = [last[0]![j]!, last[0]![j + 1]!, rows[0]![j]!, rows[0]![j + 1]!]; ix.push(a, b, c, b, e, c); const [a2, b2, c2, e2] = [last[1]![j]!, last[1]![j + 1]!, rows[1]![j]!, rows[1]![j + 1]!]; ix.push(a2, c2, b2, b2, c2, e2); } for (const o of [0, Q]) for (let q = 0; q < Q; q++) { const r = (q + 1) % Q; const [a, b, c, e] = [last[2]![o + q]!, last[2]![o + r]!, rows[2]![o + q]!, rows[2]![o + r]!]; if (o) ix.push(a, c, b, b, c, e); else ix.push(a, b, c, b, e, c); } }
    last = rows;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('way', new THREE.Float32BufferAttribute(way, 4)); g.setIndex(ix); g.computeBoundingSphere();
  const li = lightsOf(id); const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...world, wide: { value: id === 'coral' ? 0.17 : id === 'raft' ? 0.13 : 0.2 }, tun: { value: d.tunnel ? new THREE.Vector2(d.tunnel[0] * L, d.tunnel[1] * L) : new THREE.Vector2(900, 901) }, step_: { value: li.length > 1 ? li[1]! - li[0]! : 1 }, off: { value: li[0] ?? 0 } } });
  return new THREE.Mesh(g, mat);
}
