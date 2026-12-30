import * as THREE from 'three';
import { GLSL, lit } from './glsl';

/** Middle of the round hall, and its measures: tiles, floor, balcony, upper balcony. */
export const MID = -1.5; export const R = { stage: 3.2, tiles: 8.8, floor: 11.6, back: 14, top: 16.4 }; export const H = { stage: 1.1, low: 3.2, high: 6.4, roof: 10.6 };
export const OPEN = 14; export const STAIR = 48; export const STEPS = 16; /** Where the mirror corridor comes in, in degrees from the back, clockwise seen from above. */ export const DOOR = 118;
const D = Math.PI / 180;
/** A spot on the circle: 0 is the back, 90 the right side. */
export const spot = (deg: number, r: number, y = 0): [number, number, number] => [Math.sin(deg * D) * r, y, MID - Math.cos(deg * D) * r];
/** How high she stands there: the stage, its steps, the two curved stairs, the balcony. */
/** The mirror corridor: from the hall to the way out. */
export const HALLWAY = { x0: 10.2, x1: 18, z0: 3.05, z1: 5.45, h: 2.6 };
export function heightAt(x: number, z: number): number {
  if (x > 9.6 && z > HALLWAY.z0 - 0.1 && z < HALLWAY.z1 + 0.1) return 0;
  const dx = x; const dz = z - MID; const r = Math.hypot(dx, dz); if (r < R.stage) return H.stage; if (x < 0 && Math.abs(dz) < 0.85 && r < 4.75) return H.stage * Math.min(1, Math.max(0, Math.ceil((4.75 + x) / 0.31) / 5));
  if (r < R.floor + 0.02) return 0; const a = Math.abs(Math.atan2(dx, -dz)) / D; if (a < OPEN || r > R.back + 0.4) return 0; return H.low * Math.min(1, Math.ceil((a - OPEN) / (STAIR - OPEN) * STEPS) / STEPS);
}
enum K { matte, neon, tiles, sky, metal, screen, gloss, riser, mirror, skirt, ribs, arch, cover }
type P3 = [number, number, number];
/** Collects everything the hall is built of into one mesh. */
class Build {
  pos: number[] = []; nor: number[] = []; col: number[] = []; kind: number[] = []; uv: number[] = [];
  quad(a: P3, b: P3, c: P3, d: P3, k: K, hex: string, uv: [number, number, number, number] = [0, 0, 1, 1], n?: P3): void {
    const q = new THREE.Color(hex); const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const v = new THREE.Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2]); const m = n ?? u.cross(v).normalize().toArray(); const p = [a, b, c, a, c, d]; const t = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]];
    p.forEach((s, i) => { this.pos.push(...s); this.nor.push(...m); this.col.push(q.r, q.g, q.b); this.kind.push(k); this.uv.push(t[i]![0]!, t[i]![1]!); });
  }
  /** Pulls a line (distance from the middle, height) around the hall. Seen from the middle. uv: around in metres, along the line 0 to 1. */
  turn(line: [number, number][], a0: number, a1: number, step: number, k: K, hex: string, flat = false): void {
    const n = Math.max(1, Math.round(Math.abs(a1 - a0) / step)); for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n; const q = a0 + (a1 - a0) * (i + 1) / n; for (let j = 0; j < line.length - 1; j++) { const [r0, y0] = line[j]!; const [r1, y1] = line[j + 1]!; const w = flat ? 1 : Math.max(r0, r1) * D; this.quad(spot(p, r0, y0), spot(q, r0, y0), spot(q, r1, y1), spot(p, r1, y1), k, hex, flat ? [i / n, j / (line.length - 1), (i + 1) / n, (j + 1) / (line.length - 1)] : [p * w, j / (line.length - 1), q * w, (j + 1) / (line.length - 1)]); } }
  }
  /** A bar from one spot to another, seen from below and the middle. */
  bar(a: P3, b: P3, w: number, k: K, hex: string): void { const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); for (const s of [new THREE.Vector3(0, 1, 0.01), new THREE.Vector3(1, 0, 0.01)]) { const v = u.clone().cross(s).normalize().multiplyScalar(w / 2); const [x, y, z] = v.toArray(); this.quad([a[0] - x, a[1] - y, a[2] - z], [b[0] - x, b[1] - y, b[2] - z], [b[0] + x, b[1] + y, b[2] + z], [a[0] + x, a[1] + y, a[2] + z], k, hex, [0, 0, 6, 1]); } }
  box(x: number, y: number, z: number, w: number, h: number, d: number, ry: number, k: K, hex: string): void {
    const c = Math.cos(ry * D); const s = Math.sin(ry * D); const at = (a: number, b: number, e: number): P3 => [x + a * c + e * s, y + b, z - a * s + e * c]; const [i, j, l] = [w / 2, h, d / 2];
    this.quad(at(-i, 0, l), at(i, 0, l), at(i, j, l), at(-i, j, l), k, hex); this.quad(at(i, 0, l), at(i, 0, -l), at(i, j, -l), at(i, j, l), k, hex); this.quad(at(-i, 0, -l), at(-i, 0, l), at(-i, j, l), at(-i, j, -l), k, hex); this.quad(at(-i, j, l), at(i, j, l), at(i, j, -l), at(-i, j, -l), k, hex); this.quad(at(i, 0, -l), at(-i, 0, -l), at(-i, j, -l), at(i, j, -l), k, hex);
  }
  done(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); const f = (n: string, a: number[], s: number): void => { g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); }; f('position', this.pos, 3); f('normal', this.nor, 3); f('tint', this.col, 3); f('kind', this.kind, 1); f('st', this.uv, 2); g.computeBoundingSphere(); return g; }
}
const PLUM = '#3a1d5c'; const DEEP = '#241246'; const GOLD = '#f2c57a'; const STEEL = '#9a90c8';

