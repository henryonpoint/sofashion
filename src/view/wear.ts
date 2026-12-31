import { CAB, cabUniforms } from './cab';
import { manly } from './guy';
import * as THREE from 'three';
import { palettes, type Look } from '../game/look';
import { garment, type Outfit, type Slot } from '../game/outfit';
import { get, LIGHT } from './girl';
import { world } from './material';
import { nailColor } from './nails';
import { SCRUNCHIE, scrunchieCut, tied } from './scrunchie';

/** Loads the sewn garments (tools/clothes.py) and joins body and clothes into one mesh that bends with her bones. */
/** Where hair is pressed onto the shape `c`, `r`: above the plane `n` (a hat), along the plane `b` (a headband; the fifth number is how far in front of it, 9 for all), and around the point `p` (a clip; a radius below zero means on both sides). */
export interface Hat { c: number[]; r: number[]; n: number[]; b?: number[]; p?: number[] }
interface Head { lo: number[]; hi: number[]; n: number; t: number; body: boolean; cover: number; parts: [n: number, t: number, half: number, zone: number, zone2: number, pat: number, gloss: number, lift: number][]; layer?: number; hat?: Hat; bulk?: number; hold?: number[]; sleeve?: number; stiff?: number }
interface Piece { h: Head; pos: Float32Array; ix: Uint16Array; bid: Uint16Array | null; nrm: Int8Array; b01: Uint8Array; b23: Uint8Array; w: Uint8Array; tint: Uint8Array; ao: Uint8Array; sh: Uint8Array; sh2: Uint8Array; loose: Uint8Array; up: Uint8Array | null; cover: Uint8Array | null; old: Uint16Array[]; lightest: Uint8Array[] }
export interface Rig { bones: string[]; joints: Record<string, [number, number, number]>; arm: [number, number, number]; center: [number, number, number]; scale: number; /** How much longer her legs are than the figure the poses were measured on. */ long: number; /** How far his hands hang further out. */ out?: number }

let rigOnce: Promise<Rig> | null = null;
export const loadRig = (): Promise<Rig> => (rigOnce ??= get('doll/rig.json').then((r) => r.json() as Promise<Rig>));

const pieces = new Map<string, Promise<Piece>>();
/** `fine` is the detailed set for close-ups. */
export function loadPiece(id: string, fine = false): Promise<Piece> {
  const key = (fine ? 'fine/' : '') + id; const hit = pieces.get(key); if (hit) { pieces.delete(key); pieces.set(key, hit); return hit; } // the ones used last are kept longest
  const p = get(`doll/${key}.bin`).then((r) => r.arrayBuffer()).then((b): Piece => {
    const hl = new Uint32Array(b, 0, 1)[0]!; const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))) as Head; let at = 4 + hl; const n = h.n;
    const u16 = (k: number): Uint16Array => { const a = new Uint16Array(b, at, k); at += k * 2; return a; }; const u8 = (k: number): Uint8Array => { const a = new Uint8Array(b, at, k); at += k; return a; };
    const q = u16(n * 3); const pos = new Float32Array(n * 3); for (let i = 0; i < pos.length; i++) pos[i] = h.lo[i % 3]! + (h.hi[i % 3]! - h.lo[i % 3]!) * q[i]! / 65535;
    const ix = u16(h.t * 3); const bid = h.body ? u16(n) : null; const nrm = new Int8Array(b, at, n * 3); at += n * 3;
    const o: Piece = { h, pos, ix, bid, nrm, b01: u8(n), b23: u8(n), w: u8(n * 3), tint: u8(n), ao: u8(n), sh: u8(n), sh2: u8(n), loose: u8(n), up: h.body ? u8(n) : null, cover: h.cover ? u8(h.cover) : null, old: [], lightest: [] };
    if (fine && !h.body) { for (let i = 0; i < 2; i++) { o.old.push(new Uint16Array(b.slice(at, at + n * 2))); at += n * 2; } for (let i = 0; i < 4; i++) o.lightest.push(u8(n)); }
    return o;
  });
  p.catch(() => pieces.delete(key)); pieces.set(key, p);
  if (pieces.size > 40) for (const k of pieces.keys()) if (!k.endsWith('body') && k !== key) { pieces.delete(k); break; }
  return p;
}

/** What a sewn shape is like: how its fabric lies, which part is a small picture sewn on the chest, where a new picture has room, and what it was sewn in. */
interface Cut { legs: boolean; badge: number; mid: boolean; main: number }
const cuts = new WeakMap<Piece, Cut>();
function cutOf(p: Piece): Cut {
  const old = cuts.get(p); if (old) return old; const { parts } = p.h; let v0 = 0; let badge = -1; let legs = true; let blocked = false; let cloth = false; let main = 0;
  parts.forEach(([n, , , zone, , , , lift], k) => {
    if (zone === 0 && lift !== 1 && (parts[main]![3] !== 0 || n > parts[main]![0])) main = k;
    const lo = [9, 9, 9]; const hi = [-9, -9, -9]; let mid = false; let near = false;
    for (let i = v0; i < v0 + n; i++) { const x = p.pos[i * 3]!; const y = p.pos[i * 3 + 1]! - LONG; const z = p.pos[i * 3 + 2]!; [x, y, z].forEach((q, a) => { lo[a] = Math.min(lo[a]!, q); hi[a] = Math.max(hi[a]!, q); }); if (y < 0.36 && Math.abs(x) < 0.012) legs = false; if (z > 0 && Math.abs(x) < 0.03 && y > 0.78 && y < 0.88) near = true; if (z > 0 && Math.abs(x) < 0.02 && y > 0.8 && y < 0.86) mid = true; }
    const [w, h] = [hi[0]! - lo[0]!, hi[1]! - lo[1]!]; const small = zone === 1 && n > 40 && w > 0.025 && w < 0.08 && h > 0.025 && h < 0.08 && lo[2]! > 0.03 && lo[1]! > 0.79 && hi[1]! < 0.92 && !lift;
    if (small && badge < 0) badge = k; else if (zone === 0 && n > 300) cloth ||= mid; else if (near) blocked = true;
    v0 += n;
  });
  const c = { legs, badge, mid: cloth && !blocked, main }; cuts.set(p, c); return c;
}
/** The closed underside of a skirt: the color of its cloth in the shade, or for a print the color it has from far away. */
function lined(cols: string[], main: number, p: Piece, fab?: number): number[] { const q = p.h.parts[main]!; const col = (z: number): number[] => rgb(z >= 8 ? FIXED[z - 8]! : cols[Math.min(z, cols.length - 1)]!); const a = col(q[3]); const b = col(q[4]); const k = PRINTED.has(fab ?? q[5]) ? 0.35 : 0; return a.map((x, i) => (x + (b[i]! - x) * k) * 0.93); }
const PRINTED = new Set([4, 5, 6, 7, 11, 16, 17, 18, 20, 22, 23, 24, 28, 29, 30, 31, 32, 36, 37, 40, 41, 42, 45]);
PRINTED.add(46); // a coarse two-tone tweed
/** The fabric a shape was first sewn in. */
export const sewnIn = (cut: string): Promise<number> => loadPiece(cut).then((p) => p.h.parts[cutOf(p).main]![5]);
/** Knits run around her whatever the garment, so they keep the plain layout. */
const ROUND = new Set([0, 2, 3, 8, 9, 10, 12, 13, 33]);
const LAY: Partial<Record<Slot, number>> = { shoes: 2, bag: 3, clip: 3, hat: 4 };
/** Fabrics that shine by themselves, and plain cloth, keep the gloss of the shape. */
const GLOSSY = new Set([0, 9, 14, 15, 35, 40, 41]);

/** Colours that stay the same whatever is chosen. Zones below 8 come from the garment's own colour list. */
const FIXED = ['#fff8f2', '#ffd166', '#2c2734', '#d9dbe6'];
const rgb = (hex: string): [number, number, number] => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const flip = (b: number): number => (b < 5 ? b : b < 12 ? b + 7 : b === 12 ? 9 : 10);
const same = (b: number): number => (b < 12 ? b : b === 12 ? 16 : 17);
const near = (b: number): number => (b & 127) / 500;

