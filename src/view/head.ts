import * as THREE from 'three';
import { files, hairName, palettes, type Look } from '../game/look';
import { get, setHat, type AnyHead, headMat, hairMat, positions, readHair, relight, shade, shapeHead, type GirlMeta, type HairPart } from './girl';
import { beardOf, FacePainter, mix } from './paint';
import { beads, join } from './plaits';
import type { Hat } from './wear';
import { setCab, type Cab } from './cab';

/** The same head and hair as in the character creator, with fewer triangles so a whole street of people stays fast. */
interface Base { ids: Uint16Array; ix: Uint16Array; rest: Float32Array; restN: Float32Array; tint: Float32Array; before: Float32Array; total: number }
let baseOnce: Promise<Base> | null = null;
const facing = (pos: Float32Array, ix: Uint16Array): Float32Array => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals(); return g.getAttribute('normal').array as Float32Array; };
const loadBase = (): Promise<Base> => (baseOnce ??= Promise.all([get('girl.json').then((r) => r.json() as Promise<GirlMeta>), get('head.bin').then((r) => r.arrayBuffer()), get('doll/head.bin').then((r) => r.arrayBuffer())]).then(([meta, hb, db]) => {
  const [n, t] = new Uint32Array(db, 0, 2) as unknown as [number, number]; const ids = new Uint16Array(db, 8, n); const ix = new Uint16Array(db, 8 + n * 2, t * 3); const h = meta.head;
  const all = positions(hb, h.pos[0], h.n, h.lo, h.hi); const nn = new Int8Array(hb, ...h.nrm); const tt = new Uint8Array(hb, ...h.tint);
  const rest = new Float32Array(n * 3); const restN = new Float32Array(n * 3); const tint = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const s = ids[i]! * 3 + a; rest[i * 3 + a] = all[s]!; restN[i * 3 + a] = nn[s]! / 127; tint[i * 3 + a] = tt[s]! / 127.5; }
  return { ids, ix, rest, restN, tint, before: facing(rest.slice(), ix), total: h.n };
}));

