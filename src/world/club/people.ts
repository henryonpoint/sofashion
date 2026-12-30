import type { Look } from '../../game/look';
import { kit } from '../../game/guys';
import type { Spot2 } from '../../game/types';
import type { Person } from '../person';
import type { Play } from '../play';
import type { Place, World } from '../world';
import type { Crowd } from './crowd';
import { MID, R } from './hall';
import { Dancer, MOVES } from './moves';
import { detail } from '../lod';

/** Eight real dancers near her, dressed for the night. All others in the hall are simple figures. */
const guy = { guy: 1, fringe: 3, lash: 0, nails: 0 };
const WHO: [Partial<Look>, string[]][] = [
  [{ skin: 9, hair: 7, tex: 3, hairCol: 1, fringe: 3, eyeCol: 1, eye: 1, mouth: 1 }, ['glitter-top:3', 'metal-trousers:1', 'glow-sneakers:5', 'superstar-shades:1']],
  [{ skin: 1, hair: 2, tex: 0, hairCol: 15, fringe: 1, eyeCol: 6, eye: 2, blush: 2 }, ['dance-jumpsuit:2', 'glow-sneakers:0', 'neck-headphones:0']],
  [{ ...guy, skin: 4, hair: 4, tex: 1, hairCol: 3, eye: 0, mouth: 1 }, ['boxy-tee:1', 'sequin-jacket:4', 'cargo-trousers:0', 'glow-sneakers:1']],
  [{ skin: 6, hair: 9, tex: 2, hairCol: 2, fringe: 2, eyeCol: 2, eye: 3, mouth: 2 }, ['dance-jumpsuit:1', 'glow-sneakers:3', 'glow-bracelets:0']],
  [{ skin: 2, hair: 8, tex: 0, hairCol: 1, fringe: 0, eyeCol: 1, eye: 4 }, ['glitter-top:0', 'metal-trousers:0', 'glow-sneakers:2', 'big-headphones:2']],
  [{ ...guy, skin: 10, hair: 3, tex: 3, hairCol: 1, eyeCol: 1, eye: 2 }, ['band-tee:1', 'track-pants:1', 'high-tops:0', 'disco-visor:1']],
  [{ skin: 0, hair: 4, tex: 1, hairCol: 7, fringe: 2, eyeCol: 8, eye: 5, freckles: 1 }, ['tie-dye-tee:0', 'bell-jeans:1', 'glow-sneakers:4', 'light-belt-bag:0']],
  [{ skin: 11, hair: 11, tex: 3, hairCol: 2, fringe: 3, eyeCol: 1, eye: 1, mouth: 3 }, ['sequin-jacket:0', 'metal-trousers:5', 'glow-sneakers:0', 'moon-shades:2']],
];
/** Where they stand around somebody: right, towards the camera. Nobody stands in the way of the picture. */
const AROUND: Spot2[] = [[-1.4, -0.3], [1.35, -0.45], [-0.8, -1.65], [0.95, -1.55], [-2.2, -1.2], [2.25, -1.1], [-2.3, 0.35], [2.3, 0.3]];
/** Behind her, like geese: for the dance that she leads. */
const WEDGE: Spot2[] = [[-1.15, -0.85], [1.15, -0.85], [-2.2, -1.6], [2.2, -1.6], [0, -1.75], [-1.3, -2.55], [1.3, -2.55], [3.2, -2.3]];

