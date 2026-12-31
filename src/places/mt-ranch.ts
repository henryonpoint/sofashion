// The river ranch: a red barn, calves and hens, a clear river, big peaks behind it all.
import type * as THREE from 'three';
import type { PlaceCode } from '../world/world';
import { Kit } from '../world/campus/kit';
import { Play } from '../world/play';
import { Hud } from '../world/rides/kit';
import { sfx } from '../audio/sfx';
import { store } from '../store';
import { detail, lod } from '../world/lod';
import { stars } from '../world/montana/nature';
import type { PetActor } from '../world/pet';
import { Care, DOG } from '../world/montana/ranch/care';
import { Calf, Hens } from '../world/montana/ranch/herd';
import { Dance } from '../world/montana/ranch/dance';
import { Evening } from '../world/montana/ranch/evening';
import { Gazing } from '../world/montana/ranch/gaze';
import { hands } from '../world/montana/ranch/hands';
import { Supper } from '../world/montana/ranch/supper';
import { Fishing } from '../world/montana/ranch/fish';
import { Trip } from '../world/montana/ranch/raft';
import { scene } from '../world/montana/ranch/scene';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const v = scene(g); stars(g); p.each((dt) => v.flames.step(dt)); const k = new Kit(w, p); const hud = new Hud(w.pins.root.parentElement!); p.leave(() => hud.gone());
  const gift = (id: string, coins = 10, n = 1): void => { if (store.once(id)) store.earn(coins, n); };
  const trip = new Trip(g, v, hud, (urls) => { if (urls.length) w.sheet('mt-ranch', { urls }); }); trip.finish = () => gift('mt:raft', 15, 2); p.each((dt, t) => trip.step(dt, t)); p.on('raft', () => trip.start());
  p.on('ride', () => { if (w.busy) return; sfx.pop(); void w.go('mt-ride'); }); let horse: THREE.Object3D | null = null; void import('../world/ride/tied').then((q) => q.tied(w, p, [-15.8, -2.6], 1.35)).then((h) => { horse = h?.group ?? null; }).catch(() => { /* not on this device: the rail stays empty */ });
  const photos = (urls: string[]): void => { g.later(0.35, () => { if (!w.busy) w.sheet('mt-ranch', { urls }); }); };
  const calves = [0, 1, 2].map((i) => new Calf(g, i, [-10.2, -6.3, -5.2, -4.5])); const hens = new Hens(g, 7, [-4, -3.2, 2.3, -0.2], (x, z) => z > -3.1 && Math.hypot(x, z - 0.8) > 0.9);
  let dog: PetActor | null = null; void w.pets.add({ id: 'ranch-dog', kind: 'dog', name: '', col: 1, wear: [], ear: 1, tail: 1, along: false }, [DOG[0], DOG[1]], 20).then((a) => { dog = a; if (a) a.rest = 'lie'; }).catch(() => { /* the dog is out with the herd today */ });
  p.each((dt, t) => { const x = w.focus?.at.x ?? w.me.x; const near = !trip.on && Math.abs(x + 7.6) < 15; for (const c of calves) { c.o.visible = near; if (near) c.update(dt, t); } hens.show(trip.on ? 999 : x); if (!trip.on) hens.update(dt, t); });
  // With friends here, or when the open phone shows a long strip of the ranch, everybody and everything small is drawn in a simpler way, as long as nothing is seen up close.
  let n = 0; p.leave(() => { lod.coarse = 1; detail(w.me.doll.group, true); }); p.each(() => { const busy = !!w.focus || trip.on; const low = !busy && (w.life.meeting.mates.length > 0 || w.stage.canvas.clientHeight < 500); lod.coarse = low ? 1.6 : 1; if (n++ % 20 && !busy) return; detail(w.me.doll.group, !low, 1); for (const o of [horse, dog?.doll.group, ...calves.map((c) => c.o), ...hens.flock]) if (o) detail(o, !low, 1.6); });
  const care = new Care(k, calves, hens, () => dog, v.gate, gift); p.on('calves', () => care.openCalves()); p.on('hens', () => care.openHens()); p.on('dog', () => care.openDog());
  // A tap on the dog itself is the same as one on its spot.
  w.pets.onTap = (a) => { if (a.pet.id !== 'ranch-dog') w.pets.hello(a); else if (!w.busy) w.use('dog'); }; p.leave(() => { w.pets.onTap = null; });
  const fishing = new Fishing(k, () => gift('mt:fish'), photos); p.on('fish', () => fishing.open());
  const eve = new Evening(g); const dance = new Dance(k, eve, [...v.out, v.river], () => gift('mt:dance', 15, 2), photos); p.on('dance', () => dance.open()); const gaze = new Gazing(k, eve, () => gift('mt:stars')); p.on('stars', () => gaze.open());
  const supper = new Supper(k, eve, v.flames, gift); p.on('supper', () => supper.open());
  const hello = hands(g); p.on('hand0', () => hello(0)); p.on('hand1', () => hello(1));
  if (import.meta.env.DEV) (window as unknown as { mr: unknown }).mr = { trip, fishing, care, supper, dance, gaze, k };
};
export default code;
