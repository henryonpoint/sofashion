import * as THREE from 'three';
import { FINISHES, WRAPS } from '../../game/cars';
import { toyMaterial } from '../material';

/** What each corner of a car is made of (its alpha). Below 100 it is one of the furniture finishes. For paint, the color is only how light it is there. */
export const M = { paint: 100, second: 101, rim: 102, lens: 103, tail: 104, tire: 105, plate: 106, seat: 107, blink: 108, soft: 109, chrome: 110, bulb: 111, pane: 112, card: 113, dark: 114, floor: 115, lid: 116, glass: 117, tag: 118, metal: 10, gloss: 11 } as const;

const head = /* glsl */ `
uniform vec3 uCarA, uCarB, uRim, uWrapCol, uSeatCol, uPlateCol; uniform int uFinish, uWrap, uSeatId; uniform vec4 uArch; uniform vec2 uArchIn; uniform vec4 uSplit; uniform vec4 uDoors[3]; uniform vec4 uHoodLine, uLidLine; uniform vec4 uSpot[4]; uniform vec2 uSpotOf[4]; uniform vec4 uPlateAt[2]; uniform vec2 uPlateSize; uniform float uText[8]; uniform float uChars, uLit, uBrake, uFold, uParty; uniform vec2 uBlink; uniform vec4 uBox; uniform vec3 uHer; uniform sampler2D uAtlas;
float cut(float d) { return 1.0 - smoothstep(-0.75, 0.75, d / max(fwidth(d), 1e-5)); }
float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
vec2 spin(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, c * p.y - s * p.x); }
float heart(vec2 p) { p.x = abs(p.x); p.y += 0.5; if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.3535; vec2 a = p - vec2(0.0, 1.0); vec2 b = p - 0.5 * max(p.x + p.y, 0.0); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
float star5(vec2 p, float r) { const vec2 k1 = vec2(0.809017, -0.587785); const vec2 k2 = vec2(-k1.x, k1.y); p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r; vec2 ba = 0.5 * vec2(-k1.y, k1.x) - vec2(0.0, 1.0); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r); return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y); }
/** Dark gap with a light edge under it: the line round a door or a lid. */
float seam(float d) { float w = fwidth(d); return 1.0 - 0.5 * (1.0 - smoothstep(0.004, 0.004 + w * 1.2, abs(d))) + 0.12 * (1.0 - smoothstep(0.004, 0.004 + w * 1.5, abs(d - 0.009))); }
vec4 decal(vec4 bg, vec2 q, vec4 s, float flip) { if (s.w < 0.0) return bg; vec2 u = (q - s.xy) / s.z; u.x *= flip; if (max(abs(u.x), abs(u.y)) > 0.5) return bg; vec2 cell = vec2(mod(s.w, 4.0), floor(s.w / 4.0)); vec4 t = textureGrad(uAtlas, (cell + vec2(u.x + 0.5, 0.5 - u.y)) * 0.1875, dFdx(q) / s.z * 0.1875, dFdy(q) / s.z * 0.1875); return vec4(mix(bg.rgb, t.rgb / max(t.a, 0.01), t.a), max(bg.a, t.a)); }
/** Her print: how much of it is here (0 to 1) and its color. Shapes shrink where the side turns into the hood, so none is ever cut in half. */
vec4 wrap(vec3 p, vec3 n, vec3 base) {
  vec3 a = abs(n); float top = a.y, side = a.x, end = a.z * 1.05; float big = max(top, max(side, end)); float next = top + side + end - big - min(top, min(side, end)); float edge = smoothstep(0.02, 0.30, big - next); bool S = side == big, T = top == big; vec2 q = S ? vec2(p.z * sign(n.x) , p.y) : T ? p.xz : vec2(p.x, p.y); vec3 c = uWrapCol; float m = 0.0; float lost = (1.0 - edge) * 0.5;
  if (uWrap == 1) { float x = abs(p.x); if (!S) { m = cut(abs(x - 0.155) - 0.085) + cut(abs(x - 0.275) - 0.012); } }
  else if (uWrap == 2) { float u = (p.z - uBox.x) / (uBox.y - uBox.x); float y = p.y - uBox.w - 0.02; float w = 0.028 + 0.085 * pow(1.0 - u, 1.6); float lift = 0.26 * pow(max(0.0, 0.42 - u), 1.35) * 1.6; if (side > 0.5 * end) { m = cut(abs(y - lift) - w) + cut(abs(y - lift + w + 0.034) - 0.011); m *= step(a.y, a.x); } }
  else if (uWrap == 3 || uWrap == 4 || uWrap == 10) { float sz = uWrap == 3 ? 0.36 : uWrap == 4 ? 0.27 : 0.29; vec2 u = q / sz; u.x += mod(floor(u.y), 2.0) * 0.5; vec2 i = floor(u); vec2 d = fract(u) - 0.5; float h = hs(i + 3.0), h2 = hs(i + 11.0); float k = 0.72 + 0.38 * h; d -= (vec2(h2, hs(i + 5.0)) - 0.5) * 0.18; d = spin(d, uWrap == 3 ? h2 * 6.3 : (h2 - 0.5) * 0.9) / k; float e = lost + 0.0;
    if (uWrap == 3) { float r = length(d); float w = atan(d.x, d.y); float s = (r - 0.30 - 0.085 * cos(w * 6.0)) * 0.7 + e; m = cut(s * sz); vec3 pet = mix(c, base, 0.22 * smoothstep(0.1, 0.42, r)); c = mix(pet, vec3(1.0, 0.80, 0.32), cut((r - 0.12 + e) * sz)); if (h > 0.62) { c = mix(mix(c, base, 0.35), c, 0.45); } }
    else if (uWrap == 4) { m = cut((heart(d * 1.55 + vec2(0.0, 0.05)) / 1.55 + e) * sz); if (h2 > 0.55) c = mix(c, base, 0.38); }
    else { m = cut((star5(d, 0.40) - 0.03 + e) * sz); if (h2 > 0.6) c = mix(c, base, 0.38); } }
  else if (uWrap == 5) { float s = 0.13; if (!T || abs(p.x) < 0.39) { vec2 u = T ? vec2(p.x + s * 0.5 * 0.0, p.z) : vec2(S ? p.z : p.x, p.y - uBox.w - 0.16); if (T || (u.y < 0.0 && u.y > -s * 3.0)) { vec2 g = (abs(fract(u / s * 0.5) - 0.5) - 0.25) * s * 2.0; m = mix(1.0 - cut(g.x), cut(g.x), cut(g.y)); } } }
  else if (uWrap == 6) { float f = S ? (uBox.y - p.z) - 0.10 : T ? (uBox.y - p.z) - 0.08 : 0.0; float l = S ? (p.y - uBox.w + 0.03) : p.x; if (!(S || T) ) { if (n.z > 0.0) m = 1.0; } else { l += sin(f * 5.5) * 0.028; float per = S ? 0.15 : 0.235; float v = l / per + 0.5; float i = floor(v); float t = abs(fract(v) - 0.5) * 2.0; float far = (S ? 1.25 : 0.62) * (0.55 + 0.45 * hs(vec2(i, S ? 3.0 : 8.0))); float len = far * (1.0 - pow(t, 0.62)) + (S ? 0.42 : 0.10); if (S && abs(l) > 0.235) len = 0.36; m = cut((f - len) * 0.42); float len2 = len * 0.66 - 0.06; c = mix(c, mix(c, vec3(1.0, 0.92, 0.45), 0.7), cut((f - len2) * 0.42)); } }
  else if (uWrap == 7) { vec2 u = q / vec2(0.62, 0.34); u.x += mod(floor(u.y), 2.0) * 0.5; vec2 i = floor(u); vec2 d = (fract(u) - 0.5) * vec2(0.62, 0.34); d.x -= (hs(i) - 0.5) * 0.12; float k = 0.8 + 0.35 * hs(i + 4.0); d /= k; float s = min(min(length(d - vec2(-0.085, -0.02)) - 0.062, length(d - vec2(0.005, 0.022)) - 0.085), length(d - vec2(0.10, -0.012)) - 0.066); s = min(s, rbox(d + vec2(0.0, 0.052), vec2(0.165, 0.032), 0.031)); m = cut(s + lost * 0.35); c = mix(c, base, 0.22 * smoothstep(0.02, -0.07, d.y)); }
  else if (uWrap == 8) { vec3 u3 = p * 7.6; vec3 i = floor(u3); float d1 = 9.0; vec3 b = vec3(0.0); float id = 0.0; for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 g = vec3(float(x), float(y), float(z)); vec3 w = i + g; float h = hs(w.xy + w.z * 17.0); vec3 o = g + 0.15 + 0.7 * vec3(h, hs(w.yz + w.x * 13.0), hs(w.zx + w.y * 7.0)) - fract(u3); float d = dot(o, o); if (d < d1) { d1 = d; b = o; id = h; } } float r = sqrt(d1) + (n3(u3 * 2.6) - 0.5) * 0.24; float an = atan(b.y + b.x * 0.4, b.z + b.x * 0.7); float ring = smoothstep(0.23, 0.27, r) * (1.0 - smoothstep(0.42, 0.46, r)) * step(-0.62, sin(an * 2.0 + id * 9.0)); m = ring; if (r < 0.25) { m = 0.34; } }
  else if (uWrap == 9) { vec2 u = q / 0.15; vec2 g = (abs(fract(u) - 0.5) - 0.25) * 0.15; m = (cut(g.x) + cut(g.y)) * 0.5; }
  else if (uWrap == 11) { float w1 = n3(p * 2.1 + 3.0), w2 = n3(p * 5.2); float x = dot(p, vec3(1.5, 1.9, -2.0)) + w1 * 2.2 + w2 * 0.7; float v = abs(fract(x * 0.9) - 0.5); float x2 = dot(p, vec3(-2.2, 1.4, -1.6)) + w1 * 1.4 + w2 * 1.2; float v2 = abs(fract(x2 * 0.7) - 0.5); m = (1.0 - smoothstep(0.0, 0.14, v)) * 0.42 * w2 * 1.5 + (1.0 - smoothstep(0.012, 0.045, v)) * 0.95 + (1.0 - smoothstep(0.008, 0.03, v2)) * 0.6; }
  return vec4(c, clamp(m, 0.0, 1.0));
}
/** The world as shiny paint sees it: light sky, a bright band at the horizon, a warm street. */
vec3 street(vec3 r, float rough) { float w = 0.05 + rough * 0.6; vec3 sky = mix(vec3(1.02, 1.0, 0.97), vec3(0.58, 0.78, 1.0), smoothstep(0.02, 0.75, r.y)); vec3 low = mix(vec3(0.44, 0.40, 0.47), vec3(0.80, 0.77, 0.80), smoothstep(-0.7, 0.0, r.y)); return mix(low, sky, smoothstep(-w, w, r.y + 0.03 * sin(r.x * 9.0) * (1.0 - rough))); }`;

