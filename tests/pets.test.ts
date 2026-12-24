import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { drawNote, SR } from '../src/audio/notes';
import { fitPet, fitPets, KINDS, MAX_ALONG, MAX_PETS, PET_NAMES, petPrice, putOn, splitWear, takeAlong, WEAR, type Pet } from '../src/game/pets';
import { openSave } from '../src/game/save';

const pet = (id: string, more: Partial<Pet> = {}): Pet => ({ id, kind: 'cat', name: 'Miso', col: 0, wear: [], ear: 0, tail: 0, along: true, ...more });

describe('her pets', () => {
  it('has plenty to choose from', () => {
    for (const k of ['cat', 'dog'] as const) { expect(KINDS[k].coats.length).toBeGreaterThanOrEqual(6); expect(new Set(KINDS[k].coats.map((c) => c.id)).size).toBe(KINDS[k].coats.length); expect(KINDS[k].ears.length).toBe(3); expect(KINDS[k].tails.length).toBe(3); }
    expect(new Set(PET_NAMES).size).toBe(PET_NAMES.length); for (const w of WEAR) { expect(w.cols.length).toBeGreaterThan(1); expect(w.price).toBeGreaterThanOrEqual(0); }
  });
  it('the first is a gift', () => { expect(petPrice(0)).toBe(0); expect(petPrice(1)).toBeGreaterThan(0); });
  it('mends or drops bad pets', () => {
    for (const bad of [null, 7, 'cat', {}, { id: '', kind: 'cat' }, { id: 'a', kind: 'fish' }]) expect(fitPet(bad)).toBeNull();
    expect(fitPet({ id: 'a', kind: 'dog', name: 'x'.repeat(40), col: 99, ear: -1, tail: 1.5, wear: ['nope:0', 'hat:99', 'hat:1', 'bow:0', 3] })).toEqual({ id: 'a', kind: 'dog', name: 'x'.repeat(16), col: 0, ear: 0, tail: 0, wear: ['bow:0'], along: true });
  });
  it('keeps pets from older saves', () => { const s = openSave(JSON.stringify({ v: 2, people: [{}], pets: [{ id: 'old', kind: 'cat', name: 'Fig', col: 2, wear: [] }] })); expect(s.pets).toEqual([pet('old', { name: 'Fig', col: 2 })]); });
  it('never holds twins, too many, or too many at once outside', () => {
    const l = fitPets([...'aabcdef'].map((id) => pet(id))); expect(l.length).toBe(MAX_PETS); expect(new Set(l.map((p) => p.id)).size).toBe(MAX_PETS); expect(l.filter((p) => p.along).length).toBe(MAX_ALONG); expect(fitPets('x')).toEqual([]);
  });
  it('wears one thing in each spot', () => {
    let w = putOn([], 'collar:0'); w = putOn(w, 'hat:1'); w = putOn(w, 'bandana:2'); expect(w).toEqual(['hat:1', 'bandana:2']); expect(putOn(w, 'hat:1')).toEqual(['bandana:2']); expect(putOn(w, 'hat:2')).toEqual(['bandana:2', 'hat:2']); expect(putOn(w, 'junk')).toEqual(w); expect(splitWear('hat')?.[1]).toBe(0);
  });
  it('someone stays home when a third comes along', () => {
    const l = [pet('a'), pet('b'), pet('c', { along: false })]; const n = takeAlong(l, 'c', true); expect(n.filter((p) => p.along).map((p) => p.id)).toEqual(['b', 'c']); expect(takeAlong(n, 'b', false).filter((p) => p.along).map((p) => p.id)).toEqual(['c']);
  });
});
describe('pet files', () => {
  it('are there, small and whole', () => { let all = 0; for (const k of ['cat', 'dog']) { const f = `public/pets/${k}.bin`; expect(existsSync(f)).toBe(true); all += statSync(f).size; expect(gunzipSync(readFileSync(f)).length).toBeGreaterThan(50_000); } expect(all).toBeLessThan(300_000); });
});
describe('music notes', () => {
  it('are finite, not too loud, and in tune', () => {
    for (const i of ['ep', 'nylon', 'vibe', 'flute', 'marimba']) { const n = 65; const d = drawNote(`${i}${n}`); let top = 0; for (const x of d) { if (!Number.isFinite(x)) throw new Error(i); top = Math.max(top, Math.abs(x)); } expect(top).toBeGreaterThan(0.2); expect(top).toBeLessThan(1.05);
      const f = 440 * 2 ** ((n - 69) / 12); const at = (c: number): number => { let a = 0; let b = 0; for (let k = 1000; k < 16000; k++) { const w = 2 * Math.PI * f * 2 ** (c / 1200) * k / SR; a += d[k]! * Math.cos(w); b += d[k]! * Math.sin(w); } return a * a + b * b; }; expect(at(0), i).toBeGreaterThan(at(45)); expect(at(0), i).toBeGreaterThan(at(-45)); }
  });
});
