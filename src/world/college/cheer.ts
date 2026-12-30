import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { YEARS, type Year } from '../../game/campus';
import { store } from '../../store';
import { art } from '../../ui/art';
import { Fx } from '../fx';
import type { Person } from '../person';
import type { Place, World } from '../world';
import './cheer.css';

const fxs = new WeakMap<Place, Fx>(); const LEAVES = ['#8e2f4f', '#e8b04a', '#f7ecd8', '#d9693f', '#f2c86a'];
let on = false;
/**
 * She is in a new year: a small celebration of about four seconds, wherever she is. After a class or an hour with her books, when her own scene is over:
 * `const y = newYear(); if (y) await celebrate(w, p, y);`
 * It takes the picture for a moment and gives back whatever was set before. Done at once if one is already running; also done when she leaves.
 */
export function celebrate(w: World, p: Place, year: Year): Promise<void> {
  if (on || w.place !== p) return Promise.resolve(); on = true;
  return new Promise((done) => {
    let fx = fxs.get(p); if (!fx) { fx = new Fx(w, p); fxs.set(p, fx); }
    const n = YEARS.findIndex((y) => y.id === year.id); const { me } = w; const old = w.focus; const busy = w.busy; const cl = w.pins.root.classList; const [hush, off] = [cl.contains('hush'), cl.contains('off')]; let over = false;
    const el = document.createElement('div'); el.className = 'co-year'; el.setAttribute('role', 'status'); el.innerHTML = `<i>${art[year.id === 'grad' ? 'co-cap' : 'co-leaf']}</i><b></b><div>${YEARS.slice(1).map((_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>`; el.querySelector('b')!.textContent = `${year.name}!`; w.pins.root.parentElement!.append(el);
    const end = (gone: boolean): void => { if (over) return; over = true; on = false; el.classList.add('off'); setTimeout(() => el.remove(), 500); if (!gone) { w.focus = old; w.busy = busy; cl.toggle('hush', hush); w.hidePins(off); if (!me.sitting) me.doll.pose = 'idle'; } done(); };
    p.leave(() => end(true)); w.busy = true; cl.add('hush'); w.hidePins(true); if (!me.sitting) me.halt();
    const at = me.doll.group.getWorldPosition(new THREE.Vector3()); const upright = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth;
    if (!old) w.focus = { at: new THREE.Vector3(at.x, at.y + (upright ? 1.35 : 1.42), at.z), tall: upright ? 4.2 : 3.5, wide: 2.4, pitch: 9, ease: 3 };
    /** Whoever is close enough to notice is happy with her. */
    const near = (): Person[] => p.people.filter((q) => !q.walking && !q.sitting && Math.hypot(q.x - at.x, q.z - at.z) < 5);
    const throwUp = (k: number): void => { for (const s of [-1, 1]) fx!.burst([at.x + s * 0.7, at.y + 1.1, at.z], { n: k, up: 3.6, out: 1.5, fall: 2.6, secs: 2.8, size: 0.1, cols: LEAVES }); };
    let t = 0; const show: [number, () => void][] = [
      [0.15, () => { sfx.star(); if (!me.sitting) { me.faceAngle(0); me.act('cheer', 3.2); } throwUp(30); }],
      [0.8, () => { sfx.applause(); for (const q of near()) { q.face(at.x, at.z); q.act('cheer', 2.2); } }],
      [1.6, () => { throwUp(24); w.say(me, [year.id === 'grad' ? 'co-cap' : 'co-leaf', 'star'], 2.2); if (store.once(`year:${store.get().uni.grads.length}:${year.id}`)) store.earn(15, 1); }],
      [4, () => end(false)],
    ];
    p.each((dt) => { if (over) return; t += dt; while (show.length && show[0]![0] <= t) show.shift()![1](); });
  });
}
