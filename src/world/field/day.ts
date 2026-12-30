import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { kit } from '../../game/guys';
import type { Spot2 } from '../../game/types';
import { store } from '../../store';
import { art } from '../../ui/art';
import type { Frame } from '../../view/poses';
import { Crew, g as she, m as he, one, type Fellow } from '../campus/crew';
import { Kit, v3 } from '../campus/kit';
import { Dancer, figure, move } from '../club/moves';
import type { Person } from '../person';
import { S } from '../rides/kit';
import type { Place, World } from '../world';
import { toy } from '../../view/material';
import { Fans } from './fans';
import { asOtter, cheers, player, type Rig } from './gear';

/** Moves for the squad, the band and the show, each with a picture made from the move itself. */
export const MOVES: readonly [string, string][] = [['jump', 'Jump'], ['star', 'Star'], ['kick', 'Kick'], ['wave', 'Wave'], ['spin', 'Turn'], ['hands', 'Sway']];
export const moveKnob = (id: string): string => { const n = `fd-mv-${id}`; art[n] ??= figure(move.get(id)!, '#8e2f4f', '#4b3a66', '#7a4a34'); return n; };
/** Where the field is: her side is on the left, the visitors on the right. */
export const GOAL = 13.2; export const MID = -0.8;
/** Beats in a second: a march everybody can walk to. */
const PACE = 2;
/** Marching on the spot: knees up, right on the beat. */
export const march = (f: Frame, b: number, big = 1): void => { const u = b % 2; for (const i of [0, 1]) { const v = i ? u : (u + 1) % 2; const up = v < 1 ? Math.sin(v * Math.PI) : 0; const l = f.leg[i]!; l.p = [0.01, 0.15 * up * big, 0.09 * up * big]; l.k = [0.05, 0.4, 1]; l.r = [0.2 * up, 0.04]; } f.hip[1] = -0.01 + 0.012 * Math.abs(Math.cos(b * Math.PI)); };
const arm = (a: Frame['arm'][0], h: number[], e: number[], f: number[], n: number[], lift = 0): void => { a.h = h; a.e = e; a.f = f; a.n = n; a.lift = lift; };
/** How somebody plays: 0 drum, 1 trumpet, 2 cymbals. `hit` is 1 right when it sounds. */
export function plays(f: Frame, what: number, b: number, hit: number): void {
  if (what === 0) { const u = Math.abs(Math.sin(b * Math.PI)); f.arm.forEach((a, i) => { const up = (i ? u : 1 - u) * 0.09 + (1 - hit) * 0.03; arm(a, [0.13, 0.80 + up, 0.2], [0.9, -0.5, -0.5], [-0.35, 0.1, 1], [-0.1, -1, 0]); }); }
  else if (what === 1) { arm(f.arm[1], [0.02, 1.165, 0.27], [0.9, -0.55, 0.2], [-0.5, 0.1, 0.9], [-1, 0, 0], 0.05); arm(f.arm[0], [0.055, 1.115, 0.29], [0.9, -0.6, 0.2], [-0.6, 0.3, 0.7], [-0.8, 0, 0.4], 0.05); f.r.head = [-0.04 - hit * 0.05, 0, 0]; f.r.chest = [-0.04 - hit * 0.04, 0, 0]; }
  else f.arm.forEach((a) => { const w = 0.07 + (1 - hit) * 0.17; arm(a, [w, 0.98 + (1 - hit) * 0.04, 0.27], [0.9, -0.3, -0.3], [0, 0.9, 0.5], [-1, 0, 0], 0.02); });
}
const SONG = [60, 60, 67, 67, 69, 72, 69, 67, 65, 69, 67, 64, 62, 67, 64, 60]; const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12);
/** Four notes of the team's own tune, played by whoever plays. */
export function phrase(i: number, what: number, vol = 1): void {
  for (let k = 0; k < 4; k++) { const n = SONG[(i * 4 + k) % SONG.length]!; const t = k * 0.5 / PACE; const f = hz(n); if (what === 1) { tone(f * 1.0, f, 0.21, 0.05 * vol, 'sawtooth', t); tone(f * 2, f * 2, 0.17, 0.014 * vol, 'square', t); } else if (what === 0) { tone(170, 62, 0.13, 0.13 * vol, 'sine', t); tone(f, f, 0.18, 0.026 * vol, 'triangle', t); tone(310, 120, 0.05, 0.05 * vol, 'triangle', t + 0.125); } else { tone(f, f, 0.2, 0.03 * vol, 'triangle', t); if (k % 2 === 0) for (const h of [3170, 4390, 5230]) tone(h, h * 0.98, 0.5, 0.009 * vol, 'square', t); } }
}