function shape(): THREE.BufferGeometry {
  const b = new Build();
  // ---------- floor and stage ----------
  b.turn([[R.tiles, 0], [R.stage, 0]], 0, 360, 7.5, K.tiles, '#ffffff'); b.turn([[R.tiles + 0.1, 0.012], [R.tiles - 0.02, 0.012]], 0, 360, 5, K.neon, '#ffffff'); b.turn([[R.floor + 0.05, 0], [R.tiles, 0]], 0, 360, 7.5, K.gloss, DEEP);
  b.turn([[3.5, 0], [3.5, 0.1], [3.2, 0.14]], 0, 360, 9, K.metal, GOLD); b.turn([[3.2, 0.14], [3.2, 0.96]], 0, 360, 6, K.skirt, '#ffffff', true); b.turn([[3.24, 0.95], [3.24, 1.06], [3.1, 1.105]], 0, 360, 6, K.neon, '#ffffff'); b.turn([[3.12, 1.1], [0.001, 1.1]], 0, 360, 12, K.gloss, PLUM);
  for (let i = 0; i < 5; i++) { const y = H.stage * (i + 1) / 5; const x = -4.75 + 0.31 * i; b.quad([x, y - 0.22, MID - 0.8], [x, y - 0.22, MID + 0.8], [x, y, MID + 0.8], [x, y, MID - 0.8], K.riser, '#ffffff', [0, i / 5, 1, (i + 1) / 5], [-1, 0, 0]); b.quad([x, y, MID + 0.8], [x + 0.31, y, MID + 0.8], [x + 0.31, y, MID - 0.8], [x, y, MID - 0.8], K.gloss, PLUM); b.quad([x, 0, MID + 0.8], [x + 0.31, 0, MID + 0.8], [x + 0.31, y, MID + 0.8], [x, y, MID + 0.8], K.matte, PLUM); }
  // ---------- the walls below, with the way to the stairs at the back and the corridor on the right ----------
  b.turn([[R.floor, 0], [R.floor, H.low - 0.45]], STAIR, DOOR - 8, 4, K.ribs, PLUM); b.turn([[R.floor, 0], [R.floor, H.low - 0.45]], DOOR + 8, 360 - STAIR, 4, K.ribs, PLUM); b.turn([[R.floor, 2.55], [R.floor, H.low - 0.45]], DOOR - 8, DOOR + 8, 4, K.ribs, PLUM);
  // ---------- two curved stairs and the landing between them ----------
  b.turn([[R.back, 0], [R.floor, 0]], -OPEN, OPEN, 7, K.gloss, DEEP); for (const s of [-1, 1]) for (let i = 0; i < STEPS; i++) { const a = (OPEN + (STAIR - OPEN) * i / STEPS) * s; const e = (OPEN + (STAIR - OPEN) * (i + 1) / STEPS) * s; const y = H.low * (i + 1) / STEPS; const y0 = H.low * i / STEPS; const [p, q] = s > 0 ? [a, e] : [e, a];
    b.quad(spot(a, s > 0 ? R.back : R.floor, y0), spot(a, s > 0 ? R.floor : R.back, y0), spot(a, s > 0 ? R.floor : R.back, y), spot(a, s > 0 ? R.back : R.floor, y), K.riser, '#ffffff', [0, i / STEPS, 1, (i + 1) / STEPS]); b.quad(spot(p, R.floor, y), spot(q, R.floor, y), spot(q, R.back, y), spot(p, R.back, y), K.gloss, PLUM);
    b.quad(spot(p, R.floor, 0), spot(q, R.floor, 0), spot(q, R.floor, y), spot(p, R.floor, y), K.ribs, PLUM, [p * R.floor * D, 0, q * R.floor * D, 1]); b.quad(spot(p, R.floor - 0.02, y - 0.07), spot(q, R.floor - 0.02, y - 0.07), spot(q, R.floor - 0.02, y), spot(p, R.floor - 0.02, y), K.neon, '#ffffff'); if (i % 2) b.bar(spot((a + e) / 2, R.floor + 0.06, y), spot((a + e) / 2, R.floor + 0.06, y + 0.95), 0.035, K.metal, GOLD); }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const t = (k: number): P3 => spot((OPEN + (STAIR - OPEN) * k / 8) * s, R.floor + 0.06, H.low * k / 8 + 1.05); b.bar(t(i), t(i + 1), 0.06, K.neon, '#ffffff'); }
  // ---------- the balconies ----------
  for (const [r0, r1, y, a0, e] of [[R.floor, R.back, H.low, STAIR, 1.0], [R.back - 0.5, R.top, H.high, 54, 1.0]] as const) {
    b.turn([[r1, y - 0.42], [r0, y - 0.42], [r0, y - 0.3]], a0, 360 - a0, 6, K.matte, PLUM); b.turn([[r0 - 0.03, y - 0.3], [r0 - 0.03, y - 0.14]], a0, 360 - a0, 6, K.neon, '#ffffff'); b.turn([[r0, y - 0.14], [r0, y + 0.04], [r0 + 0.1, y + 0.04]], a0, 360 - a0, 6, K.metal, GOLD); b.turn([[r0 + 0.1, y], [r1, y]], a0, 360 - a0, 6, K.gloss, DEEP); b.turn([[r0 + 0.04, y + e], [r0 + 0.04, y + e + 0.07]], a0, 360 - a0, 6, K.metal, GOLD); b.turn([[r0 + 0.04, y + e * 0.5], [r0 + 0.04, y + e * 0.5 + 0.03]], a0, 360 - a0, 6, K.metal, GOLD);
    for (let a = a0; a <= 360 - a0; a += 6) b.bar(spot(a, r0 + 0.05, y), spot(a, r0 + 0.05, y + e), 0.04, K.metal, GOLD);
  }
  b.turn([[R.back, H.low], [R.back, H.high - 0.42]], STAIR, 360 - STAIR, 4, K.ribs, PLUM); b.turn([[R.top, H.high], [R.top, H.roof]], 54, 306, 4, K.ribs, PLUM);
  for (const e of [54, -54]) b.quad(spot(e, R.back - 0.05, 0), spot(e, R.top + 0.1, 0), spot(e, R.top + 0.1, H.roof), spot(e, R.back - 0.05, H.roof), K.ribs, PLUM, [0, 0, 2.4, 1]);
  // ---------- the mirror corridor ----------
  b.turn([[30, -0.03], [R.floor, -0.03]], 0, 360, 15, K.gloss, DEEP); b.quad([10.6, HALLWAY.h, 2.98], [26, HALLWAY.h, 2.98], [26, 13, 2.98], [10.6, 13, 2.98], K.cover, PLUM, [0, 0, 15.4, 1]); b.quad([18, 0, 2.98], [26, 0, 2.98], [26, HALLWAY.h, 2.98], [18, HALLWAY.h, 2.98], K.cover, PLUM, [7.4, 0, 15.4, 1]);
  { const { x0, x1, z0, z1, h } = HALLWAY; b.quad([x0, 0.004, z1], [x1, 0.004, z1], [x1, 0.004, z0], [x0, 0.004, z0], K.gloss, DEEP, [0, 0, 8, 1]); b.quad([x0 + 1.2, 0, z0], [x1, 0, z0], [x1, h, z0], [x0 + 1.2, h, z0], K.mirror, '#ffffff', [0, 0, x1 - x0, h]); b.quad([x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0], K.arch, '#000000', [0, 0, 1, 1]);
    for (const z of [z0 + 0.05, z1 - 0.05]) b.quad([x0 + 0.8, 0.012, z + 0.03], [x1, 0.012, z + 0.03], [x1, 0.012, z - 0.03], [x0 + 0.8, 0.012, z - 0.03], K.arch, '#ffffff', [0, 0, 4, 1]);
    for (let i = 0; i < 5; i++) { const x = 11.7 + i * 1.5; const mz = (z0 + z1) / 2; const w = (z1 - z0) / 2; const l: P3[] = [[x, 0, z0 + 0.04], [x, h - 0.9, z0 + 0.04]]; for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8; l.push([x, h - 0.9 + Math.sin(t) * 0.86, mz - Math.cos(t) * (w - 0.04)]); } l.push([x, h - 0.9, z1 - 0.04], [x, 0, z1 - 0.04]); for (let k = 0; k < l.length - 1; k++) b.bar(l[k]!, l[k + 1]!, 0.07, K.arch, '#ffffff'); } }
  // ---------- the wall of screens ----------
  b.turn([[R.back, 0], [R.back, H.roof]], -54, 54, 4, K.ribs, DEEP); const sc = (a0: number, a1: number, y0: number, y1: number, r: number): void => { b.turn([[r, y0], [r, y1]], a0, a1, 4, K.screen, a1 - a0 > 40 ? '#ffffff' : a0 < 0 ? '#000000' : '#808080', true); for (const y of [y0, y1]) b.turn([[r - 0.04, y - 0.06], [r - 0.04, y + 0.06]], a0, a1, 4, K.metal, GOLD); for (const a of [a0, a1]) b.bar(spot(a, r - 0.04, y0), spot(a, r - 0.04, y1), 0.12, K.metal, GOLD); };
  sc(-31, 31, 3.5, 10.2, 13.75); sc(34, 50, 5.1, 9.6, 13.75); sc(-50, -34, 5.1, 9.6, 13.75);
  // ---------- the roof: glass cut like a prism, with light along every edge ----------
  const roof: [number, number][] = [[R.top, H.roof], [12.4, 14.2], [6.4, 16.8], [0.01, 17.8]]; b.turn([[R.back - 0.3, H.roof - 0.1], [R.top, H.roof]], 0, 360, 10, K.matte, DEEP); b.turn(roof, 0, 360, 30, K.sky, '#ffffff'); for (let a = 0; a < 360; a += 30) for (let j = 0; j < 3; j++) { b.bar(spot(a, roof[j]![0] - 0.05, roof[j]![1] - 0.05), spot(a, roof[j + 1]![0], roof[j + 1]![1] - 0.05), 0.13, K.neon, '#ffffff'); if (j) b.bar(spot(a, roof[j]![0] - 0.05, roof[j]![1] - 0.05), spot(a + 30, roof[j]![0] - 0.05, roof[j]![1] - 0.05), 0.13, K.neon, '#ffffff'); }
  // ---------- the ring the lamps hang from ----------
  for (const [r, y] of [[6.4, 8.5], [6.0, 8.5], [6.2, 8.95]] as const) b.turn([[r + 0.05, y], [r - 0.05, y]], 0, 360, 10, K.metal, STEEL); for (const [r, y] of [[6.4, 8.45], [6.0, 8.45]] as const) b.turn([[r - 0.04, y], [r - 0.04, y + 0.1]], 0, 360, 10, K.metal, STEEL); for (let a = 0; a < 360; a += 15) { b.bar(spot(a, 6.4, 8.5), spot(a + 7.5, 6.2, 8.95), 0.05, K.metal, STEEL); b.bar(spot(a + 7.5, 6.2, 8.95), spot(a + 15, 6.0, 8.5), 0.05, K.metal, STEEL); } for (let a = 45; a < 360; a += 90) b.bar(spot(a, 6.2, 8.9), spot(a, 6.6, 16.6), 0.05, K.metal, STEEL);
  return b.done();
}

