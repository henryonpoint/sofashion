import * as THREE from 'three';
import { world as light } from '../../../view/material';
import type { Play } from '../../play';

/** Glowing signs. Pictures first, and a few short words that are certainly right, painted as strokes of our own, because fonts differ from phone to phone. */
type Ink = CanvasRenderingContext2D;
/** Each word sign as lines in a square of 100. Numbers in a row are points; a `Q` starts a bend (bend point, end point). */
export const GLYPHS: Record<string, string[]> = {
  // tea
  '茶': ['M8 19H92', 'M33 6V31', 'M67 6V31', 'M50 29Q34 50 7 60', 'M50 29Q66 50 93 60', 'M24 63H76', 'M50 47V97', 'M34 70Q30 80 17 88', 'M66 70Q70 80 83 88'],
  // flower
  '花': ['M7 19H93', 'M33 6V32', 'M67 6V32', 'M36 34Q28 54 8 68', 'M26 54V97', 'M86 44Q74 56 52 64', 'M52 36V80Q52 92 64 92H80Q92 92 92 76'],
  // noodles
  '麺': ['M7 11H47', 'M11 23H43', 'M4 35H50', 'M27 3V35', 'M22 36Q16 50 4 60', 'M20 46H42Q36 70 6 88', 'M15 58Q34 86 58 90L97 93', 'M52 12H97', 'M74 12L69 25', 'M55 26V78', 'M55 26H94V78', 'M55 77H94', 'M68 26V77', 'M81 26V77', 'M68 43H81', 'M68 60H81'],
  // night, market
  '夜': ['M50 4V18', 'M7 19H93', 'M31 22Q24 44 6 60', 'M21 44V97', 'M57 26Q50 46 36 60', 'M53 38H82Q74 74 36 96', 'M54 53L64 64', 'M48 58Q62 84 94 95'],
  '市': ['M50 3V19', 'M7 21H93', 'M20 40V82', 'M20 40H80V72Q80 82 66 80', 'M50 21V97'],
  // café
  '카': ['M9 18H49Q48 62 10 90', 'M10 50H46', 'M70 4V97', 'M70 47H93'],
  '페': ['M5 20H56', 'M20 20V76', 'M41 20V76', 'M4 77Q32 77 58 72', 'M53 46H70', 'M70 9V91', 'M88 4V97'],
  // dumplings
  '만': ['M9 12H50V50H9Z', 'M72 4V68', 'M72 33H94', 'M22 66V92H86'],
  '두': ['M80 11H22V44H81', 'M5 62H95', 'M50 62V98'],
};
/** Little pictures, also in a square of 100: [color, path, filled]. */
const PICS: Record<string, [string, string, boolean?][]> = {
  cup: [['#fff6e4', 'M20 40H72V58Q72 84 46 84Q20 84 20 58Z', true], ['#fff6e4', 'M72 46Q90 44 88 58Q86 70 70 68'], ['#ffd9a0', 'M34 30Q28 22 34 12M50 30Q44 22 50 12']],
  bowl: [['#fff6e4', 'M10 48H90Q88 86 50 86Q12 86 10 48Z', true], ['#ffd45e', 'M22 42Q28 24 36 42Q42 24 50 42Q56 24 64 42Q70 24 78 42'], ['#ff5a6e', 'M16 60H84'], ['#fff6e4', 'M58 30L92 12M62 36L96 20']],
  bubble: [['#ffe1c2', 'M24 28H76L68 92H32Z', true], ['#fff6e4', 'M18 28H82'], ['#ff8fb8', 'M54 26L62 4'], ['#6b3f2e', 'M38 80h.1M50 84h.1M61 80h.1M44 70h.1M56 70h.1']],
  dumpling: [['#fff3dc', 'M10 66Q12 26 50 24Q88 26 90 66Q50 84 10 66Z', true], ['#e8b98a', 'M50 26Q48 40 40 50M50 26Q54 40 62 50M50 26Q30 34 24 52M50 26Q70 34 76 52'], ['#ffd9a0', 'M34 14Q30 8 34 2M64 14Q60 8 64 2']],
  flower: [['#ff8fc0', 'M50 48Q34 22 50 8Q66 22 50 48Q78 32 90 48Q78 66 50 50Q70 76 58 92Q40 86 50 52Q30 78 14 70Q14 50 48 50Q20 48 14 30Q32 20 50 48Z', true], ['#ffe07a', 'M50 49h.1']],
  note: [['#8ff0ff', 'M36 78V20L80 10V68'], ['#8ff0ff', 'M36 78a12 10 0 1 1-.1-1ZM80 68a12 10 0 1 1-.1-1Z', true]],
  star: [['#ffe07a', 'M50 8L62 38L94 40L69 60L78 92L50 74L22 92L31 60L6 40L38 38Z', true]],
  moon: [['#ffe9a8', 'M62 10A42 42 0 1 0 90 66A34 34 0 1 1 62 10Z', true]],
  cat: [['#ffd1e6', 'M18 46L20 14L42 28H58L80 14L82 46Q88 86 50 88Q12 86 18 46Z', true], ['#7a3f78', 'M36 50v6M64 50v6M44 66Q50 72 56 66'], ['#8ff0ff', 'M14 54Q12 10 50 8Q88 10 86 54']],
  heart: [['#ff6fa6', 'M50 88Q8 58 12 32Q18 10 38 16Q48 20 50 32Q52 20 62 16Q82 10 88 32Q92 58 50 88Z', true]],
  mask: [['#fff1f4', 'M50 8Q84 10 82 46Q80 84 50 92Q20 84 18 46Q16 10 50 8Z', true], ['#ff8fb8', 'M30 44Q37 36 44 44M56 44Q63 36 70 44M40 68Q50 78 60 68']],
  claw: [['#ffe07a', 'M50 4V30M50 30Q18 40 26 74L38 82M50 30Q82 40 74 74L62 82M50 30V60']],
  dress: [['#ffc6e0', 'M38 10L44 22Q50 28 56 22L62 10L70 26L62 44L82 90H18L38 44L30 26Z', true]],
  book: [['#fff6e4', 'M50 24Q30 10 8 20V78Q30 68 50 82Q70 68 92 78V20Q70 10 50 24Z', true], ['#c98a5e', 'M50 24V82M20 36Q30 32 40 38M20 50Q30 46 40 52M60 38Q70 32 80 36M60 52Q70 46 80 50']],
};
interface Look { back: string; back2?: string; ink: string; edge?: string; list: string[]; /** Light tubes on a dark board; else dark ink on a lit one. */ tube?: boolean; round?: boolean }
/** Every sign there is: how it looks and what is on it, from the top down. */
export const LOOKS: Record<string, Look & { w: number; h: number }> = {
  tea: { w: 128, h: 352, back: '#0f4a43', back2: '#0a2f38', ink: '#8dffcf', edge: '#4be3b0', tube: true, list: ['茶', 'cup'] },
  noodles: { w: 128, h: 352, back: '#fff2d8', back2: '#ffd9a0', ink: '#d3263c', edge: '#e23d4c', list: ['麺', 'bowl'] },
  market: { w: 128, h: 448, back: '#3a1450', back2: '#220d3c', ink: '#ff8fd0', edge: '#ff5fb4', tube: true, list: ['夜', '市', 'star'] },
  cafe: { w: 128, h: 448, back: '#ffd968', back2: '#ffb74c', ink: '#5a2c3a', edge: '#fff2c4', list: ['카', '페', 'cup'] },
  flower: { w: 128, h: 352, back: '#5a1446', back2: '#380f3a', ink: '#ffb3dd', edge: '#ff7fc4', tube: true, list: ['花', 'flower'] },
  dumplings: { w: 128, h: 448, back: '#d8343f', back2: '#a81f3c', ink: '#fff0cf', edge: '#ffd27a', list: ['만', '두', 'dumpling'] },
  music: { w: 128, h: 448, back: '#14235c', back2: '#0d1640', ink: '#8ff0ff', edge: '#58d6ff', tube: true, list: ['note', 'cat', 'star'] },
  sweet: { w: 128, h: 352, back: '#7fe3d8', back2: '#43b9c4', ink: '#fff', edge: '#e4fffa', list: ['bubble', 'heart'] },
  books: { w: 128, h: 352, back: '#294b8f', back2: '#1b2f6b', ink: '#fff', edge: '#a8c9ff', list: ['book', 'moon'] },
  bubble: { w: 176, h: 176, back: '#ff9ec6', back2: '#ff74ab', ink: '#fff', edge: '#fff0f7', list: ['bubble'], round: true },
  cat: { w: 176, h: 176, back: '#5b2f96', back2: '#3a1c70', ink: '#fff', edge: '#d29bff', list: ['cat'], round: true, tube: true },
  moon: { w: 176, h: 176, back: '#1a2768', back2: '#10184a', ink: '#fff', edge: '#8fb8ff', list: ['moon'], round: true, tube: true },
  heart: { w: 176, h: 176, back: '#fff0f5', back2: '#ffc9de', ink: '#fff', edge: '#ff8fbd', list: ['heart'], round: true },
  cup: { w: 176, h: 176, back: '#2f7d6b', back2: '#1c5a58', ink: '#fff', edge: '#aef5d4', list: ['cup'], round: true },
  star: { w: 176, h: 176, back: '#ff7a5c', back2: '#e8475f', ink: '#fff', edge: '#ffe0a8', list: ['star'], round: true },
  mask: { w: 208, h: 208, back: '#ffb9d3', back2: '#ff8fba', ink: '#fff', edge: '#fff', list: ['mask'], round: true },
  claw: { w: 208, h: 208, back: '#4a2a9c', back2: '#2f1a74', ink: '#fff', edge: '#8ff0ff', list: ['claw'], round: true, tube: true },
  dress: { w: 208, h: 208, back: '#8a2f5e', back2: '#5e1f4c', ink: '#fff', edge: '#ffd7a0', list: ['dress'], round: true },
};
function stroke(x: Ink, d: string, k: number, wide: number, col: string, fill: boolean, tube: boolean): void {
  const p = new Path2D(d); x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = wide / k;
  if (tube) { x.shadowColor = col; x.shadowBlur = 11; x.strokeStyle = col; x.fillStyle = col; if (fill) { x.globalAlpha = 0.28; x.fill(p); x.globalAlpha = 1; } x.stroke(p); x.shadowBlur = 0; x.strokeStyle = '#ffffff'; x.globalAlpha = 0.75; x.lineWidth = wide / k * 0.36; x.stroke(p); x.globalAlpha = 1; } else { x.strokeStyle = col; x.fillStyle = col; if (fill) x.fill(p); else x.stroke(p); }
}
/** One sign, in the box (0, 0, w, h). */
export function paintSign(x: Ink, l: Look & { w: number; h: number }): void {
  const { w, h } = l; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, l.back); g.addColorStop(1, l.back2 ?? l.back); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = l.round ? 40 : 16;
  x.strokeStyle = l.edge ?? l.ink; x.lineWidth = 6; if (l.tube) { x.shadowColor = l.edge ?? l.ink; x.shadowBlur = 12; } x.beginPath(); x.roundRect(9, 9, w - 18, h - 18, r); x.stroke(); x.shadowBlur = 0;
  const box = (h - 28) / l.list.length; const s = Math.min(w - 34, box - 14); l.list.forEach((n, i) => { x.save(); x.translate((w - s) / 2, 14 + box * i + (box - s) / 2); x.scale(s / 100, s / 100); const G = GLYPHS[n]; if (G) for (const d of G) stroke(x, d, s / 100, n === '麺' ? 6 : 8.4, l.ink, false, !!l.tube); else for (const [c, d, f] of PICS[n]!) stroke(x, d, s / 100, d.includes('h.1') ? 12 : 5.5, c, !!f, !!l.tube); x.restore(); });
}

