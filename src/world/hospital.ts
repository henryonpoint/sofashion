import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part } from '../game/types';
import { rankOf } from '../game/doctor';
import { kit } from '../game/guys';
import { store } from '../store';
import { newTitle } from './healed';
import { detail, lod } from './lod';
import type { Person } from './person';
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
const built = Object.keys(import.meta.glob(['../data/places/clinic.json', '../data/places/kidsclinic.json'])); const has = (id: string): boolean => built.some((f) => f.endsWith(`/${id}.json`));

/** Her own office opens with the title Doctor. */
export const hasOffice = (): boolean => { const s = store.get(); return rankOf(s.doctor, s.free) >= 1; };

/** The elevator: big pictures of the other floors, sliding doors, and a short ride. */
export function elevator(w: World, p: Place, g: Play, tap: string): void {
  const door = p.built.props.get('lift'); const hud = new Hud(w.pins.root.parentElement!); let open = riding ? 1 : 0; let want = 0; riding = false; let on = false; const at = p.def.arrive.lift!.at;
  p.each((dt) => { open += (want - open) * (1 - Math.exp(-dt * 6)); for (const c of door?.children ?? []) if (c.userData.g === 'l' || c.userData.g === 'r') c.position.x = (c.userData.g === 'l' ? -1 : 1) * open * 0.7; });
  const stay = (): void => { if (!on) return; on = false; want = 0; hud.hide(); g.end(); };
  const ride = (id: string): void => {
    if (!on) return; hud.hide(); sfx.ding(); want = 1; w.busy = true; w.me.go(p.grid, [at[0], at[1] - 0.15], () => w.me.faceAngle(180));
    g.later(0.75, () => { w.busy = false; g.end(); riding = true; void w.go(`${id}.lift`); });
  };
  p.on(tap, () => {
    if (on) return; on = true; sfx.pop(); want = 1; w.me.faceAngle(0); g.begin({ at: new THREE.Vector3(at[0], 1.35, at[1] - 0.7), tall: 3.7, wide: 2.6, pitch: 8 });
    hud.show(FLOORS.filter((f) => f.id !== p.def.id && (f.id !== 'docoffice' || hasOffice())).map((f) => ({ pic: f.pic, label: f.label, big: true, tap: () => ride(f.id) })), { pic: 'fe-off', label: 'Stay', tap: stay });
  });
  p.leave(() => hud.gone());
}
/** The doors to the exam room and to the kids' doctor. */
export function roomDoor(w: World, p: Place, tap: 'clinic' | 'kids'): void {
  const [to, pic] = tap === 'clinic' ? ['clinic', 'hp-steth'] : ['kidsclinic', 'hp-teddy']; p.on(tap, () => { if (has(to!)) void w.go(to!); else { w.me.act('wave', 1.2); w.say(w.me, [pic!, 'heart'], 1.8); } });
}
/** If she has just earned a new title, everyone claps and a small medal comes up. */
export function party(w: World, p: Place, g: Play, wait = 1.1): void {
  const t = newTitle(); if (!t) return; g.later(wait, () => { if (w.place !== p) return; for (const q of p.people) if (q !== w.me && !q.sitting) { q.face(w.me.x, w.me.z); q.act('cheer', 3); } w.me.act('cheer', 2.4); sfx.sparkle(); g.fx.burst([w.me.x, 1.9, w.me.z], { n: 60, up: 3.4, out: 2, secs: 2, cols: ['#e8807f', '#a9c4a7', '#f2cf6a', '#fffaf4', '#b9a4e2'] }); });
  g.later(wait + 0.9, () => { if (w.place === p) w.sheet('doctitle', { title: t }); });
}
const V = new THREE.Vector3();
/** People outside the picture are not drawn: the rooms are long and full of them. On a low wide screen, where everybody is small, they are simpler too. */
export function thin(w: World, p: Place, aside: (q: Person) => boolean = () => false): void {
  let tick = 0; let far = false; p.leave(() => { lod.coarse = 1; });
  p.each(() => {
    const c = w.cam; const { clientWidth: W, clientHeight: H } = w.stage.canvas; const small = H < 480 && W > H && !w.focus; const turn = small !== far; far = small; lod.coarse = far ? 1.7 : 1;
    for (const q of p.people) {
      if (q === w.me) continue; const room = 0.7 / (Math.max(1, c.position.z - q.z) * Math.tan(c.fov * Math.PI / 360) * c.aspect); q.doll.group.visible = Math.abs(V.set(q.x, 1, q.z).project(c).x) < 1 + room && !aside(q);
      if (turn || (far && tick % 30 === 0)) detail(q.doll.group, false);
    } tick++;
  });
}
/** What hangs in her locker: a different set each time. */
const SETS = [['scrub-top:0', 'scrub-trousers:0', 'cloud-sneakers:0', 'stethoscope:0'], ['doctor-coat:0', 'wrap-scrub-top:1', 'scrub-joggers:1', 'hospital-clogs:0', 'hospital-badge:0'], ['scrub-top-garden:0', 'scrub-joggers:0', 'cloud-sneakers:1', 'scrub-cap:0', 'hospital-badge:0'], ['doctor-coat:0', 'scrub-top:1', 'scrub-trousers:1', 'cloud-sneakers:0', 'stethoscope:0', 'doctor-glasses:0']];
const WORK = new Set(SETS.flat().map((q) => q.split(':')[0]!).concat('scrub-top-lemon', 'scrub-cap-garden')); let turn = 0;
/** The locker: one tap for work clothes, one more for her own again. */
export function locker(w: World, p: Place, g: Play, tap: string): void {
  p.on(tap, () => {
    if (w.busy) return; const { outfit: now, own } = store.me; const work = !!own && !!now.top && WORK.has(now.top.id); sfx.zip(); g.fx.jump(p.built.props.get('locker'), 0.05);
    void w.blink(() => { if (work) store.ownClothes(); else store.workClothes(kit(SETS[turn++ % SETS.length]!)); w.me.faceAngle(0); w.me.act('dance', 1.8); sfx.sparkle(); w.say(w.me, work ? ['hanger', 'heart'] : ['hp-scrubs', 'star'], 1.8); g.fx.burst([w.me.x, 1.4, w.me.z], { n: 20, up: 1.5, out: 1, cols: ['#a9c4a7', '#f7b8b4', '#fffaf4', '#f2cf6a'] }); });
  });
}