const base = /* glsl */ `
  float carGlow = 0.0; vec3 v0 = normalize(cameraPosition - vW); int id = int(vCol.a * 255.0 + 0.5); vec3 ln = normalize(vLN); bool paint = id == 100 || id == 101;
  #ifndef FLATCAR
  if ((id == 113 || id == 115 || id == 107) && abs(vLP.x) > uArchIn.x - 0.06 && min(length(vLP.zy - vec2(uArch.x, uArch.z)), length(vLP.zy - vec2(uArch.y, uArch.z))) < uArch.w + 0.03) discard;
  #endif
  // Party car: the ceiling is a night sky.
  float party = uParty > 0.0 ? max(uParty, uNight) : 0.0; if (party > 0.0 && paint && !gl_FrontFacing && vLP.y > 1.45) { paint = false; id = 119; }
  if (paint) {
    #ifndef FLATCAR
    if (abs(vLP.x) > uArchIn.x && min(length(vLP.zy - vec2(uArch.x, uArch.z)), length(vLP.zy - vec2(uArch.y, uArch.z))) < uArch.w) discard;
    #endif
    float ao = vCol.r; float sp = uSplit.x - (vLP.z > uSplit.w ? uSplit.y * max(0.0, 1.0 - pow(vLP.x / max(0.01, uSplit.z), 2.0)) : 0.0); float low = uSplit.x > 0.0 ? cut(vLP.y - sp) : 0.0; float up = id == 101 ? 1.0 : low; vec3 pa = mix(uCarA, uCarB, up); 
    if (uWrap > 0 && (id == 100 || uWrap == 1 || (uWrap > 6 && uSplit.x > 0.0))) { vec4 w = wrap(vLP, ln, pa); pa = mix(pa, w.rgb, w.a * (uWrap == 1 ? 1.0 : 1.0 - up)); }
    if (uSplit.x > 0.0 && id == 100) { float d = abs(vLP.y - sp) - 0.011; pa = mix(pa, vec3(0.93, 0.92, 0.95), cut(d)); }
    base = pa * ao;
    if (id == 100) {
      float line = 1.0; bool sd = abs(ln.x) > 0.45 && abs(vLP.x) > 0.3; /* widths are measured outside the ifs, or the borders get specks */ for (int i = 0; i < 3; i++) { float k = seam(rbox(vLP.zy - uDoors[i].xy, uDoors[i].zw, 0.09)); if (sd && uDoors[i].z > 0.0) line *= k; }
      float hl = seam(rbox(vec2(vLP.x, vLP.z - uHoodLine.x), vec2(uHoodLine.z, uHoodLine.y), uHoodLine.w)); if (vLP.y > uBox.w && ln.y > 0.12 && uHoodLine.w > 0.0) line *= hl;
      float ll = seam(rbox(vec2(vLP.x, vLP.z - uLidLine.x), vec2(uLidLine.z, 3.0), 0.02)); if (uLidLine.w > 0.0 && vLP.z < 0.0 && abs(ln.x) < 0.8 && vLP.y > uLidLine.y) line *= ll;
      base *= line;
    }
    vec4 st = vec4(base, 0.0); if (ln.z > 0.5 && uSpotOf[0].y > 1.5) st = decal(st, vLP.xy, uSpot[0], 1.0); else if (vLP.z < 0.0 && ln.z < -0.1 && abs(ln.x) < 0.6) st = decal(st, vLP.xy, uSpot[3], -1.0); else if (uSpotOf[0].y < 1.5 && ln.y > 0.55 && ln.y > abs(ln.z)) st = decal(st, vec2(vLP.x, -vLP.z) * vec2(uSpotOf[0].x, 1.0), uSpot[0], 1.0); else if (abs(ln.x) > 0.3) { st = decal(st, vLP.zy, uSpot[1], -sign(vLP.x)); st = decal(st, vLP.zy, uSpot[2], -sign(vLP.x)); }
    base = st.rgb; carGlow = -st.a;
  }
  else if (id == 102) base = uRim * vCol.rgb;
  else if (id == 107) { base = uSeatCol * vCol.rgb; base = made(base, uSeatId, vLP * 1.0, ln, sheen, shine); }
  else if (id == 114 && gl_FrontFacing && vLP.y > uArch.z && abs(vLP.x) > uArchIn.x + 0.01 && abs(vLP.x) < uArchIn.x + 0.17 && abs(min(length(vLP.zy - vec2(uArch.x, uArch.z)), length(vLP.zy - vec2(uArch.y, uArch.z))) - uArch.w - 0.012) < 0.02) { /* a wheel house seen from inside has the color of the walls */ base = mix(uSeatCol, vec3(dot(uSeatCol, vec3(0.34))), 0.12) * 0.70; }
  else if (id == 113) { base = mix(uSeatCol, vec3(dot(uSeatCol, vec3(0.34))), 0.12) * 0.86 * vCol.rgb; sheen = 0.1; }
  else if (id == 109) { base = uCarB * vCol.rgb; base *= 0.97 + 0.05 * sin(vLP.x * 420.0) * sin(vLP.z * 420.0) * fine(vLP.xz * 130.0); base *= 1.0 - uFold * 0.22 * (0.5 + 0.5 * sin(vLP.z * 46.0)); sheen = 0.14; }
  else if (id == 103) { base = mix(vec3(0.90, 0.95, 1.0), vec3(1.0, 0.95, 0.76), uLit); shine = 0.9; }
  else if (id == 104) { base = vec3(0.86, 0.10, 0.16) * (0.9 + 0.1 * sin(vLP.x * 190.0)); shine = 0.7; }
  else if (id == 108) { base = vec3(1.0, 0.62, 0.16); shine = 0.7; }
  else if (id == 105) { base = vCol.rgb; shine = 0.10; }
  else if (id == 110) { shine = 0.0; }
  else if (id == 116) { base = uCarA * vCol.rgb; }
  else if (id == 118) { base = uCarA * vCol.rgb; shine = 0.55; }
  else if (id == 106) { bool f = vLP.z > 0.0; vec2 q = vLP.xy - (f ? uPlateAt[0].xy : uPlateAt[1].xy); if (!f) q.x = -q.x; vec3 ink = dot(uPlateCol, vec3(0.3, 0.59, 0.11)) > 0.5 ? vec3(0.20, 0.17, 0.32) : vec3(1.0, 0.98, 0.95); base = uPlateCol; float n = max(uChars, 1.0); float h = uPlateSize.y * 1.30; float w = min(h * 0.62, uPlateSize.x * 1.72 / n); float t = q.x / w + n * 0.5; float i = floor(t); if (i >= 0.0 && i < n && abs(q.y) < h * 0.5) { float g = uText[int(i)]; vec2 u = vec2((fract(t) - 0.5) * w / h + 0.5, 0.5 - q.y / h); vec2 cell = vec2(mod(g, 16.0), floor(g / 16.0)); vec2 k = vec2(0.0625, 0.0625); vec4 tx = textureGrad(uAtlas, vec2(0.0, 0.75) + (cell + clamp(u, 0.03, 0.97)) * k, dFdx(q) / h * k.x, dFdy(q) / h * k.y); base = mix(base, ink, tx.a); } base = mix(base, ink, 0.8 * cut(abs(rbox(q, uPlateSize - 0.012, 0.018)) - 0.0035)); shine = 0.15; }
  else if (id == 119) base = vec3(0.13, 0.11, 0.32);
  else if (id == 111) { carGlow = max(0.35 + 0.65 * uNight, party); }`;

