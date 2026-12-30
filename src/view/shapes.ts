import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bare, finishIn, FINISHES, SLOTS, type Own } from '../game/restyle';
import type { Part } from '../game/types';
import palette from '../data/palette.json';
import { pieceShape } from './pieces/shapes';
import { arch, drape, puff } from './soft';
import { bat, bloom, cloth, fir, gourd, pillow, ribbon, swag, shaped } from './festive';

THREE.ColorManagement.enabled = false; // Colours are painted exactly as written in the data.

const NAMED = palette.names as Record<string, string>;
/** Colour sets from palette.json and colors-<name>.json. */
export const COLSETS: Record<string, string[][]> = Object.assign({}, palette.sets, ...Object.values(import.meta.glob<Record<string, string[][]>>('../data/colors-*.json', { eager: true, import: 'default' })));
const D = Math.PI / 180;

let seasonal: Record<string, string> = {};
/** Grass, leaves and paths change colour with the season. Rebuild a place after calling this. */
export const setSeasonColors = (s: string): void => { seasonal = (palette.seasons as Record<string, Record<string, string>>)[s] ?? {}; };

export { FINISHES };
export function resolveColor(c: string, slots: readonly string[]): string {
  c = bare(c); if (c.startsWith('#')) return c;
  if (c.length === 1) return resolveColor(slots['abcdefgh'.indexOf(c)] ?? slots[0] ?? '#ffffff', []);
  const n = seasonal[c] ?? NAMED[c];
  if (!n) throw new Error(`Unknown colour "${c}"`);
  return n;
}

export function outline(name: string): THREE.Shape {
  const s = new THREE.Shape();
  if (name === 'heart') {
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.25, -0.25, -0.55, -0.05, -0.5, 0.22);
    s.bezierCurveTo(-0.46, 0.5, -0.12, 0.52, 0, 0.26);
    s.bezierCurveTo(0.12, 0.52, 0.46, 0.5, 0.5, 0.22);
    s.bezierCurveTo(0.55, -0.05, 0.25, -0.25, 0, -0.5);
  } else if (name === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 0.27 : 0.52;
      if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
  } else if (name === 'bolt') {
    const p = [[0.1, 0.5], [-0.3, -0.05], [-0.03, -0.05], [-0.12, -0.5], [0.3, 0.1], [0.03, 0.1], [0.28, 0.5]] as const;
    p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
  } else if (name === 'leaf') {
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.38, -0.2, -0.3, 0.25, 0, 0.5);
    s.bezierCurveTo(0.3, 0.25, 0.38, -0.2, 0, -0.5);
  } else if (name === 'cloud') {
    s.moveTo(-0.36, -0.28);
    s.bezierCurveTo(-0.58, -0.26, -0.56, 0.08, -0.34, 0.05);
    s.bezierCurveTo(-0.34, 0.3, -0.04, 0.36, 0.04, 0.17);
    s.bezierCurveTo(0.16, 0.3, 0.38, 0.2, 0.33, 0.02);
    s.bezierCurveTo(0.56, 0.02, 0.56, -0.28, 0.36, -0.28);
    s.closePath();
  } else if (name === 'moon') {
    s.absarc(0, 0, 0.5, 0.9, 5.4, false);
    s.bezierCurveTo(0.02, -0.28, 0.02, 0.25, 0.31, 0.39);
  } else if (name === 'arch') {
    s.moveTo(-0.5, -0.5); s.lineTo(-0.5, 0); s.absarc(0, 0, 0.5, Math.PI, 0, true); s.lineTo(0.5, -0.5); s.closePath();
  } else if (name === 'half') {
    s.moveTo(-0.5, 0); s.absarc(0, 0, 0.5, Math.PI, 0, true); s.closePath();
  } else if (name === 'bow') {
    s.moveTo(0, 0.09);
    s.bezierCurveTo(-0.15, 0.3, -0.5, 0.42, -0.5, 0.2);
    s.bezierCurveTo(-0.46, 0.05, -0.46, -0.05, -0.5, -0.2);
    s.bezierCurveTo(-0.5, -0.42, -0.15, -0.3, 0, -0.09);
    s.bezierCurveTo(0.15, -0.3, 0.5, -0.42, 0.5, -0.2);
    s.bezierCurveTo(0.46, -0.05, 0.46, 0.05, 0.5, 0.2);
    s.bezierCurveTo(0.5, 0.42, 0.15, 0.3, 0, 0.09);
  } else if (name === 'tri') {
    s.moveTo(-0.5, 0.5); s.lineTo(0.5, 0.5); s.lineTo(0, -0.5); s.closePath();
  } else if (name === 'sail') {
    s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.46); s.quadraticCurveTo(0.2, 0.1, -0.5, 0.5); s.closePath();
  } else if (name === 'maple') {
    const p = [[0, 0.5], [0.09, 0.3], [0.2, 0.35], [0.17, 0.18], [0.32, 0.26], [0.35, 0.18], [0.5, 0.14], [0.39, 0.01], [0.44, -0.08], [0.18, -0.15], [0.21, -0.26], [0.035, -0.21], [0.028, -0.5]] as const;
    p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); for (let i = p.length - 1; i > 0; i--) s.lineTo(-p[i]![0], p[i]![1]); s.closePath();
  } else if (name === 'flower') {
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const r = 0.38 + 0.12 * Math.cos(a * 5);
      if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
  } else throw new Error(`Unknown outline "${name}"`);
  return s;
}

