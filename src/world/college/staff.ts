import type { Spot2, Vec3 } from '../../game/types';
import { hire, type Who } from '../crew';
import { detail } from '../lod';
import type { Person } from '../person';
import type { Class } from './class';

/** The professor of a room and a few people from her classes. Whoever does not come over the network is simply not there. */
export function staff(c: Class, prof: [Who, Spot2, number] | null, mates: [Who, Spot2 | Vec3, number, 'sit'?][], then?: (all: (Person | null)[]) => void): void {
  const get = async (id: Who, at: Spot2 | Vec3, face: number, sit?: string): Promise<Person | null> => { try { const q = await hire(c.w, c.p, id, at.length === 3 ? [at[0], at[2]] : at, face); if (q) { if (sit && at.length === 3) q.sit(at, face); detail(q.doll.group, false); } return q; } catch { return null; } };
  void Promise.all([prof ? get(...prof).then((q) => { c.prof = q; return q; }) : null, ...mates.map(([id, at, face, sit]) => get(id, at, face, sit).then((q) => { if (q) c.mates.push(q); return q; }))]).then((l) => { if (c.w.place === c.p) then?.(l); });
}
/** What the professor says when she comes near. */
export function greet(c: Class, pics: string[][]): void { let said = 0; let n = 0; c.p.each((dt) => { said -= dt; const q = c.prof; if (!q || c.on || said > 0 || c.w.busy || q.walking) return; const { me } = c.w; if (Math.hypot(me.x - q.x, me.z - q.z) < 1.9) { said = 11; q.face(me.x, me.z); q.act('wave', 1.3); c.w.say(q, pics[n++ % pics.length]!, 2.2); } }); }
