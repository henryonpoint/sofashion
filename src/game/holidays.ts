import { Grid } from './grid';
import { autoPlace, blocksDoor, cleanRoom, clampFloor, footprint, kept, overlaps, settleOnSurface, settleWall, SILL, surfacesOf, turn, wallBlocked, worldPose, type Items } from './placement';
import type { RoomKind } from './styles';
import type { ItemDef, Part, Placed, RoomDef, RoomState, Rot, Season, Seat, Surface, Vec3 } from './types';

/**
 * One-tap holidays: a layer of decorations over any room she already has. Everything here follows from the room and what stands in it, not from
 * lists written for one room. Her own things are never moved, changed or removed, and people can still walk everywhere they could before.
 */
export type FestRoom = RoomKind | 'studio' | 'out';
/**
 * Where something goes.
 * tree: a free corner. gifts: next to the tree. floor: along a wall. rug, hang: the middle. table: the middle of a dining table, setting: round it.
 * coffee, shelf (also sideboards and counters), night (bedside), sill, mantel: on top of those. front: hung from the edge of the mantel.
 * over: above the window or along the back wall. door: on the door, or on a wall when there is none. wall: free wall. sofa: cushions in its corners. bed: across its foot. fan: against the back wall, wide.
 */
export type FestSpot = 'tree' | 'gifts' | 'floor' | 'rug' | 'hang' | 'table' | 'setting' | 'coffee' | 'shelf' | 'night' | 'sill' | 'mantel' | 'front' | 'over' | 'door' | 'wall' | 'sofa' | 'bed';
/** `try`: the first that fits is used; with `n` above 1 the next one starts further down the list, so neighbours differ. */
export interface FestStep { at: FestSpot; try: string[]; n?: number; in?: FestRoom[] }
export interface FestPalette { id: string; name: string; dots: string[]; /** Color set → which of its colors. */ col: Record<string, number>; /** Things this palette has in place of others. */ swap?: Record<string, string> }
export interface Holiday { id: string; name: string; pic: string; season: Season; palettes: FestPalette[]; steps: FestStep[] }

const kindOf = (room: RoomDef): FestRoom => (room.open ? 'out' : room.kind ?? 'studio');
/** Which holiday this room is decorated for, if any. */
export const festOf = (s: RoomState): string | null => s.items.find((i) => i.fest)?.fest ?? null;
/** This season's holidays first; all of them, always. */
export const inOrder = (all: Holiday[], season: Season): Holiday[] => [...all.filter((h) => h.season === season), ...all.filter((h) => h.season !== season)];
/** About when each comes, as month and day. Moving ones use their usual week. */
const WHEN: Record<string, [number, number]> = { newyear: [1, 1], lunar: [2, 5], valentine: [2, 14], easter: [4, 8], july: [7, 4], halloween: [10, 31], diwali: [11, 3], thanksgiving: [11, 26], hanukkah: [12, 15], christmas: [12, 25] };
/** What is really coming up in the next five weeks (or was yesterday) goes to the front, soonest first. */
export function comingUp(all: Holiday[], today: Date): Holiday[] {
  const days = (h: Holiday): number => { const w = WHEN[h.id]; if (!w) return 999; const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - 864e5; let at = Date.UTC(today.getFullYear(), w[0] - 1, w[1]); if (at < t) at = Date.UTC(today.getFullYear() + 1, w[0] - 1, w[1]); return (at - t) / 864e5; };
  const near = all.filter((h) => days(h) <= 36).sort((a, b) => days(a) - days(b)); return [...near, ...all.filter((h) => !near.includes(h))];
}

/** Take out what a holiday added, and nothing else. Something of hers standing on such a thing finds another place. */
export function packAway(room: RoomDef, state: RoomState, defs: Items): RoomState {
  if (!festOf(state)) return state;
  const gone = new Set(state.items.filter((i) => i.fest).map((i) => i.id)); let next: RoomState = { ...state, items: state.items.filter((i) => !i.fest && !(i.on && gone.has(i.on))) };
  for (const i of state.items) {
    if (i.fest || !i.on || !gone.has(i.on)) continue; const d = defs[i.item]; if (!d) continue; const { on: _, wall: _w, ...rest } = i; const to = autoPlace(room, next, defs, d); const w = worldPose(i, room, state.items, defs);
    next = { ...next, items: [...next.items, to ? { ...rest, ...to } : { ...rest, x: w.x, y: 0, z: w.z }] };
  }
  return next;
}

