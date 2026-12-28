import * as THREE from 'three';
import { music } from '../../../audio/music';
import type { ScorePlayer } from '../../../audio/score';
import { sfx } from '../../../audio/sfx';
import { SHOWS, thanks, type ShowId } from '../../../game/cinema';
import { someGuy } from '../../../game/guys';
import type { StopDef } from '../../../game/roads';
import type { TimeOfDay } from '../../../game/types';
import { store } from '../../../store';
import { bucket } from '../../../view/snack';
import type { Company } from '../along';
import type { Driving } from '../index';
import { props } from '../kit';
import { B, S } from '../../rides/kit';
import { Site } from './kit';

const SW = 9.6; const SH = 6; const SY = 1.9; const SZ = -9.6;
/** The drive-in movie: night falls, she parks before the big screen and one of the town's films is on. */
export function movie(d: Driving, c: Company, stop: StopDef): void {
  const site = new Site(d, c, stop, [140, -221]); const { w } = d;
  const pic = document.createElement('canvas'); pic.width = 640; pic.height = 400; const ink = pic.getContext('2d', { alpha: false })!; const tex = d.g.keep(new THREE.CanvasTexture(pic)); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const blank = (): void => { const q = ink.createRadialGradient(320, 200, 20, 320, 200, 380); q.addColorStop(0, '#fff6e2'); q.addColorStop(1, '#e8cfd8'); ink.fillStyle = q; ink.fillRect(0, 0, 640, 400); ink.fillStyle = '#ff6f9f'; ink.beginPath(); ink.moveTo(320, 262); ink.bezierCurveTo(250, 205, 268, 150, 320, 184); ink.bezierCurveTo(372, 150, 390, 205, 320, 262); ink.fill(); tex.needsUpdate = true; }; blank();
  const screen = d.g.add(new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), d.g.keep(new THREE.MeshBasicMaterial({ map: tex }))), site.root); screen.position.set(0, SY + SH / 2, SZ + 0.2);
  site.still((m) => {
    m.fade = 0; m.box(5, 0.05, 9, 0, 0, 8, '#a49cba', { kind: 'road' }).cyl(9.5, 9.5, 0.04, 0, 0, 0, '#d9c9b4', 28); m.box(SW + 0.8, SH + 0.8, 0.3, 0, SY - 0.4, SZ, '#54428f'); m.box(SW + 1.1, 0.35, 0.5, 0, SY + SH + 0.35, SZ, '#ff8fb8'); for (const x of [-3.6, 3.6]) m.box(0.4, SY - 0.35, 0.4, x, 0, SZ - 0.1, '#54428f').box(0.3, 7.4, 0.3, x, 0, SZ - 1, '#6b5aa8', { lean: 0.9 });
    for (let i = 0; i < 19; i++) m.ball(0.1, 0.1, 0.1, -SW / 2 - 0.3 + i * (SW + 0.6) / 18, SY + SH + 0.55, SZ + 0.28, ['#ffe2a0', '#ffb3d1', '#b8e8ff'][i % 3]!, 6, { kind: 'neon' }); m.stamp(props.hedge(5), -6.6, 0, SZ + 1.4).stamp(props.hedge(5), 6.6, 0, SZ + 1.4);
    // Strings of lights, little speaker posts and a popcorn cart.
    for (const s of [-1, 1]) { for (const z of [-7, 6]) m.cyl(0.08, 0.06, 3.6, s * 9.2, 0, z, '#fff6ec', 6); for (let i = 1; i < 15; i++) { const k = i / 15; m.ball(0.07, 0.07, 0.07, s * 9.2, 3.55 - Math.sin(k * Math.PI) * 0.9, -7 + k * 13, i % 2 ? '#ffe2a0' : '#ffc4dc', 5, { kind: 'neon' }); } } for (const x of [-1.9, 1.9]) m.cyl(0.05, 0.05, 1.05, x, 0, 3.4, '#8f8aa8', 6).box(0.3, 0.32, 0.2, x, 1.05, 3.4, '#ff8fb8').box(0.2, 0.2, 0.02, x, 1.11, 3.51, '#54428f');
    m.stamp(props.cart('#ff6f7f'), 7, 0, 5.2, -0.5).parts(bucket(), 7, 1.9, 5.2, 0, 4); m.box(2.6, 0.05, 1.9, 4.9, 0.03, 1.4, '#ff9fc0', { top: '#ffc4dc' }).box(2.6, 0.02, 0.24, 4.9, 0.08, 1.4, '#fff6ec').box(0.24, 0.02, 1.9, 4.9, 0.08, 1.4, '#fff6ec').box(0.5, 0.35, 0.4, 5.9, 0.08, 0.9, '#c98a5e');
  });
  // Two people on a blanket who love this place.
  const guy = someGuy(store.get().season); const crowd: { doll: { pose: string } }[] = []; site.person(guy.look, guy.outfit, [4.55, 0.02, 1.7], 200, (q) => crowd.push(q), 'sit'); site.person({ skin: 10, hair: 21, hairCol: 1, fringe: 0, eyeCol: 1 }, { dress: { id: 'party-dress', col: 0 }, shoes: { id: 'ankle-boots', col: 0 } }, [5.35, 0.02, 1.75], 196, (q) => crowd.push(q), 'sit');
  // ---------- fireflies ----------
  const F = 46; const pos = new Float32Array(F * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const flies = d.g.add(new THREE.Points(geo, d.g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, h: { value: 800 } }, vertexShader: 'uniform float t,h; varying float a; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); a=.35+.65*pow(.5+.5*sin(t*2.+position.x*7.),2.); gl_Position=projectionMatrix*p; gl_PointSize=h*.16*projectionMatrix[1][1]/gl_Position.w; }', fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; float g=exp(-d*d*9.)+.35*exp(-d*d*2.6)*(1.-d); if(d>1.) discard; gl_FragColor=vec4(vec3(1.,.93,.5)*g*a,g*a); }' }))), site.root) as THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>; flies.frustumCulled = false; flies.visible = false; flies.renderOrder = 5;
  // ---------- the show ----------
  let film: { id: ShowId; f: import('../../../films/kit').Film; draw: typeof import('../../../films/kit').drawFilm; score: ScorePlayer; t: number; wait: number; drawn: number; done: boolean } | null = null; const flick = { at: site.world(0, 2.6, -2.5), col: '#ffe6d0', r: 7.5 }; const tint = new THREE.Color('#ffe6d0'); const goal = new THREE.Color(); let faces = false; let was: TimeOfDay | null = null; let turn = 0; const corn: { o: THREE.Group; q: typeof w.me }[] = []; const rugs: THREE.Group[] = []; let wishes = 0; let busy = false;
  const view = (ease = 1.6): void => { const h = d.car.size[1]; if (faces) site.look({ at: [0, h * 0.66, d.s.z - site.o[1] - d.car.seats[0]!.p[2]], tall: site.tall ? 3.6 : 2.5, wide: 2.3, yaw: 180 - 20, pitch: 8, ease, clear: 5, fov: 34 }); else site.look({ at: [0, site.tall ? 3.9 : 2.9, -2], tall: site.tall ? 15 : 12, wide: 9.2, yaw: 0, pitch: site.tall ? 6 : 11, ease, fov: site.tall ? 48 : 36 }); };
  const stopFilm = (): void => { if (!film) return; film.score.stop(); film = null; w.extraLamps.length = 0; blank(); if (d.radio.n >= 0) music.on(true); };
  const cheer = (how: string): void => { const l = [...c.riders.map((r) => r.top), c.her]; const pics = how === 'laugh' ? ['laugh'] : how === 'aww' ? ['heart'] : how === 'clap' ? ['thumbs', 'heart'] : ['wow']; w.life.speak(l[Math.floor(Math.random() * l.length)]!, pics, 1.5); const pose = how === 'laugh' ? 'laugh' : 'cheer'; if (how === 'laugh' || how === 'clap') { site.free = true; c.act(pose, 1.5, true); } if (how === 'laugh') sfx.giggle(); for (const q of crowd) { q.doll.pose = pose; d.g.later(1.4, () => { q.doll.pose = 'sit'; }); } };
  const play = async (id: ShowId): Promise<void> => {
    if (busy) return; busy = true; const mine = ++turn; site.hud.hide(); sfx.pop(); const all = await Promise.all([import('../../../films'), import('../../../films/kit'), import('../../../audio/score')]).catch(() => null); busy = false; if (!all || mine !== turn || !site.on) { if (site.on) choose(); return; } const [{ FILMS }, { drawFilm }, { ScorePlayer: Player }] = all;
    stopFilm(); const f = FILMS[id]!; const score = new Player(f.score, 0.9); score.warm(); film = { id, f, draw: drawFilm, score, t: 0, wait: 1.4, drawn: -1, done: false }; music.on(false); w.extraLamps.push(flick); faces = false; view(); bar();
  };
  const bar = (): void => site.hud.show([{ pic: 't-popcorn', label: 'Popcorn', tap: munch }, { pic: 'eyes', label: 'Look', tap: () => { faces = !faces; sfx.whoosh(); view(2.6); }, lit: () => faces }, { pic: 'pt-reel', label: 'Movies', tap: () => { sfx.pop(); turn++; stopFilm(); faces = false; view(); choose(); } }], leave);
  const choose = (): void => site.hud.show(SHOWS.map((s) => ({ pic: s.pic, label: '', tap: () => void play(s.id) })), leave);
  const munch = (): void => { site.free = true; for (const k of corn) { k.q.doll.pose = 'eat'; const q = k.q; d.g.later(2.9, () => { if (q.doll.pose === 'eat') q.doll.pose = corn.some((x) => x.q === q) ? 'hold' : 'sit'; }); } sfx.munch(); d.g.later(0.35, () => sfx.munch()); if (Math.random() < 0.35) w.life.speak(c.her, ['yum'], 1.2); const p = c.her.clone(); p.y -= 0.35; d.g.fx.burst(p, { n: 5, up: 1.2, out: 0.5, secs: 0.6, cols: ['#fff3cf', '#ffe89a'] }); };
  const treats = (): void => { const l = [w.me, ...c.riders.map((r) => r.q)].slice(0, 3); for (const q of l) { const pop = Array.from({ length: 16 }, (_, i) => S(0.022, 0.02, 0.022, Math.sin(i * 2.4) * 0.03 * Math.sqrt(i % 7), 0.2 + (i % 3) * 0.012, Math.cos(i * 2.4) * 0.03 * Math.sqrt(i % 7), i % 3 ? '#fff3cf' : '#ffe08a', 5)); const o = d.g.make([...bucket().map((p) => p), ...pop], null); o.scale.setScalar(0.72); q.doll.give(o); q.doll.pose = 'hold'; corn.push({ o, q }); }
    for (const s of d.car.seats.filter((x) => x.who)) { const o = d.g.make([B(0.5, 0.07, 0.42, 0, 0, 0, '#ff9fc0', { r: 0.03 }), B(0.52, 0.075, 0.07, 0, 0, -0.1, '#fff6ec', { r: 0.02 }), B(0.52, 0.075, 0.07, 0, 0, 0.1, '#fff6ec', { r: 0.02 })], s.on); o.position.set(s.p[0], s.p[1] + 0.13, s.p[2] + 0.2); rugs.push(o); } };
  const tidy = (): void => { for (const k of corn) { k.q.doll.give(null); d.g.drop(k.o); k.q.doll.pose = 'sit'; } corn.length = 0; for (const r of rugs) d.g.drop(r); rugs.length = 0; site.free = false; };
  const leave = { pic: 'go-out', label: 'Drive on', tap: (): void => { if (busy) return; busy = true; turn++; sfx.pop(); void w.blink(() => { stopFilm(); tidy(); flies.visible = false; if (was) w.setTime(was); was = null; site.put(stop.at[0], stop.at[1], 0); d.s.v = 0; }).then(() => { busy = false; site.end([[stop.at[0] - site.o[0], stop.at[1] - site.o[1] + 0.4]]); }); } };
  d.p.leave(() => { film?.score.stop(); film = null; music.on(store.get().music); if (was) store.set({ time: was }); });
  site.enter = () => {
    if (busy) return; busy = true; site.begin(); site.touch({ down: () => false, drag: () => {}, up: () => {}, tap: (q: { x: number; y: number }) => { const sky = !faces && q.y < w.stage.canvas.clientHeight * 0.3; if (sky) { star(); if (++wishes === 3) d.g.fx.secret('car-star', c.her); } return true; } } as unknown as NonNullable<Driving['w']['grab']>);
    void w.blink(() => { was = store.get().time === 'night' ? null : store.get().time; if (was) w.setTime('night'); site.put(site.o[0], site.o[1] + 11, Math.PI); d.s.v = 2; faces = false; wishes = 0; flies.visible = true; view(1e7); }).then(() => { busy = false; w.life.bump('movie'); site.drive([[0, 6], [0, 2.6]], 3.6, () => { site.free = true; treats(); w.life.speak(c.her, ['t-popcorn', 'pt-reel', 'heart'], 2.2); sfx.sparkle(); choose(); }); });
  };
  if (import.meta.env.DEV) Object.assign(site, { skip: () => { if (film) film.t = Math.max(film.t, film.f.secs - 1); } });
  // A falling star, for whoever taps the sky.
  let fall = 0; const tail = d.g.add(new THREE.Mesh(new THREE.PlaneGeometry(5, 0.16), d.g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying vec2 u; void main(){ float a=pow(u.x,3.)*(1.-abs(u.y-.5)*2.)*k; gl_FragColor=vec4(vec3(1.,.96,.8)*a*1.6,a); }' }))), site.root) as THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; tail.visible = false; tail.rotation.z = -0.5; const star = (): void => { fall = 1; sfx.sparkle(); };
  d.also((dt, t) => {
    if (!site.on) return; if (was !== null || flies.visible) d.car.step(0, { v: 0, steer: 0, night: false }); if (site.free) for (const q of d.car.seats) if (q.who) q.who.doll.drive = null;
    if (flies.visible) { const m = flies.material.uniforms; m.t!.value = t; m.h!.value = w.stage.canvas.height; for (let i = 0; i < F; i++) { const r = 3.4 + (i * 1.37 % 5.6); const a = i * 2.399 + Math.sin(t * 0.13 + i) * 0.4; pos[i * 3] = Math.cos(a) * r + Math.sin(t * 0.7 + i * 1.3) * 0.5; pos[i * 3 + 1] = 0.5 + (i * 0.77 % 1.9) + Math.sin(t * 0.9 + i * 2.1) * 0.3; pos[i * 3 + 2] = 1 + Math.sin(a) * r * 0.9; } geo.attributes.position!.needsUpdate = true; }
    if (fall > 0) { fall -= dt * 1.1; const k = 1 - fall; tail.visible = fall > 0; tail.position.set(-5 + k * 9, 13.4 - k * 5, SZ - 6); tail.material.uniforms.k!.value = Math.sin(Math.max(0, fall) * Math.PI); }
    const q = film; if (!q) return; if (q.wait > 0) { q.wait -= dt; return; } const from = q.t; q.t = Math.min(q.f.secs, q.t + Math.min(dt, 0.25)); q.score.tick(q.t); const n = Math.floor(q.t * 24); if (n !== q.drawn) { q.drawn = n; goal.set(q.draw(ink, q.f, q.t).light); tex.needsUpdate = true; }
    tint.lerp(goal, Math.min(1, dt * 5)); flick.col = `#${tint.getHexString()}`; for (const [when, how] of q.f.feels) if (from < when && q.t >= when) cheer(how);
    if (q.t >= q.f.secs && !q.done) { q.done = true; const got = thanks(store.once(`film:${q.id}`)); store.earn(got.coins, got.stars); sfx.star(); sfx.applause(); cheer('clap'); d.g.later(3, () => { if (film !== q) return; stopFilm(); faces = false; view(); choose(); }); }
  });
}
