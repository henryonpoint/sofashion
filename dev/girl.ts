// Development only: takes test pictures and the little pictures on the choice buttons.
import { RANGES, START, TABS, type Look } from '../src/game/look';
import { START_OUTFIT, type Outfit } from '../src/game/outfit';
import { Stage } from '../src/view/stage';
import { Studio } from '../src/view/studio';
const base = document.createElement('base'); base.href = '/'; document.head.append(base);
const stage = new Stage(document.getElementById('c') as HTMLCanvasElement, false); const s = await Studio.open(stage, START); stage.show = s;
const shot = async (l: Partial<Look>, f: [number, number, number, number?, number?], n: number, turn = 0, o: Outfit = START_OUTFIT): Promise<string> => { await s.setLook({ ...START, ...l }, o); if (f[4]) await s.nails(); return s.photo(n, f, 'image/png', turn); };
Object.assign(window, { shot, picks: [...RANGES].filter(([, r]) => r.item.t === 'pick').map(([k, r]) => [k, r.hi + 1]), sets: TABS.flatMap((t) => t.sections).flatMap((c) => c.items).flatMap((i) => (i.t === 'set' ? i.sets.map((q, n) => [i.id + n, q.l]) : [])), ready: true });
