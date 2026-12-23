// Development only: takes test pictures and the little pictures on the choice buttons.
import { RANGES, START, type Look } from '../src/game/look';
import { Studio } from '../src/view/studio';
const base = document.createElement('base'); base.href = '/'; document.head.append(base);
const s = await Studio.open(document.getElementById('c') as HTMLCanvasElement, START, false);
const shot = async (l: Partial<Look>, f: [number, number, number, number?], n: number, turn = 0): Promise<string> => { await s.girl.setLook({ ...START, ...l }); return s.photo(n, f, 'image/png', turn); };
Object.assign(window, { shot, picks: [...RANGES].filter(([, r]) => r.item.t === 'pick').map(([k, r]) => [k, r.hi + 1]), ready: true });
