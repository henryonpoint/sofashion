import { beforeEach, describe, expect, it, vi } from 'vitest';
import { incoming, keysOf, makeCode, outgoing, seal, tidyCode, toBytes, toText, unseal } from '../src/game/cloud';
import '../src/game/pieces-build';
import { fitDraft, piecesNow, toItem } from '../src/game/pieces';
import { openSave, SAVE_VERSION, type SaveFile } from '../src/game/save';

const FULL = fitDraft({ kind: 'armchair', o: { back: 'channel' }, dye: [{ c: '#ffffff', f: 'mine-1abc', k: 2 }] })!; const LAMP = fitDraft({ kind: 'lamp' })!;
const world = (o: Partial<SaveFile> = {}): SaveFile => { const s = openSave(null); return { ...s, made: true, people: [{ ...s.people[0]!, name: 'Testy' }], ...o }; };
describe('secret codes', () => {
  it('are four words and two numbers, and different every time', () => { const l = Array.from({ length: 200 }, makeCode); for (const c of l) { expect(c).toMatch(/^([a-z]+-){4}[0-9]{2}$/); expect(tidyCode(c)).toBe(c); } expect(new Set(l).size).toBe(200); });
  it('may be typed carelessly', () => { expect(tidyCode('  Peach Comet, velvet.OTTER 27 ')).toBe('peach-comet-velvet-otter-27'); });
  it('anything else is not a code', () => { for (const t of ['', 'peach', 'peach-comet-velvet-27', 'peach-comet-velvet-ottter-27', 'peach-comet-velvet-otter-7', 'peach-comet-velvet-otter-277']) expect(tidyCode(t)).toBeNull(); });
});
describe('scrambling', () => {
  it('only the right code opens a world', async () => {
    const a = await keysOf('peach-comet-velvet-otter-27'); const b = await keysOf('peach-comet-velvet-otter-28'); expect(a.id).toMatch(/^[0-9a-f]{64}$/); expect(b.id).not.toBe(a.id);
    const text = outgoing(world({ coins: 321 })); const box = await seal(text, a.key); expect(await unseal(toBytes(toText(box)), a.key)).toBe(text); await expect(unseal(box, b.key)).rejects.toThrow(); expect(new TextDecoder().decode(box)).not.toContain('coins');
  });
});
describe('what goes online', () => {
  it('has no names of her characters and no sound switches', () => { const t = outgoing(world({ sound: false })); expect(t).not.toContain('Testy'); expect(JSON.parse(t)).not.toHaveProperty('sound'); });
  it('names this device knows stay, and so do its sound switches', () => { const mine = world({ sound: false, coins: 1 }); const got = openSave(incoming(outgoing(world({ coins: 900 })), mine)); expect([got.coins, got.sound, got.people[0]!.name]).toEqual([900, false, 'Testy']); });
  it('a name follows the look when somebody was added in front', () => { const mine = world(); const p = mine.people[0]!; const extra = { ...p, name: '', look: { ...p.look, skin: p.look.skin ? 0 : 1 } }; expect(openSave(incoming(outgoing(world({ people: [extra, p] })), mine)).people.map((q) => q.name)).toEqual(['', 'Testy']); });
  it('pictures left out for size are not lost here', () => { const pic = (n: number): string => `data:image/png;base64,${n}`; const album = [1, 2, 3, 4].map(pic); expect(openSave(incoming(outgoing(world({ album }), 2), world({ album }))).album.sort()).toEqual(album); });
  it('a world from a newer game is left alone', () => { expect(incoming(JSON.stringify({ ...world(), v: SAVE_VERSION + 1 }), world())).toBeNull(); });
});

