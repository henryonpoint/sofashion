import * as THREE from 'three';
import { world as light } from '../../../view/material';
import type { Play } from '../../play';

/**
 * The big screens show the player herself, live: whatever she does and wears right now is on them. Every other picture she is drawn
 * once more into a texture (whole on the left, her face on the right) and every screen shows a piece of it on a calm moving background.
 */
export interface Screen { at: [number, number, number]; w: number; h: number; /** Whole or close. */ show: 'all' | 'face'; /** Bends around a corner: how far round it goes, in degrees. */ round?: number; ry?: number; /** Which background it begins with. */ back?: number }
const W = 1024; const H = 768;
const vert = 'attribute vec4 a; varying vec2 v; varying vec4 q; varying vec3 w; void main(){ v=uv; q=a; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
// a: 0 whole or 1 face, first background, width over height, metres high.
const frag = `uniform sampler2D m; uniform float uTime,uNight,uPop; uniform vec3 uAmbient; varying vec2 v; varying vec4 q; varying vec3 w;
float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
vec3 back(float k, vec2 p, float t){ k=mod(k,4.); vec3 c;
  if(k<.5){ c=mix(vec3(1.,.56,.74),vec3(1.,.84,.66),p.y+.12*sin(p.x*3.+t*.3)); for(int i=0;i<3;i++){ float r=.2+.24*float(i)+.03*sin(t*.5+float(i)); float d=length(p-vec2(q.z*.5,.52)); c=mix(c,vec3(1.,.95,.9),(1.-smoothstep(.008,.02,abs(d-r)))*.65); } }
  else if(k<1.5){ c=mix(vec3(.16,.2,.56),vec3(.5,.36,.86),p.y); vec2 u=p*7.+vec2(0.,-t*.22); vec2 i=floor(u); vec2 f=fract(u)-.5-.25*(vec2(hs(i),hs(i+7.))-.5); c+=vec3(1.,.9,.7)*(1.-smoothstep(.03,.13,length(f)))*step(.55,hs(i+3.)); float mo=length(p-vec2(q.z*.74,.8)); c=mix(c,vec3(1.,.95,.78),1.-smoothstep(.115,.125,mo)); }
  else if(k<2.5){ float s=smoothstep(.46,.54,fract((p.x+p.y)*2.2-t*.05)); c=mix(vec3(.3,.86,.8),vec3(.56,.96,.86),s); c=mix(c,vec3(1.,.95,.6),(1.-smoothstep(.27,.28,length(p-vec2(q.z*.5,.6))))*.9); }
  else { c=mix(vec3(1.,.5,.42),vec3(1.,.8,.38),p.y); float a=atan(p.y-.45,p.x-q.z*.5); c=mix(c,vec3(1.,.93,.72),smoothstep(.45,.55,fract(a*2.228+t*.02))*.45); }
  return c; }
void main(){
  float T=uTime+q.y*3.; float S=9.; float k=floor(T/S)+q.y; float u=fract(T/S); vec2 p=vec2(v.x*q.z,v.y); vec3 c=mix(back(k,p,uTime),back(k+1.,p,uTime),smoothstep(.86,1.,u));
  float z=q.x<.5?1.03+.05*sin(uTime*.21+q.y):1.04+.06*sin(uTime*.27+q.y); vec2 c0=q.x<.5?vec2(.25,.0):vec2(.75,.3334); float hh=q.x<.5?1.:.6666; vec2 o=vec2((v.x-.5)*q.z*hh/z,v.y*hh/z); vec2 s=vec2(c0.x+o.x*${(H / W).toFixed(3)},c0.y+o.y); float lo=q.x<.5?0.:.5; float hi=q.x<.5?.5:1.;
  vec2 sh=s-vec2(.016,-.01); float ins=step(lo+.002,s.x)*step(s.x,hi-.002)*step(s.y,1.)*step(q.x<.5?0.:.3334,s.y); float ish=step(lo+.002,sh.x)*step(sh.x,hi-.002)*step(sh.y,1.)*step(q.x<.5?0.:.3334,sh.y); vec4 her=texture2D(m,s)*ins; float sd=texture2D(m,sh).a*ish; c=mix(c,c*vec3(.72,.62,.86),sd*.55); c=mix(c,her.rgb/max(her.a,.001),her.a);
  c+=uPop*.22*(1.-v.y);
  // Tiny lights, seen only from near by; a soft shade towards the rim.
  vec2 g=vec2(v.x*q.z,v.y)*q.w*22.; float fine=1.-smoothstep(.12,.34,max(fwidth(g.x),fwidth(g.y))); c*=1.-.07*fine*smoothstep(.2,.5,max(abs(fract(g.x)-.5),abs(fract(g.y)-.5)));
  vec2 e=min(v,1.-v)*vec2(q.z,1.); c*=.9+.1*smoothstep(0.,.08,min(e.x,e.y)); c*=mix(uAmbient*.94,vec3(1.04),max(uNight,.35)); gl_FragColor=vec4(c,1.); }`;

