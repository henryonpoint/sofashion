import * as THREE from 'three';
import type { TimeOfDay } from '../game/types';

export const MAX_LAMPS = 6;
/** Shared by every material, so changing the time of day changes everything at once. */
export const world = {
  uAmbient: { value: new THREE.Color(1, 1, 1) },
  uShade: { value: new THREE.Color(0.86, 0.8, 0.94) },
  uSun: { value: new THREE.Vector3(0.35, 0.75, 0.6).normalize() },
  uLampPos: { value: Array.from({ length: MAX_LAMPS }, () => new THREE.Vector4(0, -50, 0, 1)) },
  uLampCol: { value: Array.from({ length: MAX_LAMPS }, () => new THREE.Vector3()) },
  uTime: { value: 0 },
  /** The player's chest, and 1 to see through whatever stands between her and the camera (0 turns it off). */
  uHero: { value: new THREE.Vector4() },
  /** Snow on everything that faces up outdoors (0 or 1); distance haze: colour, then start, length and strength. */
  uSnow: { value: 0 }, uHazeCol: { value: new THREE.Color() }, uHaze: { value: new THREE.Vector3(0, 1, 0) },
  /** Haze all around a point (x, z) instead of behind the street, when z is 1: for driving. */ uRound: { value: new THREE.Vector3(0, 0, 0) },
  /** Where the sun or moon glitters on water: pixel x, strength, height of the screen in pixels. */
  uGlint: { value: new THREE.Vector3(0, 0, 800) }, uGlintCol: { value: new THREE.Color() },
  /** How far lights behind windows are on, 0 to 1, and the colour of glass by day. */
  uNight: { value: 0 }, uGlassCol: { value: new THREE.Color('#bfe6ff') },
};

/** The fabrics she designed, one on each layer. Filled by view/mine.ts. */
export const uMine: { value: THREE.DataArrayTexture | null } = { value: null };

const vert = /* glsl */ `
#include <common>
attribute vec4 color;
varying vec4 vCol; varying vec3 vN; varying vec3 vW;
#ifdef TEX
varying vec2 vUv2;
uniform vec2 uRep;
#endif
#if defined(SWAY) || defined(TOWN)
uniform float uTime;
#endif
#ifdef CLOTH
varying vec3 vLP; varying vec3 vLN;
#endif
#ifdef TOWN
varying float vKind; varying float vTint;
#endif
#ifdef FOLK
// People made for being seen from a car: their colors, and how they walk (when, how much, how fast).
attribute vec3 cTop; attribute vec3 cSkin; attribute vec3 cHair; attribute vec3 cLegs; attribute vec3 gait; uniform float uTime;
#endif
#ifdef MADE
varying vec3 vLP; varying vec3 vLN; varying vec4 vDye;
// Second color and size of a print (w is 1 when there is none). Where a vertex was on its own thing, and how far that is turned, plus 2 (w is 1 when nothing was merged).
attribute vec4 dye; attribute vec4 loc;
#endif
void main() {
  vCol = color;
  mat4 M = modelMatrix;
#ifdef USE_INSTANCING
  M = M * instanceMatrix;
#endif
  vec3 P = position;
  #ifdef FOLK
  float fk = floor(color.a * 255.0 + 0.5); float leg = floor(fk / 10.0); fk -= leg * 10.0; vCol = vec4(fk < 0.5 ? color.rgb : (fk < 1.5 ? cTop : fk < 2.5 ? cSkin : fk < 3.5 ? cHair : cLegs) * color.rgb, 0.0);
  float st = sin(uTime * gait.z + gait.x) * max(0.0, gait.y); if (leg > 0.5) { float s = mod(leg, 2.0) > 0.5 ? 1.0 : -1.0; float hip = leg < 2.5 ? 0.74 : leg < 4.5 ? 1.1 : 0.34; float q = s * st * (leg < 2.5 ? 0.62 : leg < 4.5 ? -0.55 : 0.6); if (leg > 4.5) q *= position.z > 0.0 ? 1.0 : -1.0; float zz = leg > 4.5 ? sign(position.z) * 0.2 : 0.0; if (leg > 2.5 && leg < 3.5 && gait.y < 0.0) q = -2.6 + sin(uTime * 9.0) * 0.3; vec3 r = P - vec3(0.0, hip, zz); P = vec3(P.x + (leg > 2.5 && leg < 3.5 && gait.y < 0.0 ? 0.12 : 0.0), hip + r.y * cos(q) - r.z * sin(q), zz + r.y * sin(q) + r.z * cos(q)); }
  P.y += abs(cos(uTime * gait.z + gait.x)) * max(0.0, gait.y) * 0.045;
  #endif
  vec4 w = M * vec4(P, 1.0);
  vW = w.xyz;
  #ifdef TOWN
  vKind = floor(color.a * 255.0 + 0.5); vTint = 0.5;
  #ifdef USE_INSTANCING
  vTint = fract(instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.73);
  #endif
  if (vKind > 3.5 && vKind < 4.5) { float sq = max(0.0, position.y - 0.3) * 0.02; w.x += sin(uTime * 1.3 + w.x * 0.7 + w.z * 0.9 + w.y * 0.4) * sq; w.z += sin(uTime * 1.1 + w.x * 0.9) * sq * 0.6; }
  #endif
  #ifdef SWAY
  float sw = max(0.0, w.y - 0.3) * 0.018; w.x += sin(uTime * 1.3 + w.x * 0.7 + w.z * 0.9 + w.y * 0.4) * sw; w.y += sin(uTime * 1.9 + w.x * 2.0) * sw * 0.3;
  #endif
  vN = mat3(M) * normal;
  #ifdef TEX
  vUv2 = uv * uRep;
  #endif
  #ifdef CLOTH
  vLP = position; vLN = normal;
  #endif
  #ifdef MADE
  vLP = position; vLN = normal; vDye = dye;
  if (loc.w > 1.5) { float t = (loc.w - 2.0) * 1.5707963; float tc = cos(t), ts = sin(t); vLP = loc.xyz / 4000.0; vLN = vec3(tc * normal.x - ts * normal.z, normal.y, ts * normal.x + tc * normal.z); }
  #endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const frag = /* glsl */ `
