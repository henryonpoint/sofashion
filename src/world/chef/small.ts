import * as THREE from 'three';
import * as snd from '../../audio/chef';
import { sfx } from '../../audio/sfx';
import type { Part } from '../../game/types';
import type { Play } from '../play';
import type { World } from '../world';
import type { Brigade } from './brigade';

const SAUCES: { c: string; l: string[] }[] = [{ c: '#f5a81c', l: ['x-ch-warm', 'heart'] }, { c: '#b01644', l: ['x-ch-sweet', 's-star'] }, { c: '#3f8a35', l: ['x-ch-fresh', 'heart'] }, { c: '#f2714a', l: ['x-ch-fish', 'yum'] }];
const spoon = (c: string): Part[] => [{ s: 'cyl', d: [0.006, 0.17], p: [0, -0.02, 0], c: '#e0b45c', n: 8, f: 'metal' }, { s: 'ball', d: [0.020, 0.010, 0.026], p: [0, 0.16, 0], e: [90, 0, 0], c: '#e0b45c', n: 12, f: 'metal' }, { s: 'ball', d: [0.016, 0.009, 0.021], p: [0, 0.162, 0.006], e: [90, 0, 0], c, n: 12, f: 'gloss' }];
const macaron = ([a, b]: readonly [string, string]): Part[] => [{ s: 'ball', d: [0.030, 0.014, 0.030], p: [0, 0.030, 0], c: a, n: 14 }, { s: 'cyl', d: [0.027, 0.010], p: [0, 0.026, 0], c: b, n: 14 }, { s: 'ball', d: [0.030, 0.014, 0.030], p: [0, 0.006, 0], c: a, n: 14 }];
const TUNE = [0, 2, 4, 2, 3, 1, 0];

