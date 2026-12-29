import type { Step } from '../step';
import type { Visit } from '../visit';
import { Listen, Scope, Xray } from './look';
import { Cast, Hold, Plaster, Rub, Tug, Wrap } from './mend';
import { Cheer, Draw, Ears, Feather, Gift, Giraffe, Point, Tooth } from './kids';
import { Eyes, Fizz, Follow, Hammer, Hiccup, Stitch, Together } from './play';

/** Every tool in the cabinet and what it does. */
export const STEPS: Record<string, (v: Visit, a: string[]) => Step> = {
  listen: (v, a) => new Listen(v, a), scope: (v, a) => new Scope(v, a), xray: (v, a) => new Xray(v, a), cast: (v, a) => new Cast(v, a), tug: (v, a) => new Tug(v, a), plaster: (v, a) => new Plaster(v, a), wrap: (v, a) => new Wrap(v, a), hammer: (v, a) => new Hammer(v, a), eyes: (v, a) => new Eyes(v, a), fizz: (v, a) => new Fizz(v, a), hiccup: (v, a) => new Hiccup(v, a), follow: (v, a) => new Follow(v, a), stitch: (v, a) => new Stitch(v, a),
  cheer: (v, a) => new Cheer(v, a), giraffe: (v, a) => new Giraffe(v, a), ears: (v, a) => new Ears(v, a), feather: (v, a) => new Feather(v, a), tooth: (v, a) => new Tooth(v, a), point: (v, a) => new Point(v, a), draw: (v, a) => new Draw(v, a), gift: (v, a) => new Gift(v, a),
  cream: (v, a) => new Rub(v, a, 'cream'), wipe: (v, a) => new Rub(v, a, 'wipe'), soap: (v, a) => new Rub(v, a, 'soap'), roller: (v, a) => new Rub(v, a, 'roller'), ice: (v, a) => new Hold(v, a, 'ice'), warm: (v, a) => new Hold(v, a, 'warm'), temp: (v, a) => new Hold(v, a, 'temp'), stretch: (v, a) => new Together(v, a, false), balance: (v, a) => new Together(v, a, true),
};
