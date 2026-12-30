import * as THREE from 'three';
import { Glow as Soft } from '../../../game/clublight';
import { calm } from '../../../view/calm';
import { toyTown, world as light } from '../../../view/material';
import { blend, dice, Mold } from '../../drive/mesh';
import type { Play } from '../../play';

/** The city across the water: towers of glass with lights all over them, their mirror picture in the harbor, and green hills behind. One mesh, one shader, drawn twice. */
export const LOW = -1.05; /** The far shore. */ export const SHORE = -300; /** How many lamps her hand can wake, side by side along the shore. */ const COLS = 24; const X0 = -170; const X1 = 190;
type P3 = [number, number, number]; const PI = Math.PI;
const NOISE = 'float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }';
const vert = /* glsl */ `
attribute vec4 a; attribute vec3 color; varying vec4 vA; varying vec3 vC; varying vec3 vW; varying vec3 vN; uniform float low;
void main(){ vA=a; vC=color; vN=normal; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz;
#ifdef MIRROR
 w.y=2.*low-w.y;
#endif
 gl_Position=projectionMatrix*viewMatrix*w; }`;
const frag = /* glsl */ `
uniform vec3 uAmbient,uHazeCol,cA,cB,cC; uniform float uNight,uTime,low,show,t,heat[${COLS}]; uniform vec4 mode; varying vec4 vA; varying vec3 vC; varying vec3 vW; varying vec3 vN; ${NOISE}
// a: across the wall, up the wall (metres), a number of its own, what it is: 0 wall, 1 roof, 2 crown of light, 3 edge
void main(){
  vec2 uv=vA.xy; vec3 W=vW; float fade=1.;
#ifdef MIRROR
  // Where this bit of the picture lies on the water, and how the waves pull at it there.
  float k=(cameraPosition.y-low)/(cameraPosition.y-(2.*low-vW.y)); vec2 q=mix(cameraPosition.xz,vW.xz,k); float d=length(q-cameraPosition.xz); vec2 r=q*vec2(.16,.62)*clamp(60./d,.12,1.4);
  float wv=ns(r+vec2(uTime*.22,-uTime*.5))-.5, w2=ns(r*2.7+vec2(-uTime*.3,uTime*.7))-.5; uv+=vec2(wv*1.6+w2*.8,0.); W.y+=(w2+wv)*2.5; W.x+=wv*3.;
  float bars=.78+.22*smoothstep(-.3,.3,wv+w2*.6); float deep=vW.y; fade=bars*exp(-deep*.017)*mix(.42,.8,uNight);
#endif
  float seed=vA.z; float kind=vA.w; float st=fract(seed*7.31); vec3 n=normalize(vN);
  // By day: pale glass that has the sky in it.
  float lit=.5+.5*dot(n,normalize(vec3(-.45,.35,.8))); float quiet=step(.45,fract(seed*3.17)); float sz=1.35+.8*fract(seed*11.7); vec2 cell=(st<.3?vec2(1.9,2.4):st<.55?vec2(60.,2.3):st<.8?vec2(1.5,90.):vec2(2.4,3.2))*sz; vec2 g=uv/cell; vec2 f=fract(g); vec2 aa=fwidth(g)*.8+.02;
  vec2 b=smoothstep(vec2(.12)-aa,vec2(.12)+aa,f)*(1.-smoothstep(vec2(.86)-aa,vec2(.86)+aa,f)); float win=b.x*b.y; if(st>=.3&&st<.55) win=b.y; if(st>=.55&&st<.8) win=b.x; win=mix(win,.62,quiet*.7);
#ifdef MIRROR
  win=.6; // the water keeps the colors and lets the small things go
#endif
  if(kind>.5) win=0.;
  float up=clamp(W.y/70.,0.,1.); vec3 glass=mix(mix(vC*.78,uHazeCol,.18),mix(vC,vec3(1.),.42),smoothstep(.0,.9,up+.25*ns(vec2(W.x*.05+seed*9.,W.y*.045)))); vec3 day=mix(vC,glass,win*.75)*mix(vec3(.74,.76,.93),vec3(1.05,1.03,1.),smoothstep(.2,.8,lit))*uAmbient;
  day+=win*.16*smoothstep(.46,.5,fract((uv.x+uv.y*.5+seed*20.)*.045))*smoothstep(.62,.58,fract((uv.x+uv.y*.5+seed*20.)*.045));
  // By night: some windows warm, some cool, and a skin of colored light that glides from house to house.
  vec2 wn=vec2(2.1,2.7)*sz; vec2 id=floor(uv/wn+seed*30.); vec2 fw=fract(uv/wn+seed*30.); float r1=hs(id); float bx=smoothstep(.12,.22,fw.x)*smoothstep(.88,.78,fw.x)*smoothstep(.14,.24,fw.y)*smoothstep(.8,.7,fw.y); vec3 room=mix(vec3(1.,.78,.46),vec3(.72,.86,1.),step(.68,hs(id+9.)))*bx*step(.7+.14*quiet,r1)*step(kind,.5)*(.55+.45*r1);
#ifdef MIRROR
  float cx=uv.x/4.6+seed*30.; float lane=smoothstep(0.,.5,fract(cx))*smoothstep(1.,.5,fract(cx)); room=mix(vec3(1.,.76,.5),vec3(.7,.84,1.),step(.6,hs(vec2(floor(cx),3.))))*lane*step(.45,hs(vec2(floor(cx),1.)))*.42*step(kind,.5)*(.7+.6*ns(vec2(cx,uv.y*.12+uTime*.2)));
#endif
  vec4 p; p.x=.5+.5*sin(W.x*.034+W.y*.03-t*.62); p.y=.5+.5*sin(W.y*.085-t*.72+seed*6.28); p.z=.5+.5*sin(length(vec2(W.x-6.,(W.y-10.)*1.5))*.052-t*.66); p.w=smoothstep(.3,.7,ns(vec2(W.x*.026+t*.13,W.y*.04-t*.1)));
  float wave=dot(p,mode); float hue=.5+.5*sin(W.x*.021-W.y*.014+t*.21+seed*3.6); vec3 col=mix(mix(cA,cB,smoothstep(.0,.55,hue)),cC,smoothstep(.55,1.,hue));
  float hx=(vW.x-(${X0}.))/${(X1 - X0).toFixed(1)}*${COLS}.-.5; int i0=int(clamp(floor(hx),0.,${COLS - 1}.)); int i1=min(i0+1,${COLS - 1}); float h=mix(heat[i0],heat[i1],smoothstep(0.,1.,fract(hx)));
  float skin=.24+.7*win; if(kind>1.5) skin=1.25; else if(kind>.5) skin=.12;
  float glow=show*(.3+.95*wave)+h*(.55+.25*wave); vec3 dark=mix(vC*vec3(.15,.17,.36),vec3(.10,.10,.27),.45)*(.75+.5*lit)+uHazeCol*.10; vec3 night=dark+room*(.8-.45*min(1.,glow))+mix(col,vec3(1.),.16*h)*skin*min(glow,1.05)*(.75+.25*lit)*1.2;
  vec3 c=mix(day,night,uNight); float far=smoothstep(300.,420.,-vW.z); c=mix(c,uHazeCol,mix(.12+.3*far,.05+.18*far,uNight)); 
#ifdef MIRROR
  gl_FragColor=vec4(c*fade,fade*mix(1.,.72,uNight));
#else
  gl_FragColor=vec4(c,1.);
#endif
}`;

