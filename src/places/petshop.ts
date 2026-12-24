import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { KINDS, PET_NAMES, type Pet, type PetKind } from '../game/pets';
import type { Vec3 } from '../game/types';
import { store } from '../store';
import type { AdoptProps } from '../ui/sheets/adopt';
import { Bath } from '../world/groom';
import type { PetActor } from '../world/pet';
import type { PlaceCode } from '../world/world';

/** Where the shop's own animals may wander: the play rug. */
const RUG: [number, number, number, number] = [-3.3, -0.6, -1.3, 1.5]; const TUB: Vec3 = [3.72, 0.44, -1.93];
const mix = <T>(l: readonly T[]): T[] => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

const code: PlaceCode = (w, p) => {
  const mine: PetActor[] = []; let bath: Bath | null = null; let met: PetActor | null = null; const cats = mix(KINDS.cat.coats.map((_, i) => i)); const dogs = mix(KINDS.dog.coats.map((_, i) => i)); const taken = new Set(store.get().pets.map((q) => q.name)); const names = mix(PET_NAMES.filter((n) => !taken.has(n)));
  const pet = (kind: PetKind, i: number): Pet => ({ id: `shop-${kind}-${i}`, kind, name: names[i + (kind === 'dog' ? 3 : 0)] ?? '', col: (kind === 'cat' ? cats : dogs)[i]!, wear: [], ear: Math.floor(Math.random() * 3), tail: Math.floor(Math.random() * 3), along: true });
  const set = async (q: Pet, at: [number, number] | Vec3, face: number, rest: PetActor['rest']): Promise<void> => { const a = await w.pets.add(q, at, face); if (!a) return; a.rest = rest; a.busyT = 2 + Math.random() * 5; mine.push(a); };
  // They come in as soon as they are ready; the door does not wait for them.
  void set(pet('cat', 0), [-2.75, 1.41, -2.5], 50, 'sleep'); void set(pet('cat', 1), [-3.55, 1.4, -2.3], 25, 'sit'); void set(pet('cat', 2), [-2.9, 0.9], 40, 'idle');
  void set(pet('dog', 0), [-1.75, 0.55], -20, 'sit'); void set(pet('dog', 1), [-2.3, -0.2], 10, 'idle'); void set(pet('dog', 2), [-1.0, 0.09, 1.75], 200, 'sleep');

  const meet = (a: PetActor): void => {
    met = a; a.stop(); a.rest = 'sit'; a.doll.joy = 2; if (!a.y) { a.face(a.x + 0.25, a.z + 1); w.me.face(a.x, a.z); } a.sound(); w.pets.burst(a.top, 'heart', 3); w.focus = { at: new THREE.Vector3(a.x, a.y + 0.27, a.z), tall: 1.15, wide: 1.0, pitch: 10 };
  };
  const adopt = (a: PetActor): void => { meet(a); const props: AdoptProps = { first: a, all: () => mine.filter((q) => !q.mine), meet, bye: () => { met = null; w.focus = null; }, home: (q, made) => { met = null; w.focus = null; w.pets.adopt(q, made); w.me.act('cheer', 2); } }; w.sheet('adopt', props); };
  w.pets.onTap = (a) => { if (!bath) { w.me.go(p.grid, a.y ? [a.x + 0.5, -1.5] : w.pets.near(a), () => adopt(a)); } };
  p.on('adopt', () => { const l = mine.filter((q) => !q.mine); const a = l.find((q) => !q.y && q.rest !== 'sleep') ?? l[0]; if (a) adopt(a); });
  p.on('treats', () => { const l = [...w.pets.mine, ...mix(mine.filter((q) => !q.mine && !q.y))].slice(0, 3); w.me.act('hold', 1.2); sfx.pick(); l.forEach((a, i) => { a.rest = 'sit'; a.go(p.grid, [1.0 + i * 0.55, -0.45], 3, () => w.pets.treat(a)); }); });
  p.on('bath', () => { if (bath) return; const a = Bath.next(w.pets.mine) ?? Bath.next(mine.filter((q) => !q.y)); if (!a) return; w.me.act('work', 60); bath = Bath.start(w, a, TUB, () => { bath = null; w.me.act('idle', 0.1); }); });
  p.each((dt) => {
    bath?.update(dt); for (const a of mine) { if (a.mine) continue; if (a === met) { a.busyT = 3; a.doll.lookAt(w.cam.position); continue; } a.busyT -= dt; if (a.playing) continue; if (a.y) { a.doll.lookAt(null); continue; } if (w.pets.hold) continue; if (a.rest !== 'sleep' && Math.hypot(a.x - w.me.x, a.z - w.me.z) < 1.8) a.doll.lookAt(w.me.doll.group.position.clone().setY(1.1)); else a.doll.lookAt(null); w.pets.potter(a, RUG); }
  });
  let play = 7; p.each((dt) => { if ((play -= dt) > 0 || met || bath) return; play = 16 + Math.random() * 14; const l = mix(mine.filter((q) => !q.mine && !q.y && !q.playing && !q.moving && q.rest !== 'sleep')); if (l.length > 1) w.pets.game(l[0]!, l[1]!); });
  p.leave(() => bath?.stop(true));
};
export default code;