/** The head is a soft egg: round on top, a little narrower at the chin. */
export const HEAD: [number, number, number] = [0.268, 0.262, 0.25];
export function headShape(g: THREE.BufferGeometry, k = 1): THREE.BufferGeometry {
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i);
    const t = Math.max(0, -y);
    const cheek = 1 + 0.035 * Math.exp(-(((y + 0.28) / 0.3) ** 2));
    p.setXYZ(i, x * HEAD[0] * k * (cheek - 0.13 * t * t), y * HEAD[1] * k * (1 - 0.03 * t), z * HEAD[2] * k * (1 - 0.1 * t * t));
  }
  g.computeVertexNormals();
  return g;
}

const onHead = (az: number, el: number, k: number): THREE.Vector3 => new THREE.Vector3(
  Math.sin(az * D) * Math.cos(el * D) * HEAD[0] * k, Math.sin(el * D) * HEAD[1] * k, Math.cos(az * D) * Math.cos(el * D) * HEAD[2] * k,
);

/** One chunky ribbon of hair along a path. */
function lock(points: THREE.Vector3[], w: number, th: number, tip: number, root = 0.55, N = 18, free = false): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const M = 10;
  const pos: number[] = [];
  const mix: number[] = [];
  const edge: number[] = [];
  const idx: number[] = [];
  const O = new THREE.Vector3();
  const S = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const P = curve.getPoint(t);
    const T = curve.getTangent(t);
    // Hair on the head lies flat against it; loose tails keep turning smoothly from where they began.
    if (!free || i === 0) {
      O.set(P.x, Math.max(0, P.y), P.z);
      if (O.lengthSq() < 1e-6) O.set(0, 1, 0);
      O.normalize();
      if (free && Math.abs(O.dot(T)) > 0.8) O.set(0.1, 0.2, 1).normalize();
    }
    S.crossVectors(T, O).normalize();
    O.crossVectors(S, T).normalize();
    const start = i === 0 ? 0.03 : root + (1 - root) * Math.min(1, t / 0.3);
    const cut = 0.62 + tip * 0.3;
    const q = t > cut ? (t - cut) / (1 - cut) : 0;
    const end = Math.sqrt(Math.max(0.0004, 1 - q * q));
    const k = start * end;
    for (let j = 0; j < M; j++) {
      const a = (j / M) * Math.PI * 2;
      const c = Math.cos(a) * w * k;
      const s = Math.sin(a) * th * Math.min(1, k * 1.3);
      pos.push(P.x + S.x * c + O.x * s, P.y + S.y * c + O.y * s, P.z + S.z * c + O.z * s);
      mix.push(t);
      edge.push(free ? 1 : 1 - 0.17 * Math.abs(Math.cos(a)) ** 3);
      if (i < N) { const a0 = i * M + j; const a1 = i * M + ((j + 1) % M); idx.push(a0, a0 + M, a1, a1, a0 + M, a1 + M); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('mix', new THREE.Float32BufferAttribute(mix, 1));
  g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g.toNonIndexed();
}

const ZS = 0.8;
/** Outline of the body from waist to neck, in metres. */
export const TORSO: [number, number][] = [[0.102, -0.02], [0.098, 0.03], [0.108, 0.11], [0.122, 0.19], [0.128, 0.25], [0.12, 0.3], [0.086, 0.338], [0.05, 0.358], [0.042, 0.38], [0.042, 0.46]];
function torsoR(y: number): number {
  for (let i = 1; i < TORSO.length; i++) {
    const [r1, y1] = TORSO[i]!;
    const [r0, y0] = TORSO[i - 1]!;
    if (y <= y1) return r0 + (r1 - r0) * Math.max(0, (y - y0) / (y1 - y0));
  }
  return 0.042;
}

/** Small things on shelves are made with fewer faces: nobody can see the difference. */
let small = false;
function base(p: Part): THREE.BufferGeometry {
  const [a = 1, b = a, c = a, e] = p.d; const n = p.n;
  switch (p.s) {
    case 'box': {
      if (p.r === 0) return new THREE.BoxGeometry(a, b, c).translate(0, b / 2, 0);
      const r = Math.min(p.r ?? 0.04, a / 2.01, b / 2.01, c / 2.01);
      const g = new RoundedBoxGeometry(a, b, c, small ? 1 : r > 0.05 && Math.max(a, b, c) > 0.6 ? 3 : r > 0.02 && Math.max(a, b, c) > 0.2 ? 2 : 1, r);
      return g.translate(0, b / 2, 0);
    }
    case 'cyl': {
      const top = p.d[2] ?? a;
      const r = Math.min(p.r ?? 0.02, a * 0.9, top * 0.9, b / 2.01);
      const pts: THREE.Vector2[] = [new THREE.Vector2(0.0001, 0)];
      const thin = Math.max(a, top) < 0.05; const k = (n && n < 16) || thin || small ? 1 : 3; for (let i = 0; i <= k; i++) { const t = (i / k) * Math.PI / 2; pts.push(new THREE.Vector2(a - r + Math.sin(t) * r, r - Math.cos(t) * r)); }
      for (let i = 0; i <= k; i++) { const t = (i / k) * Math.PI / 2; pts.push(new THREE.Vector2(top - r + Math.cos(t) * r, b - r + Math.sin(t) * r)); }
      pts.push(new THREE.Vector2(0.0001, b));
      return new THREE.LatheGeometry(pts, n ?? (small ? (Math.max(a, top) > 0.12 ? 18 : Math.max(a, top) > 0.05 ? 12 : 7) : Math.max(a, top) > 0.12 ? 28 : thin ? 9 : 12));
    }
    case 'cone': return new THREE.ConeGeometry(a, b, n ?? 20).translate(0, b / 2, 0);
    case 'ball': {
      const big = Math.max(a, b, c);
      return new THREE.SphereGeometry(1, n ?? (small ? (big > 0.12 ? 16 : big > 0.045 ? 11 : 6) : big > 0.12 ? 24 : big > 0.045 ? 14 : 9), n ? Math.max(4, Math.round(n * 0.55)) : small ? (big > 0.12 ? 10 : big > 0.045 ? 7 : 4) : big > 0.12 ? 16 : big > 0.045 ? 10 : 7).scale(a, b, c).translate(0, b, 0);
    }
    case 'dome': return new THREE.SphereGeometry(1, n ?? 40, n ? Math.max(3, Math.round(n / 3)) : 22, (p.az?.[0] ?? 0) * D, ((p.az?.[1] ?? 360) - (p.az?.[0] ?? 0)) * D, 0, (e ?? 90) * D).scale(a, b, c);
    case 'cap': return new THREE.CapsuleGeometry(a, Math.max(0.001, b - a * 2), a > 0.04 ? 5 : 3, a > 0.08 ? 18 : a > 0.03 ? 10 : 7).translate(0, b / 2, 0);
    case 'torus': return new THREE.TorusGeometry(a, b, n ? 6 : small ? 5 : b > 0.03 ? 10 : b > 0.014 ? 7 : 5, n ?? Math.max(8, Math.ceil((small ? (a > 0.08 ? 20 : 12) : a > 0.08 ? 32 : 18) * Math.min(1, (p.d[2] ?? 360) / 360))), (p.d[2] ?? 360) * D);
    case 'halo': {
      // A disc of light that fades to nothing at its rim. Use with "g":"halo".
      const g = new THREE.RingGeometry(0.0001, a, n ?? 20, 5).toNonIndexed(); const q = g.attributes.position!; const f = new Float32Array(q.count);
      for (let i = 0; i < q.count; i++) f[i] = Math.max(0, 1 - Math.hypot(q.getX(i), q.getY(i)) / a) ** 1.8;
      g.setAttribute('edge', new THREE.BufferAttribute(f, 1)); return g.scale(1, b / a, 1);
    }
    case 'lathe': return new THREE.LatheGeometry((p.pts ?? []).map((q) => new THREE.Vector2(Math.max(0.0001, q[0]!), q[1]!)), small ? Math.min(16, p.d[0] ?? 24) : p.d[0] ?? 24);
    case 'flat': {
      const depth = p.d[2] ?? 0.04;
      const g = new THREE.ExtrudeGeometry(outline(p.shape ?? 'heart'), {
        depth: 1, curveSegments: n ?? (small ? 5 : 10), bevelEnabled: !n, bevelSize: 0.03, bevelThickness: 0.25, bevelSegments: small ? 1 : 2,
      });
      g.translate(0, 0, -0.5).scale(a, b, depth / 1.5);
      return g;
    }
    case 'lock': return lock((p.pts ?? []).map((q) => new THREE.Vector3(q[0], q[1], q[2])), a, b, p.tip ?? 0, p.flare ?? 0.55, 22, true);
    case 'fan': {
      const n = p.n ?? 5;
      const [a0, a1] = p.az ?? [-60, 60];
      const [e0, e1] = p.el ?? [80, 20];
      const k = p.r ?? 1.08;
      const list: THREE.BufferGeometry[] = [];
      for (let i = 0; i < n; i++) {
        const f = n === 1 ? 0.5 : i / (n - 1);
        const az = a0 + (a1 - a0) * f;
        const jig = ((i * 7919) % 5) / 5 - 0.4;
        const pts: THREE.Vector3[] = [];
        for (let j = 0; j <= 5; j++) {
          const t = j / 5;
          pts.push(onHead(az + (p.sweep ?? 0) * t * t, e0 + (e1 - e0) * t, k + 0.03 * Math.sin(t * Math.PI)));
        }
        if (p.len !== undefined) {
          const last = pts[pts.length - 1]!;
          const out = new THREE.Vector3(last.x, 0, last.z).normalize();
          const side = new THREE.Vector3(out.z, 0, -out.x);
          const bottom = p.len + jig * 0.03;
          const curly = (p.wave?.[1] ?? 0) > 2;
          const steps = curly ? 26 : 8;
          for (let j = 1; j <= steps; j++) {
            const t = j / steps;
            const wv = p.wave ? Math.sin(t * Math.PI * 2 * p.wave[1] + i * 1.7) * p.wave[0] * Math.min(1, t * 2) : 0;
            const w2 = curly ? Math.cos(t * Math.PI * 2 * p.wave![1] + i * 1.7) * p.wave![0] * Math.min(1, t * 2) : wv * 0.5;
            const o = 1 + ((p.flare ?? 1) - 1) * t * t;
            pts.push(new THREE.Vector3(last.x * o + side.x * wv + out.x * w2, last.y + (bottom - last.y) * t, last.z * o + side.z * wv + out.z * w2));
          }
        }
        list.push(lock(pts, a, b, p.tip ?? 0, 0.55, (p.wave?.[1] ?? 0) > 2 ? 44 : 18));
      }
      return mergeGeometries(list)!;
    }
    case 'curls': {
      const n = p.n ?? 40;
      const list: THREE.BufferGeometry[] = [];
      const [lo, hi] = p.el ?? [-20, 90];
      const open = p.az?.[0] ?? 55;
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / (n - 1)) * 2;
        const el = Math.asin(y) / D;
        const az = ((i * 137.508) % 360) - 180;
        if (el < lo || el > hi) continue;
        if (Math.abs(az) < open && el < (p.az?.[1] ?? 38)) continue;
        const c = onHead(az, el, b);
        const s = a * (0.88 + ((i * 31) % 7) / 28);
        const m = new THREE.SphereGeometry(s, 10, 7).translate(c.x, c.y, c.z).toNonIndexed();
        m.setAttribute('mix', new THREE.Float32BufferAttribute(new Float32Array(m.attributes.position!.count).fill(Math.min(1, Math.max(0, 0.6 - el / 120))), 1));
        m.deleteAttribute('uv');
        list.push(m);
      }
      return mergeGeometries(list)!;
    }
    case 'braid': {
      const curve = new THREE.CatmullRomCurve3((p.pts ?? []).map((q) => new THREE.Vector3(q[0], q[1], q[2])));
      const n = p.n ?? 9;
      const list: THREE.BufferGeometry[] = [];
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const P = curve.getPoint(t);
        const T = curve.getTangent(t);
        const s = a * (1 - 0.35 * t);
        for (const sg of [-1, 1]) {
          const m = new THREE.SphereGeometry(1, 12, 9).scale(s * 0.78, s * 1.05, s * 0.85).rotateZ(sg * 0.55).translate(sg * s * 0.42, sg * s * 0.28, 0);
          m.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), T));
          m.translate(P.x, P.y, P.z);
          const q = m.toNonIndexed();
          q.deleteAttribute('uv');
          q.setAttribute('mix', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position!.count).fill(t), 1));
          list.push(q);
        }
      }
      return mergeGeometries(list)!;
    }
    case 'shell': {
      // Clothing that follows the body: offset, from, to, extra width at the hem.
      const [off = 0.015, y0 = 0, y1 = 0.33, hem = 0] = p.d;
      const pts: THREE.Vector2[] = [new THREE.Vector2(torsoR(y0) * 0.8, y0 + 0.004), new THREE.Vector2(torsoR(y0) + off + hem - 0.006, y0)];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const y = y0 + 0.006 + (y1 - y0 - 0.012) * t;
        pts.push(new THREE.Vector2(torsoR(y) + off + hem * (1 - t) ** 2, y));
      }
      pts.push(new THREE.Vector2(torsoR(y1) + off - 0.008, y1), new THREE.Vector2(torsoR(y1) * 0.8, y1 - 0.004));
      return new THREE.LatheGeometry(pts, 32).scale(1, 1, ZS + 0.03);
    }
    case 'skirt': {
      // Top radius, bottom radius, length, pleats, pleat depth. Hangs down from y = 0.
      const [r0 = 0.11, r1 = 0.2, len = 0.25, pleats = 0, depth = 0.01] = p.d;
      const seg = pleats ? pleats * 6 : 36;
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(r1 + (r0 - r1) * Math.pow(t, p.flare ?? 1), -len + len * t)); }
      pts.unshift(new THREE.Vector2(r1 - 0.008, -len - 0.004), new THREE.Vector2(r1 * 0.55, -len + 0.03));
      pts.push(new THREE.Vector2(0.02, 0.002));
      const g = new THREE.LatheGeometry(pts, seg);
      const q = g.attributes.position!;
      for (let i = 0; i < q.count; i++) {
        const x = q.getX(i); const y = q.getY(i); const z = q.getZ(i);
        const t = Math.min(1, -y / len);
        const an = Math.atan2(x, z);
        const f = 1 + (pleats ? (Math.sin(an * pleats) * depth * t) / Math.max(0.05, r1) : 0);
        q.setXYZ(i, x * f, y, z * f * (ZS + 0.03 + (0.95 - ZS) * t));
      }
      g.computeVertexNormals();
      return g;
    }
    case 'puff': return p.shape ? pieceShape(p) : puff(p);
    case 'arch': return arch(p);
    case 'drape': return drape(p);
    case 'fir': return fir(p);
    case 'swag': return swag(p);
    case 'bloom': return bloom(p);
    case 'ribbon': return ribbon(p);
    case 'pillow': return p.shape ? shaped(p) : pillow(p);
    case 'gourd': return gourd(p);
    case 'bat': return bat(p);
    case 'cloth': return cloth(p);
    case 'tube': {
      const curve = new THREE.CatmullRomCurve3((p.pts ?? []).map((q) => new THREE.Vector3(q[0], q[1], q[2])), b === 1 && p.d.length > 1, 'centripetal');
      return new THREE.TubeGeometry(curve, n ? (p.pts?.length ?? 2) * n : Math.max(small ? 8 : 12, (p.pts?.length ?? 2) * (small ? 4 : 6)), a, n || small ? 5 : a < 0.03 ? 6 : 8, b === 1 && p.d.length > 1);
    }
  }
}


