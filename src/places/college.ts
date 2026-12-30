import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { CLASS_IDS } from '../game/works';
import { store } from '../store';
import { lemon } from '../world/college/business';
import { Class } from '../world/college/class';
import { ready } from '../world/college/grad';
import { greet, staff } from '../world/college/staff';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

/** Where the frames hang: beside the doors, two over each other, one pair for each major. */
const AT = [-7.55, -4.75, -1.97, 1.97, 4.75, 7.55]; const Z = -4.3;
/** The Old Hall: the clock, the lockers, what her classes made, the lemonade stall, and the dean, who knows a major for everybody. */
const code: PlaceCode = (w, p) => {
  const c = new Class(w, p); const { fx } = c.g; const prop = (id: string): THREE.Object3D | undefined => p.built.props.get(id); const people: Person[] = [];
  // ---------- everything she made, in one picture ----------
  const sheet = document.createElement('canvas'); sheet.width = 720; sheet.height = 720; const x = sheet.getContext('2d')!; const map = c.g.keep(new THREE.CanvasTexture(sheet)); map.anisotropy = 4; const mat = c.g.keep(new THREE.MeshBasicMaterial({ map, toneMapped: false })); let wall: THREE.Mesh | null = null; let shown = '';
  const hang = (): void => {
    const { works } = store.get(); const l = CLASS_IDS.filter((id) => works[id]); const key = l.map((id) => works[id]!.length).join(); if (key === shown) return; shown = key; c.g.drop(wall); wall = null; if (!l.length) return; const pos: number[] = []; const uv: number[] = [];
    for (const id of l) { const i = CLASS_IDS.indexOf(id); const cx = AT[Math.floor(i / 2)]!; const cy = (i % 2 ? 0.98 : 1.72) + 0.325; const [a, b] = [0.215, 0.287]; const z = Z + 0.142; pos.push(cx - a, cy - b, z, cx + a, cy - b, z, cx + a, cy + b, z, cx - a, cy - b, z, cx + a, cy + b, z, cx - a, cy + b, z); const u = (i % 4) / 4; const v = 1 - Math.floor(i / 4) / 3; const [du, dv] = [1 / 4, 1 / 3]; uv.push(u, v - dv, u + du, v - dv, u + du, v, u, v - dv, u + du, v, u, v); const im = new Image(); im.onload = () => { x.drawImage(im, (i % 4) * 180, Math.floor(i / 4) * 240, 180, 240); map.needsUpdate = true; }; im.src = works[id]!; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); wall = c.g.add(new THREE.Mesh(g, mat));
  };
  hang(); let look = 1; p.each((dt) => { if ((look -= dt) < 0) { look = 1; hang(); } const k = { day: 1, sunset: 0.95, night: 0.8 }[store.get().time]; mat.color.setRGB(k, k, k); });
  p.on('works', (t) => { const i = Number(t.id.slice(5)); const { works } = store.get(); const ids = CLASS_IDS.slice(i * 2, i * 2 + 2); const urls = ids.flatMap((id) => (works[id] ? [works[id]!] : [])); if (urls.length) { sfx.pop(); w.sheet('fr-river', { urls }); } else { sfx.pop(); w.say(w.me, [`co-${ids[0]}`, `co-${ids[1]}`, '?'], 2.4); } });
  // ---------- the works of the clock ----------
  const gears = [0, 1, 2, 3].map((i) => prop(`gear${i}`)); const SPEED = [0.35, -0.49, 0.41, -0.58]; let fast = 0; let k = 0; let wait = 0; const TUNE = [7, 4, 5, 0, 0, 5, 7, 4, 7, 4, 5, 0, 12];
  p.each((dt, t) => { gears.forEach((o, i) => { if (o) o.rotation.z += SPEED[i]! * dt * (1 + fast * 7); }); const s = prop('pendulum'); if (s) s.rotation.z = Math.sin(t * 2.2) * 0.17; const h = { day: 10.3, sunset: 6.8, night: 9.6 }[store.get().time] + t / 900; const a = prop('hour'); const b = prop('minute'); if (a) a.rotation.z = -h / 6 * Math.PI; if (b) b.rotation.z = -h * 2 * Math.PI - fast * t * 5; if (fast > 0) { fast = Math.max(0, fast - dt / 4.2); if ((wait -= dt) < 0 && k < TUNE.length) { wait = 0.3; const f = 261.63 * 2 ** (TUNE[k++]! / 12); tone(f, f, 1.1, 0.09, 'triangle'); tone(f * 2, f * 2, 0.7, 0.03); fx.burst([(k % 4 - 1.5) * 0.5, 2.1 + (k % 3) * 0.2, Z + 0.6], { n: 4, up: 0.8, out: 0.5, size: 0.06, cols: ['#ffd98a', '#fff6e0'] }); } } });
  p.on('clock', () => { if (fast > 0) return; fast = 1; k = 0; wait = 0; sfx.ding(); fx.secret('college-clock', [0, 2.6, Z + 0.7]); });
  // ---------- somebody sleeps in a locker ----------
  let up = 0; let naps = 0; p.on('locker', () => { const o = prop('cat'); if (!o) return; up = 2.4; fx.jump(o, 0.12); if (naps++ % 2) sfx.purr(); else sfx.meow(); w.say(new THREE.Vector3(-9.71, 0.75, Z + 0.4), naps % 2 ? ['cat', 'co-night'] : ['cat', 'heart'], 2); fx.secret('college-locker', [-9.71, 0.8, Z + 0.5]); });
  p.each((dt, t) => { const o = prop('cat'); if (!o) return; up = Math.max(0, up - dt); o.scale.y = 0.95 * (1 + Math.sin(t * 2.1) * 0.035 + (up > 0 ? Math.sin(t * 13) * 0.05 : 0)); });
  // ---------- the dean and the stall ----------
  p.on('dean', () => { sfx.pop(); if (c.prof && !c.on) { c.prof.face(w.me.x, w.me.z); c.prof.act('wave', 1.4); } w.sheet('co-dean'); });
  p.on('class:lemon', () => c.run('lemon', lemon(() => people)));
  staff(c, ['co-dean', [10.42, -2.35], 25], [['co-ivy', [-6.6, -1.2], 60], ['co-theo', [-5.7, -0.9], -120], ['co-june', [2.7, 0.9], -30]], (l) => { people.push(...l.slice(1).filter((q): q is Person => !!q)); }); greet(c, [ready() ? ['co-cap', 'heart'] : ['co-crest', 'heart'], ['co-dean', 'star']]);
};
export default code;
