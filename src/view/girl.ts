import * as THREE from 'three';
import { files, palettes, type Look } from '../game/look';
import { findNails, nailColor } from './nails';
import { MAX_LAMPS, world } from './material';
import { FACE, FacePainter, mix } from './paint';

THREE.ColorManagement.enabled = false;

type V3 = [number, number, number];
interface GirlPart { lo: V3; hi: V3; n: number; pos: [number, number]; index: [number, number]; nrm: [number, number]; tint: [number, number]; slot: [number, number]; gloss: [number, number] }
export interface GirlMeta { slots: string[]; head: GirlPart; body: GirlPart; pose: { center: V3; scale: number } }
export interface HairPart { geo: THREE.BufferGeometry; ao: Uint8Array; sh: Uint8Array; locks: V3[] }

const url = (f: string): string => new URL(f.includes('doll/') ? f : `girl/${f}`, document.baseURI).href;
/** Fetch, quietly trying again if the connection drops. */
export async function get(f: string): Promise<Response> {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url(f), { cache: 'no-cache' }); if (r.ok) return r; } catch { /* try again */ }
    if (i > 6) throw new Error('offline');
    await new Promise((r) => setTimeout(r, 400 * (i + 1)));
  }
}
export const positions = (b: ArrayBuffer, at: number, n: number, lo: V3, hi: V3): Float32Array => {
  const q = new Uint16Array(b, at, n * 3); const out = new Float32Array(n * 3);
  for (let i = 0; i < out.length; i++) { const a = i % 3; out[i] = lo[a]! + (hi[a]! - lo[a]!) * q[i]! / 65535; }
  return out;
};

const hairCache = new Map<string, Promise<HairPart>>();
export function loadHair(name: string, headN: number, bodyN: number): Promise<HairPart> {
  const hit = hairCache.get(name);
  if (hit) return hit;
  const p = get(`hair/${name}.bin`).then((r) => r.arrayBuffer()).then((b) => readHair(b, headN, name.startsWith('f-') ? 0 : bodyN));
  p.catch(() => hairCache.delete(name));
  hairCache.set(name, p);
  if (hairCache.size > 14) { const k = hairCache.keys().next().value!; const old = hairCache.get(k)!; hairCache.delete(k); void old.then((h) => h.geo.dispose()); }
  return p;
}
export function readHair(b: ArrayBuffer, headN: number, bodyN: number): HairPart {
  const hl = new Uint32Array(b, 0, 1)[0]!;
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))) as { lo: V3; hi: V3; n: number; locks: V3[] };
  const n = h.n; let at = 4 + hl;
  const pos = positions(b, at, n, h.lo, h.hi); at += n * 6 + ((4 - (n * 6) % 4) % 4);
  const take = (k: number): Uint8Array => { const a = new Uint8Array(b, at, k); at += k; return a; };
  const m = take(n); const u = take(n); const ao = take(n); const sh = take(n);
  const data = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { data[i * 4] = m[i]!; data[i * 4 + 1] = u[i]!; data[i * 4 + 2] = ao[i]!; data[i * 4 + 3] = sh[i]!; }
  const tan = new Float32Array(n * 3); const across = new Float32Array(n); const who = new Uint8Array(n * 2);
  let tn = 0; for (const [a, s] of h.locks) tn += (a - 1) * s * 6;
  const idx = n > 65535 ? new Uint32Array(tn) : new Uint16Array(tn);
  let v0 = 0; let k = 0; let seed = 11;
  for (const [rows, seg, kind] of h.locks) {
    seed = (seed * 16807) % 2147483647; const start = k;
    for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) {
      const v = v0 + i * seg + j; const p = v0 + Math.min(rows - 1, i + 1) * seg + j; const q = v0 + Math.max(0, i - 1) * seg + j;
      for (let a = 0; a < 3; a++) tan[v * 3 + a] = pos[p * 3 + a]! - pos[q * 3 + a]!;
      across[v] = Math.cos(j / seg * Math.PI * 2);
      who[v * 2] = kind * 255; who[v * 2 + 1] = seed % 256;
      if (i < rows - 1) { const j2 = (j + 1) % seg; const A = v; const B = v0 + i * seg + j2; const C = A + seg; const D = B + seg; idx[k++] = A; idx[k++] = B; idx[k++] = C; idx[k++] = B; idx[k++] = D; idx[k++] = C; }
    }
    // Make every lock face outwards, whichever way it was combed.
    const r = (rows >> 1) * seg + v0; const c = [0, 0, 0]; for (let j = 0; j < seg; j++) for (let a = 0; a < 3; a++) c[a]! += pos[(r + j) * 3 + a]! / seg;
    let out = 0;
    for (let j = 0; j < seg; j++) {
      const A = (r + j) * 3; const B = (r + (j + 1) % seg) * 3; const T = A;
      const e = [0, 1, 2].map((a) => pos[B + a]! - pos[A + a]!) as V3; const d = [tan[T]!, tan[T + 1]!, tan[T + 2]!] as const; const o = [0, 1, 2].map((a) => pos[A + a]! - c[a]!) as V3;
      out += (e[1] * d[2] - e[2] * d[1]) * o[0] + (e[2] * d[0] - e[0] * d[2]) * o[1] + (e[0] * d[1] - e[1] * d[0]) * o[2];
    }
    if (out < 0) for (let q = start; q < k; q += 3) { const h1 = idx[q]!; idx[q] = idx[q + 1]!; idx[q + 1] = h1; }
    v0 += rows * seg;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  geo.setAttribute('tan', new THREE.BufferAttribute(tan, 3));
  geo.setAttribute('data', new THREE.BufferAttribute(data, 4, true));
  geo.setAttribute('across', new THREE.BufferAttribute(across, 1));
  geo.setAttribute('who', new THREE.BufferAttribute(who, 2, true));
  return { geo, ao: take(headN + bodyN), sh: take(headN + bodyN), locks: h.locks };
}

