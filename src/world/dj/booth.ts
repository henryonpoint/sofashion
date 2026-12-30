import * as THREE from 'three';
import type { Part } from '../../game/types';
import type { Pulse } from '../../game/club';
import { calm } from '../../view/calm';
import { buildProp } from '../../view/build';
import { B, C, O, S, T } from '../rides/kit';

/** Where everything stands: the middle of the desk is the booth's own middle, y 0 is the stage, she faces +z. */
export const DESK = { w: 2.4, d: 0.7, top: 1, /** She stands on a step behind it. */ step: 0.25, z: -0.51, deck: 0.63, r: 0.232, platter: 1.066 } as const;
const NIGHT = '#2b2350'; const PLUM = '#3a2f6b'; const STEEL = '#cfcbe6'; const PALE = '#f4f0ff'; const GOLD = '#ffd27a';

const deckParts = (x: number, s: 1 | -1): Part[] => [
  B(0.7, 0.05, 0.56, x, DESK.top, 0.03, PALE, { r: 0.022 }), B(0.66, 0.008, 0.52, x, DESK.top + 0.048, 0.03, '#ded6f7', { r: 0.004 }), C(0.247, 0.012, x, DESK.top + 0.052, -0.005, '#241c44', 36),
  // The arm that reads the record, and its little weight.
  C(0.036, 0.05, x + 0.285, DESK.top + 0.05, 0.225, STEEL, 16), T(0.0085, [[x + 0.285, DESK.top + 0.108, 0.27], [x + 0.285, DESK.top + 0.108, 0.13], [x + 0.255, DESK.top + 0.1, 0.02], [x + 0.18, DESK.top + 0.086, -0.06]], STEEL, 10), C(0.02, 0.035, x + 0.285, DESK.top + 0.108, 0.262, GOLD, 12, { e: [90, 0, 0] }), B(0.03, 0.014, 0.05, x + 0.171, DESK.top + 0.078, -0.072, '#ff6fae', { r: 0.005, e: [0, 48, 0] }),
  // Start button and speed slider.
  C(0.03, 0.012, x - 0.29, DESK.top + 0.052, -0.19, '#7fe0c8', 16, { g: 'glow' }), B(0.024, 0.006, 0.17, x + 0.3, DESK.top + 0.053, -0.12, '#241c44', { r: 0.003 }), B(0.04, 0.018, 0.022, x + 0.3, DESK.top + 0.056, -0.11, s > 0 ? '#6fd2ff' : '#ff8fc0', { r: 0.006 }),
];
const PARTS: Part[] = [
  // The desk: a slab with rounded ends over a body that the lights of the front hang on, and a step for her behind it.
  B(DESK.w, 0.06, DESK.d, 0, DESK.top - 0.06, 0, NIGHT, { r: 0.028 }), B(DESK.w - 0.02, 0.014, DESK.d - 0.02, 0, DESK.top - 0.075, 0, GOLD, { r: 0.006 }), B(2.2, 0.86, 0.5, 0, 0.06, -0.04, PLUM, { r: 0.05 }), B(2.26, 0.07, 0.6, 0, 0, 0, '#1f1840', { r: 0.02 }),
  B(1.9, DESK.step, 0.62, 0, 0, -0.63, '#4a3d86', { r: 0.03 }), B(1.84, 0.012, 0.56, 0, DESK.step - 0.004, -0.63, '#8d7ad0', { r: 0.005 }), B(1.86, 0.02, 0.012, 0, DESK.step - 0.05, -0.942, '#ff9ad0', { g: 'glow', r: 0 }),
  // Shelves full of records on her side.
  ...Array.from({ length: 26 }, (_, i): Part => B(0.026, 0.27, 0.27, -0.82 + i * 0.034 + (i > 12 ? 0.79 : 0), 0.32, -0.19, ['#ff8fc0', '#ffd27a', '#7fe0c8', '#6fd2ff', '#b79cff', '#ff9d7a', '#fff3dc'][(i * 5) % 7]!, { r: 0, e: [0, 0, i % 5 === 3 ? -5 : 0] })),
  ...deckParts(-DESK.deck, -1), ...deckParts(DESK.deck, 1),
  // The mixer between them.
  B(0.48, 0.062, 0.58, 0, DESK.top, 0.02, '#352b63', { r: 0.022 }), B(0.44, 0.008, 0.54, 0, DESK.top + 0.06, 0.02, '#443880', { r: 0.004 }), B(0.3, 0.005, 0.022, 0, DESK.top + 0.067, -0.19, '#1c1538', { r: 0 }),
  ...[-0.15, -0.05, 0.05, 0.15].flatMap((x, i): Part[] => [C(0.019, 0.022, x, DESK.top + 0.066, 0.23, ['#ff8fc0', '#ffd27a', '#7fe0c8', '#6fd2ff'][i]!, 12), C(0.019, 0.022, x, DESK.top + 0.066, 0.165, PALE, 12), B(0.008, 0.004, 0.14, x, DESK.top + 0.067, 0.045, '#1c1538', { r: 0 }), B(0.03, 0.016, 0.02, x, DESK.top + 0.068, 0.02 + (i % 2) * 0.05, PALE, { r: 0.005 })]),
  // Eight pads in front of her.
  ...Array.from({ length: 8 }, (_, i): Part => B(0.046, 0.01, 0.046, -0.175 + (i % 4) * 0.055 + (i % 4 > 1 ? 0.02 : 0) + 0.082 - 0.082, DESK.top + 0.066, -0.075 - Math.floor(i / 4) * 0.055, ['#ff8fc0', '#ffd27a', '#7fe0c8', '#6fd2ff', '#b79cff', '#ff9d7a', '#fff3dc', '#ff6f9f'][i]!, { g: 'glow', r: 0.008 })),
  // A lamp on a bent neck at each end, and a glass of something fruity on a coaster.
  T(0.01, [[-1.14, DESK.top, 0.27], [-1.14, DESK.top + 0.22, 0.29], [-1.08, DESK.top + 0.31, 0.22], [-1.0, DESK.top + 0.3, 0.14]], GOLD, 10), S(0.04, 0.03, 0.04, -0.985, DESK.top + 0.265, 0.125, '#fff0c0', 12, { g: 'glow' }),
  C(0.05, 0.006, 1.1, DESK.top, 0.22, '#7fe0c8', 20), C(0.033, 0.12, 1.1, DESK.top + 0.006, 0.22, '#ffb35c', 16, { d: [0.026, 0.12, 0.036] }), O(0.022, 0.008, 1.135, DESK.top + 0.135, 0.22, '#ffd84a', 14), T(0.005, [[1.09, DESK.top + 0.02, 0.22], [1.075, DESK.top + 0.2, 0.2]], '#ff6fae', 0),
];

