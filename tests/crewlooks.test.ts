import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import crew from '../src/data/crew.json';
import { files, hairName, START, type Look } from '../src/game/look';

/** A hairstyle without a file makes somebody wait for hair that never comes. */
describe('everybody who works somewhere', () => {
  const all = Object.entries(crew as unknown as Record<string, { look?: Partial<Look> }>).filter(([, c]) => c?.look);
  it('is found', () => { expect(all.length).toBeGreaterThan(10); });
  it.each(all)('%s has hair that exists', (_, c) => { const l = { ...START, ...c.look } as Look; expect(existsSync(`public/girl/hair/${hairName(l)}-${files.tex[l.tex]}.bin`)).toBe(true); });
});
