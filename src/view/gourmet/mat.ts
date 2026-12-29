import * as THREE from 'three';
import { world } from '../material';

/** What food and plates are made of; the number travels in the alpha of each corner. */
export const FIN = { crumb: 0, moist: 1, gloss: 2, china: 3, gold: 4, jelly: 5, crust: 6, leaf: 7, glass: 8, pearl: 9, foam: 10, stone: 11, mirror: 12, cream: 13, steel: 14, grain: 15, starry: 16 } as const; export type Fin = keyof typeof FIN;

const vert = /* glsl */ `
attribute vec4 color; varying vec4 vCol; varying vec3 vN, vW, vP; varying float vF;
void main() { vCol = color; vF = floor(color.a * 255.0 + 0.5); vP = position * 1000.0; mat4 M = modelMatrix;
#ifdef USE_INSTANCING
  M = M * instanceMatrix;
#endif
  vec4 w = M * vec4(position, 1.0); vW = w.xyz; vN = mat3(M) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
/** Light as in a photograph of food: a big soft window behind on the left, a warm lamp on the right, and mirrored in everything wet. */
const frag = /* glsl */ `
#include <common>
uniform vec3 uAmbient; uniform float uTime, uNight; varying vec4 vCol; varying vec3 vN, vW, vP; varying float vF;
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
const mat3 TW = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
/** Bumps too small for the shape. */
vec3 rough(vec3 n, vec3 p, float k) { float a = n3(p); return normalize(n - k * vec3(n3(p + vec3(0.35, 0, 0)) - a, n3(p + vec3(0, 0.35, 0)) - a, n3(p + vec3(0, 0, 0.35)) - a)); }
vec3 env(vec3 r, float s) {
  vec3 c = mix(vec3(0.20, 0.15, 0.13), vec3(0.50, 0.45, 0.45), smoothstep(-0.5, 0.9, r.y)); vec3 L = normalize(vec3(-0.52, 0.66, -0.55)); vec3 T = normalize(cross(vec3(0, 1, 0), L)); vec3 B = cross(L, T); float e = mix(0.03, 0.42, s); float d = dot(r, L);
  float box = smoothstep(0.36 + e, 0.36 - e, abs(dot(r, T))) * smoothstep(0.24 + e, 0.24 - e, abs(dot(r, B))) * step(0.0, d); float bar = smoothstep(0.012 + e * 0.3, 0.012, abs(abs(dot(r, T)) - 0.12)) * box * (1.0 - s);
  c += box * vec3(1.0, 0.97, 0.92) * mix(1.7, 0.75, s) - bar * 0.5; vec3 l2 = normalize(vec3(0.75, 0.55, 0.36)); c += vec3(1.0, 0.80, 0.55) * smoothstep(0.965 - s * 0.35, 1.0, dot(r, l2)) * mix(1.2, 0.35, s); return c + vec3(0.9, 0.8, 0.75) * smoothstep(0.10, 0.0, abs(r.y - 0.10)) * 0.12 * (1.0 - s); }
