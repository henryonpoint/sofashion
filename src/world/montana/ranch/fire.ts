import * as THREE from 'three';
import type { Play } from '../../play';

/** A campfire's flames on one card that always faces the camera: a pale heart, gold around it, orange tongues with soft tips that lick upward. They change slowly, nothing flashes. */
export class Fire {
  readonly o: THREE.Mesh; private m: THREE.ShaderMaterial; private up = 1;
  constructor(g: Play, at: [number, number, number], w = 1.15, h = 1.35) {
    const q = new THREE.PlaneGeometry(w, h); q.translate(0, h / 2, 0);
    this.m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x*2.-1.,uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float t,k; varying vec2 u;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float tongue(vec2 p,float x,float w,float top,float s){ float y=p.y/top; float b=(n(vec2(s*7.,p.y*2.6-t*1.5))-.5)*.5*p.y; float r=w*pow(max(0.,1.-y),.72)*smoothstep(-.12,.16,y); return r<=0.?-1.:1.-abs(p.x-x-b)/r; }
void main(){ vec2 p=u; float e=n(vec2(p.x*3.,p.y*3.6-t*2.1))-.5; p.x+=e*.16*p.y; float a=.9*k;
 float d=tongue(p,0.,.5,a*(.92+.08*sin(t*2.3)),1.); d=max(d,tongue(p,-.36,.3,a*(.6+.09*sin(t*2.9+1.)),2.)); d=max(d,tongue(p,.37,.3,a*(.66+.09*sin(t*2.6+3.)),3.)); d=max(d,tongue(p,.14,.28,a*(.8+.1*sin(t*3.1+5.)),4.));
 d+=e*.22; float hot=d-p.y*.62; vec3 c=mix(vec3(.93,.27,.12),vec3(1.,.53,.16),smoothstep(-.35,.12,hot)); c=mix(c,vec3(1.,.79,.27),smoothstep(.08,.42,hot)); c=mix(c,vec3(1.,.96,.76),smoothstep(.42,.8,hot));
 float s=smoothstep(.0,.3,d)*(1.-smoothstep(.62,.98,p.y)*.55); if(s<.01) discard; gl_FragColor=vec4(c,s*.96); }` }));
    this.o = g.add(new THREE.Mesh(q, this.m)); this.o.position.set(...at); this.o.renderOrder = 4; this.o.onBeforeRender = (_r, _s, cam) => { this.o.rotation.y = Math.atan2(cam.position.x - this.o.position.x, cam.position.z - this.o.position.z); };
  }
  /** Makes it leap for a moment, as when a log is laid on. */
  poke(): void { this.up = 1.45; }
  step(dt: number): void { this.up += (1 - this.up) * Math.min(1, dt * 1.4); this.m.uniforms.k!.value = this.up * 0.92; this.m.uniforms.t!.value += dt; }
}
