import { describe, expect, it } from 'vitest';
import { copies, evenSided, fitDraft, fitPieces, herPieces, idle, isPiece, KIND, limits, materials, MAX_PIECES, nextPiece, PIECE_KINDS, pieceName, renamed, swept, takeOut, toItem, type Piece, type PieceDraft, type PieceKind } from '../src/game/pieces';
import { MAX_TRIS } from '../src/game/pieces-build';
import { feelsOf, hasTint, inWords, judge, showKey, wishOf } from '../src/game/pieces-clients';
import { MOODS, STARTERS, surprisePiece } from '../src/game/pieces-ideas';
import { stepsFor } from '../src/game/pieces-make';
import { openSave } from '../src/game/save';
import type { RoomState } from '../src/game/types';
import { buildParts } from '../src/view/shapes';
import { colorsOf } from '../src/game/pieces';

const seeded = (n: number) => (): number => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
/** Any choices and any size inside the limits. */
function any(kind: PieceKind, seed: number): PieceDraft { const r = seeded(seed * 7919 + 11); r(); const o = Object.fromEntries(KIND[kind].groups.map((g) => [g.id, g.list[Math.floor(r() * g.list.length)]![0]])); const l = limits({ kind, o }); const s = (q: readonly number[]): number => q[0]! + r() * (q[1]! - q[0]!); return fitDraft({ kind, o, w: s(l.w), h: s(l.h), d: s(l.d) })!; }
function real(p: PieceDraft): { tris: number; lo: number[]; hi: number[]; bad: boolean } { const lo = [9, 9, 9]; const hi = [-9, -9, -9]; let tris = 0; let bad = false; for (const [g, geo] of buildParts(toItem({ ...p, id: 'x', name: 'x' }).parts, colorsOf(p))) { const a = geo.attributes.position!.array; if (g !== 'halo') tris += a.length / 9; for (let i = 0; i < a.length; i++) { const v = a[i]!; if (!Number.isFinite(v)) bad = true; if (g !== 'halo') { lo[i % 3] = Math.min(lo[i % 3]!, v); hi[i % 3] = Math.max(hi[i % 3]!, v); } } geo.dispose(); } return { tris, lo, hi, bad }; }

