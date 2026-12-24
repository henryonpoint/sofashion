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
uniform float uGlow, uAlpha, uNight, uTime;
uniform vec3 uGlassCol;
varying vec4 vCol; varying vec3 vN; varying vec3 vW;
#ifdef TEX
uniform sampler2D uMap; varying vec2 vUv2;
#endif
#ifdef CLOTH
uniform sampler2D uPatA, uPatB; uniform float uPatScale; uniform vec3 uPatColA, uPatColB; varying vec3 vLP; varying vec3 vLN;
#endif
#ifdef ROOM
uniform vec3 uRoom;
#endif
void main() {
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
  gl_FragColor = vec4(mix(uGlassCol + shine * 0.12, base * 1.02, uNight), uAlpha); return;
  #endif
  #ifdef WATER
  float wv = sin(vW.x * 2.1 + uTime * 0.9 + sin(vW.z * 1.7 + uTime * 0.5) * 1.6) * sin(vW.z * 2.6 - uTime * 0.7 + sin(vW.x * 1.3) * 1.2);
  gl_FragColor = vec4((base + smoothstep(0.62, 0.8, wv) * 0.22) * uAmbient, uAlpha); return;
  #endif
  if (uGlow > 0.5) { gl_FragColor = vec4(mix(base, vec3(1.0), 0.18) , uAlpha); return; }
  vec3 n = normalize(vN);
  float l = dot(n, uSun) * 0.5 + 0.5;
  #ifdef SOFT
  vec3 lit = mix(mix(vec3(1.0), uShade, 0.5) * vec3(1.02, 0.98, 0.98), vec3(1.0), smoothstep(0.2, 0.62, l)) * uAmbient;
  #else
  vec3 lit = mix(uShade, vec3(1.0), smoothstep(0.28, 0.72, l)) * uAmbient;
  #endif
  lit += max(0.0, n.y) * 0.05 * uAmbient;
  #ifdef ROOM
  // Painted soft corners.
  float ex = uRoom.x * 0.5 - abs(vW.x), ez = vW.z + uRoom.z * 0.5, ey = vW.y;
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
  gl_FragColor = vec4(c, uAlpha);
}`;

export interface ToyOptions { map?: THREE.Texture; rep?: [number, number]; room?: THREE.Vector3; cloth?: boolean; glow?: boolean; alpha?: number; double?: boolean; soft?: boolean; pane?: boolean; water?: boolean }

export function toyMaterial(o: ToyOptions = {}): THREE.ShaderMaterial {
  const uniforms: Record<string, THREE.IUniform> = { ...world, uGlow: { value: o.glow ? 1 : 0 }, uAlpha: { value: o.alpha ?? 1 } };
  const defines: Record<string, string> = {};
  if (o.map) { defines.TEX = ''; uniforms.uMap = { value: o.map }; uniforms.uRep = { value: new THREE.Vector2(...(o.rep ?? [1, 1])) }; }
  if (o.soft) defines.SOFT = '';
  if (o.pane) defines.PANE = '';
  if (o.water) defines.WATER = '';
  if (o.room) { defines.ROOM = ''; uniforms.uRoom = { value: o.room }; }
  if (o.cloth) {
    defines.CLOTH = '';
    uniforms.uPatScale = { value: 6.5 };
    uniforms.uPatA = { value: null }; uniforms.uPatB = { value: null };
    uniforms.uPatColA = { value: new THREE.Color() }; uniforms.uPatColB = { value: new THREE.Color() };
  }
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, uniforms, defines,
    transparent: (o.alpha ?? 1) < 1, depthWrite: (o.alpha ?? 1) >= 1, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export const toy = toyMaterial();
export const toyGlow = toyMaterial({ glow: true });
export const toyGlass = toyMaterial({ alpha: 0.38 });
export const toyPane = toyMaterial({ pane: true });
export const toyWater = toyMaterial({ water: true });

type Light = { ambient: string; shade: string; glass: string; night: number; sky: [string, string] };
const LIGHTS: Record<TimeOfDay, Light> = {
  day: { ambient: '#ffffff', shade: '#dbccf0', glass: '#bfe6ff', night: 0, sky: ['#8fd6ff', '#e9f7ff'] },
  sunset: { ambient: '#ffdcd0', shade: '#d9a8d1', glass: '#ffc9a8', night: 0.55, sky: ['#b58be0', '#ffc7a3'] },
  night: { ambient: '#7f7fbe', shade: '#a596dc', glass: '#2b2a5e', night: 1, sky: ['#1d1b4a', '#4b3f8f'] },
};
/** Change the time of day for everything at once. Returns the sky colours, top and bottom. Indoors stays brighter at night. */
export function setLight(time: TimeOfDay, indoors: boolean): [string, string] {
  const l = LIGHTS[time]; const a = world.uAmbient.value.set(l.ambient);
  if (indoors) a.lerp(new THREE.Color('#fff1e6'), time === 'night' ? 0.62 : 0.7);
  world.uShade.value.set(l.shade); world.uGlassCol.value.set(l.glass); world.uNight.value = l.night;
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