#include <common>
uniform vec3 uAmbient, uShade, uSun;
uniform vec4 uLampPos[${MAX_LAMPS}];
uniform vec3 uLampCol[${MAX_LAMPS}];
uniform vec4 uHero;
uniform float uGlow, uAlpha, uNight, uTime;
uniform vec3 uGlassCol, uHazeCol, uHaze, uRound, uGlint, uGlintCol; uniform float uSnow;
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.0), f.x), f.y); }
varying vec4 vCol; varying vec3 vN; varying vec3 vW;
vec3 haze(vec3 c, float k) { return mix(c, uHazeCol, smoothstep(0.0, 1.0, (mix(-vW.z, distance(vW.xz, uRound.xy), uRound.z) - uHaze.x) / uHaze.y) * uHaze.z * k); }
#ifdef TEX
uniform sampler2D uMap; varying vec2 vUv2;
#endif
#ifdef CLOTH
uniform sampler2D uPatA, uPatB; uniform float uPatScale; uniform vec3 uPatColA, uPatColB; varying vec3 vLP; varying vec3 vLN;
#endif
#ifdef ROOM
uniform vec3 uRoom, uRoomAt;
#endif
#ifdef TOWN
varying float vKind; varying float vTint;
#endif
#ifdef MADE
varying vec3 vLP; varying vec3 vLN; varying vec4 vDye; uniform sampler2DArray uMine;
float n3(vec3 p) { return (noise(p.xy + p.z * 7.3) + noise(p.yz + p.x * 5.1) + noise(p.zx + p.y * 6.7)) / 3.0; }
/** Fades a pattern out before it gets finer than the screen can show. */
float fine(vec2 q) { return 1.0 - smoothstep(0.25, 0.8, max(length(dFdx(q)), length(dFdy(q)))); }
/** A pointed leaf at o, turned by an, a long and b wide each way. */
float leaf(vec2 d, vec2 o, float an, float a, float b, float f) { vec2 e = d - o; float cc = cos(an), ss = sin(an); e = vec2(cc * e.x + ss * e.y, cc * e.y - ss * e.x); float g = abs(e.x) / b + e.y * e.y / (a * a) - 1.0; return 1.0 - smoothstep(-f / b, f / b, g); }
vec3 made(vec3 c, int id, vec3 p, vec3 n, out float sheen, out float shine) {
  sheen = 0.0; shine = 0.0; vec3 an = abs(n); vec2 q = an.y > 0.6 ? p.xz : an.x > an.z ? p.zy : p.xy; vec3 cream = vec3(1.0, 0.975, 0.93);
  if (vDye.a < 0.5) { cream = vDye.rgb; float k = vDye.a * 255.0; q /= k < 1.5 ? 0.6 : k > 2.5 ? 1.75 : 1.0; }
  if (id <= 3) { vec3 g = id == 1 ? p : id == 2 ? p.yzx : p.zxy; vec2 u = vec2(g.x * 1.3, (g.y + g.z * 0.83) * 9.0); float w = noise(u + noise(u * 0.4) * 2.2); float f = noise(vec2(g.x * 5.0, (g.y + g.z * 0.83) * 90.0)); float k = fine(vec2(g.x * 5.0, (g.y + g.z) * 60.0)); shine = 0.08; float pale = smoothstep(0.55, 0.88, dot(c, vec3(0.3, 0.59, 0.11))); return c * mix(1.0, 0.9 + 0.17 * w - 0.10 * smoothstep(0.62, 0.8, w) + (f - 0.5) * 0.13 * k, 1.0 - 0.68 * pale); }
  if (id == 4) { float w1 = n3(p * 1.5 + 3.0), w2 = n3(p * 4.2), w3 = n3(p * 11.0); float a = dot(p, vec3(2.0, 1.6, -3.1)) + w1 * 1.9 + w2 * 0.8 + w3 * 0.22; float b = dot(p, vec3(-3.2, 2.2, -2.4)) + w1 * 1.6 + w2 * 1.1;
    float v = abs(fract(a * 0.62) - 0.5), v2 = abs(fract(b * 0.5) - 0.5); float th = 0.35 + 0.65 * smoothstep(0.35, 0.65, w2); shine = 0.5;
    vec3 m = c * (0.975 + 0.05 * w1); m = mix(m, c * vec3(0.80, 0.785, 0.79), (1.0 - smoothstep(0.0, 0.13, v)) * 0.55 * th); return mix(m, c * vec3(0.52, 0.50, 0.52), (1.0 - smoothstep(0.0, 0.016 + 0.6 * fwidth(a) * 0.62, v)) * 0.6 * th + (1.0 - smoothstep(0.0, 0.012, v2)) * 0.22 * th); }
  if (id == 5) { float b = noise(vec2(q.x * 1.6, (an.y > 0.6 ? q.y : p.y) * 17.0)); float h = noise(vec2(q.x * 26.0, q.y * 74.0)); shine = 0.1; return c * (0.93 + 0.11 * b - 0.13 * smoothstep(0.72, 0.9, h) * fine(q * 74.0)); }
  if (id == 6) { float a = noise(q * 105.0 + noise(q * 40.0) * 2.4); float k = fine(q * 70.0); sheen = 0.12; return c * (1.0 + (a - 0.55) * 0.07 * k + (noise(q * 46.0) - 0.5) * 0.025); }
  if (id == 7) { vec2 w = sin(q * 330.0); float k = fine(q * 105.0); return c * (0.985 + (w.x * w.y * 0.025 * k) + (noise(vec2(q.x * 5.0, q.y * 120.0)) - 0.5) * 0.06 * fine(q * 60.0)); }
  if (id == 8) { sheen = 0.42; return c * (0.90 + 0.12 * noise(q * 5.0)); }
  if (id == 9) { vec2 u = q * 27.0; vec2 c2 = fract(u) - 0.5; float od = mod(floor(u.x) + floor(u.y), 2.0); float e = od > 0.5 ? abs(c2.x) : abs(c2.y); float k = fine(u); shine = 0.06; return c * mix(0.93, 1.05 - 0.42 * smoothstep(0.2, 0.5, e), k); }
  if (id == 10) { shine = 1.0; return c; }
  if (id == 11) { shine = 0.62; return c; }
  if (id == 12) { shine = 0.24; float a = noise(q * 60.0); return c * (0.95 + 0.09 * noise(q * 4.0) + (a - 0.5) * 0.07 * fine(q * 60.0)); }
  if (id == 13) { vec2 u = q / vec2(0.15, 0.075); u.x += mod(floor(u.y), 2.0) * 0.5; vec2 e = abs(fract(u) - 0.5); float g = max(smoothstep(0.45, 0.48, e.x), smoothstep(0.41, 0.46, e.y)); float k = fine(u * 4.0); shine = 0.45 * (1.0 - g); return c * (1.0 - 0.16 * g * k + (hs(floor(u)) - 0.5) * 0.07); }
  if (id == 14) { if (an.y > 0.6) return c; float u = q.x / 0.045; float k = fine(vec2(u, 0.0)); float a = abs(fract(u) - 0.5) * 2.0; return c * mix(0.93, 1.05 - 0.34 * a * a * a, k); }
  if (id == 15) { sheen = 0.24; return c * (0.985 + (noise(q * vec2(330.0, 210.0)) - 0.5) * 0.07 * fine(q * 150.0)); }
  if (id == 16) { float u = q.x / 0.11; float f = fwidth(u) + 0.02; float a = abs(fract(u) - 0.5); return mix(c, c * cream * 0.15 + cream * 0.85, smoothstep(0.25 - f, 0.25 + f, a)); }
  if (id == 17) { vec2 u = q / 0.12; vec2 f = fwidth(u) + 0.02; vec2 a = smoothstep(vec2(0.25) - f, vec2(0.25) + f, abs(fract(u) - 0.5)); return mix(c, cream, (a.x + a.y) * 0.46); }
  if (id == 18) { vec2 u = q / 0.17; u.x += mod(floor(u.y), 2.0) * 0.5; vec2 i = floor(u); vec2 d = fract(u) - 0.5 - (vec2(hs(i), hs(i + 7.0)) - 0.5) * 0.3; float r = length(d); float an2 = atan(d.y, d.x) + hs(i + 3.0) * 6.0; float pet = 0.2 + 0.07 * cos(an2 * 5.0); float f = fwidth(r) + 0.01; vec3 b = mix(c, cream, 0.86); b = mix(b, mix(c, vec3(0.42, 0.55, 0.38), 0.75), (1.0 - smoothstep(0.03, 0.05, abs(d.x + d.y * 0.6 - 0.1))) * step(r, 0.42) * 0.7); b = mix(b, c, 1.0 - smoothstep(pet - f, pet + f, r)); return mix(b, vec3(1.0, 0.86, 0.5), 1.0 - smoothstep(0.06 - f, 0.06 + f, r)); }
  if (id == 19) { vec2 u = q * 14.0; vec2 i = floor(u); float m = 9.0; vec2 best = vec2(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = g + vec2(hs(i + g), hs(i + g + 5.0)) * 0.7 - fract(u); float d = dot(o, o); if (d < m) { m = d; best = o; } } float r = sqrt(m) + (noise(u * 3.0) - 0.5) * 0.22; float k = fine(u * 2.0); vec3 b = mix(c * 0.82, vDye.a < 0.5 ? cream : vec3(0.16, 0.11, 0.09), smoothstep(0.2, 0.25, r) * step(-0.75, sin(atan(best.y, best.x) * 2.0 + hs(i) * 6.0))); return mix(c * 0.86, r < 0.4 ? b : c, k); }
  if (id == 20) { vec2 u = q / 0.3; vec2 f = fwidth(u) + 0.004; vec2 a = smoothstep(-f, f, abs(fract(u * 0.5) - 0.5) * 2.0 - 0.5); shine = 0.12; return mix(c, cream, abs(a.x - a.y)); }
  if (id == 21) { shine = 0.85; return c * 0.8; }
  if (id == 22) { vec2 u = q / 0.1; u.x += mod(floor(u.y), 2.0) * 0.5; float r = length(fract(u) - 0.5); float f = length(fwidth(q / 0.1)) * 0.6 + 0.01; return mix(c, cream, 1.0 - smoothstep(0.23 - f, 0.23 + f, r)); }
  if (id == 23) { vec2 u = q / 0.26; vec2 f = fwidth(u) + 0.01; vec2 e = fract(u); vec2 wide = smoothstep(vec2(0.0), f, e) * (1.0 - smoothstep(vec2(0.44), vec2(0.44) + f, e)); vec2 thin = smoothstep(vec2(0.68), vec2(0.68) + f, e) * (1.0 - smoothstep(vec2(0.745), vec2(0.745) + f, e)); vec3 b = mix(c, cream, (wide.x + wide.y) * 0.36); return mix(b, cream, max(thin.x, thin.y) * 0.75 * fine(u * 4.0)); }
  if (id == 24) { float w = q.x * 9.0 + (noise(q * vec2(3.0, 5.0)) - 0.5) * 3.4 + (noise(q * vec2(9.0, 14.0)) - 0.5) * 0.9; float a = abs(fract(w) - 0.5) * 2.0; float t = 0.44 + (noise(q * 7.0 + 9.0) - 0.5) * 0.36; float f = fwidth(q.x * 9.0) * 2.0 + 0.05; return mix(c, cream, smoothstep(t - f, t + f, a)); }
  if (id == 25) { float u = q.x / 0.3; float f = fwidth(u) + 0.008; float a = abs(fract(u) - 0.5); return mix(c, cream, smoothstep(0.25 - f, 0.25 + f, a)); }
  if (id == 26) { vec2 u = q / vec2(0.26, 0.36); u.y += mod(floor(u.x), 2.0) * 0.5; vec2 d = (fract(u) - 0.5) * vec2(0.72, 1.0); d.x = abs(d.x); float f = length(fwidth(q / 0.3)) * 0.7 + 0.008; float m = 0.0;
    m = max(m, leaf(d, vec2(0.0, 0.03), 0.0, 0.17, 0.075, f)); m = max(m, leaf(d, vec2(0.1, 0.05), -0.55, 0.13, 0.04, f)); m = max(m, leaf(d, vec2(0.15, -0.1), -1.1, 0.11, 0.04, f)); m = max(m, leaf(d, vec2(0.07, -0.17), -0.7, 0.1, 0.032, f)); m = max(m, leaf(d, vec2(0.0, 0.3), 0.0, 0.08, 0.035, f)); m = max(m, leaf(d, vec2(0.05, 0.25), -0.8, 0.07, 0.025, f)); m = max(m, leaf(d, vec2(0.0, -0.32), 0.0, 0.1, 0.022, f));
    m = min(m, 1.0 - (1.0 - smoothstep(0.02, 0.02 + f * 1.5, abs(length(d - vec2(0.0, 0.03)) - 0.045))) * 0.9); return mix(c, cream, m * mix(0.6, 1.0, fine(q * 12.0))); }
  if (id == 27) { vec2 u = q / 0.0135; vec2 i = floor(u); float th = mod(i.x + i.y, 4.0); float w = th < 1.5 ? step(mod(i.x, 8.0), 3.5) : step(mod(i.y, 8.0), 3.5); return mix(c, cream, mix(0.5, w, fine(u * 0.32))); }
  if (id == 28) { vec2 u = q / vec2(0.2, 0.14); vec2 i = floor(u), f = fract(u); vec2 near = vec2(0.0), to = vec2(9.0); float m = 9.0, e = 9.0; // round stones: the nearest middle, then how far to the edge
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 r = g + 0.1 + 0.8 * vec2(hs(i + g), hs(i + g + 5.0)) - f; float d = dot(r, r); if (d < m) { m = d; to = r; near = g; } }
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = near + vec2(float(x), float(y)); vec2 r = g + 0.1 + 0.8 * vec2(hs(i + g), hs(i + g + 5.0)) - f; vec2 d = r - to; if (dot(d, d) > 0.0001) e = min(e, dot(0.5 * (to + r), normalize(d))); }
    vec2 s = i + near; float w = length(fwidth(u)) * 0.6; vec3 b = c * mix(vec3(0.86, 0.9, 0.96), vec3(1.13, 1.0, 0.86), hs(s + 3.0)) * (0.76 + 0.42 * hs(s + 11.0)); b *= 0.84 + 0.2 * smoothstep(0.0, 0.3, e) - 0.12 * to.y + (noise(q * 70.0) - 0.5) * 0.12 * fine(q * 50.0); shine = 0.1; return mix(c * 0.52, b, smoothstep(0.035 - w, 0.06 + w, e)); }
  if (id >= 40 && id < 64) { vec4 t = texture(uMine, vec3(q.x / 0.42, 0.5 - q.y / 0.42, float(id - 40))); return mix(c, t.rgb, t.a); }
  return c;
}
#endif
/*CAR-HEAD*/
void main() {
#ifndef CAR
  if (uHero.w > 0.0 && vW.y > 1.45) {
    // A soft see-through opening around her, so a treetop never hides her. Outdoors only: counters and furniture stay solid.
    vec3 toHer = uHero.xyz - cameraPosition; float far = length(toHer); toHer /= far; vec3 f = vW - cameraPosition; float along = dot(f, toHer);
    if (along < far - 0.5) { vec3 o = f - toHer * along; o.y *= 0.55; float k = (1.0 - smoothstep(0.3, 0.62, length(o))) * uHero.w * smoothstep(0.5, 0.9, far - along) * 1.05;
      if (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) < k) discard; }
  }
