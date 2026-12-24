import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { hire, type Who } from '../world/crew';
import { Fx } from '../world/fx';
import { office } from '../world/office';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const o = office(w, p, fx); p.on('lift', o.lift); p.on('cover', o.cover); p.on('chair', o.chair); p.on('plant', o.plant);
  const later = (ms: number, f: () => void): void => { setTimeout(() => { if (w.place === p) f(); }, ms); };
  // Press the button: the ball comes down, everybody comes up from the elevator and dances.
  const ball = p.built.props.get('ball')!; let on = false; let y = 7; const guests: Person[] = []; const COLS = ['#ff5a92', '#8fc9f7', '#ffd45e', '#b79cf5']; const lamps = COLS.map((col, i) => ({ at: new THREE.Vector3(Math.sin(i * 1.57) * 2 + 0.7, 1.2, Math.cos(i * 1.57) * 1.5), col, r: 3 }));
  p.leave(() => { w.extraLamps.length = 0; });
  p.each((dt, t) => { y += ((on ? 3.1 : 7) - y) * (1 - Math.exp(-dt * 2.4)); ball.position.y = y; ball.visible = y < 6.6; if (!on) return; ball.rotation.y = t * 1.2; lamps.forEach((l, i) => { l.at.x = Math.sin(t * 1.1 + i * 1.57) * 2.4 + 0.7; l.at.z = Math.cos(t * 1.1 + i * 1.57) * 1.6; }); if (Math.random() < dt * 7) fx.burst([0.7 + (Math.random() - 0.5) * 5, 3.2, (Math.random() - 0.5) * 2], { n: 2, up: 0.1, fall: 1.2, secs: 2.6, cols: COLS }); });
  const beat = (i: number): void => { if (!on) return; const l = [523, 0, 659, 784, 0, 659, 880, 784]; if (l[i % 8]) (i % 4 ? sfx.tap : sfx.ding)(); later(230, () => beat(i + 1)); };
  p.on('party', () => {
    fx.jump(p.built.props.get('party')); if (on) { sfx.undo(); on = false; w.extraLamps.length = 0; for (const [i, q] of guests.entries()) { q.act('wave', 0.9); later(900 + i * 300, () => q.go(p.grid, [-3.55, -1.7], () => { const k = guests.indexOf(q); if (k >= 0) guests.splice(k, 1); w.remove(q); })); } return; }
    if (guests.length) return; on = true; sfx.star(); w.extraLamps.push(...lamps); beat(0); w.me.act('dance', 6); fx.secret('work-party', [3.2, 1.3, 0.75]);
    (['boss', 'copy', 'tailor'] as Who[]).forEach((id, i) => { void hire(w, p, id, [-3.55, -1.65]).then((q) => { if (!q) return; guests.push(q); q.doll.group.visible = false; later(500 + i * 650, () => { q.doll.group.visible = true; if (!i) sfx.ding(); q.go(p.grid, ([[-0.7, 0.5], [1.9, 0.3], [0.2, 1.5]] as [number, number][])[i]!, () => { q.faceAngle(0); if (on) q.act('dance', 999); w.say(q, ['k-party', 'heart'], 1.8); }); }); }); });
  });
  p.on('scope', () => { w.me.act('hold', 1.2); sfx.pick(); w.sheet('scope'); });
};
export default code;
