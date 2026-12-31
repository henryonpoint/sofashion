import * as THREE from 'three';
import { world as light } from '../../../view/material';
import type { Play } from '../../play';
import { BIG, LOW } from './land';

/** The hot springs: every ring of color is painted per pixel, from the deep blue throat to the rust at the edge. `flow` is the way (radians, 0 towards the camera) its warm stream runs off. */
export interface Pool { x: number; z: number; a: number; b: number; seed: number; kind: 0 | 1 | 2; flow?: number }
export const POOLS: Pool[] = [
  { ...BIG, seed: 1, kind: 2 }, { x: 8.2, z: -9.6, a: 3.1, b: 2.2, seed: 2, kind: 1, flow: -1.2 }, { x: -8.6, z: -11.4, a: 3.4, b: 2.3, seed: 3, kind: 0, flow: 0.9 }, { x: 13, z: -21, a: 4, b: 3, seed: 4, kind: 1, flow: -1.9 }, { x: -15.5, z: -20, a: 4.4, b: 3.2, seed: 5, kind: 1, flow: 1.4 }, { x: -27, z: -17, a: 3.6, b: 2.5, seed: 6, kind: 0, flow: 1.2 }, { x: -12, z: -38, a: 6, b: 4.4, seed: 7, kind: 0, flow: 2 }, { x: 7.4, z: -42, a: 5.4, b: 4, seed: 8, kind: 1, flow: 2.6 },
  { x: -5.6, z: 7, a: 1.5, b: 0.95, seed: 9, kind: 1 }, { x: 5.2, z: 7.4, a: 1.2, b: 0.8, seed: 10, kind: 0, flow: 1.3 }, { x: -17.5, z: 7.2, a: 1.6, b: 0.95, seed: 11, kind: 0, flow: -1.4 },
];
const FRAG = `uniform float uTime,uNight,uSnow; uniform vec3 uAmbient,uHazeCol,uHaze; varying vec2 vP; varying vec3 vK; varying vec3 vW; varying vec2 vR;
float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }
vec3 st(vec3 a,vec3 b,float x,float y,float r){ return mix(a,b,smoothstep(x,y,r)); }
void main(){ vec2 p=vP; float an=atan(p.x,p.y); float sd=vK.x*7.3; float w=vR.x; vec2 cs=vec2(sin(an),cos(an));
 float r=length(p)*(1.+.10*(ns(cs*1.4+sd)-.5)+.07*(ns(cs*4.+sd)-.5)); float big=step(1.5,vK.y);
 vec3 V=normalize(cameraPosition-vW); vec2 par=V.xz/max(.25,V.y)*.05; float hole=length(p+par*(1.+big)-vec2(.05,.02))*(1.+.12*(ns(cs*2.+sd+4.)-.5));
 vec3 c; float a=1.;
 float fing=ns(vec2(an*mix(5.,13.,big)+sd,r*1.4))*.6+ns(vec2(an*mix(11.,31.,big)+sd,r*2.6))*.4;
 if(big>.5){
  c=st(vec3(.03,.20,.52),vec3(.05,.42,.80),.04,.30,hole); c=st(c,vec3(.10,.66,.86),.27,.42,r); c=st(c,vec3(.30,.80,.66),.41,.47,r); c=st(c,vec3(.66,.83,.33),.46,.52,r); c=st(c,vec3(.99,.84,.24),.51,.57,r); c=st(c,vec3(.98,.60,.13),.58,.68,r+(fing-.5)*.09); c=st(c,vec3(.86,.36,.12),.69,.82,r+(fing-.5)*.16); c=st(c,vec3(.60,.27,.16),.82,1.02,r+(fing-.5)*.28);
  float rib=smoothstep(.62,.9,r); c*=1.+rib*(fing-.5)*.5; c=mix(c,vec3(.98,.77,.42),rib*smoothstep(.62,.8,fing)*.55);
  a=1.-smoothstep(.0,.22,r-1.-(fing-.42)*1.35*smoothstep(.75,1.05,r));
 } else {
  vec3 mid=vK.y>.5?vec3(.12,.72,.74):vec3(.16,.66,.90); vec3 deep=vK.y>.5?vec3(.02,.24,.42):vec3(.03,.22,.60);
  c=st(deep,mix(deep,mid,.6),.10,.42,hole); c=st(c,mid,.38,.66,r); c=st(c,vK.y>.5?vec3(.62,.88,.52):vec3(.60,.92,.93),.66,.84,r); c=st(c,vK.y>.5?vec3(.98,.80,.28):vec3(.93,.97,.92),.83,.90,r); c=st(c,vec3(.99,.95,.88),.93,.97,r); c=st(c,vec3(.96,.70,.32),1.0,1.12,r+(fing-.5)*.12); c=st(c,vec3(.80,.44,.22),1.1,1.34,r+(fing-.5)*.3);
  a=1.-smoothstep(1.08,1.44,r+(fing-.5)*.5);
 }
 // The warm stream that runs off: gold in the middle, rust at its sides.
 if(vK.z>-8.){ vec2 d=vec2(sin(vK.z),cos(vK.z)); float t=dot(p,d); float s=dot(p,vec2(d.y,-d.x))+.16*sin(t*2.6+sd)*t*.6; float wd=.13+.10*t+.05*ns(vec2(t*6.,sd)); float m=smoothstep(wd,wd*.55,abs(s))*smoothstep(.86,.98,t)*(1.-smoothstep(1.9,2.75,t+(fing-.5)*.5)); vec3 q=mix(vec3(.80,.42,.20),vec3(.99,.74,.28),smoothstep(wd*.9,wd*.3,abs(s))); q=mix(q,vec3(.72,.90,.90),smoothstep(.06,.02,abs(s+.03*sin(t*9.)))*.8); c=mix(c,q,m*(1.-a*step(r,1.))); a=max(a,m*.95); }
 if(a<.01) discard;
 float lim=mix(.93,.57,big); float wet=1.-smoothstep(lim-.05,lim,r);
 float rp=sin(r*w*7.-uTime*1.7+ns(vW.xz*1.6)*3.)*ns(vW.xz*1.1+uTime*.25); c+=wet*rp*.045;
 float gl=ns(vW.xz*vec2(2.2,3.4)+uTime*vec2(.25,.4))*ns(vW.xz*vec2(3.1,5.)-uTime*.33); c+=wet*smoothstep(.52,.68,gl)*.32;
 float fr=pow(1.-max(0.,V.y),3.)*.42*wet; vec3 L=mix(uAmbient,vec3(1.),uNight*.22); c=mix(c,uHazeCol*1.04,fr)*mix(L,vec3(1.),fr);
 float hz=smoothstep(0.,1.,(-vW.z-uHaze.x)/uHaze.y)*uHaze.z; c=mix(c,uHazeCol,hz*.6); gl_FragColor=vec4(c,a); }`;
