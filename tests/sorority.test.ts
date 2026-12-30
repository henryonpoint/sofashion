import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import crew from '../src/data/crew.json';
import SECRETS from '../src/data/secrets.json';

const pics = readdirSync('src/ui/art').map((f) => readFileSync(`src/ui/art/${f}`, 'utf8')).join('\n'); const hasPic = (n: string): boolean => new RegExp(`(^|[\\s{,'"])${n}['"]?:`, 'm').test(pics);
const DIR = 'src/world/sorority'; const code = ['src/places/sorority.ts', 'src/places/starlight.ts', ...readdirSync(DIR).filter((f) => f.endsWith('.ts')).map((f) => `${DIR}/${f}`)].map((f) => readFileSync(f, 'utf8')).join('\n');
describe('Starlight House', () => {
  it('has six sisters and Mama Dot, who all live there', () => { const l = Object.keys(crew).filter((c) => c.startsWith('so-')); expect(l).toHaveLength(7); for (const id of l) expect(readFileSync(`${DIR}/who.ts`, 'utf8'), id).toContain(`'${id}'`); });
  it('says yes on Bid day, whatever happened before, and gives her the room upstairs', () => { const w = readFileSync(`${DIR}/welcome.ts`, 'utf8'); expect(w).toContain('sister: true'); expect(w).toContain('home:starlight'); expect(w).not.toMatch(/sister: false/); });
  it('stays kind: nobody is ranked, turned down, dared or hurried', () => { const said = [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map((m) => m[1]!).join('\n'); expect(said).not.toMatch(/\b(reject\w*|loser|judge\w*|rank\w*|dare|pledge|hazing|initiat\w*|beer|wine|cocktail|drunk|boyfriend|too late|fail\w*)\b/i); expect(said).not.toMatch(/[\u0370-\u03ff]/); expect(said).not.toMatch(/\b(alpha|beta|gamma|delta|epsilon|kappa|lambda|sigma|omega)\b/i); });
  it('has a picture for every so- icon', () => { for (const m of new Set([...code.matchAll(/'(so-[a-z-]+)'/g)].map((q) => q[1]!))) if (!(m in crew) && !SECRETS.some((q) => q.id === m)) expect(hasPic(m) || readFileSync(`${DIR}/so.css`, 'utf8').includes(m), m).toBe(true); });
});