export const LIGHT = `
#ifdef WORLD
uniform vec3 uAmbient; uniform vec4 uLampPos[${MAX_LAMPS}]; uniform vec3 uLampCol[${MAX_LAMPS}];
#endif
vec3 lin(vec3 c){ return pow(max(c,0.), vec3(2.2)); }
vec3 L=normalize(vec3(-.42,.78,.62));
vec3 film(vec3 c){ c=c*(1.+c*.12)/(1.+c*.22); return pow(max(c,0.),vec3(1./2.2)); }
// Out in the world she follows the time of day and the lamps; in the creator the light never changes.
vec3 end(vec3 c, vec3 base, vec3 N, vec3 at){
#ifdef WORLD
vec3 glow=vec3(0.); for(int i=0;i<${MAX_LAMPS};i++){ vec3 d=uLampPos[i].xyz-at; float q=clamp(1.-dot(d,d)/(uLampPos[i].w*uLampPos[i].w),0.,1.); glow+=uLampCol[i]*q*q*(.62+.38*dot(N,normalize(d))); }
return film(c)*uAmbient+pow(max(base,0.),vec3(1./2.2))*glow*.8;
#else
return film(c);
#endif
}
vec3 lit(vec3 base, vec3 N, float ao, float sh, float skin){
  float nl=dot(N,L);
  vec3 dif=mix(vec3(smoothstep(-.28,1.,nl)*mix(.30,1.,sh)), smoothstep(vec3(-.55,-.32,-.26),vec3(1.),vec3(nl))*mix(vec3(.62,.36,.32),vec3(1.),sh), skin);
  vec3 aoc=mix(pow(vec3(ao),vec3(1.15,1.25,1.2)), pow(vec3(ao),vec3(.65,1.15,1.3)), skin);
  vec3 sky=mix(vec3(.62,.46,.50),vec3(.66,.68,.80),N.y*.5+.5)*.84, fill=vec3(.95,.80,.88)*.20*max(0.,dot(N,normalize(vec3(.8,.1,.55))));
  sky=mix(sky,sky*vec3(1.0,1.03,1.02)+vec3(.13,.11,.10)*(1.-N.y)*.5,skin); aoc=mix(aoc,sqrt(aoc),skin*.6);
  return base*(vec3(1.02,.969,.898)*dif*(1.-.20*skin)+(sky+fill)*aoc);
}
float rimOf(vec3 N, vec3 V){ return pow(1.-max(dot(N,V),0.),3.2)*(.35+.65*max(0.,dot(N,normalize(vec3(.55,.45,-.6))))); }
`;
export const VERT_END = 'vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w;';
const bodyMat = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: { breath: { value: 0 } },
  vertexShader: `attribute vec3 col; attribute vec4 data; uniform float breath; varying vec3 vC,vN,vW; varying vec4 vD; void main(){ vC=col; vD=data; vec3 p=position; float b=smoothstep(.72,.86,p.y)*smoothstep(1.03,.94,p.y); p.xz*=1.+breath*.014*b; p.y+=breath*.0035*smoothstep(.70,.95,p.y); ${VERT_END} }`,
  fragmentShader: `precision highp float; varying vec3 vC,vN,vW; varying vec4 vD; ${LIGHT}
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW),H=normalize(L+V); float ao=vD.x,sh=vD.y,gl=vD.z,sk=vD.w; vec3 base=lin(vC); vec3 c=lit(base,N,ao,sh,sk);
c+=pow(max(0.,dot(N,H)),mix(14.,90.,gl))*gl*.55*sh; float r=rimOf(N,V); c+=mix(r*(base*.9+.10)*ao*.75, r*base*vec3(1.1,.75,.7)*ao*.55, sk); gl_FragColor=vec4(film(c),1.); }`,
});
const outside = (on: boolean): { defines: Record<string, string>; uniforms: Record<string, THREE.IUniform> } => (on ? { defines: { WORLD: '' }, uniforms: { uAmbient: world.uAmbient, uLampPos: world.uLampPos, uLampCol: world.uLampCol, uBody: { value: new THREE.Matrix4() }, hatC: { value: new THREE.Vector3() }, hatR: { value: new THREE.Vector3(1, 1, 1) }, hatN: { value: new THREE.Vector4(0, 1, 0, 9) } } } : { defines: {}, uniforms: {} });
export const headMat = (on = false): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  defines: outside(on).defines,
  uniforms: { ...outside(on).uniforms, face: { value: null }, mask: { value: null }, skin: { value: new THREE.Color() }, hair: { value: new THREE.Color() }, hair2: { value: new THREE.Color() }, bare: { value: 0 }, box: { value: new THREE.Vector3(FACE.x, FACE.y - FACE.span, FACE.span) }, time: { value: 0 } },
  vertexShader: `attribute vec3 tint, rest; attribute vec2 data; varying vec3 vC,vN,vW,vP,vR,vB; varying vec2 vD; void main(){ vC=tint; vD=data; vP=position; vR=rest; vB=mat3(modelMatrix)*((position-vec3(0.,-.064,.152))*vec3(1.,1.15,1.)); vec3 p=position; ${VERT_END} }`,
  fragmentShader: `precision highp float; varying vec3 vC,vN,vW,vP,vR,vB; varying vec2 vD; uniform sampler2D face,mask; uniform vec3 skin,hair,hair2,box; uniform float time,bare; ${LIGHT}
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW),H=normalize(L+V); float ao=vD.x,sh=vD.y;
vec2 uv=(vP.xy-box.xy)/box.z; float front=smoothstep(.015,.05,vR.z); vec4 t=texture2D(face,uv)*front; vec3 k=texture2D(mask,uv).rgb*front;
float ns=exp(-dot((vR.xy-vec2(0.,-.062))/vec2(.034,.034),(vR.xy-vec2(0.,-.062))/vec2(.034,.034)))*front; sh=mix(sh,1.,ns*.9); ao=mix(ao,1.,ns*.7); N=normalize(mix(N,normalize(vB),.85*smoothstep(.034,.012,length((vR.xy-vec2(0.,-.064))*vec2(1.,1.15)))*step(.1,vR.z))); vec3 g=skin*vC; g=g*(1.-t.a)+t.rgb; vec3 base=lin(g); vec3 c=lit(base,N,ao,sh,1.);
float nh=max(0.,dot(N,H)); c+=pow(nh,32.)*.10*sh*(1.-k.r); c+=pow(nh,42.)*k.g*.30;
c+=k.b*pow(.5+.5*sin(dot(vW,vec3(900.,1300.,700.))+time*3.),6.)*.7;
c=mix(c, base*(.50+.58*ao*mix(.72,1.,sh)), k.r);
c+=rimOf(N,V)*base*vec3(1.1,.75,.7)*ao*.55*(1.-k.r);
// the scalp under the hair is painted, so no skin shows between the locks
float an=atan(vR.x-.02,vR.z+.02)*46.+vR.y*14.; float st=.5+.22*sin(an)+.16*sin(an*2.3+1.)+.12*sin(an*5.1);
vec3 e=(vR-vec3(0.,-.045,.130))/vec3(.158,.188-.022*bare,.16); float cap=smoothstep(-.03,.05,length(e)-1.+(st-.5)*.05)*smoothstep(-.030,.022,vR.y+(st-.5)*.012-mix(-.110,-.002,smoothstep(-.030,.012,vR.z)))*smoothstep(.075,.045,vR.z-max(0.,vR.y)*2.); cap*=1.-mix(smoothstep(.170,.174,abs(vR.x)),smoothstep(.150,.156,abs(vR.x)),step(length((vR.yz-vec2(-.052,-.007))/vec2(.040,.027)),1.))*step(vR.y,.022);
vec3 hb=lin(mix(hair,hair2,st)); c=mix(c, lit(hb,N,mix(ao,1.,.25*bare),sh,0.)+hb*pow(max(0.,dot(N,H)),10.)*.5*sh, cap);
gl_FragColor=vec4(end(c,base,N,vW),1.); }`,
});
export const hairMat = (on = false): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  defines: outside(on).defines,
  uniforms: { ...outside(on).uniforms, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, a2: { value: new THREE.Color() }, b2: { value: new THREE.Color() }, tie: { value: new THREE.Color() }, fade: { value: 0 }, sway: { value: new THREE.Vector2() } },
  vertexShader: `
#ifdef WORLD
uniform mat4 uBody; uniform vec3 hatC,hatR; uniform vec4 hatN;
#endif
attribute vec3 tan; attribute vec4 data; attribute vec2 who; attribute float across; varying float vS; uniform vec2 sway; varying vec3 vN,vW,vT,vP; varying vec4 vD; varying vec2 vQ; void main(){ vD=data; vQ=who; vS=across; vP=position; vec3 p=position; float h=max(0.,-.05-p.y); p.z+=${DOME.toFixed(4)}*exp(-pow((p.y-.052)/.07,2.)-pow(p.x/.13,2.))*smoothstep(0.,.08,p.z); p.x+=sway.x*h*h*1.6; p.z+=sway.y*h*h*1.2; vT=mat3(modelMatrix)*tan; ${VERT_END}
#ifdef WORLD
  // under a hat the hair lies flat; below the neck it hangs over her shoulders instead of turning with her head
  // and a tail or bun just below the brim is drawn in towards her head, so it comes out from under it
  float far=dot(p,hatN.xyz)-hatN.w, near=smoothstep(-.17,-.01,far); vec2 z=(p.xz-hatC.xz)/hatR.xz; float o=length(z); if(o>1.) p.xz=hatC.xz+z/o*(1.+(o-1.)*(1.-.85*near))*hatR.xz;
  float under=smoothstep(0.,.035,far); vec3 q=(p-hatC)/hatR; float l=length(q); if(l>1.) p=mix(p,hatC+q/l*hatR,under);
  float k=smoothstep(-.15,-.30,p.y); w=mix(modelMatrix*vec4(p,1.),uBody*vec4(p,1.),k); vW=w.xyz; vN=mix(vN,mat3(uBody)*normal,k); vT=mix(vT,mat3(uBody)*tan,k); gl_Position=projectionMatrix*viewMatrix*w;
#endif
}`,
  fragmentShader: `precision highp float; varying vec3 vN,vW,vT,vP; varying vec4 vD; varying vec2 vQ; varying float vS; uniform vec3 a,b,a2,b2,tie; uniform float fade; ${LIGHT}
float h1(float x){ return fract(sin(x*12.9898)*4375.85); }
float strand(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW),H=normalize(L+V); float ao=vD.z,sh=vD.w; float f=0.;
if(fade>3.5) f=smoothstep(-.004,.004,vP.x-.02); else if(fade>2.5) f=step(.70,vQ.y); else if(fade>1.5) f=smoothstep(.10,.80,vD.y)*step(vP.y,.16); else if(fade>.5) f=smoothstep(.50,.62,vD.y);
vec3 g=mix(mix(a,b,vD.x),mix(a2,b2,vD.x),f); vec3 base=lin(g); if(vQ.x>.5){ base=lin(tie); vec3 q=lit(base,N,ao,sh,0.)+pow(max(0.,dot(N,H)),30.)*.12; gl_FragColor=vec4(end(q,base,N,vW),1.); return; }
vec3 T=normalize(vT+1e-6);
// fine strands running along each lock, fading out when they would be too small to see
float x=acos(clamp(vS,-1.,1.))*5.2+vQ.y*91.+sin(vD.y*5.+vQ.y*40.)*.35; float w1=fwidth(x), k1=1.-smoothstep(.35,1.1,w1), k2=1.-smoothstep(.15,.5,w1);
float s0=(strand(x)-.5)*k1+(strand(x*2.7+7.)-.5)*.6*k2, ds=(strand(x+.3)-strand(x-.3))*k1+(strand(x*2.7+7.4)-strand(x*2.7+6.6))*.5*k2;
base*=(1.+s0*.62)*mix(.66,1.,smoothstep(1.,.80,abs(vS))); N=normalize(N+cross(T,N)*ds*.42);
vec3 c=lit(base,N,ao,sh,0.); float n1=dot(T,normalize(H+N*.16)), n2=dot(T,normalize(H-N*.10));
float s1=pow(max(0.,1.-n1*n1),70.), s2=pow(max(0.,1.-n2*n2),16.), vis=ao*mix(.35,1.,sh)*smoothstep(-.2,.5,dot(N,L));
c+=vis*(s1*(base*1.3+.02)+s2*base*.4); c+=rimOf(N,V)*(base*.8+.03)*ao*.35; gl_FragColor=vec4(end(c,base,N,vW),1.); }`,
});

