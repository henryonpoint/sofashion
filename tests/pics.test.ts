import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const files = readdirSync('src', { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && /\.(tsx?|css)$/.test(f.name)).map((f) => `${f.parentPath}/${f.name}`);
describe('sheets of small pictures', () => {
  it('are always asked for by the name that carries their content, so an update never shows old pictures with a new list', () => {
    const bad = files.filter((f) => { const s = readFileSync(f, 'utf8'); return /new URL\([^)]*\.webp/.test(s) || /url\([^)$]*\.webp/.test(s); });
    expect(bad).toEqual([]);
  });
});