/** One part inside a merged shape: which one, where its corners start, how many, and the way it is longest (for wood grain). */
interface Run { p: number; at: number; n: number; long: 1 | 2 | 3; /** Colors that change along the part cannot be painted again quickly. */ odd: boolean }
interface Made { runs: Run[]; top: number }
const madeOf = (g: THREE.BufferGeometry): Made | undefined => g.userData.made as Made | undefined;
/** Fabrics she designed, by layer of the picture the shader reads (see view/mine.ts). */
export const MINE: (string | undefined)[] = [];
/** The number of a material for the shader: place in FINISHES from 1, or 40 and up for her own fabrics. */
function finishId(p: Part, slots: readonly string[], own: Own | undefined, long: number): number {
  const i = SLOTS.indexOf(p.c as 'a'); const f = own?.[p.c as 'a']?.f ?? (i < 0 ? undefined : finishIn(slots[i])) ?? p.f; if (!f || f === 'plain') return 0; if (f === 'wood') return p.f?.startsWith('wood') ? FINISHES.indexOf(p.f) + 1 : long;
  if (f.startsWith('mine-')) { const i = MINE.indexOf(f.slice(5)); return i < 0 ? 0 : 40 + i; } return FINISHES.indexOf(f as 'velvet') + 1;
}
/** The colors of a thing after her changes. */
export const dyed = (slots: readonly string[], own?: Own): string[] => { if (!own) return [...slots]; const l = [...slots]; SLOTS.forEach((k, i) => { const c = own[k]?.c; if (c) { while (l.length < i) l.push(slots[0]!); l[i] = finishIn(l[i]) ? `${c}/${finishIn(l[i])}` : c; } }); return l; };
const prints = (own?: Own, parts?: Part[]): boolean => (!!own && SLOTS.some((k) => own[k]?.c2 || own[k]?.k)) || !!parts?.some((p) => p.k);
/** What she chose for a part, or else the size its print comes in. */
const printOf = (p: Part, own?: Own): { f?: string; c2?: string; k?: number } | undefined => { const o = own?.[p.c as 'a']; return p.k ? { f: p.f, k: p.k, ...(p.c2?.startsWith('#') ? { c2: p.c2 } : {}), ...o } : o; };
const paintDye = (d: Uint8Array, i: number, o?: { f?: string; c2?: string; k?: number }): void => { if (o?.c2 || o?.k) { tmp3.set(o.c2 ?? (o.f === 'leopard' ? '#2a1c14' : '#fff9ed')); d[i * 4] = tmp3.r * 255; d[i * 4 + 1] = tmp3.g * 255; d[i * 4 + 2] = tmp3.b * 255; d[i * 4 + 3] = o.k ?? 2; } else d[i * 4 + 3] = 255; };
const touches = (p: Part, own?: Own): boolean => !!own && (!!own[p.c as 'a'] || (!!p.c2 && !!own[p.c2 as 'a']));
/** The same shapes in other colors and materials, without building them again. `into` is an earlier answer to paint over. Null when that cannot be done. */
export function repaint(from: Map<string, THREE.BufferGeometry>, parts: Part[], slots: readonly string[], own?: Own, shade = true, into?: Map<string, THREE.BufferGeometry>): Map<string, THREE.BufferGeometry> | null {
  for (const g of from.values()) if (!madeOf(g) || madeOf(g)!.runs.some((r) => r.odd && touches(parts[r.p]!, own))) return null;
  const out = into ?? new Map<string, THREE.BufferGeometry>(); const list = dyed(slots, own); const extra = !!into || prints(own, parts);
  for (const [k, src] of from) {
    const made = madeOf(src)!; const n = src.attributes.position!.count; const was = src.attributes.color!.array as Uint8Array; let g = out.get(k);
    if (!g) { g = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) { const q = src.attributes[a]; if (q) g.setAttribute(a, new THREE.BufferAttribute(q.array, q.itemSize, q.normalized)); } g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(was), 4, true)); g.boundingBox = src.boundingBox; g.boundingSphere = src.boundingSphere; g.userData.made = made; out.set(k, g); }
    if (extra && !g.attributes.dye) g.setAttribute('dye', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true)); const color = g.attributes.color!; const dye = g.attributes.dye; const col = color.array as Uint8Array; const pos = src.attributes.position!.array; const fade = shade && k !== 'glow' && k !== 'halo'; const H = Math.min(0.8, made.top);
    for (const r of made.runs) {
      const p = parts[r.p]!; const mine = own?.[p.c as 'a'];
      if (dye) { const d = dye.array as Uint8Array; for (let i = r.at; i < r.at + r.n; i++) paintDye(d, i, printOf(p, own)); }
      if (r.odd || k === 'screen' || !mine) { col.set(was.subarray(r.at * 4, (r.at + r.n) * 4), r.at * 4); continue; }
      tmp.set(resolveColor(p.c, list)); const id = finishId(p, list, own, r.long); const R = Math.floor(tmp.r * 255); const G = Math.floor(tmp.g * 255); const B = Math.floor(tmp.b * 255);
      for (let i = r.at; i < r.at + r.n; i++) { const t = fade ? Math.min(1, Math.max(0, pos[i * 3 + 1]! / H)) : 1; const f = 0.84 + 0.16 * t; col[i * 4] = R * f; col[i * 4 + 1] = G * f; col[i * 4 + 2] = B * (0.9 + 0.1 * t); col[i * 4 + 3] = id || (p.pat === 1 ? 128 : p.pat === 2 ? 255 : 0); }
    }
    color.needsUpdate = true; if (dye) dye.needsUpdate = true;
  }
  return out;
}
/** Only the parts that use one color slot, for lighting them up. */
export function partsOf(from: Map<string, THREE.BufferGeometry>, parts: Part[], slot: string): THREE.BufferGeometry | null {
  const list: number[] = []; for (const g of from.values()) for (const r of madeOf(g)?.runs ?? []) if (parts[r.p]!.c === slot) { const a = g.attributes.position!.array; for (let i = r.at * 3; i < (r.at + r.n) * 3; i++) list.push(a[i]!); }
  if (!list.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); return g;
}
const tmp = new THREE.Color();
const tmp2 = new THREE.Color();
const tmp3 = new THREE.Color();
/** Turn a list of parts into one coloured mesh per moving group. */
/** Two pieces that share a face flicker as she walks by: neither is in front. Every piece of a place is a hair wider than the one before it (never more than 4 mm, less for small ones), so the later piece always wins. */
function hair(g: THREE.BufferGeometry, by: number): void {
  if (!by) return; const p = g.attributes.position!.array as Float32Array; const n = g.attributes.normal!.array as Float32Array; const b = new THREE.Box3().setFromBufferAttribute(g.attributes.position as THREE.BufferAttribute); const s = b.getSize(new THREE.Vector3()).toArray(); const c = b.getCenter(new THREE.Vector3()).toArray(); const k = by * Math.min(1, Math.max(...s) / 0.5);
  // Grown as a whole, so that no crack opens at a corner. Something flat moves forward instead.
  for (let i = 0; i < p.length; i++) { const d = s[i % 3]!; p[i] = d > 0.0004 ? c[i % 3]! + (p[i]! - c[i % 3]!) * (1 + 2 * k / d) : p[i]! + n[i]! * k; }
}
export function buildParts(parts: Part[], plain: readonly string[], shade = true, tiny = false, own?: Own, apart = -1): Map<string, THREE.BufferGeometry> {
  const groups = new Map<string, THREE.BufferGeometry[]>(); const runs = new Map<string, Run[]>(); small = tiny; const slots = dyed(plain, own); const extra = prints(own, parts);
  let top = 0.3;
  for (const [index, p] of parts.entries()) {
    if (p.off) continue;
    const src = base(p);
    let g = src.index ? src.toNonIndexed() : src;
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'mix' && k !== 'edge') g.deleteAttribute(k);
    if (p.sc) g.scale(p.sc[0], p.sc[1], p.sc[2]);
    if (apart >= 0) { if (g === src) g = g.clone(); hair(g, ((index + apart * 5) % 24) * 0.00015); }
    const m = new THREE.Matrix4();
    const [ex, ey, ez] = p.e ?? [0, 0, 0];
    if (ex || ey || ez) {
      // Solids are described from their base but tilt around their middle.
      const mid = p.s === 'box' || p.s === 'cyl' || p.s === 'cone' || p.s === 'ball' || p.s === 'cap' || p.s === 'puff' || p.s === 'arch' || p.s === 'pillow' ? (p.s === 'ball' ? (p.d[1] ?? p.d[0]!) : p.d[1]! / 2) : 0;
      m.makeTranslation(0, -mid, 0);
      m.premultiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(ex * D, ey * D, ez * D, 'YXZ')));
      m.premultiply(new THREE.Matrix4().makeTranslation(0, mid, 0));
    }
    const at = p.p ?? [0, 0, 0];
    m.premultiply(new THREE.Matrix4().makeTranslation(at[0], at[1], at[2]));
    g.applyMatrix4(m);
    const copies: THREE.BufferGeometry[] = [];
    if (p.ring) for (let i = 0; i < p.ring; i++) copies.push(i ? g.clone().rotateY((i / p.ring) * Math.PI * 2) : g);
    else if (p.rep) for (let i = 0; i < p.rep[0]; i++) copies.push(g.clone().translate(p.rep[1] * i, p.rep[2] * i, p.rep[3] * i));
    else copies.push(g);
    const flip = (geo: THREE.BufferGeometry, x: number, z: number): THREE.BufferGeometry => {
      const q = geo.clone().scale(x, 1, z);
      if (x * z < 0) {
        for (const k of ['position', 'normal']) {
          const arr = q.attributes[k]!.array as Float32Array;
          for (let i = 0; i < arr.length; i += 9) for (let j = 0; j < 3; j++) { const t = arr[i + 3 + j]!; arr[i + 3 + j] = arr[i + 6 + j]!; arr[i + 6 + j] = t; }
        }
      }
      return q;
    };
    if (p.mir) for (const c of [...copies]) {
      if (p.mir !== 'z') copies.push(flip(c, -1, 1));
      if (p.mir !== 'x') copies.push(flip(c, 1, -1));
      if (p.mir === 'xz') copies.push(flip(c, -1, -1));
    }
    tmp.set(resolveColor(p.c, slots));
    if (p.c2) tmp2.set(resolveColor(p.c2, slots));
    for (const c of copies) {
      const n = c.attributes.position!.count;
      const col = new Uint8Array(n * 4);
      const mix = c.attributes.mix;
      const edge = c.attributes.edge; c.computeBoundingBox(); const bb = c.boundingBox!; const lx = bb.max.x - bb.min.x; const ly = bb.max.y - bb.min.y; const lz = bb.max.z - bb.min.z; const long = ly > lx && ly > lz ? 2 : lx >= lz ? 1 : 3; const id = finishId(p, slots, own, long); const dye = extra ? new Uint8Array(n * 4) : null;
      for (let i = 0; i < n; i++) {
        tmp3.copy(tmp);
        if (p.c2 && mix) tmp3.lerp(tmp2, THREE.MathUtils.smoothstep(mix.getX(i), 0.35, 1));
        if (edge) tmp3.multiplyScalar(edge.getX(i));
        col[i * 4] = tmp3.r * 255; col[i * 4 + 1] = tmp3.g * 255; col[i * 4 + 2] = tmp3.b * 255;
        col[i * 4 + 3] = id || (p.pat === 1 ? 128 : p.pat === 2 ? 255 : 0); if (dye) paintDye(dye, i, printOf(p, own));
      }
      c.deleteAttribute('mix');
      c.deleteAttribute('edge');
      c.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); if (dye) c.setAttribute('dye', new THREE.BufferAttribute(dye, 4, true));
      top = Math.max(top, c.boundingBox!.max.y);
      const key = p.g ?? '';
      const list = groups.get(key) ?? []; const run = runs.get(key) ?? []; const last = run.at(-1); run.push({ p: index, at: last ? last.at + last.n : 0, n, long, odd: !!edge || !!(p.c2 && mix) }); runs.set(key, run);
      list.push(c);
      groups.set(key, list);
    }
    g = copies[0]!;
  }
  const out = new Map<string, THREE.BufferGeometry>();
  for (const [k, list] of groups) {
    const g = mergeGeometries(list)!;
    if (shade && k !== 'glow' && k !== 'screen' && k !== 'halo') {
      // A soft painted fade towards the floor.
      const pos = g.attributes.position!;
      const col = g.attributes.color!;
      const arr = col.array as Uint8Array;
      for (let i = 0; i < pos.count; i++) {
        const t = Math.min(1, Math.max(0, pos.getY(i) / Math.min(0.8, top)));
        const f = 0.84 + 0.16 * t;
        arr[i * 4] = arr[i * 4]! * f; arr[i * 4 + 1] = arr[i * 4 + 1]! * f; arr[i * 4 + 2] = arr[i * 4 + 2]! * (0.9 + 0.1 * t);
      }
    }
    g.computeBoundingBox();
    g.computeBoundingSphere(); g.userData.made = { runs: runs.get(k)!, top } satisfies Made;
    for (const s of list) s.dispose();
    out.set(k, g);
  }
  return out;
}
