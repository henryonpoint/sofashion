/** Furniture she designs herself: what can be chosen, the choices she made, names, prices and saving. The shapes are in pieces-build.ts. No three, no React. */
import { fitOwn, isSized, PALETTE, partner, type Stuff } from './restyle';
import type { Dye, ItemDef, RoomState } from './types';

export const PIECE_KINDS = ['sofa', 'armchair', 'chair', 'table', 'coffee', 'bed', 'cabinet', 'shelf', 'lamp', 'stool', 'rug', 'mirror'] as const;
export type PieceKind = typeof PIECE_KINDS[number];
/** What she chose. `w`, `h` and `d` in centimeters, `o` one choice for each group, `dye` what each part is made of. */
export interface PieceDraft { kind: PieceKind; w: number; h: number; d: number; o: Record<string, string>; dye: Dye[] }
/** `gone`: thrown away by her, kept only for the copies that still stand in her homes. */
export interface Piece extends PieceDraft { id: string; name: string; gone?: true }
export const MAX_PIECES = 24; const MOST = 48; export const MAX_PIECE_NAME = 26;

export interface Group { id: string; name: string; list: readonly (readonly [id: string, name: string])[] }
export type Range = readonly [min: number, max: number, start: number];
export interface KindDef { name: string; w: Range; h: Range; d: Range; groups: readonly Group[]; /** Its parts, the ones that show most first. */ parts: readonly { name: string; soft: boolean }[] }
const g = (id: string, name: string, list: string): Group => ({ id, name, list: list.split(', ').map((q) => { const [a, b] = q.split(':') as [string, string?]; return [a, b ?? a[0]!.toUpperCase() + a.slice(1)] as const; }) });
const soft = (...l: string[]): { name: string; soft: boolean }[] => l.map((n) => ({ name: n.replace('*', ''), soft: !n.endsWith('*') }));
const LEGS = 'taper:Tapered, slim:Slim metal, turned, sabre:Curved, bun:Round feet, block:Blocks, sled:Metal loop, plinth, ball:Big balls';
export const KIND: Record<PieceKind, KindDef> = {
  sofa: { name: 'Sofa', w: [150, 290, 220], h: [66, 104, 80], d: [82, 116, 94], parts: soft('Body', 'Cushions', 'Legs*', 'Accent'), groups: [g('form', 'Shape', 'straight, curved, wrap:Wraparound, chaise'), g('arm', 'Arms', 'track:Slim, block:Wide, round:Rounded, roll:Rolled, slope:Sloping, wood:Wood frame, bolster, none'), g('back', 'Back', 'loose:Cushions, tight:Smooth, channel:Channels, tuft:Diamonds, rolls, spindle:Spindles'), g('top', 'Top line', 'straight, arch, camel, scallop, wing:Wings'), g('seat', 'Seat', 'split:Cushions, bench:One long, puffy, quilt:Quilted'), g('leg', 'Legs', `${LEGS}, skirt, fringe`), g('trim', 'Details', 'none, piping, buttons, line:Metal line'), g('pillow', 'Pillows', 'none, pair, lumbar, ball:Balls')] },
  armchair: { name: 'Armchair', w: [66, 112, 84], h: [68, 114, 84], d: [70, 104, 84], parts: soft('Body', 'Cushion', 'Legs*', 'Accent'), groups: [g('form', 'Shape', 'straight, wrap:Wraparound'), g('arm', 'Arms', 'track:Slim, block:Wide, round:Rounded, roll:Rolled, slope:Sloping, wood:Wood frame, none'), g('back', 'Back', 'tight:Smooth, loose:Cushion, channel:Channels, tuft:Diamonds, rolls, spindle:Spindles'), g('top', 'Top line', 'straight, arch, camel, scallop, wing:Wings'), g('seat', 'Seat', 'bench:Smooth, puffy, quilt:Quilted'), g('leg', 'Legs', `${LEGS}, swivel, skirt, fringe`), g('trim', 'Details', 'none, piping, buttons, line:Metal line'), g('pillow', 'Pillow', 'none, lumbar, ball')] },
  chair: { name: 'Chair', w: [42, 64, 50], h: [72, 112, 84], d: [44, 62, 52], parts: soft('Seat', 'Back', 'Frame*', 'Accent'), groups: [g('back', 'Back', 'oval, arch, curve:Curved, shell, channel:Channels, spindle:Spindles, ladder, cane, wishbone, loop'), g('seat', 'Seat', 'pad:Padded, puffy, slab:Wood, woven'), g('form', 'Seat shape', 'soft:Square, round, wide:Tapered'), g('arm', 'Arms', 'none, wood, pads:Padded'), g('leg', 'Legs', 'taper:Tapered, slim:Slim metal, turned, sabre:Curved, block:Blocks, sled:Metal loop, pedestal, cross'), g('trim', 'Details', 'none, piping, buttons, fringe, tips:Metal tips')] },
  table: { name: 'Dining table', w: [80, 260, 180], h: [68, 80, 75], d: [70, 120, 92], parts: soft('Top*', 'Base*', 'Detail*'), groups: [g('top', 'Top', 'rect:Rectangle, soft:Rounded, round, oval, pill, pebble, scallop'), g('edge', 'Edge', 'thin, bull:Round, thick, knife:Slanted, apron'), g('base', 'Base', 'taper:Tapered, turned, block:Square legs, sabre:Curved, pedestal, tulip, drum:Fluted drum, twin:Two columns, slab:Panels, trestle, cross, cone, wire, arch:Arches'), g('trim', 'Details', 'none, line:Metal rim, inlay, tips:Metal tips')] },
  coffee: { name: 'Coffee table', w: [50, 150, 105], h: [26, 56, 38], d: [44, 100, 64], parts: soft('Top*', 'Base*', 'Detail*'), groups: [g('top', 'Top', 'rect:Rectangle, soft:Rounded, round, oval, pill, pebble, scallop, bean'), g('edge', 'Edge', 'bull:Round, thin, thick, knife:Slanted, tray, glass'), g('base', 'Base', 'taper:Tapered, turned, block:Square legs, sabre:Curved, ball:Big balls, drum:Fluted drum, twin:Two columns, slab:Panels, cone, wire, arch:Arches, plinth, cross, sled:Metal loop'), g('shelf', 'Underneath', 'none, shelf, slats'), g('trim', 'Details', 'none, line:Metal rim, inlay, tips:Metal tips')] },
  bed: { name: 'Bed', w: [100, 212, 168], h: [80, 170, 116], d: [208, 224, 214], parts: soft('Frame', 'Bedding', 'Legs*', 'Accent'), groups: [g('head', 'Headboard', 'panel:Smooth, channel:Channels, tuft:Diamonds, squares, rolls, cane, spindle:Spindles, slats, pillows'), g('top', 'Top line', 'straight, arch, camel, scallop, step:Steps, wing:Wings'), g('frame', 'Frame', 'soft:Padded, slab:Wood, post:Four poster, canopy'), g('foot', 'Foot', 'none, low, match:Like the head'), g('leg', 'Legs', 'taper:Tapered, slim:Slim metal, turned, bun:Round feet, block:Blocks, plinth, skirt'), g('made', 'Bedding', 'smooth, fluffy, throw, hotel'), g('trim', 'Details', 'none, piping, line:Metal line')] },
  cabinet: { name: 'Cabinet', w: [60, 220, 150], h: [52, 190, 78], d: [34, 56, 44], parts: soft('Body*', 'Fronts*', 'Legs and handles*', 'Top*'), groups: [g('form', 'Shape', 'square, soft:Rounded, oval, arch'), g('lay', 'Inside', 'doors, drawers, mixed, niche:Open middle'), g('front', 'Fronts', 'plain, frame:Framed, fluted, cane, slats, arch:Arches, sun:Circles, wave:Waves'), g('knob', 'Handles', 'knob, bar, ring, half:Half moon, cut:Cutout, tall:Tall bar'), g('leg', 'Legs', 'taper:Tapered, slim:Slim metal, turned, sabre:Curved, bun:Round feet, block:Blocks, sled:Metal loop, plinth, ball:Big balls'), g('top', 'Top', 'flat, over:Overhang, thick, rail:Gallery rail'), g('trim', 'Details', 'none, line:Metal line')] },
  shelf: { name: 'Shelf', w: [50, 180, 96], h: [80, 220, 180], d: [28, 44, 34], parts: soft('Frame*', 'Shelves*', 'Back*', 'Detail*'), groups: [g('form', 'Shape', 'case:Bookcase, arch:Arched, frame:Open frame, ladder, tower:Turned posts, soft:Rounded, steps'), g('back', 'Back', 'open, closed, cane'), g('n', 'Shelves', '3, 4, 5, 6'), g('leg', 'Legs', 'plinth, taper:Tapered, bun:Round feet, slim:Slim metal, block:Blocks'), g('trim', 'Details', 'none, line:Metal edges, crown, drawer:Drawers')] },
  lamp: { name: 'Lamp', w: [24, 70, 38], h: [34, 190, 56], d: [24, 70, 38], parts: soft('Shade', 'Base*', 'Metal*', 'Trim'), groups: [g('stand', 'Kind', 'table, floor, hang:Hanging'), g('shade', 'Shade', 'drum, cone, dome, globe, pleat:Pleated, scallop, disc, tulip, pagoda, mushroom'), g('base', 'Base', 'balls:Stacked balls, urn, column, slim, gourd, tripod, block:Stone block, arc, twist, cone'), g('trim', 'Details', 'none, band, fringe, line:Metal rim')] },
  stool: { name: 'Stool or bench', w: [34, 170, 50], h: [36, 76, 46], d: [32, 56, 42], parts: soft('Seat', 'Side', 'Legs*', 'Accent'), groups: [g('form', 'Shape', 'round, soft:Square, pill, pouf, drum, wave, saddle, scroll:Scroll ends'), g('seat', 'Seat', 'pad:Padded, puffy, quilt:Quilted, slab:Wood, woven'), g('leg', 'Legs', `${LEGS}, cross, pedestal, skirt, fringe`), g('trim', 'Details', 'none, piping, buttons, line:Metal line')] },
  rug: { name: 'Rug', w: [80, 340, 230], h: [1, 4, 2], d: [60, 280, 160], parts: soft('Rug', 'Pattern', 'Border', 'Accent'), groups: [g('form', 'Shape', 'rect:Rectangle, round, oval, pebble, scallop, arch, wave, flower'), g('art', 'Pattern', 'none, border, lines:Double border, stripe:Stripes, arcs, shapes, sun:Sunburst, check:Checks, medal:Medallion, waves, stones'), g('edge', 'Edge', 'plain, fringe, bound')] },
  mirror: { name: 'Mirror', w: [40, 120, 70], h: [40, 200, 90], d: [3, 8, 4], parts: soft('Frame*', 'Detail*', 'Foot*'), groups: [g('stand', 'Kind', 'wall, floor:On the floor'), g('form', 'Shape', 'arch, round, oval, soft:Rounded, pebble, scallop, wave, cathedral, step:Steps, shield, flower, cloud'), g('rim', 'Frame', 'slim, wide, round, puffy, double, none'), g('extra', 'Details', 'none, balls, rays, cane, crown, bow')] },
};
/** Groups that make no difference with what else she chose, so they are not shown. */
export function idle(p: PieceDraft): Set<string> {
  const s = new Set<string>(); const o = p.o; const off = (...l: string[]): void => l.forEach((k) => s.add(k));
  if (p.kind === 'sofa' || p.kind === 'armchair') { if (o.form === 'wrap' || o.form === 'curved') off('arm'); if (o.back === 'loose' || o.back === 'spindle') off('top'); if (o.form === 'curved') off('seat'); }
  if (p.kind === 'chair') { if (o.back === 'shell' || o.back === 'wishbone') off('arm'); }
  if (p.kind === 'lamp') { if (o.stand === 'hang') off('base'); }
  if (p.kind === 'stool') { if (o.form === 'pouf' || o.form === 'drum' || o.form === 'wave') off('seat', 'leg'); }
  if (p.kind === 'cabinet' && o.form === 'arch') off('top');
  if (p.kind === 'bed' && (o.head === 'pillows' || o.head === 'spindle' || o.head === 'slats')) off('top');
  if (p.kind === 'shelf' && (o.form === 'ladder' || o.form === 'frame' || o.form === 'tower')) off('leg'); if (p.kind === 'shelf' && o.form === 'ladder') off('back');
  return s;
}
/** How big it may be with what else she chose. A lamp on a table is small, one on the floor tall. */
export function limits(p: Pick<PieceDraft, 'kind' | 'o'>): { w: Range; h: Range; d: Range } {
  const k = KIND[p.kind]; let { w, h, d } = k; const o = p.o;
  if (p.kind === 'lamp') { h = o.stand === 'floor' ? [130, 190, 156] : o.stand === 'hang' ? [40, 110, 70] : [34, 78, 54]; w = d = o.stand === 'floor' ? [32, 70, 44] : o.stand === 'hang' ? [28, 80, 46] : [24, 52, 36]; }
  if (p.kind === 'mirror' && o.stand === 'floor') { h = [130, 200, 176]; w = [50, 120, 76]; } else if (p.kind === 'mirror') h = [40, 130, 88];
  if ((p.kind === 'table' || p.kind === 'coffee') && o.top === 'round') { w = p.kind === 'table' ? [80, 150, 120] : [50, 110, 84]; }
  if (p.kind === 'shelf' && o.form === 'arch') { h = [140, 220, 190]; w = [60, 116, 90]; }
  if (p.kind === 'cabinet' && o.form === 'arch') { h = [120, 210, 172]; w = [60, 130, 96]; }
  if (p.kind === 'sofa' && o.form === 'chaise') w = [200, 290, 250]; if (p.kind === 'sofa' && (o.form === 'curved' || o.form === 'wrap')) { w = [190, 290, 230]; d = [98, 116, 106]; }
  if (p.kind === 'rug' && (o.form === 'round' || o.form === 'flower')) w = d = [100, 280, 200];
  if (p.kind === 'stool' && (o.form === 'round' || o.form === 'drum' || o.form === 'pouf')) w = [34, 70, 46];
  if (p.kind === 'stool' && o.form === 'pouf') { w = [44, 80, 58]; h = [30, 48, 40]; } if (p.kind === 'stool' && o.form === 'drum') h = [34, 58, 45];
  if (p.kind === 'mirror' && (o.form === 'round' || o.form === 'flower')) { w = o.stand === 'floor' ? [100, 140, 120] : [44, 110, 80]; h = w; }
  return { w, h, d };
}
/** Round things are as deep as they are wide. */
export const evenSided = (p: Pick<PieceDraft, 'kind' | 'o'>): boolean => p.kind === 'lamp' || ((p.kind === 'table' || p.kind === 'coffee') && p.o.top === 'round') || (p.kind === 'rug' && (p.o.form === 'round' || p.o.form === 'flower')) || (p.kind === 'stool' && ['round', 'drum', 'pouf'].includes(p.o.form!));

