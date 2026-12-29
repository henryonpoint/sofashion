import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { files, hairName, palettes, START, type Look } from '../src/game/look';

/** The people in the boardroom are written down in these files. A hairstyle without a file would quietly turn them into a copy of her. */
describe('the people in the boardroom', () => {
  const looks = ['call', 'contract', 'hire', 'room'].flatMap((f) => [...readFileSync(`src/world/boss/${f}.ts`, 'utf8').matchAll(/look: (\{[^}]*\}), wear/g)].map((m) => [f, m[1]!] as const));
  it('finds them all', () => { expect(looks.length).toBeGreaterThanOrEqual(16); });
  it.each(looks)('%s: %s has hair, a beard and colors that exist', (_, text) => {
    const l: Look = { ...START, ...(new Function('GUY', `return ${text}`) as (g: object) => Partial<Look>)({ guy: 1, fringe: 3, lash: 0 }) };
    expect(existsSync(`public/girl/hair/${hairName(l)}-${files.tex[l.tex]}.bin`)).toBe(true); expect(l.beard).toBeLessThanOrEqual(3); expect(palettes.skin[l.skin]).toBeTruthy(); expect(palettes.hair[l.hairCol]).toBeTruthy();
  });
});