interface Hair { geo: THREE.BufferGeometry; ao: Uint8Array; sh: Uint8Array; users: number }
const hairs = new Map<string, Promise<Hair>>();
/** Keep every so many points of each lock, more where it curls, until the whole style fits the budget. If that is not enough, small curls make room by growing. */
function thin(parts: HairPart[], budget: number): THREE.BufferGeometry {
  interface Lock { p: HairPart; v0: number; r: number; s: number; flip: boolean; turn: number; small: boolean; mid: number[] }
  const all: Lock[] = [];
  for (const p of parts) {
    let v0 = 0; let i0 = 0; const ix = p.geo.index!.array; const P = p.geo.getAttribute('position').array; const T = p.geo.getAttribute('tan').array;
    for (const [r, s] of p.locks) {
      let turn = 0; let l0 = 0; const mid = [0, 0, 0]; const was = [0, 0, 0];
      for (let i = 0; i < r; i++) { const d = [0, 0, 0]; for (let j = 0; j < s; j++) for (let c = 0; c < 3; c++) { const q = (v0 + i * s + j) * 3 + c; d[c]! += T[q]!; mid[c]! += P[q]! / (r * s); } const l1 = Math.hypot(d[0]!, d[1]!, d[2]!); if (i && l0 && l1) turn += Math.acos(Math.max(-1, Math.min(1, (d[0]! * was[0]! + d[1]! * was[1]! + d[2]! * was[2]!) / (l0 * l1)))); for (let c = 0; c < 3; c++) was[c] = d[c]!; l0 = l1; }
      all.push({ p, v0, r, s, flip: ix[i0] !== v0, turn, small: r <= 16 && turn > 6, mid }); v0 += r * s; i0 += (r - 1) * s * 6;
    }
  }
  const segsOf = (l: Lock): number => (l.s >= 12 ? 7 : l.turn > 6 ? 3 : l.s >= 8 ? 5 : l.s > 5 ? 4 : 3); let bend = 0.3; let keep = 1; const rowsOf = (l: Lock): number => Math.min(l.r, Math.max(5, Math.ceil(l.turn / bend) + 3));
  const kept = (): Lock[] => { let n = 0; return all.filter((l) => !l.small || Math.floor(++n * keep) !== Math.floor((n - 1) * keep)); }; const count = (): number => kept().reduce((a, l) => a + (rowsOf(l) - 1) * segsOf(l) * 2, 0);
  while (bend < 0.85 && count() > budget) bend += 0.05; while (keep > 0.3 && count() > budget) keep -= 0.04; while (bend < 1.5 && count() > budget) bend += 0.05;
  const grow = Math.min(1.35, keep ** -0.55); const plan: (Lock & { rows: number[]; segs: number[] })[] = []; let n = 0; let t = 0;
  for (const l of kept()) { const R = rowsOf(l); const S = segsOf(l); plan.push({ ...l, rows: Array.from({ length: R }, (_, i) => Math.round(i * (l.r - 1) / (R - 1))), segs: Array.from({ length: S }, (_, i) => Math.round(i * l.s / S) % l.s) }); n += R * S; t += (R - 1) * S * 2; }
  const g = new THREE.BufferGeometry(); const names = ['position', 'normal', 'tan', 'data', 'across', 'who'] as const;
  const src = new Map(parts.map((p) => [p, names.map((a) => p.geo.getAttribute(a))]));
  const out = names.map((a) => { const q = parts[0]!.geo.getAttribute(a); return new (q.array.constructor as new (n: number) => Float32Array | Uint8Array)(n * q.itemSize); }); const ix = new Uint16Array(t * 3); let v = 0; let c = 0;
  for (const { p, v0, s, rows, segs, flip, small, mid } of plan) {
    const from = src.get(p)!; const S = segs.length;
    rows.forEach((r, i) => segs.forEach((j, w) => {
      const a = v0 + r * s + j; const d = v + i * S + w; from.forEach((q, m) => { const z = q.itemSize; for (let e = 0; e < z; e++) out[m]![d * z + e] = q.array[a * z + e]!; }); if (small && grow > 1) for (let e = 0; e < 3; e++) out[0]![d * 3 + e] = mid[e]! + (out[0]![d * 3 + e]! - mid[e]!) * grow;
      if (i < rows.length - 1) { const w2 = (w + 1) % S; const A = d; const B = v + i * S + w2; const C = A + S; const D = B + S; const f = flip ? [B, A, C, D, B, C] : [A, B, C, B, D, C]; for (const q of f) ix[c++] = q; }
    }));
    v += rows.length * S;
  }
  for (let i = 2; i < out[3]!.length; i += 4) out[3]![i] = Math.max(out[3]![i]!, 88); // locks that were buried can show once others are gone, and must not be black
  names.forEach((a, i) => { const q = parts[0]!.geo.getAttribute(a); g.setAttribute(a, new THREE.BufferAttribute(out[i]!, q.itemSize, q.normalized)); }); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
function loadHair(l: Look, b: Base, light: boolean): [string, Promise<Hair>] {
  const t = files.tex[l.tex]!; const f = files.fringe[l.fringe]!; const key = `${hairName(l)}-${t}${f}${light ? '!' : ''}`; const hit = hairs.get(key); if (hit) return [key, hit];
  const p = Promise.all([`${hairName(l)}-${t}`, ...(f ? [`f-${f}-${t}`] : [])].map((n) => get(`hair/${n}.bin`).then((r) => r.arrayBuffer()).then((a) => readHair(a, b.total, 0)))).then((ps): Hair => {
    const n = b.ids.length; const ao = new Uint8Array(n); const sh = new Uint8Array(n); for (let i = 0; i < n; i++) { ao[i] = Math.min(...ps.map((q) => q.ao[b.ids[i]!]!)); sh[i] = Math.min(...ps.map((q) => q.sh[b.ids[i]!]!)); }
    for (const a of [ao, sh]) for (let r = 0; r < 4; r++) { const sum = new Float32Array(n); const w = new Float32Array(n); for (let k = 0; k < b.ix.length; k += 3) { const m = (a[b.ix[k]!]! + a[b.ix[k + 1]!]! + a[b.ix[k + 2]!]!) / 3; for (let e = 0; e < 3; e++) { sum[b.ix[k + e]!]! += m; w[b.ix[k + e]!]!++; } } for (let i = 0; i < n; i++) a[i] = sum[i]! / Math.max(1, w[i]!); }
    const budget = (light ? 7000 : 12600) + (l.tex > 1 ? 1500 : 0); if (hairName(l) !== 'boxbraids') return { geo: thin(ps, budget), ao, sh, users: 0 };
    const b0 = beads(ps[0]!); const few = b0.beads ? b0.beads.geo.index!.count / 3 : 0; const rest = thin([b0.rest, ...ps.slice(1)], Math.max(4500, budget - few)); return { geo: b0.beads ? join(rest, b0.beads.geo) : rest, ao, sh, users: 0 };
  });
  p.catch(() => hairs.delete(key)); hairs.set(key, p); return [key, p];
}
function letGo(key: string): void { void hairs.get(key)?.then((h) => { if (--h.users <= 0) { h.geo.dispose(); hairs.delete(key); } }).catch(() => {}); }

const pages = (p: FacePainter): THREE.CanvasTexture[] => [p.open, p.mask, p.shut, p.shutMask].map((c, i) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = i % 2 === 0; t.anisotropy = 4; return t; });
export class Head implements AnyHead {
  readonly group = new THREE.Group();
  readonly hair = new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(new THREE.BufferGeometry(), hairMat(true));
  private face: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private painter: FacePainter; private tex: THREE.CanvasTexture[]; private key = ''; private was = ''; private turn = 0; private gone = false;
  static async load(light: boolean): Promise<Head> { return new Head(await loadBase(), light); }
  private constructor(private b: Base, private light: boolean) {
    const g = new THREE.BufferGeometry(); const n = b.ids.length;
    g.setAttribute('position', new THREE.BufferAttribute(b.rest.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(b.restN.slice(), 3)); g.setAttribute('rest', new THREE.BufferAttribute(b.rest, 3)); g.setAttribute('tint', new THREE.BufferAttribute(b.tint, 3));
    g.setAttribute('data', new THREE.BufferAttribute(new Uint8Array(n * 2).fill(255), 2, true)); g.setIndex(new THREE.BufferAttribute(b.ix, 1));
    this.face = new THREE.Mesh(g, headMat(true)); this.painter = new FacePainter(light ? 320 : 512);
    this.tex = pages(this.painter);
    this.group.add(this.face, this.hair); this.face.frustumCulled = this.hair.frustumCulled = false; this.hair.visible = false; this.blink(false);
  }
  blink(shut: boolean): void { const u = this.face.material.uniforms; const t = this.more[this.now - 1] ?? this.tex; u.face!.value = t[shut ? 2 : 0]; u.mask!.value = t[shut ? 3 : 1]; }
  private more: THREE.CanvasTexture[][] = []; private now = 0;
  /** Paints two more faces, so that she can talk (1) and laugh (2). Only for close-ups that need it; they go with her. */
  mouths(l: Look): void { for (const t of this.more.flat()) t.dispose(); this.more = [l.mouth === 0 ? 1 : 0, l.mouth === 5 ? 2 : 5].map((mouth) => { const p = new FacePainter(this.light ? 320 : 512); p.paint({ ...l, mouth }); return pages(p); }); }
  mouth(n: number): void { this.now = n; }
  move(t: number, sx: number, sz: number, body: THREE.Matrix4, left: number, right: number): void { this.face.material.uniforms.time!.value = t; const u = this.hair.material.uniforms; (u.sway!.value as THREE.Vector2).set(sx, sz); (u.uBody!.value as THREE.Matrix4).copy(body); (u.aside!.value as THREE.Vector2).set(left, right); }
  hat(h: Hat | null): void { setHat(this.hair.material, h); }
  cab(c: Cab | null): void { setCab(this.hair.material, c); }
  async look(l: Look, tie = palettes.cloth[l.tie]!): Promise<void> {
    const mine = ++this.turn; const [key, wait] = loadHair(l, this.b, this.light); const h = await wait; if (mine !== this.turn || this.gone) return;
    if (key !== this.key) { h.users++; if (this.key) letGo(this.key); this.key = key; this.hair.geometry = h.geo; this.hair.visible = true; }
    const now = JSON.stringify(l) + tie;
    if (now !== this.was) {
      this.was = now; this.painter.paint(l); for (const t of this.tex) t.needsUpdate = true;
      const g = this.face.geometry; const pos = g.getAttribute('position'); const nrm = g.getAttribute('normal'); shapeHead(this.b.rest, pos.array as Float32Array, l); relight(facing((pos.array as Float32Array).slice(), this.b.ix), this.b.before, this.b.restN, this.b.ix, nrm.array as Float32Array, 5); pos.needsUpdate = nrm.needsUpdate = true;
      const d = g.getAttribute('data'); const a = d.array as Uint8Array; for (let i = 0; i < h.ao.length; i++) { a[i * 2] = h.ao[i]!; a[i * 2 + 1] = h.sh[i]!; } d.needsUpdate = true;
      const u = this.hair.material.uniforms; const [a1, b1] = shade(palettes.hair[l.hairCol]!); const [a2, b2] = shade(palettes.hair[l.hairCol2]!); const set = (o: typeof u, k: string, c: string): void => { (o[k]!.value as THREE.Color).set(c); };
      set(u, 'a', a1); set(u, 'b', b1); set(u, 'a2', a2); set(u, 'b2', b2); set(u, 'tie', tie); u.fade!.value = l.fade;
      const f = this.face.material.uniforms; set(f, 'skin', palettes.skin[l.skin]!); set(f, 'hair', mix(a1, b1, 0.15)); set(f, 'hair2', b1); f.bare!.value = files.fringe[l.fringe] ? 0 : 1; f.trim!.value = l.guy ? 1 : 0; (f.beard!.value as THREE.Vector4).fromArray(beardOf(l));
    }
  }
  dispose(): void { this.gone = true; this.turn++; if (this.key) letGo(this.key); this.key = ''; this.was = ''; for (const t of [...this.tex, ...this.more.flat()]) t.dispose(); this.face.geometry.dispose(); this.face.material.dispose(); this.hair.material.dispose(); }
}
