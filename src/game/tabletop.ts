/** Room on a table for a plate, without anything standing in anything else. Plain sums: lengths in metres, the table may have rounded ends. */
export interface Top { x: number; z: number; hw: number; hd: number; oval: boolean }
/** Something on the table, by its real sides. */
export interface Thing { id: string; x: number; z: number; a: number; b: number }
export interface Disc { x: number; z: number; r: number }
/** Air between two things. */
export const GAP = 0.012;

const inside = (t: Top, x: number, z: number, a: number, b: number): boolean => { const u = Math.abs(x - t.x); const v = Math.abs(z - t.z); return t.oval ? ((u + a * 0.7) / t.hw) ** 2 + ((v + b * 0.7) / t.hd) ** 2 <= 1 && u + a <= t.hw && v + b <= t.hd : u + a <= t.hw + 1e-6 && v + b <= t.hd + 1e-6; };
/** How far a round plate reaches into a thing; 0 or less is free. */
export const into = (p: Disc, k: Pick<Thing, 'x' | 'z' | 'a' | 'b'>): number => { const u = Math.abs(p.x - k.x) - k.a; const v = Math.abs(p.z - k.z) - k.b; return p.r - (u < 0 && v < 0 ? Math.max(u, v) : Math.hypot(Math.max(0, u), Math.max(0, v))); };
const touch = (a: Thing, b: Thing): boolean => Math.abs(a.x - b.x) < a.a + b.a + GAP && Math.abs(a.z - b.z) < a.b + b.b + GAP;

/** A place for one more thing, as near to where it stood as can be. */
function spot(t: Top, k: Thing, plates: readonly Disc[], rest: readonly Thing[]): Thing | null {
  let best: Thing | null = null; let far = Infinity; const S = 0.04; const n = Math.ceil(t.hw * 2 / S); const m = Math.ceil(t.hd * 2 / S);
  for (let i = -n; i <= n; i++) for (let j = -m; j <= m; j++) { const q = { ...k, x: k.x + i * S, z: k.z + j * S }; const d = Math.hypot(i, j); if (d >= far || !inside(t, q.x, q.z, q.a, q.b) || plates.some((p) => into(p, q) > -GAP) || rest.some((o) => touch(q, o))) continue; far = d; best = q; } return best;
}
export interface Laid { at: Disc; /** Where things go for now; null is out of sight. Only those that have to move. */ moves: Map<string, Thing | null> }
/**
 * Lay a plate as near as can be to `wish`. A free place close by is best; else what stands there moves over, and what finds no room is put away for now.
 * `plates`: those already on the table. Null when there is no room beside them.
 */
export function lay(t: Top, wish: { x: number; z: number }, r: number, things: readonly Thing[], plates: readonly Disc[] = [], reach = 0.3): Laid | null {
  let free: Disc | null = null; let any: Disc | null = null; let f = Infinity; let e = Infinity; const S = 0.04; const n = Math.ceil(reach * 1.5 / S); const q = Math.max(0, t.hw - r); const w = Math.max(0, t.hd - r);
  const cx = Math.min(t.x + q, Math.max(t.x - q, wish.x)); const cz = Math.min(t.z + w, Math.max(t.z - w, wish.z));
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const p = { x: cx + i * S, z: cz + j * S, r }; const d = Math.hypot(p.x - wish.x, p.z - wish.z); const ok = t.oval ? (Math.max(0, Math.abs(p.x - t.x)) / Math.max(0.01, t.hw - r)) ** 2 + (Math.abs(p.z - t.z) / Math.max(0.01, t.hd - r)) ** 2 <= 1.0001 : Math.abs(p.x - t.x) <= q + 1e-6 && Math.abs(p.z - t.z) <= w + 1e-6;
    if (!ok || plates.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < o.r + r + GAP)) continue; if (d < e) { e = d; any = p; } if (d < f && Math.hypot(i, j) * S <= reach && !things.some((k) => into(p, k) > -GAP)) { f = d; free = p; }
  }
  if (free && f < e + reach) return { at: free, moves: new Map() }; if (!any) return null;
  const all = [...plates, any]; const bad = things.filter((k) => into(any, k) > -GAP); const done = things.filter((k) => !bad.includes(k)); const moves = new Map<string, Thing | null>(); let lost = false;
  for (const k of bad) { const s = spot(t, k, all, done); moves.set(k.id, s); if (s) done.push(s); else lost = true; }
  // Not everything found room: once more with all of them, the big ones first.
  if (lost) { const again = new Map<string, Thing | null>(); const put: Thing[] = []; let none = 0; for (const k of [...things].sort((a, b) => b.a * b.b - a.a * a.b)) { const s = spot(t, k, all, put); if (s) put.push(s); else none++; if (!s || s.x !== k.x || s.z !== k.z) again.set(k.id, s); } if (none < [...moves.values()].filter((s) => !s).length) return { at: any, moves: again }; }
  return { at: any, moves };
}
