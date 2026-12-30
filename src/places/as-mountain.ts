// Pillar peaks in a sea of mist.
import { ground } from '../world/asia/mountain/land';
import { scene } from '../world/asia/mountain/scene';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => { const g = new Play(w, p); const v = scene(g); p.ground(ground); 
  // She walks up steps here, so the picture climbs with her.
  const V = p.def.view!; const base = [V.y!, V.portrait!.y!] as const; let up = 0; const lift = (k: number): void => { V.y = base[0] + k; V.portrait!.y = base[1] + k; }; lift(up = ground(w.me.x, w.me.z)); p.leave(() => { lift(0); }); const flat = w.floor.bind(w); w.floor = (q, y) => { if (y !== undefined) return flat(q, y); let f = flat(q, ground(w.me.x)); for (let i = 0; i < 4 && f; i++) f = flat(q, ground(f.x, f.z)); return f; }; p.leave(() => { delete (w as Partial<typeof w>).floor; });
  p.each((dt) => { v.step(); up += (ground(w.me.x) - up) * (1 - Math.exp(-dt * 6)); lift(up); }); };
export default code;
