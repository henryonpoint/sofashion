import { describe, expect, it } from 'vitest';
import { amount, bill, canCook, FIRST, fitCooked, fitErrand, fitPantry, ingredient, INGREDIENTS, missing, pickCrop, RECIPES, recipe, shop, stockUp, useUp } from '../src/game/pantry';
import { fresh, openSave } from '../src/game/save';

describe('recipes', () => {
  it('are many, each once, from every part of the world', () => { expect(RECIPES.length).toBeGreaterThan(45); expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length); for (const g of ['europe', 'americas', 'africa', 'middle-east', 'asia', 'oceania']) expect(RECIPES.some((r) => r.region === g), g).toBe(true); });
  it('use only what the store sells, and everything they ask for', () => { for (const r of RECIPES) { const used = new Set(r.steps.flatMap((s) => s.of ?? [])); for (const n of r.needs) { expect(ingredient(n), `${r.id} ${n}`).toBeTruthy(); expect(used.has(n), `${r.id} never uses ${n}`).toBe(true); } expect(r.steps.length).toBeGreaterThan(3); expect(r.steps.length).toBeLessThan(10); } });
  it('everything on the shelves is good for something', () => { for (const i of INGREDIENTS) if (i.aisle !== 'staple') expect(RECIPES.some((r) => r.needs.includes(i.id)), i.id).toBe(true); });
});
describe('the pantry', () => {
  it('starts with enough for a few dishes', () => { expect(RECIPES.filter((r) => canCook(FIRST, r)).map((r) => r.id)).toEqual(expect.arrayContaining(['pancakes', 'pomodoro', 'fried-rice'])); });
  it('knows what is missing, and never misses staples', () => { expect(missing({ rice: 1 }, ['rice', 'oil', 'egg', 'egg'])).toEqual(['egg']); expect(amount({}, 'salt')).toBeGreaterThan(9); });
  it('packets fill it and dishes use it', () => { const p = stockUp({}, ['egg', 'egg', 'nothing']); expect(p.egg).toBe(ingredient('egg')!.pack * 2); expect(useUp({ rice: 1, egg: 2 }, ['rice', 'egg', 'oil'])).toEqual({ egg: 1 }); });
  it('takes vegetables from the garden, not flowers', () => { expect(pickCrop({}, 'tomato').tomato).toBe(2); expect(pickCrop({}, 'tulip')).toEqual({}); });
});
describe('paying', () => {
  it('delivery is a fifth more, in whole coins', () => { const l = ['shrimp', 'saffron']; expect(bill(l, false)).toEqual({ goods: 10, fee: 0, total: 10 }); expect(bill(l, true)).toEqual({ goods: 10, fee: 2, total: 12 }); expect(bill(['onion'], true).fee).toBe(1); expect(bill([], true).total).toBe(0); });
  it('never goes below zero, and free play is free', () => { expect(shop({ coins: 11, pantry: {}, free: false }, ['shrimp', 'saffron'], true)).toBeNull(); expect(shop({ coins: 12, pantry: {}, free: false }, ['shrimp', 'saffron'], true)!.coins).toBe(0); expect(shop({ coins: 0, pantry: {}, free: true }, ['shrimp'], true)).toEqual({ coins: 0, pantry: { shrimp: 1 } }); });
});
describe('saves', () => {
  it('older worlds get the first basket, and nonsense is dropped', () => { expect(fitPantry(undefined)).toEqual(FIRST); expect(fitPantry({})).toEqual({}); expect(fitPantry({ egg: 2.7, salt: 4, rock: 3, rice: -1, milk: 'x' })).toEqual({ egg: 2 }); expect(fitErrand({ home: 'home', recipe: 'no' })).toBeNull(); expect(fitCooked({ poke: 2, no: 3 })).toEqual({ poke: 2 }); const { pantry: _p, cooked: _c, errand: _e, ...old } = fresh(); expect(openSave(JSON.stringify(old)).pantry).toEqual(FIRST); });
  it('come back as they were', () => { const s = { ...fresh(), pantry: { egg: 3 }, cooked: { poke: 1 }, errand: { home: 'loft', recipe: 'poke' } }; const o = openSave(JSON.stringify(s)); expect([o.pantry, o.cooked, o.errand]).toEqual([s.pantry, s.cooked, s.errand]); expect(recipe('poke')!.name).toBe('Poke bowl'); });
});