/** `soft` is how much of the round, full-cheeked base shape is used. */
interface Shape { soft?: number; jaw?: number; cheek?: number; chin?: number; point?: number }
const SHAPES: Shape[] = [{ jaw: -0.16, cheek: 0.35 }, { soft: 0.5, jaw: -0.2, chin: 0.45, cheek: -0.3 }, { soft: 0.5, jaw: -0.45, point: -0.4, chin: 0.2, cheek: 0.5 }, { soft: 0.7, jaw: 0.24, point: 0.36 }, { soft: 0.55, jaw: -0.1, chin: 1, cheek: -0.2 }, { soft: 1.3, jaw: 0.18, cheek: 0.6, chin: -0.1 }, { soft: 0.35, jaw: -0.45, cheek: 0.9, chin: 0.2 }, { soft: 0.8, jaw: -0.3, chin: -0.7, point: -0.2 }];
interface Nose { size?: number; wide?: number; up?: number; bridge?: number }
const NOSES: Nose[] = [{}, { size: -0.6 }, { wide: 0.7, size: 0.1 }, { bridge: 1.7, up: -1.1, size: -0.05 }, { up: 2, size: -0.15 }, { bridge: 2.3, size: 0.4 }, { wide: -0.5, bridge: 1.2, size: 0.05 }, { size: 0.68 }];
const ss = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** How far the forehead domes out. The hair in front moves with it. */
const DOME = 0.015;
/** Reshape the sculpted head. Works on the resting positions every time, so nothing ever drifts. */
export function shapeHead(rest: Float32Array, out: Float32Array, l: Look): void {
  const s = SHAPES[l.shape]!; const n = NOSES[l.nose]!;
  const jaw = Math.min(0.55, (s.jaw ?? 0) + l.jaw * 0.11); const cheek = Math.min(1.2, (s.cheek ?? 0) + l.cheek * 0.2); const chin = (s.chin ?? 0) + l.chin * 0.16; const point = s.point ?? 0; const soft = s.soft ?? 1;
  const size = (n.size ?? 0) + l.noseSize * 0.095; const wide = n.wide ?? 0; const up = n.up ?? 0; const bridge = n.bridge ?? 0; const ny = l.noseY * 0.0022;
  const tucked = ['long', 'bob', 'halfup', 'cloud', 'layers', 'halfbow', 'wolf', 'boxbraids'].includes(files.hair[l.hair]!);
  const gap = l.eyeGap * 0.0021; const ey = l.eyeY * 0.0026;
  for (let i = 0; i < rest.length; i += 3) {
    let x = rest[i]!; let y = rest[i + 1]!; let z = rest[i + 2]!; const side = x < 0 ? -1 : 1; const ax = Math.abs(x);
    const X = ax; const Y = y; const Z = z;
    const neck = ss(-0.215, -0.19, Y);
    const low = ss(-0.045, -0.15, Y) * neck; let dx = ax * jaw * 0.2 * low; let dy = 0; let dz = 0;
    const front = ss(-0.02, 0.07, Z);
    // the round base: full lower cheeks and a soft wide chin instead of a straight taper
    const full = (soft - 1) * 0.8 * (0.035 * ss(0.05, -0.05, Y) + 0.2 * Math.exp(-(((Y + 0.192) / 0.036) ** 2))) * ss(-0.222, -0.2, Y);
    dx += Math.min(ax, 0.172) * full * ss(-0.1, 0, Z); dz += Math.max(0, Z) * full * 0.3 * ss(0.03, 0.11, X); dy -= (soft - 1) * 0.007 * ss(-0.13, -0.195, Y) * front;
    dx += ax * point * 0.28 * ss(-0.115, -0.17, Y) * front * neck;
    dy -= chin * 0.02 * ss(-0.13, -0.195, Y) * front;
    // A profile with real curves: domed forehead, a dip at the bridge, round eyes and cheeks, a nose that sticks out, lips and chin.
    if (Z > 0) {
      const w = ss(0, 0.08, Z); const at = (y: number, sy: number, sx: number, x = 0): number => Math.exp(-(((Y - y) / sy) ** 2) - ((X - x) / sx) ** 2);
      dz += w * (DOME * at(0.052, 0.052, 0.115) - 0.007 * at(-0.022, 0.021, 0.026) + 0.006 * at(-0.024, 0.03, 0.032, 0.080) + 0.003 * at(-0.095, 0.034, 0.04, 0.082)
        + 0.005 * at(-0.063, 0.019, 0.024) + 0.015 * at(-0.100, 0.024, 0.050) + soft ** 0.5 * 0.005 * at(-0.152, 0.022, 0.046) + 0.003 * at(-0.105, 0.036, 0.045, 0.095));
      dy += w * 0.005 * at(-0.072, 0.016, 0.021) * ss(0.13, 0.16, Z);
    }
    let g = Math.exp(-((X - 0.105) ** 2 + (Y + 0.09) ** 2 + (Z - 0.09) ** 2) / 0.0028); dx += g * cheek * 0.0095; dz += g * cheek * 0.0055; dy -= g * cheek * 0.002;
    if (Z > 0.09) {
      g = Math.exp(-(X ** 2 + (Y + 0.065) ** 2 * 1.3 + (Z - 0.16) ** 2) / 0.00085);
      dx += X * (size * 0.55 + wide) * g; dy += ((Y + 0.065) * size * 0.55 + up * 0.0062 + ny) * g; dz += ((Z - 0.138) * size * 0.7 + Math.abs(up) * 0.001) * g;
      dz += bridge * 0.0072 * Math.exp(-(X ** 2) / 0.00016 - (Y + 0.05) ** 2 / 0.0009);
      g = Math.exp(-((X - 0.081) ** 2 + (Y + 0.024) ** 2) / 0.0022); dx += g * gap; dy += g * ey;
    }
    // loose hair lies over the ears, so they press in a little
    if (tucked && ax > 0.17 && Y < 0.02) dx -= (ax - 0.17) * 0.7;
    out[i] = x + side * dx; out[i + 1] = y + dy; out[i + 2] = z + dz;
  }
}

