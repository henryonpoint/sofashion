import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { calm } from '../../../view/calm';
import { world as light } from '../../../view/material';
import { store } from '../../../store';
import { dice } from '../../drive/mesh';
import type { Play } from '../../play';
import { GEYSER, LOW, soft } from './land';
import { POOLS } from './water';

/** Everything made of steam, in one draw: breath over the pools, and the great geyser with its column, its falling water and the cloud that drifts off to the right. It all moves in the shader. */
const HIGH = 17.5;
const VERT = `attribute vec4 b; attribute vec4 s; attribute vec4 q; uniform float uTime,pw,cl,big,still; varying vec2 v; varying vec4 c; varying float sd,dens; varying float hz;
void main(){ v=position.xy*2.; sd=b.w; float l=fract(uTime*s.w*still+b.w); float r1=fract(b.w*17.31),r2=fract(b.w*53.77),r3=fract(b.w*91.13); vec3 p=b.xyz; float z=1.; float a=0.; float k=q.w;
 if(k<.5){ p+=vec3((l*l*1.5+.25*sin(uTime*.5+b.w*40.))*s.z*.42,s.z*l,0.); z=mix(s.x,s.y,l); a=sin(3.14159*pow(l,.7))*.34*big; }
 else if(k<1.5){ float h=1.-(1.-l)*(1.-l); float an=r1*6.283; float w=(.32+1.7*h*h)*(.35+.65*r2)*(.55+.45*pw); p+=vec3(cos(an)*w+h*h*.9*pw,${HIGH.toFixed(1)}*pw*h*(.55+.5*r3),sin(an)*w*.5); z=mix(s.x,s.y,h)*(.5+.5*pw); a=smoothstep(0.,.05,l)*(1.-smoothstep(.72,1.,l))*.95*smoothstep(.015,.08,pw); }
 else if(k<2.5){ float an=r1*6.283; float h=${HIGH.toFixed(1)}*pw*(.45+.6*r3); p+=vec3(cos(an)*(.5+2.6*r2)*l*(.35+.65*pw)+l*l*1.1*pw,h*4.*l*(1.-l)*(1.-.12*l),sin(an)*1.6*r2*l); z=mix(s.x,s.y,l)*(.45+.55*pw); a=smoothstep(0.,.06,l)*(1.-smoothstep(.86,1.,l))*.9*smoothstep(.015,.08,pw); }
 else if(k<3.5){ p+=vec3(.6+l*(9.+7.*r1)*(.5+.5*cl),(2.+${HIGH.toFixed(1)}*.92*r2)*(.3+.7*cl)+l*5.,-1.5-2.*r3); z=mix(s.x,s.y,l); a=smoothstep(0.,.2,l)*(1.-smoothstep(.35,1.,l))*.5*cl; }
 else { float an=r1*6.283; p+=vec3(cos(an)*(1.+2.8*l),l*1.6,sin(an)*(.8+1.4*l)+.6); z=mix(s.x,s.y,l)*(.5+.6*cl); a=sin(3.14159*l)*.5*cl; }
 vec4 e=viewMatrix*vec4(p,1.); float d=-e.z; a*=smoothstep(9.,17.,d); float ro=(b.w*40.+l*(r1-.5)*1.4); mat2 m=mat2(cos(ro),-sin(ro),sin(ro),cos(ro)); e.xy+=position.xy*z; v=v; c=vec4(q.rgb,a); dens=k; hz=smoothstep(30.,170.,d)*.35; gl_Position=a<.004?vec4(9.,9.,9.,1.):projectionMatrix*e; }`;
const FRAG = `uniform float uNight; uniform vec3 uAmbient,uHazeCol; varying vec2 v; varying vec4 c; varying float sd,dens,hz;
float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }
void main(){ float r=length(v); if(r>1.) discard; float n=ns(v*2.1+sd*61.)*.65+ns(v*5.+sd*23.)*.35; float w=dens>.5&&dens<2.5?1.:0.; float e=r+(n-.5)*mix(.8,.72,w); float a=smoothstep(mix(.92,.80,w),mix(.05,.42,w),e)*c.a; if(a<.008) discard;
 float lt=smoothstep(-.75,.55,v.y*.7-v.x*.55+(n-.5)*.9); vec3 A=mix(uAmbient,vec3(1.),uNight*.34); vec3 k=mix(vec3(.74,.83,.97),vec3(1.),lt)*mix(vec3(1.),A,.9); k*=c.rgb; k=mix(k,uHazeCol,hz); gl_FragColor=vec4(k,a); }`;