// ---------- What is where in her room ----------
interface Top { id: string; s: Surface; all: Surface[]; def: ItemDef | null; role: 'table' | 'coffee' | 'shelf' | 'night' | 'sill' | 'mantel' | 'none' }
const isMantel = (id: string): boolean => /fireplace|mantel|hearth/.test(id);
function roleOf(d: ItemDef, s: Surface): Top['role'] {
  if (isMantel(d.id)) return s.y > 0.9 ? 'mantel' : 'none'; if (/stove|sink|-tv$|grill|record/.test(d.id)) return 'none';
  if ((d.under || d.cat === 'table') && s.y > 0.6 && s.y < 0.86 && Math.min(s.w, s.d) >= 0.58 && Math.max(s.w, s.d) >= 0.62) return 'table'; if (d.tap === 'seat' || d.cat === 'rest') return 'none';
  if (/night|bedside/.test(d.id) || (s.y >= 0.4 && s.y < 0.72 && Math.max(d.size[0], d.size[2]) <= 0.62)) return 'night';
  if (s.y >= 0.25 && s.y < 0.56 && d.size[1] < 0.62) return 'coffee'; return s.y >= 0.45 && s.y < 1.5 ? 'shelf' : 'none';
}
function tops(room: RoomDef, state: RoomState, defs: Items): Top[] {
  const out: Top[] = []; for (const i of state.items) { const d = defs[i.item]; if (!d?.surfaces || i.on || i.wall) continue; for (const s of d.surfaces) out.push({ id: i.id, s, all: d.surfaces, def: d, role: roleOf(d, s) }); }
  if (room.window.w && !room.open) for (const s of surfacesOf(room, state.items, defs, SILL)) out.push({ id: SILL, s, all: [s], def: null, role: 'sill' }); return out;
}
/** Room above a surface before the next shelf or the top of the thing itself. */
const headroom = (t: Top): number => Math.min(...t.all.filter((o) => o !== t.s && o.y > t.s.y + 0.02 && Math.abs(o.x - t.s.x) < (o.w + t.s.w) / 2 - 0.05 && Math.abs(o.z - t.s.z) < (o.d + t.s.d) / 2 - 0.05).map((o) => o.y - t.s.y - 0.03), t.def && t.def.size[1] > t.s.y + 0.25 && t.all.every((o) => o.y <= t.s.y) && t.def.size[1] - t.s.y > 0.5 ? t.def.size[1] - t.s.y : 9);

