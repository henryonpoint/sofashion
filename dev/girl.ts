// Development only: takes test pictures and the little pictures on the choice buttons.
import { RANGES, START, type Look } from '../src/game/look';
import { Stage } from '../src/view/stage';
import { Studio } from '../src/view/studio';
const base = document.createElement('base'); base.href = '/'; document.head.append(base);
const stage = new Stage(document.getElementById('c') as HTMLCanvasElement, false); const s = await Studio.open(stage, START); stage.show = s;
const shot = async (l: Partial<Look>, f: [number, number, number, number?], n: number, turn = 0): Promise<string> => { await s.girl.setLook({ ...START, ...l }); return s.photo(n, f, 'image/png', turn); };
Object.assign(window, { shot, picks: [...RANGES].filter(([, r]) => r.item.t === 'pick').map(([k, r]) => [k, r.hi + 1]), ready: true });
