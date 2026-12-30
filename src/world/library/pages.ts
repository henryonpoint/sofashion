import { tone } from '../../audio/sfx';
import * as THREE from 'three';
import { art } from '../../ui/art';
import { world as L } from '../../view/material';
import type { Play } from '../play';
import type { World } from '../world';

export type Ctx = CanvasRenderingContext2D; export type P2 = [number, number];
const kept = new Map<string, HTMLImageElement>();
/** The game's own pictures, ready to paint on paper. Asking again costs nothing. */
export async function pics(names: readonly string[]): Promise<void> { await Promise.all([...new Set(names)].filter((n) => !kept.has(n) && art[n]).map((n) => new Promise<void>((done) => { const im = new Image(160, 160); im.onload = () => { kept.set(n, im); done(); }; im.onerror = () => done(); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="160" height="160">${art[n]}</svg>`)}`; }))); }
/** Paints one with its middle at a spot. */
export function pic(x: Ctx, n: string, u: number, v: number, s: number, turn = 0, a = 1): void { const im = kept.get(n); if (!im) return; x.save(); x.globalAlpha *= a; x.translate(u, v); x.rotate(turn); x.drawImage(im, -s / 2, -s / 2, s, s); x.restore(); }
export const rnd = (i: number): number => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const dot = (x: Ctx, c: string, u: number, v: number, r: number, k = 1, turn = 0): void => { x.fillStyle = c; x.beginPath(); x.ellipse(u, v, r, r * k, turn, 0, 7); x.fill(); };
export const poly = (x: Ctx, c: string, p: readonly number[]): void => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i]!, p[i + 1]!); x.closePath(); x.fill(); };
export const box = (x: Ctx, c: string, u: number, v: number, w: number, h: number, r: number | number[] = 0): void => { x.fillStyle = c; x.beginPath(); x.roundRect(u, v, w, h, r); x.fill(); };
export const line = (x: Ctx, c: string, w: number, p: readonly P2[]): void => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v))); x.stroke(); };
export const shape = (x: Ctx, d: string, c: string | CanvasGradient | null, line = '', w = 0): void => { const p = new Path2D(d); if (c) { x.fillStyle = c; x.fill(p); } if (line) { x.strokeStyle = line; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(p); } };
export function word(x: Ctx, t: string, u: number, v: number, s: number, c = '#5f3a34', turn = 0): void { x.save(); x.translate(u, v); x.rotate(turn); x.font = `800 ${s}px Nunito, ui-rounded, 'Trebuchet MS', sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, 0, 0); x.restore(); }
/** Warm paper with a soft edge. */
export function paper(x: Ctx, w: number, h: number, c = '#fdf3df'): void { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { x.globalAlpha = 0.035; x.fillStyle = i % 2 ? '#c9a06a' : '#ffffff'; x.beginPath(); x.arc(rnd(i) * w, rnd(i + 200) * h, 8 + rnd(i + 90) * 60, 0, 7); x.fill(); } x.globalAlpha = 1; }
export const ease = (k: number): number => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
/** Back again after going a little too far. */
export const spring = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);

const VERT = 'varying vec2 u; varying vec3 n; void main(){ u=uv; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }';
/** Printed paper: the canvas as it was painted, a little warmer in the evening. `cut` follows the picture's own outline. */
export function print(g: Play, map: THREE.Texture, o: { cut?: boolean; both?: boolean } = {}): THREE.ShaderMaterial { return g.keep(new THREE.ShaderMaterial({ side: o.both ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.cut, vertexShader: VERT, fragmentShader: `varying vec2 u; varying vec3 n; uniform sampler2D map; uniform float uNight,shade; void main(){ vec4 t=texture2D(map,u); ${o.cut ? 'if(t.a<.35) discard;' : ''} float l=.90+.12*clamp(n.y*.8+n.z*.6,0.,1.); gl_FragColor=vec4(t.rgb*l*shade*mix(vec3(1.),vec3(.99,.90,.76),uNight),1.); }`, uniforms: { map: { value: map }, uNight: L.uNight, shade: { value: 1 } } })); }

/** A canvas that is also a picture in the room. */
export class Sheet {
  readonly c = document.createElement('canvas'); readonly x: Ctx; readonly tex: THREE.CanvasTexture; readonly mesh: THREE.Mesh;
  constructor(g: Play, readonly w: number, readonly h: number, wide: number, to: THREE.Object3D | undefined, o: { cut?: boolean; both?: boolean } = {}) { this.c.width = w; this.c.height = h; this.x = this.c.getContext('2d')!; this.tex = g.keep(new THREE.CanvasTexture(this.c)); this.tex.anisotropy = 4; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; this.mesh = g.add(new THREE.Mesh(new THREE.PlaneGeometry(wide, wide * h / w), print(g, this.tex, o)), to); }
  done(): void { this.tex.needsUpdate = true; }
  /** Where a finger touches the paper, in its own dots; also outside its edge. */
  at(w: World, t: { x: number; y: number }): P2 | null { const { width, height } = (this.mesh.geometry as THREE.PlaneGeometry).parameters; const m = this.mesh.matrixWorld; const o = new THREE.Vector3().setFromMatrixPosition(m); const n = new THREE.Vector3().setFromMatrixColumn(m, 2).normalize(); const q = w.aim(t as never).ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, o), new THREE.Vector3()); if (!q) return null; this.mesh.worldToLocal(q); return [(q.x / width + 0.5) * this.w, (0.5 - q.y / height) * this.h]; }
  /** A spot on the paper as a point in the room. */
  spot(u: number, v: number): THREE.Vector3 { const { width, height } = (this.mesh.geometry as THREE.PlaneGeometry).parameters; return this.mesh.localToWorld(new THREE.Vector3((u / this.w - 0.5) * width, (0.5 - v / this.h) * height, 0.002)); }
}
/** Little helpers of the picture books: a note, near enough, a sky, a cloud, a pine. */
export const note = (n: number, l = 0.7, v = 0.05): void => tone([523, 587, 659, 784, 880, 1047, 1175, 1319, 1568][n % 9]!, [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568][n % 9]!, l, v);
export const near = (q: P2, u: number, v: number, r: number): boolean => Math.hypot(q[0] - u, q[1] - v) < r;
export const grad = (x: Ctx, a: string, b: string, y0 = 0, y1 = 800): void => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, y0, 1200, y1 - y0); };
export const cloud = (x: Ctx, u: number, v: number, s: number, c = '#ffffff'): void => { for (const [a, b, r] of [[-0.9, 0.1, 0.5], [-0.3, -0.2, 0.7], [0.4, -0.1, 0.62], [1, 0.12, 0.44], [0, 0.2, 0.6]] as const) dot(x, c, u + a * s, v + b * s, r * s, 0.8); };
export const pine = (x: Ctx, u: number, v: number, s: number, c: string): void => { box(x, '#7b4b36', u - s * 0.07, v - s * 0.3, s * 0.14, s * 0.3); for (let i = 0; i < 3; i++) poly(x, c, [u - s * (0.42 - i * 0.09), v - s * (0.22 + i * 0.3), u, v - s * (0.75 + i * 0.3), u + s * (0.42 - i * 0.09), v - s * (0.22 + i * 0.3)]); };