#endif
  vec3 base = vCol.rgb; float al = uAlpha;
  #ifdef TEX
  vec4 tx = texture2D(uMap, vUv2);
  base *= tx.rgb;
  if (tx.a < 0.5) discard;
  #endif
  #ifdef CLOTH
  vec2 cuv = (abs(vLN.x) > 0.78 ? vec2(vLP.z, vLP.y) : vLP.xy) * uPatScale + 0.5;
  if (vCol.a > 0.75) base = mix(base, uPatColB, texture2D(uPatB, cuv).a);
  else if (vCol.a > 0.25) base = mix(base, uPatColA, texture2D(uPatA, cuv).a);
  #endif
  #ifdef TOWN
  // Everything along the roads is one mesh; a number on each corner says what it is made of (see KIND in world/drive/mesh.ts).
  int kd = int(vKind + 0.5); float farK = 1.0;
  #ifdef FAR
  farK = 0.55;
  #endif
  #ifdef USE_INSTANCING
  base *= mix(vec3(0.9, 0.95, 0.9), vec3(1.05, 1.03, 1.0), vTint);
  #endif
  if (kd == 1) { float sn = smoothstep(0.42, 0.5, fract((vW.x + vW.z + vW.y * 0.7) * 0.31)) * smoothstep(0.72, 0.64, fract((vW.x + vW.z + vW.y * 0.7) * 0.31)); float on = uNight * step(0.24, hs(floor(vec2(vW.x + vW.z * 1.7, vW.y) * 0.42)));
    vec3 gl = mix(uGlassCol * mix(0.86, 1.02, clamp(normalize(vN).y * 0.5 + 0.5 + (vW.y - 4.0) * 0.03, 0.0, 1.0)) + sn * 0.1, base * 1.02, on); gl_FragColor = vec4(haze(gl, farK * (1.0 - on * 0.5)), uAlpha); return; }
  if (kd == 2) { gl_FragColor = vec4(haze(mix(base, vec3(1.0), 0.12), 0.6 * farK), uAlpha); return; }
  if (kd == 6) { float g1 = noise(vW.xz * 0.11), g2 = noise(vW.xz * 0.9 + 7.0); base *= 0.955 + 0.075 * g1 + 0.028 * smoothstep(0.6, 0.72, g2) * smoothstep(60.0, 20.0, distance(vW.xz, uRound.xy)); }
  if (kd == 7) base *= 0.985 + 0.03 * noise(vW.xz * 0.6) - 0.02 * step(0.86, hs(floor(vW.xz * 9.0))) * smoothstep(24.0, 8.0, distance(vW.xz, uRound.xy));
  if (kd == 8) { vec2 b = vW.xz / 1.1; float od = mod(floor(b.x) + floor(b.y), 2.0); vec2 e = abs(fract(b) - 0.5); float k = smoothstep(46.0, 16.0, distance(vW.xz, uRound.xy)); base *= 1.0 - (0.075 * max(smoothstep(0.45, 0.48, e.x), smoothstep(0.45, 0.48, e.y)) - od * 0.022) * k; }
  if (kd == 9) { float e = abs(fract(vW.x * 0.5 + vW.z * 0.21) - 0.5); base *= 1.0 - 0.08 * smoothstep(0.44, 0.48, e) * smoothstep(60.0, 20.0, distance(vW.xz, uRound.xy)); }
  #endif
  #ifdef PANE
  // Shop and house windows: sky by day with a soft slanted shine, warm lamplight by night. The painted colour tints the lamplight.
  float shine = smoothstep(0.42, 0.5, fract((vW.x + vW.y * 0.7) * 0.42)) * smoothstep(0.72, 0.64, fract((vW.x + vW.y * 0.7) * 0.42));
  gl_FragColor = vec4(haze(mix(uGlassCol + shine * 0.12, base * 1.02, uNight), 1.0 - uNight * 0.55), uAlpha); return;
  #endif
  #ifdef WATER
  float wv = sin(vW.x * 2.1 + uTime * 0.9 + sin(vW.z * 1.7 + uTime * 0.5) * 1.6) * sin(vW.z * 2.6 - uTime * 0.7 + sin(vW.x * 1.3) * 1.2);
  vec3 wc = (base + smoothstep(0.62, 0.8, wv) * 0.22 * (1.0 - uRound.z * smoothstep(20.0, 60.0, distance(vW.xz, uRound.xy)))) * uAmbient;
  // Foam along the rim (painted alpha), and a broken column of light under the sun or moon.
  float rim = vCol.a + sin(uTime * 0.8 + vW.x * 1.3 + vW.z) * 0.05 + (noise(vW.xz * 3.0 + uTime * 0.3) - 0.5) * 0.12;
  wc = mix(wc, vec3(1.0) * mix(vec3(1.0), uAmbient, 0.7), smoothstep(0.86, 0.9, rim) * 0.85 + smoothstep(0.7, 0.74, rim) * smoothstep(0.82, 0.78, rim) * 0.4);
  float gx = (gl_FragCoord.x - uGlint.x) / uGlint.z; float gn = noise(vec2(vW.x * 1.6, vW.z * 2.6 - uTime * 0.8)) * noise(vec2(vW.x * 3.1 + uTime * 0.4, vW.z * 5.0));
  wc += uGlintCol * uGlint.y * smoothstep(0.2, 0.34, gn * exp(-gx * gx * 60.0) + 0.06 * exp(-gx * gx * 30.0));
  gl_FragColor = vec4(haze(wc, 1.0), uAlpha); return;
  #endif
  #ifdef HALO
  gl_FragColor = vec4(base * uNight * uAlpha * smoothstep(0.1, 1.0, 1.0 / gl_FragCoord.w), 1.0); return;  // gone when the camera flies through it
  #endif
  if (uGlow > 0.5) { gl_FragColor = vec4(haze(mix(base, vec3(1.0), 0.18), 0.6), uAlpha); return; }
  vec3 n = normalize(vN);
  #ifdef CAR
  if (!gl_FrontFacing) n = -n;
  #endif
  #if defined(BRICK) || defined(TOWN)
  // Courses of brick or stone, drawn from where the wall is.
  #ifdef TOWN
  if (kd == 5 && abs(n.y) < 0.5 && distance(vW.xz, uRound.xy) < 60.0) {
  #else
  if (abs(n.y) < 0.5) {
  #endif
    vec2 b = vec2(abs(n.x) > 0.7 ? vW.z : vW.x, vW.y) / vec2(0.34, 0.125); float row = floor(b.y); b.x += mod(row, 2.0) * 0.5; vec2 e = abs(fract(b) - 0.5); float id = hs(vec2(floor(b.x), row));
    base *= 1.0 - 0.075 * max(smoothstep(0.42, 0.47, e.x), smoothstep(0.36, 0.44, e.y)) + (id > 0.84 ? -0.045 : id < 0.1 ? 0.04 : 0.0); }
  #endif
  #ifdef OUT
  float snow = uSnow * smoothstep(0.5, 0.66, n.y + noise(vW.xz * 7.0) * 0.16);
  #ifdef TOWN
  if (kd > 5) snow = 0.0;
  #endif
  base = mix(base, vec3(0.97, 0.985, 1.0), snow);
  #endif
  #ifdef MADE
  float sheen = 0.0, shine = 0.0; int madeOf = int(vCol.a * 255.0 + 0.5); if (madeOf > 0) base = made(base, madeOf, vLP, normalize(vLN), sheen, shine);
  #endif
  /*CAR-BASE*/
  float l = dot(n, uSun) * 0.5 + 0.5;
  #ifdef SOFT
  vec3 lit = mix(mix(vec3(1.0), uShade, 0.5) * vec3(1.02, 0.98, 0.98), vec3(1.0), smoothstep(0.2, 0.62, l)) * uAmbient;
  #else
  vec3 lit = mix(uShade, vec3(1.0), smoothstep(0.28, 0.72, l)) * uAmbient;
  #endif
  lit += max(0.0, n.y) * 0.05 * uAmbient;
  #ifdef ROOM
  // Painted soft corners.
  float ex = uRoom.x * 0.5 - abs(vW.x - uRoomAt.x), ez = vW.z - uRoomAt.z + uRoom.z * 0.5, ey = vW.y;
  float a = 1.0;
  if (abs(n.y) > 0.5) a = smoothstep(-0.25, 0.75, ex) * smoothstep(-0.25, 0.85, ez);
  else if (abs(n.z) > 0.5) a = smoothstep(-0.25, 0.7, ex) * smoothstep(-0.35, 0.6, ey);
  else a = smoothstep(-0.25, 0.7, ez) * smoothstep(-0.35, 0.6, ey);
  lit *= mix(vec3(0.80, 0.735, 0.745), vec3(1.0), a);
  #endif
  vec3 glow = vec3(0.0);
  for (int i = 0; i < ${MAX_LAMPS}; i++) {
    vec3 d = uLampPos[i].xyz - vW;
    float q = clamp(1.0 - dot(d, d) / (uLampPos[i].w * uLampPos[i].w), 0.0, 1.0);
    glow += uLampCol[i] * q * q * (0.62 + 0.38 * dot(n, normalize(d)));
  }
  vec3 c = base * (lit + glow);
  #ifdef MADE
  if (sheen + shine > 0.0) {
    vec3 v = normalize(cameraPosition - vW); float rim = 1.0 - max(0.0, dot(n, v)); vec3 r = reflect(-v, n);
    // Cloth catches light at its edges; polished things mirror a painted room: a bright window up high, a warm floor below.
    c += (base * 0.55 + 0.2) * uAmbient * sheen * rim * rim; c *= 1.0 - sheen * 0.22 * (1.0 - rim);
    if (shine > 0.0) { float win = smoothstep(0.18, 0.3, r.y) * smoothstep(0.78, 0.66, r.y) * smoothstep(0.62, 0.5, abs(fract(r.x * 1.1 + 0.55) - 0.5) + 0.12); vec3 env = mix(vec3(0.50, 0.44, 0.45), vec3(1.0, 0.98, 0.96), smoothstep(-0.5, 0.7, r.y)); env = (env + win * 0.5) * mix(vec3(1.0), uAmbient, 0.75);
      if (madeOf == 10) c = base * mix(vec3(0.62), env, 0.7) * 1.5 * (1.0 - 0.42 * exp(-pow((r.y + 0.05) * 4.5, 2.0)) - 0.16 * smoothstep(0.55, 0.95, r.y)) + pow(max(0.0, dot(r, uSun)), 24.0) * 0.6; else c += env * shine * (0.05 + 0.34 * rim * rim * rim) + win * shine * 0.12; }
  }
  #endif
  /*CAR-LIGHT*/
  #ifdef NEON
  c = mix(c, base * 1.1 + 0.1, smoothstep(0.1, 0.5, uNight));
  #endif
  #ifdef TOWN
  if (kd == 3) c = mix(c, base * 1.1 + 0.1, smoothstep(0.1, 0.5, uNight));
  gl_FragColor = vec4(haze(c, farK), uAlpha); return;
  #endif
  gl_FragColor = vec4(haze(c, 1.0), al);
}`;

export interface ToyOptions { map?: THREE.Texture; rep?: [number, number]; room?: THREE.Vector3; /** The middle of that room. */ roomAt?: THREE.Vector3; cloth?: boolean; glow?: boolean; alpha?: number; double?: boolean; soft?: boolean; pane?: boolean; water?: boolean;
  /** Outdoors: gathers snow in winter. */ out?: boolean; brick?: boolean; /** Lit up at night only. */ neon?: boolean; /** Furniture: grain, veins, weave and shine, from the finish of each part. */ made?: boolean; /** Light that adds to what is behind it, at night. */ halo?: boolean; /** Leaves and flags in the breeze. */ sway?: boolean; /** Along the roads: a number in the alpha of each corner says what it is made of. */ town?: boolean; /** Landmarks: haze hides them less. */ far?: boolean; /** Small people on the sidewalks, all in one go. */ folk?: boolean;
  /** A car: its own paint shop, put into the ordinary shader at three places (see view/cars/shader.ts). */ car?: { head: string; base: string; light: string; u: Record<string, THREE.IUniform>; glass?: boolean } }

export function toyMaterial(o: ToyOptions = {}): THREE.ShaderMaterial {
  const uniforms: Record<string, THREE.IUniform> = { ...world, uGlow: { value: o.glow ? 1 : 0 }, uAlpha: { value: o.alpha ?? 1 } };
  const defines: Record<string, string> = {};
  if (o.map) { defines.TEX = ''; uniforms.uMap = { value: o.map }; uniforms.uRep = { value: new THREE.Vector2(...(o.rep ?? [1, 1])) }; }
  if (o.soft) defines.SOFT = '';
  if (o.pane) defines.PANE = '';
  if (o.water) defines.WATER = '';
  for (const k of ['out', 'brick', 'neon', 'halo', 'sway', 'made', 'town', 'far', 'folk'] as const) if (o[k]) defines[k.toUpperCase()] = '';
  if (o.room) { defines.ROOM = ''; uniforms.uRoom = { value: o.room }; uniforms.uRoomAt = { value: o.roomAt ?? new THREE.Vector3() }; }
  if (o.cloth) {
    defines.CLOTH = '';
    uniforms.uPatScale = { value: 6.5 };
    uniforms.uPatA = { value: null }; uniforms.uPatB = { value: null };
    uniforms.uPatColA = { value: new THREE.Color() }; uniforms.uPatColB = { value: new THREE.Color() };
  }
  if (o.made) uniforms.uMine = uMine;
  if (o.car) { defines.CAR = ''; if (o.car.glass) defines.CARGLASS = ''; Object.assign(uniforms, o.car.u); }
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: o.car ? frag.replace('/*CAR-HEAD*/', o.car.head).replace('/*CAR-BASE*/', o.car.base).replace('/*CAR-LIGHT*/', o.car.light) : frag, uniforms, defines,
    transparent: (o.alpha ?? 1) < 1 || !!o.halo, depthWrite: (o.alpha ?? 1) >= 1 && !o.halo, blending: o.halo ? THREE.AdditiveBlending : THREE.NormalBlending, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
  });
  if (o.made) Object.assign(mat.defaultAttributeValues, { dye: [0, 0, 0, 1], loc: [0, 0, 0, 1] }); return mat;
}

export const toy = toyMaterial();
/** Furniture that is made of something: see `f` on a part. */
export const toyMade = toyMaterial({ made: true });
export const toyGlow = toyMaterial({ glow: true });
export const toyGlass = toyMaterial({ alpha: 0.38 });
export const toyPane = toyMaterial({ pane: true });
export const toyWater = toyMaterial({ water: true });
export const toyBrick = toyMaterial({ brick: true, out: true });
export const toyNeon = toyMaterial({ neon: true });
export const toyHalo = toyMaterial({ halo: true, alpha: 0.55 });
export const toySway = toyMaterial({ sway: true, out: true });
/** Along the roads, landmarks seen from afar, and people on the sidewalks. */
export const toyTown = toyMaterial({ out: true, town: true });
export const toyFar = toyMaterial({ out: true, town: true, far: true, double: true });
export const toyFolk = toyMaterial({ folk: true });
/** Everything built outdoors: the same look, plus snow. */
export const toyOut = toyMaterial({ out: true });

export interface SkyLook { top: string; mid: string; low: string; cloud: string; shade: string; sun: string; glint: number }
type Light = { ambient: string; shade: string; glass: string; night: number; sky: SkyLook };
const LIGHTS: Record<TimeOfDay, Light> = {
  day: { ambient: '#ffffff', shade: '#dbccf0', glass: '#bfe6ff', night: 0, sky: { top: '#5fb8f7', mid: '#a5dcff', low: '#e6f6ff', cloud: '#ffffff', shade: '#cfe3fa', sun: '#fff6cf', glint: 0.35 } },
  sunset: { ambient: '#ffdcd0', shade: '#d9a8d1', glass: '#ffc9a8', night: 0.55, sky: { top: '#7d78dc', mid: '#f59ac0', low: '#ffd3a1', cloud: '#ffd9c4', shade: '#e88fb8', sun: '#fff0b8', glint: 0.9 } },
  night: { ambient: '#8987c6', shade: '#a596dc', glass: '#2b2a5e', night: 1, sky: { top: '#171542', mid: '#342c78', low: '#7257ae', cloud: '#5b4fa0', shade: '#3d3580', sun: '#fdf6dc', glint: 0.5 } },
};
/** Shadows indoors are warm, like lamplight on plaster. */
const WARM = new THREE.Color('#e3d2c8');
/** Evening indoors: dimmed and cozy, never purple, so the lamps have something to glow against. */
const EVENING = '#cdb3a6';
/** Change the time of day for everything at once. Returns the sky's colours. Indoors stays brighter at night. */
export function setLight(time: TimeOfDay, indoors: boolean): SkyLook {
  const l = LIGHTS[time]; const a = world.uAmbient.value.set(l.ambient);
  if (indoors) { if (time === 'night') a.set(EVENING); else a.lerp(new THREE.Color('#fff1e6'), 0.7); }
  world.uShade.value.set(l.shade); if (indoors) world.uShade.value.lerp(WARM, 0.75); world.uGlassCol.value.set(l.glass); world.uNight.value = l.night; world.uHazeCol.value.set(l.sky.mid).lerp(new THREE.Color(l.sky.low), 0.3);
  return l.sky;
}

/** Give a plain geometry a single flat colour so it works with the toy material. */
export function paint(g: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const c = new THREE.Color(hex);
  const n = g.attributes.position!.count;
  const a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = c.r * 255; a[i * 4 + 1] = c.g * 255; a[i * 4 + 2] = c.b * 255; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 4, true));
  return g;
}
