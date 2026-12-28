import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dressed, missing, PAIRS, shades, surprise, TASTES } from '../src/game/carlooks';
import { CARS, fitCar, HORNS, lookOf, MAX_CARS, myCar } from '../src/game/cars';
import type { PlaceDef } from '../src/game/types';
import { fresh } from '../src/game/save';

vi.stubGlobal('addEventListener', () => undefined); vi.stubGlobal('document', { addEventListener: () => undefined, hidden: false }); vi.stubGlobal('window', { setTimeout: () => 1 }); vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined });
const { store } = await import('../src/store');
const pics: Record<string, string> = Object.assign({}, ...Object.values(import.meta.glob<Record<string, string>>('../src/ui/art/*.ts', { eager: true, import: 'default' })));
const place = (id: string): PlaceDef => JSON.parse(readFileSync(`src/data/places/${id}.json`, 'utf8')) as PlaceDef;
/** A look that comes back from the save exactly as it went in is made of things that exist. */
const real = (look: unknown, model = 'mini'): void => { expect(fitCar({ id: 'car:1', model, name: '', look })!.look).toEqual(look); };

describe('looks for cars', () => {
  it('every taste has at least eight, all different and all possible', () => { expect(TASTES.length).toBeGreaterThanOrEqual(8); for (const t of TASTES) { expect(t.pic in pics, t.pic).toBe(true); expect(t.looks.length).toBeGreaterThanOrEqual(8); expect(new Set(t.looks.map((d) => JSON.stringify(d))).size).toBe(t.looks.length); for (const d of t.looks) real(dressed(lookOf('mini'), d)); } });
  it('a ready-made look leaves her letters and the roof alone', () => { const now = { ...lookOf('colette'), plate: 'HELLO', down: true }; const k = dressed(now, TASTES[0]!.looks[1]!); expect([k.plate, k.down]).toEqual(['HELLO', true]); });
  it('a surprise is always new, possible and never too much', () => { let now = { ...lookOf('mini'), plate: 'ME' }; for (let i = 0; i < 300; i++) { const k = surprise(now); real(k); expect(k.a).not.toBe(now.a); expect(k.plate).toBe('ME'); expect(PAIRS.some((p) => p[0] === k.a && p[1] === k.b)).toBe(true); expect(Number(!['none', 'side', 'racing'].includes(k.wrap)) + Number(k.extra !== 'none') + Number(k.glow !== 'none')).toBeLessThanOrEqual(1); now = k; } });
  it('every model comes in four colors, its own first', () => { for (const c of CARS) { const l = shades(c.id); expect(l[0]).toEqual(lookOf(c.id)); expect(new Set(l.map((k) => k.a)).size).toBe(4); l.forEach((k) => real(k, c.id)); } });
});
describe('buying and keeping', () => {
  beforeEach(() => { store.set({ ...fresh(), coins: 500 }); });
  it('says kindly what is missing, and nothing in free play', () => { expect(missing(90, { coins: 60, free: false })).toBe(30); expect(missing(90, { coins: 200, free: false })).toBe(0); expect(missing(750, { coins: 0, free: true })).toBe(0); });
  it('buys the color she chose', () => { const k = shades('mini')[2]!; const c = store.buyCar('mini', k)!; expect(c.look.a).toBe(k.a); expect(store.get().coins).toBe(410); expect(myCar(store.get())!.id).toBe(c.id); });
  it('gives one away without losing the others', () => { const a = store.buyCar('scooter')!; const b = store.buyCar('mini')!; store.set({ car: a.id }); store.dropCar(a.id); expect(store.get().cars.map((c) => c.id)).toEqual([b.id]); expect(myCar(store.get())!.id).toBe(b.id); store.dropCar(b.id); expect([store.get().cars.length, store.get().car, myCar(store.get()) ?? null]).toEqual([0, '', null]); });
  it('has a limit', () => { store.set({ free: true }); for (let i = 0; i < MAX_CARS; i++) expect(store.buyCar('mini')).toBeTruthy(); expect(store.buyCar('mini')).toBeFalsy(); });
});
describe('showroom and garage', () => {
  it('lead to each other and to the avenue', () => { const to = (id: string): string[] => place(id).taps.map((t) => t.act).filter((a) => a.startsWith('go:')); expect(to('avenue')).toEqual(expect.arrayContaining(['go:motors', 'go:garage'].map((g) => to('avenue').find((a) => a.startsWith(g))))); expect(to('motors').map((a) => a.slice(3).split('.')[0]).sort()).toEqual(['avenue', 'garage']); expect(to('garage').map((a) => a.slice(3).split('.')[0]).sort()).toEqual(['avenue', 'motors']); });
  it('every tap in them does something', () => { for (const id of ['motors', 'garage']) { const code = readFileSync(`src/places/${id}.ts`, 'utf8'); for (const t of place(id).taps) if (!t.act.startsWith('go:') && t.act !== 'sit') expect(code, t.act).toContain(`p.on('${t.act}'`); } });
  it('has a picture for every horn, tab and button', () => { expect(HORNS.length).toBeGreaterThan(4); for (const k of ['cs-paint', 'cs-wheel', 'cs-wrap', 'cs-sticker', 'cs-inside', 'cs-extra', 'cs-plate', 'cs-look', 'cs-sit', 'cs-dice', 'cs-down', 'cs-hose', 'c-lift', 'c-wash', 'c-spray', 'c-drive', 'c-horn', 'c-key', 'd-undo', 'd-turn', 'ws-bin', 'fp-left']) expect(k in pics, k).toBe(true); });
});
