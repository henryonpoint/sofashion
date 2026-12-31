import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLOTHES, START_OUTFIT, fitOutfit, garment } from '../src/game/outfit';

const thumbs = JSON.parse(readFileSync('src/data/clothes-thumbs.json', 'utf8')) as Record<string, number>;
const STYLES = ['french', 'street', 'sweet', 'classic', 'party', 'cozy', 'beach', 'sporty', 'minimal', 'preppy', 'romantic', 'evening', 'rocker', 'chic', 'boho', 'italian', 'riding', 'doctor', 'boss', 'chef', 'club', 'college', 'lantern'];
const SLOTS = ['top', 'bottom', 'dress', 'coat', 'shoes', 'hat', 'glasses', 'bag', 'jewelry', 'clip'];
const head = (id: string): { v: number; layer: number; parts: number[][] } => { const b = readFileSync(`public/doll/${id}.bin`); return JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString('utf8')) as never; };

describe('clothes', () => {
  it.each(CLOTHES.map((c) => [c.id, c] as const))('%s is complete', (id, c) => {
    const cut = c.cut ?? id; expect(existsSync(`public/doll/${cut}.bin`), 'has a mesh').toBe(true); expect(thumbs[id], 'has a picture').toBeTypeOf('number');
    expect(SLOTS).toContain(c.slot); expect(c.name).toBeTruthy(); expect(c.styles.length).toBeGreaterThan(0); for (const s of c.styles) expect(STYLES).toContain(s);
    expect(c.price === 0 || (c.price >= 10 && c.price <= 150), `price ${c.price}`).toBe(true);
    expect(c.cols.length).toBeGreaterThanOrEqual(3); expect(c.cols.length).toBeLessThanOrEqual(8);
    for (const k of c.cols) { expect(k.length).toBe(c.cols[0]!.length); for (const x of k) expect(x).toMatch(/^#[0-9a-f]{6}$/); }
    const zones = Math.max(...head(cut).parts.flatMap((p) => [p[3]!]).filter((z) => z < 8)); expect(c.cols[0]!.length, 'a colour for every zone').toBeGreaterThan(zones);
  });
  it('every picture has its own place', () => { const n = Object.values(thumbs); expect(new Set(n).size).toBe(n.length); expect(n.length).toBe(CLOTHES.length); });
  it('she starts dressed, in things that are free', () => { for (const s of ['top', 'bottom', 'shoes'] as const) expect(garment.get(START_OUTFIT[s]!.id)!.price).toBe(0); expect(fitOutfit(START_OUTFIT)).toEqual(START_OUTFIT); });
  it('there is something free for most places', () => { for (const s of ['top', 'bottom', 'dress', 'shoes']) expect(CLOTHES.some((c) => c.slot === s && c.price === 0), s).toBe(true); });
  it('has a detailed set for close-ups', () => { for (const id of ['body', ...new Set(CLOTHES.map((g) => g.cut ?? g.id))]) expect(statSync(`public/doll/fine/${id}.bin`).size, id).toBeLessThan(/^((court|polonaise)-gown|kimono|hanbok|chut-thai|furisode|flower-hanbok|ruqun-hanfu)$/.test(id) ? 4.2e5 : 3.2e5); });
  it('has no stray points far away from her, which would make its picture tiny', () => {
    for (const id of new Set(CLOTHES.map((g) => g.cut ?? g.id))) for (const f of [id, `fine/${id}`]) {
      const b = readFileSync(`public/doll/${f}.bin`); const h = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString('utf8')) as { lo: number[]; hi: number[] }; // the corners of the box round all its points
      expect(h.lo[1], `${f} below the ground`).toBeGreaterThan(-0.05); expect(h.hi[1], `${f} above her`).toBeLessThan(2.2);
      for (const a of [0, 2]) { expect(h.lo[a], `${f} aside`).toBeGreaterThan(-0.8); expect(h.hi[a], `${f} aside`).toBeLessThan(0.8); }
    }
  });
  it('stays small enough to fetch while she plays; the build itself keeps the first visit under 10 MB', () => { expect(readdirSync('public/doll').reduce((n, f) => n + (f === 'fine' ? 0 : statSync(`public/doll/${f}`).size), 0)).toBeLessThan(23e6); });
});