const playing = (cold: boolean): string[] => (cold ? ['football-tee:2', 'track-pants:1', 'running-shoes:4', 'college-scarf:0'] : ['football-tee:2', 'tailored-shorts:2', 'running-shoes:4']);
const people = (cold: boolean): Fellow[] => {
  const home = playing(cold); const away = cold ? ['star-hoodie:3', 'leggings:3', 'running-shoes:3'] : ['star-hoodie:3', 'tailored-shorts:2', 'running-shoes:3'];
  const squad = cold ? ['turtleneck:1', 'maple-varsity:0', 'straight-jeans:4', 'canvas-lows:1'] : ['football-tee:2', 'maple-kilt:0', 'canvas-lows:1']; const lads = cold ? squad : ['football-tee:2', 'tailored-shorts:2', 'canvas-lows:1']; const band = ['maple-varsity:4', 'oxford-shirt:0', 'pleated-trousers:1', 'canvas-lows:1'];
  const own = (id: string, at: Spot2, face: number, look: Fellow['look'], wear: string[]): Fellow => one(id, 'own', at, face, look, wear);
  return [
    own('t1', [-3.4, -2.2], 70, she('pony', 4, 3, { eyeCol: 3 }), home), own('t2', [4.2, 0.5], -40, he('curltop', 9, 2, { tex: 3, eyeCol: 1 }), home), own('o1', [-1.2, 1.4], 30, he('crop', 5, 5, { eyeCol: 4 }), away), own('o2', [6.0, -3.0], -60, she('braids', 10, 1, { eyeCol: 2 }), away), own('keep', [12.3, MID], -90, she('bob', 2, 9, { eyeCol: 6, freckles: 1 }), away),
    own('c1', [-5.4, -6.5], 0, she('halfup', 8, 2, { tex: 3, eyeCol: 1 }), squad), own('c2', [-4.2, -6.7], 0, he('flow', 3, 7, { eyeCol: 6 }), lads), own('c3', [-3.0, -6.5], 0, she('sidebraid', 1, 11, { eyeCol: 5, freckles: 1 }), squad),
    own('b1', [4.4, -6.5], 0, he('afro', 11, 1, { tex: 3, eyeCol: 1 }), band), own('b2', [5.6, -6.7], 0, she('bob', 3, 4, { eyeCol: 3 }), band), own('b3', [6.8, -6.5], 0, she('messybun', 6, 5, { eyeCol: 2 }), band),
    own('otter', [9.6, -5.5], 10, he('quiff', 2, 4, { eyeCol: 3 }), ['dance-jumpsuit:2', 'running-shoes:3']),
    one('snack', 'cart', [-12.4, -8.35], 0, she('lowbun', 7, 4, { eyeCol: 2 }), cold ? ['turtleneck:0', 'chef-apron:1', 'straight-jeans:0', 'canvas-lows:0'] : ['breton-tee:1', 'chef-apron:1', 'straight-jeans:0', 'canvas-lows:0']), one('paint', 'cart', [-9.0, -8.35], 0, he('manbun', 5, 3, { beard: 2, eyeCol: 3 }), cold ? ['turtleneck:1', 'painter-smock:1', 'straight-jeans:0', 'canvas-lows:4'] : ['breton-tee:0', 'painter-smock:1', 'straight-jeans:0', 'canvas-lows:4']),
  ];
};

