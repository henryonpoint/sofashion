import * as THREE from 'three';
import type { TimeOfDay } from '../../../game/types';
import { world as light } from '../../../view/material';
import type { Play } from '../../play';
import { LOW } from './skyline';

const vert = 'attribute float s; varying float vS; varying vec3 w; void main(){ vS=s; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }';
const frag = /* glsl */ `
uniform vec3 near,mid,far,foam,uHazeCol,uGlint,uGlintCol; uniform float uTime,uNight,sky; uniform vec4 boats[4]; uniform vec4 lamps[6]; uniform vec3 lampC[6]; varying float vS; varying vec3 w;
float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }
void main(){
  float d=distance(w.xz,cameraPosition.xz); float t=uTime; float s=vS; vec2 q=w.xz; float lod=clamp(50./d,.05,1.);
  vec3 c=mix(near,mid,smoothstep(1.,16.,s+(ns(q*.15)-.5)*6.)); c=mix(c,far,smoothstep(40.,260.,d)); c=mix(c,uHazeCol,sky*smoothstep(90.,900.,d));
  float a=ns(q*.6+vec2(t*.17,t*.12)),b=ns(q*.66-vec2(t*.13,-t*.1)); c+=foam*(1.-smoothstep(0.,.08,abs(a-b)))*.16*smoothstep(80.,15.,d)*smoothstep(26.,2.,s);
  float r=ns(vec2(q.x*.34+t*.13,q.y*1.5-t*.3)*mix(.35,1.,lod)); float r2=ns(vec2(q.x*.9-t*.2,q.y*3.6+t*.45)*mix(.3,1.,lod)); c+=(smoothstep(.55,.8,r)-.7*smoothstep(.45,.2,r))*.06; c+=foam*smoothstep(.75,.84,ns(vec2(q.x*.7+t*.12,q.y*4.-t*.4)*mix(.3,1.,lod)))*.09;
  // Foam where it meets land.
  float e=s+(ns(q*.9+t*.15)-.5)*1.1; float wash=.9+sin(t*.8+q.x*.25)*.5; c=mix(c,foam,(smoothstep(wash,wash-.45,e)+.45*smoothstep(.3,.0,abs(e-wash-1.3-sin(t*.6+q.x*.13)*.4))*step(.45,ns(q*.6)))*.85*step(s,6.));
  // Behind every boat a trail that opens. x, z, which way it goes (radians), how fast.
  for(int i=0;i<4;i++){ vec4 o=boats[i]; if(o.w<=0.) continue; vec2 v=q-o.xy; vec2 dir=vec2(sin(o.z),cos(o.z)); float back=-dot(v,dir); float side=abs(dot(v,vec2(dir.y,-dir.x))); float arm=abs(side-1.6-max(0.,back+4.)*.24); float w0=smoothstep(.9+back*.03,.1,arm+(r2-.5)*.9)*smoothstep(34.,3.,back)*step(-7.,back)+smoothstep(1.7,.3,side+(r2-.5)*1.4)*smoothstep(26.,8.,back)*step(6.,back)*.8; c=mix(c,foam,clamp(w0,0.,1.)*o.w*.62); }
  // Lamps near the water, drawn long by the waves.
  for(int i=0;i<6;i++){ vec4 l=lamps[i]; if(l.w<=0.) continue; float k=clamp((q.y-l.y)/(cameraPosition.z-l.y),0.,1.); float x=(q.x-mix(l.x,cameraPosition.x,k))/(l.z*(1.-k*.75)); c+=lampC[i]*exp(-x*x)*step(l.y,q.y)*exp(-k*3.2)*smoothstep(.3,.62,r2*.6+r*.45)*l.w*uNight; }
  float gx=(gl_FragCoord.x-uGlint.x)/uGlint.z; c+=uGlintCol*uGlint.y*exp(-gx*gx*42.)*smoothstep(.58,.76,r2)*.6;
  gl_FragColor=vec4(c,1.); }`;
type Look = [near: string, mid: string, far: string, foam: string, sky: number];
const LOOKS: Record<TimeOfDay, Look> = { day: ['#8fe3d2', '#37b3bd', '#3b9ac4', '#ffffff', 0.4], sunset: ['#e8b9a8', '#6f9fb0', '#8f7fb4', '#ffe9dc', 0.5], night: ['#3a5c96', '#1c2a62', '#171a4c', '#a9b6ee', 0.22] };
/** The water of the bay, out to the horizon. `deep`: metres from the shore, less than 0 on land. */
export class Water {
  readonly u; private was = '';
  constructor(g: Play, deep: (x: number, z: number) => number, box: [number, number, number, number] = [-60, -60, 80, 4], step = 2.5) {
    const [x0, z0, x1, z1] = box; const xs = [-1800, -700, -260, -120]; for (let x = x0; x <= x1; x += step) xs.push(x); xs.push(140, 300, 750, 1900); const zs = [-2600, -1200, -620, -400, -260, -160, -100]; for (let z = z0; z <= z1; z += step) zs.push(z); const P: number[] = []; const S: number[] = []; const I: number[] = []; const n = xs.length; for (const z of zs) for (const x of xs) { P.push(x, 0, z); S.push(deep(x, z)); }
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; if ([a, a + 1, a + n, a + n + 1].some((k) => S[k]! > -step * 1.5)) I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('s', new THREE.Float32BufferAttribute(S, 1)); q.setIndex(I); const v3 = (): THREE.Vector3 => new THREE.Vector3(); this.u = { ...light, near: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, far: { value: new THREE.Color() }, foam: { value: new THREE.Color() }, sky: { value: 0 }, boats: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, lamps: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 1, 0)) }, lampC: { value: Array.from({ length: 6 }, v3) } };
    const m = g.add(new THREE.Mesh(q, g.keep(new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: this.u })))); m.position.y = LOW; m.renderOrder = -3; m.frustumCulled = false;
  }
  /** A light above the water: where, how wide, how bright, its color. */
  lamp(i: number, x: number, z: number, wide: number, k: number, col: string): void { this.u.lamps.value[i]!.set(x, z, wide, k); const c = new THREE.Color(col); this.u.lampC.value[i]!.set(c.r, c.g, c.b); }
  boat(i: number, o: THREE.Object3D | null, k = 1, turn = 0): void { if (o) this.u.boats.value[i]!.set(o.position.x, o.position.z, o.rotation.y + turn, k); else this.u.boats.value[i]!.w = 0; }
  step(time: TimeOfDay): void { if (this.was === time) return; this.was = time; const l = LOOKS[time]; (['near', 'mid', 'far', 'foam'] as const).forEach((k, i) => this.u[k].value.set(l[i] as string)); this.u.sky.value = l[4]; }
}
