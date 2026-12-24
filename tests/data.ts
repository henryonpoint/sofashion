import { readdirSync, readFileSync } from 'node:fs';
import type { RoomLook } from '../src/game/placement';
import { STYLES } from '../src/game/styles';
import type { ItemDef, SurfaceKind } from '../src/game/types';

/** Reads the decorating data the way the game joins it together. */
export const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const files = (dir: string, re: RegExp): string[] => readdirSync(dir).filter((f) => re.test(f)).sort().map((f) => `${dir}/${f}`);
export interface Surf { id: string; name: string; pat?: string; styles?: string[]; cols: string[][] }
export const items = files('src/data', /^items-.*json$/).flatMap((f) => json<ItemDef[]>(f)).filter((d) => d.cat !== 'street');
export const sets: Record<string, string[][]> = Object.assign({}, json<{ sets: object }>('src/data/palette.json').sets, ...files('src/data', /^colors-.*json$/).map((f) => json<object>(f)));
export const surfaces = json<Record<SurfaceKind, Surf[]>>('src/data/surfaces.json');
for (const f of files('src/data', /^surfaces-.*json$/)) for (const [k, l] of Object.entries(json<Record<string, Surf[]>>(f))) surfaces[k as SurfaceKind] = [...surfaces[k as SurfaceKind], ...l];
export const patternCode = files('src/view', /^patterns.*ts$/).map((f) => readFileSync(f, 'utf8')).join('\n');
const all = new Map(json<RoomLook[]>('src/data/looks.json').map((l) => [l.style, l]));
for (const f of files('src/data/looks', /json$/)) { const l = json<RoomLook>(f); const o = all.get(l.style); all.set(l.style, o ? { ...o, ...l, rooms: { ...o.rooms, ...l.rooms } } : { ...l, things: l.things ?? [] }); }
const kids = json<Record<string, NonNullable<RoomLook['rooms']>['kids']>>('src/data/kids-looks.json');
const closets = json<typeof kids>('src/data/closet-looks.json');
export const looks: RoomLook[] = STYLES.flatMap((s) => { const l = all.get(s.id); return l ? [{ ...l, name: s.name, rooms: { ...(kids[s.id] ? { kids: kids[s.id] } : {}), ...(closets[s.id] ? { closet: closets[s.id] } : {}), ...l.rooms } }] : []; });
