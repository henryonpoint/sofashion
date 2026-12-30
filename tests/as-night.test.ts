import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MOODS, moodFor } from '../src/audio/music';
import { recipe } from '../src/game/pantry';
import type { PlaceDef } from '../src/game/types';
import { dishOf } from '../src/view/food-kit/dish';

const place = (id: string): PlaceDef => JSON.parse(readFileSync(`src/data/places/${id}.json`, 'utf8')) as PlaceDef;
const code = (id: string): string => readFileSync(`src/places/${id}.ts`, 'utf8');
describe('night market and noodle bar', () => {
  it('keeps the ways in and out', () => {
    const n = place('as-night'); expect(Object.keys(n.arrive)).toEqual(expect.arrayContaining(['start', 'as-noodle'])); expect(n.taps.map((t) => t.id)).toEqual(expect.arrayContaining(['map', 'as-noodle']));
    expect(place('as-noodle').taps.find((t) => t.id === 'door')?.act).toBe('go:as-night.as-noodle');
  });
  it('answers every tap', () => { for (const id of ['as-night', 'as-noodle']) for (const t of place(id).taps) { const a = t.act ?? ''; if (a && !/^(go|sheet):/.test(a)) expect(code(id).includes(`p.on('${a}'`), `${id} ${a}`).toBe(true); } });
  it('has every new dish as a recipe and on a plate', () => { for (const id of ['tom-yum', 'tteokbokki', 'okonomiyaki', 'egg-tarts', 'soup-dumplings', 'scallion-noodles', 'kaya-toast', 'satay']) { expect(recipe(id), id).toBeTruthy(); expect(dishOf(id)?.length, id).toBeGreaterThan(3); } });
  it('gives every place in the bay its own music', () => {
    const ours = ['neoncity', 'nightmarket', 'zen', 'mistpeaks', 'beach'];
    for (const f of readdirSync('src/data/places').filter((q) => q.startsWith('as-'))) for (const night of [false, true]) expect(ours, f).toContain(moodFor(f.replace('.json', ''), night));
    expect(moodFor('as-onsen', false)).toBe('zen'); expect(moodFor('as-mountain', true)).toBe('mistpeaks'); expect(moodFor('as-night', true)).toBe('nightmarket'); expect(moodFor('as-harbor', true)).toBe('neoncity');
  });
  it('leaves silence in the garden', () => { expect(MOODS.zen.still.length).toBeGreaterThanOrEqual(4); });
});
