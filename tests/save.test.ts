import { describe, expect, it } from 'vitest';
import { History } from '../src/game/commands';
import { openSave, SAVE_VERSION, type SaveFile } from '../src/game/save';
import type { Look } from '../src/game/types';
import start from '../src/data/character.json';
import hair from '../src/data/hair.json';

const fresh: SaveFile = { v: SAVE_VERSION, sound: true, look: start as Look };
describe('saves', () => {
  it('round-trips', () => {
    const s: SaveFile = { ...fresh, sound: false, look: { ...fresh.look, skin: 7, top: { id: 'tee', col: 3, pat: 2 } } };
    expect(openSave(JSON.stringify(s), fresh)).toEqual(s);
  });
  it('opens damaged or partial saves without crashing', () => {
    for (const t of [null, '', '{', '[]', 'null', '{"look":5}', '{"look":{"hair":null,"skin":"x"}}']) expect(openSave(t, fresh).look.hair.id).toBe(fresh.look.hair.id);
  });
  it('keeps what it can and fills in new things', () => {
    const s = openSave('{"v":1,"look":{"skin":4,"hair":{"id":"afro","col":2}}}', fresh);
    expect(s.look.skin).toBe(4);
    expect(s.look.hair).toEqual({ id: 'afro', col: 2 });
    expect(s.look.shoes).toEqual(fresh.look.shoes);
  });
});
describe('undo', () => {
  it('walks back and forward', () => {
    const h = new History<number>();
    h.push(1); h.push(2);
    expect(h.undo(3)).toBe(2);
    expect(h.undo(2)).toBe(1);
    expect(h.undo(1)).toBeNull();
    expect(h.redo(1)).toBe(2);
  });
});
describe('hair data', () => {
  it('has at least 20 styles made only of pieces that exist', () => {
    expect(hair.styles.length).toBeGreaterThanOrEqual(20);
    for (const s of hair.styles) for (const u of s.use) expect(Object.keys(hair.pieces)).toContain(u);
  });
});