/** Two devices and a storage that follows storage/firestore.rules. */
const docs = new Map<string, { n: number; by: string; box: string }>(); let down = false; let deaf = false;
const server = (u: string, init?: RequestInit): Promise<Response> => {
  if (down) return Promise.reject(new Error('no connection')); const id = u.split('/').pop()!; const d = docs.get(id);
  if (init?.method === 'PATCH') { const f = (JSON.parse(init.body as string) as { fields: { n: { integerValue: string }; by: { stringValue: string }; box: { bytesValue: string } } }).fields; if (+f.n.integerValue !== (d ? d.n + 1 : 1)) return Promise.resolve(new Response('{}', { status: 403 })); docs.set(id, { n: +f.n.integerValue, by: f.by.stringValue, box: f.box.bytesValue }); if (deaf) return Promise.reject(new Error('answer lost')); return Promise.resolve(new Response('{}')); }
  return Promise.resolve(d ? new Response(JSON.stringify({ fields: { n: { integerValue: String(d.n) }, by: { stringValue: d.by }, box: { bytesValue: d.box } } })) : new Response('{}', { status: 404 }));
};
type Kept = Map<string, string>; let reloads = 0;
async function device(kept: Kept): Promise<{ store: typeof import('../src/store').store; online: typeof import('../src/sync').online }> {
  vi.resetModules(); vi.stubEnv('VITE_CLOUD_PROJECT', 'test'); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); }, removeItem: (k: string) => { kept.delete(k); } });
  vi.stubGlobal('addEventListener', () => {}); vi.stubGlobal('document', { addEventListener: () => {}, hidden: false }); vi.stubGlobal('window', { setTimeout: () => 0 }); vi.stubGlobal('location', { reload: () => { reloads++; } }); vi.stubGlobal('fetch', server);
  const { store } = await import('../src/store'); const { online } = await import('../src/sync'); await online.start(); return { store, online };
}
const settled = async (o: { state: string }, s: string): Promise<void> => { await vi.waitFor(() => expect(o.state).toBe(s), { timeout: 5000 }); };
describe('two devices', () => {
  beforeEach(() => { docs.clear(); down = deaf = false; reloads = 0; });
  const begin = async (): Promise<{ a: Kept; b: Kept; code: string }> => {
    const a: Kept = new Map(); const b: Kept = new Map(); const A = await device(a); A.store.set({ made: true, coins: 500, people: [{ ...A.store.me, name: 'Testy' }] }); expect(await A.online.make()).toBe(true); const code = A.online.code; A.store.pack();
    const B = await device(b); const f = await B.online.find(code.toUpperCase().replaceAll('-', ' ')); expect(f.ok && f.save.coins).toBe(500); B.online.join(); expect(reloads).toBe(1); expect(B.store.get().coins).toBe(500); B.store.pack(); return { a, b, code };
  };
  it('a change on one is there on the other', async () => {
    const { a, b } = await begin(); const B = await device(b); B.store.set({ coins: 777 }); B.store.pack(); B.online.retry(); await settled(B.online, 'ok'); expect([...docs.values()][0]!.n).toBe(2);
    const A = await device(a); expect(A.store.get().coins).toBe(777); expect(A.store.me.name).toBe('Testy'); await settled(A.online, 'ok');
  });
  it('without a connection she plays on, and it is sent later', async () => {
    const { a, b } = await begin(); down = true; let B = await device(b); B.store.set({ coins: 42 }); B.store.pack(); B.online.retry(); await settled(B.online, 'waiting'); down = false; B = await device(b); await settled(B.online, 'ok'); expect((await device(a)).store.get().coins).toBe(42);
  });
  it('an answer that got lost is not another device', async () => { const { b } = await begin(); let B = await device(b); deaf = true; B.store.set({ coins: 43 }); B.store.pack(); B.online.retry(); await settled(B.online, 'waiting'); deaf = false; B = await device(b); await settled(B.online, 'ok'); expect(B.store.get().coins).toBe(43); });
  it('changed on both: she picks, and the other one can come back', async () => {
    for (const which of ['here', 'online'] as const) {
      docs.clear(); reloads = 0; const { a, b } = await begin(); down = true; let B = await device(b); B.store.set({ coins: 10 }); B.store.pack(); B.online.retry(); await settled(B.online, 'waiting'); down = false;
      const A = await device(a); A.store.set({ coins: 20 }); A.store.pack(); A.online.retry(); await settled(A.online, 'ok'); B = await device(b); await settled(B.online, 'clash'); expect(B.online.other!.coins).toBe(20); expect(B.store.get().coins).toBe(10);
      B.online.choose(which); expect(B.store.get().coins).toBe(which === 'here' ? 10 : 20); expect(B.online.before).toBe(true); B.store.pack(); if (which === 'here') { await settled(B.online, 'ok'); expect((await device(a)).store.get().coins).toBe(10); } else { B.online.back(); expect(B.store.get().coins).toBe(10); }
    }
  });
  it('a wrong code changes nothing', async () => { const A = await device(new Map()); expect(await A.online.find('peach-comet-velvet-otter-27')).toEqual({ ok: false, why: 'none' }); expect(await A.online.find('hello')).toEqual({ ok: false, why: 'code' }); expect(A.online.state).toBe('off'); });
});
it('without a storage nothing is shown', async () => { vi.resetModules(); vi.unstubAllEnvs(); const { CLOUD_PROJECT } = await import('../src/config'); const { online } = await import('../src/sync'); expect(online.ready).toBe(!!CLOUD_PROJECT); });

