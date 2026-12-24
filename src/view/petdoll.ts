import * as THREE from 'three';
import { gunzipSync } from 'three/addons/libs/fflate.module.js';
import type { Part } from '../game/types';
import { KINDS, splitWear, type Coat, type Pet, type PetKind } from '../game/pets';
import { MAX_LAMPS, world } from './material';
import { buildParts } from './shapes';

export type PetPose = 'idle' | 'walk' | 'run' | 'sit' | 'lie' | 'sleep' | 'hop' | 'petted' | 'roll' | 'bow' | 'shake' | 'eat' | 'beg';
const NB = 20; const D = Math.PI / 180;
const [HIPS, BELLY, CHEST, NECK, HEAD, EARL, EARR, TAIL, T2, T3, T4, ARML, FOREL, ARMR, FORER, THL, SHL, THR, SHR, TONGUE] = Array.from({ length: NB }, (_, i) => i) as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];
const FUR = 0; const PLAIN = 1; const EAR = 7; const TAILFUR = 8;

/* ---------- Reading the sculpted file (see tools/pets.py) ---------- */
interface Piece { n: number; pos: Float32Array; nrm: Int8Array; bone: Uint8Array; wt: Uint8Array; paint: Uint8Array; info: Uint8Array; index: Uint16Array }
interface Model { bones: number[][]; eye: number[]; head: number[]; paw: number[]; parts: Record<string, Piece> }
type Head = { bones: number[][]; eye: number[]; head: number[]; paw: number[]; parts: Record<string, { at: number; n: number; t: number; lo: number[]; hi: number[] }> };
export function readPet(file: Uint8Array): Model {
  const b = gunzipSync(file); const len = new DataView(b.buffer, b.byteOffset).getUint32(0, true); const h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + len))) as Head; const parts: Model['parts'] = {};
  for (const [name, p] of Object.entries(h.parts)) {
    let o = 4 + len + p.at; const { n, t } = p; const take = (k: number): Uint8Array => { const s = b.subarray(o, o + k); o += k; return s; };
    // Numbers are stored high bytes first, then low bytes, each axis on its own, as differences.
    const pr = take(n * 6); const pos = new Float32Array(n * 3); for (let a = 0; a < 3; a++) { let v = 0; const lo = p.lo[a]!; const k = (p.hi[a]! - lo) / 65535; for (let i = 0; i < n; i++) { const j = a * n + i; v = (v + (pr[j]! << 8) + pr[n * 3 + j]!) & 65535; pos[i * 3 + a] = lo + v * k; } }
    const ir = take(t * 6); const index = new Uint16Array(t * 3); let top = -1; for (let i = 0; i < t * 3; i++) { const v = top + 1 - ((ir[i]! << 8) + ir[t * 3 + i]!); index[i] = v; if (v > top) top = v; }
    const nr = take(n * 3); const nrm = new Int8Array(n * 4); for (let a = 0; a < 3; a++) { let v = 0; for (let i = 0; i < n; i++) { v = ((v + nr[a * n + i]!) << 24) >> 24; nrm[i * 4 + a] = v; } }
    const mix = (k: number, w: number): Uint8Array => { const r = take(n * k); const out = new Uint8Array(n * w); for (let a = 0; a < k; a++) for (let i = 0; i < n; i++) out[i * w + a] = r[a * n + i]!; return out; };
    parts[name] = { n, pos, nrm, index, bone: mix(3, 4), wt: mix(2, 4), paint: mix(4, 4), info: mix(4, 4) };
  }
  return { ...h, parts };
}
const models = new Map<PetKind, Promise<Model>>();
const model = (k: PetKind): Promise<Model> => {
  let m = models.get(k);
  if (!m) { m = (async () => { for (let i = 0; ; i++) try { const r = await fetch(`./pets/${k}.bin`); if (!r.ok) throw new Error(`${r.status}`); return readPet(new Uint8Array(await r.arrayBuffer())); } catch (e) { if (i > 4) { models.delete(k); throw e; } await new Promise((f) => setTimeout(f, 400 * (i + 1))); } })(); models.set(k, m); }
  return m;
};

/* ---------- Fur, eyes and clothes are painted here ---------- */
const vert = /* glsl */ `
attribute vec4 aPaint; attribute vec4 aInfo; attribute vec4 aBone; attribute vec4 aWt;
uniform mat4 uBones[${NB}]; uniform float uFloor;
varying vec4 vPaint; varying vec4 vInfo; varying vec3 vR; varying vec3 vRN; varying vec3 vN; varying vec3 vW;
void main() {
  vPaint = aPaint; vInfo = aInfo; vR = position; vRN = normal;
  mat4 m = uBones[int(aBone.x + 0.5)] * (1.0 - aWt.x - aWt.y) + uBones[int(aBone.y + 0.5)] * aWt.x + uBones[int(aBone.z + 0.5)] * aWt.y;
  vec4 p = m * vec4(position, 1.0);
  p.y = max(p.y, uFloor); // Soft tummies flatten on the floor.
  vec4 w = modelMatrix * p; vW = w.xyz; vN = mat3(modelMatrix) * mat3(m) * normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const frag = /* glsl */ `