interface Box { x0: number; x1: number; z0: number; z1: number; y1: number }
/** Rough boxes round every solid part, enough to find a seat, its back and its arms. */
function boxes(parts: Part[]): Box[] {
  const out: Box[] = [];
  for (const p of parts) {
    const [a = 0, b = 0, c = 0] = p.d; const flat = p.s === 'box' || p.s === 'pillow' || p.s === 'puff' || p.s === 'arch'; if (!['box', 'cyl', 'ball', 'cap', 'pillow', 'puff', 'arch'].includes(p.s) || /^(glow|halo)/.test(p.g ?? '')) continue; let w = flat ? a : a * 2; let h = p.s === 'ball' ? (b || a) * 2 : p.s === 'cap' ? b + a * 2 : b; let d = flat ? c : p.s === 'ball' ? (c || a) * 2 : a * 2; const [px, py, pz] = p.p ?? [0, 0, 0]; let mid = py + h / 2; const [ex, ey, ez] = p.e ?? [0, 0, 0];
    const r = (v: number): [number, number] => [Math.abs(Math.cos(v * Math.PI / 180)), Math.abs(Math.sin(v * Math.PI / 180))]; if (ex) { const [k, s] = r(ex); [h, d] = [h * k + d * s, h * s + d * k]; } if (ez) { const [k, s] = r(ez); [w, h] = [w * k + h * s, w * s + h * k]; } if (ey) { const [k, s] = r(ey); [w, d] = [w * k + d * s, w * s + d * k]; } if (p.s === 'cap') mid = py + (b + a * 2) / 2;
    const [n = 1, dx = 0, dy = 0, dz = 0] = p.rep ?? []; for (let i = 0; i < n; i++) for (const mx of p.mir?.includes('x') ? [1, -1] : [1]) for (const mz of p.mir?.includes('z') ? [1, -1] : [1]) { const x = (px + dx * i) * mx; const z = (pz + dz * i) * mz; out.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: mid + dy * i + h / 2 }); }
  }
  return out;
}
const topAt = (l: Box[], x: number, z: number): number => l.reduce((m, b) => (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 ? Math.max(m, b.y1) : m), 0);
/** Where she sits on something: near the front edge of a deep sofa, so her knees bend over it and her legs never sink into the cushion. */
export function perch(d: ItemDef, s: Seat): Vec3 {
  if (d.cat !== 'rest' || s.pose !== 'sit') return s.p; const a = (s.ry ?? 0) * Math.PI / 180; const [dx, dz] = [Math.sin(a), Math.cos(a)]; const [x, y, z] = s.p; const l = boxes(d.parts).filter((b) => b.y1 < y + 0.12); // not the loose pillows
  let far = 0; while (far < 0.7) { const h = topAt(l, x + dx * (far + 0.02), z + dz * (far + 0.02)); if (h < y - 0.14) break; far += 0.02; }
  const go = Math.min(0.36, Math.max(0, far - 0.22)); return [x + dx * go, y, z + dz * go];
}
/** Where cushions lean on a sofa: its two ends, left first. Against the back, or in front of cushions that are there already. */
export function sofaCorners(d: ItemDef, w = 0.42, depth = 0.17): { x: number; y: number; z: number }[] {
  const seats = d.seats?.filter((s) => s.pose !== 'lie') ?? []; if (d.cat !== 'rest' || seats.length < 2 || d.size[0] < 1.4) return []; const l = boxes(d.parts); const out: { x: number; y: number; z: number }[] = [];
  for (const s of [-1, 1]) for (let x = d.size[0] / 2 - w / 2; x > 0.24; x -= 0.04) {
    const seat = seats.reduce((m, q) => (Math.abs(q.p[0] - s * x) < Math.abs(m.p[0] - s * x) ? q : m)); const row = (z: number, k: number): number[] => [-k, 0, k].map((q) => topAt(l, s * x + q * w / 2, z)); const even = (z: number): number => { const r = row(z, 0.8); const y = Math.max(...r); return Math.abs(y - seat.p[1]) < 0.09 && y - Math.min(...r) < 0.05 ? y : 0; };
    let z = seat.p[2] + 0.24; while (z > seat.p[2] - 0.06 && !(even(z) && even(z - 0.06))) z -= 0.04; const y = even(z); if (!y) continue; const front = z;
    while (z > -d.size[2] / 2 && Math.max(...row(z - 0.02, 0.7)) < y + 0.09) z -= 0.02; if (z <= -d.size[2] / 2 + 0.02 || z + depth > front + 0.12 || !even(z + 0.02)) continue; out.push({ x: s * x, y: y - 0.012, z: z + depth / 2 }); break;
  }
  return out;
}
/** Where a folded throw lies over the foot of a bed. */
export function bedFoot(d: ItemDef, w = 1.1, depth = 0.42): { x: number; y: number; z: number } | null {
  if (d.cat !== 'rest' || !d.seats?.some((s) => s.pose === 'lie') || d.size[2] < 1.7 || d.size[0] < 1.3) return null; const l = boxes(d.parts);
  for (let z = d.size[2] / 2 - depth / 2 - 0.12; z > 0.1; z -= 0.05) { const t = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => topAt(l, i * w * 0.44, z + j * depth * 0.44))); const y = Math.max(...t); if (y > 0.35 && y < 0.95 && y - Math.min(...t) < 0.06) return { x: 0, y: y - 0.004, z }; } return null;
}

