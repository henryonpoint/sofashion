import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { FLOORS, STORIES } from '../game/work';
import type { Part } from '../game/types';
import { buildProp } from '../view/build';
import { toyMaterial } from '../view/material';
import { hangCovers } from '../world/covers';
import { hire, stay } from '../world/crew';
import { Fx } from '../world/fx';
import { trip } from '../world/lift';
import type { PlaceCode } from '../world/world';

/** Things the front desk answers instead of the telephone. */
const PHONES: { parts: Part[]; pic: string }[] = [
  { pic: 'k-banana', parts: [{ s: 'tube', d: [0.022], pts: [[-0.01, -0.07, 0.03], [0.012, -0.02, 0.012], [0.014, 0.05, 0.012], [-0.01, 0.12, 0.034]], c: '#ffd45e', n: 4 }, { s: 'ball', d: [0.012], p: [-0.012, 0.115, 0.036], c: '#8a5a3a', n: 6 }] },
  { pic: 'k-heel', parts: [{ s: 'tube', d: [0.022], pts: [[0.02, -0.08, 0.06], [0.012, -0.03, 0.02], [0, 0.05, 0.02], [0, 0.12, 0.03]], c: '#ff5a92', n: 4 }, { s: 'cyl', d: [0.008, 0.09], p: [0, 0.1, 0.03], e: [80, 0, 0], c: 'gold', n: 6 }] },
  { pic: 'k-sandwich', parts: [{ s: 'box', d: [0.05, 0.13, 0.02], p: [0, -0.05, 0.01], c: '#e8a860', r: 0.01 }, { s: 'box', d: [0.056, 0.136, 0.012], p: [0, -0.053, 0.026], c: '#4fb879', r: 0 }, { s: 'box', d: [0.05, 0.13, 0.02], p: [0, -0.05, 0.042], c: '#e8a860', r: 0.01 }] },
  { pic: 't-duck', parts: [{ s: 'ball', d: [0.045, 0.04, 0.06], p: [0, -0.04, 0.02], c: '#ffd95e', n: 12 }, { s: 'ball', d: [0.036], p: [0, 0.03, 0.05], c: '#ffd95e', n: 12 }, { s: 'cone', d: [0.014, 0.035], p: [0, 0.066, 0.08], e: [90, 0, 0], c: 'orange', n: 6 }] },
];

