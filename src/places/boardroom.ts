import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { chooseWork, workDef, type Work } from '../game/boss';
import { store } from '../store';
import { takeWork } from '../world/boss';
import { advert } from '../world/boss/advert';
import { branch } from '../world/boss/branch';
import { contract } from '../world/boss/contract';
import { hire } from '../world/boss/hire';
import { meeting } from '../world/boss/meeting';
import { product } from '../world/boss/product';
import { samples } from '../world/boss/samples';
import { Board } from '../world/boss/room';
import { PLACES, type PlaceCode } from '../world/world';

const JOBS: Partial<Record<Work, (b: Board) => Promise<void>>> = { product, sign: contract, meeting, branch, advert, samples, hire };
const code: PlaceCode = (w, p) => {
  const b = new Board(w, p); const office = (): string => (PLACES.includes('hq') ? 'hq.board' : 'avenue');
  const next = (): Work => { const s = store.get(); const q = chooseWork(s.boss, s.company?.deals ?? 0, s.free); return JOBS[q] ? q : 'product'; };
  const begin = (id: Work): void => { const f = JOBS[id]; if (f) void b.start(id, f, after); };
  /** One thing is done: the next one, or back to her office. */
  const after = (): void => { const n = next(); const d = workDef(n); w.hidePins(true); b.look({ at: [0, 1.3, -1.2], tall: 2.7, wide: 2.9 }); b.deck.hint('bz-ok', 'What next?'); void b.deck.choose([{ pic: d.pic, label: d.name, big: true, word: true }, { pic: 'door', label: 'My office', big: true, word: true }]).then((i) => { b.deck.off(); if (i) { b.g.end(); void w.go(office()); } else begin(n); }); };
  p.on('work', () => begin(next())); p.on('out', () => void w.go(office()));
  const globe = p.built.props.get('globe'); const spin = 0; void spin; void globe;
  p.on('globe', () => { sfx.whoosh(); }); p.on('screen', () => { sfx.ding(); b.screen(); }); p.on('shelf', () => { sfx.sparkle(); b.g.fx.burst(new THREE.Vector3(-5.3, 1.8, -3.5), { n: 16 }); });
  const turn = (): void => b.turned(); window.addEventListener('resize', turn); p.leave(() => window.removeEventListener('resize', turn));
  const first = takeWork(); if (first) b.g.later(0.7, () => begin(first));
};
export default code;