// ---------- Making sense of a draft ----------
const HEX = /^#[0-9a-f]{6}$/i; const START_DYE: Record<PieceKind, Dye[]> = {
  sofa: [{ c: '#efe4d2', f: 'boucle' }, { c: '#efe4d2', f: 'boucle' }, { c: '#8a5a36', f: 'wood' }, { c: '#8e2130', f: 'velvet' }], armchair: [{ c: '#b7c7a0', f: 'velvet' }, { c: '#b7c7a0', f: 'velvet' }, { c: '#d9b36a', f: 'metal' }, { c: '#efe4d2', f: 'linen' }], chair: [{ c: '#efe4d2', f: 'linen' }, { c: '#efe4d2', f: 'linen' }, { c: '#8a5a36', f: 'wood' }, { c: '#d9b36a', f: 'metal' }],
  table: [{ c: '#8a5a36', f: 'wood' }, { c: '#8a5a36', f: 'wood' }, { c: '#d9b36a', f: 'metal' }], coffee: [{ c: '#efe4d2', f: 'travertine' }, { c: '#efe4d2', f: 'travertine' }, { c: '#d9b36a', f: 'metal' }], bed: [{ c: '#b7c7a0', f: 'velvet' }, { c: '#fffdf8', f: 'linen' }, { c: '#8a5a36', f: 'wood' }, { c: '#d4693a', f: 'linen' }],
  cabinet: [{ c: '#8a5a36', f: 'wood' }, { c: '#d2ab7c', f: 'cane' }, { c: '#d9b36a', f: 'metal' }, { c: '#8a5a36', f: 'wood' }], shelf: [{ c: '#b18150', f: 'wood' }, { c: '#b18150', f: 'wood' }, { c: '#efe4d2', f: 'plain' }, { c: '#d9b36a', f: 'metal' }], lamp: [{ c: '#f7f1e6', f: 'linen' }, { c: '#3f6b4f', f: 'gloss' }, { c: '#d9b36a', f: 'metal' }, { c: '#8e2130', f: 'velvet' }],
  stool: [{ c: '#d4693a', f: 'velvet' }, { c: '#d4693a', f: 'velvet' }, { c: '#8a5a36', f: 'wood' }, { c: '#efe4d2', f: 'linen' }], rug: [{ c: '#efe4d2', f: 'plush' }, { c: '#b7c7a0', f: 'plush' }, { c: '#8a5a36', f: 'plush' }, { c: '#d4693a', f: 'plush' }], mirror: [{ c: '#d9b36a', f: 'metal' }, { c: '#d9b36a', f: 'metal' }, { c: '#8a5a36', f: 'wood' }],
};
const between = (v: unknown, [lo, hi, or]: Range): number => (typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v))) : or);
/** Anything becomes something that can be made: unknown choices turn into the first one, sizes stay inside the limits. */
export function fitDraft(raw: unknown): PieceDraft | null {
  if (typeof raw !== 'object' || raw === null) return null; const r = raw as Record<string, unknown>; const kind = r.kind as PieceKind; if (!PIECE_KINDS.includes(kind)) return null; const def = KIND[kind]; const from = (typeof r.o === 'object' && r.o !== null ? r.o : {}) as Record<string, unknown>;
  const o = Object.fromEntries(def.groups.map((q) => [q.id, q.list.some(([i]) => i === from[q.id]) ? (from[q.id] as string) : q.list[0]![0]])); const lim = limits({ kind, o }); const w = between(r.w, lim.w); let h = between(r.h, lim.h); if (kind === 'mirror') h = o.form === 'round' || o.form === 'flower' ? w : Math.min(lim.h[1], Math.max(h, Math.round(w * (['arch', 'cathedral', 'shield'].includes(o.form!) ? 1.15 : 0.8)))); const d = evenSided({ kind, o }) ? w : between(r.d, lim.d);
  const l = Array.isArray(r.dye) ? (r.dye as unknown[]) : []; const dye = def.parts.map((_, i): Dye => { const q = fitOwn({ a: l[i] })?.a; const s = START_DYE[kind][i]!; const c = q?.c && HEX.test(q.c) ? q.c : s.c!; const f = q?.f ?? (q?.c ? 'plain' : s.f!); return { c, f, ...(isSized(f) ? { k: q?.k ?? 2, ...(f.startsWith('mine-') ? {} : { c2: q?.c2 ?? partner(c) }) } : {}) }; });
  return { kind, w, h, d, o, dye };
}
const ID = /^pc-([a-z]+)-([1-9]\d{0,5})$/;
export const isPiece = (id: string): boolean => ID.test(id);
const cleanName = (v: unknown): string => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, MAX_PIECE_NAME).trim() : '');
/** Her designs from a save, mended where needed. */
export function fitPieces(raw: unknown): Piece[] {
  const out: Piece[] = []; if (!Array.isArray(raw)) return out;
  for (const v of raw as unknown[]) { if (out.length >= MOST) break; const p = fitDraft(v); if (!p) continue; const r = v as Record<string, unknown>; const id = typeof r.id === 'string' ? r.id : ''; if (ID.exec(id)?.[1] !== p.kind || out.some((q) => q.id === id)) continue; if (r.gone !== true && out.filter((q) => !q.gone).length >= MAX_PIECES) continue; out.push({ ...p, id, name: cleanName(r.name) || pieceName(p), ...(r.gone === true ? { gone: true as const } : {}) }); }
  return out;
}
export const nextPiece = (l: readonly Piece[], kind: PieceKind): string => `pc-${kind}-${l.reduce((n, p) => Math.max(n, +ID.exec(p.id)![2]!), 0) + 1}`;
export const herPieces = (l: readonly Piece[]): Piece[] => l.filter((p) => !p.gone).reverse();
/** Copies of a design in all her homes, and in boxes there. */
export function copies(rooms: Record<string, RoomState>, id: string): number { let n = 0; for (const r of Object.values(rooms)) for (const i of r.items) n += (i.item === id ? 1 : 0) + (i.pack?.filter((q) => q.item === id).length ?? 0); return n; }
/** Takes every copy out of her homes. What stood on one goes into a moving box next to it, so nothing is lost. */
export function takeOut(rooms: Record<string, RoomState>, id: string): Record<string, RoomState> {
  return Object.fromEntries(Object.entries(rooms).map(([k, r]) => {
    if (!r.items.some((i) => i.item === id || i.pack?.some((q) => q.item === id))) return [k, r]; const out = new Set(r.items.filter((i) => i.item === id).map((i) => i.id)); const items: RoomState['items'] = [];
    for (const i of r.items) { if (i.on && out.has(i.on)) continue; if (!out.has(i.id)) { items.push(i.pack?.some((q) => q.item === id) ? { ...i, pack: i.pack.filter((q) => q.item !== id) } : i); continue; } const on = r.items.filter((q) => q.on === i.id && q.item !== id).map(({ on: _, ...q }) => ({ ...q, x: 0, y: 0, z: 0 })); if (on.length && !i.wall && !i.on) items.push({ id: `${i.id}-box`, item: 'moving-box', col: 0, rot: 0, x: i.x, y: 0, z: i.z, pack: on }); }
    return [k, { ...r, items }];
  }));
}
/** Designs she threw away go for good once no copy is left. */
export const swept = (l: readonly Piece[], rooms: Record<string, RoomState>): Piece[] => l.filter((p) => !p.gone || copies(rooms, p.id) > 0);

