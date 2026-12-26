import * as THREE from 'three';
import { BOTTLES, BOWS, liquid, MAX_NOTES, TOPS, type Scent } from '../game/keepsakes';
import type { Part } from '../game/types';
import { buildProp } from './build';
import { world } from './material';

type P2 = readonly [number, number];
/** The outside of each bottle: how far from the middle, how high; and how many sides it has. */
const SHAPE: Record<(typeof BOTTLES)[number], { line: readonly P2[]; n: number; neck: number }> = {
  round: { line: [[0, 0], [0.075, 0], [0.095, 0.012], [0.135, 0.06], [0.15, 0.115], [0.138, 0.17], [0.1, 0.215], [0.05, 0.24], [0.034, 0.255]], n: 24, neck: 0.255 },
  square: { line: [[0, 0], [0.15, 0], [0.17, 0.02], [0.17, 0.19], [0.15, 0.215], [0.05, 0.235], [0.034, 0.25]], n: 4, neck: 0.25 },
  tall: { line: [[0, 0], [0.085, 0], [0.1, 0.02], [0.115, 0.15], [0.1, 0.27], [0.05, 0.305], [0.032, 0.32]], n: 8, neck: 0.32 },
  drop: { line: [[0, 0], [0.09, 0], [0.13, 0.02], [0.155, 0.07], [0.145, 0.12], [0.11, 0.175], [0.07, 0.225], [0.044, 0.27], [0.032, 0.3]], n: 24, neck: 0.3 },
};
const vert = 'attribute vec3 aA; attribute vec3 aB; varying vec3 vA; varying vec3 vB; varying vec3 vL; varying vec3 vN; varying vec3 vP; void main(){ vA=aA; vB=aB; vL=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const uniforms = { uTime: world.uTime, uStir: { value: 0 } };
/** How wild it swirls, 0 to 1: everything on show shares it, the bottle being filled is the one she sees. */
export const stir = uniforms.uStir;
const wet = new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: `uniform float uTime, uStir; varying vec3 vA; varying vec3 vB; varying vec3 vL; varying vec3 vN; varying vec3 vP;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
void main(){ float a=atan(vL.x,vL.z); float t=uTime*.35; vec2 q=vec2(a*1.6+vL.y*(9.+uStir*16.)+t,vL.y*13.-t*.8); float k=ns(q+ns(q*1.7+t)*2.2); k=smoothstep(.32,.72,k); vec3 v=normalize(cameraPosition-vP); float f=1.-max(0.,dot(normalize(vN),v));
vec3 c=mix(vA,vB,k*(.55+uStir*.35)); c=mix(c,vec3(1.),smoothstep(.62,.9,k)*.35); c=mix(c*1.02,c*.72,f*f); if(vN.y>.9) c=mix(vA,vec3(1.),.45); gl_FragColor=vec4(min(c,1.),1.); }` });
const glass = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: vert, fragmentShader: `varying vec3 vA; varying vec3 vL; varying vec3 vN; varying vec3 vP;
void main(){ vec3 v=normalize(cameraPosition-vP); vec3 n=normalize(vN); float f=1.-max(0.,dot(n,v)); vec3 r=reflect(-v,n); float s=smoothstep(.86,.93,dot(r,normalize(vec3(-.55,.5,.75))))+.6*smoothstep(.95,.98,dot(r,normalize(vec3(.7,.25,.7)))); gl_FragColor=vec4(mix(vec3(.86,.95,1.),vec3(1.),s),clamp(.1+f*f*.62+s*.85,0.,.95)); }` });
function lathe(line: readonly P2[], n: number, a: string, b: string, mat: THREE.Material): THREE.Mesh {
  let g: THREE.BufferGeometry = new THREE.LatheGeometry(line.map(([x, y]) => new THREE.Vector2(x, y)), n); if (n < 12) { const q = g.toNonIndexed(); g.dispose(); q.computeVertexNormals(); g = q; } if (n === 4) g.rotateY(Math.PI / 4);
  const N = g.attributes.position!.count; for (const [k, c] of [['aA', a], ['aB', b]] as const) { const q = new THREE.Color(c); const v = new Float32Array(N * 3); for (let i = 0; i < N; i++) v.set([q.r, q.g, q.b], i * 3); g.setAttribute(k, new THREE.BufferAttribute(v, 3)); } return new THREE.Mesh(g, mat);
}
/** The liquid alone, up to where it reaches with this many notes. */
function pour(s: Scent): THREE.Mesh {
  const { line, n } = SHAPE[BOTTLES[s.bottle]!]; const top = line.at(-3)![1]; const y = 0.012 + (0.24 + 0.68 * s.notes.length / MAX_NOTES) * (top - 0.012); const inner: P2[] = []; const [a, b] = liquid(s);
  for (let i = 0; i < line.length; i++) { const [x0, y0] = line[i]!; if (y0 > y) { const [x1, y1] = line[i - 1]!; inner.push([(x1 + (x0 - x1) * (y - y1) / (y0 - y1)) * 0.9, y]); break; } inner.push([x0 * 0.9, Math.max(0.01, y0)]); } inner.push([0, y]); return lathe(inner, n, a, b, wet);
}
const G = '#f2b63c';
export function capParts(s: Scent): Part[] {
  const y = SHAPE[BOTTLES[s.bottle]!].neck; const bow = BOWS[s.bow]!; const out: Part[] = [{ s: 'cyl', d: [0.036, 0.03], p: [0, y - 0.006, 0], c: G, n: 14, f: 'metal' }, { s: 'torus', d: [0.04, 0.009], p: [0, y - 0.012, 0], e: [90, 0, 0], c: bow, n: 18 }, { s: 'flat', d: [0.125, 0.085, 0.022], p: [0, y - 0.018, 0.052], c: bow, shape: 'bow', n: 4 }, ...[-1, 1].map((k): Part => ({ s: 'box', d: [0.018, 0.09, 0.006], p: [k * 0.024, y - 0.11, 0.056], e: [8, 0, k * 14], c: bow }))]; const h = y + 0.022;
  const top = TOPS[s.top]; if (top === 'ball') out.push({ s: 'ball', d: [0.055, 0.055, 0.055], p: [0, h, 0], c: '#ffe3ef', n: 14, f: 'gloss' }, { s: 'ball', d: [0.014, 0.014, 0.014], p: [0, h + 0.105, 0], c: G, n: 6 });
  else if (top === 'crown') { out.push({ s: 'cyl', d: [0.042, 0.022, 0.05], p: [0, h, 0], c: G, n: 14, f: 'metal' }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; out.push({ s: 'cone', d: [0.017, 0.05], p: [Math.sin(a) * 0.044, h + 0.018, Math.cos(a) * 0.044], c: G, n: 5, f: 'metal' }, { s: 'ball', d: [0.011, 0.011, 0.011], p: [Math.sin(a) * 0.044, h + 0.062, Math.cos(a) * 0.044], c: '#ff5a92', n: 6 }); } }
  else if (top === 'star') out.push({ s: 'cyl', d: [0.012, 0.03], p: [0, h, 0], c: G, n: 6 }, { s: 'flat', d: [0.13, 0.13, 0.035], p: [0, h + 0.075, 0], c: G, shape: 'star', n: 1, f: 'metal' });
  else { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; out.push({ s: 'ball', d: [0.034, 0.014, 0.024], p: [Math.sin(a) * 0.036, h + 0.012, Math.cos(a) * 0.036], e: [0, a * 57.3 + 90, 0], c: '#ff9ec4', n: 8 }); } out.push({ s: 'ball', d: [0.024, 0.024, 0.024], p: [0, h + 0.01, 0], c: '#ffd95e', n: 8 }); }
  return out;
}
/** A bottle of her scent standing on y = 0. Without `closed` the neck is open, to drop things in. Its shapes are thrown away with the group. */
export function makeScent(s: Scent, closed = true): THREE.Group { const { line, n } = SHAPE[BOTTLES[s.bottle]!]; const g = closed ? buildProp({ parts: capParts(s) }) : new THREE.Group(); const l = pour(s); l.name = 'liquid'; const o = lathe(line, n, '#ffffff', '#ffffff', glass); o.renderOrder = 3; g.add(l, o); return g; }
export const neckOf = (s: Scent): number => SHAPE[BOTTLES[s.bottle]!].neck;
