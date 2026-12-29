import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { Kind } from '../src/game/clinic';
import guys from '../src/data/guys.json';
import { files, fitLook, hairName, palettes, START, type Look } from '../src/game/look';
import { grownUp, guest } from '../src/world/clinic/people';

// The store listens to the page; here there is none.
vi.hoisted(() => { const g = globalThis as Record<string, unknown>; g.addEventListener ??= () => {}; g.document ??= { addEventListener: () => {}, visibilityState: 'visible' }; });

/** A hairstyle without a file is asked for again and again: nobody in the exam room or at the kids' doctor may have one. */
const good = (l: Look, who: string): void => {
  expect(existsSync(`public/girl/hair/${hairName(l)}-${files.tex[l.tex]}.bin`), `${who}: ${hairName(l)}-${files.tex[l.tex]}`).toBe(true); const f = files.fringe[l.fringe]; if (f) expect(existsSync(`public/girl/hair/f-${f}-${files.tex[l.tex]}.bin`), `${who}: fringe ${f}`).toBe(true);
  expect(l.beard ?? 0).toBeLessThanOrEqual(3); expect(palettes.skin[l.skin]).toBeTruthy(); expect(palettes.hair[l.hairCol]).toBeTruthy();
};
describe('patients', () => {
  it.each(['kid', 'adult', 'elder', 'singer', 'plush', 'dog'] as Kind[])('%s: everybody has hair that exists, and so has whoever comes along', async (kind) => {
    for (let i = 0; i < 250; i++) { const q = await guest(kind, false, (['', 'arm', 'leg', 'knee'] as const)[i % 4]); good(q.look, kind); expect(Object.keys(q.outfit).length).toBeGreaterThanOrEqual(2); if (kind === 'kid') { const g = grownUp(q); good(g.look, 'grown-up'); expect(g.look.skin).toBe(q.look.skin); expect(Object.keys(g.outfit).length).toBeGreaterThanOrEqual(3); } }
  });
  it('the list of guys has only pairs that exist', () => { for (const [hair, tex] of guys.hairs) good(fitLook({ ...START, guy: 1, hair, tex, fringe: 3 }), 'guy'); });
  it('whoever is always at the kids\' doctor has hair in every texture', () => {
    const l = [...readFileSync('src/places/kidsclinic.ts', 'utf8').matchAll(/hair: (\d+)/g)].map((m) => +m[1]!); expect(l.length).toBeGreaterThanOrEqual(3); for (const hair of l) for (const tex of files.tex.keys()) good({ ...START, hair, tex }, `hair ${hair}`);
  });
});