// ---------- As things in the library ----------
// The shapes (pieces-build.ts) are big, so they load only when there is a design to show: src/load-pieces.ts at the start, and with the studio and the avenue.
let made: readonly Piece[] = []; const heard = new Set<(l: readonly Piece[]) => void>();
type Maker = (p: PieceDraft, id: string, name: string) => ItemDef; let maker: Maker | null = null;
/** pieces-build.ts calls this as soon as it is there. */
export function shapesAre(f: Maker): void { maker = f; keepPieces(made); }
export const hasShapes = (): boolean => maker !== null;
export function toItem(p: Piece): ItemDef { if (!maker) throw new Error('the shapes of her furniture are not loaded yet'); return maker(p, p.id, p.name); }
/** The colors of a design as one ready color choice, in the same writing as the color files. */
export const colorsOf = (p: PieceDraft): string[] => p.dye.map((q) => `${q.c}/${q.f ?? 'plain'}`);
/** Tells the item library which designs there are. Call it whenever they change, and before rooms are read. */
export function keepPieces(l: readonly Piece[]): void { made = l; if (maker) for (const f of heard) f(l); }
export const piecesNow = (): readonly Piece[] => made;
export function onPieces(f: (l: readonly Piece[]) => void): void { heard.add(f); if (maker) f(made); }