/** The small things of the kitchen: a taste, singing pans, a pantry that dances and somebody slow among the herbs. */
export function small(g: Play, w: World, team: Brigade, free: () => boolean): (id: string) => void {
  const { p, fx } = g; let n = 0; const { me } = w; const prop = (id: string): THREE.Object3D | undefined => p.built.props.get(id); const acts = new Map<string, () => void>(); const on = (id: string, f: () => void): void => { acts.set(id, f); };
  on('taste', () => { const s = SAUCES[n++ % SAUCES.length]!; const cook = team.person('ch-sauce'); fx.hold({ parts: spoon(s.c) }, 4.2, false); if (cook) { w.say(cook, ['x-ch-spoon', '?'], 1.4); cook.doll.lookAt(new THREE.Vector3(me.x, 1.3, me.z)); g.later(4, () => cook.doll.lookAt(null)); } g.later(0.7, () => me.act('eat', 1.6)); g.later(1.7, () => { snd.mmm(); w.say(me, s.l, 1.9); fx.burst([me.x, 1.5, me.z], { n: 10, up: 0.8, out: 0.4, secs: 1, size: 0.05, cols: ['#ff8fb0', '#ffe39a'] }); }); g.later(2.8, () => { if (cook) { cook.act('cheer', 1.2); w.say(cook, ['x-ch-yes', 'x-ch-hat'], 1.5); } snd.yes(); }); });
  // The pans over the pass: a tune, all by themselves.
  const swing = new Map<number, number>(); let tunes = 0; p.each((dt) => { for (const [i, t] of swing) { const o = prop(`pan${i}`); const k = t + dt; if (o) o.rotation.z = Math.sin(k * 9) * 0.22 * Math.exp(-k * 1.6); if (k > 3) { swing.delete(i); if (o) o.rotation.z = 0; } else swing.set(i, k); } });
  on('pans', () => { tunes++; TUNE.forEach((i, k) => g.later(k * 0.24, () => { snd.pan(i); swing.set(i, 0); const o = prop(`pan${i}`); if (o) fx.burst([o.position.x, o.position.y - 0.2, o.position.z + 0.2], { n: 4, up: 0.5, out: 0.3, secs: 0.8, size: 0.05, cols: ['#ffd673', '#ffffff'] }); })); g.later(1.9, () => { for (const q of team.all.values()) if (q.doll.pose === 'idle') q.act('dance', 2.6); me.act('dance', 2.6); if (tunes >= 2) fx.secret('chef-pans', [me.x, 1.6, me.z]); }); });
  // Colored light over the shelves.
  let disco = 0; let beat = 0; const cols = ['#ff7ab0', '#7ad0ff', '#ffd45e', '#a98bff', '#7fe3b0']; const lamp = { at: new THREE.Vector3(5.38, 1.5, -2.9), col: '#ff7ab0', r: 3.4 }; p.each((dt) => { if (disco <= 0) return; disco -= dt; beat -= dt; if (beat <= 0) { beat = 0.36; lamp.col = cols[Math.floor(disco * 2.8) % 5]!; snd.dab(Math.random()); fx.burst([5.38 + Math.random() - 0.5, 1.2 + Math.random() * 0.9, -2.7], { n: 3, up: 0.6, out: 0.3, secs: 0.9, size: 0.05, cols: [cols[Math.floor(disco * 2.8) % 5]!] }); } if (disco <= 0) { const i = w.extraLamps.indexOf(lamp); if (i >= 0) w.extraLamps.splice(i, 1); } });
  on('pantry', () => { if (disco <= 0) w.extraLamps.push(lamp); disco = 3.4; sfx.sparkle(); me.act('dance', 3); w.say(me, ['music', 'x-ch-fresh'], 1.8); });
  // Among the herbs lives a snail.
  let sniffs = 0; let crawl = -1; let home = 0; p.each((dt) => { const s = prop('snail'); if (crawl < 0 || !s) return; crawl += dt; s.position.x = home - 0.30 * Math.min(1, crawl / 6) + Math.sin(crawl * 5) * 0.004; s.scale.x = 1 + Math.sin(crawl * 5) * 0.10; if (crawl > 6) { crawl = -1; s.scale.x = 1; } });
  on('herbs', () => { sniffs++; snd.fold(); const x = 4.08; fx.burst([x, 2.2, -2.8], { n: 22, up: 0.7, out: 0.7, fall: 1, secs: 1.4, size: 0.045, cols: ['#8cc152', '#4f9a38', '#cfe9a0'] }); g.later(0.4, () => { me.act('cheer', 1.4); w.say(me, ['x-ch-fresh', 'heart'], 1.6); }); if (sniffs === 3) { const s = prop('snail'); if (s) { home = s.position.x; crawl = 0; g.later(1, () => { w.say(s.position.clone().add(new THREE.Vector3(0, 0.16, 0)), ['x-ch-snail', 'heart'], 2.4); fx.secret('chef-snail', s.position); }); } } });
  on('spices', () => { snd.scrape(0.4); fx.burst([4.08, 1.15, -2.6], { n: 30, up: 0.9, out: 0.5, fall: 0.5, secs: 1.6, size: 0.05, cols: ['#f08a2c', '#e0403a', '#f5c13a', '#b5642a'] }); g.later(0.8, () => { w.say(me, ['Achoo!'], 1.2); sfx.pop(); me.act('laugh', 1.5); }); });
  on('pastry', () => { const m = ([['#f7a8bd', '#fff3e2'], ['#a9d6b8', '#fff3e2'], ['#c9b2ee', '#fbd3d9'], ['#f6cf7a', '#8a5a3e']] as const)[n++ % 4]!; fx.hold({ parts: macaron(m), sc: 1.1 }, 6); snd.dab(0.4); const q = team.person('ch-pastry'); if (q) { w.say(q, ['x-ch-sweet', 'heart'], 1.7); q.act('cheer', 1.2); } });
  return (id) => { if (free()) acts.get(id)?.(); };
}
