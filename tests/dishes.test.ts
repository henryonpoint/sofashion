import { describe, expect, it } from 'vitest';
import { ALL_DISHES, dishId, dishItem, dishOf, herDishes, isDish, plate, type Dish } from '../src/game/dishes';
import { openSave } from '../src/game/save';
import { ITEMS } from '../src/view/build';
import { COLSETS } from '../src/view/shapes';

describe('plates she paints', () => {
  it('each has a short name of its own that says what it looks like', () => { expect(new Set(ALL_DISHES).size).toBe(125); for (const id of ALL_DISHES) expect(dishId(dishOf(id)!)).toBe(id); expect(isDish('plate-wall')).toBe(false); expect(isDish('dish-905')).toBe(false); });
  it('can be looked up as a thing for the wall, but stand in no list', () => {
    for (const id of ALL_DISHES) { const d = ITEMS[id]!; expect(d.id).toBe(id); expect(d.place).toBe('wall'); expect(COLSETS[d.cols]!.length).toBe(5); expect(d.parts.length).toBe(plate(dishOf(id)!).length); } expect(ITEMS['dish-000']).toBe(ITEMS['dish-000']);
    expect(Object.keys(ITEMS).some(isDish)).toBe(false); expect(dishItem('dish-123').price).toBeUndefined();
  });
  it('show the colors she chose', () => { const rim = COLSETS[ITEMS['dish-310']!.cols]![0]![0]; expect(plate([3, 1, 0] as Dish)[0]!.c).toBe(rim); });
  it('stay in her save, on the wall and in the tray, the newest first; an old save simply has none', () => {
    const fresh = openSave(null); const wall = { id: 'fine', col: 0 }; const at = { id: 'q1', item: 'dish-142', x: 0, y: 1.6, z: 0, rot: 0, col: 2, wall: 'back' };
    const s = openSave(JSON.stringify({ ...fresh, owned: ['item:x', 'dish-142', 'dish-003'], rooms: { 'it-villa': { wall, floor: wall, window: wall, curtain: wall, door: wall, mood: wall, items: [at] } } }));
    expect(herDishes(s.owned)).toEqual(['dish-003', 'dish-142']); expect(s.rooms['it-villa']!.items[0]).toMatchObject({ item: 'dish-142', col: 2 }); expect(herDishes(fresh.owned)).toEqual([]);
  });
});
