import * as THREE from 'three';
import { world as light } from '../../../view/material';

/** Clear running water: stones show through at the edges, light runs along with the current, foam where it meets the bank. Every corner knows how far along the river it is (`flow.x`), how far from the bank in metres (`flow.y`) and how wild the water is there (`flow.z`), and where it is across the river (`flow.w`). */
const VERT = 'attribute vec4 flow; varying vec4 vF; varying vec3 vW; uniform float uTime,big; void main(){ vF=flow; vec4 w=modelMatrix*vec4(position,1.); w.y+=(sin(flow.x*1.7-uTime*2.6)*.5+sin(flow.x*.9+flow.w*2.-uTime*1.9)*.5)*.16*flow.z*big; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const FRAG = `uniform float uTime,uNight; uniform vec3 uAmbient,uHazeCol,uHaze,uRound,uGlint,uGlintCol,deep,mid,shoal,sky,ice; uniform float cold; varying vec4 vF; varying vec3 vW;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
void main(){ float d=vF.y; float t=uTime; vec2 q=vec2(vF.x,vF.w); float far=distance(cameraPosition,vW); float near=1.-smoothstep(16.,60.,far);
 vec3 c=mix(shoal,mid,smoothstep(.1,1.6,d)); c=mix(c,deep,smoothstep(1.4,4.6,d));
 vec2 u=vec2(vW.x*2.6,vW.z*3.4)+n(vW.xz*1.4+t*.2)*.35; vec2 g=fract(u)-.5; float st=h(floor(u)); float r=length(g+(vec2(st,h(floor(u)+3.))-.5)*.3); c=mix(c,c*(.78+.4*st),smoothstep(.42,.3,r)*(1.-smoothstep(.2,2.6,d))*.75*near);
 float w1=n(vec2(q.x*.55-t*.9,q.y*2.1)+n(q*.7-vec2(t*.5,0.))*1.5); float w2=n(vec2(q.x*1.5-t*1.7,q.y*4.6+w1*2.)); float up=1.-clamp(normalize(cameraPosition-vW).y,0.,1.); c=mix(c,sky,clamp(up*up*.62+(w1-.5)*.35,0.,.85));
 c+=vec3(.16)*smoothstep(.62,.8,w1*.55+w2*.5)*(.35+.65*near);
 float f=smoothstep(.34,.0,d+(n(vec2(q.x*2.4-t*.7,t*.3))-.5)*.34)*.8; f=max(f,smoothstep(1.02-vF.z*.36,1.24-vF.z*.33,w1*.75+w2*.6+vF.z*.15)*step(.02,vF.z)); c=mix(c,vec3(1.),f*.9);
 c=mix(c,ice,cold*smoothstep(1.7,1.2,d+(n(vW.xz*1.3)-.5)*1.4));
 c*=uAmbient; float gx=(gl_FragCoord.x-uGlint.x)/uGlint.z; c+=uGlintCol*uGlint.y*smoothstep(.24,.4,w2*w1*exp(-gx*gx*40.))*.9;
 float k=smoothstep(0.,1.,(mix(-vW.z,distance(vW.xz,uRound.xy),uRound.z)-uHaze.x)/uHaze.y)*uHaze.z; gl_FragColor=vec4(mix(c,uHazeCol,k),1.); }`;
/** How high the waves are at one spot, the same as in the picture above. */
export const swell = (x: number, z: number, wild: number, big: number, t: number): number => (Math.sin(x * 1.7 - t * 2.6) * 0.5 + Math.sin(x * 0.9 + z * 2 - t * 1.9) * 0.5) * 0.16 * wild * big;
export function riverMat(winter: boolean, big = 1): THREE.ShaderMaterial {
  const { uTime, uNight, uAmbient, uHazeCol, uHaze, uRound, uGlint, uGlintCol } = light; const v = (s: string): { value: THREE.Color } => ({ value: new THREE.Color(s) });
  return new THREE.ShaderMaterial({ uniforms: { uTime, uNight, uAmbient, uHazeCol, uHaze, uRound, uGlint, uGlintCol, deep: v('#2f93b0'), mid: v('#4fb9c4'), shoal: v('#b9dccb'), sky: v('#cdeaf8'), ice: v('#f3f9ff'), cold: { value: winter ? 1 : 0 }, big: { value: big } }, vertexShader: VERT, fragmentShader: FRAG });
}
/** A sheet of water from rows of spots across the river. */
export function sheet(rows: { p: [number, number, number]; f: [number, number, number, number] }[][]): THREE.BufferGeometry {
  const P: number[] = []; const F: number[] = []; const I: number[] = []; const w = rows[0]!.length; for (const r of rows) for (const q of r) { P.push(...q.p); F.push(...q.f); }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < w - 1; j++) { const o = i * w + j; I.push(o, o + w, o + 1, o + 1, o + w, o + w + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(F, 4)); g.setIndex(I); g.computeBoundingSphere(); return g;
}
