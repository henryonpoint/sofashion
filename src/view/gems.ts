import * as THREE from 'three';
import { CUTS, METALS, STONES, type Jewel } from '../game/keepsakes';
import type { Part } from '../game/types';
import { buildProp } from './build';
import { world } from './material';
import { outline } from './shapes';

/** One cut stone: which cut, how big, where, turned about y in degrees, and its color. */
export interface Gem { cut: number; r: number; p: [number, number, number]; ry?: number; c: string }
/** The outline of a cut, one across. */
export function cutLine(cut: number): THREE.Vector2[] {
  const name = CUTS[cut]; if (name === 'heart' || name === 'star') { const q = outline(name).getPoints(name === 'heart' ? 5 : 1); return q.slice(0, q[0]!.distanceTo(q.at(-1)!) < 0.01 ? -1 : undefined).reverse().map((v) => v.multiplyScalar(2.1)); }
  if (name === 'square') return [[1, 0.6], [0.6, 1], [-0.6, 1], [-1, 0.6], [-1, -0.6], [-0.6, -1], [0.6, -1], [1, -0.6]].map(([x, y]) => new THREE.Vector2(x! * 0.86, y! * 0.98));
  return Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const up = Math.sin(a); return name === 'drop' ? new THREE.Vector2(Math.cos(a) * 0.82 * (up > 0 ? 1 - up * 0.45 : 1), up > 0 ? up * 1.35 : up * 0.85) : new THREE.Vector2(Math.cos(a), up); });
}
const mat = new THREE.ShaderMaterial({
  uniforms: { uTime: world.uTime, uNight: world.uNight },
  vertexShader: 'attribute vec3 aCol; attribute float aCut; varying vec3 vC; varying float vK; varying vec3 vN; varying vec3 vP; void main(){ vC=aCol; vK=aCut; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  // Every facet catches the light on its own as it turns.
  fragmentShader: `uniform float uTime, uNight; varying vec3 vC; varying float vK; varying vec3 vN; varying vec3 vP;
void main(){ vec3 v=normalize(cameraPosition-vP); vec3 n=normalize(vN); vec3 r=reflect(-v,n); float a=fract(dot(r,vec3(1.9,1.3,1.1))+vK*3.7); float t=abs(a-.5)*2.; float up=n.y*.5+.5;
vec3 c=mix(vC*.62,vC,smoothstep(.1,.6,t)); c=mix(c,vC+.35,smoothstep(.62,.8,t)*.75); c+=vec3(1.)*pow(max(0.,sin(vK*40.+dot(r,vec3(7.,5.,6.))+uTime*.7)),18.)*.85; c+=vC*.12*up+.05; c+=(vC-.5)*uNight*.1; gl_FragColor=vec4(min(c,1.),1.); }`,
});
/** Many stones as one shape. */
export function gemMesh(list: readonly Gem[]): THREE.Mesh {
  const P: number[] = []; const N: number[] = []; const C: number[] = []; const K: number[] = []; const a = new THREE.Vector3(); const b = new THREE.Vector3(); const col = new THREE.Color(); const up = new THREE.Vector3(0, 1, 0);
  list.forEach((g, gi) => {
    const line = cutLine(g.cut); const n = line.length; col.set(g.c); const lines = [[0.6, 0.34], [1, 0.08], [0.97, -0.06], [0, -0.62]].map(([k, z]) => line.map((q) => new THREE.Vector3(q.x * k!, q.y * k!, z)));
    const tri = (x: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3, k: number): void => { const q = [x, y, z].map((v) => v.clone().multiplyScalar(g.r).applyAxisAngle(up, (g.ry ?? 0) * Math.PI / 180)); const m = a.subVectors(q[1]!, q[0]!).cross(b.subVectors(q[2]!, q[0]!)); if (m.lengthSq() < 1e-14) return; m.normalize(); for (const v of q) { P.push(v.x + g.p[0], v.y + g.p[1], v.z + g.p[2]); N.push(m.x, m.y, m.z); C.push(col.r, col.g, col.b); K.push((k * 0.37 + gi * 0.13) % 1); } };
    const mid = new THREE.Vector3(0, 0, 0.34); for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(mid, lines[0]![i]!, lines[0]![j]!, i + 0.2); for (let l = 0; l < 3; l++) { const [p, q, r, s] = [lines[l]![i]!, lines[l]![j]!, lines[l + 1]![i]!, lines[l + 1]![j]!]; tri(p, r, s, i * 2 + l * 7); tri(p, s, q, i * 2 + 1 + l * 7); } }
  });
  const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', N, 3], ['aCol', C, 3], ['aCut', K, 1]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); return new THREE.Mesh(g, mat);
}