/** Smooth values over her body, so a strap does not wobble. */
function spread(a: Float32Array, body: Piece): Float32Array {
  const ix = body.ix; for (let r = 0; r < 5; r++) { const s = new Float32Array(a.length); const w = new Float32Array(a.length); for (let k = 0; k < ix.length; k += 3) { const [A, B, C] = [ix[k]!, ix[k + 1]!, ix[k + 2]!]; const m = (a[A]! + a[B]! + a[C]!) / 3; s[A]! += m; s[B]! += m; s[C]! += m; w[A]!++; w[B]!++; w[C]!++; } a = s.map((x, i) => (w[i] ? x / w[i]! : a[i]!)); } return a;
}
/** The room there is under a jacket: also just past its open edges, where a loose shirt would otherwise stand out in front of it. */
function room(cov: Float32Array, body: Piece): Float32Array {
  const ix = body.ix; let a = cov.slice(); const n = cov.length;
  for (let r = 0; r < 7; r++) { const s = new Float32Array(n); const w = new Float32Array(n); for (let k = 0; k < ix.length; k++) { const i = ix[k]!; const j = ix[k % 3 === 2 ? k - 2 : k + 1]!; if (i >= n || j >= n) continue; if (a[j]) { s[i]! += a[j]!; w[i]!++; } if (a[i]) { s[j]! += a[i]!; w[j]!++; } } a = a.map((x, i) => (!w[i] ? x : x ? Math.min(x, s[i]! / w[i]! + 0.002) : s[i]! / w[i]! + 0.0015)); }
  return a;
}
/** How far each point of a shirt moves in under a jacket. Pictures, collars and buttons move with the cloth they are sewn on. */
function tuck(p: Piece, cov: Float32Array, gap: Float32Array, main: number, hem: number): { d: Float32Array; hid: Uint8Array } {
  const n = p.h.n; let d = new Float32Array(n); const bid = p.bid!; const seen = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const b = bid[i]!; if (b >= gap.length || !gap[b]) continue; const c = cov[b]!; if (!c) seen[i] = 1; d[i] = Math.max(0, (p.up![i]! - 20) / 500 - Math.max(0.001, c ? Math.min(gap[b]! - 0.009, gap[b]! * 0.6) : gap[b]! - 0.007)); }
  for (let r = 0; r < 4; r++) { const s = new Float32Array(n); const w = new Float32Array(n); for (let k = 0; k < p.ix.length; k++) { const i = p.ix[k]!; const j = p.ix[k % 3 === 2 ? k - 2 : k + 1]!; s[i]! += d[j]!; s[j]! += d[i]!; w[i]!++; w[j]!++; } d = d.map((x, i) => (seen[i] && w[i] ? (x + s[i]! / w[i]!) / 2 : x)); }
  for (let i = 0; i < n; i++) d[i]! *= Math.min(1, Math.max(0, 1 - (hem - p.pos[i * 3 + 1]!) / 0.07)); // below the jacket a full skirt opens again
  let v0 = 0; let m0 = 0; for (let k = 0; k < main; k++) m0 += p.h.parts[k]![0]; const m1 = m0 + p.h.parts[main]![0]; const flip = p.h.parts[main]![2];
  p.h.parts.forEach(([pn, , , , , , , lift], k) => { if (k !== main && !lift) for (let i = v0; i < v0 + pn; i++) {
    const x = flip ? Math.abs(p.pos[i * 3]!) : p.pos[i * 3]!; const y = p.pos[i * 3 + 1]!; const z = p.pos[i * 3 + 2]!; let s = 0; let w = 0; let any = 0;
    for (let j = m0; j < m1; j++) { const e = (p.pos[j * 3]! - x) ** 2 + (p.pos[j * 3 + 1]! - y) ** 2 + (p.pos[j * 3 + 2]! - z) ** 2; if (e < 0.0009) { const q = 1 / (e * e + 1e-10); s += q * d[j]!; w += q; any = 1; } } if (any) d[i] = s / w;
  } v0 += pn; });
  // What lies well inside is never seen, so it is left out.
  let hid = new Uint8Array(n).map((_, i) => (cov[bid[i]!] ? 1 : 0)); for (let r = 0; r < 2; r++) { const h = hid.slice(); for (let k = 0; k < p.ix.length; k++) { const i = p.ix[k]!; const j = p.ix[k % 3 === 2 ? k - 2 : k + 1]!; if (!hid[i]) h[j] = 0; if (!hid[j]) h[i] = 0; } hid = h; }
  return { d, hid };
}
/** Lays a strap over the clothes below it, evenly along its length. */
function drape(p: Piece, v0: number, pn: number, t0: number, pt: number, body: Piece, under: Float32Array): Float32Array {
  let d = new Float32Array(pn * 3);
  for (let i = 0; i < pn; i++) { const b = p.bid ? p.bid[v0 + i]! : 65535; if (b >= under.length) continue; const sg = p.pos[(v0 + i) * 3]! < 0 ? -1 : 1; for (let a = 0; a < 3; a++) d[i * 3 + a] = (a ? 1 : sg) * body.nrm[b * 3 + a]! / 127 * under[b]!; }
  for (let r = 0; r < 14; r++) { const s = new Float32Array(pn * 3); const w = new Float32Array(pn); for (let k = t0 * 3; k < (t0 + pt) * 3; k += 3) for (let a = 0; a < 3; a++) { const A = p.ix[k + a]! - v0; const B = p.ix[k + (a + 1) % 3]! - v0; w[A]!++; w[B]!++; for (let c = 0; c < 3; c++) { s[A * 3 + c]! += d[B * 3 + c]!; s[B * 3 + c]! += d[A * 3 + c]!; } } d = d.map((x, i) => (w[i / 3 | 0] ? (x + s[i]! / w[i / 3 | 0]!) / 2 : x)); }
  return d;
}
/** How far a bag has to move out to clear the clothes behind it. */
function anchor(p: Piece, v0: number, n: number, body: Piece, under: Float32Array): number[] {
  const c = [0, 0, 0]; for (let i = v0; i < v0 + n; i++) for (let a = 0; a < 3; a++) c[a]! += p.pos[i * 3 + a]! / n; if (p.h.hold) for (let a = 0; a < 3; a++) c[a] = p.h.hold[a]!;
  let best = 0; let d = 9; for (let i = 0; i < body.h.parts[0]![0]; i++) { const e = (body.pos[i * 3]! - Math.abs(c[0]!)) ** 2 + (body.pos[i * 3 + 1]! - c[1]!) ** 2 + (body.pos[i * 3 + 2]! - c[2]!) ** 2; if (e < d) { d = e; best = i; } }
  const o = under[best]!; return [Math.sign(c[0]!) * body.nrm[best * 3]! / 127 * o, 0, body.nrm[best * 3 + 2]! / 127 * o];
}