const RAIN = `uniform float k,uNight; varying vec2 v; void main(){ float r=length(v); if(v.y<0.) discard; float t=(r-.86)/.10; if(t<0.||t>1.) discard; vec3 c=clamp(vec3(1.5-abs(t*4.-4.1),1.5-abs(t*4.-2.5),1.5-abs(t*4.-1.05)),0.,1.); c.r+=.45*smoothstep(.22,.0,t); float a=smoothstep(0.,.18,t)*smoothstep(1.,.82,t)*k*smoothstep(.0,.22,v.y)*(.55+.45*smoothstep(.9,-.2,v.x)); gl_FragColor=vec4(mix(c,vec3(.93,.95,1.),.18+uNight*.55),a*mix(.44,.3,uNight)); }`;

export type Stage = 'rest' | 'bubble' | 'up';
const REST = 33; const BUB = 8; const UP = 19; export const ROUND = REST + BUB + UP;
export class Geyser {
  /** Seconds into the round. */ t = REST - 16; private pw = { value: 0 }; private cl = { value: 0.05 }; private rk = { value: 0 }; private bow: THREE.Mesh; private hiss = 0; private jet = 0; private said = 'rest'; private hears: ((s: Stage) => void)[] = [];
  /** How near her ears are, 0 to 1. */ near = 1;
  constructor(g: Play) {
    const d = dice(17); const B: number[] = []; const S: number[] = []; const Q: number[] = []; const put = (x: number, y: number, z: number, s: number[], tint: number[], kind: number): void => { B.push(x, y, z, d()); S.push(...s); Q.push(...tint, kind); }; const W = [1, 1, 1];
    // Far first, so that each lies over the one behind it. The big spring lends its colors to its steam.
    const TINT = [[0.80, 0.93, 1.04], [1.03, 0.97, 0.82], [1.05, 0.88, 0.76], [0.86, 1.02, 0.94]]; for (const q of [...POOLS].sort((a, b) => a.z - b.z)) { if (q.z > 0) continue; const n = q.kind === 2 ? 30 : Math.round(3 + q.a * 1.3); for (let i = 0; i < n; i++) { const a = d() * 6.28; const r = Math.sqrt(d()) * 0.8; put(q.x + Math.sin(a) * r * q.a, LOW + 0.3, q.z + Math.cos(a) * r * q.b * 0.9, q.kind === 2 ? [2.4, 6.5, 5.5 + d() * 3, 0.055 + d() * 0.03] : [0.9, 2.6, 2.2 + d() * 1.6, 0.09 + d() * 0.05], q.kind === 2 ? TINT[i % 4]! : W, 0); } }
    const [x, , z] = GEYSER; const y = LOW + 1.75; for (let i = 0; i < 44; i++) put(x, y, z, [3.4, 9.5, 0, 0.11 + d() * 0.04], W, 3); for (let i = 0; i < 130; i++) put(x, y - 0.2, z, [1.15, 3.7, 0, 0.42 + d() * 0.2], W, 1); for (let i = 0; i < 120; i++) put(x, y - 0.1, z + 0.2, [0.5, 1.05, 0, 0.36 + d() * 0.16], W, 2); for (let i = 0; i < 20; i++) put(x, LOW + 1.1, z + 1.2, [1.6, 4, 0, 0.3 + d() * 0.2], W, 4);
    const q = new THREE.InstancedBufferGeometry(); const plane = new THREE.PlaneGeometry(1, 1); q.index = plane.index; q.setAttribute('position', plane.getAttribute('position')); q.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); q.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(S), 4)); q.setAttribute('q', new THREE.InstancedBufferAttribute(new Float32Array(Q), 4)); q.instanceCount = B.length / 4; const { uTime, uNight, uAmbient, uHazeCol } = light;
    const o = g.add(new THREE.Mesh(q, g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime, uNight, uAmbient, uHazeCol, pw: this.pw, cl: this.cl, big: { value: store.get().season === 'winter' ? 1.75 : 1.15 }, still: { value: calm() ? 0.6 : 1 } }, vertexShader: VERT, fragmentShader: FRAG })))); o.frustumCulled = false; o.renderOrder = 4;
    // The rainbow stands in the spray while the sun shines on it; by moonlight it is a pale one.
    this.bow = g.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: this.rk, uNight }, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: RAIN })))); this.bow.scale.setScalar(12.5); this.bow.position.set(x + 4.6, LOW - 1.5, z + 1.6); this.bow.renderOrder = 5;
  }
  on(f: (s: Stage) => void): void { this.hears.push(f); }
  get stage(): Stage { return this.t < REST ? 'rest' : this.t < REST + BUB ? 'bubble' : 'up'; }
  /** 0 to 1 while everybody waits, 1 when it rises. */
  get k(): number { return Math.min(1, this.t / (REST + BUB)); }
  get power(): number { return this.pw.value; }
  /** On to the moment just before it rises. */
  soon(): void { if (this.t < REST + 3) this.t = REST + 3; }
  /** Only in its place, not a moment to be missed: it waits at the start of the round. */
  back(): void { this.t = 0; }
  step(dt: number, time: number): void {
    this.t += dt; if (this.t >= ROUND) this.t -= ROUND; const s = this.stage; const u = this.t - REST; if (s !== this.said) { this.said = s; for (const f of this.hears) f(s); }
    let want = 0; if (s === 'bubble') want = 0.035 + 0.16 * Math.max(0, Math.sin(u * 2.3)) ** 3 * (0.45 + u / BUB * 0.55); else if (s === 'up') { const v = u - BUB; const g = v < 5 ? soft(0, 4.2, v) * (0.82 + 0.18 * Math.sin(v * 4.4)) : v < 13.5 ? 0.93 + 0.07 * Math.sin(v * 1.9) : 1 - soft(13.5, UP - 0.4, v); want = 0.16 + 0.84 * g; if (v > UP - 1.4) want *= soft(UP, UP - 1.4, v); }
    this.pw.value += (want - this.pw.value) * Math.min(1, dt * 5); this.cl.value += (Math.max(0.08, want) - this.cl.value) * Math.min(1, dt * (want > this.cl.value ? 0.9 : 0.35)); this.rk.value += ((s === 'up' && u - BUB > 3.5 ? 1 : 0) * Math.min(1, this.pw.value * 1.3) - this.rk.value) * Math.min(1, dt * 0.8); this.bow.visible = this.rk.value > 0.02;
    if (this.near < 0.05) return; const v = this.near; if ((this.hiss -= dt) < 0) { if (s === 'up' && this.pw.value > 0.12) { this.hiss = 0.42; tone(62 + Math.random() * 16, 48, 0.75, 0.05 * v * this.pw.value, 'triangle'); if (this.jet++ % 2 === 0 && v > 0.4) sfx.water(); } else if (s === 'bubble') { this.hiss = 0.5; if (v > 0.4) sfx.bubbles(); tone(90, 70, 0.4, 0.03 * v, 'triangle'); } else this.hiss = 0.6; } void time;
  }
}
/** The clock everybody looks at: a drop runs round, and where the geyser stands on the dial it rises. */
export function dial(g: Play, x: number, y: number, z: number, r: number): (k: number) => void {
  const k = { value: 0 }; const { uTime, uAmbient, uNight } = light; const o = g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), g.keep(new THREE.ShaderMaterial({ uniforms: { k, uTime, uAmbient, uNight }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float k,uTime,uNight; uniform vec3 uAmbient; varying vec2 v; void main(){ float r=length(v); float a=atan(v.x,v.y)/6.28318; a=a<0.?a+1.:a; vec3 c=vec3(1.,.97,.9); float f=fwidth(r)*1.5; float ring=smoothstep(.62-f,.62,r)*smoothstep(.93+f,.93,r); vec3 on=mix(vec3(.45,.80,.95),vec3(.16,.50,.86),a); c=mix(c,vec3(.90,.86,.80),ring); c=mix(c,on,ring*step(a,k)); float t=abs(fract(a*8.+.5)-.5)/8.*6.28318*r; c=mix(c,vec3(.48,.33,.27),smoothstep(.03,.02,t)*smoothstep(.86,.88,r)*step(r,.97));
 // A small geyser in the middle: it grows with the time.
 float b=.18+.5*k*k; vec2 q=v+vec2(0.,.42); float m=smoothstep(.0,-.02,length(q*vec2(1.,2.6))-.34); c=mix(c,vec3(.95,.68,.36),m); float up=step(.55,k)*.05*sin(uTime*7.); float jet=smoothstep(.02,.0,abs(v.x)-(.045+.05*max(0.,q.y)/b))*step(0.,q.y)*step(q.y,b+up); c=mix(c,vec3(.36,.70,.93),jet); float p=smoothstep(.02,.0,length(q-vec2(-.09,b+up))-.10*k-.04); p=max(p,smoothstep(.02,.0,length(q-vec2(.10,b+up))-.11*k-.04)); p=max(p,smoothstep(.02,.0,length(q-vec2(0.,b+.08+up))-.12*k-.05)); c=mix(c,vec3(.62,.86,.98),p);
 vec2 h=vec2(sin(k*6.28318),cos(k*6.28318))*.775; c=mix(c,vec3(1.,.36,.55),smoothstep(.1,.08,length(v-h))); c=mix(c,vec3(1.),smoothstep(.045,.03,length(v-h))); c*=mix(uAmbient,vec3(1.),.25+uNight*.35); gl_FragColor=vec4(c,1.); }` })))); o.position.set(x, y, z);
  return (v) => { k.value = v; };
}
