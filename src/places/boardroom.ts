import { sfx, tone } from '../audio/sfx';
import { chooseWork, workDef, type Work } from '../game/boss';
import { store } from '../store';
import { picture } from '../view/cover';
import { takeWork } from '../world/boss';
import { advert } from '../world/boss/advert';
import { branch } from '../world/boss/branch';
import { call } from '../world/boss/call';
import { cause } from '../world/boss/cause';
import { contract } from '../world/boss/contract';
import { ducks } from '../world/boss/gags';
import { branchGlobe } from '../world/boss/growth';
import { hire } from '../world/boss/hire';
import { meeting } from '../world/boss/meeting';
import { party } from '../world/boss/party';
import { product } from '../world/boss/product';
import { samples } from '../world/boss/samples';
import { Board, type View } from '../world/boss/room';
import { PLACES, type PlaceCode } from '../world/world';

const JOBS: Partial<Record<Work, (b: Board) => Promise<void>>> = { product, sign: contract, meeting, branch, advert, samples, hire, cause, call, party };
const code: PlaceCode = (w, p) => {
  const b = new Board(w, p); const office = (): string => (PLACES.includes('hq') ? 'hq.board' : 'avenue');
  const next = (): Work => { const s = store.get(); const q = chooseWork(s.boss, s.company?.deals ?? 0, s.free); return JOBS[q] ? q : 'product'; };
  const begin = (id: Work): void => { const f = JOBS[id]; if (f) void b.start(id, f, after); };
  /** One thing is done: the next one, or back to her office. */
  const after = (): void => { const n = next(); const d = workDef(n); w.hidePins(true); b.look({ at: [0, 1.3, -1.2], tall: 2.7, wide: 2.9 }); b.deck.hint('bz-ok', 'What next?'); void b.deck.choose([{ pic: d.pic, label: d.name, big: true, word: true }, { pic: 'door', label: 'My office', big: true, word: true }]).then((i) => { b.deck.off(); if (i) { b.g.end(); void w.go(office()); } else begin(n); }); };
  p.on('work', () => begin(next())); p.on('out', () => void w.go(office()));
  // The globe turns under her finger, with a pin for every branch. Spun like mad, it sings.
  const ball = branchGlobe(b.g, [-5, 1.045, 0.7]); let speed = 0.12; let sung = false; p.each((dt) => { ball.ball.rotation.y += speed * dt; speed += (0.12 - speed) * Math.min(1, dt * 0.7); });
  const look = async (v: View, pic: string, text: string): Promise<void> => { b.visit(v); b.deck.hint(pic, text); await b.deck.ok('Nice'); b.idle(); }; const shy = (names: string[]): void => { const l = [w.me.doll.group, ball.ball, ...names.map((n) => p.built.props.get(n))]; for (const o of l) if (o) o.visible = false; b.tidy(() => { for (const o of l) if (o) o.visible = true; }); };
  p.on('globe', () => { sfx.whoosh(); speed = 2.5; const n = store.get().boss.cities.length; ball.pins(store.get().boss.cities, b.tint.hex); void look({ at: [-5, 1.1, 0.7], tall: 1.9, wide: 1.6, pitch: 8 }, 'bz-globe', n ? (n === 1 ? 'One branch' : `${n} branches`) : 'Give it a spin'); b.touch({ drag: (dx) => { speed = Math.max(-26, Math.min(26, speed + dx * 0.12)); if (Math.abs(speed) > 22 && !sung) { sung = true; [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.2, 0.1, 'triangle', i * 0.14)); b.g.fx.burst([-5, 1.8, 0.9], { n: 60, up: 3, out: 2.4 }); b.g.fx.secret('boss-globe', [-5, 1.9, 0.8]); } } }); });
  // The shelf: every product she ever made does a little hop.
  p.on('shelf', () => { sfx.sparkle(); shy(['globe']); void look({ at: [-5.3, 1.55, -3.7], tall: 3.1, wide: 1.9, pitch: 4 }, 'bz-product', store.get().boss.goods.length ? 'All mine' : 'Room for ideas'); b.goods.forEach((o, i) => b.g.later(0.4 + i * 0.16, () => { sfx.pop(); b.g.fx.jump(o); })); });
  // The big screen: her numbers as pictures. After a while the ducks think it is their meeting.
  let slides = 0; p.on('screen', () => {
    sfx.ding(); const d = store.get().boss; const l: [string, number][] = [['bz-product', d.goods.length], ['bz-meeting', d.ideas.length], ['bz-globe', d.cities.length], ['bz-hire', d.team.length], ['heart', d.causes.trees + d.causes.animals + d.causes.books]]; const k = slides++ % 6; const [pic, n] = l[k] ?? ['t-duck', 0];
    void picture(pic).then((im) => b.screen((x, W, H) => { x.fillStyle = '#fff4e6'; x.beginPath(); x.roundRect(W * 0.08, H * 0.12, W * 0.84, H * 0.76, H * 0.1); x.fill(); const s = Math.min(H * 0.5, W * 0.76 / Math.max(1, Math.min(6, n)) * 0.95); if (k === 5) x.drawImage(im, W / 2 - H * 0.3, H * 0.2, H * 0.6, H * 0.6); else if (!n) { x.globalAlpha = 0.35; x.drawImage(im, W / 2 - H * 0.2, H * 0.3, H * 0.4, H * 0.4); x.globalAlpha = 1; } else { const rows = Math.ceil(Math.min(n, 12) / 6); const q = Math.min(s, H * 0.6 / rows); for (let i = 0; i < Math.min(n, 12); i++) { const r = i / 6 | 0; const m = Math.min(6, Math.min(n, 12) - r * 6); x.drawImage(im, W / 2 + (i % 6 - m / 2) * q, H / 2 + (r - rows / 2) * q, q * 0.94, q * 0.94); } } }));
    if (k === 5) { b.look({ at: [0, 1.2, -0.9], tall: 2.5, wide: 3, full: true }); w.hidePins(true); b.team.forEach((_, i) => b.say(i, 'laugh')); void ducks(b).then(() => { if (!b.job) { b.idle(); b.g.fx.secret('boss-ducks', [0, 1.4, -0.5]); } }); }
  });
  const turn = (): void => b.turned(); window.addEventListener('resize', turn); p.leave(() => window.removeEventListener('resize', turn));
  const first = takeWork(); if (first) b.g.later(0.7, () => begin(first));
};
export default code;
