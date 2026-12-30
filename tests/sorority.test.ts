import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import crew from '../src/data/crew.json';
import { garment } from '../src/game/outfit';
import { EVENING } from '../src/world/sorority/evening';
import SECRETS from '../src/data/secrets.json';

const pics = readdirSync('src/ui/art').map((f) => readFileSync(`src/ui/art/${f}`, 'utf8')).join('\n'); const hasPic = (n: string): boolean => new RegExp(`(^|[\\s{,'"])${n}['"]?:`, 'm').test(pics);
const DIR = 'src/world/sorority'; const code = ['src/places/sorority.ts', 'src/places/starlight.ts', ...readdirSync(DIR).filter((f) => f.endsWith('.ts')).map((f) => `${DIR}/${f}`)].map((f) => readFileSync(f, 'utf8')).join('\n');
describe('Starlight House', () => {
  it('has six sisters and Mama Dot, who all live there', () => { const l = Object.keys(crew).filter((c) => c.startsWith('so-')); expect(l).toHaveLength(7); for (const id of l) expect(readFileSync(`${DIR}/who.ts`, 'utf8'), id).toContain(`'${id}'`); });
  it('says yes on Bid day, whatever happened before, and gives her the room upstairs', () => { const w = readFileSync(`${DIR}/welcome.ts`, 'utf8'); expect(w).toContain('sister: true'); expect(w).toContain('home:starlight'); expect(w).not.toMatch(/sister: false/); });
  it('stays kind: nobody is ranked, turned down, dared or hurried', () => { const said = [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map((m) => m[1]!).join('\n'); expect(said).not.toMatch(/\b(reject\w*|loser|judge\w*|rank\w*|dare|pledge|hazing|initiat\w*|beer|wine|cocktail|drunk|boyfriend|too late|fail\w*)\b/i); expect(said).not.toMatch(/[\u0370-\u03ff]/); expect(said).not.toMatch(/\b(alpha|beta|gamma|delta|epsilon|kappa|lambda|sigma|omega)\b/i); });
  it('has evening clothes for every friend, in colors that exist', () => { for (const f of readdirSync('src/data/people')) { const id = f.slice(0, -5); const l = EVENING[id]?.split(' ') ?? []; expect(l.length, id).toBeGreaterThan(2); for (const x of l) { const [g, c] = x.split(':'); expect(garment.get(g!)?.cols[+c!], `${id} ${x}`).toBeTruthy(); } } });
  it('has a picture for every so- icon', () => { for (const m of new Set([...code.matchAll(/'(so-[a-z-]+)'/g)].map((q) => q[1]!))) if (!(m in crew) && !SECRETS.some((q) => q.id === m)) expect(hasPic(m) || readFileSync(`${DIR}/so.css`, 'utf8').includes(m), m).toBe(true); });
});