const FRAG = /* glsl */ `precision highp float; ${GLSL}
varying vec3 vW,vN,vT; varying vec2 vS; flat varying int vK; uniform vec4 uOut; uniform float uLook,uLook2,uMix,uWho; uniform vec2 uWin; uniform sampler2D uLive; uniform vec3 uTop,uLow;
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
// ---------- moving pictures for the screens; p goes across (about -2 to 2) and up (-1 to 1) ----------
vec3 art(int m,vec2 p){ float t=uSec; vec3 c;
 if(m==0){ // silk: broad bands of color that fold over each other
  float v=p.y; c=mix(uHaze*.5,uC1*.55,.5+.5*p.y); for(int i=0;i<6;i++){ float f=5.-float(i); float y=.95*sin(p.x*(.8+.13*f)+t*(.32+.05*f)+f*1.7)*.55+.18*sin(p.x*2.1-t*.4+f)-.72+f*.27; float d=v-y; float k=smoothstep(.02,-.02,d); c=mix(c,pal(f*.21+p.x*.08+t*.02)*(.62+.6*exp(d*2.4)*step(d,0.)),k*.86); c+=pal(f*.21+.1)*.30*exp(-abs(d)*26.); } return c; }
 if(m==1){ // a kaleidoscope of glass
  float r=length(p),a=atan(p.y,p.x)+t*.10; float s=6.2832/10.; a=abs(mod(a,s)-s*.5); vec2 q=r*vec2(cos(a),sin(a)); q+=.18*vec2(sin(t*.31),cos(t*.27)); vec2 g=q*2.6; g.x+=g.y*.577; vec2 i=floor(g),f=fract(g); float u=step(1.,f.x+f.y); float h=h21(i+u*17.); c=mix(pal(h*2.+t*.03),rainbow(h*3.+r*.3),.30)*(.35+.75*h); float e=min(min(f.x,f.y),abs(f.x+f.y-1.)); c+=(1.-smoothstep(.0,.05,e))*.5*uC2; return c*(1.15-.35*r); }
 if(m==2){ // the sea at sunset with a big low sun
  float hz=-.18; float sun=length(p-vec2(0.,.12)); vec3 sky=mix(uC0,uC1*.7,smoothstep(hz,1.,p.y)); sky=mix(sky,vec3(1.,.86,.55),smoothstep(.56,.53,sun)*(1.-.75*step(.5,fract(p.y*9.+.1*t))*step(p.y,.12))); c=sky; float cl=smoothstep(.55,.8,vnoise(vec2(p.x*1.3+t*.05,p.y*5.))); c=mix(c,vec3(1.,.8,.85),cl*.35*step(hz,p.y)); if(p.y<hz){ float d=(hz-p.y); float w=sin(p.x*14./(.25+d)+t*1.2+sin(p.y*60.))*.5+.5; vec3 sea=mix(uC1*.5,uC2*.6,d*1.3); c=sea+vec3(1.,.75,.6)*smoothstep(.62,.0,abs(p.x)*(1.-d*.4))*w*.7+uC0*.15*w; } return c; }
 if(m==3){ // rings of light one can fly through
  float r=length(p*vec2(.8,1.)); float z=.55/(r+.06); float k=z+t*.55; float a=atan(p.y,p.x); float ring=abs(fract(k)-.5)*2.; c=pal(floor(k)*.17)*(.18+1.1*smoothstep(.55,.95,ring))*smoothstep(0.,.35,r); c+=pal(.4)*.35*smoothstep(.93,.99,cos(a*8.+k*.6))*smoothstep(.1,.5,r); return c+uC2*.35*exp(-r*5.); }
 if(m==4){ // flowers opening
  c=uHaze*.6+uC1*.18; for(int i=0;i<5;i++){ float f=float(i); vec2 o=vec2((f-2.)*.95,.28*sin(f*2.4+t*.21)); vec2 q=p-o; float r=length(q),a=atan(q.y,q.x)+t*.12*(mod(f,2.)*2.-1.); float open=.42+.10*sin(t*.5+f); float pet=open*(.62+.38*abs(cos(a*2.5+f))); c=mix(c,pal(f*.27)*(.55+.75*r/open),smoothstep(pet+.02,pet-.02,r)); c=mix(c,pal(f*.27+.35),smoothstep(pet*.55+.02,pet*.55-.02,r)); c=mix(c,vec3(1.,.9,.6),smoothstep(.085,.065,r)); } return c; }
 // stars that drift, and a comet
 c=mix(uHaze*.45,uC1*.35,.5-.5*p.y); for(int i=0;i<3;i++){ float f=float(i)+1.; vec2 q=p*(3.+f*2.)+vec2(t*.12*f,f*7.); vec2 g=floor(q),u=fract(q)-.5; float h=h21(g); u+=(vec2(h,h21(g+3.))-.5)*.6; float s=.06+.12*h; float st=max(0.,1.-length(u)/s); c+=pal(h*3.)*st*st*(.8+.5*h); c+=.35*vec3(1.)*max(0.,1.-(abs(u.x)*abs(u.y)*220.+length(u)*4.)); } return c; }
vec3 show(vec2 p){ vec3 c=art(int(uLook+.5),p); if(uMix>0.) c=mix(c,art(int(uLook2+.5),p),uMix); return c; }
vec3 night(vec3 d){ float y=clamp(d.y,0.,1.); vec3 c=mix(uLow,uTop,pow(y,.6)); vec2 q=d.xz/(.35+y)*14.; vec2 g=floor(q); float h=h21(g); vec2 u=fract(q)-.5-(vec2(h21(g+5.),h)-.5)*.7; c+=(1.-uGold)*step(.78,h)*smoothstep(.10,.0,length(u))*vec3(.9,.9,1.)*(.5+.5*h); return c; }
void main(){ vec3 V=normalize(cameraPosition-vW),N=normalize(vN); if(dot(N,V)<0.) N=-N; float r=length(vW.xz-vec2(0.,${MID.toFixed(1)}));
 if(uOut.w>.5&&vW.y>.06&&r>9.&&vK!=${K.mirror}&&vK!=${K.arch}&&vK!=${K.cover}&&dot(vW.xz-vec2(0.,${MID.toFixed(1)}),uOut.xy)>5.5) discard;
 vec3 sp=spots(vW)*uSpot; float up=N.y*.5+.5; vec3 amb=mix(uHaze*1.1+uC1*.10,vec3(.95,.62,.46),uGold*.55)*(.45+.75*uHouse); vec3 c;
 if(vK==${K.matte}){ c=vT*(amb*1.5*(.55+.45*up)+uC0*.16*uFloor*(1.-up)*2.*smoothstep(6.,0.,vW.y))+vT*sp*1.6+sp*.10; }
 else if(vK==${K.neon}){ vec3 q=pal(vS.x*.022+uTurn*.5+vW.y*.05); c=mix(q,vec3(1.),.28)*(.62+.55*uBeam); }
 else if(vK==${K.arch}){ if(vT.r<.5){ vec2 q=abs(vS-vec2(.5,.42)); float d=max(q.x-.30,q.y-.42); c=mix(pal(uTurn*.25+.3),vec3(1.),.35)*smoothstep(.05,.0,abs(d))*1.1+uHaze*(.35+.5*step(d,0.))+pal(.6)*.25*exp(-abs(d)*8.); } else c=mix(pal(vW.x*.09-uTurn*.75),vec3(1.),.30)*(.70+.35*uBeam); }
 else if(vK==${K.mirror}){ // two mirrors face to face: the arches go on and on
  vec3 d=-V; c=uHaze*.30; float k=1.; float z=max(.12,-d.z); for(int i=0;i<7;i++){ float f=float(i); vec3 p=vW+d*(f*2.4/z); vec2 q=vec2((fract((p.x-11.7)/1.5+.5)-.5)*1.5,p.y); float e=abs(q.x); vec3 a=mix(pal(floor((p.x-11.7)/1.5+.5)*.135-uTurn*.75+f*.11),vec3(1.),.22); float line=(smoothstep(.055,.015,e)+.20*exp(-e*9.))*step(p.y,2.6)*step(-.02,p.y); float fl=(smoothstep(.04,.0,abs(p.y))+.18*exp(-abs(p.y)*7.))+(smoothstep(.04,.0,abs(p.y-2.55))+.18*exp(-abs(p.y-2.55)*7.)); c+=a*(line+fl*.7)*k*(.55+.5*uBeam)*step(p.y,2.62); k*=.68; } }
 else if(vK==${K.tiles}||vK==${K.gloss}){ vec3 R_=reflect(-V,N); float fr=pow(1.-max(0.,dot(N,V)),3.); vec3 mir=mix(uHaze*.5,uC0*.5,smoothstep(-.1,.5,R_.y))+uC1*.25*smoothstep(.2,.8,abs(sin(atan(R_.x,R_.z)*7.)))*step(R_.y,.5);
  if(vK==${K.tiles}){ vec2 q=vW.xz-vec2(0.,${MID.toFixed(1)}); vec2 g=floor(q/.86),f=abs(fract(q/.86)-.5); vec2 m=(g+.5)*.86; float d=length(m),h=h21(g+.5); float w1=.5+.5*sin(6.2832*(d*.085-uTurn)),w2=.5+.5*sin(6.2832*(dot(m,vec2(.06,.035))+uTurn*.5)); float k=pow(mix(w1,w2,.35),2.2); float e=smoothstep(.5,.455,max(f.x,f.y)); float inn=1.-.42*smoothstep(.05,.5,length(f)); vec3 q1=pal(d*.07+floor(h*3.)*.33-uTurn*.25); q1=max(mix(vec3(dot(q1,vec3(.33))),q1,1.75),0.); c=q1*(.22+1.35*k+.22*h)*uFloor*e*inn+vec3(1.)*.03*e+q1*.05; c+=mir*(.10+.5*fr); }
  else c=vT*amb*1.7+mir*(.16+.75*fr)+pal(vS.x*.01+uTurn*.2)*.05*uFloor;
  c+=sp*(vK==${K.tiles}?.55:.75); if(r<${R.stage.toFixed(1)}) { float k=.5+.5*sin(6.2832*(r*.42-uTurn*.5)); c+=pal(r*.12-uTurn*.25)*(.10+.42*k*k*k)*uFloor; c+=pal(atan(vW.x,vW.z+1.5)*.159+uTurn*.1)*.5*uFloor*smoothstep(.05,.0,abs(fract(atan(vW.x,vW.z+1.5)*2.5465)-.5)*r*.4)*smoothstep(1.3,3.1,r); } }
 else if(vK==${K.sky}){ vec3 d=normalize(vW-vec3(cameraPosition.x*.3,2.,cameraPosition.z*.3)); c=night(d); float fr=pow(1.-abs(dot(N,V)),2.); c+=pal(d.x*.4+uTurn*.2)*.14*fr*uBeam+.06*fr; }
 else if(vK==${K.metal}){ vec3 R_=reflect(-V,N); float e=.5+.5*sin(R_.y*5.+R_.x*3.+1.); c=vT*(amb*.9+.18+.55*e*e*(.5+.5*uHouse))+vT*pal(R_.x*.3+uTurn*.3)*.5*uBeam*e+sp*.5; }
 else if(vK==${K.screen}){ vec2 p=vec2((vS.x-.5)*4.3,(vS.y-.5)*2.); vec3 a; if(vT.r>.9){ a=show(p); if(uWho>.001){ // herself, filmed live: once in the full height, or three times side by side below
   float h=uWin.x,n=uWin.y; vec2 q=vec2((vS.x-.5)*4.3/(1.75*h)+n*.5,vS.y/h); float in_=step(0.,q.x)*step(q.x,n)*step(q.y,1.); vec4 l=texture2D(uLive,vec2(fract(q.x),min(q.y,1.))); float mid_=1.-step(.5,abs(q.x-n*.5)); vec3 who=l.rgb/max(l.a,.01); who=mix(pal(floor(q.x)*.5+.1)*(.25+1.15*dot(who,vec3(.3,.55,.15))),who,mid_); a*=1.-.45*uWho; a=mix(a,who,uWho*in_*l.a); } } else { p=vec2((vS.x-.5)*1.7,(vS.y-.5)*2.); if(vT.r<.1) p.x=-p.x; a=show(p*1.15+vec2(2.6,0.)); }
  vec2 px=vS*vec2(vT.r>.9?300.:75.,vT.r>.9?134.:90.); float w=max(fwidth(px.x),fwidth(px.y)); vec2 f=abs(fract(px)-.5); a*=mix(1.12-.5*smoothstep(.28,.5,max(f.x,f.y)),1.,smoothstep(.10,.32,w)); a=mix(vec3(dot(a,vec3(.3,.5,.2))),a,1.22); c=max(a,0.)*(.20+1.05*uScreen); }
 else if(vK==${K.riser}){ c=mix(pal(vS.y*.8-uTurn*.75),vec3(1.),.16)*(.40+.55*uBeam)*(.55+.45*smoothstep(.0,1.,fract(vS.y*${STEPS}.)))+amb*.05; }
 else if(vK==${K.skirt}){ // the foot of the stage: a ring of soft light that breathes slowly upward
  float y=vS.y; vec3 q=mix(pal(vS.x*2.+uTurn*.25),vec3(1.),.18); float w=.5+.5*sin(6.2832*(y*.8-uTurn+vS.x*3.)); c=q*(.34+.30*w+.34*smoothstep(.45,1.,y)+.22*smoothstep(.3,.0,y))*(.45+.75*uBeam); }
 else { // walls: soft panels between lines of light
  // cut like the prism: facets that catch the light one after the other, light running along their edges
  vec2 g=vec2(vS.x/1.75,vW.y/1.6); g.x+=g.y*.5; vec2 i=floor(g),f=fract(g); float u=step(1.,f.x+f.y); float h=h21(i+u*31.7); float e=min(min(f.x,f.y),abs(f.x+f.y-1.)); if(u>.5) e=min(min(1.-f.x,1.-f.y),f.x+f.y-1.); float ew=fwidth(e)*1.5; float edge=1.-smoothstep(.012,.022+ew,e); vec3 q=pal(i.x*.05+i.y*.09+uTurn*.25);
  float tilt=.5+.5*sin(h*6.28+uTurn*3.1416*(.5+h)); c=vT*(amb*(.75+.9*h)+sp*1.6)+sp*.12+q*(.05+.30*tilt*tilt)*(.35+.65*uBeam)*(.4+.6*h); c+=q*edge*(.10+.38*uBeam)*(.35+.65*tilt); c+=q*.20*uFloor*exp(-abs(vW.y-floor(vW.y/3.2)*3.2)*1.3); }
 if(vK!=${K.screen}&&vK!=${K.neon}&&vK!=${K.arch}&&vK!=${K.mirror}) c=fog(c,vW); gl_FragColor=vec4(c,1.); }`;

