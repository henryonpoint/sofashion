import { MAX_LAMPS } from '../material';

/** Coat, hair, eyes, leather and cloth of a horse are painted here, in one go. `NB` is the number of bones. */
export const NB = 35;
export const vert = /* glsl */ `
attribute vec4 aPaint; attribute vec4 aInfo; attribute vec4 aBone; attribute vec4 aWt;
uniform vec4 uBones[${NB * 3}]; uniform vec3 uWind; uniform float uTime, uBreath;
varying vec4 vPaint; varying vec4 vInfo; varying vec3 vR; varying vec3 vRN; varying vec3 vN; varying vec3 vW;
void main() {
  vPaint = aPaint; vInfo = aInfo; vR = position; vRN = normal; vec3 q = position;
  // Ribs widen a little with each breath.
  if (aInfo.x < 0.5) { float r = smoothstep(0.42, 0.0, abs(q.z - 0.02)) * smoothstep(0.62, 0.8, q.y); q.x *= 1.0 + r * uBreath; }
  int a = int(aBone.x + 0.5) * 3, b = int(aBone.y + 0.5) * 3, c = int(aBone.z + 0.5) * 3; float wa = 1.0 - aWt.x - aWt.y;
  vec4 r0 = uBones[a] * wa + uBones[b] * aWt.x + uBones[c] * aWt.y, r1 = uBones[a + 1] * wa + uBones[b + 1] * aWt.x + uBones[c + 1] * aWt.y, r2 = uBones[a + 2] * wa + uBones[b + 2] * aWt.x + uBones[c + 2] * aWt.y;
  vec4 h = vec4(q, 1.0); vec3 p = vec3(dot(r0, h), dot(r1, h), dot(r2, h)); vec3 n = vec3(dot(r0.xyz, normal), dot(r1.xyz, normal), dot(r2.xyz, normal));
  // Hair and loose cloth swing after the body: more the further they are from the root.
  float t = aInfo.y; if (t > 0.0 && aInfo.x > 3.5) { float k = t * t * (aInfo.x < 5.5 || aInfo.x > 10.5 ? 1.0 : 0.25); float ph = aPaint.z * 6.0 + p.z * 4.0; vec3 o = uWind * k * (0.85 + 0.3 * aPaint.z); o.x += sin(uTime * 1.7 + ph) * 0.010 * k; o.z += sin(uTime * 1.3 + ph * 1.3) * 0.008 * k + sin(uTime * 9.0 + ph) * k * 0.05 * length(uWind); o.y += (0.6 * dot(uWind, uWind)) * k; p += o; }
  vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const frag = /* glsl */ `
