import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { TapDef } from '../game/types';
import { hangCovers } from './covers';
import type { Fx } from './fx';
import { party } from './jobs';
import { liftDoors } from './lift';
import type { Place, World } from './world';

/** What her desk, her office and her corner office have in common: the elevator, the cover desk and wall, a chair that spins and a plant that lives on applause. */
export function office(w: World, p: Place, fx: Fx): { lift: () => void; cover: (t: TapDef) => void; chair: (t: TapDef) => void; plant: (t: TapDef) => void } {
  const lift = liftDoors(w, p); const hang = hangCovers(p);
  const seat = p.built.props.get('chair')!; let spin = 0; let on = false; let turn = seat.rotation.y;
  p.each((dt) => {
    if (on && !w.me.sitting) { on = false; } if (spin <= 0.02 && !on) return;
    spin *= Math.exp(-dt * 0.75); turn += spin * dt; seat.rotation.y = turn; if (on) w.me.sit([seat.position.x, 0.48, seat.position.z], turn * 180 / Math.PI, spin > 3 ? 'cheer' : 'sit'); if (on) w.me.doll.seated = true;
    if (spin > 6 && Math.random() < dt * 12) fx.burst([seat.position.x, 0.5, seat.position.z], { n: 2, up: 1.4, out: 1.6 });
  });
  const plant = p.built.props.get('plant')!; let proud = 0.25; let shown = 0.25; let claps = 0; const parts = (g: string): THREE.Object3D[] => plant.children.filter((c) => c.userData.g === g); const [up, down, bloom] = [parts('up'), parts('down'), parts('bloom')];
  p.each((dt, t) => {
    proud = Math.max(0, proud - dt * 0.022); shown += (proud - shown) * (1 - Math.exp(-dt * 5)); const s = Math.sin(t * 1.6) * 0.015; const q = shown;
    for (const o of up) { o.visible = q > 0.12; o.scale.set(0.6 + q * 0.4, Math.max(0.05, 0.45 + q * 0.62 + s), 0.6 + q * 0.4); } for (const o of down) { o.visible = q < 0.6; o.scale.setScalar(Math.max(0.01, 1 - q * 1.5)); } for (const o of bloom) { o.visible = q > 0.5; o.scale.setScalar(Math.max(0.01, (q - 0.5) * 2)); o.position.y = (1 - q) * 0.4; o.rotation.z = Math.sin(t * 1.3) * 0.03; }
  });
  return {
    lift,
    cover: () => { w.sheet('cover', { done: () => { const o = p.built.props.get('cover0')!; const v = o.getWorldPosition(new THREE.Vector3()); w.focus = { at: v, tall: 2.6, wide: 2, pitch: 4 }; setTimeout(() => { if (w.place !== p) return; void hang(); sfx.drop(); fx.jump(o, 0.1); fx.burst(v.clone().setZ(v.z + 0.4), { n: 30, up: 2.4, fall: 3 }); w.me.act('cheer', 2); }, 750); setTimeout(() => { if (w.place !== p) return; w.focus = null; party(w); }, 2600); } }); },
    chair: () => { if (!on) { on = true; turn = seat.rotation.y; spin = 0; } spin = Math.min(15, spin + 8); sfx.shuffle(); if (spin > 12) { w.say(w.me, ['k-spin', 'laugh']); fx.secret(`${p.def.id}-chair`, [seat.position.x, 1.5, seat.position.z]); } },
    plant: () => { proud = Math.min(1, proud + 0.4); claps++; w.me.act('cheer', 1.5); for (let i = 0; i < 6; i++) setTimeout(() => { if (w.place === p) sfx.tap(); }, i * 95); fx.jump(plant, 0.08); const v: [number, number, number] = [plant.position.x, 1.5, plant.position.z + 0.3]; if (proud > 0.9) { sfx.sparkle(); fx.burst(v, { n: 26, cols: ['#ff8fb8', '#ffd95e', '#9be8cc'], up: 2.4 }); w.say(new THREE.Vector3(v[0], 1.9, v[2]), ['k-clap', 'heart']); fx.secret(`${p.def.id}-plant`, v); } else w.say(new THREE.Vector3(v[0], 1.7, v[2]), ['k-clap', claps % 2 ? 'k-up' : 'heart']); },
  };
}