const D = Math.PI / 180;
/** How far the velvet bust reaches at a height. */
const bust = (y: number): number => (y < 0.12 ? 0.15 : y < 0.34 ? 0.15 - ((y - 0.12) / 0.22) ** 1.3 * 0.085 : 0.065);
/** What it is made of, standing on y = 0, about 0.4 high, and what it rests on. */
export function jewelParts(j: Jewel): { metal: Part[]; gems: Gem[]; rest: Part[] } {
  const m = METALS[j.metal]!.c; const c = STONES[j.stone]!.c; const metal: Part[] = []; const gems: Gem[] = []; const rest: Part[] = []; const small = j.stone ? '#e6f8ff' : c; const M = (q: Omit<Part, 'c'>): void => { metal.push({ ...q, c: m, f: 'metal' } as Part); };
  /** A stone with what holds it: four little claws, or a ring of small ones around it. */
  const stone = (r: number, p: [number, number, number], ry = 0, halo = false): void => {
    const at = (x: number, y: number, z: number): [number, number, number] => [p[0] + x * Math.cos(ry * D) + z * Math.sin(ry * D), p[1] + y, p[2] - x * Math.sin(ry * D) + z * Math.cos(ry * D)]; gems.push({ cut: j.cut, r, p, ry, c });
    M({ s: 'ball', d: [r * 0.7, r * 0.7, r * 0.3], p: at(0, -r * 0.7, -r * 0.45), n: 8 });
    if (halo) { const l = new THREE.Shape(cutLine(j.cut)).getSpacedPoints(13).slice(0, 13); for (const q of l) gems.push({ cut: 0, r: r * 0.25, p: at(q.x * r * 1.34, q.y * r * 1.34, -r * 0.05), ry, c: small }); } else for (const a of [45, 135, 225, 315]) M({ s: 'ball', d: [r * 0.12, r * 0.12, r * 0.16], p: at(Math.cos(a * D) * r * 0.93, Math.sin(a * D) * r * 0.93 - r * 0.12, r * 0.1), n: 5 });
  };
  const leaf = (x: number, y: number, z: number, a: number, k = 1): void => { M({ s: 'flat', d: [0.042 * k, 0.075 * k, 0.012], p: [x, y, z], e: [0, 0, a], shape: 'leaf', n: 2 }); };
  if (j.kind === 0) {
    rest.push({ s: 'ball', d: [0.19, 0.05, 0.1], p: [0, 0, 0], c: '#fff1f6', n: 14, f: 'velvet' }); const R = 0.14; const y0 = 0.175; M({ s: 'torus', d: [R, 0.017], p: [0, y0, 0], n: 32 });
    stone(j.set === 1 ? 0.075 : 0.088, [0, y0 + R + 0.072, 0.012], 0, j.set === 1);
    if (j.set === 2) for (const a of [28, 44, 60, 76]) for (const s of [-1, 1]) gems.push({ cut: 0, r: 0.017, p: [Math.sin(a * D) * R * s, y0 + Math.cos(a * D) * R, 0.02], c: small });
    if (j.set === 3) for (const s of [-1, 1]) { leaf(s * 0.085, y0 + R + 0.0, 0.015, -s * 62); leaf(s * 0.125, y0 + R - 0.045, 0.018, -s * 100, 0.85); leaf(s * 0.145, y0 + R - 0.1, 0.018, -s * 150, 0.7); gems.push({ cut: 0, r: 0.014, p: [s * 0.115, y0 + R + 0.012, 0.028], c: small }); }
  } else if (j.kind === 1) {
    rest.push({ s: 'lathe', d: [20], pts: [[0, 0], [0.13, 0], [0.15, 0.03], [0.15, 0.12], [0.142, 0.17], [0.125, 0.22], [0.1, 0.27], [0.075, 0.32], [0.062, 0.36], [0.06, 0.39], [0.045, 0.4], [0, 0.4]], p: [0, 0, 0], c: '#3a4f94', f: 'velvet' });
    const at = (t: number): [number, number, number, number] => { const y = 0.165 + 0.17 * Math.abs(t) ** 1.5; const r = bust(y) + 0.014; const a = t * 100; return [Math.sin(a * D) * r, y, Math.cos(a * D) * r, a]; };
    M({ s: 'tube', d: [0.0065], pts: Array.from({ length: 17 }, (_, i) => at((i - 8) / 8).slice(0, 3)), n: 3 }); const [, y, z] = at(0);
    if (j.set === 2) for (let i = -7; i <= 7; i++) { const q = at(i / 8); gems.push({ cut: j.cut, r: 0.03 - Math.abs(i) * 0.0022, p: [q[0], q[1], q[2] + 0.008], ry: q[3], c }); } else stone(j.set === 1 ? 0.042 : 0.052, [0, y - 0.055, z + 0.012], 0, j.set === 1);
    if (j.set === 3) for (const s of [-1, 1]) for (const [t, k] of [[0.16, 1], [0.3, 0.85], [0.44, 0.7]] as const) { const q = at(t * s); leaf(q[0], q[1] - 0.012, q[2] + 0.012, s * 118, 0.8 * k); gems.push({ cut: 0, r: 0.011, p: [q[0], q[1] + 0.006, q[2] + 0.016], c: small }); }
  } else {
    rest.push({ s: 'ball', d: [0.2, 0.075, 0.2], p: [0, 0, 0], c: '#fff1f6', n: 18, f: 'velvet' }, { s: 'torus', d: [0.19, 0.012], p: [0, 0.05, 0], e: [90, 0, 0], c: '#f5b93c', n: 24 }); const R = 0.185; const y0 = 0.13; const at = (a: number, y: number): [number, number, number] => [Math.sin(a * D) * R, y0 + y, Math.cos(a * D) * R];
    for (const y of [0, 0.028]) M({ s: 'tube', d: [0.008], pts: Array.from({ length: 13 }, (_, i) => at((i - 6) * 18, y)), n: 3 }); const top = [0, 26, 52, 78].map((a, i) => [a, [0.17, 0.12, 0.085, 0.055][i]!] as const);
    for (const [a, h] of top) for (const s of a ? [-1, 1] : [1]) { M({ s: 'tube', d: [0.0065], pts: [at(s * a - 13, 0.028), at(s * a - 8, h * 0.6), at(s * a, h), at(s * a + 8, h * 0.6), at(s * a + 13, 0.028)], n: 3 }); const i = a / 26; const y = h * 0.52 + 0.01;
      if (j.set === 2) gems.push({ cut: j.cut, r: 0.036 - i * 0.006, p: at(s * a, y), ry: s * a, c }); else if (!i) stone(j.set === 1 ? 0.04 : 0.05, at(0, y + 0.012), 0, j.set === 1); else if (j.set !== 0 || i === 1) gems.push({ cut: j.set === 3 ? 0 : j.cut, r: 0.026 - i * 0.004, p: at(s * a, y), ry: s * a, c: j.set === 3 ? small : c });
      gems.push({ cut: 0, r: 0.011, p: at(s * a, h + 0.014), ry: s * a, c: small }); if (j.set === 3) for (const k of [-1, 1]) { const q = at(s * a + k * 9, h * 0.62); metal.push({ s: 'flat', d: [0.03, 0.055, 0.01], p: q, e: [0, s * a, -k * 32], shape: 'leaf', n: 2, c: m, f: 'metal' }); } }
  }
  return { metal, gems, rest };
}
/** The whole thing, to stand on something. Its shapes are thrown away with the group. */
export function makeJewel(j: Jewel): THREE.Group { const q = jewelParts(j); const g = buildProp({ parts: [...q.rest, ...q.metal] }); g.add(gemMesh(q.gems)); return g; }