// ---------- Names and prices ----------
const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const SW = PALETTE.flatMap((f) => f.colors);
export function colorName(c: string): string { const q = rgb(c); let best = SW[0]!; let near = Infinity; for (const s of SW) { const r = rgb(s.c); const e = q.reduce((n, v, i) => n + (v - r[i]!) ** 2, 0); if (e < near) { near = e; best = s; } } return best.name; }
const WORD: Partial<Record<Stuff, string>> = { velvet: 'velvet', linen: 'linen', boucle: 'bouclé', leather: 'leather', plush: 'plush', marble: 'marble', travertine: 'travertine', gloss: 'lacquer', floral: 'floral', stripe: 'striped', cabana: 'striped', gingham: 'gingham', plaid: 'plaid', leopard: 'leopard', zebra: 'zebra', checker: 'checkered', dots: 'dotted', damask: 'damask', houndstooth: 'houndstooth', cane: 'cane' };
const NOUN: Record<PieceKind, (o: Record<string, string>) => string> = { sofa: (o) => (o.form === 'curved' ? 'curved sofa' : 'sofa'), armchair: () => 'armchair', chair: () => 'chair', table: () => 'table', coffee: () => 'coffee table', bed: () => 'bed', cabinet: () => 'cabinet', shelf: (o) => (o.form === 'case' ? 'bookcase' : 'shelf'), lamp: (o) => (o.stand === 'floor' ? 'floor lamp' : o.stand === 'hang' ? 'pendant' : 'lamp'), stool: () => 'stool', rug: () => 'rug', mirror: () => 'mirror' };
/** "Sage velvet sofa". The same each time for the same design. */
export function pieceName(p: PieceDraft): string { const q = p.dye[p.kind === 'lamp' ? 1 : 0]!; const noun = p.kind === 'stool' && p.w > 80 ? 'bench' : NOUN[p.kind](p.o); const c = colorName(q.c!); const w = q.f?.startsWith('mine-') ? 'print' : q.f === 'metal' || q.f === 'wood' ? '' : WORD[q.f ?? 'plain'] ?? ''; const full = [c, w, noun].filter(Boolean).join(' '); return full.length <= MAX_PIECE_NAME ? full : `${c} ${noun}`.slice(0, MAX_PIECE_NAME); }
export function freshPiece(l: readonly Piece[], p: PieceDraft): string { const n = pieceName(p); const used = new Set(l.map((q) => q.name)); for (let i = 1; ; i++) { const s = i === 1 ? n : `${n.slice(0, MAX_PIECE_NAME - 3)} ${i}`; if (!used.has(s)) return s; } }
export const renamed = (p: Piece, name: string): Piece => ({ ...p, name: cleanName(name) || pieceName(p) });
const BASE: Record<PieceKind, number> = { sofa: 18, armchair: 12, chair: 8, table: 14, coffee: 10, bed: 18, cabinet: 14, shelf: 12, lamp: 7, stool: 6, rug: 8, mirror: 7 };
/** Materials cost a little. The first design is on the house. */
export const materials = (p: PieceDraft, first: boolean): number => (first ? 0 : BASE[p.kind] + p.dye.reduce((n, q) => n + (q.f === 'marble' || q.f === 'travertine' ? 2 : q.f === 'velvet' || q.f === 'metal' ? 1 : 0), 0));
