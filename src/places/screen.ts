import * as THREE from 'three';
import { music } from '../audio/music';
import { ScorePlayer } from '../audio/score';
import { sfx, tone } from '../audio/sfx';
import { FILMS } from '../films';
import { drawFilm, H, W, type Feel } from '../films/kit';
import { munch as bite, FLAVORS, night, SHOWS, thanks, upNext, type ShowId } from '../game/cinema';
import { someGuy } from '../game/guys';
import { store } from '../store';
import { paint, toy, world as light } from '../view/material';
import { tray } from '../view/snack';
import type { Pose } from '../view/poses';
import type { Person } from '../world/person';
import { Ctl, Play } from '../world/play';
import type { PlaceCode } from '../world/world';

export interface MovieState { phase: 'film' | 'end'; back: boolean; /** Popcorn left, or null without any. */ corn: number | null; film: ShowId; got: { coins: number; stars: number } | null; seen: ShowId[] }
/** What the bar under a film can do. `picture` is the canvas the film is drawn on. */
export interface MovieGame { s: Ctl<MovieState>; picture: HTMLCanvasElement; look(): void; munch(): void; next(id: ShowId): void; stop(): void }
const SEATS = ['seat-0', 'seat-1', 'seat-2', 'seat-3', 'seat-4', 'seat-5', 'seat-6', 'seat-7', 'seat-8', 'seat-9', 'seat-10', 'seat-11', 'seat-12', 'seat-13', 'seat-14'];
const CX = -0.6; const SW = 5.12; const SH = 3.2; const CY = 1.12 + SH / 2; const Z = -3.92; const ROWS = [[-0.7, 0], [0.65, 0.24], [2.0, 0.48]] as const; const MINE = 15;
const seat = (k: number): [x: number, y: number, z: number] => { const [z, y] = ROWS[Math.floor(k / 5)]!; return [CX + (k % 5 - 2) * 0.96, y + 0.46, z]; };

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { fx } = g; void import('../ui/sheets/movie').catch(() => { /* it is asked for again when it opens */ });
  p.ground((x, z) => { const e = THREE.MathUtils.smoothstep(2.95 - Math.abs(x - CX), 0, 0.35); let y = 0; for (const [rz, h] of ROWS) if (z > rz - 0.68) y = h; return y * e; });

  // ---------- the screen, its curtains and the beam ----------
  const film = document.createElement('canvas'); film.width = W; film.height = H; const ink = film.getContext('2d', { alpha: false })!; const tex = g.keep(new THREE.CanvasTexture(film)); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const rest = (): void => { const q = ink.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 380); q.addColorStop(0, '#fff3da'); q.addColorStop(1, '#d9b08a'); ink.fillStyle = q; ink.fillRect(0, 0, W, H); tex.needsUpdate = true; }; rest();
  const pic = g.add(new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), g.keep(new THREE.MeshBasicMaterial({ map: tex })))); pic.position.set(CX, CY, Z);
  const velvet = (): THREE.BufferGeometry => { const C = 56; const P: number[] = []; const N: number[] = []; const I: number[] = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= C; i++) { const a = i / C * Math.PI * 2 * 7; P.push(i / C, (1 - j) * (SH + 0.3), Math.sin(a) * 0.055); const n = new THREE.Vector3(-Math.cos(a) * 0.9, 0, 1).normalize(); N.push(n.x, 0, n.z); if (j === 0 && i < C) I.push(i, C + 1 + i, i + 1, i + 1, C + 1 + i, C + 2 + i); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setIndex(I); return q; };
  const cloth = g.keep(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { a: light.uAmbient, glow: { value: new THREE.Color(0, 0, 0) } }, vertexShader: 'varying vec3 n; varying float y; void main(){ n=normalize(mat3(modelMatrix)*normal); y=position.y; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 a,glow; varying vec3 n; varying float y; void main(){ float l=.5+.5*normalize(n).x*.9; vec3 c=mix(vec3(.42,.05,.16),vec3(.86,.17,.31),smoothstep(.1,.95,l)); c*=a*(.82+.18*smoothstep(0.,1.2,y))+glow*.5; if(y<.09&&y>.04) c=vec3(.92,.72,.36)*(a+glow*.4); gl_FragColor=vec4(c,1.); }' }));
  const left = g.add(new THREE.Mesh(velvet(), cloth)); const right = g.add(new THREE.Mesh(velvet(), cloth)); left.position.set(CX - SW / 2 - 0.42, 0.96, Z + 0.16); right.position.set(CX + SW / 2 + 0.42, 0.96, Z + 0.16); let part = 0.16; let wide = 0.16; let ripple = 0;
  p.each((dt, t) => { part += (wide - part) * (1 - Math.exp(-dt * 1.7)); ripple *= Math.exp(-dt * 1.4); const s = (SW / 2 + 0.44) * (1 - part) + 0.44 * part; const q = 1 + Math.sin(t * 6) * 0.05 * ripple; left.scale.set(s * q, 1, 1 + ripple * Math.sin(t * 9)); right.scale.set(-s * q, 1, 1 + ripple * Math.sin(t * 9 + 1)); });
  // The back of the hall, only there when we look at the audience. It is drawn on one side, so it never hides the screen.
  const rear = g.add(new THREE.Group()); rear.visible = false; { const wall = new THREE.Mesh(paint(new THREE.PlaneGeometry(9.6, 5.1), '#50275a'), toy); wall.rotation.y = Math.PI; wall.position.set(0, 2.55, 3.9); rear.add(wall); const glowy = g.keep(new THREE.MeshBasicMaterial({ color: '#ffe2a8' })); const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), glowy); win.rotation.y = Math.PI; win.position.set(CX, 2.62, 3.88); rear.add(win); const ray = g.make([{ s: 'halo', d: [1.5, 1.5], p: [0, 0, 0], c: '#ffdca0', n: 24, g: 'halo' }], rear); ray.rotation.y = Math.PI; ray.position.set(CX, 2.62, 3.8); }

  // ---------- friends ----------
  const pals: { q: Person; k: number }[] = []; const taken = (k: number): boolean => pals.some((f) => f.k === k); const place = (f: { q: Person; k: number }, k: number): void => { f.k = k; const [x, y, z] = seat(k); f.q.sit([x, y, z - 0.03], 180); };
  const guy = someGuy(store.get().season); const cameWith: [Parameters<typeof g.join>[0], Parameters<typeof g.join>[1], number][] = [
    [{ skin: 1, hair: 3, hairCol: 9, fringe: 1, eyeCol: 3 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'high-tops', col: 1 } }, 6], [guy.look, guy.outfit, 8], [{ skin: 10, hair: 21, hairCol: 1, fringe: 0, eyeCol: 1 }, { dress: { id: 'party-dress', col: 0 }, shoes: { id: 'ankle-boots', col: 0 } }, 2]];
  for (const [look, wear, k] of cameWith) g.join(look, wear, [seat(k)[0], seat(k)[2] - 0.5], 180, (q) => { const f = { q, k }; pals.push(f); place(f, k); });
  const pose = (q: Person, s: Pose, secs: number): void => { q.doll.pose = s; g.later(secs, () => { if (q.doll.pose === s) q.doll.pose = q.sitting ? 'sit' : 'idle'; }); };

  // ---------- the show ----------
  let held: THREE.Group | null = null; const carry = (): void => { g.drop(held); held = null; if (night.snack) { held = g.make(tray(night.snack), null); w.me.doll.give(held); } else w.me.doll.give(null); }; carry();
  const seen = (): ShowId[] => SHOWS.filter((s) => store.get().done.includes(`film:${s.id}`)).map((s) => s.id);
  let at = MINE; let on: { id: ShowId; t: number; wait: number; cue: number; drawn: number; score: ScorePlayer; done: boolean } | null = null; let dark = 0; let goal = 0; const s = new Ctl<MovieState>({ phase: 'film', back: false, corn: null, film: 'rain', got: null, seen: seen() });
  const base = new THREE.Color(); const cast = new THREE.Color(); const want = new THREE.Color(); const wasSet = new THREE.Color(-1, 0, 0); const home = (): NonNullable<typeof w.focus> => ({ at: new THREE.Vector3(CX, CY - 0.62, -2.4), tall: 4.75, wide: 5.55, pitch: 6, ease: 1.7, clear: 6.4 });
  const faces = (): NonNullable<typeof w.focus> => { const [x, y, z] = seat(at < MINE ? at : 7); return { at: new THREE.Vector3(x, y + 0.42, z), tall: 1.75, wide: 2.3, yaw: 180, pitch: 7, ease: 1000, clear: 2.1 }; };
  const show = (back: boolean): void => { s.set({ back }); rear.visible = back; w.focus = back ? faces() : { ...home(), ease: 1000 }; if (!back) g.later(0.1, () => { if (on && !s.get().back) w.focus = home(); }); };
  const lamps = p.def.lamps!; const full = lamps.map((l) => l.r ?? 3); const flick = { at: new THREE.Vector3(CX, 1.9, -1.9), col: '#000000', r: 5.6 };
  p.each((dt, t) => {
    // The room fades by turning down what everything is lit with. Anyone who sets the time of day meanwhile is noticed.
    const a = light.uAmbient.value; if (!a.equals(wasSet)) base.copy(a); dark += (goal - dark) * (1 - Math.exp(-dt * 1.5)); if (dark < 0.004 && goal === 0) dark = 0; want.copy(cast).multiplyScalar(0.62).addScalar(s.get().back ? 0.24 : 0.11); a.copy(base).lerp(want, dark * 0.9); wasSet.copy(a); (cloth.uniforms.glow!.value as THREE.Color).copy(cast).multiplyScalar(dark); lamps.forEach((l, i) => { l.r = full[i]! * (1 - dark * 0.92) + 0.01; }); w.stage.canvas.style.background = dark > 0.3 ? '#0d0816' : '';
    const q = on; if (!q) { cast.lerp(want.set('#000'), Math.min(1, dt * 2)); return; } const f = FILMS[q.id]!; if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) q.score.to(0); return; }
    // A slow device drops frames, never the tune: after a pause of more than a moment the film goes on where it was.
    const was = q.t; q.t = Math.min(f.secs, q.t + Math.min(dt, 0.25)); if (dt > 0.25) q.score.to(q.t); else q.score.tick(q.t); if (Math.floor(q.t * 24) !== q.drawn) { q.drawn = Math.floor(q.t * 24); drawFilm(ink, f, q.t); tex.needsUpdate = true; }
    let sum = 0; for (const c of f.shots) { sum += c.d; if (q.t < sum) { want.set(c.light); break; } } cast.lerp(want, Math.min(1, dt * 5)); flick.col = `#${want.copy(cast).multiplyScalar(0.92 + 0.08 * Math.sin(t * 11)).getHexString()}`;
    for (const [when, how] of f.feels) if (was < when && q.t >= when) feel(how); if (q.t >= f.secs && !q.done) end();
  });
  const crowd = (): Person[] => [...pals.map((f) => f.q), w.me];
  const feel = (how: Feel): void => { const all = crowd(); if (how === 'laugh') { all.forEach((q, i) => g.later(i * 0.12, () => pose(q, 'laugh', 2.2))); sfx.giggle(); g.later(0.3, () => sfx.giggle()); } else if (how === 'gasp') { all.forEach((q, i) => g.later(i * 0.05, () => { pose(q, 'cheer', 0.9); })); tone(300, 620, 0.22, 0.05, 'sine'); pals.slice(0, 1).forEach((f) => w.say(f.q, ['s-wow'], 1.4)); } else if (how === 'aww') { pals.slice(0, 2).forEach((f, i) => g.later(i * 0.4, () => w.say(f.q, ['heart'], 2))); tone(520, 390, 0.5, 0.04, 'sine'); tone(660, 494, 0.5, 0.03, 'sine', 0.05); const x = seat(at < MINE ? at : 7); fx.burst([x[0], x[1] + 0.9, x[2]], { n: 7, up: 0.8, out: 0.5, size: 0.06, secs: 1.6, fall: 0.1, cols: ['#ff8fb4', '#ffc2d6'] }); } else { all.forEach((q, i) => pose(q, i % 2 ? 'cheer' : 'wave', 3)); sfx.applause(); fx.burst([CX, 2.6, 0], { n: 40, up: 2.4, out: 2.2, size: 0.07 }); } };
  const start = (id: ShowId): void => { on?.score.stop(); night.film = id; const q = new ScorePlayer(FILMS[id]!.score, 0.9); q.warm(); on = { id, t: 0, wait: 2.6, cue: 0, drawn: -1, score: q, done: false }; music.on(false); goal = 1; wide = 0.98; sfx.whoosh(); rest(); if (!w.extraLamps.includes(flick)) w.extraLamps.push(flick); rear.visible = false; s.set({ phase: 'film', back: false, corn: night.snack?.left ?? null, film: id, got: null, seen: seen() }); g.begin(home()); w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => true };
    // While it is dark everybody moves up to sit beside her.
    g.later(1.6, () => { const row = Math.floor(at / 5) * 5; const near = [at - 1, at + 1, at + 2, at - 2, at - 5, at + 5].filter((k) => k >= 0 && k < MINE && k !== at && (Math.abs(k - at) > 2 || (k >= row && k < row + 5))); pals.forEach((f, i) => { const k = near[i]; if (k !== undefined) place(f, k); }); }); };
  const end = (): void => { const q = on!; q.done = true; q.score.loud(0, 0.8); const first = store.once(`film:${q.id}`); const got = thanks(first); store.earn(got.coins, got.stars); goal = 0.25; feel('clap'); show(true); g.later(2.6, () => { if (on !== q) return; q.score.stop(); goal = 0; wide = 0.16; show(false); s.set({ phase: 'end', got, seen: seen() }); sfx.star(); }); };
  const stop = (): void => { if (!on) return; on.score.stop(); on = null; g.calm(); goal = 0; wide = 0.16; rear.visible = false; g.end(); w.extraLamps.length = 0; music.on(store.get().music); rest(); for (const q of crowd()) q.doll.pose = q.sitting ? 'sit' : 'idle'; night.film = null; };
  const ctl: MovieGame = { s, picture: film, look: () => { sfx.tap(); show(!s.get().back); }, stop, next: (id) => { sfx.pop(); start(id); },
    munch: () => { const c = night.snack; if (!c || c.left <= 0) { const f = pals[0]; if (f) { w.say(f.q, ['t-popcorn', 'heart'], 1.6); pose(f.q, 'hold', 1.4); } g.later(0.3, () => { sfx.munch(); pose(w.me, 'hold', 1); const [x, y, z] = seat(at < MINE ? at : 7); fx.burst([x, y + 0.75, z - 0.1], { n: 5, up: 1.1, out: 0.4, size: 0.045, cols: FLAVORS[0]!.cols }); }); return; } night.snack = bite(c); sfx.munch(); pose(w.me, 'hold', 1.2); const [x, y, z] = seat(at < MINE ? at : 7); fx.burst([x, y + 0.75, z - 0.1], { n: 6, up: 1.1, out: 0.4, size: 0.045, cols: FLAVORS[c.flavor]!.cols }); s.set({ corn: night.snack.left }); carry(); if (night.snack.left <= 0) { night.snack = null; g.later(0.6, () => { carry(); s.set({ corn: null }); }); } } };
  p.leave(() => { stop(); w.stage.canvas.style.background = ''; lamps.forEach((l, i) => { l.r = full[i]!; }); });
  SEATS.forEach((act, k) => p.on(act, () => { if (taken(k)) { const f = pals.find((q) => q.k === k)!; const free = Array.from({ length: MINE }, (_, i) => i).find((i) => !taken(i) && i !== k && Math.abs(i - k) > 1) ?? 0; w.say(f.q, ['heart']); place(f, free); } at = k; const [x, y, z] = seat(k); sfx.pop(); w.me.sit([x, y, z - 0.03], 180); g.later(0.5, () => { if (!w.me.sitting) return; const id = night.film ?? upNext((i) => store.get().done.includes(`film:${i}`)); start(id); w.sheet('movie', ctl); }); }));

  // ---------- small things ----------
  let peek = 0; p.on('curtain', () => { ripple = 1; sfx.whoosh(); peek++; if (peek % 3) return; const cat = g.make([{ s: 'ball', d: [0.13, 0.11, 0.1], p: [0, 0, 0], c: '#3a2a44', n: 14 }, { s: 'cone', d: [0.05, 0.09], p: [-0.075, 0.18, 0], c: '#3a2a44', n: 6 }, { s: 'cone', d: [0.05, 0.09], p: [0.075, 0.18, 0], c: '#3a2a44', n: 6 }, { s: 'ball', d: [0.028, 0.034, 0.014], p: [-0.048, 0.1, 0.088], c: '#ffe27a', n: 8, g: 'glow' }, { s: 'ball', d: [0.028, 0.034, 0.014], p: [0.048, 0.1, 0.088], c: '#ffe27a', n: 8, g: 'glow' }, { s: 'ball', d: [0.014, 0.01, 0.01], p: [0, 0.075, 0.1], c: '#ff8fb4', n: 6 }, { s: 'flat', d: [0.13, 0.08, 0.02], p: [0, -0.05, 0.09], shape: 'bow', c: '#e8395f', n: 3 }]); cat.position.set(CX + SW / 2 - 0.35, 0.86, Z + 0.36); sfx.meow(); fx.jump(cat, 0.2); fx.secret('movie-cat', cat.position); g.later(2.6, () => { sfx.purr(); g.drop(cat); ripple = 0.6; }); });
  const bulbs = g.add(new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), g.keep(new THREE.MeshBasicMaterial()), 15)); const m = new THREE.Matrix4(); const c = new THREE.Color(); for (let i = 0; i < 15; i++) { bulbs.setMatrixAt(i, m.makeTranslation(CX - 3.15 + i * 0.45, 0.81, Z + 0.78)); bulbs.setColorAt(i, c.set('#ffd98a')); } let chase = 0;
  p.on('lights', () => { chase = 4; [0, 2, 4, 7, 9, 12].forEach((n, i) => tone(440 * 2 ** (n / 12), 440 * 2 ** (n / 12), 0.14, 0.05, 'triangle', i * 0.09)); }); p.each((dt, t) => { chase = Math.max(0, chase - dt); for (let i = 0; i < 15; i++) bulbs.setColorAt(i, chase > 0 ? c.setHSL(((i / 15 + t * 0.7) % 1), 0.95, 0.5 + 0.25 * Math.sin(t * 12 + i)) : c.set('#ffd98a').multiplyScalar(1 - dark * 0.8)); bulbs.instanceColor!.needsUpdate = true; });
  p.on('bow', () => { w.me.put([CX, -2.65], 0); chase = 5; w.me.act('dance', 3.4); sfx.applause(); fx.burst([CX, 1.6, -2.5], { n: 30, cols: ['#ff5a7e', '#ff8fb4', '#fff'] }); for (const f of pals) pose(f.q, 'cheer', 3); g.later(3.5, () => { w.me.act('wave', 1.5); if (pals[0]) w.say(pals[0].q, ['s-wow', 'heart']); }); });
};
export default code;