const light = /* glsl */ `
  { vec3 v = v0; vec3 r = reflect(-v, n); float nv = max(0.0, dot(n, v)); float fr = pow(1.0 - nv, 4.0); vec3 amb = mix(vec3(1.0), uAmbient, 0.8);
    if (paint && carGlow > -0.5) {
      float up = smoothstep(0.48, 0.64, r.y) * (1.0 - smoothstep(0.80, 0.97, r.y) * (1.0 - smoothstep(0.55, 0.85, min(base.r, min(base.g, base.b))))) * smoothstep(0.80, 0.50, abs(r.x * 0.8 + r.z * 0.35));
      if (uFinish == 0) { float sh = smoothstep(0.12, 0.40, r.y) * (1.0 - smoothstep(0.55, 0.95, r.y)); float deep = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b)); /* strong colors stay strong */ c += street(r, 0.0) * amb * (0.070 + 0.54 * fr) - base * 0.06 + (up * 0.27 + sh * mix(1.0, 0.12, smoothstep(0.25, 0.6, deep)) * vec3(0.13, 0.17, 0.22)) * amb; }
      else if (uFinish == 1) { float k = pow(max(0.0, dot(n, normalize(v + uSun))), 9.0); float fl = hs(floor(vLP.xy * 420.0) + floor(vLP.zz * 420.0) * 0.37) - 0.5; vec3 e = street(r, 0.16); c = base * (lit * 0.66 + glow) + base * e * amb * 0.52 + (base * 0.8 + 0.2) * k * 0.62 * amb + fl * 0.05 * (0.3 + k) + e * fr * 0.36 * amb; }
      else if (uFinish == 2) { vec3 ir = 0.5 + 0.5 * cos(6.2832 * (nv * 1.15 + r.y * 0.22 + vec3(0.02, 0.36, 0.70))); float k = 0.10 + 0.24 * (1.0 - nv); c = c * (1.0 - k * 0.6) + (ir * 0.40 + 0.60) * (base * 0.55 + 0.45) * k * amb + street(r, 0.10) * amb * (0.08 + 0.42 * fr) + up * amb * 0.20; }
      else if (uFinish == 3) { c = base * (lit * 0.97 + glow) + (base * 0.5 + 0.15) * amb * 0.22 * pow(1.0 - nv, 2.5); }
      else if (uFinish == 4) { c += street(r, 0.0) * amb * (0.05 + 0.45 * fr) - base * 0.03 + up * amb * 0.18; for (int k = 0; k < 2; k++) { float s = k == 0 ? 34.0 : 72.0; vec3 g = vLP * s; vec3 i = floor(g); float h = hs(i.xy + i.z * 31.7 + float(k) * 9.0); vec3 o = fract(g) - 0.5; float tw = pow(0.5 + 0.5 * sin(h * 90.0 + dot(v, vec3(23.0, 31.0, 19.0)) * (1.0 + h) + uTime * 0.8), 5.0); float dot2 = 1.0 - smoothstep(0.12, 0.42, length(o)); float on = step(0.45, h) * dot2 * tw; vec3 tint = 0.72 + 0.28 * cos(6.28 * (h * 7.0 + vec3(0.0, 0.33, 0.67))); c += tint * on * (k == 0 ? 1.15 : 0.9) * amb * (1.0 - 0.75 * smoothstep(0.7, 2.6, length(fwidth(g)))); } c += (hs(floor(gl_FragCoord.xy * 0.5) + floor(vLP.xy * 40.0)) > 0.985 ? 0.12 : 0.0) * amb; }
      else { vec3 e = street(r, 0.0); float band = smoothstep(0.02, 0.10, r.y) * (1.0 - smoothstep(0.10, 0.34, r.y)); c = mix(vec3(1.0), base * 1.12, 0.82) * (e * 0.92 + band * 0.26) * amb * mix(0.70, 1.0, smoothstep(-0.4, 0.5, n.y)) + up * 0.42 * amb + base * glow * 0.5; }
      { float hi = max(c.r, max(c.g, c.b)); if (hi > 0.88) c *= (0.88 + (hi - 0.88) * 0.42) / hi; }
    } else if (paint) c += street(r, 0.0) * amb * (0.03 + 0.25 * fr);
    else if (id == 110) { vec3 e = street(r, 0.0); c = base * (e * 0.95 + 0.14 * smoothstep(0.02, 0.1, r.y) * (1.0 - smoothstep(0.1, 0.4, r.y))) * amb * mix(0.72, 1.02, smoothstep(-0.5, 0.4, n.y)) + base * glow * 0.4; }
    else if (id == 102) { vec3 e = street(r, 0.08); c = mix(c, base * e * amb * 1.05, 0.45) + e * fr * 0.2 * amb; }
    else if (id == 112) { vec3 e = street(r, 0.0); c = mix(vec3(0.30, 0.42, 0.56), vec3(0.62, 0.78, 0.92), smoothstep(-0.2, 0.7, n.y + v.y)) * amb + e * (0.10 + 0.5 * fr) * amb; }
    if (id == 103) c = mix(c, vec3(1.05, 1.0, 0.86), uLit * 0.9);
    if (id == 104) c = mix(c, vec3(1.0, 0.24, 0.26), clamp(uLit * 0.45 + uBrake * 0.9, 0.0, 1.0));
    if (id == 108) c = mix(c, vec3(1.0, 0.76, 0.25), vLP.x > 0.0 ? uBlink.x : uBlink.y);
    if (id == 111) c = mix(c, base * 1.1 + 0.12, carGlow);
    if (party > 0.0) {
      vec3 hue = 0.62 + 0.38 * cos(vLP.z * 2.1 + vLP.x * 1.7 - uTime * 0.8 + vec3(0.0, 2.1, 4.2));
      if (id == 107 || id == 113 || id == 115) { vec2 g = vec2(vLP.x + vLP.y * 0.6, vLP.z + vLP.y * 0.5) * 4.6 + vec2(sin(uTime * 0.31) * 1.6, uTime * 0.34); vec2 i = floor(g); float h = hs(i); float d = 1.0 - smoothstep(0.17, 0.27, length(fract(g) - 0.5 + (h - 0.5) * 0.3)); vec3 dc = 0.6 + 0.4 * cos(h * 6.28 + vec3(0.0, 2.1, 4.2)); c += (base * 0.75 + 0.10) * hue * party * 0.62 + dc * d * step(0.35, h) * party * 0.42; }
      else if (id == 111) c = base * 1.15 + 0.05;
      else if (id == 110 && vLP.y > 1.0 && abs(vLP.x) < 0.88) { vec3 l = pow(0.5 + 0.5 * cos(vLP.z * 1.5 + vLP.x * 1.2 - uTime * 1.1 + vec3(0.0, 2.1, 4.2)), vec3(0.7)); c = mix(c, l + 0.12, uNight * 0.92); }
      else if (id == 119) { vec2 g = vLP.xz * 9.0; vec2 i = floor(g); float h = hs(i); float s = 1.0 - smoothstep(0.04, 0.13 + 0.08 * h, length(fract(g) - 0.5 + (vec2(h, hs(i + 7.0)) - 0.5) * 0.6)); c = mix(vec3(0.10, 0.08, 0.27), vec3(0.34, 0.16, 0.46), 0.5 + 0.5 * sin(vLP.z * 1.8 + uTime * 0.3)) * (0.5 + 0.5 * party) + vec3(1.0, 0.94, 0.80) * s * (0.55 + 0.45 * sin(uTime * 1.4 + h * 40.0)); }
    }
    #ifdef CARGLASS
    float gs = fract((vLP.y * 0.9 + vLP.z * 0.5 + vLP.x * 0.55) * 1.05); float gl = smoothstep(0.10, 0.17, gs) * (1.0 - smoothstep(0.30, 0.37, gs)) + 0.7 * smoothstep(0.43, 0.46, gs) * (1.0 - smoothstep(0.50, 0.53, gs)); gl *= 0.5 + 0.5 * smoothstep(-0.3, 0.6, r.y); al = clamp(0.13 + 0.44 * fr + gl * 0.15, 0.0, 0.75); /* nearly clear where it is in front of her face */ al *= mix(0.22, 1.0, smoothstep(0.24, 0.46, length(cross(uHer - vW, v)))); c = mix(vec3(0.60, 0.80, 0.90), street(r, 0.0), 0.25 + 0.55 * fr) * amb + gl * 0.32;
    #endif
  }`;