/** The front that people see: folded like a cut stone, with light that glides through it. One draw. */
function front(): THREE.BufferGeometry {
  const pos: number[] = []; const uv: number[] = []; const id: number[] = []; const X = [-1.19, -0.86, -0.5, -0.17, 0.17, 0.5, 0.86, 1.19]; const Z = [-0.12, 0.27, 0.35, 0.44, 0.44, 0.35, 0.27, -0.12]; const y0 = 0.05; const y1 = 0.915; let n = 0;
  const v = (i: number, up: number): void => { pos.push(X[i]! * (up ? 1 : 0.93), up === 1 ? y1 : up === 0.5 ? 0.5 : y0, Z[i]! + (up === 0.5 ? 0.045 : up ? -0.02 : -0.05)); uv.push(X[i]!, up); id.push(n); };
  for (let i = 0; i < 7; i++) for (const [a, b] of [[0, 0.5], [0.5, 1]] as const) { if ((i + (a ? 1 : 0)) % 2) { v(i, a); v(i + 1, a); v(i + 1, b); n++; v(i, a); v(i + 1, b); v(i, b); n++; } else { v(i, a); v(i + 1, a); v(i, b); n++; v(i + 1, a); v(i + 1, b); v(i, b); n++; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('facet', new THREE.Float32BufferAttribute(id, 1)); g.computeVertexNormals(); return g;
}
const VERT = 'attribute float facet; varying vec2 u; varying float f; varying vec3 n; void main(){ u=uv; f=facet; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
// Each facet leans towards one of the song's three colors and drifts slowly to the next: nothing here ever jumps.
const FRAG = `uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform float t; uniform float k; varying vec2 u; varying float f; varying vec3 n;
void main(){ float w=fract(f*.381+t*.05); vec3 col=w<.333?mix(a,b,w*3.):w<.667?mix(b,c,w*3.-1.):mix(c,a,w*3.-2.); float e=.30+.30*(.5+.5*sin(f*1.7+t*.6+u.x*2.))+k*.22; col*=e*(.75+.35*n.y+.3*abs(n.x));
 // The sign of the club: a cut stone with three facets, and a soft wreath of all colors around it.
 vec2 p=vec2(u.x,(u.y-.47)*.86); vec2 q=abs(p); float d=(q.x/.17+q.y/.27-1.)*.144; float ang=atan(p.y,p.x); vec3 r=.55+.45*cos(ang*2.+t*.12+vec3(0.,2.1,4.2)); col=mix(col,r,(.5+.2*k)*exp(-max(d,0.)*7.)*(.55+.45*sin(ang*12.)*sin(ang*12.)));
 vec3 st=mix(r,vec3(1.),.35)*(p.x<-p.y*.2-.02?.85:p.x<p.y*.35+.05?1.05:.65)*(p.y>.07?1.:.86); col=mix(col,st,smoothstep(.004,-.004,d)); col=mix(col,vec3(1.,.98,.95),smoothstep(.009,.003,abs(d)));
 gl_FragColor=vec4(col,1.); }`;

/** Her desk: two decks, a mixer and a front of slow light. It is an ordinary group; call `step` every frame. */
export class Booth extends THREE.Group {
  /** Records, left and right: turn them by hand or let them play. */
  readonly discs: [THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>, THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>]; private fader: THREE.Mesh; private body = buildProp({ parts: PARTS }); private glow: THREE.ShaderMaterial; private lit: THREE.Mesh; private k = 0; private t = 0;
  /** Turns a second of each record; 0.556 is as fast as records turn. */ spin: [number, number] = [0.556, 0.556]; /** -1 all left, 1 all right. */ fade = 0;
  constructor() {
    super(); this.name = 'booth'; this.add(this.body);
    this.glow = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { a: { value: new THREE.Color('#ff7ac0') }, b: { value: new THREE.Color('#7a6bff') }, c: { value: new THREE.Color('#5ad6ff') }, t: { value: 0 }, k: { value: 0 } } }); this.lit = new THREE.Mesh(front(), this.glow); this.add(this.lit);
    const disc = new THREE.CylinderGeometry(DESK.r, DESK.r, 0.01, 40).toNonIndexed(); this.discs = [-1, 1].map((s) => { const m = new THREE.Mesh(s < 0 ? disc : disc.clone(), new THREE.MeshBasicMaterial({ map: plain(s < 0 ? '#ff8fc0' : '#6fd2ff') })); m.position.set(s * DESK.deck, DESK.platter + 0.002, -0.005); this.add(m); return m; }) as Booth['discs'];
    this.fader = buildProp({ parts: [B(0.03, 0.03, 0.05, 0, 0, 0, GOLD, { r: 0.008 })] }).children[0] as THREE.Mesh; this.fader.position.set(0, DESK.top + 0.066, -0.19); this.add(this.fader);
  }
  /** The picture on a record; the booth throws away the one before. */
  record(side: 0 | 1, tex: THREE.Texture): void { const m = this.discs[side].material; if (m.map !== tex) { m.map?.dispose(); m.map = tex; } }
  step(dt: number, p: Pulse): void {
    const u = this.glow.uniforms; const s = 1 - Math.exp(-dt * 1.6); (['a', 'b', 'c'] as const).forEach((n, i) => (u[n]!.value as THREE.Color).lerp(tmp.set(p.cols[i]!), s)); this.t += dt * (calm() ? 0.25 : 1); u.t!.value = this.t;
    // The whole front breathes once every two beats at the most, and softly.
    const want = calm() ? 0.3 : 0.25 + p.energy * 0.35 + 0.3 * p.energy * (0.5 + 0.5 * Math.cos(p.beat * Math.PI)); this.k += (want - this.k) * (1 - Math.exp(-dt * 5)); u.k!.value = this.k;
    this.discs.forEach((d, i) => { d.rotation.y -= this.spin[i]! * dt * Math.PI * 2; }); this.fader.position.x += (this.fade * 0.13 - this.fader.position.x) * (1 - Math.exp(-dt * 16));
  }
  dispose(): void { this.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); this.glow.dispose(); for (const d of this.discs) { d.material.map?.dispose(); d.material.dispose(); } this.removeFromParent(); }
}
const tmp = new THREE.Color();
/** A black record with a plain label, until a real one is put on. */
function plain(col: string): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!; x.fillStyle = '#1d1733'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#3a3160'; for (let r = 56; r < 126; r += 5) { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); } x.fillStyle = col; x.beginPath(); x.arc(128, 128, 48, 0, 7); x.fill(); x.fillStyle = '#fff8'; x.fillRect(124, 84, 8, 30); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Put it on the stage at the middle of the desk (x 0, z -1.5, on top of the stage), add it to the room, call `step(dt, sound.pulse())` every frame and `dispose()` when she leaves. */
export const buildBooth = (): Booth => new Booth();
