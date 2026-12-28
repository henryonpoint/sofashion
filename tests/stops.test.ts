import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LIFT_COINS, liftPay, PAID_LIFTS } from '../src/game/lifts';
import type { RoadMapDef } from '../src/game/roads';
import { FOAMS, friendSnack, rainbow, SNACKS, snackPrice } from '../src/game/stops';

const pics: Record<string, string> = Object.assign({}, ...Object.values(import.meta.glob<Record<string, string>>('../src/ui/art/*.ts', { eager: true, import: 'default' })));
const has = (k: string): boolean => k in pics;
describe('stops on the way', () => {
  const map = JSON.parse(readFileSync('src/data/roads/home.json', 'utf8')) as RoadMapDef;
  it('are on the map, each with its picture', () => { for (const act of ['snack', 'wash', 'movie']) expect(map.stops.filter((s) => s.act === act)).toHaveLength(1); for (const s of map.stops) expect(has(s.icon), s.icon).toBe(true); });
  it('never turn her away from the snack window', () => { for (const s of SNACKS) { expect(snackPrice(s, 0)).toBe(0); expect(snackPrice(s, 500)).toBe(s.price); expect(snackPrice(s, s.price)).toBe(s.price); expect(has(s.pic)).toBe(true); } });
  it('give friends something else than her', () => { SNACKS.forEach((_, i) => { for (let k = 0; k < 4; k++) { const f = friendSnack(i, k); expect(f).not.toBe(i); expect(SNACKS[f]).toBeTruthy(); } }); });
  it('want all three colors for the rainbow', () => { expect(rainbow(new Set([0, 1]))).toBe(false); expect(rainbow(new Set(FOAMS.map((_, i) => i)))).toBe(true); });
  it('pay for a few rides a day', () => { expect(liftPay(0)).toBe(LIFT_COINS); expect(liftPay(PAID_LIFTS)).toBe(0); });
});
