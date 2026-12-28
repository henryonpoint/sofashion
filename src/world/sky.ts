import * as THREE from 'three';
import type { PlaceDef, TimeOfDay } from '../game/types';
import { world as light, type SkyLook } from '../view/material';

const frag = /* glsl */ `
uniform vec3 top, mid, low, cloud, shade, sunC; uniform vec2 sun; uniform float hor, t, slide, night, dusk, asp; uniform vec4 turn; uniform vec4 open; uniform vec3 hillA, hillB; varying vec2 v;
float h1(float n) { return fract(sin(n * 91.7) * 4375.5); }
float h2(float x, float n, float s) { float f = fract(x); f = f * f * (3.0 - 2.0 * f); float i = floor(x); return mix(h1(mod(i, n) + s), h1(mod(i + 1.0, n) + s), f); }
// One flat-bottomed heap of round puffs around the origin.
float puff(vec2 p, float s) { float d = 9.0; for (int i = 0; i < 5; i++) { float f = float(i); float r = 0.055 + 0.05 * h1(s + f * 3.1) * (1.0 - abs(f - 2.0) * 0.28); d = min(d, length(p - vec2((f - 2.0) * 0.068, r * 0.72)) - r); } return max(d, -p.y); }
void main() {
  vec2 p = vec2(v.x * asp * 0.5, (v.y - hor) * 0.5); float y = p.y;
  vec3 c = mix(low, mid, smoothstep(0.0, 0.2, y)); c = mix(c, top, smoothstep(0.14, 0.62, y));
  // Looking all around: turn is on, where the view points, and how wide it is. The sun and the clouds then stay where they are in the world.
  float w0 = 0.62; float az = 0.0; bool all = turn.x > 0.5; if (all) { az = turn.y - atan(v.x * asp * turn.z); az = mod(az + 3.14159 - turn.w, 6.28318) - 3.14159 + turn.w; float tilt = 1.0 / sqrt(1.0 + v.x * v.x * asp * asp * turn.z * turn.z); y = (v.y - hor) * turn.z * tilt * 1.18; p = vec2(az * 1.18, y); c = mix(low, mid, smoothstep(0.0, 0.2, y)); c = mix(c, top, smoothstep(0.14, 0.62, y)); }
  float d = length(p - sun);
  // Stars, a few of them twinkling.
  if (night > 0.6) { vec2 g = p * 26.0; vec2 i = floor(g); float r = h1(i.x + i.y * 57.0); if (r > 0.72) { vec2 o = vec2(h1(r * 7.0), h1(r * 13.0)) * 0.7 + 0.15; float s = length(fract(g) - o); c += vec3(1.0, 0.95, 0.85) * smoothstep(0.075 * r, 0.0, s) * smoothstep(0.02, 0.2, y) * (0.65 + 0.35 * sin(t * (1.0 + r * 2.0) + r * 40.0)); } }
  // The sun in the day, a big melting one at sunset, the moon at night.
  float R = mix(0.045, 0.115, dusk); R = mix(R, 0.05, step(0.6, night));
  c = mix(c, sunC, exp(-d * d / (R * R * 7.0)) * mix(0.45, 0.62, dusk)); c += vec3(0.25, 0.09, 0.02) * dusk * exp(-d * 3.4);
  if (dusk > 0.5) c = mix(c, vec3(1.0, 0.62, 0.55), 0.3 * smoothstep(0.02, 0.0, abs(fract(y * 9.0 + sin(p.x * 3.0 + t * 0.02) * 0.2) - 0.5) - 0.12 * exp(-y * 5.0)) * smoothstep(0.4, 0.05, y));
  float disc = smoothstep(R, R - 0.004, d); vec3 dc = mix(sunC, mix(vec3(1.0, 0.72, 0.5), vec3(1.0, 0.95, 0.7), smoothstep(-R, R, p.y - sun.y)), dusk);
  if (night > 0.6) { float cr = smoothstep(0.012, 0.009, length(p - sun - vec2(0.014, 0.012))) + smoothstep(0.009, 0.006, length(p - sun + vec2(0.017, 0.006))) + smoothstep(0.007, 0.004, length(p - sun - vec2(-0.004, -0.024))); dc -= cr * 0.09; }
  c = mix(c, dc, disc);
  // Two rows of clouds drifting at different speeds.
  for (int k = 0; k < 2; k++) {
    float f = float(k); float s = 1.5 - f * 0.55; float x = p.x * s + slide * (0.25 + f * 0.2) + t * (0.004 + f * 0.003) + f * 4.3; float w = w0; if (all) { float N = 8.0 + 3.0 * (1.0 - f); w = 1.18 * 6.28318 * s / N; x = p.x * s + t * (0.003 + f * 0.002) + f * 4.3; } float id = floor(x / w); if (all) id = mod(id, 8.0 + 3.0 * (1.0 - f)); float ix = floor(x / w); float a = h1(id + f * 17.0);
    vec2 q = vec2(x - (ix + 0.5) * w - (a - 0.5) * 0.16, y * s - (0.2 + f * 0.16 + a * 0.2)); if (a < 0.22) continue; float e = puff(q, id * 5.0 + f);
    float m = smoothstep(0.004, -0.004, e); c = mix(c, mix(shade, cloud, smoothstep(0.0, 0.085, q.y + e * 0.6)), m * mix(0.92, 0.55, step(0.6, night)) * (f > 0.5 ? 0.95 : 0.6));
  }
  if (all) {
    // Two rows of soft hills all the way round, except where the sea is (open: from, to).
    float u = (az + 3.14159) / 6.28318; float gap = smoothstep(open.x - 0.05, open.x + 0.05, u) * smoothstep(open.y + 0.05, open.y - 0.05, u); float up = 1.0 - gap;
    float r1 = (0.03 + 0.085 * h2(u * 22.0, 22.0, 3.0) + 0.02 * h2(u * 60.0, 60.0, 8.0)) * up; float r2 = (0.012 + 0.05 * h2(u * 34.0, 34.0, 21.0)) * up;
    c = mix(c, hillA, smoothstep(0.003, -0.003, y - r1) * step(0.001, r1)); c = mix(c, hillB, smoothstep(0.003, -0.003, y - r2) * step(0.001, r2)); c = mix(c, low, smoothstep(0.03, -0.004, y) * 0.65); if (y < 0.0) c = mix(low, c, 0.35);
  }
  gl_FragColor = vec4(c, 1.0);
}`;
/** For looking all around, set by the driving view: which way the camera looks (degrees), its tilt, and where the sun stands. `open`: where there is sea instead of hills, as parts of a full turn (0.25 is east, 0.5 north, 0.75 west). */
export const around: { on: boolean; yaw: number; pitch: number; sun: number; open: [number, number]; hills: [string, string] | null; /** The clouds have to meet somewhere: which way (degrees) the middle of the picture is, with the seam behind it. */ mid: number } = { on: false, yaw: 0, pitch: 0, sun: 40, open: [2, 2], hills: null, mid: 0 };
/** The sky behind everything outdoors: colour, clouds, sun or moon, stars. One draw that always fills the screen. */
export class Sky {
  private u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, cloud: { value: new THREE.Color() }, shade: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sun: { value: new THREE.Vector2(0.2, 0.3) }, hor: { value: 0 }, t: { value: 0 }, slide: { value: 0 }, night: { value: 0 }, dusk: { value: 0 }, asp: { value: 1 }, turn: { value: new THREE.Vector4() }, open: { value: new THREE.Vector4(2, 2, 0, 0) }, hillA: { value: new THREE.Color() }, hillB: { value: new THREE.Color() } };
  readonly mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, fragmentShader: frag, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,1.,1.); }', depthTest: false, depthWrite: false }));
  private far = 40; private at: [number, number] = [0.2, 0.34]; private p = new THREE.Vector3(); private size = new THREE.Vector2(); private glint = 0;
  constructor() { this.mesh.frustumCulled = false; this.mesh.renderOrder = -100; }
  set(s: SkyLook | null, time: TimeOfDay, def: PlaceDef['sky']): void {
    this.mesh.visible = !!s; light.uGlint.value.y = 0; if (!s) return; const u = this.u; this.far = def?.horizon ?? -34; this.at = def?.sun ?? [0.14, 0.42]; this.glint = s.glint;
    for (const k of ['top', 'mid', 'low', 'cloud', 'shade'] as const) u[k].value.set(s[k]); u.sunC.value.set(s.sun); u.night.value = time === 'night' ? 1 : 0; u.dusk.value = time === 'sunset' ? 1 : 0; light.uGlintCol.value.set(time === 'sunset' ? '#ffb27a' : time === 'night' ? '#cfc8ff' : '#ffffff');
  }
  update(cam: THREE.PerspectiveCamera, t: number, r: THREE.WebGLRenderer): void {
    if (!this.mesh.visible) return; const u = this.u; r.getDrawingBufferSize(this.size); u.asp.value = cam.aspect; u.t.value = t; u.slide.value = cam.position.x * 0.03; u.turn.value.x = around.on ? 1 : 0;
    if (around.on) {
      const D = Math.PI / 180; const T = Math.tan(cam.fov / 2 * D); const dusk = u.dusk.value > 0; u.hor.value = Math.tan(around.pitch * D) / T; const rel = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)); const mid = rel(around.mid * D); const sun = mid + rel(around.sun * D - mid);
      u.turn.value.set(1, rel(around.yaw * D), T, mid); u.sun.value.set(sun * 1.18, dusk ? 0.075 : 0.36); u.open.value.set(around.open[0], around.open[1], 0, 0); const low = u.low.value; u.hillA.value.set(around.hills?.[0] ?? '#a9d3c4').multiply(light.uAmbient.value).lerp(low, 0.55); u.hillB.value.set(around.hills?.[1] ?? '#8fcf9d').multiply(light.uAmbient.value).lerp(low, 0.4); light.uHazeCol.value.copy(low);
      const off = rel((around.yaw - around.sun) * D); light.uGlint.value.set((Math.abs(off) < 1.4 ? Math.tan(off) / T / cam.aspect / 2 + 0.5 : -9) * this.size.x, this.glint, this.size.y); return;
    }
    u.hor.value = this.p.set(cam.position.x, 0, this.far).project(cam).y;
    // The setting sun rests on the horizon; on a narrow screen it stays in view.
    const x = Math.max(-1, Math.min(1, this.at[0] / Math.max(0.01, cam.aspect * 0.4))) * cam.aspect * 0.4; const dusk = u.dusk.value > 0; u.sun.value.set(x, dusk ? 0.075 : Math.min(this.at[1], (1 - u.hor.value) * 0.5 - 0.09));
    light.uGlint.value.set((x / cam.aspect + 0.5) * this.size.x, this.glint, this.size.y);
  }
}