// ---------- Walking ----------
class Floor {
  private g: Grid; private seen = new Set<number>();
  constructor(private room: RoomDef, private state: RoomState, private defs: Items) {
    const g = this.g = new Grid(-room.w / 2, -room.d / 2, room.w / 2, room.d / 2); for (const i of state.items) { const d = defs[i.item]; if (!d || i.on || i.wall || d.place !== 'floor') continue; const [w, h] = footprint(d, i.rot); g.block(i.x, i.z, w, h, 0, 0.13); }
    const at = (i: number, j: number): [number, number] => [g.x0 + (i + 0.5) * g.cell, g.z0 + (j + 0.5) * g.cell]; const go: [number, number][] = []; const [sx, sz] = this.ways()[0] ?? room.spawn; let q = 1e9; let s: [number, number] | null = null;
    for (let i = 0; i < g.nx; i++) for (let j = 0; j < g.nz; j++) { const [x, z] = at(i, j); const e = (x - sx) ** 2 + (z - sz) ** 2; if (e < q && g.free(x, z)) { q = e; s = [i, j]; } } if (s) { go.push(s); this.seen.add(s[1] * g.nx + s[0]); }
    for (let n = 0; n < go.length; n++) { const [i, j] = go[n]!; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const u = i + a; const v = j + b; const k = v * g.nx + u; if (u < 0 || v < 0 || u >= g.nx || v >= g.nz || this.seen.has(k) || !g.free(...at(u, v))) continue; this.seen.add(k); go.push([u, v]); } }
  }
  private ways(): [number, number][] { const r = this.room; const out: [number, number][] = (r.gaps ?? []).map((q) => [(q.side === 'left' ? -1 : 1) * (r.w / 2 - 0.4), (q.z0 + Math.min(q.z1, r.d / 2)) / 2]); if (r.door.w) out.push([r.door.x, -r.d / 2 + 0.55]); if (r.open && !out.length) out.push([r.clear?.[0]?.x ?? 0, r.clear?.[0]?.z ?? 1]); return out; }
  private near(x: number, z: number, far: number): boolean { const { g } = this; for (const k of this.seen) { const i = k % g.nx; const j = Math.floor(k / g.nx); if (Math.hypot(g.x0 + (i + 0.5) * g.cell - x, g.z0 + (j + 0.5) * g.cell - z) < far) return true; } return false; }
  get size(): number { return this.seen.size; }
  /** Everything people can get to: openings, and the front of each of her things. */
  readonly spots = (): Map<string, boolean> => new Map([...this.ways().map(([x, z], n): [string, boolean] => [`way${n}`, this.near(x, z, 0.36)]), ...this.state.items.filter((i) => !i.on && !i.wall && !i.fest && this.defs[i.item]?.place === 'floor').map((i): [string, boolean] => { const d = this.defs[i.item]!; const [dx, dz] = turn(0, d.size[2] / 2 + 0.3, i.rot); return [i.id, this.near(i.x + dx, i.z + dz, 0.34)]; })]);
}
/** True if everything she could walk to before can still be walked to, and most of the floor stays open. */
export function stillWalks(room: RoomDef, before: RoomState, after: RoomState, defs: Items): boolean {
  const a = new Floor(room, before, defs); const b = new Floor(room, after, defs); if (b.size < a.size * 0.72) return false; const now = b.spots(); return [...a.spots()].every(([k, ok]) => !ok || now.get(k));
}

/** What looks good twice on one table. */
const PAIRS = /candle|tapers|pillars|candelabra|diyas|tulips|roses|gourds|pumpkins|tangerines|coupes|dreidels|egg-bowl/;

