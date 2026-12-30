import * as THREE from 'three';
import { world as light } from '../../../view/material';
import type { Play } from '../../play';

/** Soft see-through things: water, mist, steam, night glow and fireflies. Each is one draw. */
const NOISE = 'float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }';
const TINT = { uAmbient: light.uAmbient, uNight: light.uNight, uTime: light.uTime };
export interface WaterLook { near: string; far: string; /** What the trees around it throw onto it. */ crown: string; ice?: boolean; warm?: boolean }
/** Still water with rings, mirrored trees and petals. The mesh lies flat; `edge` on each corner is how far the bank is. */
export function water(g: Play, w: number, d: number, at: [number, number, number], look: WaterLook, shape: (x: number, z: number) => number, step = 0.5): { ripple(x: number, z: number): void; mesh: THREE.Mesh } {
  const [nx, nz] = [Math.ceil(w / step), Math.ceil(d / step)]; const P: number[] = []; const E: number[] = []; const I: number[] = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * w; const z = (j / nz - 0.5) * d; P.push(x, 0, z); E.push(-shape(at[0] + x, at[2] + z)); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; const l = [a, a + 1, a + nx + 1, a + nx + 2]; if (l.every((k) => E[k]! < -0.7)) continue; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('edge', new THREE.Float32BufferAttribute(E, 1)); q.setIndex(I); const rings = Array.from({ length: 5 }, () => new THREE.Vector3(0, 0, -99)); let k = 0;
  const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...TINT, near: { value: new THREE.Color(look.near) }, far: { value: new THREE.Color(look.far) }, crown: { value: new THREE.Color(look.crown) }, ice: { value: look.ice ? 1 : 0 }, warm: { value: look.warm ? 1 : 0 }, rings: { value: rings } },
    vertexShader: 'attribute float edge; varying float vE; varying vec3 vW; void main(){ vE=edge; vec4 q=modelMatrix*vec4(position,1.); vW=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
    fragmentShader: `uniform vec3 near,far,crown,uAmbient; uniform float uTime,uNight,ice,warm; uniform vec3 rings[5]; varying float vE; varying vec3 vW; ${NOISE} void main(){ vec2 p=vW.xz; float t=uTime; vec3 e=normalize(cameraPosition-vW); float fres=pow(1.-max(e.y,0.),2.); float w=n(p*vec2(1.4,3.2)+vec2(t*.10,t*.22)); vec3 c=mix(near,far,clamp(fres*1.05+(w-.5)*.16,0.,1.));
      float tree=n(vec2(p.x*.55+3.,1.)+w*.22)*.6+n(vec2(p.x*1.7,5.)+w*.35)*.4; c=mix(c,crown,smoothstep(.34,.74,tree)*.42*(.35+fres));
      float s=0.; for(int i=0;i<5;i++){ float a=t-rings[i].z; float r=length(p-rings[i].xy); s+=smoothstep(.09,0.,abs(r-a*.55))*exp(-a*1.1)*step(0.,a)+smoothstep(.07,0.,abs(r-a*.4))*exp(-a*1.4)*.7*step(0.,a); } float web=1.-smoothstep(0.,.05,abs(n(p*2.3+t*.13)-n(p*2.6-t*.11))); c+=vec3(1.)*(s*.35+web*mix(.05,.13,warm)+smoothstep(.70,.86,n(p*vec2(2.2,7.)+vec2(t*.2,t*.5)))*.12*(1.-ice));
      c=mix(c,vec3(.93,.97,1.),ice*smoothstep(1.7,.2,vE+n(p*1.4)*.9)*.9); c*=mix(vec3(1.),uAmbient,.88); c+=uNight*warm*(vec3(-.05,.07,.12)+vec3(.05,.16,.15)*smoothstep(1.6,.1,vE)); c+=uNight*vec3(.95,.62,.30)*smoothstep(.52,.80,n(vec2(p.x*1.1,p.y*.35)+w*.3))*.34; float a=smoothstep(-.12,.10,vE); gl_FragColor=vec4(c,a*mix(.80,.92,fres)); }` }));
  const o = g.add(new THREE.Mesh(q, m)); o.position.set(...at); o.renderOrder = 1; return { mesh: o, ripple: (x, z) => { rings[k = (k + 1) % 5]!.set(x, z, light.uTime.value); } };
}
/** Bands of mist that drift between the mountains. [x, y, z, width, height] each. */
export function mist(g: Play, l: [number, number, number, number, number][], strength = 0.85): void {
  const P: number[] = []; const U: number[] = []; const I: number[] = []; l.forEach(([x, y, z, w, h], i) => { for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]] as const) { P.push(x + a * w / 2, y + b * h, z); U.push((a + 1) / 2, b, i); } const k = i * 4; I.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('u', new THREE.Float32BufferAttribute(U, 3)); q.setIndex(I);
  const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...TINT, uHazeCol: light.uHazeCol, k: { value: strength } }, vertexShader: 'attribute vec3 u; varying vec3 vU; void main(){ vU=u; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 uHazeCol; uniform float uTime,k,uNight; varying vec3 vU; ${NOISE} void main(){ float x=vU.x*7.+vU.z*3.7+uTime*.02; float v=vU.y; float a=smoothstep(0.,.32,v)*smoothstep(1.,.38,v+(n(vec2(x*1.3,v*2.6+vU.z))-.5)*.62)*smoothstep(0.,.16,vU.x)*smoothstep(1.,.84,vU.x)*(.45+.75*n(vec2(x*.8,vU.z*7.))); gl_FragColor=vec4(mix(uHazeCol,vec3(1.),.42*(1.-uNight)),a*k*mix(1.,.55,uNight)); }` }));
  const o = g.add(new THREE.Mesh(q, m)); o.frustumCulled = false; o.renderOrder = -1;
}
/** Steam that rises and thins out. Places as [x, y, z, how wide it starts, size]. */
export function steam(g: Play, l: [number, number, number, number, number][], each = 7, strength = 0.3): { amount(k: number): void } {
  const n = l.length * each; const P = new Float32Array(n * 4 * 3); const A = new Float32Array(n * 4 * 4); const I: number[] = []; let s = 7; const r = (): number => { s = s * 48271 % 2147483647; return (s % 1e5) / 1e5; };
  for (let i = 0; i < n; i++) { const [x, y, z, w, k] = l[Math.floor(i / each)]!; const [px, pz, seed, f] = [x + (r() - 0.5) * w, z + (r() - 0.5) * w * 0.5, r(), k * (0.7 + r() * 0.6)]; for (let j = 0; j < 4; j++) { P.set([px, y, pz], (i * 4 + j) * 3); A.set([j === 0 || j === 3 ? -1 : 1, j < 2 ? -1 : 1, seed, f], (i * 4 + j) * 4); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('a', new THREE.BufferAttribute(A, 4)); q.setIndex(I); const U = { ...TINT, uHazeCol: light.uHazeCol, k: { value: strength } };
  const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'attribute vec4 a; uniform float uTime; varying vec2 v; varying float f; void main(){ v=a.xy; float t=fract(uTime*(.10+.05*a.z)+a.z); f=sin(t*3.1416); f*=f; vec3 p=position; p.y+=t*a.w*3.2; p.x+=sin(t*5.+a.z*30.)*a.w*.35+t*a.w*.5; vec4 q=viewMatrix*modelMatrix*vec4(p,1.); q.xy+=a.xy*a.w*(.5+t*.95); gl_Position=projectionMatrix*q; }', fragmentShader: 'uniform vec3 uHazeCol; uniform float k,uNight; varying vec2 v; varying float f; void main(){ float d=1.-smoothstep(.0,1.,length(v)); gl_FragColor=vec4(mix(vec3(1.),uHazeCol+.12,uNight*.7),d*d*f*k); }' }));
  const o = g.add(new THREE.Mesh(q, m)); o.frustumCulled = false; o.renderOrder = 4; return { amount: (k) => { U.k.value = strength * k; } };
}
/** Soft dots of light in the dark, all in one draw. */
export class Glow {
  private l: number[] = []; private o: THREE.Points | null = null; add(x: number, y: number, z: number, size = 1, col = '#ffc777'): void { const c = new THREE.Color(col); this.l.push(x, y, z, c.r, c.g, c.b, size); }
  done(g: Play): void {
    const n = this.l.length / 7; if (!n) return; const p = new Float32Array(n * 3); const c = new Float32Array(n * 4); for (let i = 0; i < n; i++) { p.set(this.l.slice(i * 7, i * 7 + 3), i * 3); c.set(this.l.slice(i * 7 + 3, i * 7 + 7), i * 4); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setAttribute('c', new THREE.BufferAttribute(c, 4));
    const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...TINT, px: { value: 800 } }, vertexShader: 'attribute vec4 c; uniform float px,uNight; varying vec4 v; void main(){ vec4 p=viewMatrix*vec4(position,1.); v=vec4(c.rgb,smoothstep(.3,.9,uNight)); gl_Position=projectionMatrix*p; gl_PointSize=v.a<.01?0.:clamp(c.w*px*2./-p.z,2.,px*.3); }', fragmentShader: 'varying vec4 v; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(v.rgb*pow(max(0.,1.-d),2.2)*.6*v.a,1.); }' }));
    const o = g.add(new THREE.Points(q, m)); o.frustumCulled = false; o.renderOrder = 5; o.onBeforeRender = (r) => { m.uniforms.px!.value = r.domElement.height; }; this.o = o; this.l = [];
  }
  step(): void { if (this.o) this.o.visible = light.uNight.value > 0.3; }
}
/** Fireflies over the water on summer nights: slow, each at its own time. */
export function flies(g: Play, box: [number, number, number, number, number, number], n: number): void {
  const p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random(); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...TINT, px: { value: 800 }, a: { value: new THREE.Vector3(box[0], box[1], box[2]) }, b: { value: new THREE.Vector3(box[3], box[4], box[5]) } }, vertexShader: 'uniform vec3 a,b; uniform float uTime,px,uNight; varying float k; void main(){ vec3 q=mix(a,b,position)+vec3(sin(uTime*.3+position.z*40.)*.8,sin(uTime*.5+position.x*40.)*.3,cos(uTime*.26+position.y*40.)*.6); float s=.5+.5*sin(uTime*(.7+position.y*.5)+position.x*60.); k=s*s*s*uNight; vec4 v=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=px*.62/-v.z; }', fragmentShader: 'varying float k; void main(){ float d=1.-length(gl_PointCoord-.5)*2.; d=max(d,0.); gl_FragColor=vec4(vec3(.85,1.,.42)*(d*d*.7+smoothstep(.72,.9,d))*k,1.); }' }));
  const o = g.add(new THREE.Points(q, m)); o.frustumCulled = false; o.renderOrder = 5; o.onBeforeRender = (r) => { m.uniforms.px!.value = r.domElement.height; };
}
