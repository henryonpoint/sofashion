import * as THREE from 'three';
import * as snd from '../audio/clinic';
import { sfx } from '../audio/sfx';
import { nextVisit } from '../game/clinic';
import { rankOf } from '../game/doctor';
import type { TimeOfDay } from '../game/types';
import { store } from '../store';
import { viewMaterial } from '../view/openings';
import { paintVista } from '../view/vista';
import { coat, moreFloor } from '../world/clinic/coat';
import { ClinicHud } from '../world/clinic/hud';
import { Visit } from '../world/clinic/visit';
import { Play } from '../world/play';
import { PLACES, type PlaceCode } from '../world/world';

/** Who has been here since the game was opened: the same trouble does not come twice in a row. */
const past: string[] = [];

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { fx, root } = g; const hud = new ClinicHud(w); const all: Visit[] = []; let cur: Visit | null = null; const dress = coat(w, p); moreFloor(p); g.later(0.8, dress); g.later(2.5, dress); // the page may dress her itself when the game opens here

  // ---------- the city in the window ----------
  const sheet = (tw: number, th: number): THREE.PlaneGeometry => { const q = new THREE.PlaneGeometry(tw, th); q.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(16).fill(255), 4, true)); return q; };
  const cv = document.createElement('canvas'); const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.NoColorSpace; const mat = viewMaterial(map); const geo = sheet(3.3, 1.78); const pane = new THREE.Mesh(geo, mat); pane.position.set(-0.55, 1.98, -2.772); root.add(pane);
  let was: TimeOfDay | null = null; p.each(() => { const t = store.get().time; if (t === was) return; const first = !was; was = t; paintVista(cv, 'city', t, 846, 456, 0.55); if (!first) map.dispose(); map.needsUpdate = true; });

  // ---------- X-rays on the light box ----------
  const films: { m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; t: THREE.CanvasTexture }[] = []; const slot = (i: number): number => 2.35 + (i ? 0.28 : -0.28);
  const bin = (f: (typeof films)[number]): void => { f.m.removeFromParent(); f.m.geometry.dispose(); f.m.material.dispose(); f.t.dispose(); };
  const hang = (c: HTMLCanvasElement): void => { if (films.length > 1) bin(films.shift()!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.432), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); root.add(m); films.push({ m, t }); films.forEach((f, i) => f.m.position.set(slot(i), 1.84, -2.688)); fx.jump(m, 0.06); };

  // ---------- patients ----------
  const call = (): void => {
    if (cur) return; const plan = nextVisit(rankOf(store.get().doctor, store.get().free), past); past.push(plan.trouble.id); if (past.length > 40) past.shift(); begin(plan);
  };
  const begin = (plan: ReturnType<typeof nextVisit>): void => {
    const v = new Visit(g, w, hud, plan, hang, (again) => { if (cur === v) { cur = null; w.busy = false; } if (again) g.later(0.35, call); }); cur = v; all.push(v); w.busy = true;
    w.grab = { down: (q) => { v.down(q); return true; }, drag: (q) => v.drag(q), up: () => v.up(), tap: (q) => { v.tap(q); return true; } }; dress(); void v.start();
  };
  p.on('next', call); p.each((dt) => { for (const v of [...all]) { v.tick(dt); if (v.gone) all.splice(all.indexOf(v), 1); } });
  if (import.meta.env.DEV) (window as unknown as { clinic: unknown }).clinic = { begin, call, cur: () => cur, all };

  // ---------- small things in the room ----------
  p.on('out', () => { if (PLACES.includes('hospital')) w.go('hospital.clinic'); else w.go('street'); });
  const bones = p.built.props.get('bones'); let taps = 0; let dance = 0;
  p.on('bones', () => { taps++; dance = 1.9; const l = [0, 2, 4, 5, 4, 2, 4, 7]; l.forEach((n, i) => snd.bone(n, i * 0.2)); fx.burst([3.03, 1.2, -2.42], { n: 10, up: 0.8, out: 0.5, fall: 1, secs: 0.9, size: 0.04 }); if (taps === 3) { w.me.act('dance', 2.4); g.later(1.2, () => fx.secret('clinic-bones', [3.03, 1.25, -2.4])); } });
  p.each((dt, t) => { if (!bones || dance <= 0) return; dance -= dt; const k = Math.min(1, dance * 2); bones.rotation.y = Math.sin(t * 9) * 0.6 * k; bones.rotation.z = Math.sin(t * 15) * 0.03 * k; bones.position.y = Math.abs(Math.sin(t * 15)) * 0.03 * k; if (dance <= 0) { bones.rotation.set(0, 0, 0); bones.position.y = 0; } });
  p.on('lightbox', () => { snd.hum(); if (films.length) { films.forEach((f) => fx.jump(f.m, 0.05)); w.say(w.me, ['x-cl-bone', 'heart'], 1.6); } else w.say(w.me, ['x-cl-xray', '?'], 1.6); });
  p.on('coffee', () => { sfx.coffee(); w.say(w.me, ['coffee', 'heart'], 1.8); fx.burst([2.43, 0.95, -2.2], { n: 8, up: 0.5, out: 0.15, fall: -0.1, secs: 1.5, size: 0.05, cols: ['#ffffff', '#f3e8dc'] }); });
  p.on('chart', () => { sfx.sparkle(); w.say(w.me, ['t-cat', 's-star', 's-heart'], 2); }); p.on('cabinet', () => { sfx.door(); w.say(w.me, ['x-cl-plaster', 'x-cl-wrap', 'x-cl-glasses'], 2); });
  p.on('plush', () => { fx.jump(p.built.props.get('basket'), 0.25); sfx.giggle(); fx.burst([-1.95, 0.6, -2.2], { n: 10, up: 0.9, out: 0.6, fall: 1.4, secs: 0.9, size: 0.05, cols: ['#f5a3b5', '#ffffff'] }); });

  p.leave(() => { for (const v of all) v.free(); all.length = 0; cur = null; w.busy = false; w.grab = null; w.me.doll.tune = null; hud.gone(); films.forEach(bin); root.remove(pane); geo.dispose(); mat.dispose(); map.dispose(); if (import.meta.env.DEV) delete (window as unknown as { clinic?: unknown }).clinic; });
};
export default code;