uniform vec3 uAmbient, uShade, uSun; uniform vec4 uLampPos[${MAX_LAMPS}]; uniform vec3 uLampCol[${MAX_LAMPS}];
uniform vec3 uA, uB, uC, uL, uEye, uNose, uCloth, uTrim, uCloth2, uTrim2, uHead, uHR, uEC, uER; uniform vec4 uK1, uK2, uK3, uK4, uPaw; uniform float uPatch2, uDog; uniform vec3 uLid; uniform vec2 uGaze;
varying vec4 vPaint; varying vec4 vInfo; varying vec3 vR; varying vec3 vRN; varying vec3 vN; varying vec3 vW;
float h1(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
#define S smoothstep
vec3 fur(vec3 p, vec3 n, float ear, float tail, float t) {
  // uK1: patches, seed, belly, muzzle. uK2: socks, blaze, stripe, points. uK3: saddle, mask, brow, ear colour. uK4.x: tail tip
  vec3 h = p - uHead; float body = 1.0 - max(ear, tail); float inH = body * S(1.32, 1.12, length(h / uHR) + max(0.0, -h.y - 0.075) * 8.0); inH = max(inH, body * S(0.05, 0.07, h.z) * S(-0.115, -0.095, h.y)); float ax = abs(p.x); float wob = (n3(p * 60.0) - 0.5);
  vec3 c = uA;
  float under = body * (1.0 - inH) * S(-0.1, -0.5, n.y) * S(0.07, 0.12, p.y);
  // Patches keep their edges soft and never match left to right.
  if (uK1.x > 0.0) { vec3 q = p * vec3(15.0, 14.0, 13.0) + uK1.y; float f = n3(q) * 0.72 + n3(q * 2.1) * 0.28; c = mix(c, uB, S(uK1.x - 0.02, uK1.x + 0.02, f)); if (uPatch2 > 0.0) { q = p * vec3(14.0, 15.0, 12.0) + uK1.y * 2.7 + 5.0; f = n3(q) * 0.72 + n3(q * 2.1) * 0.28; c = mix(c, uC, S(uPatch2 - 0.02, uPatch2 + 0.02, f)); } }
  if (uK3.x > 0.0) { // black and tan
    float up = p.y - (uDog > 0.5 ? 0.205 : 0.17) - S(0.02, 0.2, p.z) * 0.035 + wob * 0.03; float sad = body * (1.0 - inH) * S(-0.012, 0.022, up); float hd = inH * S(0.004, 0.030, h.y + 0.012 - S(0.05, 0.115, h.z) * 0.020 + wob * 0.012) ;
    float spot = S(0.0165, 0.0110, length((vec2(ax, h.y) - vec2(0.040, 0.058)) * vec2(0.8, 1.0))); hd *= (1.0 - spot * S(0.0, 0.02, h.z)) * S(0.052, 0.066, length(vec3(ax * 0.86, h.y + 0.050, (h.z - uHR.z) * 0.55))); c = mix(c, uB, max(max(sad, hd), max(tail * S(0.95, 0.8, t), ear)) * uK3.x); }
  if (uK2.z > 0.0) { // tabby
    float s = sin(p.z * 112.0 + 1.6 * sin(p.y * 26.0) + wob * 1.2); float side = S(0.105, 0.150, p.y) ; float b = body * (1.0 - inH) * S(0.15, 0.62, s) * side;
    float leg = body * (1.0 - inH) * S(0.35, 0.75, sin(p.y * 150.0 + wob * 2.0)) * S(0.125, 0.095, p.y) * S(0.030, 0.045, p.y); float spine = body * (1.0 - inH) * S(0.017, 0.010, ax) * S(0.2, 0.5, n.y);
    float brow = inH * S(0.40, 0.75, cos(p.x * 175.0 + wob)) * S(0.040, 0.052, h.y) * S(0.058, 0.048, ax) * S(-0.09, -0.05, h.z); float ck = inH * S(0.35, 0.75, sin((h.y + 0.25 * ax) * 170.0 + wob * 2.0)) * S(0.082, 0.098, ax) * S(0.045, 0.02, h.y) ;
    float tl = tail * S(0.1, 0.55, sin(t * 40.0 + 0.6)) ; float tp = tail * S(0.86, 0.90, t); c = mix(c, uC, min(1.0, max(max(max(b, leg), max(brow, ck)), max(max(tl, tp), spine))) * uK2.z * 0.92); }
  if (uK3.y > 0.0) { float side = p.x > 0.0 ? 1.0 : 0.72; float m = inH * S(0.062, 0.050, length(vec3(ax, h.y, h.z) - vec3(0.074, 0.030, 0.052)) * mix(1.2, 1.0, side) + wob * 0.008); c = mix(c, uB, m * (p.x > 0.0 || uDog > 0.5 ? 1.0 : 0.0) * uK3.y); }
  float k = 0.0;
  k = max(k, uK1.z * under); float chest = body * (1.0 - inH) * S(0.15, 0.6, n.z) * S(0.030, 0.055, p.z) * S(0.075, 0.050, ax + wob * 0.02); k = max(k, uK1.z * chest);
  k = max(k, uK1.w * inH * S(0.0, 0.016, 0.058 - length(vec3(ax * 0.86, h.y + 0.050, (h.z - uHR.z) * 0.55)) + wob * 0.006)); k = max(k, uK1.w * uK1.z * inH * S(-0.050, -0.068, h.y + wob * 0.01) * S(-0.03, 0.03, h.z));
  if (uK2.x > 0.0) k = max(k, body * S(uK2.x + 0.006, uK2.x - 0.006, p.y + wob * 0.012));
  if (uK2.y > 0.0) k = max(k, inH * S(0.0, 0.006, uK2.y * 0.026 * (1.0 - S(-0.02, 0.095, h.y) * 0.86) + S(0.0, -0.03, h.y) * 0.02 - ax + wob * 0.004) * S(0.0, 0.05, h.z) * S(0.090, 0.075, h.y));
  if (uK3.z > 0.0) { float br = length((vec2(ax, h.y) - vec2(0.044, 0.056)) * vec2(0.62, 1.0)); float cheek = S(0.004, -0.010, h.y - ax * 0.18 + 0.008); k = max(k, inH * max(S(0.0155, 0.0105, br), cheek) * S(-0.02, 0.03, h.z)); }
  k = max(k, uK4.x * tail * S(0.70, 0.76, t + wob * 0.05)); c = mix(c, uL, clamp(k, 0.0, 1.0));
  if (uK2.w > 0.0) { float m = max(max(ear, tail), max(body * (1.0 - inH) * S(0.085, 0.030, p.y), inH * S(0.078, 0.030, length(vec3(ax * 0.9, h.y + 0.022, (h.z - uHR.z) * 0.6))))); c = mix(c, uC, m * 0.86 * uK2.w); }
  if (uK3.w > 0.0) c = mix(c, uC, ear * uK3.w * S(0.0, 0.25, t));
  // A little paler underneath, a few fine hairs, and toes.
  c *= 1.0 + 0.05 * (n3(p * vec3(330.0, 330.0, 120.0)) - 0.5) + 0.05 * wob;
  float pz = p.z > 0.02 ? uPaw.y : uPaw.w; float px = p.z > 0.02 ? uPaw.x : uPaw.z; float dx = abs(ax - px); float toe = S(0.0022, 0.0010, abs(dx - 0.0095)) * S(0.0, 0.010, p.z - pz - 0.016) * S(0.036, 0.028, p.y) * S(0.004, 0.012, p.y); c *= 1.0 - 0.30 * toe * body;
  return c;
}
void main() {
  float kind = floor(vInfo.x + 0.5); float gloss = vInfo.w; vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); vec3 base; float shine = 0.0; float flat_ = 0.0; float hair = 0.0;
  if (kind < 0.5 || kind > 6.5) { base = fur(vR, normalize(vRN), kind == 7.0 ? 1.0 : 0.0, kind == 8.0 ? 1.0 : 0.0, vInfo.y); base = mix(base, vPaint.rgb * mix(vec3(1.0), uA, 0.35), vPaint.a); hair = 1.0;
    // Soft dark lids around the eyes.
    vec3 e = vec3(abs(vR.x), vR.yz) - uHead * vec3(1, 1, 1) - uEC; e /= uER; float r = length(vec2(dot(e, normalize(vec3(1.0, 0.0, -0.35))), e.y)) * 1.08; base = mix(base, base * vec3(0.42, 0.34, 0.40), (0.85 - 0.35 * uDog) * (1.0 - uLid.x) * S(1.10 - 0.03 * uDog, 1.02, r) * S(0.0, 0.01, vR.z - uHead.z - 0.03) * (kind < 0.5 ? 1.0 : 0.0)); }
  else if (kind < 1.5) { base = vPaint.rgb; }
  else if (kind < 2.5) {
    vec3 e = (vec3(abs(vR.x), vR.yz) - uHead - uEC) / uER; float sx = sign(vR.x); vec2 q = vec2(dot(e, normalize(vec3(1.0, 0.0, -0.35))), e.y) * 1.08; q.x *= sx; // flat across the front of the eye
    float ln = uLid.y > 0.5 ? 0.16 - 0.62 * q.x * q.x : -0.30 + 0.42 * q.x * q.x; float topL = mix(1.5, ln, uLid.x) - uLid.z * 0.45; float botL = mix(-1.6, ln, uLid.x);
    vec2 g = q - uGaze; float r = length(g); vec3 iris = mix(uEye * 1.18, uEye * 0.52, S(-0.55, 0.75, g.y)); iris *= 1.0 - 0.45 * S(0.58, 0.86, r); vec3 ink = vec3(0.13, 0.08, 0.13);
    float pup = uDog > 0.5 ? length(g / vec2(0.58, 0.62)) : length(g / vec2(0.44, 0.60)); vec3 c = mix(iris, ink, S(1.06, 0.92, pup)); c = mix(c, ink, S(0.84, 0.92, length(q)));
    c += uEye * 0.30 * S(0.30, 0.0, length(g - vec2(0.0, -0.52)) ) ; c = mix(c, vec3(1.0), S(0.235, 0.185, length((q - vec2(-0.27, 0.36)) * vec2(1.0, 0.86)))); c = mix(c, vec3(1.0), 0.85 * S(0.115, 0.075, length(q - vec2(0.27, -0.30))));
    c = mix(c, c * 0.72, S(0.30, 0.0, topL - q.y)); float open = S(-0.02, 0.02, topL - q.y) * S(-0.02, 0.02, q.y - botL); vec3 lid = fur(vR, vec3(0.0, 0.2, 1.0), 0.0, 0.0, 0.0) * 0.96;
    float lash = max(S(0.13, 0.05, abs(q.y - topL)), S(0.10, 0.04, abs(q.y - botL)) * S(0.3, 0.8, uLid.x)); lid = mix(lid, lid * vec3(0.30, 0.22, 0.28), lash * S(1.02, 0.80, abs(q.x))); base = mix(lid, c, open); flat_ = open * 0.72; gloss *= open; }
  else if (kind < 3.5) { base = uNose; }
  else if (kind < 4.5) {
    float line = fwidth(vInfo.z) + 0.02; float trim = S(0.5 + line, 0.5 - line, vInfo.z);
    if (vInfo.y > 0.95) { vec2 g = vec2(vR.x * 40.0, vR.y * 40.0); g.x += 0.5 * mod(floor(g.y), 2.0); trim = S(0.24, 0.18, length(fract(g) - 0.5)); } else if (vInfo.y > 0.01) { float st = abs(fract(vInfo.y * 7.4 + 0.15) - 0.5); trim = max(trim, S(0.17, 0.13, st)); }
    base = mix(vPaint.a > 0.5 ? uCloth2 : uCloth, vPaint.a > 0.5 ? uTrim2 : uTrim, trim) * (vInfo.y > 0.01 && vInfo.y < 0.95 ? 0.97 + 0.05 * sin(atan(vR.x, vR.y - uHead.y * 0.6) * 60.0) : 1.0); } else if (kind < 5.5) { base = vPaint.a > 0.5 ? uTrim2 : uTrim; } else base = vec3(1.0, 0.79, 0.33);
  float l = dot(n, uSun) * 0.5 + 0.5; vec3 lit = mix(mix(vec3(1.0), uShade, 0.62) * vec3(1.02, 0.97, 0.97), vec3(1.0), S(0.18, 0.66, l)) * uAmbient; lit += max(0.0, n.y) * 0.05 * uAmbient;
  lit *= mix(vec3(0.55, 0.42, 0.50), vec3(1.0), kind > 3.5 && kind < 4.5 ? 1.0 : vInfo.z); vec3 glow = vec3(0.0);
  for (int i = 0; i < ${MAX_LAMPS}; i++) { vec3 d = uLampPos[i].xyz - vW; float q = clamp(1.0 - dot(d, d) / (uLampPos[i].w * uLampPos[i].w), 0.0, 1.0); glow += uLampCol[i] * q * q * (0.62 + 0.38 * dot(n, normalize(d))); }
  lit = mix(lit, max(lit, uAmbient * 0.96), flat_); vec3 c = base * (lit + glow);
  float rim = pow(1.0 - max(0.0, dot(n, v)), 3.0); c += hair * rim * (0.10 + base * 0.22) * uAmbient * (0.4 + 0.6 * l); vec3 hv = normalize(uSun + v); c += gloss * pow(max(0.0, dot(n, hv)), 40.0) * 0.55 * uAmbient * (1.0 - flat_);
  gl_FragColor = vec4(c, 1.0);
}`;

/* ---------- Things worn on the head, made of simple shapes ---------- */
const headWear = (id: string, m: Model, kind: PetKind, cols: string[]): Part[] => {
  const [hx = 0, hy = 0, hz = 0, , ry = 0.1, rz = 0.1] = m.head; const [ex = 0, ey = 0, ez = 0, erx = 0.04, , erz = 0.03] = m.eye; const a = cols[0]!; const b = cols[1] ?? a; const top = hy + ry; const dog = kind === 'dog'; const z = hz + ez + erz * (dog ? 1.12 : 1.02); const r = erx * (dog ? 1.12 : 1.03);
  if (id === 'glasses') return [
    { s: 'torus', d: [r, 0.0046], p: [ex + 0.004, hy + ey, z], e: [0, 14, 0], c: a, mir: 'x' }, { s: 'tube', d: [0.0042], pts: [[-ex + r * 0.92, hy + ey + 0.008, z + 0.006], [0, hy + ey + 0.016, z + 0.014], [ex - r * 0.92, hy + ey + 0.008, z + 0.006]], c: a },
    { s: 'tube', d: [0.0038], pts: [[ex + r * 0.98, hy + ey + 0.006, z - 0.010], [hx + 0.123, hy + ey + 0.012, hz + 0.045], [0.121, hy + ey + 0.016, hz + 0.005]], c: a, mir: 'x' }];
  if (id === 'hat') return [
    { s: 'cone', d: [0.052, 0.125], p: [0, top - 0.010, hz], c: a }, ...[0.028, 0.062].map((y, i): Part => ({ s: 'torus', d: [0.0445 - i * 0.0145, 0.0052], p: [0, top - 0.010 + y, hz], e: [90, 0, 0], c: b })), { s: 'ball', d: [0.019], p: [0, top + 0.100, hz], c: b }, { s: 'torus', d: [0.052, 0.006], p: [0, top - 0.007, hz], e: [90, 0, 0], c: '#fffaf6' }];
  if (id === 'bow') return [{ s: 'flat', d: [0.098, 0.082, 0.024], shape: 'bow', p: [dog ? 0.056 : 0.044, top + (dog ? -0.004 : 0.002), hz + 0.046], e: [-14, 8, -14], c: a }, { s: 'ball', d: [0.0125, 0.0125, 0.011], p: [dog ? 0.063 : 0.049, top + (dog ? -0.019 : -0.011), hz + 0.052], c: b }];
  if (id === 'flowers') return [-62, -34, -6, 22, 50].flatMap((g, i): Part[] => { const q = (g + 6) * D; const x = Math.sin(q) * 0.094; const y = hy + Math.cos(q) * ry * 0.99 + 0.004; const zz = hz + rz * 0.34; const w = i % 2 ? b : a; return [{ s: 'flat', d: [0.046, 0.046, 0.013], shape: 'flower', p: [x, y, zz], e: [-38, g * 0.35, -g], c: w }, { s: 'ball', d: [0.0075], p: [x, y + 0.002, zz + 0.006], c: i % 2 ? '#ffb52e' : '#fff1b8' }, { s: 'ball', d: [0.013, 0.006, 0.009], p: [x * 1.12 + 0.016, y - 0.013, zz - 0.004], c: '#4fb879' }]; });
  return [];
};
function solid(parts: Part[], bone: number): Piece {
  const g = buildParts(parts, [], false).get('')!; const pos = g.attributes.position!; const nor = g.attributes.normal!; const col = g.attributes.color!; const n = pos.count;
  const out: Piece = { n, pos: new Float32Array(pos.array), nrm: new Int8Array(n * 4), bone: new Uint8Array(n * 4), wt: new Uint8Array(n * 4), paint: new Uint8Array(col.array as Uint8Array), info: new Uint8Array(n * 4), index: new Uint16Array(n) };
  for (let i = 0; i < n; i++) { for (let a = 0; a < 3; a++) out.nrm[i * 4 + a] = Math.round(nor.getComponent(i, a) * 127); out.bone[i * 4] = bone; out.paint[i * 4 + 3] = 255; out.info.set([PLAIN, 0, 255, 90], i * 4); out.index[i] = i; }
  g.dispose(); return out;
}

/* ---------- Poses: turns in degrees for each joint, [x, y, z]. x+ is nose down, foot back; y+ turns to her left ---------- */
interface Shape { b: Record<number, [number, number, number]>; lid?: number; happy?: number; tongue?: number; sink?: number; roll?: number; up?: number; wag?: number }
const both = (l: number, r: number, x: number, y = 0, z = 0): Shape['b'] => ({ [l]: [x, y, z], [r]: [x, -y, -z] });
const SIT: Shape = { b: { [HIPS]: [-50, 0, 0], [BELLY]: [4, 0, 0], [CHEST]: [10, 0, 0], [NECK]: [16, 0, 0], [HEAD]: [18, 0, 0], ...both(ARML, ARMR, 35, 0, 2), ...both(THL, THR, -26, 16, 4), ...both(SHL, SHR, -8), [TAIL]: [6, 26, 0], [T2]: [-14, 34, 0], [T3]: [-10, 36, 0], [T4]: [0, 34, 0] }, sink: 0.006, wag: 1 };
const LIE: Shape = { b: { [HIPS]: [4, 0, 0], [CHEST]: [-8, 0, 0], [NECK]: [2, 0, 0], [HEAD]: [2, 0, 0], ...both(ARML, ARMR, -72, 4, 0), ...both(FOREL, FORER, -6), ...both(THL, THR, -66, 20, 6), ...both(SHL, SHR, -14), [TAIL]: [-56, 26, 0], [T2]: [-24, 34, 0], [T3]: [-8, 34, 0], [T4]: [0, 30, 0] }, sink: 0.012, wag: 0.5 };
const POSES: Record<PetPose, Shape> = {
  idle: { b: {}, wag: 1 }, walk: { b: {}, wag: 1 }, run: { b: { [NECK]: [10, 0, 0], [HEAD]: [-6, 0, 0], [TAIL]: [-18, 0, 0] }, wag: 0.5 }, sit: SIT, lie: LIE,
  sleep: { b: { [HIPS]: [2, -58, 0], [BELLY]: [0, 38, 0], [CHEST]: [-4, 42, 0], [NECK]: [48, 34, 0], [HEAD]: [-4, 40, 10], [ARML]: [-62, 30, 0], [ARMR]: [-74, 40, 0], ...both(FOREL, FORER, -22), [THL]: [-66, 8, 0], [THR]: [-70, 26, 0], ...both(SHL, SHR, -14), [TAIL]: [-66, -34, 0], [T2]: [-22, -46, 0], [T3]: [-4, -50, 0], [T4]: [0, -44, 0], ...both(EARL, EARR, 0, 0, -8) }, lid: 1, sink: 0.016, wag: 0 },
  hop: { b: { [HIPS]: [-14, 0, 0], [CHEST]: [-6, 0, 0], [HEAD]: [4, 0, 0], ...both(ARML, ARMR, -34), ...both(FOREL, FORER, 46), ...both(THL, THR, 34), [TAIL]: [16, 0, 0] }, lid: 1, happy: 1, tongue: 1, wag: 1.4 },
  petted: { b: { ...SIT.b, [NECK]: [2, 0, 0], [HEAD]: [2, 0, 0] }, lid: 1, happy: 1, tongue: 1, sink: 0.006, wag: 1 },
  roll: { b: { [HIPS]: [6, 0, 0], [BELLY]: [4, 0, 0], [CHEST]: [6, 0, 0], [NECK]: [-6, 0, 0], [HEAD]: [-18, 0, 0], ...both(ARML, ARMR, 12, 0, 14), ...both(FOREL, FORER, 74), ...both(THL, THR, -34, 0, 22), ...both(SHL, SHR, 34), [TAIL]: [-30, 0, 0] }, roll: 168, lid: 1, happy: 1, tongue: 1, sink: 0.010, wag: 1 },
  bow: { b: { [HIPS]: [24, 0, 0], [BELLY]: [4, 0, 0], [CHEST]: [2, 0, 0], [NECK]: [-24, 0, 0], [HEAD]: [-12, 0, 0], ...both(ARML, ARMR, -88, 4, 0), ...both(FOREL, FORER, -4), ...both(THL, THR, -24), [TAIL]: [16, 0, 0] }, tongue: 1, sink: 0.004, wag: 1.6 },
  shake: { b: { [NECK]: [10, 0, 0], [HEAD]: [6, 0, 0], ...both(ARML, ARMR, 0, 0, 6), ...both(THL, THR, 0, 0, 6) }, lid: 1, wag: 0 },
  eat: { b: { [CHEST]: [10, 0, 0], [NECK]: [44, 0, 0], [HEAD]: [22, 0, 0], ...both(ARML, ARMR, -6, 0, 5) }, wag: 1.2 },
  beg: { b: { [HIPS]: [-66, 0, 0], [BELLY]: [2, 0, 0], [CHEST]: [2, 0, 0], [NECK]: [26, 0, 0], [HEAD]: [24, 0, 0], ...both(ARML, ARMR, 6, 0, 0), ...both(FOREL, FORER, 72), ...both(THL, THR, -14, 16, 4), ...both(SHL, SHR, -8), [TAIL]: [16, 0, 0] }, sink: 0.004, tongue: 1, wag: 1.4 },
};
const near = (a: number, b: number, k: number): number => a + (b - a) * k;
const col = (h: string | undefined, or: string): THREE.Color => new THREE.Color(h ?? or);

/** One cat or dog in a single draw. Origin on the floor under the middle, facing +z, about half a metre tall. */
export class PetDoll {
  readonly group = new THREE.Group();
  pose: PetPose = 'idle'; speed = 0;
  /** Head tilt in degrees, extra wagging, and closed happy eyes for a moment. */
  tilt = 0; joy = 0;
  private mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private bones = Array.from({ length: NB }, () => new THREE.Matrix4()); private now = new Float32Array(NB * 3); private piv: THREE.Vector3[] = []; private par: number[] = []; private probe: { p: THREE.Vector3; b: number[]; w: number[] }[] = [];
  private s = { lid: 0, happy: 0, tongue: 0, sink: 0, roll: 0, wag: 1, walk: 0, run: 0, floor: 0, ty: 0, tx: 0, tilt: 0 }; private phase = 0; private blink = 2; private seed = Math.random() * 100; private ear = [0, 0]; private earT = 1.5; private look: THREE.Vector3 | null = null; private first = true; private poseT = 0; private last: PetPose = 'idle'; private key = ''; private turn = 0;
  readonly height: number;
  static async make(pet: Pick<Pet, 'kind' | 'col' | 'ear' | 'tail' | 'wear'>): Promise<PetDoll> { return new PetDoll(await model(pet.kind), pet); }
  private constructor(private m: Model, pet: Pick<Pet, 'kind' | 'col' | 'ear' | 'tail' | 'wear'>) {
    this.height = pet.kind === 'cat' ? 0.45 : 0.52; const u: Record<string, THREE.IUniform> = { ...world, uBones: { value: this.bones }, uFloor: { value: 0 }, uLid: { value: new THREE.Vector3() }, uGaze: { value: new THREE.Vector2() }, uPatch2: { value: 0 }, uDog: { value: pet.kind === 'dog' ? 1 : 0 },
      uHead: { value: new THREE.Vector3(...m.head.slice(0, 3)) }, uHR: { value: new THREE.Vector3(...m.head.slice(3)) }, uEC: { value: new THREE.Vector3(...m.eye.slice(0, 3)) }, uER: { value: new THREE.Vector3(...m.eye.slice(3)) }, uPaw: { value: new THREE.Vector4(...m.paw.slice(0, 4)) } };
    for (const k of ['uA', 'uB', 'uC', 'uL', 'uEye', 'uNose', 'uCloth', 'uTrim', 'uCloth2', 'uTrim2']) u[k] = { value: new THREE.Color() }; for (const k of ['uK1', 'uK2', 'uK3', 'uK4']) u[k] = { value: new THREE.Vector4() };
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u })); this.mesh.frustumCulled = false; this.group.add(this.mesh);
    m.bones.forEach(([p = -1, x = 0, y = 0, z = 0]) => { this.par.push(p); this.piv.push(new THREE.Vector3(x, y, z)); });
    const b = m.parts.body!; for (let i = 0; i < b.n; i += 7) { const w1 = b.wt[i * 4]! / 255; const w2 = b.wt[i * 4 + 1]! / 255; this.probe.push({ p: new THREE.Vector3().fromArray(b.pos, i * 3), b: [b.bone[i * 4]!, b.bone[i * 4 + 1]!, b.bone[i * 4 + 2]!], w: [1 - w1 - w2, w1, w2] }); }
    this.dress(pet); this.update(0, 0);
  }
  /** Coat, ears, tail and clothes. Cheap when nothing changed. */
  dress(pet: Pick<Pet, 'kind' | 'col' | 'ear' | 'tail' | 'wear'>): void {
    const key = [pet.col, pet.ear, pet.tail, ...pet.wear].join(); if (key === this.key) return; this.key = key;
    const P = this.m.parts; const list: [Piece, number][] = [[P.body!, FUR], [P[`ears${pet.ear}`] ?? P.ears0!, EAR], [P[`tail${pet.tail}`] ?? P.tail0!, TAILFUR], [P.face!, -1]]; if (P.tongue) list.push([P.tongue, -1]);
    const U = this.mesh.material.uniforms; let k = 0;
    // Clothes that hug the body share two pairs of colours in the painter: something at the neck, and something on the body.
    for (const x of pet.wear) { const [w, c] = splitWear(x) ?? []; if (!w) continue; const cols = w.cols[c!]!; const g = P[w.id]; if (!g) { list.push([solid(headWear(w.id, this.m, pet.kind, cols), HEAD), -1]); continue; } U[k ? 'uCloth2' : 'uCloth']!.value.set(cols[0]); U[k ? 'uTrim2' : 'uTrim']!.value.set(cols[1] ?? cols[0]); list.push([k ? { ...g, paint: new Uint8Array(g.n * 4).fill(255) } : g, -1]); k++; }
    const n = list.reduce((a, [p]) => a + p.n, 0); const t = list.reduce((a, [p]) => a + p.index.length, 0); const pos = new Float32Array(n * 3); const nrm = new Int8Array(n * 4); const bone = new Uint8Array(n * 4); const wt = new Uint8Array(n * 4); const paint = new Uint8Array(n * 4); const info = new Float32Array(n * 4); const index = new Uint16Array(t); let o = 0; let q = 0;
    for (const [p, kind] of list) { pos.set(p.pos, o * 3); nrm.set(p.nrm, o * 4); bone.set(p.bone, o * 4); wt.set(p.wt, o * 4); paint.set(p.paint, o * 4); for (let i = 0; i < p.n; i++) { const j = (o + i) * 4; info[j] = kind < 0 ? p.info[i * 4]! : kind; for (let a = 1; a < 4; a++) info[j + a] = p.info[i * 4 + a]! / 255; } for (let i = 0; i < p.index.length; i++) index[q++] = p.index[i]! + o; o += p.n; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); g.setAttribute('aBone', new THREE.BufferAttribute(bone, 4)); g.setAttribute('aWt', new THREE.BufferAttribute(wt, 4, true)); g.setAttribute('aPaint', new THREE.BufferAttribute(paint, 4, true)); g.setAttribute('aInfo', new THREE.BufferAttribute(info, 4)); g.setIndex(new THREE.BufferAttribute(index, 1));
    this.mesh.geometry.dispose(); this.mesh.geometry = g;
    const c: Coat = KINDS[pet.kind].coats[pet.col] ?? KINDS[pet.kind].coats[0]!; U.uA!.value.copy(col(c.a, '#fff')); U.uB!.value.copy(col(c.b, c.a)); U.uC!.value.copy(col(c.c, c.a)); U.uL!.value.copy(col(c.light, c.a)); U.uEye!.value.copy(col(c.eye, '#7a5')); U.uNose!.value.copy(col(c.nose, '#f99')); U.uPatch2!.value = c.patch?.[1] ?? 0;
    U.uK1!.value.set(c.patch?.[0] ?? 0, c.seed ?? 0, c.belly ?? 0, c.muzzle ?? 0); U.uK2!.value.set(c.socks ?? 0, c.blaze ?? 0, c.stripe ?? 0, c.points ?? 0); U.uK3!.value.set(c.saddle ?? 0, c.mask ?? 0, c.brow ?? 0, c.earc ?? 0); U.uK4!.value.set(c.tip ?? 0, 0, 0, 0);
  }
  /** Look at a point in the world, or null to look ahead. */
  lookAt(p: THREE.Vector3 | null): void { this.look = p; }
  /** Take the pose at once instead of easing into it. */
  snap(): void { this.first = true; }
  update(dt: number, t: number): void {
    const s = this.s; const P = POSES[this.pose]; const k = this.first ? 1 : 1 - Math.exp(-dt * 9); const T = t + this.seed; const cat = this.mesh.material.uniforms.uDog!.value === 0; if (this.pose !== this.last) { this.last = this.pose; this.poseT = 0; } this.poseT += dt; const pt = this.poseT;
    for (let i = 0; i < NB; i++) { const e = P.b[i]; for (let a = 0; a < 3; a++) this.now[i * 3 + a] = near(this.now[i * 3 + a]!, e?.[a] ?? 0, k); }
    const eye = this.joy > 0 && !P.lid ? 1 : P.lid ?? 0; s.lid = near(s.lid, eye, this.first ? 1 : 1 - Math.exp(-dt * 14)); if (eye) s.happy = this.joy > 0 && !P.lid ? 1 : P.happy ?? 0; s.tongue = near(s.tongue, this.joy > 0 ? 1 : P.tongue ?? 0, k); s.sink = near(s.sink, P.sink ?? 0, k); s.roll = near(s.roll, P.roll ?? 0, this.first ? 1 : 1 - Math.exp(-dt * 6)); s.wag = near(s.wag, P.wag ?? 0, k); s.walk = near(s.walk, this.pose === 'walk' ? 1 : 0, k); s.run = near(s.run, this.pose === 'run' ? 1 : 0, k); s.tilt = near(s.tilt, this.tilt, 1 - Math.exp(-dt * 6)); this.joy = Math.max(0, this.joy - dt); this.first = false;
    const A = Float32Array.from(this.now); const add = (i: number, x: number, y = 0, z = 0): void => { A[i * 3] = A[i * 3]! + x; A[i * 3 + 1] = A[i * 3 + 1]! + y; A[i * 3 + 2] = A[i * 3 + 2]! + z; };
    // Walking is a trot: opposite legs together. Running stretches and gathers.
    this.phase += dt * (this.pose === 'run' ? 15 : 5 + this.speed * 7.5); const f = this.phase; let lift = 0;
    if (s.walk > 0.01) { const w = s.walk; const leg = (u: number, l: number, p: number, back: number): void => { const c = Math.sin(p); const up = Math.max(0, Math.cos(p)); add(u, -c * 26 * w - up * 8 * w); add(l, up * (back ? 40 : 46) * w); }; leg(ARML, FOREL, f, 0); leg(ARMR, FORER, f + Math.PI, 0); leg(THL, SHL, f + Math.PI + 0.35, 1); leg(THR, SHR, f + 0.35, 1); add(HIPS, 0, Math.sin(f) * 4 * w, Math.sin(f) * 2 * w); add(CHEST, 0, -Math.sin(f) * 5 * w); add(HEAD, Math.sin(f * 2) * 2.5 * w, Math.sin(f) * 2 * w); add(TAIL, Math.sin(f * 2) * 3 * w, 0); }
    if (s.run > 0.01) { const w = s.run; const c = Math.sin(f); add(HIPS, c * 9 * w); add(BELLY, -c * 8 * w); add(CHEST, -c * 9 * w); add(HEAD, c * 6 * w); for (const [u, l, o] of [[ARML, FOREL, 0], [ARMR, FORER, 0.5]] as const) { const q = Math.sin(f + o); add(u, -q * 44 * w); add(l, Math.max(0, Math.cos(f + o)) * 54 * w); } for (const [u, l, o] of [[THL, SHL, 0], [THR, SHR, 0.4]] as const) { const q = Math.sin(f + o + Math.PI * 0.95); add(u, -q * 42 * w); add(l, Math.max(0, Math.cos(f + o + Math.PI)) * 44 * w); } lift += Math.max(0, Math.sin(f + 0.7)) * 0.045 * w; }
    if (this.pose === 'hop') { const q = (pt * 1.9) % 1; const h = Math.sin(Math.min(1, q / 0.72) * Math.PI); lift += Math.max(0, h) * 0.17; const g = q > 0.72 ? 1 : 0; add(HIPS, g * 10); for (const u of [ARML, ARMR]) add(u, g * 30); for (const u of [FOREL, FORER]) add(u, -g * 40); for (const u of [THL, THR]) add(u, -g * 40); for (const u of [EARL, EARR]) add(u, -h * 16); }
    if (this.pose === 'shake') { const q = Math.sin(pt * 34) * Math.min(1, pt * 5); add(HIPS, 0, 0, q * 9); add(BELLY, 0, 0, -q * 5); add(CHEST, 0, 0, -q * 12); add(NECK, 0, 0, q * 9); add(HEAD, 0, q * 6, q * 20); add(EARL, 0, 0, q * 34); add(EARR, 0, 0, q * 34); add(TAIL, 0, q * 30); }
    if (this.pose === 'roll') { const q = Math.sin(pt * 3.2); add(HIPS, 0, q * 6, q * 9); add(CHEST, 0, -q * 9); add(ARML, q * 14); add(ARMR, -q * 14); add(THL, -q * 12); add(THR, q * 12); add(HEAD, 0, q * 10); }
    if (this.pose === 'eat') add(HEAD, Math.sin(pt * 11) * 5); if (this.pose === 'beg') { const q = Math.sin(pt * 8) * 12; add(FOREL, q); add(FORER, q); }
    if (this.pose === 'petted') { add(HEAD, -Math.sin(T * 2.6) * 7, 0, Math.sin(T * 1.3) * 11); add(NECK, 0, Math.sin(T * 1.3) * 5); if (cat) add(HIPS, 0, 0, Math.sin(T * 46) * 0.35); }
    // Breathing, tail, ears and looking around never stop.
    const br = Math.sin(T * (this.pose === 'sleep' ? 1.5 : 2.6)); add(CHEST, br * 1.1); add(NECK, -br * 0.8); const wag = s.wag * (1 + (this.joy > 0 ? 1 : 0));
    if (cat) { const w = Math.sin(T * 1.7) * 9 * wag; add(TAIL, Math.sin(T * 1.1) * 4 * wag, w); add(T2, 0, w * 0.9); add(T3, Math.sin(T * 1.7 - 1) * 9 * wag, w * 0.9); add(T4, Math.sin(T * 1.7 - 1.6) * 16 * wag, w); if (this.joy > 0 || this.pose === 'petted') add(T4, 14); }
    else { const w = Math.sin(T * (this.joy > 0 || this.pose === 'petted' || this.pose === 'bow' || this.pose === 'hop' ? 19 : 9)) * Math.min(1.8, wag); add(TAIL, 0, w * 24); add(T2, 0, w * 14); add(T3, 0, w * 12); add(T4, 0, w * 10); if (this.pose !== 'lie') add(HIPS, 0, w * 2.4); }
    if ((this.earT -= dt) < 0) { this.earT = 1.2 + Math.random() * 3.6; this.ear[Math.random() < 0.5 ? 0 : 1] = 1; } this.ear = this.ear.map((e) => Math.max(0, e - dt * 3.4)); const flick = (e: number): number => Math.sin(e * Math.PI * 3) * e; add(EARL, 0, 0, flick(this.ear[0]!) * -22); add(EARR, 0, 0, flick(this.ear[1]!) * 22); const flap = this.pose === 'walk' ? Math.sin(f * 2) * 7 : this.pose === 'run' ? Math.sin(f) * 18 + 10 : 0; add(EARL, 0, 0, flap); add(EARR, 0, 0, -flap);
    let ty = 0; let tx = 0; const awake = eye === 0 || this.pose === 'petted';
    if (this.look && awake) { const g = this.group; const dx = this.look.x - g.position.x; const dz = this.look.z - g.position.z; let a = Math.atan2(dx, dz) - g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.9) { ty = Math.max(-52, Math.min(52, a / D)); tx = -Math.max(-20, Math.min(34, Math.atan2(this.look.y - g.position.y - this.height * 0.75, Math.hypot(dx, dz)) / D * 0.8)); } }
    else if (awake && this.pose !== 'eat') { ty = Math.sin(T * 0.43) * Math.sin(T * 0.19 + 1) * 24; tx = Math.sin(T * 0.31) * 5; }
    s.ty = near(s.ty, ty, 1 - Math.exp(-dt * 5)); s.tx = near(s.tx, tx, 1 - Math.exp(-dt * 5)); add(NECK, s.tx * 0.4, s.ty * 0.4); add(HEAD, s.tx * 0.6, s.ty * 0.6, s.tilt);
    // Chain the joints together, then rest the whole pet on the floor.
    const M = this.bones; const q = new THREE.Quaternion(); const e = new THREE.Euler(); const off = new THREE.Vector3(); const L = new THREE.Matrix4(); const one = new THREE.Vector3(1, 1, 1); const sc = new THREE.Vector3(); const W: THREE.Matrix4[] = [];
    for (let i = 0; i < NB; i++) { e.set(A[i * 3]! * D, A[i * 3 + 1]! * D, A[i * 3 + 2]! * D, 'YXZ'); q.setFromEuler(e); const p = this.par[i]!; off.copy(this.piv[i]!); if (p >= 0) off.sub(this.piv[p]!); sc.copy(one); if (i === BELLY) sc.set(1 + br * 0.010, 1 + br * 0.010, 1); if (i === TONGUE) sc.setScalar(Math.max(0.01, s.tongue)); L.compose(off, q, sc); W.push(p >= 0 ? new THREE.Matrix4().multiplyMatrices(W[p]!, L) : L.clone()); }
    if (s.roll > 0.5) { const c = this.piv[HIPS]!; L.makeTranslation(c.x, c.y, 0).multiply(new THREE.Matrix4().makeRotationZ(s.roll * D)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, 0)); for (const w of W) w.premultiply(L); }
    for (let i = 0; i < NB; i++) M[i]!.copy(W[i]!).multiply(L.makeTranslation(-this.piv[i]!.x, -this.piv[i]!.y, -this.piv[i]!.z));
    let low = Infinity; for (const o of this.probe) { let y = 0; for (let j = 0; j < 3; j++) { const w = o.w[j]!; if (w) { const m = M[o.b[j]!]!.elements; y += w * (m[1]! * o.p.x + m[5]! * o.p.y + m[9]! * o.p.z + m[13]!); } } if (y < low) low = y; }
    // Keep the middle of a sitting or curled pet over its own spot.
    const cx = (M[CHEST]!.elements[12]! * 0) + (W[CHEST]!.elements[12]! + W[HIPS]!.elements[12]!) / 2; const cz = (W[CHEST]!.elements[14]! + W[HIPS]!.elements[14]!) / 2 - (this.piv[CHEST]!.z + this.piv[HIPS]!.z) / 2; L.makeTranslation(-cx, -low - s.sink + lift, -cz); for (const m of M) m.premultiply(L);
    const U = this.mesh.material.uniforms; if ((this.blink -= dt) < 0) this.blink = 1.6 + Math.random() * 4; const bl = this.blink < 0.16 ? Math.sin(this.blink / 0.16 * Math.PI) : 0; U.uLid!.value.set(Math.max(s.lid, bl), s.lid > 0.05 ? s.happy : 0, this.pose === 'lie' ? 0.55 : 0); U.uGaze!.value.set(s.ty / 52 * 0.10 + this.turn * 0, -s.tx / 34 * 0.08);
  }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.group.removeFromParent(); }
}
