import { beforeEach, expect, test, vi } from 'vitest';
import { garment } from '../src/game/outfit';
import { GIFTS, got, open, STAMPS, waiting } from '../src/game/mt-passport';
import { store } from '../src/store';
import { art } from '../src/ui/art';

vi.hoisted(() => { const g = globalThis as Record<string, unknown>; g.addEventListener ??= () => {}; g.document ??= { addEventListener: () => {}, visibilityState: 'visible' }; g.window ??= { setTimeout: () => 0 }; g.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} }; });
beforeEach(() => store.set({ done: [] }));
test('every stamp of the mountain passport has a picture of its own', () => { expect(new Set(STAMPS.map((s) => s.id)).size).toBe(20); for (const s of STAMPS) expect(art[`mv-s-${s.id}`], s.id).toBeTruthy(); });
test('a gift waits for its stamps, is a real piece of clothing, and opens once', () => {
  for (const g of GIFTS) { expect(garment.get(g.wear), g.wear).toBeTruthy(); expect(open(g)).toBeNull(); } expect(waiting(store.did)).toBeNull();
  for (const s of STAMPS) store.once(`mt:${s.id}`); expect(got(store.did)).toBe(20);
  for (const g of GIFTS) { expect(waiting(store.did)).toBe(g); expect(open(g)).not.toBeNull(); expect(open(g)).toBeNull(); expect(store.get().owned).toContain(g.wear); } expect(waiting(store.did)).toBeNull();
});