export type CarMat = THREE.ShaderMaterial;
/** One material for a whole car (it knows her colors, finish, print, stickers and plate) and one for its windows, which share every setting. */
export function carMaterials(atlas: THREE.Texture): { body: CarMat; glass: CarMat; u: Record<string, THREE.IUniform>; free(): void } {
  const c = (h = '#ffffff'): THREE.IUniform => ({ value: new THREE.Color(h) }); const v4 = (): THREE.Vector4 => new THREE.Vector4(0, 0, 0, 0);
  const u: Record<string, THREE.IUniform> = { uCarA: c(), uCarB: c(), uRim: c(), uWrapCol: c(), uSeatCol: c(), uPlateCol: c(), uFinish: { value: 0 }, uWrap: { value: 0 }, uSeatId: { value: 0 }, uArch: { value: new THREE.Vector4(9, 9, 0, 0) }, uArchIn: { value: new THREE.Vector2(9, 0) }, uSplit: { value: v4() }, uDoors: { value: [v4(), v4(), v4()] }, uHoodLine: { value: v4() }, uLidLine: { value: v4() }, uSpot: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, -1)) }, uSpotOf: { value: [0, 1, 2, 3].map(() => new THREE.Vector2(1, 1)) }, uPlateAt: { value: [v4(), v4()] }, uPlateSize: { value: new THREE.Vector2(0.2, 0.06) }, uText: { value: new Float32Array(8) }, uChars: { value: 1 }, uLit: { value: 0 }, uBrake: { value: 0 }, uFold: { value: 0 }, uParty: { value: 0 }, uHer: { value: new THREE.Vector3(0, -99, 0) }, uBlink: { value: new THREE.Vector2() }, uBox: { value: new THREE.Vector4(-1.6, 1.6, 1, 0.5) }, uAtlas: { value: atlas } };
  const body = toyMaterial({ made: true, double: true, car: { head, base, light, u } }); const glass = toyMaterial({ made: true, double: true, alpha: 0.3, car: { head, base, light, u, glass: true } }); glass.depthWrite = false;
  return { body, glass, u, free: () => { body.dispose(); glass.dispose(); } };
}
/** One plain material for every far-away car: shiny paint, dark windows, chrome. Colors are painted on the shape. */
let far: CarMat | null = null;
export function farMaterial(): CarMat { if (!far) { far = toyMaterial({ made: true, double: true, car: { head, base: base.replace('bool paint = id == 100 || id == 101;', 'bool paint = false; bool shiny = id == 100 || id == 101;'), light: light.replace('if (paint && carGlow > -0.5) {', 'if (shiny) c += street(r, 0.0) * amb * (0.055 + 0.5 * fr) - base * 0.05; if (paint && carGlow > -0.5) {'), u: carMaterials(new THREE.Texture()).u } }); } return far; }
export const finishNo = (f: string): number => FINISHES.indexOf(f as 'gloss'); export const wrapNo = (w: string): number => WRAPS.indexOf(w as 'none');