/** Where the shade of her hair falls: for each point, its place in the first sculpt's list and the lightest it can be there. */
export interface Shade { old: Uint16Array; ao: Uint8Array; sh: Uint8Array; base: Uint8Array }
export interface Dressed { geo: THREE.BufferGeometry; hat: Hat | null; bulk: number; /** 0 to 1: how short the steps are that a wide gown makes her take. */ stiff: number; shade: Shade | null }
/** Everything she wears plus the skin that shows, as one mesh. Clothes on top press flat what is under them. `alone` leaves her out, for the small pictures. */
export async function sew(outfit: Outfit, look: Look, o: { alone?: boolean; fine?: boolean } = {}): Promise<Dressed> {
  const { alone = false, fine = false } = o; const skin = palettes.skin[look.skin]!; const nails = palettes.nail[look.nails]!;
  const worn = (Object.keys(outfit) as Slot[]).filter((s) => outfit[s] && !(s === 'clip' && outfit.hat)).map((s) => outfit[s]!).flatMap((w) => { const g = garment.get(w.id); return g ? [{ g: outfit.coat && (g.cut ?? g.id) === 'baggy-hoodie' ? { ...g, cut: 'star-hoodie', bare: true } : g.id === SCRUNCHIE && !alone ? { ...g, cut: scrunchieCut(look) } : g, col: w.col }] : []; }); // no room for clips under a hat, nor for a very baggy hoodie under a jacket: that one is worn slimmer
  const [body, ...got] = await Promise.all([loadPiece('body', fine), ...worn.map(({ g }) => loadPiece(g.cut ?? g.id, fine))]) as [Piece, ...Piece[]];
  if (!alone) worn.forEach(({ g }, i) => { if (g.cut === SCRUNCHIE) got[i] = tied(got[i]!, look); }); // round the ponytail or bun she has
  const list = [{ p: body, cols: [skin, nails], layer: 0, g: null }, ...got.map((p, i) => { const { g, col } = worn[i]!; return { p, cols: g.cols[col] ?? g.cols[0]!, layer: p.h.layer ?? 1, g }; })];
  const bn = body.h.n; const max = list.reduce((a, l) => a + l.p.h.n * 2, 0); const maxT = list.reduce((a, l) => a + l.p.h.t * 2, 0);
  const pos = new Float32Array(max * 3); const nrm = new Int8Array(max * 4); const cA = new Uint8Array(max * 4); const cB = new Uint8Array(max * 4); const data = new Uint8Array(max * 4); const si = new Uint8Array(max * 4); const sw = new Uint8Array(max * 4);
  const ix: number[] | Uint32Array = new Uint32Array(maxT * 3); let n = 0; let k = 0; let bulk = 0; let stiff = 0; let hat: Hat | null = null;
  const old = fine ? new Uint16Array(max).fill(65535) : null; const lit = fine ? new Uint8Array(max * 2) : null;
  const coat = list.find((l) => l.g?.slot === 'coat' || l.p.h.sleeve); const cuff = coat?.p.h.sleeve ?? 9;
  let hem = 9; if (coat) for (let i = 1; i < coat.p.pos.length; i += 3) hem = Math.min(hem, coat.p.pos[i]!);
  for (const l of list) { if (alone && !l.layer) continue;
    const { p } = l; const h = p.h; if (h.hat && (!hat || h.hat.n[3]! < 8)) hat = h.hat; bulk = Math.max(bulk, h.bulk ?? 0); stiff = Math.max(stiff, h.stiff ?? 0);
    // How far the layers above reach over each point of her body.
    const cov = new Float32Array(bn); const deep = new Uint8Array(bn); let any = false;
    for (const o of list) if (o.layer > l.layer && o.p.cover) { any = true; for (let i = 0; i < bn; i++) { const c = o.p.cover[i]!; if (!c) continue; cov[i] = Math.max(cov[i]!, near(c)); if (c > 127) deep[i] = 1; } }
    const inside = coat && p.bid && p.up && l.g && l.layer < coat.layer ? tuck(p, cov, room(cov, body), cutOf(p).main, hem) : null;
    // Bags and straps lie on top of everything below them.
    let under: Float32Array | null = null;
    if (h.parts.some((q) => q[7])) { under = new Float32Array(bn); for (const o of list) if (o.layer < l.layer && o.p.cover) for (let i = 0; i < bn; i++) under[i] = Math.max(under[i]!, near(o.p.cover[i]!)); const own = under; under = spread(own, body).map((x, i) => Math.max(x, own[i]!)); under = spread(under, body).map((x) => (x > 0.002 ? x + 0.003 : x)); }
    let v0 = 0; let t0 = 0; const cut = l.g && cutOf(p); const fab = l.g?.fab; const lay = !l.g || !cut ? 0 : l.g.slot === 'bottom' && cut.legs ? 1 : LAY[l.g.slot] ?? 0; const motif = l.g?.motif ?? 0;
    for (const [k0, [pn, pt, half, zone, zone2, sewn, shine, lift]] of h.parts.entries()) {
      if (cut && l.g!.bare && k0 === cut.badge) { v0 += pn; t0 += pt; continue; }
      // Another fabric goes on the main cloth. Small ribbed edges stay ribbed, and straps stay plain.
      const swap = fab !== undefined && zone === 0 && lift !== 1 && !(sewn === 3 && k0 !== cut!.main && pn < h.parts[cut!.main]![0] * 0.4); const pat = swap ? fab : sewn; const gloss = swap && !GLOSSY.has(fab) ? Math.min(shine, 0.06) : shine; const code = pat + (ROUND.has(pat) ? 0 : lay * 48); const mark = motif && zone === 0 && !lift && pn > 100 ? motif * 8 + (cut!.mid ? 0 : 64) : 0;
      if (lift === 3 && outfit.coat) { v0 += pn; t0 += pt; continue; } // a hood tucks away under a coat
      const whole = lift === 2 && under ? anchor(p, v0, pn, body, under) : null;
      const push = lift === 1 && under ? drape(p, v0, pn, t0, pt, body, under) : null;
      const at = [n, 0]; const A = rgb(zone >= 8 ? FIXED[zone - 8]! : l.cols[Math.min(zone, l.cols.length - 1)]!); const B = rgb(zone2 >= 8 ? FIXED[zone2 - 8]! : l.cols[Math.min(zone2, l.cols.length - 1)]!); const isSkin = l.layer === 0 && zone === 0;
      const lining = l.g && (l.g.slot === 'dress' || l.g.slot === 'bottom') && !cut!.legs ? lined(l.cols, cut!.main, p, l.g.fab) : null;
      const gone = new Uint8Array(pn); const touch = new Uint8Array(pn);
      if (any) for (let i = 0; i < pn; i++) {
        const b = p.bid ? p.bid[v0 + i]! : v0 + i; if (b >= bn) continue; const c = cov[b]!; if (!c) continue;
        if (deep[b] || inside?.hid[v0 + i]) gone[i] = 1; else touch[i] = 1;
      }
      // long sleeves stay inside the sleeves of a coat
      const short = coat && l.layer && l.layer < coat.layer && lift === 0; if (short) for (let i = 0; i < pn; i++) { const v = (v0 + i) * 3; const x = Math.abs(p.pos[v]!); if (x > 0.2 && p.pos[v + 1]! - LONG > 0.55 && (x - 0.12) * 0.64279 - (p.pos[v + 1]! - LONG - 0.925) * 0.76604 > cuff - 0.03) gone[i] = 2; }
      const nail = l.layer === 0 && zone === 1; const fing = nail ? h.parts.filter((q) => q[3] === 1).indexOf(h.parts.find((q, k) => q[3] === 1 && h.parts.slice(0, k).reduce((a, e) => a + e[0], 0) === v0)!) : 0;
      let n0 = 9; let n1 = -9; if (nail) for (let i = v0; i < v0 + pn; i++) { const e = p.pos[i * 3]! * 0.64279 - p.pos[i * 3 + 1]! * 0.76604; n0 = Math.min(n0, e); n1 = Math.max(n1, e); }
      for (let side = 0; side <= half; side++) {
        const m = side ? -1 : 1; if (side) at[1] = n;
        for (let i = 0; i < pn; i++) {
          const v = v0 + i; const s = n + i; let x = p.pos[v * 3]!; let y = p.pos[v * 3 + 1]!; let z = p.pos[v * 3 + 2]!; const left = x * m >= 0;
          const b = p.bid ? p.bid[v]! : 65535;
          if (inside ? inside.d[v]! > 0 && b < bn : any && b < bn && cov[b]! > 0) { // press it in under the layer above
            const over = inside ? inside.d[v]! : (p.up![v]! - 20) / 500 - Math.max(0.001, cov[b]! - 0.007); if (over > 0) { const sg = x < 0 ? -1 : 1; x -= sg * body.nrm[b * 3]! / 127 * over; y -= body.nrm[b * 3 + 1]! / 127 * over; z -= body.nrm[b * 3 + 2]! / 127 * over; }
          }
          if (whole) { x += whole[0]! * (half && x < 0 ? -1 : 1); y += whole[1]!; z += whole[2]!; } else if (push) { x += push[i * 3]!; y += push[i * 3 + 1]!; z += push[i * 3 + 2]!; }
          pos[s * 3] = x * m; pos[s * 3 + 1] = y; pos[s * 3 + 2] = z; nrm[s * 4] = p.nrm[v * 3]! * m; nrm[s * 4 + 1] = p.nrm[v * 3 + 1]!; nrm[s * 4 + 2] = p.nrm[v * 3 + 2]!;
          const t = p.tint[v]! / 127.5; const ao = p.ao[v]! * (touch[i] ? 0.62 : 1);
          if (nail) A.splice(0, 3, ...rgb(nailColor(look, fing, (p.pos[v * 3]! * 0.64279 - p.pos[v * 3 + 1]! * 0.76604 - n0) / (n1 - n0))));
          if (old) { const bv = l.layer ? b : v; if (bv < bn) { const e = side ? 1 : 0; old[s] = body.old[e]![bv]!; lit![s * 2] = body.lightest[e]![bv]!; lit![s * 2 + 1] = body.lightest[2 + e]![bv]!; } }
          const under = lining && p.loose[v]! > 45 && p.nrm[v * 3 + 1]! < -88; // the closed underside of a skirt, in the plain color of its cloth
          for (let a = 0; a < 3; a++) { cA[s * 4 + a] = under ? lining[a]! : Math.min(255, A[a]! * t); cB[s * 4 + a] = under ? lining[a]! : Math.min(255, B[a]! * t); }
          cA[s * 4 + 3] = code; cB[s * 4 + 3] = gloss * 255; data[s * 4] = ao; data[s * 4 + 1] = side ? p.sh2[v]! : p.sh[v]!; data[s * 4 + 2] = isSkin ? 255 : mark; data[s * 4 + 3] = p.loose[v]!;
          const f = left ? same : flip; const w = [p.w[v * 3]!, p.w[v * 3 + 1]!, p.w[v * 3 + 2]!]; si[s * 4] = f(p.b01[v]! & 15); si[s * 4 + 1] = f(p.b01[v]! >> 4); si[s * 4 + 2] = f(p.b23[v]! & 15); si[s * 4 + 3] = f(p.b23[v]! >> 4); sw[s * 4] = 255 - w[0]! - w[1]! - w[2]!; sw[s * 4 + 1] = w[0]!; sw[s * 4 + 2] = w[1]!; sw[s * 4 + 3] = w[2]!;
        }
        for (let i = 0; i < pt; i++) { // skip whatever is well covered
          const a = p.ix[(t0 + i) * 3]! - v0; const b = p.ix[(t0 + i) * 3 + 1]! - v0; const c = p.ix[(t0 + i) * 3 + 2]! - v0; if ((gone[a] && gone[b] && gone[c]) || gone[a]! + gone[b]! + gone[c]! > 3) continue;
          ix[k++] = n + a; ix[k++] = n + (side ? c : b); ix[k++] = n + (side ? b : c);
        }
        n += pn;
      }
      v0 += pn; t0 += pt;
    }
  }
  // Leave out the points nothing uses.
  const to = new Int32Array(n).fill(-1); let m = 0; for (let i = 0; i < k; i++) if (to[ix[i]!]! < 0) to[ix[i]!] = m++;
  const g = new THREE.BufferGeometry(); const pick = <T extends Float32Array | Int8Array | Uint8Array | Uint16Array>(src: T, size: number): T => { const out = new (src.constructor as new (n: number) => T)(m * size); for (let i = 0; i < n; i++) { const d = to[i]!; if (d >= 0) for (let a = 0; a < size; a++) out[d * size + a] = src[i * size + a]!; } return out; };
  g.setAttribute('position', new THREE.BufferAttribute(pick(pos, 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(pick(nrm, 4), 4, true)); g.setAttribute('colA', new THREE.BufferAttribute(pick(cA, 4), 4, true)); g.setAttribute('colB', new THREE.BufferAttribute(pick(cB, 4), 4, true)); g.setAttribute('data', new THREE.BufferAttribute(pick(data, 4), 4, true)); g.setAttribute('si', new THREE.BufferAttribute(pick(si, 4), 4)); g.setAttribute('sw', new THREE.BufferAttribute(pick(sw, 4), 4, true));
  const I = m > 65535 ? new Uint32Array(k) : new Uint16Array(k); for (let i = 0; i < k; i++) I[i] = to[ix[i]!]!; g.setIndex(new THREE.BufferAttribute(I, 1));
  const shade = old && lit ? { old: pick(old, 1), ao: new Uint8Array(m), sh: new Uint8Array(m), base: (g.getAttribute('data').array as Uint8Array).slice() } : null; if (shade) { const two = pick(lit!, 2); for (let i = 0; i < m; i++) { shade.ao[i] = two[i * 2]!; shade.sh[i] = two[i * 2 + 1]!; } }
  if (look.guy) manly(g);
  return { geo: g, hat, bulk, stiff, shade };
}

export const BONES = 19;
/** LONG and SHORT in tools/doll.py: her legs are longer and her neck shorter than the figure these numbers were measured on. */
export const LONG = 0.105; const SHORT = 0.024;
/** Cloth and skin that bend with her bones. Fabrics are drawn from her resting shape, so stripes and knits stay put as she moves. */
export const wearMat = (on = true): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  defines: on ? { WORLD: '' } : {} as Record<string, string>,
  uniforms: { uAmbient: world.uAmbient, uLampPos: world.uLampPos, uLampCol: world.uLampCol, bones: { value: new Float32Array(BONES * 12) }, sway: { value: new THREE.Vector2() }, lap: { value: 0 }, ...cabUniforms() },
  vertexShader: `${CAB}
attribute vec4 colA,colB,data,si,sw; uniform vec4 bones[${BONES * 3}]; uniform vec2 sway; uniform float lap; varying vec3 vN,vW,vR,vA,vB; varying vec4 vD; varying float vG; flat varying int vP,vM,vU;
void main(){ vA=colA.rgb; vB=colB.rgb; vG=colB.a; int id=int(colA.a*255.+.5); vU=id/48; vP=id-vU*48; if(vP==43){ vP=40; vU=6; } else if(vP==44){ vP=42; vU=6; } vM=int(data.z*255.+.5); vD=data; vD.z=step(.9,data.z); vR=position; vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);
for(int i=0;i<4;i++){ int b=int(si[i]+.5)*3; r0+=bones[b]*sw[i]; r1+=bones[b+1]*sw[i]; r2+=bones[b+2]*sw[i]; }
vec4 q=vec4(position,1.); q.xz*=1.-lap*min(1.,data.w*2.)*vec2(.20,.42*(1.-.75*step(0.,position.z)*smoothstep(.36,.12,position.y))); // a skirt lies flat over her lap, with room for her feet below
 vec3 p=vec3(dot(r0,q),dot(r1,q),dot(r2,q)); vec3 n=vec3(dot(r0.xyz,normal),dot(r1.xyz,normal),dot(r2.xyz,normal));
// seated, the part below her knees hangs straight down in front of her shins instead of standing out, and the closed underside is as light as the cloth
float cloth=smoothstep(.7,1.,lap)*smoothstep(.36,.66,data.w*2.),down=smoothstep(.375,.255,position.y)-.75*smoothstep(.371,.218,position.y); p.y-=cloth*down*(.339-position.y+q.z); p.z+=cloth*down*(q.z-.339+position.y);
float low=cloth*smoothstep(.24,.06,position.y); p.x+=low*clamp(position.x*12.,-1.,1.)*.03; p.z+=low*smoothstep(0.,.08,position.z)*.05;
float under=lap*smoothstep(-.35,-.75,normal.y)*step(.2,data.w); vD.xy=mix(vD.xy,max(vD.xy,vec2(.78,.7)),under);
p.xz+=sway*data.w; vec4 w=modelMatrix*vec4(p,1.); w.xyz=inCab(w.xyz); vW=w.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float; varying vec3 vN,vW,vR,vA,vB; varying vec4 vD; varying float vG; flat varying int vP,vM,vU; ${LIGHT}
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float W; float band(float x,float w,float n){ float f=W*n*.75+1e-5; x=abs(fract(x)-.5)*2.; return smoothstep(w+f*2.,w-f*2.,x); }
float calm(float x){ return 1.-smoothstep(.25,.9,fwidth(x)); }
// a stripe that turns into its own average before it could flicker. w: how much of each repeat it fills
float line(float x,float w,float n){ float f=W*n; x=abs(fract(x)-.5)*2.; return mix(1.-smoothstep(w-f*1.3,w+f*1.3,x),w,smoothstep(.22,.6,f)); }
float fade(float n){ return 1.-smoothstep(.16,.5,W*n); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
// one stitch of a Fair Isle knit: 0 ground, .5 the shade between, 1 the second color
float isle(vec2 c){ vec2 i=floor(c); float x=abs(mod(i.x,8.)-4.),y=mod(i.y,24.),d=abs(y-8.)+x; if(y<1.||y==16.) return 1.; if(y==2.||y==14.) return mod(i.x,2.)<1.?.5:0.; if(y>3.&&y<13.) return d==4.||d<1.5?1.:d>6.5&&d<8.5?.5:0.; if(y>17.&&y<23.) return x==abs(y-20.)+1.?1.:x>2.5&&y==20.?.5:0.; return 0.; }
float hound(vec2 c){ vec2 a=step(.5,fract(c)); return a.x==a.y?a.x:step(.5,fract((c.x+c.y)*2.)); }
// a paisley drop, less than zero inside
float drop(vec2 p){ p.x+=.55*(p.y+.14)*max(0.,p.y+.14); float y=p.y+.14,w=y<0.?.205*sqrt(max(0.,1.-y*y/.046)):.205*pow(max(0.,1.-y/.52),.75); return max(abs(p.x)-w,-y-.2145)*.85; }
// the small pictures for the chest, about one unit each way. x: how far outside, y: more than zero where the first color shows through
vec2 motif(int m,vec2 p){ vec2 q=vec2(abs(p.x),p.y); float d=1.,e=-1.;
if(m==1){ q=q*.62+vec2(0.,.50); d=q.x+q.y>1.?length(q-vec2(.25,.75))-.3536:length(q-.5*max(q.x+q.y,0.))*sign(q.x-q.y); if(q.x+q.y<=1.) d=q.x>q.y?d:max(d,-length(q-vec2(0.,1.))); }
else if(m==2){ float a=atan(p.x,p.y+.06),r=length(p+vec2(0.,.06)); a=abs(fract(a/1.25664+.5)-.5)*1.25664; vec2 z=r*vec2(sin(a),cos(a)); d=dot(z-vec2(0.,1.),vec2(.8290,.5592))-.02; }
else if(m==3){ float a=atan(p.x,p.y),r=length(p); d=r-(.66+.27*cos(5.*a)); e=.24-r; }
else if(m==4){ d=max(abs(q.y-.12)-(.12+.42*q.x)+.03,q.x-.92); d=max(d,length(q-vec2(.45,.12))-.60); d=min(d,seg(q,vec2(.08,0.),vec2(.44,-.78))-.13); e=.05-abs(length((q-vec2(0.,.12))*vec2(1.,.9))-.24); }
else if(m==5){ d=max(length(p)-.92,.74-length(p-vec2(.42,.22))); }
else if(m==6){ d=min(length(p-vec2(-.46,-.46))-.40,length(p-vec2(.44,-.52))-.40); d=min(d,min(seg(p,vec2(-.40,-.2),vec2(.12,.78)),seg(p,vec2(.42,-.2),vec2(.12,.78)))-.065); vec2 l=p-vec2(.46,.74); l=vec2(l.x+l.y*.35,l.y-l.x*.35); d=min(d,(length(l/vec2(.40,.19))-1.)*.19); e=.07-length(p-vec2(-.60,-.32)); }
else if(m==7){ d=length(p)-.95; e=max(.11-length((q-vec2(.33,.20))*vec2(1.,.72)),min(.075-abs(length(p-vec2(0.,-.02))-.54),-.18-p.y)); }
return vec2(d,e); }
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW),H=normalize(L+V); float ao=vD.x,sh=vD.y,sk=vD.z,gl=vG; vec3 g=vA; float k=1.,sheen=0.,glow=0.;
if(vP>0){ W=max(length(dFdx(vR)),length(dFdy(vR))); float Y=vR.y-${LONG};
  // where on the cloth: round (u) and along (v), for sleeves and body apart
  vec3 q=vec3(abs(vR.x),Y,vR.z)-vec3(.120,.925,-.006); float s=dot(q,vec3(.64279,-.76604,0.)),o=dot(q,vec3(.76604,.64279,0.)); bool arm=abs(vR.x)>.06&&s+.35*o>.004&&(Y>.93||o+clamp(.9*(s-.02),0.,.068)+.012>-.014);
  float an=arm?atan(o,q.z):atan(vR.x,vR.z); float u=an*(arm?.052:.135),v=arm?s:vR.y; bool leg=!arm&&Y<.47&&vP==1;
  // a kimono sleeve: round her arm in front, then flat where it hangs
  if(vU==6){ arm=true; v=s; float t=.616*o-.788*q.z+.52*max(0.,s-.295),b=.788*o+.616*q.z; u=t<0.?(atan(b,-t)-1.5708)*.062:b>0.?t:t-.1948; }
  // trousers go round each leg, and shoes, bags and hats have a layout of their own
  if(vU==1){ arm=false; float x=abs(vR.x),c=.110-.058*clamp(Y,0.,.4),t=atan(x-c,vR.z); if(t<-1.5708) t+=6.2832; an=t; u=mix(c+t*.072,atan(x,vR.z)*.135,smoothstep(.39,.47,Y)); }
  else if(vU==2){ arm=false; float d=abs(vR.x)-.110-.12*max(vR.z,0.),t=smoothstep(.085,.135,vR.y); u=.058*mix(atan(d,max(vR.y-.012,.004)),atan(d,vR.z+.012),t); v=vR.y-vR.z; an=u*7.4; }
  else if(vU==3){ arm=false; u=vR.x+.6*vR.z; v=vR.y+.35*vR.z; an=u*7.4; }
  else if(vU==4){ arm=false; an=atan(vR.x,vR.z+.01); u=an*.27; v=(vR.y-length(vR.xz+vec2(0.,.01)))*1.2; W*=1.2; }
  if(vP==1){ vec2 c=vec2(abs(vR.x)-mix(.094,.082,smoothstep(.13,.47,Y)),vR.z); float line=smoothstep(.0034,.0016,abs(vR.z-.002))*step(0.,leg?c.x:abs(vR.x)-.09); k*=1.-.20*line; float a=(u+v)*330.; k*=1.+.05*sin(a)*calm(a)+.05*(hash(floor(vec2(u,v)*420.))-.5)*calm(u*420.); }
  else if(vP==2){ float a=u*300.,b=v*230.; float r=sin(a+1.6*abs(fract(b*.16)-.5)); k*=1.+.10*r*calm(a); }
  else if(vP==3){ float a=an*(arm?28.:64.); k*=1.+.13*cos(a)*calm(a*.5); }
  else if(vP==4){ g=mix(vA,vB,band(v*24.,.5,24.)); }
  else if(vP==5){ vec2 c=vec2(u*26.,v*26.); c.x+=.5*mod(floor(c.y),2.); vec2 f=fract(c)-.5; float w=W*21.; g=mix(vA,vB,smoothstep(.21+w,.21-w,length(f))); }
  else if(vP==6){ g=mix(vA,vB,.5*band(u*24.,.5,24.)+.5*band(v*24.,.5,24.)); }
  else if(vP==7){ vec2 c=vec2(u*15.,v*15.); c.x+=.5*mod(floor(c.y),2.); vec2 f=fract(c)-.5+(hash(floor(c))-.5)*.25; float t=atan(f.x,f.y)+hash(floor(c)+3.)*6.,r=length(f),w=W*12.; float R=.22*(.72+.28*cos(5.*t)); g=mix(vA,vB,smoothstep(R+w,R-w,r)); g=mix(g,vec3(1.,.82,.4),smoothstep(.065+w,.065-w,r)); }
  else if(vP==8){ k*=1.+(.10*(hash(floor(vec2(u,v)*330.))-.5)+.10*(hash(floor(vec2(u+v,v-u)*150.))-.5))*calm(u*200.); sheen=.5; }
  else if(vP==9){ vec2 c=vec2(u,v)*150.; float r=hash(floor(c)); N=normalize(N+(vec3(r,hash(floor(c)+7.),hash(floor(c)+13.))-.5)*.75); gl=.9; k*=.86+.30*r; }
  else if(vP==10){ float a=u*62.8,b=v*95.; float r=cos(a)*.6+.4*sin(b+2.5*sin(a)); k*=1.+.13*r*calm(b); }
  else if(vP==11){ g=mix(vA,vB,.55*band(u*13.,.42,13.)+.35*band(v*13.,.42,13.)); g=mix(g,vec3(1.,.97,.92),.55*max(band(u*13.+.5,.07,13.),band(v*13.+.5,.07,13.))); }
  else if(vP==12){ float a=length(vR.xz)*260.,b=atan(vR.x,vR.z)*46.; k*=1.+.13*sin(a+vR.y*200.)*calm(a)+.07*sin(b+3.14*floor(a/6.283))*calm(b); }
  else if(vP==13){ gl=1.; k*=.75+.5*smoothstep(-.02,.03,Y+${SHORT}-1.255); }
  else if(vP==14){ N=normalize(N+.13*vec3(sin(u*58.+3.*sin(v*13.)),0.,cos(u*41.+v*17.))); float q=max(0.,dot(N,H)); glow=.42*pow(q,7.)+.30*pow(q,34.); k*=.80; gl=.12; }
  else if(vP==15){ float r=calm(u*230.); k*=.90+r*(.10*(hash(floor(vec2(u,v)*230.))-.5)+.05*sin(u*190.+3.*sin(v*140.))*sin(v*170.+3.*sin(u*130.))); float q=max(0.,dot(N,H)); glow=.10*pow(q,6.)+.16*pow(q,40.); gl=.35; }
  else if(vP==16){ vec2 c=vec2(u+v,(v-u)*.5)*300.; float r=fade(300.),h=hash(floor(c)),j=hash(floor(c*.5)+5.),e=sin(u*237.+3.*abs(fract(v*18.)-.5)*3.14)*fade(70.); g=mix(vA,vB,.24+r*(.42*smoothstep(.55,1.,h)-.17)+.12*e); k*=1.+r*.10*(j-.5); sheen=.4; }
  else if(vP==46){ vec2 c=vec2(u,v)*118.,i=floor(c*.5+vec2(.5*mod(floor(c.y*.5),2.),0.)); float far=fade(62.),h=hash(i),t=.5+.62*sin(c.x*3.1416)*sin(c.y*3.1416)+.22*(h-.5); g=mix(vA,vB,mix(.40,clamp(t,.08,.92),far)); g=mix(g,vec3(1.,.98,.95),far*.17*step(.88,hash(i+17.))); k*=1.+.09*far*sin(c.x*6.2832)*sin(c.y*6.2832); sheen=.5; } // two threads over and under, with a light fleck here and there
  else if(vP==17){ g=mix(vA,vB,.85*line(u*40.1,.10,40.1)); }
  else if(vP==18){ vec2 c=vec2(u*24.76,v*22.); c.y+=.5*mod(floor(c.x),2.); vec2 i=floor(c); float h=hash(i),t=h*6.2832; vec2 f=fract(c)-.5-(vec2(hash(i+3.),hash(i+9.))-.5)*.22; f=mat2(cos(t),sin(t),-sin(t),cos(t))*f; f.x*=.80; float w=W*24.,r=length(f),a=atan(f.y,f.x); float R=.33+.05*sin(a*3.+h*9.),ring=smoothstep(R+w,R-w,r)*smoothstep(.17-w,.17+w,r+.025*sin(a*4.)); ring*=smoothstep(-.55,-.35,cos(a*(h>.5?2.:3.)+h*20.)); float far=fade(24.);
    g=mix(vA,vB,.24*smoothstep(R+w,R-w,r)*far); g=mix(g,vB,mix(.30,ring,far)); }
  else if(vP==19){ float a=u*96.7*6.2832; k*=1.+.20*cos(a)*calm(a*.5); sheen=.45; }
  else if(vP==20){ float p=u*20.05+v*11.,q=u*20.05-v*11.,w=W*24.; vec2 z=vec2(abs(fract(p*.5)-.5)-.25,abs(fract(q*.5)-.5)-.25); z=clamp(z/w+0.,-.5,.5); g=mix(vA,vB,(.5-2.*z.x*z.y)*.92); float l=max(line(p+.5,.055,24.),line(q+.5,.055,24.)); g=mix(g,mix(vec3(1.,.98,.94),vA*.5+vB*.2,step(.72,dot(vA,vec3(.33)))),.6*l*fade(24.)); }
  else if(vP==21){ vec2 c=vec2(u,arm?v-.15:v-.93); float r=length(c),t=atan(c.y,c.x); float n=sin(r*58.+t*2.+.55*sin(t*3.+r*41.)+.5*sin(u*67.+v*23.))+.35*sin(u*44.+2.*sin(v*37.)); g=mix(vA,vB,smoothstep(-.75,.85,n)); g=mix(g,vec3(1.,.985,.96),.42*smoothstep(.55,.05,abs(n-.05))); }
  else if(vP==22){ g=mix(vA,vB,line(v*43.,.34,43.)); }
  else if(vP==23){ vec2 c=vec2(u*40.1,v*38.); c.x+=.5*mod(floor(c.y),2.); vec2 i=floor(c); float h=hash(i),w=W*38.,far=fade(30.); vec2 f=fract(c)-.5+(vec2(h,hash(i+5.))-.5)*.34; float t=atan(f.x,f.y)+h*6.,r=length(f),R=.25*(.80+.20*cos(5.*t)),on=step(.30,hash(i+11.)); g=mix(vA,vB,mix(.12,on*smoothstep(R+w,R-w,r),far)); g=mix(g,vec3(1.,.86,.45),far*on*smoothstep(.07+w,.07-w,r)); g=mix(g,mix(vA,vB,.45),far*(1.-on)*smoothstep(.085+w,.085-w,r)); }
  else if(vP==24){ g=mix(vA,vB,.9*max(line(u*20.05,.075,20.),line(v*19.,.075,20.))); }
  else if(vP==25){ vec2 c=vec2(u*44.8,v*42.); c.x+=.5*mod(floor(c.y),2.); vec2 f=fract(c)-.5; float w=W*42.,r=length(f*vec2(1.,1.15)),far=fade(46.),t=atan(f.x,f.y),hole=smoothstep(.235+w,.235-w,r*(1.+.16*cos(4.*t))); g=mix(vA,vB*.86,mix(.16,hole*.8,far)); k*=1.+far*(.20*(smoothstep(.22,.34,r)-smoothstep(.40,.54,r)-.35)+.05*sin(t*12.)); sheen=.3; }
  else if(vP==26){ float w=W*1.2,t; if(vU==1) t=smoothstep(-w,w,vR.x); else if(vU==2) t=smoothstep(.050-w,.050+w,vR.z); else if(vU>2) t=smoothstep(-w*6.,w*6.,abs(fract(v*6.+.3)-.5)-.25); else if(arm) t=smoothstep(.13-w,.13+w,s); else t=smoothstep(.735+w,.735-w,Y)*smoothstep(.43-w,.43+w,Y); g=mix(vA,vB,t); }
  else if(vP==27){ vec2 c=vec2(u,v); c+=.030*vec2(sin(v*33.+1.7*sin(u*21.)),sin(u*37.+2.*sin(v*24.)))+.010*vec2(sin(v*92.+3.),sin(u*84.)); float n=sin(c.x*41.+c.y*29.),m=sin(c.x*-23.+c.y*47.+1.3),w=W*60.; g=mix(vA,vB,.16+.16*sin(c.x*19.-c.y*16.)); float z=.5+.5*sin(c.x*13.+c.y*11.+1.); g=mix(g,vB,.55*z*pow(1.-abs(n),3.5)+.42*(1.-z)*pow(1.-abs(m),7.)); g=mix(g,vA,.5*pow(1.-abs(sin(c.x*31.-c.y*38.)),4.)); gl=max(gl,.25); }
  else if(vP==28){ vec2 c=vec2(u*122.65,v*122.),a=dFdx(c)*.25,b=dFdy(c)*.25; if(abs(a.x)>1.) a=vec2(0.); if(abs(b.x)>1.) b=vec2(0.); float far=smoothstep(.45,1.3,W*122.),t=(isle(c+a+b)+isle(c+a-b)+isle(c-a+b)+isle(c-a-b))*.25; g=mix(vA,vB,mix(t,.32,far)); vec2 f=fract(c); k*=1.+(.16*(abs(fract(f.x-.0)-.5)-.25)-.10*smoothstep(.35,.0,abs(fract(f.y+abs(f.x-.5)*.8)-.5)-.1))*fade(100.); sheen=.3; }
  else if(vP==29){ vec2 c=vec2(u*30.66,v*30.6),a=dFdx(c)*.25,b=dFdy(c)*.25; if(abs(a.x)>1.) a=vec2(0.); if(abs(b.x)>1.) b=vec2(0.); float t=(hound(c+a+b)+hound(c+a-b)+hound(c-a+b)+hound(c-a-b))*.25; g=mix(vA,vB,mix(t,.5,smoothstep(.16,.5,W*30.6))); k*=1.+.07*sin((u+v)*620.)*calm((u+v)*310.); sheen=.3; }
  else if(vP==30){ vec2 c=vec2(u*15.33,v*13.2); c.x+=.5*mod(floor(c.y),2.); vec2 i=floor(c); float h=hash(i),w=W*15.,far=fade(15.); vec2 f=fract(c)-.5; f.x*=h>.5?1.:-1.; f=mat2(.82,.57,-.57,.82)*f*.90; float d=drop(f); g=mix(vA,vB,far*smoothstep(w,-w,d)+(1.-far)*.45); float inn=smoothstep(w,-w,abs(d+.040)-.012); g=mix(g,vA,far*inn); float x=length(f-vec2(.005,-.13)); g=mix(g,mix(vA,vec3(1.,.80,.42),.55),far*smoothstep(.062+w,.062-w,x)); g=mix(g,vB,far*smoothstep(.026+w,.026-w,x));
    float dots=length(vec2(fract(atan(f.x,f.y+.05)*2.55)-.5,(d-.062)*8.)); g=mix(g,mix(vA,vB,.75),far*smoothstep(.24+w*2.,.24-w*2.,dots)); }
  else if(vP==31){ float b=.9*sin(u*22.23+1.3*sin(v*17.))+.55*sin(u*44.46+v*21.+2.)+.30*sin(u*81.5-v*33.),n=sin(v*88.+2.1*b),m=.30*sin(u*29.64+v*31.+1.)+.24*sin(u*59.3-v*47.),w=W*88.; g=mix(vA,vB,mix(smoothstep(-w,w,n+m-.05),.5,smoothstep(.8,2.4,w))); }
  else if(vP==32){ g=vA; vec3 leaf=mix(vec3(.33,.47,.31),mix(vA,vB,.5),.34); float w=W*7.4; for(int l=0;l<2;l++){ vec2 c=vec2(u,v)*7.4+(l==0?vec2(0.):vec2(.5,.52)); c.x+=.5*mod(floor(c.y),2.); vec2 i=floor(c); float h=hash(i+float(l)*17.),t0=h*6.28; vec2 f=fract(c)-.5-(vec2(h,hash(i+4.+float(l)))-.5)*.14; float r=length(f),t=atan(f.x,f.y)+t0,big=l==0?1.:.56;
    for(int j=0;j<3;j++){ float a=t0+1.1+float(j)*2.1; vec2 q=vec2(dot(f,vec2(cos(a),-sin(a))),dot(f,vec2(sin(a),cos(a)))); q.y-=.36*big; float e=length(q*vec2(1.9+2.4*abs(q.y)/big,1.))-.155*big; g=mix(g,leaf*(1.-.16*step(abs(q.x),.008)),smoothstep(w,-w,e)); }
    float s1=big*(.255+.050*cos(t*5.)),s2=big*(.170+.034*cos(t*5.+3.1)),s3=big*(.086+.018*cos(t*4.)); vec3 p1=mix(vB,vec3(1.,.97,.93),.24),p2=vB,p3=vB*.74; g=mix(g,p1*(1.-.13*smoothstep(.30,.10,r/big)),smoothstep(w,-w,r-s1)); g=mix(g,p2,smoothstep(w,-w,r-s2)); g=mix(g,p3,smoothstep(w,-w,r-s3)); g=mix(g,vec3(1.,.83,.45),smoothstep(w,-w,r-.036*big)); } }
  else if(vP==33){ float n=1.-max(0.,dot(N,V)),q=sin(u*31.+2.*sin(v*19.))*sin(v*27.+2.*sin(u*23.)); k*=.62+.16*q*(.35+n)+1.15*pow(n,1.35); glow=.20*pow(n,2.2)+.05*smoothstep(.2,1.,q); sheen=1.6; gl=0.; }
  else if(vP==34){ g=vA; for(int l=0;l<2;l++){ vec2 c=vec2(u*15.33,v*14.)*(l==0?.60:.85)+float(l)*vec2(.4,.3); vec2 i=floor(c); float h=hash(i+float(l)*31.),j=hash(i+7.),a=(h-.5)*2.2+(l==0?.5:-.7),w=W*15.; vec2 f=fract(c)-.5-(vec2(j,h)-.5)*.16; f=vec2(cos(a)*f.x-sin(a)*f.y,sin(a)*f.x+cos(a)*f.y); f.y+=.45*f.x*f.x*(j-.5)*4.; float br=.022*sin(f.y*95.+j*9.)*fade(110.),d=max(abs(f.y)-(l==0?.150:.070),abs(f.x)-.40-br*2.-.03*sin(f.y*31.+h*8.)); float dry=smoothstep(.10,.36,f.x+.12*sin(f.y*120.+h*20.))*.75*fade(60.); g=mix(g,l==0?vB:mix(vA,vB,.45)*.94,smoothstep(w,-w,d)*(1.-dry)*step(l==0?.05:.28,j)); } }
  else if(vP==35){ N=normalize(N+.16*vec3(sin(u*47.+3.*sin(v*31.)),.8*sin(v*53.+2.*sin(u*37.)),cos(u*61.+2.*sin(v*23.)))+.10*(vec3(hash(floor(vec2(u,v)*300.)),hash(floor(vec2(v,u)*300.)),.5)-.5)*fade(260.)); vec3 R=reflect(-V,N); float e=.5+.5*sin(R.y*4.2+R.x*2.6+.7); k*=.52+.70*e*e; float q=max(0.,dot(N,H)); glow=.55*pow(q,9.)+.65*pow(q,46.); gl=.75; }
  else if(vP==36){ g=vA; vec3 leaf=mix(vec3(.30,.58,.32),vA,.12); vec2 c=vec2(u*11.2,v*11.6); c.x+=.5*mod(floor(c.y),2.); vec2 i=floor(c); float h=hash(i),w=W*12.,a=(h-.5)*2.4; vec2 f=fract(c)-.5-(vec2(hash(i+3.),h)-.5)*.10; f=vec2(cos(a)*f.x-sin(a)*f.y,sin(a)*f.x+cos(a)*f.y); vec2 q=f-vec2(-.24,.13); q=vec2(.8*q.x+.6*q.y,.8*q.y-.6*q.x); float l=length(q*vec2(1.,2.5))-.17; g=mix(g,leaf,smoothstep(w,-w,l)); q=f-vec2(-.10,.23); q=vec2(.95*q.x-.3*q.y,.95*q.y+.3*q.x); g=mix(g,leaf*1.12,smoothstep(w,-w,length(q*vec2(1.,2.7))-.15)); f.y+=.04; float r=length(f*vec2(.86,1.16)),tip=length(f-vec2(.315,0.)); float d=min(r-.27,tip-.062); g=mix(g,vB*(1.-.16*smoothstep(.05,-.25,f.y+.10*f.x)),smoothstep(w,-w,d)); g=mix(g,mix(vB,vec3(1.),.6),smoothstep(.055+w,.055-w,length((f-vec2(-.08,.08))*vec2(1.,1.7)))); }
  else if(vP==37){ vec2 c=vec2(u*17.82,v*17.),f=abs(fract(c)-.5),o=.5-f; float w=W*17.,t=atan(f.y,f.x),r=length(f),far=fade(17.); g=vA; float pet=r-.30*(.52+.48*abs(cos(2.*t))),star=length(o)-.17,ring=abs(length(o)-.27)-.022,edge=min(o.x,o.y); g=mix(g,vB,far*max(smoothstep(w,-w,pet),max(smoothstep(w,-w,star),smoothstep(w,-w,ring)))+(1.-far)*.45); g=mix(g,vec3(1.,.80,.22),far*max(smoothstep(.085+w,.085-w,r),smoothstep(.085+w,.085-w,length(o)))); g=mix(g,mix(vA,vB,.25),far*smoothstep(.012+w,.012-w,edge)); }
  else if(vP==38){ vec2 a=vec2(u*9.+hash(vec2(floor(v*250.),1.))*7.,floor(v*250.)),b=vec2(floor(u*250.),v*8.+hash(vec2(floor(u*250.),2.))*7.); float p=hash(vec2(floor(a.x),a.y)),q=hash(vec2(b.x,floor(b.y))+9.); k*=1.+fade(150.)*(.13*(p*p-.3)*smoothstep(0.,.2,fract(a.x))*smoothstep(1.,.8,fract(a.x))+.11*(q*q-.3)*smoothstep(0.,.2,fract(b.y))*smoothstep(1.,.8,fract(b.y)))+.025*sin(u*17.+2.*sin(v*7.))*sin(v*11.); sheen=.35; }
  else if(vP==39){ glow=.85; gl=.6; k*=1.+.12*sin(u*40.+v*60.); } // small lamps sewn in
  // silk with plum blossoms on thin branches
  else if(vP==40){ g=vA; float w=W*8.5; vec2 c=vec2(u,v)*8.5; vec3 wood=mix(vA*.55,vec3(.36,.24,.20),.55); for(int l=0;l<2;l++){ vec2 e=c*(l==0?1.:.93)+float(l)*vec2(2.6,1.7); float b=e.x*.5+.25*sin(e.y*1.1+float(l)*2.)+.07*sin(e.y*2.9),n=floor(b),x=(fract(b)-.5)*2.; g=mix(g,wood,smoothstep(w,-w,abs(x)-.026-.016*sin(e.y*.8+n*2.))*step(.32,fract(e.y*.23+n*.37+float(l)*.4))*.85);
    for(int j=0;j<2;j++){ float y=e.y*1.05+float(j)*.5+n*.3,i=floor(y),h=hash(vec2(i+float(j)*31.,n+float(l)*7.)); vec2 f=vec2(x-(h-.5)*.62,(fract(y)-.5)/1.05); float t=atan(f.x,f.y)+h*6.,r=length(f),s=h>.32?.150+.085*h:.062,q=abs(cos(2.5*t)),R=s*(.66+.36*sqrt(q)-.10*smoothstep(.90,1.,q)*step(.32,h)); vec3 p=mix(vB,vec3(1.,.98,.95),.30*step(.6,h)); g=mix(g,p*(1.-.20*smoothstep(.6,.1,r/s)),smoothstep(w,-w,r-R)); g=mix(g,vec3(1.,.82,.42),step(.32,h)*smoothstep(w,-w,min(r-.026,max(abs(r-.075)-.014,.30-abs(fract(t*1.5915)-.5))))); } }
    float z=max(0.,dot(normalize(N+.10*vec3(sin(u*52.+3.*sin(v*13.)),0.,cos(u*37.+v*15.))),H)); glow=.26*pow(z,8.)+.16*pow(z,34.); k*=.92; gl=.12; }
  // woven with metal thread: rows of small lozenges
  else if(vP==41){ vec2 c=vec2(u+v*.62,u-v*.62)*24.5,f=abs(fract(c)-.5); float w=W*26.,far=fade(26.),d=max(f.x,f.y),h=hash(floor(c)); float a=max(smoothstep(w,-w,abs(d-.37)-.045),smoothstep(w,-w,min(f.x+f.y-.17,abs(f.x+f.y-.29)-.022))); g=mix(vA,vB,mix(.34,a*.92,far)); float z=max(0.,dot(normalize(N+.22*(vec3(h,hash(floor(c)+4.),.5)-.5)),H)); glow=(.10+.45*a)*pow(z,9.)+.25*a*pow(z,40.); k*=.95+.05*sin(v*900.)*calm(v*450.); gl=.2; }
  // hemp leaves, the old star pattern of cotton robes
  else if(vP==42){ vec2 c=vec2(u-v*.57735,v*1.1547)*17.; float w=W*17.; vec2 f=fract(c); vec3 h=f.x+f.y<1.?vec3(f,1.-f.x-f.y):vec3(1.-f,f.x+f.y-1.); float a=min(h.x,min(h.y,h.z)),b=max(h.x,max(h.y,h.z)),m=1.-a-b,d=min(a,(m-a)*.58)-.030; g=mix(vA,vB,mix(.30,smoothstep(w,-w,d),fade(24.))); }
  // batik: flowers and leaves drawn in wax, so their outlines stay pale
  else if(vP==45){ g=vA; vec3 pale=mix(mix(vA,vB,.18),vec3(1.,.96,.86),.72); float w=W*12.,far=fade(12.); vec2 c=vec2(u*12.26,v*12.6); float vine=sin(c.x*3.1416+1.7*sin(c.y*1.571))*.5; g=mix(g,pale,far*.8*smoothstep(w*2.,-w*2.,abs(vine)-.030)); vec2 e=fract(c*4.)-.5; g=mix(g,pale,far*.75*smoothstep(.13+w*4.,.13-w*4.,length(e))*step(.45,hash(floor(c*4.))));
    c.x+=.5*mod(floor(c.y),2.); vec2 i=floor(c); float h=hash(i); vec2 f=fract(c)-.5; for(int j=0;j<2;j++){ float a=(j==0?.9:4.04)+(h-.5)*.8; vec2 q=vec2(dot(f,vec2(cos(a),-sin(a))),dot(f,vec2(sin(a),cos(a)))); q.y-=.36; float d=length(q*vec2(2.1+2.*q.y,1.))-.150; g=mix(g,pale,smoothstep(w,-w,d-.026)); g=mix(g,mix(vA,vB,.55),smoothstep(w,-w,max(d,.010-abs(q.x)))); }
    float r=length(f),t=atan(f.x,f.y)+h*6.,R=.250*(.80+.20*sqrt(abs(cos(3.*t)))); g=mix(g,pale,smoothstep(w,-w,r-R-.030)); g=mix(g,vB*(1.-.14*smoothstep(.30,.08,r)),smoothstep(w,-w,max(r-R,.013-abs(sin(3.*t))*r*.33))); g=mix(g,pale,smoothstep(w,-w,r-.088)); g=mix(g,mix(vA,vB,.3),smoothstep(w,-w,min(r-.034,max(abs(r-.062)-.008,.22-abs(fract(t*1.2732)-.5))))); }
}
if(vM>0&&vM<255){ W=max(length(dFdx(vR)),length(dFdy(vR))); bool side=vM>63; float z=side?.021:.034; vec2 p=(vR.xy-vec2(side?.066:0.,(side?.852:.835)+${LONG}))/z; if(vR.z>.02&&max(abs(p.x),abs(p.y))<1.5){ vec2 d=motif((vM&63)>>3,p); float w=W/z*.8; g=mix(g,vA,1.-smoothstep(.13-w,.13+w,d.x)); g=mix(g,vB,1.-smoothstep(-w,w,d.x)); g=mix(g,vA,smoothstep(-w,w,d.y)*(1.-smoothstep(-w,w,d.x))); k=mix(k,1.,1.-smoothstep(0.,.13,d.x)); } }
vec3 base=lin(g*k); vec3 c=lit(base,N,ao,sh,sk); c+=glow*(base*1.6+.10)*sh; c+=pow(max(0.,dot(N,H)),mix(14.,90.,gl))*gl*.55*sh; float r=rimOf(N,V); c+=mix(r*(base*.9+.10+sheen*.12)*ao*.75, r*base*vec3(1.1,.75,.7)*ao*.55, sk); gl_FragColor=vec4(end(c,base,N,vW),1.); }`,
});