/** A pile of walls. */
class City {
  p: number[] = []; n: number[] = []; a: number[] = []; c: number[] = [];
  private v(p: P3, n: P3, a: number[], c: THREE.Color): void { this.p.push(...p); this.n.push(...n); this.a.push(...a); this.c.push(c.r * 255, c.g * 255, c.b * 255); }
  /** Skins a stack of outlines: each is height, width, depth, turn (degrees), and where its middle is. `round` gives soft sides. */
  loft(x: number, z: number, rings: readonly (readonly [y: number, w: number, d: number, turn?: number, dx?: number])[], col: string, seed: number, o: { n?: number; round?: boolean; kind?: number; cap?: number } = {}): void {
    const n = o.n ?? 4; const c = new THREE.Color(col); const pt = ([y, w, d, tn = 0, dx = 0]: (typeof rings)[number], i: number): P3 => { const q = (i + 0.5) / n * 2 * PI; const k = n === 4 ? Math.SQRT2 : 1; const [u, v] = [Math.sin(q) * k * w / 2, Math.cos(q) * k * d / 2]; const [s, e] = [Math.sin(tn * PI / 180), Math.cos(tn * PI / 180)]; return [x + dx + u * e + v * s, y, z - u * s + v * e]; };
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
      const [A, B, C, D] = [pt(rings[j]!, i), pt(rings[j]!, i + 1), pt(rings[j + 1]!, i + 1), pt(rings[j + 1]!, i)]; const nx = -(A[2] - B[2]); const nz = -(B[0] - A[0]); const l = Math.hypot(nx, nz) || 1; let N: P3 = [-nx / l, 0, -nz / l]; const mid = [(A[0] + B[0]) / 2 - x - (rings[j]![4] ?? 0), (A[2] + B[2]) / 2 - z]; if (N[0] * mid[0]! + N[2] * mid[1]! < 0) N = [-N[0], 0, -N[2]]; if (N[2] < -0.3 && Math.abs(N[0]) < 0.75) continue; // nobody sees the back
      const wide = Math.hypot(B[0] - A[0], B[2] - A[2]); const u0 = i * wide; const m = (P: P3): P3 => { if (!o.round) return N; const [a, b] = [P[0] - x, P[2] - z]; const e = Math.hypot(a, b) || 1; return [a / e, 0, b / e]; }; const k = o.kind ?? 0; const put = (P: P3, u: number): void => this.v(P, m(P), [u, P[1], seed, k], c); put(A, u0); put(B, u0 + wide); put(C, u0 + wide); put(A, u0); put(C, u0 + wide); put(D, u0);
    }
    const top = rings[rings.length - 1]!; if (o.cap !== -1 && top[1] > 0.3) for (let i = 0; i < n; i++) { const q: P3 = [x + (top[4] ?? 0), top[0], z]; for (const P of [q, pt(top, i), pt(top, i + 1)]) this.v(P, [0, 1, 0], [0, P[1], seed, o.cap ?? 1], c); }
  }
  geo(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(this.a, 4)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.c), 3, true)); return g; }
}
const TINT = ['#b9dfe9', '#d9e4f4', '#f2d3cb', '#ece3d0', '#a5d4d1', '#d6cbef', '#c3d6f2', '#f5e2c4', '#b4e0cd'];
/** The kinds of towers, all our own: x, z, height, a number of their own. */
const KINDS: ((c: City, x: number, z: number, h: number, s: number, col: string) => void)[] = [
  // A slab with a step, a garden and a mast.
  (c, x, z, h, s, col) => { c.loft(x, z, [[0, 11, 9], [h * 0.72, 11, 9]], col, s); c.loft(x - 1.4, z, [[h * 0.72, 7.4, 7], [h, 7.4, 7]], col, s + 0.01); c.loft(x - 1.4, z, [[h, 8, 7.6], [h + 0.9, 8, 7.6]], col, s, { kind: 2 }); c.loft(x + 1, z, [[h, 0.4, 0.4], [h + 9, 0.1, 0.1]], '#ffffff', s, { kind: 2 }); },
  // Round, with a waist, under a lotus of light.
  (c, x, z, h, s, col) => { const r = (y: number): number => 9.5 - Math.sin(y * PI) * 2.1; c.loft(x, z, Array.from({ length: 9 }, (_, i) => [i / 8 * h, r(i / 8), r(i / 8)] as const), col, s, { n: 16, round: true }); for (const [k, e] of [[1, 0], [0.62, 2.4]] as const) for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + k * 5; c.loft(x + Math.sin(a) * 3.4 * k, z + Math.cos(a) * 3.4 * k, [[h, 3.1 * k, 1], [h + 3 + e, 3.6 * k, 1], [h + 5.4 + e, 0.1, 0.1]], '#ffe0ee', s, { kind: 2, cap: -1 }); } },
  // It turns as it grows.
  (c, x, z, h, s, col) => { c.loft(x, z, Array.from({ length: 15 }, (_, i) => { const k = i / 14; return [k * h, 9.6 - k * 3.4, 9.6 - k * 3.4, k * 84] as const; }), col, s); c.loft(x, z, [[h, 6.4, 6.4, 84], [h + 3, 1, 1, 100]], col, s, { kind: 2 }); },
  // A sail in the wind.
  (c, x, z, h, s, col) => { c.loft(x, z, Array.from({ length: 11 }, (_, i) => { const k = i / 10; const w = 12 * Math.sqrt(Math.max(0.004, 1 - k * k)); return [k * h, w, 6.5 - k * 3, 0, -(12 - w) / 2 + 2] as const; }), col, s); c.loft(x - 3.8, z + 3, Array.from({ length: 9 }, (_, i) => [i / 8 * (h + 7), 0.7, 0.7] as const), '#ffffff', s, { kind: 2 }); },
  // A lantern on a needle.
  (c, x, z, h, s) => { c.loft(x, z, [[0, 8, 8], [6, 3.4, 3.4], [h * 0.62, 2.2, 2.2]], '#eef2fb', s, { n: 8, round: true }); const y = h * 0.62; c.loft(x, z, Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; const r = 2.2 + Math.sin(a) * 6.2; return [y + (1 - Math.cos(a)) * h * 0.09, r, r] as const; }), '#ffb0b8', s, { n: 14, round: true, kind: 2 }); c.loft(x, z, [[y + h * 0.18, 1.8, 1.8], [h * 1.12, 0.2, 0.2]], '#ffffff', s, { kind: 2 }); },
  // Tiers, each a little wider at its top.
  (c, x, z, h, s, col) => { const n = 6; for (let i = 0; i < n; i++) { const w = 10.4 - i * 1.15; c.loft(x, z, [[i / n * h, w * 0.84, w * 0.84], [(i + 0.9) / n * h, w, w]], col, s + i * 0.003); c.loft(x, z, [[(i + 0.9) / n * h, w * 1.08, w * 1.08], [(i + 1) / n * h, w * 0.86, w * 0.86]], '#fff0c8', s, { kind: 2 }); } c.loft(x, z, [[h, 2.4, 2.4], [h + 8, 0.2, 0.2]], '#fff0c8', s, { kind: 2 }); },
  // Two slim sisters with gardens between them.
  (c, x, z, h, s, col) => { for (const e of [-1, 1]) { const H = h * (e > 0 ? 1 : 0.86); c.loft(x + e * 4.4, z, [[0, 5.4, 7], [H, 5.4, 7]], col, s + e * 0.02 + 0.1); c.loft(x + e * 4.4, z, [[H, 5.4, 7], [H + 3.4, 3, 0.4]], col, s, { kind: 2 }); } for (const k of [0.3, 0.52, 0.74]) { c.loft(x, z, [[h * k, 3.8, 5.4], [h * k + 1.4, 3.8, 5.4]], '#ffffff', s, { kind: 2 }); c.loft(x, z, [[h * k + 1.4, 3.4, 5], [h * k + 3.1, 2.6, 3.6]], '#6fbf7a', s, { kind: 1 }); } },
  // Soft corners and a slanting roof.
  (c, x, z, h, s, col) => { c.loft(x, z, [[0, 10, 8], [h * 0.9, 10, 8]], col, s, { n: 8 }); c.loft(x, z, [[h * 0.9, 10, 8], [h, 6.5, 5, 0, -1.6], [h + 4, 1.4, 1.4, 0, -3.4]], col, s, { n: 8, kind: 2 }); },
];
export const PALETTES: readonly (readonly [pic: string, a: string, b: string, c: string])[] = [['ah-pal0', '#ff4fa0', '#2fe0d6', '#8f6bff'], ['ah-pal1', '#ffb13d', '#ff5f7a', '#ffe48a'], ['ah-pal2', '#38b6ff', '#7ef0c0', '#eafcff'], ['ah-pal3', '#b06bff', '#ff8fd0', '#5f7bff']];
/** What stands along the shore, found once and used for pictures and for beams: x, height. */
export class Skyline {
  private u; readonly tops: [number, number, number][] = []; private heat = Array.from({ length: COLS }, () => new Soft()); private want = new Float32Array(COLS); private mode = [1, 0, 0, 0]; /** 0 waves, 1 rising, 2 rings, 3 drifting. */ way = 0; palette = 0; /** How much of the light is on: a third on any evening, all of it in her show. */ power = 0.6; private t = 0; private swell = 0; private col = PALETTES[0]!.slice(1).map((c) => new THREE.Color(c)); private aim = new THREE.Color(); private all: THREE.Object3D[] = [];
  constructor(g: Play, green = true) {
    const c = new City(); const r = dice(23); let k = 3; // Three rows, the low ones in front.
    for (const [row, z] of [-318, -345, -372].entries()) for (let x = -250 + row * 7; x < 270; x += 15.5 + r() * 5) { const near = Math.exp(-(((x - 12) / 105) ** 2)); let h = (row === 0 ? 15 : row === 1 ? 24 : 31) + r() * 12 + near * (row === 0 ? 8 : 22) * (0.5 + r() * 0.7); const kind = (k += 1 + Math.floor(r() * 3)) % KINDS.length; if (kind === 4) h += 13; const s = r(); KINDS[kind]!(c, x, z, h, s, TINT[Math.floor(r() * TINT.length)]!); this.tops.push([x, h, z]); }
    const geo = g.keep(c.geo()); this.u = { ...light, low: { value: LOW }, show: { value: 0 }, t: { value: 0 }, heat: { value: new Float32Array(COLS) }, mode: { value: new THREE.Vector4(1, 0, 0, 0) }, cA: { value: this.col[0]! }, cB: { value: this.col[1]! }, cC: { value: this.col[2]! } };
    const mat = g.keep(new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: this.u, side: THREE.DoubleSide })); const o = g.add(new THREE.Mesh(geo, mat)); o.frustumCulled = false; o.renderOrder = -1;
    const m2 = g.keep(new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: this.u, defines: { MIRROR: '' }, side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); const q = g.add(new THREE.Mesh(geo, m2)); q.frustumCulled = false; q.renderOrder = -2;
    // The far bank: a wall, trees, low halls with bright fronts. Behind the city: hills.
    const m = new Mold(); m.fade = 0; m.box(560, 2.6, 6, 10, LOW - 0.4, SHORE - 3, '#e6ddd2', { top: '#d9d2cc' }); for (let x = -240; x < 260; x += 4.2) { if (r() < 0.6) m.ball(2.2 + r(), 2 + r() * 1.4, 2, x, 3 + r(), SHORE - 6, r() < 0.5 ? '#5fae74' : '#4a9a72', 8, { bump: 0.12 }); if (r() < 0.16) { const w = 7 + r() * 7; m.box(w, 5 + r() * 3, 5, x, 1, SHORE - 9, '#f2e8dc', { top: '#ffffff' }); m.quad([x - w * 0.42, 1.6, SHORE - 6.4], [x + w * 0.42, 1.6, SHORE - 6.4], [x + w * 0.42, 4.4, SHORE - 6.4], [x - w * 0.42, 4.4, SHORE - 6.4], '#ffd890', 'pane'); x += w * 0.5; } if (r() < 0.5) m.box(0.5, 0.5, 0.4, x, 2.2, SHORE + 0.2, '#ffe2a8', { kind: 'neon' }); }
    if (green) { const H = (x: number, z: number): number => { const k2 = Math.min(1, (-z - 385) / 80); return k2 * (30 + 26 * Math.exp(-(((x + 95) / 80) ** 2)) + 34 * Math.exp(-(((x - 120) / 95) ** 2)) + 8 * Math.sin(x * 0.045) + 5 * Math.sin(x * 0.11 + z * 0.05)) + 4 * Math.sin(x * 0.19 + z * 0.13) * k2; }; const S = 15; for (let x = -420; x < 440; x += S) for (let z = -385; z > -475; z -= 18) m.up([x, H(x, z - 18), z - 18], [x + S, H(x + S, z - 18), z - 18], [x + S, H(x + S, z), z], [x, H(x, z), z], blend('#6fb58a', '#8fc894', r()), 'sway'); }
    const far = g.add(new THREE.Mesh(m.geometry(), toyTown)); far.frustumCulled = false; this.all = [o, q, far];
  }
  show(on: boolean): void { for (const o of this.all) o.visible = on; }
  /** Her hand over the city: the towers there wake up and slowly go to sleep again. */
  touch(x: number, wide = 1.3, k = 1): void { const c = (x - X0) / (X1 - X0) * COLS - 0.5; for (let i = 0; i < COLS; i++) this.want[i] = Math.max(this.want[i]!, k * Math.exp(-(((i - c) / wide) ** 2))); }
  /** All of them together, like a deep breath. */
  bloom(): void { this.swell = 1; }
  step(dt: number): void {
    const still = calm(); this.t += dt * (still ? 0.5 : 1); const n = light.uNight.value; const u = this.u; u.t.value = this.t; u.show.value += (this.power * n - u.show.value) * Math.min(1, dt * 0.9); this.swell = Math.max(0, this.swell - dt * 0.16); const s = Math.sin(this.swell * PI) * 0.85;
    for (let i = 0; i < COLS; i++) { this.want[i] = Math.max(0, this.want[i]! - dt * 0.42); (u.heat.value as Float32Array)[i] = this.heat[i]!.step(Math.max(this.want[i]!, s), dt, still) * n; }
    for (let i = 0; i < 4; i++) this.mode[i]! += ((i === this.way ? 1 : 0) - this.mode[i]!) * Math.min(1, dt * 0.8); u.mode.value.set(...(this.mode as [number, number, number, number])); PALETTES[this.palette]!.slice(1).forEach((c, i) => this.col[i]!.lerp(this.aim.set(c), Math.min(1, dt * 0.9)));
  }
}
