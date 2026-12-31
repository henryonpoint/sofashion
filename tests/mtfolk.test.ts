import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { files, hairName } from '../src/game/look';
import { garment } from '../src/game/outfit';
import { mtFolk, mtOutfits } from '../src/world/montana/folk';

describe('people of Montana', () => {
  it('only wear clothes and colors that exist, one thing for each part of the body', () => {
    for (const l of mtOutfits()) { const slots = l.split(' ').map((x) => { const [id, col] = x.split(':'); const g = garment.get(id!); expect(g?.cols[+col!], x).toBeTruthy(); return g!.slot; }); expect(new Set(slots).size, l).toBe(slots.length); }
  });
  it('have hair that exists, a whole outfit, and come in many kinds', () => {
    const seen = new Set<string>();
    for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) for (const spot of ['town', 'snow', 'ranch', 'trail', 'dance'] as const) for (let i = 0; i < 60; i++) {
      const { look, outfit } = mtFolk(season, { spot }); const f = `${hairName(look)}-${files.tex[look.tex]}`; seen.add(f + look.skin);
      expect(existsSync(`public/girl/hair/${f}.bin`), f).toBe(true); expect(outfit.shoes).toBeTruthy(); expect(!!outfit.dress || (!!outfit.top && !!outfit.bottom)).toBe(true);
    }
    expect(seen.size).toBeGreaterThan(100);
  });
});
