import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part } from '../game/types';
import { newTitle } from './healed';
import type { Play } from './play';
import { Hud } from './rides/kit';
import type { Place, World } from './world';

/** What the rooms of the hospital share: the elevator, the way to the exam room, the party for a new title and the present she carries. */
const FLOORS = [{ id: 'hospital', pic: 'hp-heart', label: 'Lobby' }, { id: 'ward', pic: 'hp-bed', label: 'Ward' }, { id: 'docoffice', pic: 'hp-office', label: 'My office' }] as const;
/** True while she rides the elevator, so its doors are open when she arrives. */
let riding = false;
/** A present from the stand in the lobby, for someone upstairs. */
export interface Present { pic: string; parts: Part[] }
export const present: { now: Present | null } = { now: null };
/** Whether the exam room is there. */
const CLINIC = Object.keys(import.meta.glob('../data/places/clinic.json')).length > 0;

/** The elevator: big pictures of the other floors, sliding doors, and a short ride. */
export function elevator(w: World, p: Place, g: Play): void {
  const door = p.built.props.get('lift'); const hud = new Hud(w.pins.root.parentElement!); let open = riding ? 1 : 0; let want = 0; riding = false; let on = false; const at = p.def.arrive.lift!.at;
  p.each((dt) => { open += (want - open) * (1 - Math.exp(-dt * 6)); for (const c of door?.children ?? []) if (c.userData.g === 'l' || c.userData.g === 'r') c.position.x = (c.userData.g === 'l' ? -1 : 1) * open * 0.7; });
  const stay = (): void => { if (!on) return; on = false; want = 0; hud.hide(); g.end(); };
  const ride = (id: string): void => {
    if (!on) return; hud.hide(); sfx.ding(); want = 1; w.busy = true; w.me.go(p.grid, [at[0], at[1] - 0.15], () => w.me.faceAngle(180));
    g.later(0.75, () => { w.busy = false; g.end(); riding = true; void w.go(`${id}.lift`); });
  };
  p.on('lift', () => {
    if (on) return; on = true; sfx.pop(); want = 1; w.me.faceAngle(0); g.begin({ at: new THREE.Vector3(at[0], 1.35, at[1] - 0.7), tall: 3.7, wide: 2.6, pitch: 8 });
    hud.show(FLOORS.filter((f) => f.id !== p.def.id).map((f) => ({ pic: f.pic, label: f.label, big: true, tap: () => ride(f.id) })), { pic: 'fe-off', label: 'Stay', tap: stay });
  });
  p.leave(() => hud.gone());
}
/** The door to the exam room. */
export function clinicDoor(w: World, p: Place): void { p.on('clinic', () => { if (CLINIC) void w.go('clinic'); else { w.me.act('wave', 1.2); w.say(w.me, ['hp-steth', 'heart'], 1.8); } }); }
/** If she has just earned a new title, everyone claps and a small medal comes up. */
export function party(w: World, p: Place, g: Play, wait = 1.1): void {
  const t = newTitle(); if (!t) return; g.later(wait, () => { if (w.place !== p) return; for (const q of p.people) if (q !== w.me && !q.sitting) { q.face(w.me.x, w.me.z); q.act('cheer', 3); } w.me.act('cheer', 2.4); sfx.sparkle(); g.fx.burst([w.me.x, 1.9, w.me.z], { n: 60, up: 3.4, out: 2, secs: 2, cols: ['#e8807f', '#a9c4a7', '#f2cf6a', '#fffaf4', '#b9a4e2'] }); });
  g.later(wait + 0.9, () => { if (w.place === p) w.sheet('doctitle', { title: t }); });
}
