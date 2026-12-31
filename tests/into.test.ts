import { describe, expect, it } from 'vitest';
import france from '../src/data/roads/france.json';
import home from '../src/data/roads/home.json';
import { AREAS, TRAVEL } from '../src/data/travel';
import { HOMES, regionOf } from '../src/game/homes';
import { canDrive, parkFor } from '../src/world/drive/into';

const stops = new Set([...home.stops, ...france.stops].map((s) => s.id));
describe('driving to a place on the map', () => {
  it('has a stop to park at for every place and home', () => { /* Italy has its own way: the coast road. */ for (const id of [...TRAVEL.map((t) => t.to), ...HOMES.map((h) => h.id)].filter((q) => !['italy', 'asia', 'montana'].includes(regionOf(q)))) expect(stops, id).toContain(parkFor(id)); });
  it('parks where a shop is', () => { for (const a of AREAS) for (const s of a.spots) expect(parkFor(s.to)).toBe(a.to === 'campus' ? 'street' : a.to); /* no cars on campus */ });
  it('never crosses the sea, and never drives within one place', () => { expect(canDrive('street', 'fr-louvre')).toBe(false); expect(canDrive('paris', 'street')).toBe(false); expect(canDrive('street', 'cafe')).toBe(false); expect(canDrive('home', 'street')).toBe(false); expect(canDrive('street', 'cinema')).toBe(true); expect(canDrive('fr-champs', 'paris')).toBe(true); expect(canDrive('cottage', 'beachhouse')).toBe(true); });
});
