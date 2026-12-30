import { describe, expect, it, vi } from 'vitest';
import field from '../src/data/places/field.json';
import campus from '../src/data/places/campus.json';
import { MEETS } from '../src/game/calls';
import { art } from '../src/ui/art';
import { Dancer } from '../src/world/club/moves';
import { MOVES, moveKnob } from '../src/world/field/day';
import { HERS, SEATS } from '../src/world/field/fans';
import { SNACKS } from '../src/world/field/seats';

vi.hoisted(() => { const g = globalThis as Record<string, unknown>; g.addEventListener ??= () => {}; g.document ??= { addEventListener: () => {}, visibilityState: 'visible' }; });
const taps = field.taps as { id: string; act: string }[];
describe('game day', () => {
  it('has a way in from the lawn and a way back', () => { expect(campus.taps.some((t) => t.act === 'go:field.campus')).toBe(true); expect(taps.some((t) => t.act === 'go:campus.field')).toBe(true); expect(Object.keys(campus.arrive)).toContain('field'); });
  it('lets her choose how to be part of it', () => { for (const a of ['play', 'cheer', 'band', 'mascot', 'stands', 'paint', 'snack', 'show']) expect(taps.filter((t) => t.act === a), a).toHaveLength(1); });
  it('every move is a real one with its own picture', () => { const seen = new Set<string>(); for (const [id] of MOVES) { const d = new Dancer(); d.go(id); d.step(0.1, 0.1); expect(d.on).toBeTruthy(); const n = moveKnob(id); expect(art[n]).toContain('<svg'); seen.add(art[n]!); } expect(seen.size).toBe(MOVES.length); });
  it('keeps three seats in the first row for her and her friends', () => { expect(HERS).toHaveLength(3); for (const h of HERS) { expect(h[1]).toBe(SEATS.y); expect(Math.abs(h[0] - SEATS.x)).toBeLessThan(1.5); } });
  it('only offers what is really there when friends meet', () => { const m = MEETS.find((q) => q.id === 'field')!; for (const i of m.ideas) expect(taps.some((t) => t.id === i.act || t.act === i.act), i.act).toBe(true); });
  it('says no names of anything real and nothing about losing', () => { expect(JSON.stringify(field)).not.toMatch(/lose|loser|fail|beer|frat/i); for (const s of SNACKS) expect(art[s.pic], s.pic).toBeTruthy(); });
});