const code: PlaceCode = async (w, p) => {
  const fx = new Fx(w, p); hangCovers(p); const car = p.built.props.get('car')!; const own: THREE.Group[] = []; const clear = toyMaterial({ alpha: 0.17 }); p.leave(() => clear.dispose());
  p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); });
  // The car's floor carries her. `y` is how high it is, `open` how far the doors are.
  let y = 0; let v = 0; let open = 1; let want = 1; let inside = false; let to: (typeof FLOORS)[number] | null = null; let go = 0; let passed = 0;
  p.ground((x, z) => (inside || (Math.abs(x) < 0.86 && z < -1.12 && z > -2.6) ? y + 0.08 : 0));
  const watch = (): void => { w.focus = { at: new THREE.Vector3(0, y + 1.3, -1.6), tall: 4.4, wide: to ? 5.2 : 3, pitch: 5 }; };
  const ask = (): void => { inside = true; watch(); w.sheet('lift', { here: at().id, pick: (id: string) => start(id), leave }); };
  const at = (): (typeof FLOORS)[number] => FLOORS.reduce((a, f) => (Math.abs(f.y - y) < Math.abs(a.y - y) ? f : a));
  const out = (): void => { inside = false; w.focus = null; w.busy = false; w.me.go(p.grid, [0, 0.1], () => w.me.faceAngle(0)); };
  function leave(): void { if (w.place !== p || to) return; if (y < 0.1) { want = 1; out(); } else { trip.from = '*'; void w.go(`${at().id}.lift`); } }
  function start(id: string): void { const f = FLOORS.find((q) => q.id === id)!; if (Math.abs(f.y - y) < 0.1) { leave(); return; } to = f; want = 0; go = 0.75; passed = STORIES.findIndex((s) => Math.abs(s - y) < 0.1); sfx.ding(); w.me.faceAngle(0); }
  for (const c of car.children) if (c instanceof THREE.Mesh && (c.userData.g === 'l' || c.userData.g === 'r')) { const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 2), clear); pane.geometry.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(16).fill(235), 4, true)); pane.position.set(c.userData.g === 'l' ? -0.4 : 0.4, 1.28, 0.7); pane.renderOrder = 3; c.add(pane); p.leave(() => pane.geometry.dispose()); }
  p.each((dt) => {
    open += (want - open) * (1 - Math.exp(-dt * 7)); for (const c of car.children) if (c.userData.g === 'l' || c.userData.g === 'r') { const k = 1 - open * 0.84; c.scale.x = k; c.position.x = (c.userData.g === 'l' ? -0.8 : 0.8) * (1 - k); }
    if (to) {
      w.busy = true; w.hidePins(true); if ((go -= dt) < 0) {
        const left = to.y - y; const top = Math.min(3.6, 0.5 + Math.abs(left) * 1.7); v += Math.max(-dt * 4, Math.min(dt * 4, Math.sign(left) * top - v)); y += v * dt;
        const s = STORIES.findIndex((q, i) => i !== passed && Math.abs(q - y) < 0.3); if (s >= 0) { passed = s; sfx.tap(); if (s === 1) greet(); }
        if (Math.abs(to.y - y) < 0.02 || Math.sign(to.y - y) !== Math.sign(left)) { y = to.y; v = 0; const f = to; to = null; want = 1; sfx.ding(); setTimeout(() => { if (w.place !== p) return; w.hidePins(false); if (f.y === 0) out(); else { trip.from = '*'; void w.go(`${f.id}.lift`); } }, 650); w.busy = true; }
      }
      watch();
    }
    car.position.y = y;
  });
  p.on('lift', () => { want = 1; w.me.faceAngle(0); ask(); });

  // Sitting inside the giant shoe.
  p.on('shoe', () => { sfx.pop(); w.me.sit([2.95, 0.72, -1.2], 25); fx.burst([2.9, 1.3, -0.7], { n: 24, fall: 2 }); w.say(w.me, ['k-heel', 'heart']); });

  // The front desk answers anything but the telephone.
  let greet = (): void => {};
  const crew = Promise.all([hire(w, p, 'desk', [-2.85, -2.05]), hire(w, p, 'copy', [0, 0]), hire(w, p, 'boss', [0, 0])]).then(([desk, copy, boss]) => {
    if (!desk || !copy || !boss) return;
    stay(desk, [-2.95, 0.3, -1.95], 12, 'phone'); let n = -1; const answer = (): void => { n = (n + 1) % PHONES.length; const o = buildProp({ parts: PHONES[n]!.parts }); own.push(o); desk.doll.give(o); desk.doll.pose = 'phone'; }; answer();
    p.on('bell', () => { sfx.ding(); desk.doll.lookAt(w.me.doll.group.position.clone().setY(1.2)); setTimeout(() => { if (w.place !== p) return; answer(); w.say(desk, ['k-ring', PHONES[n]!.pic]); }, 500); setTimeout(() => { if (w.place !== p) return; sfx.giggle(); w.me.act('laugh', 1.6); fx.secret('work-desk', [-2.85, 1.5, -1.4]); }, 1600); });
    // Upstairs, seen from the elevator: the sandwich copier, and the boss practising an entrance.
    stay(copy, [-2.95, STORIES[1]!, -1.55], 60, 'work'); greet = () => { stay(copy, [-2.95, STORIES[1]!, -1.0], 40, 'wave'); w.say(copy, ['k-paper', 'k-sandwich', 'heart'], 2); setTimeout(() => { if (w.place === p) stay(copy, [-2.95, STORIES[1]!, -1.55], 60, 'work'); }, 3500); };
    let show = 0; p.each((dt) => { show = (show + dt) % 7; const on = show < 2.6; const x = -2.3; stay(boss, [x, STORIES[3]!, -1.0], on ? 15 : 15 + Math.sin(show * 2) * 60, on ? 'cheer' : 'idle'); });
  });
  if (trip.from && trip.from !== '*') {
    const f = FLOORS.find((q) => q.id === trip.from); const next = trip.to; trip.from = trip.to = null;
    if (f) { y = f.y; passed = STORIES.indexOf(y); inside = true; car.position.y = y; w.me.put([0, -1.75], 0); watch(); if (next) { open = 0.6; start(next); } else setTimeout(() => { if (w.place === p) ask(); }, 350); }
  } else trip.from = null;
  void crew;
};
export default code;
