import * as THREE from 'three';

export const MAX_LAMPS = 6;
/** Shared by every material, so changing the time of day changes everything at once. */
export const world = {
  uAmbient: { value: new THREE.Color(1, 1, 1) },
  uShade: { value: new THREE.Color(0.86, 0.8, 0.94) },
  uSun: { value: new THREE.Vector3(0.35, 0.75, 0.6).normalize() },
  uLampPos: { value: Array.from({ length: MAX_LAMPS }, () => new THREE.Vector4(0, -50, 0, 1)) },
  uLampCol: { value: Array.from({ length: MAX_LAMPS }, () => new THREE.Vector3()) },
  uTime: { value: 0 },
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
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = mat3(modelMatrix) * normal;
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
uniform float uGlow, uAlpha;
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

export interface ToyOptions { map?: THREE.Texture; rep?: [number, number]; room?: THREE.Vector3; cloth?: boolean; glow?: boolean; alpha?: number; double?: boolean; soft?: boolean }

export function toyMaterial(o: ToyOptions = {}): THREE.ShaderMaterial {
  const uniforms: Record<string, THREE.IUniform> = { ...world, uGlow: { value: o.glow ? 1 : 0 }, uAlpha: { value: o.alpha ?? 1 } };
  const defines: Record<string, string> = {};
  if (o.map) { defines.TEX = ''; uniforms.uMap = { value: o.map }; uniforms.uRep = { value: new THREE.Vector2(...(o.rep ?? [1, 1])) }; }
  if (o.soft) defines.SOFT = '';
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

/** Give a plain geometry a single flat colour so it works with the toy material. */
export function paint(g: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const c = new THREE.Color(hex);
  const n = g.attributes.position!.count;
  const a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = c.r * 255; a[i * 4 + 1] = c.g * 255; a[i * 4 + 2] = c.b * 255; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 4, true));
  return g;
}