// ---------- Decorating ----------
/** The room with a holiday laid over it. An earlier holiday is packed away first. */
export function decorateFor(room: RoomDef, state: RoomState, defs: Items, holiday: Holiday, paletteId?: string): RoomState {
  const hers = cleanRoom(packAway(room, state, defs), defs); const pal = holiday.palettes.find((p) => p.id === paletteId) ?? holiday.palettes[0]!; const kind = kindOf(room); let s = hers; const ids = new Set(hers.items.map((i) => i.id)); let last = 0; const put: Record<string, string[]> = {};
  const find = (i: string): ItemDef | undefined => defs[pal.swap?.[i] ?? i];
  const add = (d: ItemDef, at: Partial<Placed>, spot: string): string => { do last++; while (ids.has(`fest${last}`)); const id = `fest${last}`; ids.add(id); const p: Placed = { id, item: d.id, col: pal.col[d.cols] ?? 0, rot: 0, x: 0, y: 0, z: 0, ...at, ...(d.light || d.tap === 'lamp' || d.tap === 'candles' ? { lit: d.tap === 'candles' ? 9 : 1 } : {}), fest: holiday.id }; s = { ...s, items: [...s.items, p] }; (put[spot] ??= []).push(id); return id; };
  const T = tops(room, hers, defs); const area = (t: Top): number => t.s.w * t.s.d; const by = (r: Top['role']): Top[] => T.filter((t) => t.role === r).sort((a, b) => area(b) - area(a));

  /** On a table or shelf, at the middle or the nearest free place. `span` keeps to one place per surface. */
  const onTop = (d: ItemDef, l: Top[], used: Set<Top>, x?: number, strict = false): boolean => {
    for (const t of l) {
      if (used.has(t)) continue; if (d.size[1] > headroom(t)) continue; const rot: Rot = t.s.d > t.s.w + 0.05 ? 1 : 0; const [w, h] = footprint(d, rot); const lean = t.role === 'sill' || t.role === 'mantel' ? 0.05 : 0.02; if (w > t.s.w + lean || h > t.s.d + lean) continue;
      const q = settleOnSurface(s, defs, d, t.id, t.s, rot, t.s.x + (x ?? 0), t.s.z); if (!q.free || (strict && Math.abs(q.x - t.s.x - (x ?? 0)) > 0.12)) continue; add(d, { on: t.id, rot, x: q.x, y: q.y, z: q.z }, 'top'); used.add(t); return true;
    } return false;
  };
  const free = (d: ItemDef, rot: Rot, x: number, z: number): boolean => { const [cx, cz] = clampFloor(room, d, rot, x, z); return Math.abs(cx - x) < 1e-6 && Math.abs(cz - z) < 1e-6 && !kept(room, d, rot, x, z) && !overlaps(s, defs, d, rot, x, z) && !(room.door.w > 0 && blocksDoor(room, d, rot, x, z)); };
  /** Floor places from best to worst by `score`; the first that leaves all ways open. */
  const onFloor = (d: ItemDef, score: (x: number, z: number, w: number, h: number) => number, spot: string, worst = 99): boolean => {
    const l: { x: number; z: number; q: number }[] = []; const [w, h] = footprint(d, 0); const X = room.w / 2; const Z = room.d / 2; const seen = new Set<string>();
    for (let i = -Math.ceil(X / 0.25); i <= X / 0.25; i++) for (let j = -Math.ceil(Z / 0.25); j <= Z / 0.25; j++) {
      const [x, z] = clampFloor(room, d, 0, i * 0.25, j * 0.25); const k = `${x},${z}`; if (seen.has(k)) continue; seen.add(k); if (!free(d, 0, x, z)) continue; let q = score(x, z, w, h);
      // Not in front of her sofa, shelves, television or fire, and not hiding what hangs on the wall.
      for (const o of hers.items) { const od = defs[o.item]!; if (o.on) continue; if (o.wall === 'back') { if (z - h / 2 < -Z + 0.6 && Math.abs(o.x - x) < (od.size[0] + w) / 2 - 0.15 && o.y - od.size[1] / 2 < d.size[1]) q += 1.1; continue; } if (o.wall || od.place !== 'floor') continue; const [dx, dz] = turn(0, od.size[2] / 2 + 0.45, o.rot); const [ow, oh] = o.rot % 2 ? [0.9, od.size[0]] : [od.size[0], 0.9]; if (Math.abs(o.x + dx - x) < (ow + w) / 2 - 0.12 && Math.abs(o.z + dz - z) < (oh + h) / 2 - 0.12) q += od.tap === 'tv' || isMantel(od.id) ? 2.5 : od.back ? 1.2 : 0.5; }
      l.push({ x, z, q });
    }
    l.sort((a, b) => a.q - b.q); for (const c of l.slice(0, 60)) { if (c.q > worst) return false; const next = { ...s, items: [...s.items, { id: '?', item: d.id, col: 0, rot: 0 as Rot, x: c.x, y: 0, z: c.z }] }; if (!stillWalks(room, hers, next, defs)) continue; add(d, { x: c.x, z: c.z }, spot); return true; } return false;
  };
  const X = room.w / 2; const Z = room.d / 2; const front = (z: number, tall = 0): number => (z > 0 ? (tall > 0.8 ? 2.4 : 1.3) * z / Z : 0); const side = (x: number, w: number): number => X - w / 2 - Math.abs(x); const back = (z: number, h: number): number => z - h / 2 + Z;
  const treeAt = (): Placed | undefined => s.items.find((i) => i.id === put.tree?.[0]);
  /** Above the window. Under a low ceiling it hangs in front of the upper edge of the glass. */
  const wall = (d: ItemDef, x: number, y: number, z = 0): boolean => { if (wallBlocked({ ...room, window: { ...room.window, w: 0 } }, s, defs, d, 'back', x, y)) return false; add(d, { wall: 'back', x, y, z }, 'wall'); return true; };

  const lineOf = (t: Top): [boolean, number] => (t.s.w >= t.s.d ? [true, t.s.w] : [false, t.s.d]);
  /** The ends of a round or square table where a chair stands as well: -1 left or back, 1 right or front. */
  const chairsAcross = (t: Top): number[] => {
    const [long, L] = lineOf(t); if (L > Math.min(t.s.w, t.s.d) * 1.15) return []; const p = s.items.find((q) => q.id === t.id); if (!p) return []; const c = worldPose(p, room, s.items, defs); const turned = p.rot % 2 === 1; const alongX = long !== turned;
    const near = s.items.filter((q) => !q.on && !q.wall && defs[q.item]?.seats?.length === 1).map((q) => (alongX ? [q.x - c.x, q.z - c.z] : [q.z - c.z, q.x - c.x]) as [number, number]).filter(([a, b]) => Math.abs(b) < 0.3 && Math.abs(a) < L / 2 + 0.95);
    return [-1, 1].filter((e) => near.some(([a]) => a * e > L / 2 - 0.1));
  };
  /** Exactly there on the middle line of a table, or not at all. */
  const onLine = (d: ItemDef, t: Top, a: number, long: boolean): boolean => {
    const rot: Rot = long ? 0 : 1; const [w, h] = footprint(d, rot); if (d.size[1] > headroom(t) || w > t.s.w + 0.02 || h > t.s.d + 0.02) return false; const x = t.s.x + (long ? a : 0); const z = t.s.z + (long ? 0 : a);
    const q = settleOnSurface(s, defs, d, t.id, t.s, rot, x, z); if (!q.free || Math.hypot(q.x - x, q.z - z) > 0.03) return false; add(d, { on: t.id, rot, x: q.x, y: q.y, z: q.z }, 'table'); return true;
  };
  /** A long table gets a pair of candles, flowers or bowls to both sides of its middle as well. */
  const flank = (l: ItemDef[]): void => {
    for (const t of by('table')) { const [long, L] = lineOf(t); if (L < 1.7) continue; for (const d of l) { if (d.size[0] > 0.6 || !PAIRS.test(d.id)) continue; let done = false; for (let a = L * 0.27; a > 0.3 && !done; a -= 0.06) { const old = s; const a1 = onLine(d, t, a, long); if (a1 && onLine(d, t, -a, long)) done = true; else s = old; } if (done) break; } }
  };

  const steps: Record<FestSpot, (d: ItemDef, used: Set<Top>, n: number) => boolean> = {
    tree: (d) => onFloor(d, (x, z, w, h) => side(x, w) * 1.1 + back(z, h) + front(z, d.size[1]) + (room.window.w && Math.abs(room.window.x - x) < (room.window.w + w) / 2 - 0.25 && back(z, h) < 0.7 ? 0.35 : 0), 'tree', 5),
    gifts: (d) => { const t = treeAt(); if (!t) return onFloor(d, (x, z, w, h) => Math.min(side(x, w), back(z, h)) * 1.5 + front(z) + 0.4, 'gifts', 1.6); const [tw, th] = footprint(defs[t.item]!, 0); return onFloor(d, (x, z, w, h) => Math.max(0, Math.abs(x - t.x) - (tw + w) / 2) + Math.max(0, Math.abs(z - t.z) - (th + h) / 2) + (Math.abs(x - t.x) + Math.abs(z - t.z)) * 0.35 - (z - t.z) * 0.12, 'gifts', 2.4); },
    floor: (d) => onFloor(d, (x, z, w, h) => (d.back ? back(z, h) * 4 : Math.min(side(x, w), back(z, h) + 0.15) * 2) + front(z, d.size[1]) + s.items.reduce((m, i) => (i.fest && !i.on && !i.wall && defs[i.item]!.place === 'floor' ? Math.max(m, 1.5 * (2 - Math.hypot(i.x - x, i.z - z))) : m), 0), 'floor', d.back ? 1 : 2.7),
    rug: (d) => {
      const wx = kind === 'out' && room.clear?.some((c) => c.wet) ? -X + 1.6 : 0; const wz = Z - 1.3; let q: { x: number; z: number; e: number } | null = null; const [w, h] = footprint(d, 0);
      for (let i = -10; i <= 10; i++) for (let j = -8; j <= 4; j++) { const [x, z] = clampFloor(room, d, 0, wx + i * 0.25, wz + j * 0.25); if (kept(room, d, 0, x, z)) continue; const e = Math.hypot(x - wx, z - wz) * 0.6 + s.items.reduce((m, k) => { const kd = defs[k.item]!; if (k.on || k.wall || kd.place === 'hang') return m; const [kw, kh] = footprint(kd, k.rot); return m + 2.5 * Math.max(0, Math.min((kw + w) / 2 - Math.abs(k.x - x), w)) * Math.max(0, Math.min((kh + h) / 2 - Math.abs(k.z - z), h)); }, 0); if (!q || e < q.e) q = { x, z, e }; }
      if (!q) return false; add(d, { x: q.x, z: q.z }, 'rug'); return true;
    },
    hang: (d) => { if (room.open || room.h - d.size[1] < 1.6) return false; const over = by('table')[0] ?? by('coffee')[0]; const o = over && hers.items.find((i) => i.id === over.id); const x = o ? o.x : room.window.w ? room.window.x : 0; const wx = Math.max(-X + 0.8, Math.min(X - 0.8, x)); const wz = o ? o.z : -0.25; let q: { x: number; z: number; e: number } | null = null;
      // Near the table or window, but not in a tangle with her own lamp or the tree.
      for (let i = -8; i <= 8; i++) for (let j = -6; j <= 4; j++) { const [cx, cz] = clampFloor(room, d, 0, wx + i * 0.25, wz + j * 0.25); if (overlaps(s, defs, d, 0, cx, cz)) continue; const e = Math.hypot(cx - wx, cz - wz) + s.items.reduce((m, k) => (!k.on && !k.wall && defs[k.item]!.place === 'hang' ? m + Math.max(0, 1.5 * ((defs[k.item]!.size[0] + d.size[0]) / 2 + 0.35 - Math.abs(k.x - cx))) : k.fest && !k.on && !k.wall && defs[k.item]!.size[1] > 1.4 ? m + Math.max(0, 1.5 * ((defs[k.item]!.size[0] + d.size[0]) / 2 + 0.2 - Math.abs(k.x - cx))) : m), 0); if (!q || e < q.e) q = { x: cx, z: cz, e }; }
      if (!q) return false; add(d, { x: q.x, z: q.z }, 'hang'); return true; },
    // Along the middle line of the table, as near its centre as her own things allow.
    table: (d, u) => { for (const t of by('table')) { if (u.has(t)) continue; const [long, L] = lineOf(t); const room1 = L / 2 - d.size[0] / 2; for (let a = 0; a <= (d.size[0] > 1 ? 0.12 : Math.max(0, room1)); a += 0.06) for (const e of a ? [1, -1] : [1]) if (onLine(d, t, a * e, long)) { u.add(t); return true; } } return d.size[0] > 1 ? false : onTop(d, by('table'), u); },
    setting: (d, u) => {
      for (const t of by('table')) {
        if (u.has(t)) continue; const long = t.s.w >= t.s.d; const L = long ? t.s.w : t.s.d; const D = long ? t.s.d : t.s.w; const m = Math.max(1, Math.floor((L + 0.12) / 0.56)); const off = Math.max(0.255, D / 2 - 0.1); let some = false;
        const put = (rot: Rot, x: number, z: number): boolean => { const [w, h] = footprint(d, rot); if (s.items.some((o) => { if (o.on !== t.id || Math.abs(o.y - t.s.y) > 0.02) return false; const [ow, oh] = footprint(defs[o.item]!, o.rot); return Math.abs(o.x - x) < (w + ow) / 2 - 0.04 && Math.abs(o.z - z) < (h + oh) / 2 - 0.04; })) return false; add(d, { on: t.id, rot, x, y: t.s.y, z }, 'setting'); some = true; return true; };
        for (let i = 0; i < m; i++) for (const e of [1, -1]) { const at = (i - (m - 1) / 2) * Math.min(0.62, (L + 0.06) / m); for (const more of at ? [0, 0.06, 0.12] : [0]) { const a = at + Math.sign(at) * more; if (Math.abs(a) > Math.max(Math.abs(at), L / 2 - 0.17)) break; if (put((long ? (e > 0 ? 0 : 2) : e > 0 ? 1 : 3) as Rot, t.s.x + (long ? a : e * off), t.s.z + (long ? e * off : a))) break; } }
        if (m === 1) for (const e of chairsAcross(t)) put((long ? (e > 0 ? 1 : 3) : e > 0 ? 0 : 2) as Rot, t.s.x + (long ? e * off : 0), t.s.z + (long ? 0 : e * off));
        u.add(t); return some;
      } return false;
    },
    coffee: (d, u) => onTop(d, by('coffee'), u), shelf: (d, u) => onTop(d, by('shelf'), u), night: (d, u) => onTop(d, by('night'), u), mantel: (d, u) => onTop(d, by('mantel'), u, 0, d.size[0] > 1),
    // A row on the windowsill, evenly spaced.
    sill: (d, _u, n) => { const t = by('sill')[0]; if (!t) return false; const at = [0, 1, -1, 2, -2, 3, -3][n] ?? 0; const gap = Math.max(d.size[0] + 0.1, Math.min(0.62, t.s.w / 4)); const x = at * gap; if (Math.abs(x) + d.size[0] / 2 > t.s.w / 2) return false; return onTop(d, [t], new Set(), x, true); },
    front: (d) => { const p = hers.items.find((i) => !i.on && isMantel(i.item) && (defs[i.item]!.size[0] >= d.size[0])); if (!p) return false; const f = defs[p.item]!; const t = f.surfaces?.find((q) => q.y > 0.9); if (!t || s.items.some((i) => i.on === p.id && defs[i.item]!.place === 'wall')) return false; add(d, { on: p.id, x: t.x, y: t.y - 0.02 - d.size[1] / 2, z: Math.max(t.z + t.d / 2, f.size[2] / 2) }, 'front'); return true; },
    over: (d, _u, n) => { if (room.open || n) return false; const [w, h] = d.size; const has = room.window.w > 0; const span = has ? room.window.w + 0.3 : Math.min(room.w - 0.6, 4); const m = Math.max(1, Math.min(Math.floor((room.w - 0.1) / w), Math.round(span / w))); const mid = Math.max(-X + m * w / 2 + 0.05, Math.min(X - m * w / 2 - 0.05, has ? room.window.x : 0)); const drawn = has && hers.curtain.id !== 'none'; const y = Math.min((room.arch?.duct && room.arch.hang ? room.arch.hang + 0.1 : room.h - 0.06) - h / 2, has ? room.window.y + room.window.h / 2 + (drawn ? 0.36 - h / 2 : 0.14) : room.h - 0.55); let some = false; for (let i = 0; i < m; i++) some = wall(d, mid + (i - (m - 1) / 2) * w, y, drawn ? 0.23 : has && y - h / 2 < room.window.y + room.window.h / 2 ? 0.14 : 0) || some; return some; },
    door: (d) => { if (room.open) return false; if (room.door.w && !s.items.some((i) => i.wall === 'back' && Math.abs(i.x - room.door.x) < 0.7 && i.y < 2.1 && !(i.fest && defs[i.item]!.size[0] > 1.6))) { add(d, { wall: 'back', x: room.door.x, y: 1.52 }, 'door'); return true; } return steps.wall(d, new Set(), 0); },
    wall: (d) => { if (room.open) return false; for (const [w, x] of [['back', room.window.w ? room.window.x + (room.window.x > 0 ? -1 : 1) * (room.window.w / 2 + d.size[0] / 2 + 0.25) : 0], ['back', 0], ['left', -0.6], ['right', -0.6]] as const) { const q = settleWall(room, s, defs, d, w, x, 1.8, undefined, 0.9); if (!q.free || q.y < 1.35) continue; const low = hers.items.some((o) => { const od = defs[o.item]!; if (o.on || o.wall || od.place !== 'floor') return false; const [ow, oh] = footprint(od, o.rot); const [a, l, near] = w === 'back' ? [o.x, ow, o.z - oh / 2 + Z] : [o.z, oh, w === 'left' ? o.x - ow / 2 + X : X - o.x - ow / 2]; return near < 0.4 && Math.abs(a - q.x) < (l + d.size[0]) / 2 - 0.05 && od.size[1] > q.y - d.size[1] / 2; }); if (low) continue; add(d, { wall: w, x: q.x, y: q.y }, 'wall'); return true; } return false; },
    sofa: (d) => { for (const i of hers.items) { if (i.on || i.wall) continue; for (const c of sofaCorners(defs[i.item]!, d.size[0], d.size[2])) { if (s.items.some((o) => o.on === i.id && Math.abs(o.x - c.x) < 0.3)) continue; add(d, { on: i.id, x: c.x, y: c.y, z: c.z }, 'sofa'); return true; } } return false; },
    bed: (d) => { for (const i of hers.items) { const c = !i.on && !i.wall && bedFoot(defs[i.item]!, d.size[0], d.size[2]); if (!c || s.items.some((o) => o.on === i.id && Math.abs(o.z - c.z) < 0.3)) continue; add(d, { on: i.id, x: c.x, y: c.y, z: c.z }, 'bed'); return true; } return false; },
  };
  // At a small table with chairs on every side, or with her own flowers in the middle, the plates come first and the rest gets what still fits.
  const early = by('table').some((t) => chairsAcross(t).length > 0 || (lineOf(t)[1] < 1.7 && hers.items.some((i) => i.on === t.id && Math.hypot(i.x - t.s.x, i.z - t.s.z) < 0.2))); const order = early ? [...holiday.steps].sort((a, b) => +(b.at === 'setting') - +(a.at === 'setting')) : holiday.steps;
  for (const st of order) {
    if (st.in && !st.in.includes(kind)) continue; const used = new Set<Top>(); const l = [...new Set(st.try)].map(find).filter((d): d is ItemDef => !!d);
    for (let n = 0; n < (st.n ?? 1); n++) { let ok = false; for (let k = 0; k < l.length && !ok; k++) ok = steps[st.at](l[((st.n ?? 1) > 1 ? n + k : k) % l.length]!, used, n); if (!ok && st.at !== 'sill') break; } if (st.at === 'table') flank(l);
  }
  return s;
}
