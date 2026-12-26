/** Pillows, throws and other soft things on sofas, beds and chairs. The shape of every seat comes from rests.json (tools/rests.cjs). Rules only, no three and no page. */
import rests from '../data/rests.json';
import { isPiece, onPieces } from './pieces';
import type { ItemDef, Placed, RoomState, Rot } from './types';

/** Sofas, beds, chairs and benches with room for a pillow. Not tubs, tents and swings on water. */
export const takesRest = (d: ItemDef): boolean => !!d.seats?.length && d.place === 'floor' && !/tub|float|hammock|teepee|tent/.test(d.id) && d.cat !== 'bath' && d.cat !== 'street';
/** lean: a pillow, against the back. lie: a folded throw. sit: a plush toy, a tray or a book, which may also go there but would rather stand on a table. */
export type Cozy = 'lean' | 'lie' | 'sit';
export const cozyOf = (d: ItemDef): Cozy | null => (d.place !== 'small' ? null : /pillow|cushion/.test(d.id) ? 'lean' : /(^|-)throw/.test(d.id) ? 'lie' : /plush|-bear$|-bunny$|-tray$|book|magazines|^laptop$|^camera$|backpack|bouquet/.test(d.id) ? 'sit' : null);

export interface Map5 { n: number; y: number; t: string }
const G = 0.05; const MAPS = rests as Record<string, Map5>;
/** Her own furniture is measured while playing, the first time it is needed (view/pieces/measure.ts). */
let ruler: ((id: string) => Map5 | null) | null = null; const hers = new Map<string, Map5 | null>();
export const measureWith = (f: (id: string) => Map5 | null): void => { ruler = f; hers.clear(); };
function mapOf(id: string): Map5 | undefined { if (!isPiece(id)) return MAPS[id]; let m = hers.get(id); if (m === undefined) { m = ruler?.(id) ?? null; if (ruler) hers.set(id, m); } return m ?? undefined; }
export const measured = (id: string): boolean => !!mapOf(id);
const EDGE = -1; const WALL = 99;
const cell = (m: Map5, i: number, j: number): number => { const c = i < 0 || i >= m.n ? '.' : m.t[j * m.n + i] ?? '.'; return c === '.' ? EDGE : c === '#' ? WALL : parseInt(c, 36); };
const rows = (m: Map5): number => m.t.length / m.n;
export interface Nook { x: number; y: number; z: number }

const known = new Map<string, Nook[]>(); onPieces(() => { hers.clear(); for (const k of known.keys()) if (k.startsWith('pc-')) known.delete(k); });
/** Every place on this seat where such a thing lies well, in steps of 5 cm. Local to the seat. */
export function nooks(host: ItemDef, d: ItemDef, rot: Rot): Nook[] {
  const kind = cozyOf(d); const m = mapOf(host.id); if (!kind || !m || !takesRest(host)) return []; const w = rot % 2 ? d.size[2] : d.size[0]; const l = rot % 2 ? d.size[0] : d.size[2]; const key = `${host.id}|${kind}|${w}|${l}`; const old = known.get(key); if (old) return old;
  const out: Nook[] = []; const nz = rows(m); const seat = (host.seats![0]!.p[1] - m.y) * 100; const slack = kind === 'lie' ? 5 : 6; const a = w * 0.44; const b = l * (kind === 'lie' ? 0.44 : 0.4);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= m.n; i++) {
    const x = (i - m.n / 2) * G; const z = (j - nz / 2) * G; const v: number[] = []; let off = 0; let bad = false;
    const i0 = Math.floor((x - a) / G + m.n / 2 + 0.01); const i1 = Math.ceil((x + a) / G + m.n / 2 - 0.01); const j0 = Math.floor((z - b) / G + nz / 2 + 0.01); const j1 = Math.ceil((z + b) / G + nz / 2 - 0.01);
    for (let q = j0; q < j1 && !bad; q++) for (let p = i0; p < i1; p++) { const h = cell(m, p, q); if (h === WALL) { bad = true; break; } if (h === EDGE) off++; else v.push(h); }
    if (bad || !v.length || off > (v.length + off) * 0.16) continue; v.sort((p, q) => p - q); const top = v.at(-1)!; if (top - v[Math.floor(v.length * 0.12)]! > slack || top > seat + 16) continue;
    const h = kind === 'lie' ? top - 0.4 : v[Math.floor(v.length * 0.6)]! - (kind === 'lean' ? 1 : 0.4); out.push({ x: Math.round(x * 1000) / 1000, y: m.y + h / 100, z: Math.round(z * 1000) / 1000 });
  }
  known.set(key, out); return out;
}
const DIRS: Record<Rot, [number, number]> = { 0: [0, -1], 1: [-1, 0], 2: [0, 1], 3: [1, 0] };
/** How far it is from here to something to lean on, looking backwards from each way it can face. 9 when there is nothing. */
export function behind(host: ItemDef, x: number, z: number, rot: Rot): number {
  const m = mapOf(host.id); if (!m) return 9; const [dx, dz] = DIRS[rot]; const nz = rows(m); for (let k = 0; k < 14; k++) { const r = k * G; if (cell(m, Math.floor((x + dx * r) / G + m.n / 2), Math.floor((z + dz * r) / G + nz / 2)) === WALL) return r; } return 9;
}
/** The way a pillow faces here by itself: its back to the back of the sofa, or to the side of a corner sofa. */
export function facing(host: ItemDef, x: number, z: number): Rot { if (behind(host, x, z, 0) < 0.5) return 0; let best: Rot = 0; let q = 0.4; for (const r of [1, 3] as Rot[]) { const b = behind(host, x, z, r); if (b < q) { q = b; best = r; } } return best; }

