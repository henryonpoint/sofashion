import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MOODS, moodFor } from '../src/audio/music';
import { drawNote } from '../src/audio/notes';

describe('music in Montana', () => {
  it('gives every place there its own', () => {
    const ours = ['mountain', 'snowfall', 'campfire', 'geyserland']; for (const n of ours) expect(MOODS).toHaveProperty(n);
    for (const f of [...readdirSync('src/data/places').filter((q) => q.startsWith('mt-')), 'mt-house']) for (const night of [false, true]) expect(ours, f).toContain(moodFor(f.replace('.json', ''), night));
    expect(moodFor('mt-geyser', false)).toBe('geyserland'); expect(moodFor('mt-ranch', true)).toBe('campfire'); expect(moodFor('mt-slopes', false)).toBe('snowfall');
  });
  it('has a guitar and a fiddle that sound, and never too loud', () => { for (const k of ['steel40', 'steel60', 'fiddle70', 'fiddle85']) { const d = drawNote(k); let m = 0; for (const v of d) { expect(Number.isFinite(v)).toBe(true); m = Math.max(m, Math.abs(v)); } expect(m).toBeGreaterThan(0.2); expect(m).toBeLessThan(1.2); } });
});