/** How the reshaping turned the surface, smoothed so the light stays soft. */
export function relight(now: Float32Array, before: Float32Array, rest: Float32Array, ix: ArrayLike<number>, out: Float32Array, rounds = 9): void {
  let d = now.map((v, i) => v - before[i]!);
  for (let r = 0; r < rounds; r++) {
    const sum = new Float32Array(d.length); const w = new Float32Array(d.length / 3);
    for (let t = 0; t < ix.length; t += 3) {
      const [A, B, C] = [ix[t]!, ix[t + 1]!, ix[t + 2]!];
      for (let a = 0; a < 3; a++) { const m = (d[A * 3 + a]! + d[B * 3 + a]! + d[C * 3 + a]!) / 3; sum[A * 3 + a]! += m; sum[B * 3 + a]! += m; sum[C * 3 + a]! += m; }
      w[A]!++; w[B]!++; w[C]!++;
    }
    d = sum.map((v, i) => v / Math.max(1, w[(i / 3) | 0]!));
  }
  for (let i = 0; i < out.length; i++) out[i] = rest[i]! + d[i]!;
}

export const shade = (hex: string): [string, string] => { const v = parseInt(hex.slice(1, 3), 16) * 0.3 + parseInt(hex.slice(3, 5), 16) * 0.6 + parseInt(hex.slice(5, 7), 16) * 0.1; return [mix(hex, v > 150 ? '#8a5a50' : '#120808', v > 150 ? 0.42 : 0.5), v > 150 ? mix(hex, '#ffffff', 0.12) : hex]; };