describe('furniture she designed goes online and comes back', () => {
  const room = (items: object[]): object => ({ ...Object.fromEntries(['wall', 'floor', 'window', 'curtain', 'door', 'mood'].map((k) => [k, { id: 'plain', col: 0 }])), items });
  const with2 = (): SaveFile => {
    const people = world().people; const ok = { ...FULL, id: 'pc-armchair-1', name: 'Reading chair' }; const lamp = { ...LAMP, id: 'pc-lamp-2', name: 'Moon lamp' };
    return openSave(JSON.stringify({ ...world({ people }), fabrics: ['data:image/png;base64,AAAA'], pieces: [ok, lamp], rooms: { home: room([{ id: 'a', item: 'pc-armchair-1', col: 0, rot: 1, x: 1, y: 0, z: 0 }]), 'loft.main': room([{ id: 'b', item: 'pc-armchair-1', col: 0, rot: 0, x: 0, y: 0, z: 1, own: { a: { c: '#224466', f: 'velvet' } } }, { id: 'c', item: 'pc-lamp-2', col: 0, rot: 0, x: 1, y: 0, z: 1 }]) } }));
  };
  it('packed, scrambled, sent and unpacked, nothing about it changes', async () => {
    const s = with2(); expect(s.pieces).toHaveLength(2); expect(s.rooms['loft.main']!.items).toHaveLength(2); const { key } = await keysOf('peach-comet-velvet-otter-27'); const text = await unseal(toBytes(toText(await seal(outgoing(s), key))), key);
    const got = openSave(incoming(text, world())); expect(got.pieces).toEqual(s.pieces); expect(got.rooms).toEqual(s.rooms); expect(piecesNow()).toEqual(s.pieces);
    for (const p of got.pieces) expect(toItem(p).parts.length).toBeGreaterThan(2);
  });
  it('even when pictures are left out for size', () => { const s = with2(); expect(openSave(incoming(outgoing(s, 4), world())).pieces).toEqual(s.pieces); });
  it('a world from before there were designs, and one with nonsense in them, still open', () => {
    const { pieces: _, ...old } = with2(); const a = openSave(JSON.stringify({ ...old, coins: 77 })); expect([a.coins, a.pieces]).toEqual([77, []]); expect(piecesNow()).toEqual([]); expect(openSave(incoming(JSON.stringify(old), world())).pieces).toEqual([]);
    for (const bad of [null, 7, 'x', {}, [null, 3, { kind: 'spaceship', id: 'pc-spaceship-1' }, { kind: 'sofa' }, { kind: 'sofa', id: 'pc-lamp-1' }]]) { const b = openSave(JSON.stringify({ ...with2(), coins: 88, pieces: bad })); expect([b.coins, b.pieces]).toEqual([88, []]); }
    const half = openSave(JSON.stringify({ ...with2(), pieces: [{ kind: 'sofa', id: 'pc-sofa-4', w: 'wide', h: 1e9, o: { form: 'nothing' }, dye: [{ c: 'red' }] }] })).pieces[0]!; expect(half.h).toBeLessThan(120); expect(half.name.length).toBeGreaterThan(3); expect(toItem(half).seats!.length).toBeGreaterThan(0);
  });
});
