import * as THREE from 'three';
import { toyTown, world as light } from '../../../view/material';
import type { Play } from '../../play';
import { mold, type Mold } from '../../drive/mesh';

/** Everything made of air and light on the mountain: the sea of clouds, veils between the peaks, a waterfall, the sun behind it all, birds, and small lights at night. */
const NOISE = 128;
/** Soft clouds that repeat without a seam. */
function clouds(): THREE.DataTexture {
  const a = new Float32Array(NOISE * NOISE); let k = 0.5; for (const f of [4, 8, 16, 32]) { const g = Float32Array.from({ length: f * f }, (_, i) => { const s = Math.sin(i * 127.1 + f * 311.7) * 43758.5453; return s - Math.floor(s); }); const s = (t: number): number => t * t * (3 - 2 * t); for (let y = 0; y < NOISE; y++) for (let x = 0; x < NOISE; x++) { const [u, v] = [x / NOISE * f, y / NOISE * f]; const [i, j] = [Math.floor(u), Math.floor(v)]; const [p, q] = [s(u - i), s(v - j)]; const at = (m: number, n: number): number => g[(n % f) * f + m % f]!; a[y * NOISE + x]! += k * ((at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q); } k *= 0.5; }
  const d = new Uint8Array(NOISE * NOISE * 4); a.forEach((v, i) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = Math.max(0, Math.min(255, (v - 0.1) * 330)); }); const t = new THREE.DataTexture(d, NOISE, NOISE); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const VERT = 'attribute vec3 k; varying vec2 vU; varying vec3 vK; varying float vD; void main(){ vU=uv; vK=k; vec4 p=viewMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }';
const FRAG = `uniform sampler2D tex; uniform float uTime,uNight,thick; uniform vec3 uHazeCol,uAmbient; varying vec2 vU; varying vec3 vK; varying float vD;
void main(){ float a; vec3 white=mix(vec3(1.),uAmbient,.8); vec3 c;
 if(vK.x<.5){ float n=texture2D(tex,vU*3.+vec2(uTime*.0016,0.)).r*.6+texture2D(tex,vU*9.-vec2(uTime*.003,uTime*.001)).r*.4; a=smoothstep(.12,.5,n+.16)*.96; c=mix(mix(uHazeCol,uAmbient*vec3(.8,.84,.97),.45),white,smoothstep(.3,.7,n)); c=mix(c,uHazeCol,smoothstep(60.,190.,vD)*.55); a*=1.-smoothstep(150.,215.,vD); }
 else if(vK.x<1.5){ float n=texture2D(tex,vec2(vU.x*vK.z+uTime*.0022*vK.y,vU.y*.42+vK.y*.37)).r; float t=vU.y; a=smoothstep(.0,.2,t)*(1.-smoothstep(.1,1.,t+(1.-n)*.62-.12)); a*=smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*.9*thick; c=mix(uHazeCol,white,.62+.3*n); }
 else { float n=texture2D(tex,vec2(vU.x*.5+vK.y,vU.y*.7+uTime*.16)).r; float e=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x); a=e*(.55+n*.5)*smoothstep(0.,.1,vU.y); c=mix(uHazeCol,white,.75+.25*n); }
 if(a<.012) discard; gl_FragColor=vec4(c,a); }`;
export class Mist {
  private mat: THREE.ShaderMaterial; private own: { value: number } = { value: 1 }; private wash: THREE.Mesh; private inn: { value: number } = { value: 0 };
  constructor(g: Play, falls: [number, number, number, number, number][]) {
    const tex = g.keep(clouds()); const pos: number[] = []; const uv: number[] = []; const k: number[] = []; const idx: number[] = []; const quad = (a: number[][], u: number[]): void => { const i = pos.length / 3; for (const q of a) pos.push(...q); uv.push(0, 0, 1, 0, 1, 1, 0, 1); for (let j = 0; j < 4; j++) k.push(...u); idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    // From far to near, so each lies over the one behind it.
    const veil = (z: number, y: number, h: number, w: number, s: number, rep: number): void => quad([[-w, y, z], [w, y, z], [w, y + h, z], [-w, y + h, z]], [1, s, rep]);
    veil(-146, -10, 40, 190, 1.7, 3.1); veil(-108, -10, 30, 160, -1.3, 2.7); quad([[-230, -6.6, -4.7], [230, -6.6, -4.7], [230, -6.6, -230], [-230, -6.6, -230]], [0, 0, 0]); quad([[-70, -6.6, 40], [30, -6.6, 40], [30, -6.6, -4.7], [-70, -6.6, -4.7]], [0, 0, 0]);
    veil(-77, -9, 20, 130, 1.1, 2.3); for (const [x, z, y0, y1, w] of falls) quad([[x - w, y0, z], [x + w, y0, z], [x + w * 0.8, y1, z], [x - w * 0.8, y1, z]].map((q, i) => (i < 2 ? [q[0]!, q[1]!, z + w * 2] : q)), [2, x, 0]); veil(-37, -9, 14, 80, -0.9, 1.7); veil(-20.5, -9, 9, 70, 0.8, 1.6);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setAttribute('k', new THREE.Float32BufferAttribute(k, 3)); q.setIndex(idx); const { uTime, uNight, uHazeCol, uAmbient } = light;
    this.mat = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tex: { value: tex }, uTime, uNight, uHazeCol, uAmbient, thick: this.own }, vertexShader: VERT, fragmentShader: FRAG })); const m = g.add(new THREE.Mesh(q, this.mat)); m.frustumCulled = false; m.renderOrder = 2;
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const wm = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { tex: { value: tex }, uTime, uHazeCol, uAmbient, k: this.inn }, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D tex; uniform float uTime,k; uniform vec3 uHazeCol,uAmbient; varying vec2 v; void main(){ float n=texture2D(tex,v*.22+vec2(uTime*.05,-uTime*.12)).r; float r=length(v*vec2(.9,.62)); float a=clamp(k*1.5-.5+n*.9*k+(r-.75)*.5*k,0.,1.)*mix(.5,1.,smoothstep(.1,.85,r)); gl_FragColor=vec4(mix(uHazeCol,mix(vec3(1.),uAmbient,.8),.7+.3*n),a*min(1.,k*1.4)); }' }));
    this.wash = g.add(new THREE.Mesh(f, wm)); this.wash.frustumCulled = false; this.wash.renderOrder = 6; this.wash.visible = false;
  }
  /** How thick the veils are (1 is a usual morning), and how far she is inside a cloud, 0 to 1. */
  veils(v: number): void { this.own.value = v; } inside(v: number): void { this.inn.value = v; this.wash.visible = v > 0.01; }
}
/** A bank of round white clouds. */
export const bank = (w: number, h: number, seed: number): Mold => mold((m) => { m.fade = 0; for (let i = 0; i < 30; i++) { const a = i * 2.39996 + seed; const r = Math.sqrt((i + 0.5) / 30); const s = (1.35 - r * 0.62) * h * 0.36; m.ball(s * 1.25, s, s * 0.6, Math.cos(a) * r * w / 2, Math.sin(a) * r * h / 2 * 0.86, (1 - r) * 2.6 + Math.sin(i * 3.1) * 0.8, '#ffffff', 16, { low: '#c9d6f2' }); } });
export const town = (g: Play, m: Mold, to?: THREE.Object3D): THREE.Mesh => g.add(new THREE.Mesh(m.geometry(), toyTown), to);