uniform vec3 uAmbient, uShade, uSun, uHazeCol, uHaze, uRound; uniform vec4 uLampPos[${MAX_LAMPS}]; uniform vec3 uLampCol[${MAX_LAMPS}];
uniform vec3 uA, uB, uMane, uMane2, uNose, uHoofC, uEye, uRib, uO, uU, uF, uEC, uER; uniform float uHS, uShine, uTime;
uniform vec4 uC1, uC2, uSock, uFace, uJoint; uniform vec4 uLid; uniform vec2 uGaze; uniform sampler2D uDirt; uniform float uDirty, uWet;
uniform vec3 uPadA, uPadB, uLea, uLea2, uMet, uRugA, uRugB, uBootA, uBonA, uBonB; uniform vec4 uPat; uniform vec2 uCut;
varying vec4 vPaint; varying vec4 vInfo; varying vec3 vR; varying vec3 vRN; varying vec3 vN; varying vec3 vW;
#define S smoothstep
float h1(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.0), f.x), f.y); }
/** Round cells: how far from the middle of the nearest one, and its number. */
vec2 cell(vec3 p) { vec3 b = floor(p - 0.5); float m = 9.0, id = 0.0; for (int k = 0; k < 8; k++) { vec3 g = b + vec3(k & 1, (k >> 1) & 1, (k >> 2) & 1); vec3 o = g + 0.5 + (vec3(h1(g), h1(g + 7.1), h1(g + 3.7)) - 0.5) * 0.7 - p; float d = dot(o, o); if (d < m) { m = d; id = h1(g + 1.3); } } return vec2(sqrt(m), id); }
/** The color of the hair on a point of the body. uC1: points, belly, dapple, roan. uC2: patches, seed, spots, white hair at the root of the mane. */
vec3 coat(vec3 p, vec3 n, out float white) {
  vec3 d0 = p - uO; vec3 h = vec3(p.x, dot(d0, uU), dot(d0, uF)) / uHS; h.x /= 1.0; float ax = abs(p.x); float inH = S(-0.13, -0.02, h.z) * S(0.22, 0.14, abs(h.y)) * S(-0.26, -0.20, h.y + h.z); float wob = n3(p * 26.0) - 0.5; vec3 c = uA; float ear = vPaint.y; float leg = S(uJoint.y + 0.20, uJoint.y - 0.02, p.y); white = 0.0;
  // Soft shading of the coat itself: warmer on the back, paler below.
  float up = S(uJoint.x - 0.10, uJoint.x + 0.36, p.y); c *= mix(vec3(1.05, 1.03, 1.0), vec3(0.95, 0.94, 0.96), up * (1.0 - inH));
  float under = (1.0 - inH) * S(-0.05, -0.75, n.y) * S(uJoint.y, uJoint.x, p.y); c = mix(c, mix(uA, vec3(1.0, 0.94, 0.86), 0.42), under * uC1.y);
  if (uC1.z > 0.0) { vec2 q = cell(p * 15.0 + wob * 0.35); float body = (1.0 - inH * 0.75) * (1.0 - leg * 0.6); float ring = S(0.16, 0.50, q.x); c = mix(c * mix(1.0, 1.16, uC1.z), mix(c, uB, 0.50), ring * uC1.z * body * (0.55 + 0.45 * n3(p * 5.0))); c = mix(c, min(vec3(1.0), c * 1.24), inH * 0.6 * uC1.z); }
  if (uC1.w > 0.0) { float f = n3(p * vec3(210.0, 210.0, 90.0)); float g = max(max(inH * 0.92, leg), ear); vec3 r = mix(c, uB, 0.42 * S(0.56, 0.72, f)); r = mix(r, min(vec3(1.0), c * 1.28), 0.7 * S(0.46, 0.30, f)); r = mix(r, c, 0.25); c = mix(r, uB, g * 0.85); }
  // Dark legs, ears and nose.
  float pt = S(uJoint.y + 0.13 + wob * 0.05, uJoint.y - 0.07 + wob * 0.05, p.y); pt = max(pt, ear * 0.75 * S(0.02, 0.10, h.y - 0.10)); c = mix(c, uB, pt * uC1.x * (1.0 - inH));
  c = mix(c, uB, 0.55 * uC1.x * inH * S(0.20, 0.32, h.z));
  if (uC2.x > 0.0) { vec3 q = p * vec3(3.6, 3.1, 2.7) + uC2.y; float f = n3(q) * 0.76 + n3(q * 2.3) * 0.24 + (wob + 0.0) * 0.03; f = mix(f, 0.30, inH * 0.72); white = max(white, S(uC2.x - 0.008, uC2.x + 0.008, f)); white = max(white, S(uJoint.y + 0.10 + wob * 0.08, uJoint.y + 0.07 + wob * 0.08, p.y)); }
  if (uC2.z > 0.0) { float bl = S(-0.10, -0.24, p.z + wob * 0.16 + n3(p * 9.0) * 0.12 - 0.05) * S(uJoint.x - 0.06, uJoint.x + 0.10, p.y + wob * 0.10) * (1.0 - inH); vec2 q = cell(p * 13.0 + 3.0); float dot_ = S(0.36, 0.30, q.x + wob * 0.10) * step(0.28, q.y); vec2 q2 = cell(p * 24.0 + 9.0); dot_ = max(dot_, S(0.34, 0.26, q2.x) * step(0.66, q2.y)); white = bl * (1.0 - dot_); float fl = S(0.30, 0.22, q2.x) * step(0.80, q2.y) * (1.0 - bl) * (1.0 - inH) * (1.0 - leg); white = max(white, fl * 0.8); }
  // Socks: how high each leg is white.
  float sk = p.z > uJoint.z ? (p.x > 0.0 ? uSock.x : uSock.y) : (p.x > 0.0 ? uSock.z : uSock.w); if (sk > 0.0) white = max(white, S(sk + 0.030, sk - 0.026, p.y + wob * 0.045 + (n3(p * vec3(230.0, 40.0, 230.0)) - 0.5) * 0.040) * (1.0 - inH));
  // Star, stripe, blaze, snip. uFace: width at the brow, width along the nose, how far down it goes, and a snip.
  float front = inH * S(-0.012, 0.012, h.y - 0.010 + h.z * 0.10); float hx = ax / uHS;
  if (uFace.x > 0.0) { float hw = uFace.y > 0.0 ? mix(uFace.x, uFace.y, S(0.02, 0.12, h.z)) * (1.0 + 0.5 * S(0.18, 0.30, h.z) * step(0.02, uFace.y)) : uFace.x * sqrt(max(0.0, 1.0 - pow((h.z - 0.045) / 0.042, 2.0))) * (1.0 - 0.5 * S(0.045, 0.085, h.z)); float top = S(-0.002, 0.016, h.z - 0.006 - hx * 0.4); float end = S(uFace.z + 0.02, uFace.z, h.z + hx * 0.3); white = max(white, front * S(hw + 0.006, hw - 0.005, hx + wob * 0.006) * top * end * step(0.0005, hw)); }
  if (uFace.w > 0.0) white = max(white, inH * S(0.026, 0.021, length(vec2(hx + wob * 0.004, (h.z - 0.318) * 0.8))) * S(-0.03, 0.0, h.y));
  c = mix(c, vec3(0.975, 0.945, 0.915), white);
  // The soft nose, and inside the ears.
  float nz = inH * S(0.262, 0.330, h.z + wob * 0.02); c = mix(c, mix(uNose, vec3(0.96, 0.70, 0.68), white * 0.75), nz * 0.80); float nos = inH * S(0.0175, 0.0095, length((vec3(hx, h.y, h.z) - vec3(0.047, 0.016, 0.328)) * vec3(0.7, 1.15, 0.9))); c = mix(c, uNose * 0.32, nos * 0.92);
  float line = abs(h.y + 0.047 + 0.10 * clamp(0.30 - h.z, 0.0, 0.1) - 0.012 * S(0.05, 0.0, hx) - 0.010 * S(0.252, 0.222, h.z)); c = mix(c, c * vec3(0.42, 0.34, 0.36), inH * S(0.0052, 0.0022, line) * S(0.222, 0.236, h.z) * 0.85);
  c = mix(c, mix(c * 0.8, vec3(0.93, 0.66, 0.62), 0.62), vPaint.x * 0.8);
  return c * (1.0 + 0.045 * (n3(p * vec3(240.0, 240.0, 80.0)) - 0.5) + 0.05 * wob);
}
/** Prints on pads, rugs and boots. */
vec3 print(vec3 a, vec3 b, float id, vec2 q) {
  if (id < 0.5) return a;
  if (id < 1.5) { vec2 u = q * 17.0; u = vec2(u.x + u.y, u.x - u.y); vec2 e = abs(fract(u) - 0.5); float l = S(0.40, 0.5, max(e.x, e.y)); return a * (1.03 - 0.17 * l); }
  if (id < 2.5) { float u = fract(q.x * 9.0); return mix(a, b, S(0.02, 0.06, u) * S(0.36, 0.32, u)); }
  if (id < 3.5) { vec2 u = step(0.5, fract(q * 12.0)); return mix(a, b, (u.x + u.y) * 0.5); }
  if (id < 4.5) { vec2 u = q * 11.0; u.x += 0.5 * mod(floor(u.y), 2.0); vec2 i = floor(u), f = fract(u) - 0.5; float an = atan(f.y, f.x) + hs(i) * 6.0; float r = length(f); vec3 c = mix(a, b, S(0.02, -0.02, r - 0.22 - 0.07 * cos(an * 5.0))); return mix(c, vec3(1.0, 0.80, 0.35), S(0.10, 0.07, r)); }
  // Suede with flowers stitched on it: thread in short stitches, one flower here and one there.
  if (id < 5.5) { vec3 c = a * (0.94 + 0.10 * n2(q * 60.0) + 0.05 * n2(q * 170.0)); vec2 u = q * 7.0; u.x += 0.5 * mod(floor(u.y), 2.0); vec2 i = floor(u), f = fract(u) - 0.5; float r = length(f), an = atan(f.y, f.x) + hs(i) * 1.5; float st = S(0.30, 0.42, abs(fract(an * 4.4) - 0.5) * 2.0); float rim = S(0.030, 0.014, abs(r - 0.225 - 0.075 * cos(an * 5.0))) * st; float ray = S(0.10, 0.04, abs(sin(an * 2.5))) * S(0.09, 0.11, r) * S(0.20, 0.17, r); c = mix(c, b, max(rim, ray * 0.8)); c = mix(c, mix(b, vec3(1.0, 0.84, 0.50), 0.75), S(0.070, 0.050, r)); vec2 e = f - vec2(0.36, -0.36); float an2 = atan(e.y, e.x); return mix(c, mix(b, a, 0.35), S(0.028, 0.014, abs(length(e) - 0.055 - 0.030 * cos(an2 * 2.0))) * S(0.2, 0.4, abs(fract(an2 * 3.0) - 0.5) * 2.0)); }
  if (id < 6.5) { vec2 u = q * 14.0; u.x += 0.5 * mod(floor(u.y), 2.0); return mix(a, b, S(0.24, 0.20, length(fract(u) - 0.5))); }
  vec2 u = abs(fract(q * 6.0) - 0.5); float t = max(S(0.10, 0.09, u.x), S(0.10, 0.09, u.y)); vec3 c = mix(a, b, t * 0.55); return mix(c, vec3(1.0, 0.96, 0.9), max(S(0.022, 0.014, abs(u.x - 0.25)), S(0.022, 0.014, abs(u.y - 0.25))) * 0.7);
}
void main() {
  float kind = floor(vInfo.x + 0.5); float gloss = vInfo.w; if (uCut.y != 0.0 && (uCut.y > 0.0 || (vR.z > 0.1 && (kind == 4.0 || (kind == 10.0 && vInfo.y > 0.0) || (kind == 14.0 && vR.y > 1.35)))) && (vR.z - uCut.x) * uCut.y < 0.0) discard; vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); vec3 base; float fur = 0.0, flat_ = 0.0, sheen = 0.0, tight = 40.0; float white = 0.0; float alpha = 1.0;
  if (kind < 0.5) { base = coat(vR, normalize(vRN), white); fur = 1.0; vec2 du = vec2(vR.z * 0.42 + 0.42, (vR.y - 0.1) * 0.60); du.x = du.x * 0.5 + (vR.x > 0.0 ? 0.5 : 0.0); float dirt = uDirty * texture2D(uDirt, du).r; float dn = n3(vR * 13.0) * 0.6 + n3(vR * 41.0) * 0.4; float dk = dirt * S(0.30, 0.62, dn + dirt * 0.22); base = mix(base, mix(base * 0.80, vec3(0.74, 0.62, 0.48), 0.62), dk * 0.85); base *= 1.0 - 0.22 * uWet; gloss = (0.16 + 0.34 * uShine) * (1.0 - dk); gloss += uWet * 0.6;
    // Dark soft skin around the eyes.
    vec3 d0 = vR - uO; vec3 h = vec3(abs(vR.x), dot(d0, uU), dot(d0, uF)) / uHS - uEC; float r = length(h / (uER * vec3(1.0, 1.10, 1.2))); base = mix(base, base * vec3(0.40, 0.32, 0.34), S(1.24, 0.98, r) * 0.16); }
  else if (kind < 1.5) base = vPaint.rgb;
  else if (kind < 2.5) {
    vec2 q = (vPaint.xy - 0.5) * 2.5; float side = vPaint.z > 0.5 ? 1.0 : -1.0; float r = length(q); q = vec2(q.x * 0.866 + q.y * 0.5, q.y * 0.866 - q.x * 0.5); vec2 g = q - uGaze * vec2(1.0, 1.0); float rr = length(g * vec2(0.92, 1.0));
    vec3 c = mix(uEye * 1.75 + vec3(0.03, 0.012, 0.0), uEye * 0.70, S(-0.70, 0.30, g.y)); c = mix(c, vec3(0.055, 0.030, 0.042), S(0.60, 0.34, length(g * vec2(0.74, 1.0) - vec2(0.0, 0.06)))); c = mix(c, vec3(0.07, 0.038, 0.046), S(0.72, 0.98, length(g * vec2(0.80, 1.15)))); c += uEye * 0.55 * S(0.44, 0.0, length((g - vec2(0.04, -0.42)) * vec2(0.60, 1.0)));
    c = mix(c, vec3(1.0), 0.94 * S(0.225, 0.120, length((q - vec2(0.16, 0.27)) * vec2(1.0, 0.92))));
    // An almond between two lids: the corners lie low in front and a little higher behind. Smiling eyes close from below.
    float x2 = min(q.x * q.x * 1.12, 1.0); float tilt = -0.02; float topL = mix(tilt + 0.74 * (pow(1.0 - x2, 0.72)) * (1.0 - 0.10 * q.x) - uLid.z * 0.34 * (1.0 - x2), -0.30 + 0.42 * q.x * q.x, uLid.x); topL = mix(topL, mix(tilt + 0.66 * (1.0 - x2), 0.30 - 0.62 * q.x * q.x, uLid.x), uLid.y); float botL = mix(tilt - 0.62 * pow(1.0 - x2, 0.8), topL - 0.02, uLid.x); float open = S(-0.03, 0.04, topL - q.y) * S(-0.04, 0.04, q.y - botL); c = mix(c, c * 0.55, S(0.30, 0.0, topL - q.y));
    float w2; vec3 skin = coat(vR, vec3(0.0, 0.3, 1.0), w2); vec3 lid = skin * mix(0.80, 1.0, S(0.05, 0.42, max(q.y - topL, botL - q.y))); lid = mix(lid, vec3(0.11, 0.065, 0.07), S(0.13, 0.03, abs(q.y - topL)) * S(1.02, 0.80, abs(q.x)) * 0.95); lid = mix(lid, skin * 0.50, S(0.05, 0.02, abs(q.y - topL - 0.24)) * S(0.85, 0.5, abs(q.x)) * 0.35); base = mix(lid, c, open); flat_ = open * 0.72; gloss *= open; fur = 1.0 - open; }
  else if (kind < 3.5) { base = uHoofC; float f = n3(vR * vec3(60.0, 260.0, 60.0)); base *= 0.90 + 0.16 * f; float sk = vR.z > uJoint.z ? (vR.x > 0.0 ? uSock.x : uSock.y) : (vR.x > 0.0 ? uSock.z : uSock.w); base = mix(base, vec3(0.86, 0.74, 0.62), sk > 0.0 ? 0.62 : 0.0); base *= mix(0.80, 1.05, S(0.0, 0.05, vR.y)); }
  else if (kind < 5.5 || (kind > 10.5 && kind < 11.5)) {
    // Hair: fine strands along each lock, light at the bend, darker underneath.
    // A lock is cut into strands: they part towards the ends, and each ends at its own height.
    float across = vPaint.x, along = vPaint.y; float id = vPaint.z; float strand = vPaint.w; float wv = 0.10 * sin(along * 9.0 + id * 20.0) * along; float sx = (across + wv) * 3.4 + id * 37.0; float sn = floor(sx); float sh = hs(vec2(sn, id * 13.0)); float sf = abs(fract(sx) - 0.5) * 2.0;
    if (strand > 0.5) { float edge = abs(across - 0.5) * 2.0; float end = 1.02 - 0.24 * sh - 0.16 * edge * edge; float wide = 1.06 * (1.0 - pow(S(end - 0.46, end, along), 1.6)) - 0.10 * S(0.2, 0.6, along); float soft = max(fwidth(sx) * 2.2, 0.02); alpha = clamp((wide - sf) / soft + 0.5, 0.0, 1.0); if (soft > 0.9) alpha = max(alpha, S(end, end - 0.12, along) * S(1.02 - along * 0.35, 0.80 - along * 0.35, edge)); if (alpha < 0.25) discard; if (dot(n, v) < 0.0) n = -n; }
    float st = n2(vec2(across * 9.0 + id * 41.0, along * 2.2 + id * 9.0)); float st2 = n2(vec2(across * 30.0 + id * 71.0, along * 2.0)); base = mix(uMane * 1.12, uMane2 * 1.08, S(0.30, 1.0, along) * 0.60 + (id - 0.5) * 0.24 + (sh - 0.5) * 0.22 * strand);
    if (kind > 10.5) { float w3; base = mix(coat(vR, vec3(0.0, 0.0, 1.0), w3), vec3(1.0, 0.97, 0.93), 0.35); }
    if (uC2.x > 0.0 && kind < 5.0) { float w3; vec3 q = vR * vec3(3.6, 3.1, 2.7) + uC2.y; vec3 root = vec3(0.0, vR.y, vR.z); float f = n3((root + vec3(0.05, 0.0, 0.0)) * vec3(3.6, 3.1, 2.7) + uC2.y); base = mix(base, vec3(1.0, 0.975, 0.94), S(uC2.x - 0.06, uC2.x + 0.02, f)); }
    base *= 0.82 + 0.20 * st + 0.20 * st2 - 0.10 * S(0.55, 1.0, sf) * strand; float bend = exp(-pow((along - 0.24 - 0.05 * sh) * 5.0, 2.0)) + 0.75 * exp(-pow((along - 0.62 - 0.05 * sh) * 6.0, 2.0)); sheen = bend * (0.40 + 0.90 * st2); gloss = 0.10; base *= mix(0.86, 1.04, S(0.0, 0.5, along)); float lum = dot(base, vec3(0.33)); base *= 1.0 - 0.16 * S(0.62, 1.0, lum); sheen *= 1.0 - 0.72 * S(0.35, 0.85, lum); }
  else if (kind < 6.5) { vec2 q = vec2(vR.z, vR.y + abs(vR.x) * 0.35); base = print(uPadA, uPadB, uPat.x, q); base = mix(base, uPadB, S(0.16, 0.13, vInfo.y)); base *= 0.97 + 0.06 * n3(vR * 160.0); base *= 1.0 - 0.10 * S(0.03, 0.0, abs(vInfo.y - 0.17)); }
  else if (kind < 7.5) { base = mix(uLea, uLea2, vPaint.x); base *= 0.965 + 0.05 * n3(vR * 40.0) + 0.04 * n3(vR * 170.0); float e = vPaint.y; base = mix(base, mix(base, vec3(1.0, 0.92, 0.78), 0.55), e); }
  else if (kind < 8.5) { base = uMet; vec3 r = reflect(-v, n); base *= 0.72 + 0.5 * S(-0.3, 0.7, r.y); tight = 60.0; }
  else if (kind < 9.5) { vec2 q = vec2(vR.z, vR.y + abs(vR.x) * 0.35); base = print(uRugA, uRugB, uPat.y, q); base = mix(base, uRugB, S(0.075, 0.060, vInfo.y)); base *= 0.97 + 0.06 * n3(vR * 160.0); }
  else if (kind < 10.5) base = uRib * (0.96 + 0.06 * n3(vR * 90.0));
  else if (kind < 12.5) { base = mix(uBootA, uBootA * 0.72, vPaint.x); base *= 0.97 + 0.05 * n3(vR * 140.0); }
  else if (kind < 13.5) { base = mix(uBonA, uBonB, vPaint.x); base *= 0.97 + 0.08 * step(0.5, fract((vR.y + vR.z) * 55.0)) * step(0.5, fract((vR.y - vR.z) * 55.0)); }
  else if (kind < 14.5) base = vPaint.rgb;
  else { base = vPaint.rgb * (0.88 + 0.20 * n3(vR * 95.0)); }
  float l = dot(n, uSun) * 0.5 + 0.5; vec3 lit = mix(mix(vec3(1.0), uShade, 0.66) * vec3(1.01, 0.97, 0.98), vec3(1.0), S(0.18, 0.68, l)) * uAmbient; lit += max(0.0, n.y) * 0.06 * uAmbient; lit *= mix(vec3(0.60, 0.48, 0.54), vec3(1.0), vInfo.z); vec3 glow = vec3(0.0);
  for (int i = 0; i < ${MAX_LAMPS}; i++) { vec3 d = uLampPos[i].xyz - vW; float q = clamp(1.0 - dot(d, d) / (uLampPos[i].w * uLampPos[i].w), 0.0, 1.0); glow += uLampCol[i] * q * q * (0.62 + 0.38 * dot(n, normalize(d))); }
  lit = mix(lit, max(lit, uAmbient * 0.96), flat_); vec3 c = base * (lit + glow); float nv = max(0.0, dot(n, v)); float rim = pow(1.0 - nv, 3.0); vec3 hv = normalize(uSun + v); float hh = max(0.0, dot(n, hv));
  // A satin coat: a wide soft light along the muscles and a small bright one inside it.
  c += fur * (rim * (0.08 + base * 0.26) * (0.4 + 0.6 * l) + (base * 0.55 + 0.10) * gloss * (0.55 * pow(hh, 9.0) + 0.55 * pow(hh, 42.0))) * uAmbient * mix(0.6, 1.0, vInfo.z); c += (1.0 - fur) * gloss * pow(hh, tight) * 0.5 * uAmbient * (1.0 - flat_); c += sheen * (base * 0.42 + 0.035) * uAmbient * S(0.30, 0.95, l) * (0.4 + 0.6 * nv);
  gl_FragColor = vec4(mix(c, uHazeCol, S(0.0, 1.0, (mix(-vW.z, distance(vW.xz, uRound.xy), uRound.z) - uHaze.x) / uHaze.y) * uHaze.z), alpha);
}`;
