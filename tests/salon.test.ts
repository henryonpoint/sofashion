import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { choose, files, fitLook, NAIL_COLORS, palettes, RANGES, START, TABS, type Key, type Look } from '../src/game/look';
import { fitOutfit } from '../src/game/outfit';
import { CLIENTS, clientLook, react, today, tray, treat } from '../src/game/salon';
import { openSave } from '../src/game/save';

const names = (k: Key): string[] => { const i = RANGES.get(k)!.item; return i.t === 'pick' ? i.names : []; };
const sets = TABS.flatMap((t) => t.sections).flatMap((s) => s.items).flatMap((i) => (i.t === 'set' ? i.sets : []));
const thumbs = JSON.parse(readFileSync('src/data/thumbs.json', 'utf8')) as Record<string, number>;
const valid = (l: Look): void => expect(fitLook(l)).toEqual(l);

describe('salon choices', () => {
  it('every hairstyle has a file in every texture, of a sensible size', () => {
    expect(names('hair').length).toBe(22); expect(files.hair.length).toBe(22);
    for (const f of files.hair) for (const t of ['straight', 'wavy', 'curly', 'coily']) { const p = `public/girl/hair/${f}-${t}.bin`; expect(existsSync(p), p).toBe(true); expect(statSync(p).size, p).toBeLessThan(640_000); }
  });
  it('one-tap makeup only uses choices that exist and leaves face and hair alone', () => {
    expect(sets.length).toBeGreaterThanOrEqual(9);
    sets.forEach((s, i) => { valid({ ...START, ...s.l }); expect(thumbs[`makeup${i}`], s.n).toBeDefined(); for (const k of Object.keys(s.l)) expect(['lash', 'liner', 'shadow', 'shadowCol', 'blush', 'blushCol', 'lipFin', 'lipCol', 'sticker']).toContain(k); });
    const keys = JSON.stringify(Object.keys(sets[0]!.l).sort()); for (const s of sets) expect(JSON.stringify(Object.keys(s.l).sort()), s.n).toBe(keys);
  });
  it('nail designs come with colors that exist', () => { for (const [k, c] of Object.entries(NAIL_COLORS)) { expect(names('nailArt')[+k]).toBeTruthy(); valid({ ...START, ...c }); } });
  it('keeps nail colors she chose herself', () => {
    expect(choose(START, 'nailArt', 7).nails).toBe(NAIL_COLORS[7]!.nails);
    const mine = { ...START, nails: 5, nailCol2: 13 }; expect(choose(mine, 'nailArt', 7)).toEqual({ ...mine, nailArt: 7 });
  });
  it('a color shows as soon as it is picked', () => { expect(choose(START, 'lipCol', 4).lipFin).toBeGreaterThan(0); expect(choose({ ...START, lipFin: 5 }, 'lipCol', 4).lipFin).toBe(5); expect(choose(START, 'hairCol2', 14).fade).toBeGreaterThan(0); });
});
describe('old saves', () => {
  it('look exactly the same as before', () => {
    const old: Partial<Look> = { ...START, hair: 11, tex: 3, lash: 5, liner: 3, shadow: 4, brow: 7, sticker: 6, nails: 11, blush: 5, lipFin: 3 }; delete old.nailArt; delete old.nailCol2; delete old.nailShape;
    const l = openSave(JSON.stringify({ v: 2, people: [{ name: 'A', look: old, pic: '' }], cur: 0, made: true })).people[0]!.look;
    for (const [k, v] of Object.entries(old)) expect(l[k as Key], k).toBe(v);
    expect([l.nailArt, l.nailShape]).toEqual([0, 0]);
  });
  it('first choices kept their places', () => {
    expect(names('hair').slice(0, 12)).toEqual(['Two braids', 'Long', 'Bob', 'Pixie', 'High pony', 'Space buns', 'Half up', 'Puffs', 'Top bun', 'Pigtails', 'Side braid', 'Big & round']);
    expect([palettes.lip[0], palettes.nail[10], palettes.shadow[0]]).toEqual(['#e77978', '#f6c8b8', palettes.shadow[0]]);
  });
});
describe('helping out', () => {
  it('every client is possible', () => {
    expect(new Set(CLIENTS.map((c) => c.id)).size).toBe(CLIENTS.length);
    for (const c of CLIENTS) {
      valid(clientLook(c)); expect(fitOutfit(c.outfit)).toEqual(c.outfit); expect(c.wishes.length).toBe(3); expect(new Set(c.wishes.map((w) => w.kind)).size).toBe(3);
      let l = clientLook(c); for (const w of c.wishes) { expect(new Set([w.want, ...w.also]).size).toBe(5); for (const v of [w.want, ...w.also]) { valid(treat(l, w.kind, v)); expect(JSON.stringify(treat(l, w.kind, v)), `${c.id} ${w.kind} ${v} changes something`).not.toBe(JSON.stringify(l)); } l = treat(l, w.kind, w.want); }
    }
  });
  it('the wish is always on the tray', () => { for (const c of CLIENTS) for (const w of c.wishes) for (let s = 0; s < 9; s++) { const t = tray(w, s); expect(t).toContain(w.want); expect(t.length).toBe(5); } });
  it('any result is paid, and granted wishes pay more', () => {
    const c = CLIENTS[0]!; const right = c.wishes.map((w) => w.want); const wrong = c.wishes.map((w) => w.also[0]!);
    expect(react(c, right, 3).hits).toBe(3); expect(react(c, wrong, 3)).toEqual({ hits: 0, coins: 10, line: c.wild }); expect(react(c, right, 3).coins).toBeGreaterThan(react(c, wrong, 3).coins); expect(react(c, [null, null, null], 0).coins).toBeGreaterThan(0);
  });
  it('a shift never has the same client twice', () => { for (let i = 0; i < 20; i++) { const l = today(3); expect(new Set(l.map((c) => c.id)).size).toBe(3); } });
});