const vert = 'attribute vec3 k; varying vec2 v; varying vec3 q; varying float z; void main(){ v=uv; q=k; vec4 w=modelMatrix*vec4(position,1.); z=w.z; gl_Position=projectionMatrix*viewMatrix*w; }';
const frag = 'uniform sampler2D m; uniform vec3 uAmbient,uHazeCol,uHaze; uniform float uNight,uTime; varying vec2 v; varying vec3 q; varying float z; void main(){ vec3 c=q.x<0.?vec3(-q.x,q.y,q.z):texture2D(m,v).rgb; vec3 day=c*mix(uAmbient,vec3(1.),q.x<0.?0.:.55); vec3 lit=c*(1.12+.07*sin(uTime*.8+q.y))+.03; c=q.x<0.?day:mix(day,lit,uNight); gl_FragColor=vec4(mix(c,uHazeCol,smoothstep(0.,1.,(-z-uHaze.x)/uHaze.y)*uHaze.z*.6),1.); }';
export interface Sign { of: string; at: [number, number, number]; /** How tall, in metres. */ h: number; /** Turn in degrees. */ ry?: number }
/** All signs of the street in one draw. */
export class Signs {
  readonly o: THREE.Mesh;
  constructor(g: Play, list: Sign[]) {
    // Pack what is used next to each other.
    const used = [...new Set(list.map((s) => s.of))]; const W = 1024; let px = 0; let py = 0; let row = 0; const at = new Map<string, [number, number]>(); for (const n of used.sort((a, b) => LOOKS[b]!.h - LOOKS[a]!.h)) { const l = LOOKS[n]!; if (px + l.w > W) { px = 0; py += row + 4; row = 0; } at.set(n, [px, py]); px += l.w + 4; row = Math.max(row, l.h); } const H = 1024;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; for (const [n, [a, b]] of at) { x.save(); x.translate(a, b); x.beginPath(); x.rect(0, 0, LOOKS[n]!.w, LOOKS[n]!.h); x.clip(); paintSign(x, LOOKS[n]!); x.restore(); }
    const t = g.keep(new THREE.CanvasTexture(c)); t.anisotropy = 8; const P: number[] = []; const U: number[] = []; const K: number[] = []; const v = new THREE.Vector3(); const m = new THREE.Matrix4(); const D = 0.13;
    const quad = (q: number[][], uv: number[][], k: number[]): void => { for (const i of [0, 1, 2, 0, 2, 3]) { v.set(q[i]![0]!, q[i]![1]!, q[i]![2]!).applyMatrix4(m); P.push(v.x, v.y, v.z); U.push(uv[i]![0]!, uv[i]![1]!); K.push(...k); } };
    list.forEach((s, i) => {
      const l = LOOKS[s.of]!; const [a, b] = at.get(s.of)!; const h = s.h; const w = h * l.w / l.h / 2; m.makeRotationY((s.ry ?? 0) * Math.PI / 180).setPosition(...s.at); const [u0, u1, v0, v1] = [(a + 1) / W, (a + l.w - 1) / W, 1 - (b + l.h - 1) / H, 1 - (b + 1) / H]; const e = new THREE.Color(l.edge ?? l.ink); const side = [-e.r * 0.6 - 0.001, e.g * 0.6, e.b * 0.6];
      quad([[-w, 0, D], [w, 0, D], [w, h, D], [-w, h, D]], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [1, i * 1.7, 0]);
      const no = [[0, 0], [0, 0], [0, 0], [0, 0]]; quad([[w, 0, D], [w, 0, -D], [w, h, -D], [w, h, D]], no, side); quad([[-w, 0, -D], [-w, 0, D], [-w, h, D], [-w, h, -D]], no, side); quad([[-w, 0, -D], [w, 0, -D], [w, 0, D], [-w, 0, D]], no, side); quad([[-w, h, D], [w, h, D], [w, h, -D], [-w, h, -D]], no, side);
    });
    const geo = g.keep(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('k', new THREE.Float32BufferAttribute(K, 3)); const { uAmbient, uHazeCol, uHaze, uNight, uTime } = light;
    this.o = g.add(new THREE.Mesh(geo, g.keep(new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { m: { value: t }, uAmbient, uHazeCol, uHaze, uNight, uTime } })))); this.o.frustumCulled = false;
  }
}