/** The sun, or at night the moon, that comes up behind the peaks when the clouds part. */
export class Sun {
  readonly o: THREE.Mesh; private m: THREE.ShaderMaterial; readonly k = { value: 0 };
  constructor(g: Play, readonly x: number, readonly z: number) { this.m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color() }, k: this.k, moon: { value: 0 }, uTime: light.uTime }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; uniform float k,moon,uTime; varying vec2 v; void main(){ float r=length(v); float d=smoothstep(.215,.205,r); float a=atan(v.y,v.x); float ray=(.5+.5*sin(a*14.+uTime*.12))*(1.-moon)*smoothstep(1.,.25,r)*.28; float g=pow(max(0.,1.-r),2.2)*.75+ray*smoothstep(.2,.4,r); vec3 q=mix(c,vec3(1.,.99,.93),d*.82); float s=moon*(smoothstep(.05,.04,length(v-vec2(-.06,.05)))+smoothstep(.034,.026,length(v-vec2(.07,-.05)))+smoothstep(.026,.018,length(v-vec2(.05,.09)))); q-=s*.09; gl_FragColor=vec4(q,max(d,g)*k); }' })); this.o = g.add(new THREE.Mesh(new THREE.PlaneGeometry(100, 100), this.m)); this.o.position.set(x, 0, z); this.o.renderOrder = 1; this.o.visible = false; }
  set(k: number, y: number, col: string, moon: boolean): void { this.k.value = k; this.o.visible = k > 0.01; this.o.position.y = y; (this.m.uniforms.c!.value as THREE.Color).set(col); this.m.uniforms.moon!.value = moon ? 1 : 0; }
}

