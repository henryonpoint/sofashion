import * as THREE from 'three';
import { world } from './material';

const vert = 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }';
const frag = /* glsl */ `
uniform vec3 near, deep, uAmbient, uHazeCol, uGlint, uGlintCol; uniform float uTime, edge, far, bend; varying vec3 w;
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.0), f.x), f.y); }
void main() {
  // Metres out from the line the water has reached; the line itself creeps up and down the sand.
  float shape = sin(w.x * 0.33) * 0.45 + sin(w.x * 0.85 + 1.0) * 0.2 + bend * (4.0 * sin(w.x * 0.026) + 2.0 * sin(w.x * 0.059 + 1.0)); float wash = sin(uTime * 0.55 + sin(w.x * 0.2) * 0.8); float d = edge + shape + wash * 0.32 - w.z + (noise(vec2(w.x * 2.2, uTime * 0.25)) - 0.5) * 0.24;
  if (d < 0.0) { float wet = edge + shape + 0.55 - w.z; float a = smoothstep(-0.25, 0.15, wet) * 0.2; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.42, 0.3, 0.36) * uAmbient, a); return; }
  float k = smoothstep(0.0, far, d); vec3 c = mix(near, deep, smoothstep(0.02, 0.42, k)); c = mix(vec3(1.0, 0.97, 0.88), c, smoothstep(-0.8, 2.2, d));
  // Long soft swells, then crests with foam rolling in.
  float squash = 1.0 + d * 0.09; float sw = noise(vec2(w.x * 0.35 / squash, d * 1.5 / squash + uTime * 0.35)); c += (smoothstep(0.55, 0.8, sw) - 0.35 * smoothstep(0.45, 0.2, sw)) * 0.07;
  float dash = noise(vec2(w.x * 0.9 / squash + 7.0, d * 5.0 / squash + uTime * 0.3)); c = mix(c, vec3(1.0), smoothstep(0.76, 0.8, dash) * 0.4 * smoothstep(1.5, 3.0, d));
  float roll = d + uTime * 0.42 + noise(vec2(w.x * 0.45, uTime * 0.12)) * 1.5; float crest = abs(fract(roll / 2.7) - 0.5) * 2.7; float near2 = smoothstep(7.0, 1.0, d) * smoothstep(0.2, 0.9, d);
  c = mix(c, vec3(1.0), (smoothstep(0.13, 0.08, crest) * smoothstep(0.38, 0.5, noise(vec2(w.x * 0.8, floor(roll / 2.7 + 0.5) * 3.0)))) * near2 * 0.85);
  float lace = noise(vec2(w.x * 4.0, d * 5.0 + uTime * 0.3)); c = mix(c, vec3(1.0), max(smoothstep(0.17, 0.12, d), smoothstep(0.75, 0.2, d) * smoothstep(0.52, 0.6, lace) * 0.8));
  c *= uAmbient;
  // Light from the sun or moon, broken into sparkles, wider as it comes closer.
  float gx = (gl_FragCoord.x - uGlint.x) / uGlint.z / (0.09 + 0.16 * (1.0 - k)); float sp = noise(vec2(w.x * 2.4 / squash, d * 7.0 / squash - uTime * 0.7)) * 0.65 + noise(vec2(w.x * 5.0 / squash + uTime * 0.5, d * 13.0 / squash)) * 0.45;
  float beam = exp(-gx * gx); c += uGlintCol * uGlint.y * mix(1.0, 0.22 + 0.78 * smoothstep(9.0, 34.0, 1.0 / gl_FragCoord.w), bend) * (beam * 0.28 + smoothstep(0.62, 0.74, sp + beam * 0.32 - 0.12) * beam * 0.75) * smoothstep(1.0, 4.0, d);
  c = mix(c, uHazeCol, smoothstep(0.45, 1.0, k) * (0.55 + 0.3 * bend));
  gl_FragColor = vec4(c, smoothstep(0.0, 0.06, d) * mix(0.72, 1.0 - 0.24 * bend * smoothstep(26.0, 8.0, d), smoothstep(0.2, 2.5, d)));
}`;
/** The sea: one flat sheet with a waterline that comes and goes, foam, swells and glitter. `edge` is the z of the beach, `far` how deep the picture goes. `bend`: 1 for a shore in long soft bays, up to six metres in and out. */
export function makeSea(edge: number, far: number, wide: number, near: string, deep: string, bend = 0): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const g = new THREE.PlaneGeometry(wide, far + 1.6 + bend * 6).rotateX(-Math.PI / 2).translate(0, 0.012, edge + 1.6 + bend * 6 - (far + 1.6 + bend * 6) / 2);
  const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, uniforms: { ...world, near: { value: new THREE.Color(near) }, deep: { value: new THREE.Color(deep) }, edge: { value: edge }, far: { value: far }, bend: { value: bend } } });
  const o = new THREE.Mesh(g, m); o.renderOrder = -3; o.frustumCulled = false; return o;
}