export interface Hall { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; /** Looks at where the camera is: what stands between it and the hall is left out. */ see(cam: THREE.Camera): void; dispose(): void }
export function buildHall(): Hall {
  const geo = shape(); const mat = new THREE.ShaderMaterial({ uniforms: { ...lit, uOut: { value: new THREE.Vector4() }, uLook: { value: 0 }, uLook2: { value: 0 }, uMix: { value: 0 }, uWho: { value: 0 }, uWin: { value: new THREE.Vector2(0.55, 3) }, uLive: { value: null }, uTop: { value: new THREE.Color('#0c0a2e') }, uLow: { value: new THREE.Color('#3a2a78') } }, side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 tint; attribute float kind; attribute vec2 st; varying vec3 vW,vN,vT; varying vec2 vS; flat varying int vK; void main(){ vT=tint; vS=st; vK=int(kind+.5); vN=normal; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: FRAG });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false;
  return { mesh, mat, see: (cam) => { const v = mat.uniforms.uOut!.value as THREE.Vector4; const x = cam.position.x; const z = cam.position.z - MID; const l = Math.hypot(x, z) || 1; v.set(x / l, z / l, 0, l > 10.8 ? 1 : 0); }, dispose: () => { geo.dispose(); mat.dispose(); } };
}

// ---------- the great prism ----------
export function buildPrism(): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const pts: number[] = []; const n = 7; const ring = (r: number, y: number, o: number): THREE.Vector3[] => Array.from({ length: n }, (_, i) => new THREE.Vector3(Math.sin((i + o) / n * 6.2832) * r, y, Math.cos((i + o) / n * 6.2832) * r)); const L = [ring(0.5, 1.5, 0), ring(1.12, 0.85, 0.5), ring(1.28, 0.05, 0), ring(0.72, -1.0, 0.5)]; const top = new THREE.Vector3(0, 1.62, 0); const low = new THREE.Vector3(0, -1.75, 0); const tri = (...v: THREE.Vector3[]): void => { for (const q of v) pts.push(q.x, q.y, q.z); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(top, L[0]![i]!, L[0]![j]!); for (let k = 0; k < 3; k++) { const a = L[k]!; const b = L[k + 1]!; const odd = k % 2 === 1; if (odd) { tri(a[i]!, b[(i + n - 1) % n]!, b[i]!); tri(a[i]!, b[i]!, a[j]!); } else { tri(a[i]!, b[i]!, a[j]!); tri(a[j]!, b[i]!, b[j]!); } } tri(L[3]![i]!, low, L[3]![j]!); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals();
  const m = new THREE.ShaderMaterial({ uniforms: lit, side: THREE.DoubleSide, vertexShader: 'varying vec3 vW,vN,vL; void main(){ vL=position; vN=mat3(modelMatrix)*normal; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `precision highp float; ${GLSL} varying vec3 vW,vN,vL; void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N),T=refract(-V,N,.62); float fr=pow(1.-max(0.,dot(N,V)),2.5); float a=T.x*1.7+T.y*1.1+vL.y*.22+uTurn*.12; vec3 c=mix(rainbow(a),pal(a*1.3),.45)*(.42+.40*sin(T.y*9.+T.x*6.)*.5+.25)*(.5+.6*uSpot); c+=mix(uC2,vec3(1.),.6)*(.75*pow(max(0.,sin(R.x*4.+R.y*3.+1.)),6.)+.55*fr); c=mix(c,vec3(1.,.86,.66),uGold*.25); gl_FragColor=vec4(c,1.); }` });
  const mesh = new THREE.Mesh(g, m); mesh.position.set(0, 5.35, MID); mesh.scale.setScalar(0.92); return mesh;
}

// ---------- beams of light through the haze ----------
/** 24 long soft cones in one go: 14 from the ring, 10 from the edge of the balcony. `look` 0 to 5 says how they stand; they glide from one to the next. */
export function buildBeams(): { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; look(n: number): void; step(dt: number): void } {
  const pos: number[] = []; const base: number[] = []; const id: number[] = []; const SEG = 9; const N = 24;
  for (let i = 0; i < N; i++) { const ring = i < 14; const p = ring ? spot(i / 14 * 360 + 8, 6.2, 8.4) : spot(66 + (i - 14) * 25.3, R.floor + 0.1, H.low - 0.5); for (let s = 0; s < SEG; s++) { const [a, b] = [s / SEG * 6.2832, (s + 1) / SEG * 6.2832]; const v = [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]] as const; for (const [q, y] of v) { pos.push(Math.cos(q), y, Math.sin(q)); base.push(...p); id.push(i); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('base', new THREE.Float32BufferAttribute(base, 3)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 6, MID), 20);
  const u = { ...lit, uA: { value: 0 }, uB: { value: 0 }, uK: { value: 1 }, uOut: { value: new THREE.Vector4() } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, side: THREE.DoubleSide, vertexShader: `${GLSL} uniform float uA,uB,uK; attribute vec3 base; attribute float id; varying float vY,vE; varying vec3 vC,vW;
vec3 aim(int m,float i,vec3 o){ float t=uTurn*6.2832; vec3 c=vec3(0.,0.,${MID.toFixed(1)}); vec2 r=normalize(o.xz-c.xz); vec2 s=vec2(-r.y,r.x); float k=i/14.; bool low=i>13.5; if(low){ float a=sin(t*.125+i*.7); return vec3(-r.x*(.35+.25*a)+s.x*.35*sin(t*.09+i),1.,-r.y*(.35+.25*a)+s.y*.35*sin(t*.09+i)); }
 if(m==0) return vec3(r*(.55+.35*sin(t*.125+k*12.566)),-1.).xzy; if(m==1) return vec3(s*.8*sin(t*.125)+r*.25,-1.).xzy; if(m==2) return vec3(r*-.62+s*.22*sin(t*.125),-1.).xzy; if(m==3) return vec3(r*(mod(i,2.)<.5?1.25:.25)+s*.4*sin(t*.09+i),-1.).xzy; if(m==4) return vec3(s*.95*(mod(i,2.)<.5?1.:-1.)*cos(t*.0625)+r*.3,-1.).xzy; return vec3(r*(1.1+.25*sin(t*.125+k*6.2832)),-.55).xzy; }
void main(){ vec3 d=normalize(mix(normalize(aim(int(uA+.5),id,base)),normalize(aim(int(uB+.5),id,base)),uK)); bool low=id>13.5; float len=low?9.5:(d.y<-.05?min(13.,8.3/-d.y):13.); vec3 x=normalize(cross(d,vec3(.13,.2,.97))),z=cross(d,x); float w=mix(.07,low?.50:.62,position.y); vec3 n=x*position.x+z*position.z; vec3 p=base+d*len*position.y+n*w; vW=p; vY=position.y; vec3 V=normalize(cameraPosition-p); vec3 q=normalize(cross(d,V)); vE=abs(dot(n,normalize(cross(d,q)))); vC=mix(pal(id*.13+uTurn*.12),vec3(1.),.12); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `precision highp float; ${GLSL} uniform vec4 uOut; varying float vY,vE; varying vec3 vC,vW; void main(){ if(uOut.w>.5&&dot(vW.xz-vec2(0.,${MID.toFixed(1)}),uOut.xy)>8.5) discard; float e=pow(vE,2.6); float n=.72+.5*vnoise(vW.xz*.7+vec2(uSec*.12,vW.y*.9-uSec*.08)); float a=e*(1.-vY)*(.35+.65*exp(-vY*2.6))*n*uBeam*smoothstep(0.,.02,vY)*smoothstep(1.5,6.,distance(vW,cameraPosition)); gl_FragColor=vec4(vC*a*.62*(1.-.45*uGold),0.); }` });
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; let next = -1;
  return { mesh, look: (n) => { next = ((n % 6) + 6) % 6; }, step: (dt) => { if (u.uK.value < 1) { u.uK.value = Math.min(1, u.uK.value + dt / 1.8); return; } if (next >= 0 && next !== u.uB.value) { u.uA.value = u.uB.value; u.uB.value = next; u.uK.value = 0; } next = -1; } };
}
