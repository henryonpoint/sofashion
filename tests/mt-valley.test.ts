import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fitWild, WILD } from '../src/game/wild';
import art from '../src/ui/art/x-mt-valley';
import { FACTS } from '../src/world/montana/valley/facts';
import { snug } from '../src/world/montana/valley/beast';
import { ANIMALS, BULLS } from '../src/world/montana/valley/kinds';

describe('Bison valley', () => {
  it('has a name, a fact and a picture for every page of the album', () => { for (const id of WILD) { expect(FACTS[id].name, id).toBeTruthy(); expect(FACTS[id].fact.length, id).toBeLessThan(70); expect(art[`ma-${id}`], id).toBeTruthy(); } });
  it('every animal has at least one season and one hour', () => { for (const id of WILD) { expect(FACTS[id].when?.length ?? 4).toBeGreaterThan(0); expect(FACTS[id].hour?.length ?? 3).toBeGreaterThan(0); } });
  it('keeps only pictures it knows from a save', () => { const ok = 'data:image/jpeg;base64,AAAA'; expect(fitWild({ bison: ok, cat: ok, elk: 'http://x', bear: 7, fox: `${ok}${'A'.repeat(70000)}` })).toEqual({ bison: ok }); expect(fitWild(null)).toEqual({}); expect(fitWild('x')).toEqual({}); });
  it('every picture used by its code exists', () => { const l = ['src/places/mt-valley.ts', 'src/world/montana/valley/bus.ts', 'src/world/montana/valley/lens.ts'].map((f) => readFileSync(f, 'utf8')).join(''); for (const [, id] of l.matchAll(/pic: '(ma-[a-z]+)'/g)) expect(art[id!], id).toBeTruthy(); expect(existsSync('src/ui/sheets/mt-album.tsx')).toBe(true); });
  it('leaves the street ends open', () => { const p = JSON.parse(readFileSync('src/data/places/mt-valley.json', 'utf8')) as { area: number[]; props: { at: number[]; block?: number[] }[] }; for (const q of p.props) { const [x, z] = q.at; const [bw, d] = q.block ?? [0, 0]; expect(Math.abs(x! - p.area[0]!) < bw! / 2 + 1.5 && z! + d! / 2 > 1.6).toBe(false); expect(Math.abs(x! - p.area[2]!) < bw! / 2 + 1.5 && z! + d! / 2 > 1.6).toBe(false); } });
  it('moose drop their antlers for winter, elk keep theirs until spring', () => { const horns = (s: keyof typeof BULLS, who: 'moose' | 'elk'): number => Math.max(0, ...(ANIMALS[BULLS[s][who]][0].horns ?? []).flatMap((h) => h.pts.map((p) => p[1]))); expect(horns('winter', 'moose')).toBe(0); expect(horns('winter', 'elk')).toBe(horns('autumn', 'elk')); for (const who of ['moose', 'elk'] as const) { expect(horns('spring', who)).toBeGreaterThan(0); expect(horns('spring', who)).toBeLessThan(horns('autumn', who)); } });
  it('a moose has broad hands, not beams', () => { expect(Math.max(...ANIMALS.moose[0].horns!.flatMap((h) => h.wide ?? [0])) * 2).toBeGreaterThan(0.4); });
  it('an animal fits its picture and fills it', () => { for (const [w, h] of [[3, 1.8], [2.9, 2.9], [0.8, 2.2], [1, 0.4]] as const) { const t = snug(w, h); expect(w).toBeLessThan(t * 0.75); expect(h).toBeLessThan(t); expect(Math.max(w / (t * 0.75), h / t)).toBeGreaterThan(0.75); } });
});
