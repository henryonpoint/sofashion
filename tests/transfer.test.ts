import { beforeAll, describe, expect, it, vi } from 'vitest';
import { openSave, SAVE_VERSION } from '../src/game/save';
import { fileName, MAX_FILE, peek } from '../src/game/transfer';

const good = (): string => { const s = openSave(null); return JSON.stringify({ ...s, coins: 321, stars: 9, pets: [{ id: 'a', kind: 'dog', name: 'Maple', col: 1, wear: ['hat:0'], ear: 1, tail: 1, along: true }] }); };
describe('looking inside a file', () => {
  it('accepts a saved game, with or without a byte order mark', () => { for (const t of [good(), `\uFEFF${good()}`]) { const p = peek(t); expect(p.ok).toBe(true); if (p.ok) { expect(p.save.coins).toBe(321); expect(p.save.pets[0]!.name).toBe('Maple'); } } });
  it('refuses anything else', () => { for (const t of ['', 'hello', 'null', '[]', '{}', '{"v":1}', '{"v":"1","people":[{}]}', '{"v":1,"people":[]}', '{"v":1,"people":{}}', good().slice(0, -5), ' '.repeat(MAX_FILE + 1)]) expect(peek(t)).toEqual({ ok: false, why: 'notgame' }); });
  it('says so when the file is from a newer game', () => { expect(peek(JSON.stringify({ ...JSON.parse(good()), v: SAVE_VERSION + 1 }))).toEqual({ ok: false, why: 'newer' }); });
  it('mends a damaged one instead of breaking', () => { const p = peek('{"v":1,"people":[7],"coins":"lots","pets":"many","place":5}'); expect(p.ok).toBe(true); if (p.ok) { expect(p.save.people.length).toBe(1); expect(Number.isFinite(p.save.coins)).toBe(true); expect(p.save.pets).toEqual([]); } });
  it('the file name has the date and nothing personal', () => { expect(fileName(new Date(2026, 4, 3))).toBe('so-fashion-2026-05-03.json'); });
});
describe('moving a game', () => {
  const kept = new Map<string, string>(); let store: typeof import('../src/store').store;
  beforeAll(async () => { vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); } }); vi.stubGlobal('addEventListener', () => {}); vi.stubGlobal('document', { addEventListener: () => {}, hidden: false }); vi.stubGlobal('window', globalThis); ({ store } = await import('../src/store')); });
  it('comes out the same as it went in', () => { expect(store.unpack(good())).toBe(true); const text = store.pack(); store.set({ coins: 1, pets: [] }); expect(store.unpack(text)).toBe(true); expect(store.pack()).toBe(text); expect(store.get().coins).toBe(321); expect(store.get().pets.length).toBe(1); });
  it('a bad file changes nothing', () => { const before = store.pack(); for (const t of ['', 'null', '{"v":1}', '{"people":[]}']) expect(store.unpack(t)).toBe(false); expect(store.pack()).toBe(before); });
});