/** White cranes with dark wing tips that glide over the clouds, in one draw. */
export class Birds {
  constructor(g: Play, l: [number, number, number, number, number][]) { // middle x y z, radius, speed
    const P: number[] = []; const C: number[] = []; const A: number[] = []; const add = (p: number[][], c: string, i: number): void => { const q = new THREE.Color(c); for (const v of p) { P.push(...v); C.push(q.r, q.g, q.b); A.push(...l[Math.floor(i / 3)]!.slice(0, 3), i); } }; const R: number[] = [];
    for (let i = 0; i < l.length * 3; i++) { const n0 = P.length / 3; for (const s of [-1, 1]) { add([[0, 0.03, 0.2], [s * 0.7, 0.05, 0.12], [0, 0, -0.18], [s * 0.7, 0.05, 0.12], [s * 0.62, 0.03, -0.14], [0, 0, -0.18]], '#ffffff', i); add([[s * 0.7, 0.05, 0.12], [s * 1.15, 0.02, -0.12], [s * 0.62, 0.03, -0.14]], '#4a4664', i); } add([[-0.07, 0, 0], [0.07, 0, 0], [0, 0.02, 0.62], [-0.07, 0, 0], [0, 0.02, -0.5], [0.07, 0, 0], [0, 0.09, 0.1], [0, -0.05, 0.1], [0, 0.02, 0.62]], '#f4f1ff', i); add([[-0.03, 0.03, 0.54], [0.03, 0.03, 0.54], [0, 0.03, 0.72]], '#e2544a', i); for (let j = n0; j < P.length / 3; j++) R.push(l[Math.floor(i / 3)]![3], l[Math.floor(i / 3)]![4]); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('c', new THREE.Float32BufferAttribute(C, 3)); q.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); q.setAttribute('r', new THREE.Float32BufferAttribute(R, 2)); const { uTime, uAmbient, uHazeCol } = light;
    const m = g.keep(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime, uAmbient, uHazeCol }, vertexShader: 'attribute vec3 c; attribute vec4 a; attribute vec2 r; uniform float uTime; varying vec3 v; varying float d; void main(){ v=c; float n=mod(a.w,3.); float w=uTime*r.y/r.x-n*.16/max(.4,r.x*.1)*sign(r.y); vec3 p=position*1.05; float f=sin(uTime*2.4+a.w*1.3)*.5+.5; p.y+=abs(position.x)*(sin(uTime*3.2+a.w*2.)*.55*f+.18); float h=atan(cos(w)*sign(r.y),-sin(w)*.45*sign(r.y))*1.; vec3 q=vec3(p.x*cos(h)+p.z*sin(h),p.y,-p.x*sin(h)+p.z*cos(h)); q+=a.xyz+vec3(sin(w)*r.x,sin(w*2.+n)*.7+n*.5,cos(w)*r.x*.45); vec4 e=viewMatrix*vec4(q,1.); d=-e.z; gl_Position=projectionMatrix*e; }', fragmentShader: 'uniform vec3 uAmbient,uHazeCol; varying vec3 v; varying float d; void main(){ gl_FragColor=vec4(mix(v*mix(vec3(1.),uAmbient,.85),uHazeCol,smoothstep(20.,190.,d)*.5),1.); }' })); const o = g.add(new THREE.Mesh(q, m)); o.frustumCulled = false;
  }
}

/** Soft dots of light in the dark, all in one draw. */
export class Lights {
  private l: number[] = []; private o: THREE.Points | null = null;
  add(x: number, y: number, z: number, size = 1, col = '#ffc777'): void { const q = new THREE.Color(col); this.l.push(x, y, z, q.r, q.g, q.b, size); }
  done(g: Play): void {
    const n = this.l.length / 7; const p: number[] = []; const c: number[] = []; for (let i = 0; i < n; i++) { p.push(...this.l.slice(i * 7, i * 7 + 3)); c.push(...this.l.slice(i * 7 + 3, i * 7 + 7)); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('c', new THREE.Float32BufferAttribute(c, 4));
    const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: light.uNight, uTime: light.uTime, px: { value: 800 } }, vertexShader: 'attribute vec4 c; uniform float px,uNight,uTime; varying vec4 v; void main(){ vec4 p=viewMatrix*vec4(position,1.); float d=-p.z; v=vec4(c.rgb,smoothstep(.3,.9,uNight)*(1.-smoothstep(150.,260.,d))*(.88+.12*sin(uTime*1.5+position.x*3.))); gl_Position=projectionMatrix*p; gl_Position.z-=.0006*gl_Position.w; gl_PointSize=v.a<.01?0.:clamp(c.w*px*2./d,2.,px*.16); }', fragmentShader: 'varying vec4 v; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),2.4)*.55+smoothstep(.2,.05,d)*.5; gl_FragColor=vec4(v.rgb*a*v.a,1.); }' }));
    const o = g.add(new THREE.Points(q, m)); o.frustumCulled = false; o.renderOrder = 5; o.onBeforeRender = (r) => { m.uniforms.px!.value = r.domElement.height; }; this.o = o;
  }
  step(): void { if (this.o) this.o.visible = light.uNight.value > 0.3; }
}
