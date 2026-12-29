import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { files, hairName, palettes, START, type Look } from '../src/game/look';
import { garment } from '../src/game/outfit';
import { EVERYONE } from '../src/world/comet/crew';

/** A hairstyle without a file would quietly turn a guest into a copy of her. */
describe('everybody in the star restaurant', () => {
  it.each(EVERYONE.map((o, i) => [i, o] as const))('%i has hair, colors and clothes that exist', (_, o) => {
    const l = { ...START, ...o.look } as Look; expect(existsSync(`public/girl/hair/${hairName(l)}-${files.tex[l.tex]}.bin`)).toBe(true); expect(palettes.skin[l.skin]).toBeTruthy(); expect(palettes.hair[l.hairCol]).toBeTruthy();
    for (const w of o.wear) { const [id, c] = w.split(':'); expect(garment.get(id!)?.cols[+c!], w).toBeTruthy(); }
  });
});