describe('her own furniture', () => {
  it('has every single choice in a design that builds and fits the limits', () => {
    for (const kind of PIECE_KINDS) for (const g of KIND[kind].groups) for (const [id] of g.list) { const b = any(kind, g.id.length * 31 + id.length); const o = { ...b.o, [g.id]: id }; const p = fitDraft({ ...b, o })!; expect(p.o[g.id]).toBe(id); const q = real(p); const tag = `${kind} ${JSON.stringify(p.o)}`; expect(q.bad, tag).toBe(false); expect(q.tris, tag).toBeGreaterThan(kind === 'rug' ? 1 : 60); expect(q.tris, tag).toBeLessThanOrEqual(MAX_TRIS * 1.13); }
  }, 60000);
  it.each(PIECE_KINDS)('any %s is as big as it says, stands on the floor and has its seats and tops where they are', (kind) => {
    let most = 0; for (let i = 0; i < 40; i++) {
      const p = any(kind, i + 500); const d = toItem({ ...p, id: 'x', name: 'x' }); const q = real(p); const tag = `${kind} ${i} ${JSON.stringify(p.o)}`; most = Math.max(most, q.tris); expect(q.bad, tag).toBe(false);
      for (const k of [0, 2]) expect(q.hi[k]! - q.lo[k]!, `${tag} axis ${k}`).toBeLessThan(d.size[k]! + 0.13); if (d.place !== 'hang' && d.place !== 'wall') { expect(q.lo[1]!, tag).toBeGreaterThan(-0.02); expect(q.lo[1]!, tag).toBeLessThan(0.03); expect(Math.abs(q.hi[1]! - d.size[1]), `${tag} height ${q.hi[1]} for ${d.size[1]}`).toBeLessThan(0.16); }
      if (['sofa', 'armchair', 'chair', 'stool', 'bed'].includes(kind)) { expect(d.seats?.length, tag).toBeGreaterThan(0); for (const s of d.seats!) { expect(s.p[1], tag).toBeGreaterThan(0.2); expect(s.p[1], tag).toBeLessThan(kind === 'stool' ? 0.8 : 0.72); expect(Math.abs(s.p[0]), tag).toBeLessThan(d.size[0] / 2); } }
      if (['table', 'coffee', 'cabinet', 'shelf'].includes(kind) && !(kind === 'cabinet' && p.o.form === 'arch')) { expect(d.surfaces?.length, tag).toBeGreaterThan(0); for (const s of d.surfaces!) expect(s.y, tag).toBeLessThan(d.size[1] + 0.03); }
    }
    expect(most).toBeLessThanOrEqual(MAX_TRIS * 1.13);
  }, 60000);
  it('has beautiful beginnings that stay as they were written', () => { expect(STARTERS.length).toBeGreaterThanOrEqual(12); expect(new Set(STARTERS.map((s) => s.kind)).size).toBe(12); for (const s of STARTERS) { const { name, ...p } = s; expect(fitDraft(p), name).toEqual(p); } });
  it('surprises her in every look with every kind', () => { for (const m of MOODS) for (const k of PIECE_KINDS) for (let i = 0; i < 4; i++) { const p = surprisePiece(k, seeded(i * 97 + 5), m.id); expect(fitDraft(p)).toEqual(p); } });
  it('mends what is broken and leaves out what it does not know', () => {
    expect(fitDraft(null)).toBeNull(); expect(fitDraft({ kind: 'rocket' })).toBeNull(); const p = fitDraft({ kind: 'sofa', w: 9999, h: 'x', d: -4, o: { arm: 'claws', toString: 'x' }, dye: [{ c: 'red', f: 'lava' }, 7] })!; const l = limits(p); expect(p.w).toBe(l.w[1]); expect(p.h).toBe(l.h[2]); expect(p.d).toBe(l.d[0]); expect(p.o.arm).toBe('track'); expect(p.dye).toHaveLength(4); for (const q of p.dye) expect(q.c).toMatch(/^#[0-9a-f]{6}$/i);
    for (const k of PIECE_KINDS) { const q = any(k, 3); expect(fitDraft(JSON.parse(JSON.stringify(q)))).toEqual(q); if (evenSided(q)) expect(q.d).toBe(q.w); for (const g of idle(q)) expect(KIND[k].groups.some((x) => x.id === g)).toBe(true); }
  });
  it('keeps no more than there is room for, each with its own name tag', () => { const l = Array.from({ length: 40 }, (_, i) => ({ ...any('stool', i), id: `pc-stool-${i + 1}`, name: 'x'.repeat(99) })); const f = fitPieces([...l, { ...l[0]! }, { ...l[1]!, id: 'pc-sofa-77' }, { ...l[2]!, id: 'bad' }]); expect(herPieces(f)).toHaveLength(MAX_PIECES); expect(f[0]!.name.length).toBeLessThanOrEqual(26); expect(nextPiece(f, 'bed')).toBe('pc-bed-25'); expect(isPiece('pc-bed-25')).toBe(true); expect(isPiece('paris-sofa')).toBe(false); expect(renamed(f[0]!, ' My  one ').name).toBe('My  one'); expect(renamed(f[0]!, ' ').name).toBe(pieceName(f[0]!)); });
});

const room = (items: unknown[]): RoomState => ({ wall: { id: 'paint', col: 0 }, floor: { id: 'oak', col: 0 }, window: { id: 'plain', col: 0 }, curtain: { id: 'none', col: 0 }, door: { id: 'plain', col: 0 }, mood: { id: 'plain', col: 0 }, items } as unknown as RoomState);
const put = (id: string, item: string, more = {}): object => ({ id, item, col: 0, rot: 0, x: 0, y: 0, z: 0, ...more });
describe('designs in her homes', () => {
  const p: Piece = { ...any('coffee', 4), id: 'pc-coffee-1', name: 'Low table' }; const rooms = { home: room([put('a', p.id), put('b', 'th-vase', { on: 'a', y: 0.4 }), put('c', 'paris-sofa'), put('m', 'moving-box', { pack: [put('q', p.id), put('r', 'th-vase')] })]), other: room([put('z', 'paris-sofa')]) };
  it('are counted, in boxes too', () => { expect(copies(rooms, p.id)).toBe(2); });
  it('can be taken out, and nothing that stood on them is lost', () => { const r = takeOut(rooms, p.id); expect(copies(r, p.id)).toBe(0); expect(r.other).toBe(rooms.other); const all = JSON.stringify(r.home!.items); expect(all.match(/th-vase/g)).toHaveLength(2); expect(r.home!.items.some((i) => i.on)).toBe(false); });
  it('are forgotten once thrown away and gone from every room', () => { const g: Piece = { ...p, gone: true }; expect(swept([g], rooms)).toHaveLength(1); expect(swept([g], takeOut(rooms, p.id))).toHaveLength(0); expect(swept([p], {})).toHaveLength(1); });
  it('come back from the save, and an old save has none', () => { const base = openSave(null); expect(base.pieces).toEqual([]); const old = { ...base } as Record<string, unknown>; delete old.pieces; expect(openSave(JSON.stringify(old)).pieces).toEqual([]); expect(openSave(JSON.stringify({ ...base, pieces: 'no' })).pieces).toEqual([]); const s = openSave(JSON.stringify({ ...base, pieces: [p, { ...p, id: 'pc-coffee-2', gone: true }], rooms })); expect(s.pieces).toEqual([p]); expect(copies(s.rooms, p.id)).toBe(2); });
  it('are small in the save', () => { for (const k of PIECE_KINDS) expect(JSON.stringify(any(k, 9)).length).toBeLessThan(620); });
});

describe('making and selling', () => {
  it('has two or three steps for everything, and every part gets its look', () => { for (const k of PIECE_KINDS) for (let i = 0; i < 40; i++) { const p = any(k, i); const l = stepsFor(p); expect(l.length).toBeGreaterThanOrEqual(2); expect(l.length).toBeLessThanOrEqual(3); expect(new Set(l.flatMap((s) => s.show)).size, `${k} ${JSON.stringify(p.o)}`).toBeGreaterThanOrEqual(p.dye.length - 2); for (const s of l) expect(p.dye[s.of], k).toBeDefined(); } });
  it('costs little, and the first is free', () => { for (const k of PIECE_KINDS) { expect(materials(any(k, 1), true)).toBe(0); const n = materials(any(k, 1), false); expect(n).toBeGreaterThanOrEqual(5); expect(n).toBeLessThanOrEqual(30); } });
  it('brings clients who ask for things that can be made', () => { const kinds = new Set<string>(); for (let n = 0; n < 60; n++) { const w = wishOf(n); expect(wishOf(n)).toEqual(w); kinds.add(w.kind); expect(inWords(w).length).toBeLessThan(80); let best = 0; for (let i = 0; i < 60 && best < 3; i++) best = Math.max(best, judge(surprisePiece(w.kind, seeded(i * 31 + n)), w).hearts); expect(best, inWords(w)).toBeGreaterThanOrEqual(2); } expect(kinds.size).toBeGreaterThan(9); });
  it('sees colors and moods', () => { const sofa = { ...STARTERS[1]! }; expect(hasTint(sofa, 'green')).toBe(true); expect(hasTint(sofa, 'blue')).toBe(false); expect(hasTint(STARTERS[0]!, 'cream')).toBe(true); expect(hasTint(STARTERS[5]!, 'wood')).toBe(true); expect(feelsOf(STARTERS[0]!).has('cozy')).toBe(true); expect(feelsOf(STARTERS[0]!).has('round')).toBe(true); expect(showKey(['b', 'a'])).toBe(showKey(['a', 'b'])); });
});
