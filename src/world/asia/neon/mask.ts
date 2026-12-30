import * as THREE from 'three';
import { world as light } from '../../../view/material';
import type { Doll } from '../../../view/doll';

/** A sheet mask on somebody's own face: the same shape as the face, a hair's breadth in front of it, with holes for eyes and mouth and the face of an animal painted on. */
export const ANIMALS = ['cat', 'panda', 'fox', 'bunny'] as const;
const vert = 'attribute vec3 rest; uniform float uOff; varying vec3 vr,vn; void main(){ vr=rest; vn=normalize(mat3(modelMatrix)*normal); vec3 p=position+normal*(.0045+uOff*.05*smoothstep(.12,-.2,rest.y)); p.y-=uOff*uOff*.1; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }';
const frag = `uniform vec3 uAmbient; uniform float uKind,uOn,uOff; varying vec3 vr,vn;
float el(vec2 p,vec2 c,vec2 r){ return length((p-c)/r); }
float in1(float d){ float a=fwidth(d)+.01; return 1.-smoothstep(1.-a,1.+a,d); }
float ln(vec2 p,vec2 a,vec2 b,float w){ vec2 q=p-a,s=b-a; float d=length(q-s*clamp(dot(q,s)/dot(s,s),0.,1.))/w; return in1(d); }
void main(){
  vec2 p=vr.xy; if(vr.z<.0) discard; vec2 m=vec2(abs(p.x),p.y); float edge=el(p,vec2(0.,-.03),vec2(.168,.158)); float eye=el(m,vec2(.0785,-.026),vec2(.05,.043)); float lips=el(p,vec2(0.,-.098),vec2(.046,.021));
  if(edge>1.||eye<1.||lips<1.||p.y<.14-.34*uOn) discard;
  vec3 c=vec3(1.,.985,.97); vec3 ink=vec3(.3,.24,.34);
  if(uKind<.5){ vec3 g=vec3(.72,.74,.84); c=mix(c,g,in1(el(m,vec2(.0,.115),vec2(.017,.055)))); c=mix(c,g,in1(el(m,vec2(.045,.105),vec2(.014,.042)))); c=mix(c,g,ln(m,vec2(.12,-.07),vec2(.165,-.06),.008)); c=mix(c,g,ln(m,vec2(.115,-.095),vec2(.155,-.1),.008)); c=mix(c,vec3(1.,.55,.66),in1(el(p,vec2(0.,-.055),vec2(.016,.01)))); }
  else if(uKind<1.5){ c=mix(c,ink,in1(el(m,vec2(.084,-.032),vec2(.068,.06)))); c=mix(c,ink,in1(el(p,vec2(0.,-.055),vec2(.018,.011)))); c=mix(c,ink,in1(el(m,vec2(.115,.105),vec2(.036,.034)))); }
  else if(uKind<2.5){ vec3 o=vec3(1.,.62,.36); float side=smoothstep(-.004,.004,m.y+.075-(.12-m.x)*.55*step(m.x,.12)+max(0.,m.x-.12)*.2); c=mix(c,o,max(side,step(.02,m.y))); c=mix(c,vec3(1.,.985,.97),in1(el(m,vec2(.0,-.09),vec2(.075,.055)))); c=mix(c,ink,in1(el(p,vec2(0.,-.055),vec2(.017,.011)))); c=mix(c,vec3(1.,.8,.62),in1(el(m,vec2(.085,.1),vec2(.022,.035)))); }
  else { c=mix(c,vec3(1.,.72,.81),in1(el(m,vec2(.055,.1),vec2(.018,.05)))); c=mix(c,vec3(1.,.74,.81),in1(el(m,vec2(.118,-.085),vec2(.026,.018)))); c=mix(c,vec3(1.,.5,.64),in1(el(p,vec2(0.,-.056),vec2(.015,.01)))); c=mix(c,ink,.6*ln(m,vec2(.13,-.06),vec2(.16,-.052),.004)); }
  float rim=smoothstep(.9,1.,edge)+smoothstep(1.16,1.,eye)+smoothstep(1.35,1.,lips); c*=1.-.1*clamp(rim,0.,1.);
  float l=.86+.18*clamp(vn.y*.5+vn.z*.6,0.,1.); float wet=pow(clamp(dot(normalize(vn),normalize(vec3(-.35,.5,.8))),0.,1.),38.)*.5; gl_FragColor=vec4(c*l*mix(uAmbient,vec3(1.),.75)+wet,1.); }`;

export class Mask {
  private o: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private want = 1; private out = -1; private then: (() => void) | null = null;
  constructor(doll: Doll, kind: number) {
    const { uAmbient } = light; this.o = new THREE.Mesh((doll.shell.head.children[0] as THREE.Mesh).geometry, new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uAmbient, uKind: { value: kind }, uOn: { value: 0 }, uOff: { value: 0 } } })); this.o.frustumCulled = false; doll.shell.head.add(this.o);
  }
  kind(k: number): void { this.o.material.uniforms.uKind!.value = k; this.o.material.uniforms.uOn!.value = 0; }
  /** Lifts at the chin and comes off. */
  peel(then?: () => void): void { if (this.out >= 0) return; this.out = 0; this.then = then ?? null; }
  step(dt: number): void { const u = this.o.material.uniforms; u.uOn!.value += (this.want - u.uOn!.value) * Math.min(1, dt * 3.2); if (this.out >= 0 && this.out < 1) { this.out = Math.min(1, this.out + dt / 0.9); u.uOff!.value = this.out; u.uOn!.value = Math.min(u.uOn!.value, 1.05 - this.out * 1.05); if (this.out >= 1) { this.o.visible = false; this.then?.(); } } }
  /** The shape belongs to the head, only the paint is ours. */
  free(): void { this.o.removeFromParent(); this.o.material.dispose(); }
}
