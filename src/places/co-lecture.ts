import { pitch } from '../world/college/business';
import { Class } from '../world/college/class';
import { bigDay, graduation } from '../world/college/grad';
import { greet, staff } from '../world/college/staff';
import { Crowd, holder, type Seat } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

/** The lecture hall: a stage, a board, rows that rise, and the place where everybody graduates. */
const code: PlaceCode = (w, p) => {
  const c = new Class(w, p); const guests = { jump: 0 }; p.ground((x, z) => (x > -6.3 && x < -1.4 && z < -1.24 ? 0.24 : 0));
  const seats: Seat[] = []; const R: number[] = []; [[0, -3.4], [0, -2.0], [0, -0.7], [1, -3.7], [1, -2.9], [1, -2.2], [1, -0.6], [2, -3.8], [2, -3.1], [2, -1.5], [2, 0.1], [3, -3.6], [3, -2.9], [3, -2.3], [3, -0.9], [3, -0.1], [4, -3.7], [4, -2.9], [4, -1.9], [4, -1.3], [4, -0.5], [4, 0.2]].forEach(([r, z], i) => { R.push(r!); const o = holder(c.g); o.position.set(1.26 + r! * 1.2, 0.36 * r! + 0.5, z!); o.rotation.y = -Math.PI / 2 + ((i * 7) % 5 - 2) * 0.09; o.updateMatrix(); seats.push({ on: o, p: [0, 0, 0], ry: 0, who: null }); });
  const crowd = new Crowd(c.g, seats, [4, 1.5, -1.7], 5); crowd.step(); let still = false; p.each((dt, t) => { if (guests.jump <= 0 && still) return; guests.jump = Math.max(0, guests.jump - dt); still = guests.jump <= 0; seats.forEach((s, i) => { s.on.position.y = 0.36 * R[i]! + 0.5 + (still ? 0 : Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.09 * Math.min(1, guests.jump * 2)); s.on.updateMatrix(); }); crowd.step(); });
  p.on('class:pitch', () => c.run('pitch', pitch(() => guests)));
  const day = bigDay.on; bigDay.on = false;
  staff(c, [day ? 'co-dean' : 'co-biz', [-5.2, -2.6], 30], day ? [['co-ivy', [-2.3, 0.2], -150], ['co-theo', [-1.5, 0.3], -150], ['co-june', [-0.8, 0.4], -150]] : [['co-noa', [1.24, 0.5, 0.3], -90, 'sit'], ['co-theo', [-0.35, -1.0], -100]], () => { if (!day) return; /* whoever came along is still on the way in */ let t = 0; let on = false; p.each((dt) => { if (on) return; t += dt; const { mates, with: all } = w.life.meeting; if (t > 6 || mates.length >= all.length) { on = true; graduation(w, p, c, guests); } }); }); greet(c, [['co-pitch', 'star'], ['co-idea', 'heart']]);
  const globe = p.built.props.get('globe'); if (globe) p.each((dt) => { globe.rotation.y += dt * 0.35; });
};
export default code;