export function springs(g: Play): THREE.Mesh {
  const P: number[] = []; const L: number[] = []; const K: number[] = []; const R: number[] = []; const I: number[] = []; for (const q of POOLS) { const e = q.kind === 2 ? 1.7 : q.flow === undefined ? 1.5 : 2.8; const o = P.length / 3; for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]] as const) { P.push(q.x + u * e * q.a, LOW + (q.kind === 2 ? 0.07 : 0.05), q.z + v * e * q.b); L.push(u * e, v * e); K.push(q.seed, q.kind, q.flow ?? -9); R.push(q.a, q.b); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('l', new THREE.Float32BufferAttribute(L, 2)); b.setAttribute('k', new THREE.Float32BufferAttribute(K, 3)); b.setAttribute('q', new THREE.Float32BufferAttribute(R, 2)); b.setIndex(I); const { uTime, uNight, uSnow, uAmbient, uHazeCol, uHaze } = light;
  const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime, uNight, uSnow, uAmbient, uHazeCol, uHaze }, vertexShader: 'attribute vec2 l; attribute vec3 k; attribute vec2 q; varying vec2 vP; varying vec3 vK; varying vec3 vW; varying vec2 vR; void main(){ vP=l; vK=k; vR=q; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: FRAG })); const o = g.add(new THREE.Mesh(b, m)); o.frustumCulled = false; o.renderOrder = 1; return o;
}
