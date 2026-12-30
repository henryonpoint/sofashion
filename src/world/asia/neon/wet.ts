import * as THREE from 'three';
import { world as light } from '../../../view/material';
import type { Play } from '../../play';

/** Asphalt with the painted crossing, and at night, after the rain, the lights of the city in it. One draw. Each light is a glowing board; the shader follows the look from the camera off the road up to it. */
export interface Lit { at: [number, number, number]; w: number; h: number; c: string }
const N = 12;
const vert = 'varying vec3 vw; void main(){ vec4 w=modelMatrix*vec4(position,1.); vw=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const frag = `uniform vec3 uAmbient,uHazeCol,uHaze,uGlassCol; uniform float uNight,uTime,uSnow; uniform vec3 lAt[${N}],lCol[${N}]; uniform vec2 lSize[${N}]; varying vec3 vw;
float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float box(float x,float r){ float a=fwidth(x)*.75+.004; return 1.-smoothstep(r-a,r+a,abs(x)); }
// Bars across a path: 'u' runs along it, 'v' across.
float bars(float u,float v,float wide,float len,float step1){ return box(fract(u/step1+.5)*step1-step1*.5,step1*.29)*box(v,wide)*box(u,len); }
void main(){
  vec2 p=vw.xz; float grain=ns(p*9.)*.5+ns(p*23.)*.5; float patch1=ns(p*.55+3.); vec3 c=mix(vec3(.415,.395,.52),vec3(.5,.475,.61),grain*.5+patch1*.35);
  float paint=0.;
  if(p.y<-4.9){
    vec2 q=p-vec2(0.,-8.15); float k=.7071; vec2 a=vec2(q.x+q.y,q.y-q.x)*k; vec2 b=vec2(q.x-q.y,q.x+q.y)*k; float A=bars(a.x,a.y,.98,4.25,1.); float B=bars(b.x,b.y,.98,4.25,1.); float inA=box(a.y,1.12);
    paint=max(A,B*(1.-inA)); float e=abs(p.x); paint=max(paint,bars(q.y,e-5.15,.95,2.9,.92)); paint=max(paint,box(e-7.1,.16)*box(q.y,2.9));
  } else { paint=box(p.y-8.4,.07)*box(fract(p.x/3.2)*3.2-1.6,.8); paint=max(paint,box(p.y-4.35,.05)); }
  paint*=.86+.14*smoothstep(.2,.5,ns(p*5.+7.)); c=mix(c,vec3(.985,.965,.99),paint);
  vec3 v=vw-cameraPosition; float far=length(v); v/=far; float flatness=1.-clamp(-v.y,0.,1.); float wet=mix(.55,1.,smoothstep(.35,.62,ns(p*.8+11.)))*(1.-.35*paint);
  vec3 day=c*uAmbient; day=mix(day,uGlassCol,.12*wet*flatness*flatness*(1.-uSnow)*(1.-paint)); vec3 nite=c*uAmbient*mix(.74,1.25,paint);
  if(uNight>.01){ vec3 sum=vec3(0.); float w1=(ns(p*vec2(1.3,4.2)+uTime*.05)-.5)+.5*(ns(p*vec2(3.,11.)-uTime*.04)-.5);
    for(int i=0;i<${N};i++){ float t=(lAt[i].z-vw.z)/v.z; if(t<=0.||lSize[i].x<=0.) continue; vec2 hit=vec2(vw.x+v.x*t+w1*(.3+t*.035),vw.y-v.y*t); float sx=.1+t*.012; float sy=.4+t*.06; vec2 d=max(abs(hit-lAt[i].xy)-lSize[i],0.)/vec2(sx,sy); sum+=lCol[i]*exp(-dot(d,d)); }
    nite+=sum*wet*(.4+.6*flatness)*(vw.z>0.?.66:.5)*(.82+.36*grain); nite+=vec3(.1,.05,.16)*wet; }
  c=mix(day,nite,uNight); if(uSnow>.5&&paint<.4) c=mix(c,vec3(.93,.93,1.)*uAmbient,.35*smoothstep(.55,.75,ns(p*1.3+5.)));
  c=mix(c,uHazeCol,smoothstep(0.,1.,(-vw.z-uHaze.x)/uHaze.y)*uHaze.z*.7); gl_FragColor=vec4(c,1.); }`;

export class Wet {
  constructor(g: Play, lights: Lit[]) {
    const strip = (z0: number, z1: number): number[] => [-70, 0, z1, 70, 0, z1, 70, 0, z0, -70, 0, z1, 70, 0, z0, -70, 0, z0]; const geo = g.keep(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.Float32BufferAttribute([...strip(-11.25, -5.05), ...strip(3.9, 22)], 3));
    const l = Array.from({ length: N }, (_, i) => lights[i]); const { uAmbient, uHazeCol, uHaze, uGlassCol, uNight, uTime, uSnow } = light;
    const o = g.add(new THREE.Mesh(geo, g.keep(new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uAmbient, uHazeCol, uHaze, uGlassCol, uNight, uTime, uSnow, lAt: { value: l.map((q) => new THREE.Vector3(...(q?.at ?? [0, 0, 0]))) }, lCol: { value: l.map((q) => new THREE.Color(q?.c ?? '#000')) }, lSize: { value: l.map((q) => new THREE.Vector2((q?.w ?? 0) / 2, (q?.h ?? 0) / 2)) } } })))); o.position.y = 0.008; o.frustumCulled = false; o.renderOrder = -3;
  }
}
/** What shines around the crossing. */
export const LIGHTS: Lit[] = [
  { at: [0, 7.0, -13.2], w: 3.6, h: 4.6, c: '#ff8fc0' }, { at: [0, 1.6, -13.5], w: 3.8, h: 2.0, c: '#ffcf85' }, { at: [-2.42, 5.4, -2.9], w: 0.6, h: 2.0, c: '#2fffb0' }, { at: [2.42, 4.6, -2.95], w: 0.6, h: 2.4, c: '#ff3fa4' }, { at: [-5.4, 6.4, -12.7], w: 0.9, h: 3.4, c: '#ffb84a' }, { at: [5.5, 6, -12.6], w: 0.9, h: 3.2, c: '#ff9a4a' },
  { at: [-5.5, 1.6, -2.5], w: 3.4, h: 1.9, c: '#ffc27a' }, { at: [5.4, 1.4, -2.2], w: 2.4, h: 1.8, c: '#a9c4ff' }, { at: [-3.05, 6.4, -5.4], w: 0.8, h: 2.8, c: '#3fb4ff' }, { at: [9.7, 2.4, -2.3], w: 4, h: 2.2, c: '#c060ff' }, { at: [-9.5, 2.2, -2.3], w: 3, h: 2.4, c: '#ff8fc0' }, { at: [15, 2, -4.2], w: 4, h: 2.4, c: '#ff70c8' },
];
