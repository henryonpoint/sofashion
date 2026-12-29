import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { History } from '../src/game/commands';
import { files, fitLook, randomLook, RANGES, START } from '../src/game/look';
import { fresh, newPerson, openSave, type SaveFile } from '../src/game/save';
import { firstOutfit, fitOutfit, garment, randomOutfit, START_OUTFIT } from '../src/game/outfit';
import thumbs from '../src/data/thumbs.json';

describe('saves', () => {
  it('round-trips several people', () => {
    const s: SaveFile = { ...fresh(), sound: false, made: true, cur: 1, people: [{ ...newPerson(randomLook(START)), name: 'A' }, { ...newPerson(randomLook(START)), name: 'B', pic: 'data:image/webp;base64,x' }] };
    expect(openSave(JSON.stringify(s))).toEqual(s);
  });
  it('opens damaged or partial saves', () => {
    for (const t of [null, '', '{', '[]', 'null', '{"v":2,"people":5}', '{"v":2,"people":[],"cur":9}', '{"v":2,"people":[null,{"look":3}],"cur":-1}']) { const s = openSave(t); expect(s.people.length).toBeGreaterThan(0); expect(s.people[s.cur]!.look).toEqual(START); }
  });
  it('keeps her own clothes while she wears work clothes', () => { const s = fresh(); s.people[0]!.own = { ...START_OUTFIT }; const o = openSave(JSON.stringify(s)); expect(o.people[0]!.own).toEqual(START_OUTFIT); expect(openSave(JSON.stringify(fresh())).people[0]).not.toHaveProperty('own'); });
  it('opens version 2 saves with her look kept', () => { const s = openSave(JSON.stringify({ v: 2, sound: false, made: true, cur: 0, people: [{ name: 'A', look: { ...START, skin: 3 }, pic: '' }] })); expect(s.people[0]!.look.skin).toBe(3); expect(s.people[0]!.outfit).toEqual(START_OUTFIT); expect(s.made).toBe(true); expect(s.coins).toBe(60); });
  it('keeps the colors of the first hoodie, jeans and shoes once, and leaves chosen clothes alone', () => {
    const look = { ...START, top: 1, bottom: 0, shoes: 3 }; const chosen = { dress: { id: 'tee-dress', col: 1 }, shoes: { id: 'sneakers', col: 2 } };
    const s = openSave(JSON.stringify({ v: 3, made: true, cur: 0, people: [{ look, outfit: START_OUTFIT }, { look, outfit: chosen }] })); const o = s.people[0]!.outfit;
    expect(o.top!.id).toBe('star-hoodie'); expect(o).toEqual(firstOutfit(look)); expect(s.people[1]!.outfit).toEqual(chosen); expect(firstOutfit(START)).toEqual(START_OUTFIT);
    expect(openSave(JSON.stringify({ ...s, people: [{ ...s.people[0], outfit: START_OUTFIT }] })).people[0]!.outfit).toEqual(START_OUTFIT);
  });
  it('dresses surprises in clothes everyone owns', () => { for (let i = 0; i < 60; i++) { const o = randomOutfit(); expect(fitOutfit(o)).toEqual(o); for (const w of Object.values(o)) expect(garment.get(w.id)!.price).toBe(0); } });
  it('opens version 1 saves', () => { const s = openSave('{"v":1,"sound":false,"look":{"skin":4}}'); expect(s.sound).toBe(false); expect(s.people[0]!.look).toEqual(START); });
  it('drops impossible values and keeps good ones', () => { const l = fitLook({ skin: 3, eye: 999, jaw: -4, hair: 'x', eyeCol2: -1 }); expect(l).toEqual({ ...START, skin: 3, jaw: -4 }); });
});
describe('looks', () => {
  it('every choice is in range, for the starting look and 300 surprises', () => {
    expect(Object.keys(START).filter((k) => k !== 'guy' && k !== 'beard').sort()).toEqual([...RANGES.keys()].sort()); // those two are for people in town only
    for (let i = 0; i < 300; i++) { const l = i ? randomLook(START) : START; expect(fitLook(l)).toEqual(l); }
  });
  it('every hairstyle, texture and fringe has its file', () => {
    expect(files.hair.length - 1).toBe(RANGES.get('hair')!.hi); expect(files.fringe.length - 1).toBe(RANGES.get('fringe')!.hi);
    for (const t of files.tex) { for (const h of files.hair) expect(existsSync(`public/girl/hair/${h}-${t}.bin`)).toBe(true); for (const f of files.fringe) if (f) expect(existsSync(`public/girl/hair/f-${f}-${t}.bin`)).toBe(true); }
  });
  it('every picture choice has a picture', () => {
    for (const [k, r] of RANGES) if (r.item.t === 'pick') for (let i = 0; i <= r.hi; i++) expect(thumbs, k + i).toHaveProperty(k + i);
    expect(readFileSync('public/girl/thumbs.webp').length).toBeGreaterThan(10000);
  });
});
describe('undo', () => {
  it('walks back and forward', () => {
    const h = new History<number>(); h.push(1); h.push(2);
    expect(h.undo(3)).toBe(2); expect(h.undo(2)).toBe(1); expect(h.undo(1)).toBeNull(); expect(h.redo(1)).toBe(2);
  });
});
