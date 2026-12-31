import { sfx } from '../../../audio/sfx';
import type { Play } from '../../play';
import type { Person } from '../../person';
import { store } from '../../../store';
import { mtFolk } from '../folk';

/** Two people who work here: one by the horses, one at the river. They wave when she comes by and tell her what there is to do. While she does something they are out of the picture. */
const POSTS: { at: [number, number]; face: number; guy: boolean; old: boolean; act: 'wave' | 'cheer'; says: string[][] }[] = [
  { at: [-18.3, -2.1], face: 22, guy: Math.random() < 0.5, old: true, act: 'wave', says: [['h-horse', 'heart'], ['mr-calf', 'h-brush'], ['mr-dance', 'star']] },
  { at: [18.7, -4.4], face: -14, guy: Math.random() < 0.5, old: false, act: 'cheer', says: [['mr-raft', 'heart'], ['mr-fish', 'star'], ['mr-splash', 'mr-raft']] }
];
/** Gives back what a tap on one of them does. */
export function hands(g: Play): (i: number) => void {
  const { w, p } = g; const l: (Person | null)[] = POSTS.map(() => null); const wait = POSTS.map(() => 1.5); const nth = POSTS.map(() => 0);
  const talk = (i: number): void => { const q = l[i]; if (!q || !q.doll.group.visible) return; const o = POSTS[i]!; q.act(o.act, 1.8); w.say(q, o.says[nth[i]!++ % o.says.length]!, 2.6); wait[i] = 16; };
  POSTS.forEach((o, i) => { const f = mtFolk(store.get().season, { spot: 'ranch', guy: o.guy, old: o.old }); g.join(f.look, f.outfit, o.at, o.face, (q) => { l[i] = q; }); });
  p.each((dt) => { POSTS.forEach((o, i) => { const q = l[i]; if (!q) return; const x = w.focus?.at.x ?? w.me.x; q.doll.group.visible = !w.busy && Math.abs(x - o.at[0]) < (w.life.meeting.mates.length > 1 ? 6.5 : 13); if ((wait[i]! -= dt) < 0 && !w.busy && Math.hypot(w.me.x - o.at[0], w.me.z - o.at[1]) < 3) talk(i); }); });
  return (i) => { if (w.busy) return; sfx.pop(); talk(i); w.me.act('wave', 1.4); };
}