void main() {
  int id = int(vF + 0.5); vec3 b = vCol.rgb; vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(cameraPosition - vW); float sp = 0.0, ro = 0.5, ss = 0.2, al = 1.0, f0 = 0.05; vec3 p = vP;
  if (id == 0) { float a = n3(p * 0.9) * 0.6 + n3(p * 2.3) * 0.4; b *= 0.74 + 0.5 * a; n = rough(n, p * 1.1, 1.1); sp = 0.10; ro = 0.8; }
  else if (id == 1) { b *= 0.95 + 0.10 * n3(p * 0.45); n = rough(n, p * 0.6, 0.14); sp = 0.75; ro = 0.22; ss = 0.6; }
  else if (id == 2) { sp = 1.0; ro = 0.03; ss = 0.75; }
  else if (id == 3) { sp = 0.85; ro = 0.05; ss = 0.15; }
  else if (id == 4) { n = rough(n, p * 0.55, 0.6); }
  else if (id == 5) { sp = 1.0; ro = 0.02; ss = 1.0; f0 = 0.07; float q = max(0.0, dot(n, v)); b = mix(b, b * b, 0.25 + 0.6 * q * q); }
  else if (id == 6) { vec3 q = TW * p; float a = n3(q * 0.26) * 0.4 + n3(TW * q * 0.55) * 0.35 + n3(p * 1.3) * 0.25; b = mix(b * 0.72, b * 1.16, smoothstep(0.25, 0.72, a)); n = rough(n, q * 0.8, 0.45); sp = 0.5; ro = 0.32; ss = 0.3; }
  else if (id == 7) { sp = 0.30; ro = 0.45; ss = 1.0; b *= 0.95 + 0.08 * n3(p * 0.7); }
  else if (id == 8) { sp = 1.0; ro = 0.02; ss = 1.0; f0 = 0.09; }
  else if (id == 9) { sp = 0.9; ro = 0.08; float q = max(0.0, dot(n, v)); b *= 0.94 + 0.075 * cos(6.283 * (q * 1.5 + vec3(0.0, 0.33, 0.67)) + p.x * 0.012); }
  else if (id == 10) { vec3 q = p * 0.62; float m = 9.0; vec3 i = floor(q); for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 g = i + vec3(x, y, z); vec3 o = g + vec3(h3(g), h3(g + 7.1), h3(g + 3.7)) - q; m = min(m, dot(o, o)); } m = sqrt(m); b *= 0.93 + 0.12 * smoothstep(0.55, 0.15, m); n = normalize(n + 0.4 * (smoothstep(0.2, 0.5, m) - 0.5) * vec3(0.6, 0.0, 0.8)); sp = 0.5; ro = 0.25; ss = 0.9; }
  else if (id == 11) { float a = n3(p * 0.9); b *= 0.97 + 0.05 * n3(p * vec3(0.05, 0.6, 0.05)); b = mix(b, b * 0.55, smoothstep(0.82, 0.88, a) * 0.55); sp = 0.35; ro = 0.35; }
  else if (id == 12) { vec3 q = p * 0.05; float a = n3(q + 2.6 * vec3(n3(q * 1.7), n3(q * 1.7 + 9.0), n3(q * 1.7 + 4.0))); float w = smoothstep(0.50, 0.56, a) * smoothstep(0.66, 0.60, a); b = mix(b, mix(b, vec3(1.0, 0.75, 0.86), 0.62), smoothstep(0.56, 0.72, a)); b = mix(b, vec3(1.0, 0.98, 0.99), w * 0.85); b = mix(b, vec3(1.0, 0.86, 0.5), step(0.86, n3(p * 1.7)) * smoothstep(0.35, 0.6, n3(p * 0.11)) * 0.9); sp = 1.0; ro = 0.02; ss = 0.5; }
  else if (id == 13) { sp = 0.42; ro = 0.30; ss = 0.85; }
  else if (id == 14) { n = rough(n, p * vec3(0.02, 0.9, 0.02), 0.05); }
  else if (id == 16) { vec3 q = p * 0.16; vec2 i = floor(q.xz); vec2 o = vec2(h3(vec3(i, 1.0)), h3(vec3(i, 5.0))) * 0.7 + 0.15; float r = length(fract(q.xz) - o); float k = h3(vec3(i, 9.0)); b = mix(b, vec3(1.0, 0.90, 0.68), step(0.80, k) * smoothstep(0.03 + 0.10 * (k - 0.8) * 5.0, 0.01, r)); sp = 0.85; ro = 0.05; ss = 0.15; }
  else if (id == 15) { b *= 0.90 + 0.2 * n3(p * vec3(0.16, 1.4, 1.4)); sp = 0.2; ro = 0.5; }
  vec3 amb = mix(vec3(1.0), uAmbient, 0.22); vec3 K = normalize(vec3(-0.46, 0.80, -0.38)); float nv = max(0.0, dot(n, v)); vec3 r = reflect(-v, n);
  if (id == 4 || id == 14) { vec3 e = env(r, id == 4 ? 0.14 : 0.12); gl_FragColor = vec4(b * (0.42 + e * (id == 4 ? 0.95 : 0.8)) * amb + pow(max(0.0, dot(r, K)), 26.0) * 0.35, 1.0); return; }
  float d = dot(n, K); float lit = smoothstep(-0.45 - ss * 0.4, 0.95, d); float fill = 0.5 + 0.5 * dot(n, normalize(vec3(0.35, 0.45, 0.82)));
  vec3 sh = mix(b * vec3(0.62, 0.54, 0.56), b * b * vec3(1.04, 0.9, 0.86) + b * 0.12, 0.35 + ss * 0.25); vec3 c = mix(sh, b * 1.06, clamp(lit * 0.72 + fill * 0.40, 0.0, 1.0));
  // Light coming through: leaves, jelly and sauce shine at the thin side turned away from it.
  if (ss > 0.7) { float th = pow(1.0 - nv, 1.5); float back = max(0.0, dot(-n, K)) * 0.6 + th * 0.5; c += b * (id == 5 || id == 8 ? 0.85 : id == 7 ? 0.42 : 0.24) * back; if (id == 5) c += vCol.rgb * 0.42 * pow(max(0.0, dot(normalize(refract(-v, n, 0.8) + n * 0.4), -K)), 2.0); }
  c *= amb * 0.95; float fr = f0 + (1.0 - f0) * pow(1.0 - nv, 5.0); vec3 e = env(r, ro) * mix(vec3(1.0), uAmbient, 0.2); float w = sp * (fr + (1.0 - ro) * 0.035); c = c * (1.0 - w * 0.6) + e * w * 1.25; c += smoothstep(1.05, 1.9, dot(e, vec3(0.34))) * sp * (1.0 - ro) * 0.42 + pow(max(0.0, dot(r, K)), mix(140.0, 12.0, ro)) * sp * mix(0.35, 0.10, ro);
  #ifdef CLEAR
  al = id == 8 ? clamp(0.16 + fr * 1.1 + smoothstep(1.0, 1.8, dot(e, vec3(0.34))) * 0.8, 0.0, 1.0) : 0.80;
  #endif
  gl_FragColor = vec4(c, al);
}`;
const make = (clear: boolean): THREE.ShaderMaterial => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uAmbient: world.uAmbient, uTime: world.uTime, uNight: world.uNight }, defines: clear ? { CLEAR: '' } : {}, side: THREE.DoubleSide, transparent: clear, depthWrite: !clear });
/** Food and plates, all in one go; and what one can see through: spun and blown sugar, jelly. Shared, never thrown away. */
export const gourmet = make(false); export const gourmetClear = make(true);
/** The soft shadow under things on a plate. */
export const gourmetShade = new THREE.ShaderMaterial({ vertexShader: 'attribute vec4 color; varying float vA; void main() { vA = color.a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float vA; void main() { gl_FragColor = vec4(0.16, 0.07, 0.09, vA * vA); }', transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