const foot = (d: ItemDef, rot: Rot): [number, number] => (rot % 2 ? [d.size[2], d.size[0]] : [d.size[0], d.size[2]]);
/** True when this place is taken. Pillows may stand close in front of each other. */
function taken(kids: Placed[], defs: Record<string, ItemDef>, d: ItemDef, rot: Rot, n: Nook): boolean {
  const [w, l] = foot(d, rot); const lean = cozyOf(d) === 'lean';
  return kids.some((k) => { const o = defs[k.item]; if (!o || Math.abs(k.y - n.y) > 0.3) return false; const [ow, ol] = foot(o, k.rot); const both = lean && cozyOf(o) === 'lean'; const side = both && (rot + k.rot) % 2 === 0; const [fx, fz] = side ? (rot % 2 ? [0.55, 0.9] : [0.9, 0.55]) : [0.96, 0.96]; return Math.abs(k.x - n.x) < (w + ow) / 2 * fx - 0.004 && Math.abs(k.z - n.z) < (l + ol) / 2 * fz - 0.004; });
}
/** The nearest place on this seat. `snug`: a pillow close to the back goes right up to it. */
export function settleRest(state: RoomState, defs: Record<string, ItemDef>, d: ItemDef, on: string, rot: Rot, x: number, z: number, ignore?: string, snug = true): (Nook & { free: true }) | null {
  const p = state.items.find((i) => i.id === on); const host = p && defs[p.item]; if (!host || p.on || p.wall) return null; const kids = state.items.filter((i) => i.on === on && i.id !== ignore); const free = nooks(host, d, rot).filter((n) => !taken(kids, defs, d, rot, n));
  let best: Nook | null = null; let q = 1e9; for (const n of free) { const e = (n.x - x) ** 2 + (n.z - z) ** 2; if (e < q) { q = e; best = n; } } if (!best) return null;
  if (snug && cozyOf(d) === 'lean') { const [dx, dz] = DIRS[rot]; const at = best; let far = 0; for (const n of free) { const k = (n.x - at.x) * dx + (n.z - at.z) * dz; if (k > far && k < 0.17 && Math.abs((n.x - at.x) * dz) + Math.abs((n.z - at.z) * dx) < 0.004) { far = k; best = n; } } }
  return { ...best, free: true };
}
/** Where a pillow or a throw goes when it is tapped: the emptiest sofa or bed first, then a chair. */
export function autoRest(state: RoomState, defs: Record<string, ItemDef>, d: ItemDef): { on: string; rot: Rot; x: number; y: number; z: number } | null {
  const kind = cozyOf(d); if (kind !== 'lean' && kind !== 'lie' && !d.id.startsWith('own-plush')) return null; let best: { on: string; rot: Rot; x: number; y: number; z: number } | null = null; let low = 1e9;
  for (const p of state.items) {
    const h = defs[p.item]; if (!h || p.on || p.wall || !takesRest(h) || !measured(h.id)) continue; const bed = h.seats![0]!.pose === 'lie'; const kids = state.items.filter((i) => i.on === p.id); const same = kids.filter((k) => defs[k.item] && cozyOf(defs[k.item]!) === kind).length;
    const rank = (bed || h.size[0] >= 1.3 ? 0 : 1.2) + same * (kind === 'lie' ? 2 : bed ? 0.45 : 0.4) * (h.size[0] < 1.3 ? 3 : 1); if (rank >= low) continue; let q = 1e9; let at: Nook & { on: string; rot: Rot } | null = null;
    const spots = nooks(h, d, 0).filter((n) => !taken(kids, defs, d, 0, n));
    if (kind === 'lie') { const [tx, tz] = bed ? [0, h.size[2] / 2 - 0.42] : [h.size[0] * 0.32, 0]; for (const n of spots) { const e = (n.x - tx) ** 2 + (n.z - tz) ** 2; if (e < q) { q = e; at = { on: p.id, rot: 0, ...n }; } } }
    else {
      // Right against the back, or against the pillow that leans there. A sofa fills from its ends, a bed from the middle.
      for (const n of spots) { const near = bed || behind(h, n.x, n.z, 0) < d.size[2] / 2 + 0.2 || kids.some((k) => cozyOf(defs[k.item]!) === 'lean' && Math.abs(k.x - n.x) < 0.3 && n.z - k.z > 0 && n.z - k.z < 0.2); if (!near) continue; const e = n.z * 1.2 + (bed || h.size[0] < 1.3 ? Math.abs(n.x) : -Math.abs(n.x)) + (n.x > 0 ? 0.001 : 0); if (e < q) { q = e; at = { on: p.id, rot: 0, ...n }; } }
    }
    if (at) { best = at; low = rank; }
  }
  return best;
}
