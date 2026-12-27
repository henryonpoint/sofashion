import * as THREE from 'three';
import { world as light } from '../../view/material';

const vert = 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);\n#ifdef OVER\n gl_Position.z=0.;\n#endif\n }';
const frag = /* glsl */ `
uniform vec3 uAmbient, uHazeCol, uGlint, uGlintCol, boat; uniform float uTime, uNight, near, far, clear; uniform vec4 lamps[8]; varying vec3 w;
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.0), f.x), f.y); }
void main() {
  float d = max(0.0, (near - w.z) / (near - far)); float t = uTime; vec2 q = w.xz;
  float r = noise(vec2(q.x * 0.55 + t * 0.12, q.y * 2.1 - t * 0.22)); float r2 = noise(vec2(q.x * 1.3 - t * 0.2, q.y * 5.2 + t * 0.35));
  // Green at our feet, the color of the sky further out, and the trees of the other bank upside down.
  vec3 c = mix(vec3(0.30, 0.62, 0.62), vec3(0.50, 0.78, 0.86), smoothstep(0.0, 0.75, d + (r - 0.5) * 0.35)); c = mix(c, uHazeCol, 0.22 + 0.42 * smoothstep(0.3, 0.55, uNight) * smoothstep(0.9, 0.6, uNight));
  float trees = smoothstep(0.62, 1.0, d + (r2 - 0.5) * 0.34 + (r - 0.5) * 0.3); c = mix(c, vec3(0.36, 0.56, 0.44), trees * 0.62); c = mix(c, vec3(0.92, 0.86, 0.72), smoothstep(0.93, 1.0, d + (r2 - 0.5) * 0.12) * 0.5);
  c += (smoothstep(0.6, 0.78, r) - 0.6 * smoothstep(0.42, 0.22, r)) * 0.075; float dash = smoothstep(0.76, 0.82, noise(vec2(q.x * 1.1 + t * 0.15, q.y * 6.0 - t * 0.5))); c += dash * 0.16;
  // Waves behind the boat.
  vec2 b = q - boat.xy; float back = -b.x; float v = abs(abs(b.y) - 0.42 - max(0.0, back) * 0.2); float foam = smoothstep(0.24 + back * 0.03, 0.05, v + (r2 - 0.5) * 0.22) * smoothstep(9.0, 1.0, back) * step(-2.3, back) + smoothstep(0.55, 0.1, abs(b.y) + (r2 - 0.5) * 0.6) * smoothstep(5.0, 2.0, back) * step(1.9, back) * 0.8; c = mix(c, vec3(1.0), clamp(foam, 0.0, 1.0) * boat.z * 0.8);
  c *= uAmbient; float a = clear;
  // Lamps along the bank and the lit tower fall into the water as broken gold.
  for (int i = 0; i < 8; i++) { vec4 l = lamps[i]; if (l.w <= 0.0) continue; float x = (q.x - l.x - (cameraPosition.x - l.x) * clamp((q.y - far) / (cameraPosition.z - far), 0.0, 1.0)) / (l.z * (0.6 + (1.0 - d) * 1.1)); float g = exp(-x * x) * smoothstep(1.0 - l.y, 1.0, d) * smoothstep(0.34, 0.62, r2 * 0.62 + r * 0.45); c += vec3(1.0, 0.62, 0.26) * g * l.w * uNight; }
  float gx = (gl_FragCoord.x - uGlint.x) / uGlint.z; c += uGlintCol * uGlint.y * exp(-gx * gx * 34.0) * smoothstep(0.6, 0.76, r2) * 0.75;
  gl_FragColor = vec4(c, min(1.0, a + foam * boat.z));
}`;
export type River = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
/** Slow green water between two stone banks. `lamps`: up to eight lights on the far bank: x, how far the light reaches (0 to 1), how wide, how bright. `clear`: below 1 a mirrored thing under it shows through. */
export function makeSeine(x0: number, x1: number, near: number, far: number, y: number, clear: number, lamps: [number, number, number, number][]): River {
  const g = new THREE.PlaneGeometry(x1 - x0, near - far).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (near + far) / 2);
  const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, uniforms: { ...light, near: { value: near }, far: { value: far }, clear: { value: clear }, boat: { value: new THREE.Vector3(0, -99, 0) }, lamps: { value: Array.from({ length: 8 }, (_, i) => new THREE.Vector4(...(lamps[i] ?? [0, 0, 1, 0]))) } } });
  const o = new THREE.Mesh(g, m); o.renderOrder = -3; o.frustumCulled = false; return o;
}
/** More of the same water over the near bank, for the view from the boat: it is drawn on top of whatever is there. */
export function wider(r: River, to: number): River {
  const near = r.material.uniforms.near as { value: number }; r.geometry.computeBoundingBox(); const b = r.geometry.boundingBox!; const g = new THREE.PlaneGeometry(b.max.x - b.min.x, to - near.value + 2, 40, 1).rotateX(-Math.PI / 2).translate((b.min.x + b.max.x) / 2, b.max.y, (to + near.value - 2) / 2);
  const m = r.material.clone(); m.uniforms = { ...r.material.uniforms }; m.defines = { OVER: '' }; m.depthTest = false; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -2.9; o.visible = false; return o;
}