type Mate = World['life']['meeting']['mates'][number];
/** Everything that goes on by itself on game day, and what all activities share. */
export class Day {
  readonly k: Kit; readonly crew: Crew; readonly fans: Fans; readonly cold: boolean; readonly ball: THREE.Object3D; readonly dance = new Map<string, Dancer>(); private rigs = new Map<string, Rig>(); private tuned = new Set<string>(); private cards: Record<string, HTMLImageElement> = {}; private sheet = document.createElement('canvas'); private map: THREE.CanvasTexture;
  /** Maple Hill first, then Pebble Bay. */ score: [number, number] = [2, 2]; beat = 0; /** An activity has the ball. */ mine = false; private pass = { from: v3(0, 0, 0), to: v3(0, 0, 0), t: 9, T: 1, who: 't1' }; /** Things she has done today. */ readonly did = new Set<string>(); private wear: (() => void) | null = null;
  constructor(readonly w: World, readonly p: Place) {
    const { season } = store.get(); this.cold = season === 'winter'; this.k = new Kit(w, p); const { g } = this.k; this.crew = new Crew(w, p, season, people(this.cold)); p.built.props.get('podium')?.traverse((o) => { /* swept clean, also in winter */ if (o instanceof THREE.Mesh) o.material = toy; }); this.crew.lean = true; this.crew.spare.add('c2').add('b3').add('keep'); this.fans = new Fans(g);
    this.ball = g.make(this.cold ? [S(0.15, 0.15, 0.15, 0, -0.15, 0, '#ffffff', 16), ...[0, 1, 2, 3, 4, 5].map((i) => S(0.05, 0.05, 0.05, Math.sin(i * 2.1) * 0.11, Math.cos(i * 1.7) * 0.1 - 0.05, Math.cos(i * 2.1) * 0.1, '#e9f3fc', 7))] : [S(0.14, 0.14, 0.14, 0, -0.14, 0, '#fffdf6', 18), ...[[0, 1, 0], [0, -1, 0], [0.89, 0.45, 0], [-0.72, 0.45, 0.53], [-0.72, 0.45, -0.53], [0.28, 0.45, 0.85], [0.28, 0.45, -0.85], [0.72, -0.45, 0.53], [0.72, -0.45, -0.53], [-0.89, -0.45, 0], [-0.28, -0.45, 0.85], [-0.28, -0.45, -0.85]].map(([x, y, z]) => S(0.044, 0.044, 0.044, x! * 0.108, y! * 0.108 - 0.044, z! * 0.108, '#8e2f4f', 7))]); this.ball.position.set(-1.6, 0.14, -1.2);
    // The big board: whoever is ahead, both names shine.
    this.sheet.width = 1024; this.sheet.height = 304; this.map = g.keep(new THREE.CanvasTexture(this.sheet)); this.map.anisotropy = 4; const m = g.add(new THREE.Mesh(new THREE.PlaneGeometry(6.7, 2.0), g.keep(new THREE.MeshBasicMaterial({ map: this.map, toneMapped: false })))); m.position.set(1, 5.36, -13.2); for (const n of ['fd-leaf', 'fd-otter']) { const i = new Image(); i.onload = () => this.board(); i.src = `data:image/svg+xml,${encodeURIComponent(art[n]!.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" '))}`; this.cards[n] = i; } this.board();
    for (const q of ['c1', 'c2', 'c3', 'otter']) { const d = new Dancer(); d.lag = q === 'c2' ? 0.06 : 0; this.dance.set(q, d); }
    p.each((dt) => this.step(dt)); p.leave(() => { this.wear?.(); for (const r of this.rigs.values()) r.off(); });
  }
  private board(): void {
    const x = this.sheet.getContext('2d')!; const [W, H] = [1024, 304]; const half = (a: number, b: number, c: string): void => { x.fillStyle = c; x.fillRect(a, 0, b, H); }; half(0, W / 2, '#8e2f4f'); half(W / 2, W / 2, '#2f8f8a'); x.fillStyle = '#ffffff14'; for (let i = 0; i < 9; i++) x.fillRect(i * 120, 0, 60, H); x.fillStyle = '#e8b04a'; x.fillRect(W / 2 - 4, 0, 8, H); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '900 190px "Baloo 2","Nunito",system-ui,sans-serif'; [[300, 0], [724, 1]].forEach(([a, i]) => { x.fillStyle = '#2b1a30'; x.beginPath(); x.roundRect(a! - 86, 26, 172, 192, 24); x.fill(); x.fillStyle = '#ffe9a8'; x.fillText(String(this.score[i!]), a!, 132); }); x.font = '800 46px "Baloo 2","Nunito",system-ui,sans-serif'; x.fillStyle = '#fff6ea'; x.fillText('MAPLE HILL', 250, 262); x.fillText('PEBBLE BAY', 774, 262);
    [['fd-leaf', 24], ['fd-otter', 836]].forEach(([n, a]) => { const i = this.cards[n as string]; x.fillStyle = '#f7ecd8'; x.beginPath(); x.arc(+a! + 82, 122, 80, 0, 7); x.fill(); if (i?.complete && i.naturalWidth) x.drawImage(i, +a! + 17, 57, 130, 130); }); this.map.needsUpdate = true;
  }
  /** A goal for one of the two: the score stays close, and both sides are glad. */
  goal(side: 0 | 1): void { this.score[side]++; if (this.score[side] > 9) this.score = [2, 2]; this.board(); this.fans.cheer(3.4, side ? 'away' : 'home'); this.fans.cheer(1.6); sfx.applause(); }
  /** Who is here of these people. */
  who(...ids: string[]): Person[] { return this.crew.who(...ids); }
  /** Someone comes along and stays until `free`. */
  call(id: string, at: Spot2, face: number, then?: (q: Person) => void): void { const f = this.crew.of(id); if (!f?.q) return; const { q } = f; f.busy = true; q.halt(); q.pace = 3; /* Out of the picture nobody needs to run. */ if (!this.crew.seen(q.x, q.z) && !this.crew.seen(at[0], at[1])) { q.put(at, face); then?.(q); return; } q.go(this.p.grid, at, () => { q.faceAngle(face); then?.(q); }); }
  free(...ids: string[]): void { for (const id of ids) { const f = this.crew.of(id); if (!f?.q) continue; f.busy = false; f.q.doll.lookAt(null); f.q.pace = 2.4; f.q.doll.pose = 'idle'; this.crew.rest(f); } }
  busy(id: string): boolean { return this.crew.of(id)?.busy ?? true; }
  dancer(id: string): Dancer { let d = this.dance.get(id); if (!d) { d = new Dancer(); this.dance.set(id, d); } return d; }
  /** Gives somebody their pom-poms, instrument or costume; it stays theirs for the visit. */
  rig(id: string, make: () => Rig): void { this.rigs.get(id)?.off(); this.rigs.set(id, make()); }
  drop(id: string): void { this.rigs.get(id)?.off(); this.rigs.delete(id); }
  /** Her outfit for a while. What she has chosen herself is never touched, and comes back when the thing is over. */
  dress(l: readonly string[]): void {
    const { me } = store; const o = { ...kit([...l]) }; if (me.outfit.glasses) o.glasses = me.outfit.glasses; let on = true; void this.w.me.doll.dress(me.look, o).catch(() => { /* not on this device: her own clothes are fine */ }); this.wear?.(); this.wear = () => { if (!on) return; on = false; this.wear = null; void this.w.dress().catch(() => { /* as she is */ }); };
  }
  undress(): void { this.wear?.(); this.plain(); }
  private lent = new Set<Mate>();
  /** Her friends get kit as well, each what suits them. */
  dressPals(l: (guy: boolean) => readonly string[]): void { for (const m of this.w.life.meeting.mates) { if (this.lent.has(m)) continue; this.lent.add(m); m.n.ready(true); void this.w.life.wear(m.n, (look, own) => { const o = { ...kit([...l(!!look.guy)]) }; if (own.glasses) o.glasses = own.glasses; return o; }).catch(() => { /* not on this device: they play as they are */ }); } }
  private plain(): void { for (const m of this.lent) { m.n.ready(false); void this.w.life.wear(m.n, null).catch(() => { /* as they are */ }); } this.lent.clear(); }
  /** What the players of Maple Hill wear. */
  get kit(): string[] { return playing(this.cold); }
  get team(): string[] { return this.teamOf(!!store.me.look.guy); }
  teamOf(guy: boolean): string[] { return this.cold ? ['turtleneck:1', 'maple-varsity:0', 'straight-jeans:4', 'canvas-lows:1'] : guy ? ['football-tee:2', 'tailored-shorts:2', 'canvas-lows:1'] : ['football-tee:2', 'maple-kilt:0', 'canvas-lows:1']; }
  /** Something is finished: a little thank-you the first time, and the board remembers it. */
  done(what: string): void { if (this.did.has(what)) return; this.did.add(what); if (store.once(`field:${what}`)) store.earn(5, 0); }
  /** The ball rolls or flies there; for the players and for her. */
  kick(from: THREE.Vector3, to: THREE.Vector3, high: number, loud = true): (u: number) => void { if (loud) sfx.drop(); if (this.cold) this.k.g.fx.burst(from, { n: 9, cols: ['#ffffff', '#e2effa'], up: 1, out: 0.8, size: 0.07 }); const spin = v3(to.z - from.z, 0, from.x - to.x).normalize(); const last = { u: 0 }; const d = from.distanceTo(to); return (u) => { this.ball.position.lerpVectors(from, to, u); this.ball.position.y += Math.sin(u * Math.PI) * high; this.ball.rotateOnWorldAxis(spin, -(u - last.u) * d * 5); last.u = u; }; }
  private roll: ((u: number) => void) | null = null;
  private step(dt: number): void {
    this.beat += dt * PACE; const { crew } = this; const b = this.beat;
    // Whoever has just come gets what belongs to them.
    for (const id of ['c1', 'c2', 'c3', 'b1', 'b2', 'b3', 'otter']) { const q = crew.of(id)?.q; if (!q || this.tuned.has(id)) continue; this.tuned.add(id); const { g } = this.k; if (id === 'otter') { this.rig(id, () => asOtter(g, q)); this.dance.get(id)!.go('hands'); } else if (id[0] === 'c') this.rig(id, () => cheers(g, q)); else { const n = Number(id[1]) - 1; this.rig(id, () => player(g, q, n)); q.doll.tune = (f) => { if (q.walking) return; const hit = Math.max(0, Math.cos(this.beat * Math.PI * 2)) ** 3; march(f, this.beat, crew.of(id)!.busy ? 1 : 0.55); plays(f, n, this.beat, hit); }; continue; } const d = this.dance.get(id)!; q.doll.tune = (f) => { if (!q.walking && !q.sitting) d.tune(f); }; }
    for (const [id, d] of this.dance) { d.step(dt, b); const f = crew.of(id); if (f?.q && !f.busy && id !== 'otter' && d.since >= 8) d.go(['hands', 'step', 'star', 'kick', 'jump'][Math.floor(b / 8) % 5]!); if (f?.q && !f.busy && id === 'otter' && d.since >= 8) d.go(['hands', 'twist', 'wave'][Math.floor(b / 8) % 3]!); if (f?.q && !f.busy && !f.q.walking && d.on) f.q.doll.group.rotation.y = f.face * Math.PI / 180 + d.turned * Math.PI * 2; }
    for (const [id, r] of this.rigs) { r.step((i, o) => this.turn(id, i, o, r.q), !this.w.focus && Math.hypot(r.q.x - this.w.me.x, r.q.z - this.w.me.z) > 3.2); }
    // The game goes on by itself: they pass the ball around, nobody hurries.
    if (!this.mine) { const s = this.pass; s.t += dt; const l = ['t1', 'o1', 't2', 'o2'].map((id) => crew.of(id)).filter((f): f is Fellow & { q: Person } => !!f?.q && !f.busy); if (s.t < s.T) this.roll?.(s.t / s.T); else if (s.t > s.T + 1.5 && l.length > 1) { const from = l.find((f) => f.id === s.who) ?? l[0]!; const next = l[(l.indexOf(from) + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length]!; if (next !== from) { s.from.copy(this.ball.position); const to = Math.random() < 0.5 && !next.q.walking ? [next.at[0] + (Math.random() - 0.5) * 1.6, next.at[1] + (Math.random() - 0.5) * 1.2] as Spot2 : [next.q.x, next.q.z] as Spot2; s.to.set(to[0] + 0.24, 0.14, to[1] + 0.18); if (Math.hypot(next.q.x - to[0], next.q.z - to[1]) > 0.2) { next.q.pace = 2.6; next.q.go(this.p.grid, to, () => next.q.face(this.ball.position.x, this.ball.position.z)); } from.q.face(to[0], to[1]); s.T = 0.9 + s.from.distanceTo(s.to) * 0.13; s.t = 0; s.who = next.id; this.roll = this.kick(s.from, s.to, 0.25, !this.w.busy && Math.abs(this.ball.position.x - this.w.me.x) < 5); for (const f of l) f.q.doll.lookAt(this.ball.position); } } }

  }
  /** How things lie in the hands: sticks on the drum, cymbals facing each other. */
  private turn(id: string, i: number, o: THREE.Object3D, q: Person): void { const what = id === 'b1' ? 0 : id === 'b2' ? 1 : id === 'b3' ? 2 : id === 'me' ? this.plays : id === 'pal0' ? this.pals[0]! : id === 'pal1' ? this.pals[1]! : -1; const y = q.doll.group.rotation.y; if (what === 0) { const u = Math.abs(Math.sin(this.beat * Math.PI)); o.rotation.set(0.42 - (i ? u : 1 - u) * 0.5, y + (i ? 0.5 : -0.5), 0, 'YXZ'); } else if (what === 2) o.rotation.set(0, y, i ? -Math.PI / 2 : Math.PI / 2, 'YXZ'); else if (what === 1) o.rotation.set(-0.06, y, 0, 'YXZ'); }
  /** What she plays, or -1; the same for the friends with her. */ plays = -1; readonly pals: number[] = [-1, -1];
}