/** The girl: a body, a head that can be reshaped, and hair that is swapped in whole. */
export class Girl {
  readonly group = new THREE.Group();
  readonly head = new THREE.Group();
  private body: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private face: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private hair = new THREE.Mesh(new THREE.BufferGeometry(), hairMat());
  private bangs = new THREE.Mesh(new THREE.BufferGeometry(), this.hair.material);
  private rest: Float32Array;
  private restN: Float32Array;
  private base0: Float32Array;
  private tex: THREE.CanvasTexture[];
  private painter: FacePainter;
  private last: Look | null = null;
  private want = '';
  private slots: Uint8Array;
  private tints: Uint8Array;
  onHair: () => void = () => {};

  static async load(size = 1024): Promise<Girl> {
    const [meta, h, b] = await Promise.all([get('girl.json').then((r) => r.json() as Promise<GirlMeta>), get('head.bin').then((r) => r.arrayBuffer()), get('body.bin').then((r) => r.arrayBuffer())]);
    return new Girl(meta, h, b, size);
  }
  private constructor(private meta: GirlMeta, hb: ArrayBuffer, bb: ArrayBuffer, size: number) {
    const geo = (p: GirlPart, b: ArrayBuffer): THREE.BufferGeometry => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(positions(b, p.pos[0], p.n, p.lo, p.hi), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Array.from(new Int8Array(b, ...p.nrm), (v) => v / 127)), 3));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, ...p.index), 1));
      return g;
    };
    const hg = geo(meta.head, hb);
    this.rest = (hg.getAttribute('position').array as Float32Array).slice(); this.restN = (hg.getAttribute('normal').array as Float32Array).slice();
    hg.setAttribute('rest', new THREE.BufferAttribute(this.rest, 3));
    hg.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(Array.from(new Uint8Array(hb, ...meta.head.tint), (v) => v / 127.5)), 3));
    hg.setAttribute('data', new THREE.BufferAttribute(new Uint8Array(meta.head.n * 2).fill(255), 2, true));
    this.face = new THREE.Mesh(hg, headMat());
    this.base0 = this.normals();
    const bg = geo(meta.body, bb);
    this.slots = new Uint8Array(bb, ...meta.body.slot); this.tints = new Uint8Array(bb, ...meta.body.tint);
    bg.setAttribute('col', new THREE.BufferAttribute(new Uint8Array(meta.body.n * 3), 3, true));
    const data = new Uint8Array(meta.body.n * 4).fill(255); const gl = new Uint8Array(bb, ...meta.body.gloss); const sk = meta.slots.indexOf('skin');
    for (let i = 0; i < meta.body.n; i++) { data[i * 4 + 2] = gl[i]!; data[i * 4 + 3] = this.slots[i] === sk ? 255 : 0; }
    bg.setAttribute('data', new THREE.BufferAttribute(data, 4, true));
    this.body = new THREE.Mesh(bg, bodyMat());
    this.painter = new FacePainter(size);
    this.tex = [this.painter.open, this.painter.mask, this.painter.shut, this.painter.shutMask].map((c, i) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = i % 2 === 0; t.anisotropy = 4; return t; });
    this.head.position.fromArray(meta.pose.center); this.head.scale.setScalar(meta.pose.scale); this.head.rotation.set(0.035, 0.052, 0.052);
    this.head.add(this.face, this.hair, this.bangs);
    this.group.add(this.body, this.head);
    this.blink(false);
    for (const m of [this.hair, this.bangs, this.face]) m.frustumCulled = false;
  }
  private normals(): Float32Array { const g = this.face.geometry; const keep = (g.getAttribute('normal').array as Float32Array).slice(); g.computeVertexNormals(); const n = (g.getAttribute('normal').array as Float32Array).slice(); (g.getAttribute('normal').array as Float32Array).set(keep); return n; }

  blink(shut: boolean): void { const u = this.face.material.uniforms; u.face!.value = this.tex[shut ? 2 : 0]; u.mask!.value = this.tex[shut ? 3 : 1]; }
  move(t: number, breath: number, sx: number, sz: number): void { this.body.material.uniforms.breath!.value = breath; this.face.material.uniforms.time!.value = t; (this.hair.material.uniforms.sway!.value as THREE.Vector2).set(sx, sz); }

  static hairFiles(l: Look): [string, string] { const t = files.tex[l.tex]!; const f = files.fringe[l.fringe]!; return [`${files.hair[l.hair]!}-${t}`, f ? `f-${f}-${t}` : '']; }
  /** Settles once the right hair is on her head. */
  async setLook(l: Look): Promise<void> {
    const p = this.last; this.last = l;
    const diff = (keys: (keyof Look)[]): boolean => !p || keys.some((k) => p[k] !== l[k]);
    const hairKeys: (keyof Look)[] = ['hair', 'tex', 'fringe'];
    if (diff((Object.keys(l) as (keyof Look)[]).filter((k) => !hairKeys.includes(k) && !['fade', 'hairCol2', 'top', 'bottom', 'shoes', 'nails', 'nailArt', 'nailCol2', 'nailShape', 'tie', 'shape', 'jaw', 'cheek', 'chin', 'nose', 'noseSize'].includes(k)))) { this.painter.paint(l); for (const t of this.tex) t.needsUpdate = true; }
    if (diff(['hair', 'shape', 'jaw', 'cheek', 'chin', 'nose', 'noseSize', 'noseY', 'eyeGap', 'eyeY'])) this.shape(l);
    if (diff(['skin', 'top', 'bottom', 'shoes', 'nails', 'nailArt', 'nailCol2'])) this.dye(l);
    const u = this.hair.material.uniforms; const [a, b] = shade(palettes.hair[l.hairCol]!); const [a2, b2] = shade(palettes.hair[l.hairCol2]!);
    (u.a!.value as THREE.Color).set(a); (u.b!.value as THREE.Color).set(b); (u.a2!.value as THREE.Color).set(a2); (u.b2!.value as THREE.Color).set(b2); (u.tie!.value as THREE.Color).set(palettes.cloth[l.tie]!); u.fade!.value = l.fade;
    const f = this.face.material.uniforms; (f.skin!.value as THREE.Color).set(palettes.skin[l.skin]!); (f.hair!.value as THREE.Color).set(mix(a, b, 0.15)); (f.hair2!.value as THREE.Color).set(b); f.bare!.value = files.fringe[l.fringe] ? 0 : 1;
    const [h, g] = Girl.hairFiles(l); const want = h + g;
    if (want === this.want) return;
    this.want = want;
    const n = this.meta.head.n; const [H, G] = await Promise.all([loadHair(h, n, this.meta.body.n), g ? loadHair(g, n, 0) : null]);
    if (this.want !== want) return;
    this.hair.geometry = H.geo; this.bangs.visible = !!G; if (G) this.bangs.geometry = G.geo;
    const hd = this.face.geometry.getAttribute('data'); const ha = hd.array as Uint8Array;
    for (let i = 0; i < n; i++) { ha[i * 2] = G ? Math.min(H.ao[i]!, G.ao[i]!) : H.ao[i]!; ha[i * 2 + 1] = G ? Math.min(H.sh[i]!, G.sh[i]!) : H.sh[i]!; }
    hd.needsUpdate = true;
    const bd = this.body.geometry.getAttribute('data'); const ba = bd.array as Uint8Array;
    for (let i = 0; i < this.meta.body.n; i++) { ba[i * 4] = H.ao[n + i]!; ba[i * 4 + 1] = H.sh[n + i]!; }
    bd.needsUpdate = true;
    this.onHair();
  }
  private shape(l: Look): void {
    const g = this.face.geometry; const pos = g.getAttribute('position'); const nrm = g.getAttribute('normal');
    shapeHead(this.rest, pos.array as Float32Array, l);
    relight(this.normals(), this.base0, this.restN, g.index!.array, nrm.array as Float32Array);
    pos.needsUpdate = nrm.needsUpdate = true;
  }
  private dye(l: Look): void {
    const cols: Record<string, string> = { skin: palettes.skin[l.skin]!, top: palettes.cloth[l.top]!, bottom: palettes.denim[l.bottom]!, shoes: palettes.cloth[l.shoes]!, white: '#fff8f2', gold: '#ffd166', nails: palettes.nail[l.nails]! };
    const rgb = this.meta.slots.map((s) => { const n = parseInt(cols[s]!.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
    const c = this.body.geometry.getAttribute('col'); const a = c.array as Uint8Array;
    for (let i = 0; i < a.length; i++) a[i] = Math.min(255, rgb[this.slots[(i / 3) | 0]!]![i % 3]! * this.tints[i]! / 127.5);
    this.nails ??= findNails(this.body.geometry.getAttribute('position').array, this.slots, this.meta.slots.indexOf('nails'), this.meta.slots.indexOf('skin'));
    for (const [i, [f, t]] of this.nails) { const n = parseInt(nailColor(l, f, t).slice(1), 16); a[i * 3] = n >> 16; a[i * 3 + 1] = (n >> 8) & 255; a[i * 3 + 2] = n & 255; }
    c.needsUpdate = true;
  }
  private nails: ReturnType<typeof findNails> | null = null;
}
