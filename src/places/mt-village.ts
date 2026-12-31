// The village of Big Sky: a street of timber and river stone below the big peak, ice in winter and a market in summer, a sleigh with two big horses, pies, rocking chairs, and the mountain house on the hill.
import { sfx } from '../audio/sfx';
import { behind } from '../game/homes';
import { STAMPS } from '../game/mt-passport';
import type { Part } from '../game/types';
import { wayTaps } from '../game/ways';
import { store } from '../store';
import { detail, lod } from '../world/lod';
import { mtFolk, type MtFolk } from '../world/montana/folk';
import { Game } from '../world/montana/village/game';
import { Ice } from '../world/montana/village/ice';
import { ground } from '../world/montana/village/land';
import { lawn } from '../world/montana/village/lawn';
import { pies } from '../world/montana/village/pies';
import { porch } from '../world/montana/village/porch';
import { FIRE, scene } from '../world/montana/village/scene';
import { Sleigh } from '../world/montana/village/sleigh';
import type { Person } from '../world/person';
import { Play } from '../world/play';
import { B, S } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { season } = store.get(); const winter = season === 'winter'; const v = scene(g, season); p.ground(ground); const game = new Game(g); const near: Person[] = []; const add = (q: Person): void => { near.push(q); }; 
  // The way up the hill: the picture climbs with her, and a tap finds the ground at any height.
  const V = p.def.view!; const base = [V.y!, V.portrait!.y!] as const; let up = 0; const lift = (k: number): void => { V.y = base[0] + k; V.portrait!.y = base[1] + k; }; const here = (): number => ground(w.me.x, w.me.z); lift(up = here()); const flat = w.floor.bind(w); w.floor = (q, y) => { if (y !== undefined) return flat(q, y); let f = flat(q, here()); for (let i = 0; i < 5 && f; i++) f = flat(q, ground(f.x, f.z)); return f; }; p.leave(() => { lift(0); delete (w as Partial<typeof w>).floor; });

  const ice = winter ? new Ice(game, add) : null; const music = winter ? null : lawn(g, game, season, add); if (ice) { p.grid.block(4.15, -8.7, 10.4, 8.6); p.on('rink', () => ice.open()); } else for (const [x, z, a, d] of [[0.5, -8.7, 2.5, 1.3], [3.25, -9.8, 2.5, 1.3], [6.9, -11, 4.3, 4.3], [1, -6.5, 3.4, 0.7], [3.9, -7, 2.2, 0.7], [2.75, -5.95, 0.5, 0.5]] as const) p.grid.block(x, z, a, d);
  if (!winter) { const ride = p.def.taps?.find((q) => q.id === 'ride'); if (ride) { p.untap('ride'); p.tap({ ...ride, label: 'Wagon ride', icon: 'mv-wagon' }); } }
  const sleigh = new Sleigh(g, game, season); p.on('ride', () => sleigh.start()); p.on('pie', pies(g, game)); const sit = porch(g, game); p.on('rock', (t) => sit(Number(t.id.slice(4)))); p.on('passport', () => w.sheet('mt-passport')); p.on('home', () => { if (behind('mt-village.home', store.get()).length) void w.go('mt-house.door'); else w.sheet('homes', { at: 'mt-village.home', pick: 'mt-house' }); });

  // ---------- the passport board, by the bakery ----------
  const tints = ['#8fd0f5', '#ffb8d0', '#ffd98a', '#9fdcc8', '#c4b2f0', '#ffb08a']; const board = g.make([B(1.5, 1.06, 0.06, 0, 0, 0, '#7a4f35', { r: 0.02 }), B(1.36, 0.92, 0.03, 0, 0.07, 0.028, '#f6e6c8', { r: 0.01 }), B(1.76, 0.05, 0.34, 0, 1.12, 0.1, '#5b3a2c', { r: 0.01, e: [14, 0, 0] }), ...STAMPS.map((_, i): Part => { const x = -0.54 + (i % 5) * 0.27; const y = 0.77 - Math.floor(i / 5) * 0.215; return B(0.2, 0.17, 0.012, x, y, 0.056, '#fffaf4', { e: [0, 0, (i * 37 % 7) - 3] }); }), ...STAMPS.map((q, i): Part => { const x = -0.54 + (i % 5) * 0.27; const y = 0.79 - Math.floor(i / 5) * 0.215; return B(0.16, 0.13, 0.012, x, y, 0.062, store.did(`mt:${q.id}`) ? tints[i % 6]! : '#e6dccb', { e: [0, 0, (i * 37 % 7) - 3] }); })]); board.position.set(-7.7, 1.05, -4.62);

  // ---------- somebody lives above the ranger's door ----------
  const owl = g.make([S(0.15, 0.19, 0.14, 0, 0, 0, '#b98a63', 11), S(0.11, 0.13, 0.05, 0, 0.03, 0.1, '#efe0c8', 9), S(0.145, 0.125, 0.125, 0, 0.29, 0, '#a87a55', 11), S(0.062, 0.062, 0.02, 0.055, 0.36, 0.105, '#fff4e0', 10, { mir: 'x' }), S(0.026, 0.028, 0.012, 0.055, 0.395, 0.125, '#33262e', 8, { mir: 'x' }), { s: 'cone', d: [0.02, 0.05], p: [0, 0.35, 0.13], e: [120, 0, 0], c: '#f0a93f', n: 6 }, { s: 'cone', d: [0.035, 0.09], p: [0.085, 0.5, 0], e: [0, 0, -18], c: '#a87a55', n: 6, mir: 'x' }, S(0.05, 0.13, 0.1, 0.145, 0.06, -0.01, '#93694a', 8, { mir: 'x' }), B(0.05, 0.02, 0.06, 0.05, -0.02, 0.09, '#f0a93f', { mir: 'x' })]); owl.position.set(-21.7, 3.2, -4.0); let hoot = 0; p.on('owl', () => { hoot = 3; sfx.mew(); g.fx.jump(owl, 0.14); g.fx.secret('mv-owl', [-21.7, 3.7, -3.8]); });
  // ---------- the fire ----------
  const flame = [0, 1, 2].map((i) => { const o = g.make([{ s: 'cone', d: [0.17 - i * 0.04, 0.55 - i * 0.1], p: [0, 0, 0], c: ['#ff8a3c', '#ffb84a', '#fff0a8'][i]!, n: 7, g: 'glow' }]); o.position.set(FIRE[0] + (i - 1) * 0.07, 0.1, FIRE[2] + i * 0.05); return o; }); let spark = 0;
  // People of the village are drawn simply, only close by, and fewer of them when she has brought friends.
  const all = p.people; const inn = (q: Person, on: boolean): void => { const i = all.indexOf(q); if (on && i < 0) all.push(q); else if (!on && i >= 0) all.splice(i, 1); }; p.leave(() => near.forEach((q) => inn(q, true)));
  p.leave(() => { lod.coarse = 1; detail(w.me.doll.group, true); });
  const ends = wayTaps(p.def).map((t) => t.at[0]); const posts = p.built.root.children.filter((o) => ends.some((e) => Math.abs(o.position.x - e) < 0.01) && o.position.z > 0);
  p.each(() => { const x = w.focus?.at.x ?? w.me.x; const pals = w.life.meeting.mates.length; let room = game.id === 'dance' ? 2 : 4 - pals * 1.5; const low = w.stage.canvas.clientHeight < 500; lod.coarse = sleigh.riding || low || pals ? 1.6 : 1; detail(w.me.doll.group, !sleigh.riding && !low); for (const o of v.deep) o.visible = sleigh.riding; for (const o of posts) o.visible = !sleigh.riding; for (const o of v.row) o.visible = !sleigh.riding || Math.abs(o.geometry.boundingSphere!.center.x - sleigh.car.position.x) < 38; for (const n of w.life.here) if (!w.life.meeting.mates.some((m) => m.n === n) && sleigh.riding !== !!n.p.doll.group.userData.off) { n.p.doll.group.userData.off = sleigh.riding; for (const o of n.p.doll.group.children) o.visible = !sleigh.riding; const dog = (n as unknown as { pal: { visible: boolean } | null }).pal; if (dog) dog.visible = !sleigh.riding; } for (const q of near) { const on = !sleigh.riding && Math.abs(q.x - x) < 7.5 && room-- > 0; inn(q, on); q.doll.group.visible = on; if (on) detail(q.doll.group, false, 1.6); } });
  p.each((dt, t) => {
    v.step(t); ice?.step(dt, t); music?.step(dt, t); sleigh.step(dt, t); up += (here() - up) * (1 - Math.exp(-dt * 6)); lift(up); hoot = Math.max(0, hoot - dt); owl.rotation.y = hoot > 0 ? 0 : Math.sin(t * 0.7) * 0.5; owl.scale.y = 1 + Math.sin(t * 1.6) * 0.015;
    flame.forEach((o, i) => { o.scale.set(1 + Math.sin(t * 9 + i * 2) * 0.12, 0.9 + Math.sin(t * 11 + i) * 0.16 + Math.sin(t * 5.3 + i * 2) * 0.12, 1); o.rotation.y = t * (i + 1) * 0.7; }); if ((spark -= dt) < 0 && Math.abs(w.me.x - FIRE[0]) < 12) { spark = 0.35; g.fx.burst([FIRE[0] + (Math.random() - 0.5) * 0.3, 0.6, FIRE[2]], { n: 1, up: 1.3, out: 0.2, fall: -0.2, size: 0.045, secs: 1.5, cols: ['#ffc36b'] }); }
  });

  // ---------- who else is here ----------
  const walkers: Person[] = []; const who = (o: MtFolk, x: number, z: number, face: number): void => { const { look, outfit } = mtFolk(season, o); g.join(look, outfit, [x, z], face, (q) => { add(q); walkers.push(q); }); };
  who({ spot: 'town' }, -9.2, -1.6, 80); who({ spot: winter ? 'snow' : 'town', guy: true }, 11.6, 2.2, -70); who({ spot: 'town', guy: true, old: true }, -18.4, -2.4, 30); who({ spot: 'town', old: true }, 17.5, 2.2, -40);
  let turn = 6; p.each((dt) => { if ((turn -= dt) > 0 || w.busy || game.id) return; turn = 5 + Math.random() * 6; const q = walkers[Math.floor(Math.random() * walkers.length)]; if (!q || q.walking || w.life.meeting.with.length > 1) return; q.go(p.grid, [Math.max(-31, Math.min(27, q.x + (Math.random() - 0.5) * 18)), 1.3 + Math.random() * 1.8]); });
};
export default code;
