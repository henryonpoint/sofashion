import * as THREE from 'three';
import { world } from '../../view/material';

const rnd = (i: number, k = 1): number => { const s = Math.sin(i * 91.7 + k * 217.3) * 43758.5453; return s - Math.floor(s); };
/** A five-pointed star with a raised middle on both sides: twenty small faces, each a little facet of glass. */
function starShape(): THREE.BufferGeometry {
  const pos: number[] = []; const nor: number[] = []; const a = new THREE.Vector3(); const b = new THREE.Vector3(); const c = new THREE.Vector3(); const n = new THREE.Vector3();
  const pt = (i: number): [number, number] => { const r = i % 2 ? 0.46 : 1; const t = i * Math.PI / 5; return [Math.sin(t) * r, Math.cos(t) * r]; };
  for (const s of [1, -1]) for (let i = 0; i < 10; i++) { a.set(0, 0, 0.34 * s); b.set(...pt(s > 0 ? i + 1 : i), 0); c.set(...pt(s > 0 ? i : i + 1), 0); n.copy(b).sub(a).cross(c.clone().sub(a)).normalize(); for (const v of [a, b, c]) { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
export interface Star { x: number; y: number; z: number; s: number; /** 0 glass, 1 gold. */ gold: number }
/** The hanging stars make one great comet: a bright head over the pool and a tail that sweeps over the room to the door. */
export function comet(): Star[] {
  const l: Star[] = []; let k = 0; const far = (x: number, y: number, z: number, d: number): boolean => l.every((q) => Math.hypot(q.x - x, q.y - y, q.z - z) > d);
  const put = (x: number, y: number, z: number, s: number, gold: number, d: number): void => { if (y > 3.15 && far(x, y, z, d)) l.push({ x, y, z, s, gold }); };
  for (let i = 0; i < 120; i++) { const a = rnd(k++, 1) * 6.283; const u = rnd(k, 2) * 2 - 1; const r = 1.02 * rnd(k, 3) ** 0.5; const q = Math.sqrt(1 - u * u); put(1.9 + Math.cos(a) * q * r * 1.1, 4.3 + u * r * 0.86, -2.4 + Math.sin(a) * q * r, 0.17 - r * 0.075 + rnd(k, 4) * 0.03, 1, 0.23); }
  for (let i = 0; i < 520; i++) { const t = rnd(k++, 5) ** 0.85; const spread = 0.25 + t * 1.5; const x = 1.2 - t * 12.4; const y = 4.25 + Math.sin(t * 2.5) * 1.35 - t * 0.35; const z = -2.4 + Math.sin(t * 3.1) * 1.3; const a = rnd(k, 6) * 6.283; const r = rnd(k, 7) ** 0.7 * spread; put(x + (rnd(k, 8) - 0.5) * 0.5, y + Math.sin(a) * r * 0.62, z + Math.cos(a) * r, 0.115 - t * 0.05 + rnd(k, 9) * 0.035, rnd(k, 10) > 0.3 + t * 0.5 ? 1 : 0, 0.24 + t * 0.1); }
  for (let i = 0; i < 130; i++) { const x = -12.5 + rnd(k++, 11) * 25; const z = -5.6 + rnd(k, 12) * 7.4; if (Math.hypot(x, z - 2) > 8.2 && z < -3.2) continue; put(x, 4.15 + rnd(k, 13) * 2.2, z, 0.045 + rnd(k, 14) * 0.045, rnd(k, 15) > 0.6 ? 1 : 0, 0.5); }
  // A small cloud of them over the table at the kitchen.
  for (let i = 0; i < 90; i++) { const a = rnd(k++, 16) * 6.283; const r = rnd(k, 17) ** 0.6; put(9.6 + Math.cos(a) * r * 2.5, 4.75 + (rnd(k, 18) - 0.5) * 1.1 + r * 0.4, -1.5 + Math.sin(a) * r * 1.2, 0.05 + (1 - r) * 0.05 + rnd(k, 19) * 0.02, rnd(k, 20) > 0.45 ? 1 : 0, 0.32); }
  return l;
}

/** Hundreds of glass stars on threads. They sway a little, catch the light one after the other, and rain down when there is something to celebrate. */
export class Stars {
  readonly root = new THREE.Group(); readonly list = comet(); private mat: THREE.ShaderMaterial; private rope: THREE.ShaderMaterial; private junk: { dispose(): void }[] = []; private rain = { value: 0 }; private wave = { value: -1 };
  constructor() {
    const n = this.list.length; const uniforms = { ...world, rain: this.rain, wave: this.wave };
    const move = 'float sw=sin(uTime*.7+seed*6.28+spot.x*.4)*.022*(8.4-spot.y);';
    this.mat = new THREE.ShaderMaterial({ uniforms, vertexShader: `attribute vec4 spot; attribute float seed, gold; uniform float uTime, rain; varying vec3 n, w; varying float s0, au; void main(){ float t=uTime*(.25+seed*.3)+seed*40.; float fall=max(0.,rain*(1.2+seed)-seed*.9); ${move} float c=cos(t+fall*5.),s=sin(t+fall*5.); mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c); vec3 p=R*(position*spot.w); n=R*normal; p+=spot.xyz+vec3(sw,0.,sw*.6); p.y-=fall*fall*3.4; w=p; s0=seed; au=gold; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform float uTime,uNight,wave; uniform vec3 uAmbient,uGlassCol; varying vec3 n,w; varying float s0,au; void main(){ if(w.y<.02) discard; vec3 v=normalize(cameraPosition-w); vec3 N=normalize(n); float f=pow(1.-abs(dot(N,v)),1.6); vec3 r=reflect(-v,N);
        vec3 ice=mix(vec3(.50,.62,.92),vec3(1.,.98,.96),smoothstep(-.5,.9,r.y)); vec3 g=mix(vec3(.93,.62,.27),vec3(1.,.92,.66),smoothstep(-.5,.7,r.y)); vec3 hue=.5+.5*cos(6.283*(r.x*.8+r.y*.5+vec3(0.,.33,.67)));
        vec3 c=mix(mix(ice,hue,.3+.25*f),g,au)*mix(vec3(1.),uAmbient,.6); c=mix(c,c*vec3(.95,.86,1.)*.62+mix(vec3(.20,.18,.40),vec3(.42,.24,.06),au),uNight*.55);
        float tw=pow(max(0.,sin(uTime*(.8+s0*1.3)+s0*50.)),10.); float sp=pow(max(0.,dot(r,normalize(vec3(.3,.55,.78)))),8.); c+=vec3(1.,.93,.75)*(sp*.35+tw*(.15+.4*uNight)+smoothstep(.9,0.,abs(w.x-wave))*1.1); gl_FragColor=vec4(c,1.); }` });
    this.rope = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, vertexShader: `attribute vec3 spot; attribute float seed; uniform float uTime, rain; varying float a; void main(){ vec3 p=position; float up=step(spot.y+.01,p.y); ${move} p.xz+=vec2(sw,sw*.6)*(1.-up); a=(1.-up*.65)*(1.-step(.01,rain)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: 'uniform float uNight; varying float a; void main(){ gl_FragColor=vec4(mix(vec3(1.,.9,.7),vec3(1.,.82,.55),uNight),a*.34); }' });
    const shape = starShape(); const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, shape.getAttribute(k)); g.instanceCount = n;
    g.setAttribute('spot', new THREE.InstancedBufferAttribute(new Float32Array(this.list.flatMap((q) => [q.x, q.y, q.z, q.s])), 4)); g.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(this.list.map((_, i) => rnd(i, 21))), 1)); g.setAttribute('gold', new THREE.InstancedBufferAttribute(new Float32Array(this.list.map((q) => q.gold)), 1));
    const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false;
    const l = new THREE.BufferGeometry(); const pos: number[] = []; const spot: number[] = []; const seed: number[] = []; this.list.forEach((q, i) => { for (const y of [q.y + q.s * 0.95, 8.4]) { pos.push(q.x, y, q.z); spot.push(q.x, q.y + q.s, q.z); seed.push(rnd(i, 21)); } }); l.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); l.setAttribute('spot', new THREE.Float32BufferAttribute(spot, 3)); l.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
    const ropes = new THREE.LineSegments(l, this.rope); ropes.frustumCulled = false; ropes.renderOrder = 1; this.root.add(m, ropes); this.junk.push(shape, g, l, this.mat, this.rope);
  }
  /** From 0 (hanging) to 1 (all of them came down). */
  fall(k: number): void { this.rain.value = k; }
  /** A band of light that runs through the comet at this x. */
  shine(x: number): void { this.wave.value = x; }
  dispose(): void { for (const j of this.junk) j.dispose(); }
}

export interface Light { x: number; y: number; z: number; /** Across, in metres. */ r: number; c: string; /** 0 soft, 1 a long gleam on water, 2 a four-pointed sparkle. */ kind?: number; /** How much of it is there by day. */ day?: number; flick?: number }
/** Soft lights that add to the picture: candles, lilies, lanterns, stars. All of them are one draw. */
export class Glows {
  readonly mesh: THREE.Points; private g = new THREE.BufferGeometry(); private m: THREE.ShaderMaterial; private list: Light[] = [];
  constructor(private max = 260) {
    for (const [k, n] of [['position', 3], ['col', 3], ['kind', 4]] as const) this.g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(max * n), n));
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...world, h: { value: 800 } }, vertexShader: 'attribute vec3 col; attribute vec4 kind; uniform float h,uTime,uNight; varying vec3 c; varying float k; void main(){ vec4 v=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(900.,kind.y*h*2.166/-v.z); float f=1.-kind.w*(.5+.5*sin(uTime*(7.+kind.w*9.)+position.x*31.)*sin(uTime*3.1+position.z*17.)); k=kind.x; c=col*mix(kind.z,1.,uNight)*f; }', fragmentShader: 'varying vec3 c; varying float k; void main(){ vec2 p=gl_PointCoord*2.-1.; float a; if(k<.5){ float d=length(p); a=pow(max(0.,1.-d),2.4)+.35*pow(max(0.,1.-d*2.2),2.); } else if(k<1.5){ p.y=p.y*.5+.5; a=exp(-p.x*p.x*26.)*pow(max(0.,1.-p.y),2.)*smoothstep(0.,.05,p.y); } else { vec2 q=abs(p); a=max(0.,1.-length(p))*(.022/(q.x+.03)*pow(max(0.,1.-q.y),3.)+.022/(q.y+.03)*pow(max(0.,1.-q.x),3.)); } gl_FragColor=vec4(c*a,1.); }' });
    this.mesh = new THREE.Points(this.g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.mesh.onBeforeRender = (r) => { this.m.uniforms.h!.value = r.domElement.height; };
  }
  set(l: Light[]): void { this.list = l.slice(0, this.max); const c = new THREE.Color(); this.list.forEach((q, i) => { this.g.attributes.position!.setXYZ(i, q.x, q.y, q.z); c.set(q.c); this.g.attributes.col!.setXYZ(i, c.r, c.g, c.b); this.g.attributes.kind!.setXYZW(i, q.kind ?? 0, q.r, q.day ?? 0.15, q.flick ?? 0); }); this.done(); }
  /** Moves one of them; call `done` after. */
  at(i: number, x: number, y: number, z: number): void { this.g.attributes.position!.setXYZ(i, x, y, z); }
  /** How big it looks, 1 as it was made. */
  size(i: number, k: number): void { const q = this.list[i]; if (q) this.g.attributes.kind!.setY(i, q.r * k); }
  done(): void { for (const k of ['position', 'col', 'kind']) this.g.attributes[k]!.needsUpdate = true; this.g.setDrawRange(0, this.list.length); }
  dispose(): void { this.g.dispose(); this.m.dispose(); }
}
