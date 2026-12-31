import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AREAS, areaOf, ASIAN_HOME_PIN, MONTANA_HOME_PIN, FRENCH_HOME_PIN, HOME_PIN, TRAVEL } from '../src/data/travel';
import { HOMES } from '../src/game/homes';
import type { PlaceDef } from '../src/game/types';

const ids = readdirSync('src/data/places').map((f) => f.slice(0, -5)); const homes: string[] = HOMES.map((h) => h.id);
describe('the map', () => {
  it('leads to places that exist, each once', () => { const l = TRAVEL.map((t) => t.to); expect(new Set(l).size).toBe(l.length); for (const t of l) expect(ids).toContain(t); });
  it('shows every place there is', () => { for (const id of ids) if (!homes.includes(id)) expect(areaOf(id), id).not.toBe('home'); for (const h of homes) expect(areaOf(h)).toBe('home'); });
  it('has room for a thumb on every pin', () => { for (const far of [undefined, 'france', 'italy', 'asia', 'montana']) { const p = [...AREAS.filter((a) => a.city === far), ...(far === 'italy' ? [] : [far === 'asia' ? ASIAN_HOME_PIN : far === 'montana' ? MONTANA_HOME_PIN : far ? FRENCH_HOME_PIN : HOME_PIN])]; for (const a of p) for (const b of p) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(48); } });
  it('puts rooms where their door is', () => {
    for (const a of AREAS) for (const s of a.spots) { const d = JSON.parse(readFileSync(`src/data/places/${s.to}.json`, 'utf8')) as PlaceDef; const out = d.taps.filter((t) => t.act.startsWith('go:')).map((t) => areaOf(t.act.slice(3).split('.')[0]!)); if (out.length) expect(out.some((o) => o === a.to || (a.to === 'mall' && o === 'avenue')), s.to).toBe(true); }
  });
});