export class Screens {
  private rt: THREE.WebGLRenderTarget; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(20, 0.5, 0.1, 40); private n = 0; private u = { m: { value: null as THREE.Texture | null }, uTime: light.uTime, uNight: light.uNight, uAmbient: light.uAmbient, uPop: { value: 0 } };
  /** How far she is turned towards the lens, in degrees. */ turn = 0; /** Screens that nobody can see now cost nothing. */ on = true;
  constructor(private g: Play, list: Screen[]) {
    this.rt = g.keep(new THREE.WebGLRenderTarget(W, H, { samples: 4, generateMipmaps: false })); this.rt.texture.generateMipmaps = false; this.u.m.value = this.rt.texture; const P: number[] = []; const U: number[] = []; const A: number[] = []; const v = new THREE.Vector3(); const m = new THREE.Matrix4();
    list.forEach((s, i) => {
      m.makeRotationY((s.ry ?? 0) * Math.PI / 180).setPosition(...s.at); const n = s.round ? 14 : 1; const R = s.round ? s.w / (s.round * Math.PI / 180) : 0; const at = (k: number, y: number): void => { if (R) { const a = (k - 0.5) * s.round! * Math.PI / 180; v.set(Math.sin(a) * R, y, Math.cos(a) * R - R); } else v.set((k - 0.5) * s.w, y, 0); v.applyMatrix4(m); P.push(v.x, v.y, v.z); U.push(k, y / s.h); A.push(s.show === 'all' ? 0 : 1, s.back ?? i, s.w / s.h, s.h); };
      for (let q = 0; q < n; q++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) at((q + a) / n, b * s.h);
    });
    const geo = g.keep(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); g.add(new THREE.Mesh(geo, g.keep(new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: this.u })))).frustumCulled = false;
    g.p.each((dt) => { this.u.uPop.value = Math.max(0, this.u.uPop.value - dt * 1.2); if (this.on) this.film(); });
  }
  /** The screens light up for a moment, softly. */
  pop(): void { this.u.uPop.value = 1; }
  private film(): void {
    this.n++; if (this.n > 4 && this.n % 2) return; const face = this.n % 4 === 0 || this.n === 1; const r = this.g.w.stage.renderer; const o = this.g.w.me.doll.group; const home = o.parent; if (!home) return;
    const L = light; const keep = { p: o.position.clone(), q: o.rotation.clone(), v: o.visible, amb: L.uAmbient.value.clone(), sh: L.uShade.value.clone(), n: L.uNight.value, hz: L.uHaze.value.clone(), sn: L.uSnow.value, l: L.uLampCol.value.map((c) => c.clone()), hero: L.uHero.value.clone(), t: r.getRenderTarget(), c: r.getClearColor(new THREE.Color()), a: r.getClearAlpha(), auto: r.autoClear };
    this.scene.add(o); o.visible = true; o.position.set(0, 0, 0); o.rotation.set(0, (this.turn + 9 * Math.sin(L.uTime.value * 0.35)) * Math.PI / 180, 0); L.uAmbient.value.set('#fffaf6'); L.uShade.value.set('#e2cdea'); L.uNight.value = 0; L.uHaze.value.set(0, 1, 0); L.uSnow.value = 0; L.uHero.value.set(0, 0, 0, 0); for (const c of L.uLampCol.value) c.set(0, 0, 0); const hid: THREE.Object3D[] = []; for (const c of o.children) if (c instanceof THREE.Mesh && c.renderOrder === 2 && c.visible) { c.visible = false; hid.push(c); }
    const tall = face ? 0.92 : 1.92; const mid = face ? 1.36 : 0.955; const c = this.cam; c.aspect = face ? 1 : W / 2 / H; c.position.set(0, mid + (face ? 0.04 : 0.1), tall / 2 / Math.tan(10 * Math.PI / 180)); c.lookAt(0, mid, 0); c.updateProjectionMatrix();
    // The face is the upper right part, the whole of her the left half.
    r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.autoClear = false; const vp: [number, number, number, number] = face ? [W / 2, H - W / 2, W / 2, W / 2] : [0, 0, W / 2, H]; this.rt.viewport.set(...vp); this.rt.scissor.set(...vp); this.rt.scissorTest = true; r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, c);
    r.setRenderTarget(keep.t); r.setClearColor(keep.c, keep.a); r.autoClear = keep.auto; for (const h of hid) h.visible = true; home.add(o); o.position.copy(keep.p); o.rotation.copy(keep.q); o.visible = keep.v; L.uAmbient.value.copy(keep.amb); L.uShade.value.copy(keep.sh); L.uNight.value = keep.n; L.uHaze.value.copy(keep.hz); L.uSnow.value = keep.sn; L.uHero.value.copy(keep.hero); L.uLampCol.value.forEach((x, i) => x.copy(keep.l[i]!));
  }
}
