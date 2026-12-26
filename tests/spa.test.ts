import { expect, it } from 'vitest';
import { Cover, HOLES, onFace, peel } from '../src/game/spa';

it('eyes and mouth stay free', () => { for (const [x, y] of HOLES) expect(onFace(x, y)).toBe(false); expect(onFace(0, 0.06)).toBe(true); expect(onFace(0.3, 0)).toBe(false); });
it('spreading back and forth covers the whole face', () => { const c = new Cover(); let last = 0; for (let y = -0.17; y < 0.13; y += 0.03) for (let x = -0.15; x <= 0.15; x += 0.02) { const f = c.dab(x, y, 0.028); expect(f).toBeGreaterThanOrEqual(last); last = f; } expect(last).toBeGreaterThan(0.95); });
it('peels from the top down', () => { expect(peel(0.1, 0.12, 0)).toEqual([0.1, 0.12]); expect(peel(-0.15, 0.13, 0.5)).toEqual([-0.15, 0.13]); const [y, z] = peel(0.1, 0.12, 0.6); expect(y).toBeLessThan(0); expect(z).toBeGreaterThan(0.17); expect(peel(-0.17, 0.12, 1)[1]).toBeGreaterThan(0.12); });
