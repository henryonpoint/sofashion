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
  /** Where the sun or moon glitters on water: pixel x, strength, height of the screen in pixels. */
  uGlint: { value: new THREE.Vector3(0, 0, 800) }, uGlintCol: { value: new THREE.Color() },
  /** How far lights behind windows are on, 0 to 1, and the colour of glass by day. */
  uNight: { value: 0 }, uGlassCol: { value: new THREE.Color('#bfe6ff') },
};

const vert = /* glsl */ `
#include <common>
attribute vec4 color;
varying vec4 vCol; varying vec3 vN; varying vec3 vW;
#ifdef TEX
varying vec2 vUv2;
uniform vec2 uRep;
#endif
#ifdef SWAY
uniform float uTime;
#endif
#ifdef CLOTH
varying vec3 vLP; varying vec3 vLN;
#endif
void main() {
  vCol = color;
  mat4 M = modelMatrix;
#ifdef USE_INSTANCING
  M = M * instanceMatrix;
#endif
  vec4 w = M * vec4(position, 1.0);
  vW = w.xyz;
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
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const frag = /* glsl */ `
#include <common>
uniform vec3 uAmbient, uShade, uSun;
uniform vec4 uLampPos[${MAX_LAMPS}];
uniform vec3 uLampCol[${MAX_LAMPS}];
uniform vec4 uHero;
uniform float uGlow, uAlpha, uNight, uTime;
uniform vec3 uGlassCol, uHazeCol, uHaze, uGlint, uGlintCol; uniform float uSnow;
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.0), f.x), f.y); }
varying vec4 vCol; varying vec3 vN; varying vec3 vW;
vec3 haze(vec3 c, float k) { return mix(c, uHazeCol, smoothstep(0.0, 1.0, (-vW.z - uHaze.x) / uHaze.y) * uHaze.z * k); }
#ifdef TEX
uniform sampler2D uMap; varying vec2 vUv2;
#endif
#ifdef CLOTH
uniform sampler2D uPatA, uPatB; uniform float uPatScale; uniform vec3 uPatColA, uPatColB; varying vec3 vLP; varying vec3 vLN;
#endif
#ifdef ROOM
uniform vec3 uRoom, uRoomAt;
#endif
void main() {
  if (uHero.w > 0.0 && vW.y > 0.55) {
    // A soft see-through opening around her, so a tree or lamp post never hides her.
    vec3 toHer = uHero.xyz - cameraPosition; float far = length(toHer); toHer /= far; vec3 f = vW - cameraPosition; float along = dot(f, toHer);
    if (along < far - 0.5) { vec3 o = f - toHer * along; o.y *= 0.55; float k = (1.0 - smoothstep(0.3, 0.62, length(o))) * uHero.w * smoothstep(0.5, 0.9, far - along) * 1.05;
      if (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) < k) discard; }
  }
  vec3 base = vCol.rgb;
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
  #ifdef PANE
  // Shop and house windows: sky by day with a soft slanted shine, warm lamplight by night. The painted colour tints the lamplight.
  float shine = smoothstep(0.42, 0.5, fract((vW.x + vW.y * 0.7) * 0.42)) * smoothstep(0.72, 0.64, fract((vW.x + vW.y * 0.7) * 0.42));
  gl_FragColor = vec4(haze(mix(uGlassCol + shine * 0.12, base * 1.02, uNight), 1.0 - uNight * 0.55), uAlpha); return;
  #endif
  #ifdef WATER
  float wv = sin(vW.x * 2.1 + uTime * 0.9 + sin(vW.z * 1.7 + uTime * 0.5) * 1.6) * sin(vW.z * 2.6 - uTime * 0.7 + sin(vW.x * 1.3) * 1.2);
  vec3 wc = (base + smoothstep(0.62, 0.8, wv) * 0.22) * uAmbient;
  // Foam along the rim (painted alpha), and a broken column of light under the sun or moon.
  float rim = vCol.a + sin(uTime * 0.8 + vW.x * 1.3 + vW.z) * 0.05 + (noise(vW.xz * 3.0 + uTime * 0.3) - 0.5) * 0.12;
  wc = mix(wc, vec3(1.0) * mix(vec3(1.0), uAmbient, 0.7), smoothstep(0.86, 0.9, rim) * 0.85 + smoothstep(0.7, 0.74, rim) * smoothstep(0.82, 0.78, rim) * 0.4);
  float gx = (gl_FragCoord.x - uGlint.x) / uGlint.z; float gn = noise(vec2(vW.x * 1.6, vW.z * 2.6 - uTime * 0.8)) * noise(vec2(vW.x * 3.1 + uTime * 0.4, vW.z * 5.0));
  wc += uGlintCol * uGlint.y * smoothstep(0.2, 0.34, gn * exp(-gx * gx * 60.0) + 0.06 * exp(-gx * gx * 30.0));
  gl_FragColor = vec4(haze(wc, 1.0), uAlpha); return;
  #endif
  #ifdef HALO
  gl_FragColor = vec4(base * uNight * uAlpha, 1.0); return;
  #endif
  if (uGlow > 0.5) { gl_FragColor = vec4(haze(mix(base, vec3(1.0), 0.18), 0.6), uAlpha); return; }
  vec3 n = normalize(vN);
  #ifdef BRICK
  // Courses of brick or stone, drawn from where the wall is.
  if (abs(n.y) < 0.5) { vec2 b = vec2(abs(n.x) > 0.7 ? vW.z : vW.x, vW.y) / vec2(0.34, 0.125); float row = floor(b.y); b.x += mod(row, 2.0) * 0.5; vec2 e = abs(fract(b) - 0.5); float id = hs(vec2(floor(b.x), row));
    base *= 1.0 - 0.075 * max(smoothstep(0.42, 0.47, e.x), smoothstep(0.36, 0.44, e.y)) + (id > 0.84 ? -0.045 : id < 0.1 ? 0.04 : 0.0); }
  #endif
  #ifdef OUT
  float snow = uSnow * smoothstep(0.5, 0.66, n.y + noise(vW.xz * 7.0) * 0.16); base = mix(base, vec3(0.97, 0.985, 1.0), snow);
  #endif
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
  lit *= mix(vec3(0.72, 0.66, 0.82), vec3(1.0), a);
  #endif
  vec3 glow = vec3(0.0);
  for (int i = 0; i < ${MAX_LAMPS}; i++) {
    vec3 d = uLampPos[i].xyz - vW;
    float q = clamp(1.0 - dot(d, d) / (uLampPos[i].w * uLampPos[i].w), 0.0, 1.0);
    glow += uLampCol[i] * q * q * (0.62 + 0.38 * dot(n, normalize(d)));
  }
  vec3 c = base * (lit + glow);
  #ifdef NEON
  c = mix(c, base * 1.1 + 0.1, smoothstep(0.1, 0.5, uNight));
  #endif
  gl_FragColor = vec4(haze(c, 1.0), uAlpha);
}`;

export interface ToyOptions { map?: THREE.Texture; rep?: [number, number]; room?: THREE.Vector3; /** The middle of that room. */ roomAt?: THREE.Vector3; cloth?: boolean; glow?: boolean; alpha?: number; double?: boolean; soft?: boolean; pane?: boolean; water?: boolean;
  /** Outdoors: gathers snow in winter. */ out?: boolean; brick?: boolean; /** Lit up at night only. */ neon?: boolean; /** Light that adds to what is behind it, at night. */ halo?: boolean; /** Leaves and flags in the breeze. */ sway?: boolean }

export function toyMaterial(o: ToyOptions = {}): THREE.ShaderMaterial {
  const uniforms: Record<string, THREE.IUniform> = { ...world, uGlow: { value: o.glow ? 1 : 0 }, uAlpha: { value: o.alpha ?? 1 } };
  const defines: Record<string, string> = {};
  if (o.map) { defines.TEX = ''; uniforms.uMap = { value: o.map }; uniforms.uRep = { value: new THREE.Vector2(...(o.rep ?? [1, 1])) }; }
  if (o.soft) defines.SOFT = '';
  if (o.pane) defines.PANE = '';
  if (o.water) defines.WATER = '';
  for (const k of ['out', 'brick', 'neon', 'halo', 'sway'] as const) if (o[k]) defines[k.toUpperCase()] = '';
  if (o.room) { defines.ROOM = ''; uniforms.uRoom = { value: o.room }; uniforms.uRoomAt = { value: o.roomAt ?? new THREE.Vector3() }; }
  if (o.cloth) {
    defines.CLOTH = '';
    uniforms.uPatScale = { value: 6.5 };
    uniforms.uPatA = { value: null }; uniforms.uPatB = { value: null };
    uniforms.uPatColA = { value: new THREE.Color() }; uniforms.uPatColB = { value: new THREE.Color() };
  }
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, uniforms, defines,
    transparent: (o.alpha ?? 1) < 1 || !!o.halo, depthWrite: (o.alpha ?? 1) >= 1 && !o.halo, blending: o.halo ? THREE.AdditiveBlending : THREE.NormalBlending, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export const toy = toyMaterial();
export const toyGlow = toyMaterial({ glow: true });
export const toyGlass = toyMaterial({ alpha: 0.38 });
export const toyPane = toyMaterial({ pane: true });
export const toyWater = toyMaterial({ water: true });
export const toyBrick = toyMaterial({ brick: true, out: true });
export const toyNeon = toyMaterial({ neon: true });
export const toyHalo = toyMaterial({ halo: true, alpha: 0.55 });
export const toySway = toyMaterial({ sway: true, out: true });
/** Everything built outdoors: the same look, plus snow. */
export const toyOut = toyMaterial({ out: true });

export interface SkyLook { top: string; mid: string; low: string; cloud: string; shade: string; sun: string; glint: number }
type Light = { ambient: string; shade: string; glass: string; night: number; sky: SkyLook };
const LIGHTS: Record<TimeOfDay, Light> = {
  day: { ambient: '#ffffff', shade: '#dbccf0', glass: '#bfe6ff', night: 0, sky: { top: '#5fb8f7', mid: '#a5dcff', low: '#e6f6ff', cloud: '#ffffff', shade: '#cfe3fa', sun: '#fff6cf', glint: 0.35 } },
  sunset: { ambient: '#ffdcd0', shade: '#d9a8d1', glass: '#ffc9a8', night: 0.55, sky: { top: '#7d78dc', mid: '#f59ac0', low: '#ffd3a1', cloud: '#ffd9c4', shade: '#e88fb8', sun: '#fff0b8', glint: 0.9 } },
  night: { ambient: '#8987c6', shade: '#a596dc', glass: '#2b2a5e', night: 1, sky: { top: '#171542', mid: '#342c78', low: '#7257ae', cloud: '#5b4fa0', shade: '#3d3580', sun: '#fdf6dc', glint: 0.5 } },
};
/** Change the time of day for everything at once. Returns the sky's colours. Indoors stays brighter at night. */
export function setLight(time: TimeOfDay, indoors: boolean): SkyLook {
  const l = LIGHTS[time]; const a = world.uAmbient.value.set(l.ambient);
  if (indoors) a.lerp(new THREE.Color('#fff1e6'), time === 'night' ? 0.62 : 0.7);
  world.uShade.value.set(l.shade); world.uGlassCol.value.set(l.glass); world.uNight.value = l.night; world.uHazeCol.value.set(l.sky.mid).lerp(new THREE.Color(l.sky.low), 0.3);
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
