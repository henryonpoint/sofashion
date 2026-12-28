import * as THREE from 'three';
import { world as light } from '../../view/material';
import type { TimeOfDay } from '../../game/types';
import type { Play } from '../play';
import { clamp, type Coast } from './land';

const vert = 'attribute float s; varying float vS; varying vec3 vW; void main(){ vS=s; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const frag = /* glsl */ `
uniform float t; uniform vec3 cFoam,cShallow,cMid,cDeep,cFar,cSun; uniform vec2 sun; uniform vec3 uHazeCol; uniform float glit; uniform vec2 str; varying float vS; varying vec3 vW;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 e=cameraPosition-vW; float d=length(e.xz); float near=smoothstep(170.,20.,d); vec2 p=vW.xz; float s=vS+(n(p*.12)-.5)*7.*smoothstep(2.,14.,vS);
  vec3 c=mix(cShallow,cMid,smoothstep(1.,20.,s)); c=mix(c,cDeep,smoothstep(18.,95.,s)); c=mix(c,cFar,smoothstep(150.,1500.,d));
  // Darker patches of weed and rock under clear water, and light dancing in the shallows.
  c=mix(c,cMid*.82,smoothstep(.62,.72,n(p*.09+3.))*smoothstep(4.,12.,s)*smoothstep(60.,24.,s)*.55);
  float a=n(p*.55+vec2(t*.16,t*.11)), b=n(p*.62-vec2(t*.13,-t*.09)); float web=1.-smoothstep(.0,.075,abs(a-b)); c+=web*.2*near*smoothstep(44.,3.,s)*cFoam;
  // Long soft swell lines further out.
  float w=n(vec2(p.x*.05+t*.02,p.y*.22+t*.12))*n(vec2(p.x*.13-t*.03,p.y*.5+t*.2)); c+=smoothstep(.42,.5,w)*.1*smoothstep(700.,60.,d)*cFoam;
  // Foam that comes and goes along the rocks.
  float edge=vS+(n(p*.7+t*.12)-.5)*1.5; float wash=1.7+sin(t*.8+p.x*.22+p.y*.13)*.75; float foam=smoothstep(wash,wash-.5,edge)+.5*smoothstep(.35,.0,abs(edge-wash-1.9-sin(t*.5+p.x*.1)))*step(.45,n(p*.4)); c=mix(c,cFoam,clamp(foam,0.,1.)*.92);
  // A path of light under the sun or the moon.
  vec2 v=-e.xz/d; float off=acos(clamp(dot(v,sun),-1.,1.)); float lod=min(1.,34./d+.1); vec2 q=p*str*lod; float gl=n(q*1.7+vec2(t*.45,-t*.6))*n(q*vec2(3.1,2.7)+vec2(-t*.7,t*.35)); float col=exp(-off*off*30.);
  // Fine and soft: a warm sheen first, small sparks on top. They tint the water, they never wipe it out.
  float spark=smoothstep(.40-.10*col,.66,gl); c=mix(c,cSun,clamp(glit*(spark*col*.95+col*col*.20)+spark*near*.10,0.,.8));
  c=mix(c,uHazeCol,smoothstep(700.,2600.,d)*.55); gl_FragColor=vec4(c,1.); }`;
type Look = [foam: string, shallow: string, mid: string, deep: string, far: string, sun: string, glit: number];
const LOOKS: Record<TimeOfDay, Look> = { day: ['#ffffff', '#a8f3e2', '#35cdd0', '#1c8fc9', '#4aa8dc', '#fff4c4', 0.7], sunset: ['#ffeadf', '#f3c6b6', '#5fb3b8', '#5a6fb4', '#c98bb4', '#ffcf8e', 1], night: ['#aeb6ea', '#4a78b8', '#2c4c94', '#1d2c6a', '#3d3a80', '#d8d4ff', 0.7] };
/** How far the water of the bay lies below the square. */
export const LOW = -0.95;
/** The sea: clear and pale at the rocks, turquoise in the bays, blue far out, with foam, dancing light and the path of the sun. One draw. */
export class Sea {
  private u = { t: { value: 0 }, cFoam: { value: new THREE.Color() }, cShallow: { value: new THREE.Color() }, cMid: { value: new THREE.Color() }, cDeep: { value: new THREE.Color() }, cFar: { value: new THREE.Color() }, cSun: { value: new THREE.Color() }, sun: { value: new THREE.Vector2(0, 1) }, glit: { value: 1 }, /* Seen from the square the sparks lie flat, like the waves. */ str: { value: new THREE.Vector2(1, 1) }, uHazeCol: light.uHazeCol }; private was = ''; private shine = 1;
  private paint(): THREE.ShaderMaterial { return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vert, fragmentShader: frag }); }
  constructor(g: Play, coast: Coast | ((x: number, z: number) => number)) {
    if (typeof coast === 'function') { this.bay(g, coast); return; }
    // Small squares where the shore is near, then ever bigger ones out to the horizon.
    const xs: number[] = []; for (let x = -156; x <= 1420; x += 8) xs.push(x); const zs: number[] = []; for (let z = -108; z < 130; z += 4) zs.push(z); zs.push(130, 150, 190, 260, 400, 800, 1600, 3200); xs.unshift(-3000, -1500, -700, -350); xs.push(1500, 1900, 2800, 4400); const P: number[] = []; const S: number[] = []; const I: number[][] = []; const n = xs.length;
    for (const z of zs) for (const x of xs) { P.push(x, 0, z); const [u, v] = [clamp(x, -165, 1425), clamp(z, -205, 122)]; S.push(Math.min(95, Math.hypot(x - u, z - v) - coast.sea(u, v))); } for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; if ([a, a + 1, a + n, a + n + 1].every((k) => S[k]! < -6)) continue; const part = zs[j]! >= 130 ? 0 : 1 + Math.floor(clamp(xs[i]! + 156, 0, 1575) / 144); (I[part] ??= []).push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    // In strips, so only the water she looks at is drawn.
    const mat = g.keep(this.paint()); for (const l of I) { if (!l) continue; const ids = [...new Set(l)]; const at = new Map(ids.map((k, i) => [k, i])); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(ids.flatMap((k) => P.slice(k * 3, k * 3 + 3)), 3)); q.setAttribute('s', new THREE.Float32BufferAttribute(ids.map((k) => S[k]!), 1)); q.setIndex(l.map((k) => at.get(k)!)); g.add(new THREE.Mesh(q, mat)).renderOrder = -2; }
  }
  /** The small bay in front of the village square. `deep`: metres from the shore, less than 0 on land. */
  private bay(g: Play, deep: (x: number, z: number) => number): void {
    const xs = [-900, -400, -160]; for (let x = -60; x <= 100; x += 2.5) xs.push(x); xs.push(130, 180, 300, 600, 1400); const zs = [-2600, -1200, -600, -320, -200, -130]; for (let z = -96; z <= 2; z += 2) zs.push(z); const P: number[] = []; const S: number[] = []; const I: number[] = []; const n = xs.length; for (const z of zs) for (const x of xs) { P.push(x, 0, z); S.push(deep(x, z)); } this.shine = 0.75; this.u.str.value.set(0.8, 2.6);
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; if ([a, a + 1, a + n, a + n + 1].some((k) => S[k]! > -3)) I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('s', new THREE.Float32BufferAttribute(S, 1)); q.setIndex(I); const m = g.add(new THREE.Mesh(q, g.keep(this.paint()))); m.position.y = LOW; m.renderOrder = -2; m.frustumCulled = false;
  }
  /** `sun`: where it stands, as a direction over the ground. */
  step(t: number, time: TimeOfDay, sun: [number, number]): void { const u = this.u; u.t.value = t; u.sun.value.set(...sun).normalize(); if (this.was === time) return; this.was = time; const l = LOOKS[time]; (['cFoam', 'cShallow', 'cMid', 'cDeep', 'cFar', 'cSun'] as const).forEach((k, i) => u[k].value.set(l[i] as string)); u.glit.value = l[6] * this.shine; }
}