export interface Mate { q: Person; d: Dancer; at: Spot2; /** Now and then a new move of their own. */ next: number; /** Somebody else decides what they do. */ held: boolean; face: number }
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export class Troupe {
  readonly all: Mate[] = []; private look = 0; private beat = 0;
  constructor(readonly w: World, readonly p: Place, g: Play, private crowd: Crowd, start: Spot2) {
    WHO.forEach(([look, l], i) => { const at = this.spot(start, 0, AROUND[i]!); g.join(look, kit(l), at, 180, (q) => { const d = new Dancer(); d.lag = (i % 4) * 0.045; d.size = 0.86 + (i % 3) * 0.07; d.go(MOVES[(i * 3 + 1) % MOVES.length]!.id); q.doll.tune = d.tune; this.all.push({ q, d, at, next: 8 + i * 3, held: false, face: this.home(at) }); }); });
  }
  /** From around her to a place in the hall. `turn`: where the camera stands, seen from her. */
  private spot(c: Spot2, turn: number, o: Spot2): Spot2 { const [s, k] = [Math.sin(turn), Math.cos(turn)]; return [c[0] + o[0] * k + o[1] * s, c[1] - o[0] * s + o[1] * k]; }
  /** Most look to the stage, a bit to their neighbors. */
  private home(at: Spot2): number { return Math.atan2(-at[0], MID - at[1]) + Math.sin(at[0] * 7.1 + at[1] * 3.3) * 0.9; }
  private ok(x: number, z: number): boolean { const r = Math.hypot(x, z - MID); return r > R.stage + 0.75 && r < R.floor - 0.5 && this.p.grid.free(x, z); }
  /** They come and stand around her, or behind her as her group. At once, behind a closed curtain. */
  // Friends who came with her get the best places, right beside her.
  gather(c: Spot2, turn: number, how: 'around' | 'wedge', now = false): void { const l = how === 'wedge' ? WEDGE : AROUND; const f = this.w.life.meeting.mates.map((m) => m.n.p).filter((q) => !q.sitting); this.pals = []; f.forEach((q, i) => { const o = l[i]; const to = o && this.spot(c, turn, o); if (!to || !this.ok(...to)) return; const face = how === 'wedge' ? turn : turn + (i ? -0.45 : 0.45); this.pals.push({ q, to, face, t: 0 }); if (now) { q.halt(); q.put(to, face * 180 / Math.PI); } });
    this.all.forEach((m, n) => { const i = (n + f.length) % l.length; let to = this.spot(c, turn, l[i]!); if (!this.ok(...to)) to = this.spot(c, turn, [l[i]![0] * 0.8, -0.4 - i * 0.3]); if (!this.ok(...to)) return; this.send(m, to, now); m.face = how === 'wedge' ? turn : Math.atan2(c[0] - to[0], c[1] - to[1]) * 1; if (how === 'around' && i % 3 === 2) m.face = turn + (i % 2 ? 0.5 : -0.5); }); }
  private pals: { q: Person; to: Spot2; face: number; t: number }[] = [];
  /** While she dances they stay where they belong, also when they had something else in mind. */
  keep(dt: number): void { for (const o of this.pals) { const { q } = o; if (q.sitting) continue; if ((o.t -= dt) < 0 && Math.hypot(q.x - o.to[0], q.z - o.to[1]) > 0.25) { o.t = 1.5; q.pace = 2.2; q.go(this.p.grid, o.to); } if (!q.walking) q.ry += wrap(o.face - q.ry) * Math.min(1, dt * 5); } }
  send(m: Mate, to: Spot2, now = false): void { m.at = to; if (now) { m.q.put(to, m.face * 180 / Math.PI); return; } if (Math.hypot(m.q.x - to[0], m.q.z - to[1]) > 0.25) m.q.go(this.p.grid, to); }
  /** All of them take up this move, each a tiny bit after the other. */
  copy(id: string, exact = false): void { for (const m of this.all) { if (m.held) continue; m.d.go(id); m.next = this.beat + 8; m.d.lag = exact ? 0 : m.d.lag; } }
  free(): void { this.all.forEach((m, i) => { m.held = false; m.next = this.beat + 4 + i; m.face = this.home(m.at); m.d.lag = (i % 4) * 0.045; }); }
  /** A close picture is on: whoever stands between her and the camera is left out of it. */ aside = false; /** Fewer of them when she has brought friends along. */ most = 8;
  step(dt: number, beat: number): void {
    { const me = this.w.me; const c = this.w.cam.position; const [ex, ez] = [c.x - me.x, c.z - me.z]; const l = Math.hypot(ex, ez) || 1; for (const [i, { q }] of this.all.entries()) { const f = ((q.x - me.x) * ex + (q.z - me.z) * ez) / l; const s = Math.abs((q.x - me.x) * ez - (q.z - me.z) * ex) / l; q.doll.group.visible = i < this.most && !(this.aside && f > -0.5 && s < 2.6); } }
    this.beat = beat; const near = this.w.me; this.look += dt;
    for (const m of this.all) { const { q, d } = m; if (!m.held && beat > m.next) { m.next = beat + 8 + Math.floor(Math.random() * 3) * 4; const l = MOVES[Math.floor(Math.random() * MOVES.length)]!; d.go(l.id === d.id ? 'step' : l.id); } d.want = q.walking ? 0 : 1; d.step(dt, beat); if (!q.walking) { const to = m.face + d.turned * 6.28319; q.ry += wrap(to - q.ry) * Math.min(1, dt * (Math.abs(d.turned % 1) > 0.001 ? 60 : 5)); } detail(q.doll.group, false, Math.hypot(q.x - near.x, q.z - near.z) < 1.6 ? 1.15 : 1.6); }
    this.crowd.real(this.all.slice(0, this.most).map((m) => m.q));
  }
  /** She walks about: whoever is far away and out of the picture turns up again near her. */
  roam(cam: (x: number, z: number) => boolean): void { if (this.look < 0.7) return; this.look = 0; const me = this.w.me; const far = this.all.find((m) => !m.held && Math.hypot(m.q.x - me.x, m.q.z - me.z) > 4.6 && !cam(m.q.x, m.q.z)); if (!far) return; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283; const r = 1.8 + Math.random() * 2.6; const to: Spot2 = [me.x + Math.sin(a) * r, me.z + Math.cos(a) * r]; if (!this.ok(...to) || cam(...to) || this.all.some((m) => m !== far && Math.hypot(m.q.x - to[0], m.q.z - to[1]) < 1)) continue; far.face = this.home(to); this.send(far, to, true); return; } }
  leave(): void { for (const m of this.all) m.q.doll.tune = null; }
}
