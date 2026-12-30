import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { files, hairName } from '../src/game/look';
import { garment } from '../src/game/outfit';
import { bayFolk } from '../src/world/asia/folk';

describe('people of Lantern Bay', () => {
  it('only wear clothes and colors that exist', () => {
    for (const m of readFileSync('src/world/asia/folk.ts', 'utf8').matchAll(/'([a-z-]+:\d[^']*)'/g)) for (const x of m[1]!.split(' ')) { const [id, col] = x.split(':'); expect(garment.get(id!)?.cols[+col!], x).toBeTruthy(); }
  });
  it('have hair that exists, a whole outfit, and come in many kinds', () => {
    const seen = new Set<string>();
    for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) for (const spot of ['street', 'night', 'garden', 'green', 'beach'] as const) for (let i = 0; i < 60; i++) {
      const { look, outfit } = bayFolk(season, { spot }); const f = `${hairName(look)}-${files.tex[look.tex]}`; seen.add(f + look.skin);
      expect(existsSync(`public/girl/hair/${f}.bin`), f).toBe(true); expect(outfit.shoes).toBeTruthy(); expect(!!outfit.dress || (!!outfit.top && !!outfit.bottom)).toBe(true);
    }
    expect(seen.size).toBeGreaterThan(100);
  });
});
