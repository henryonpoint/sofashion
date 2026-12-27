import * as THREE from 'three';
import { music } from '../audio/music';
import { ScorePlayer } from '../audio/score';
import { sfx, tone } from '../audio/sfx';
import { drawFilm, H, W, type Feel, type Film } from '../films/kit';
import { kit } from '../game/guys';
import type { Look } from '../game/look';
import { ART_COST, artItem, freeSlot, withPainting } from '../game/painting';
import type { Part } from '../game/types';
import { store } from '../store';
import { EH, EW, keepable } from '../view/easel';
import { world as light } from '../view/material';
import { paintingsFrom } from '../view/paintings';
import type { Pose } from '../view/poses';
import { sendHome } from '../world/deliver';
import hat from '../world/france/hat';
import loaf from '../world/france/loaf';
import { detail } from '../world/lod';
import type { Person } from '../world/person';
import { Ctl, Play } from '../world/play';
import type { PlaceCode } from '../world/world';

export const REELS: { film: Film; name: string }[] = [{ film: loaf, name: 'Stop that bread' }, { film: hat, name: 'The runaway hat' }];
/** What the light goes through: plain, or dyed as silent films were. */
export const TINTS = [['#f4f4f6', 'Silver'], ['#ffd27a', 'Gold'], ['#ff9fb4', 'Rose'], ['#8fc4f4', 'Blue']] as const;
export interface ReelState { film: number; tint: number; done: boolean; kept: 'no' | 'home' | 'box' | 'full' }
/** What the panel can do. `turn` moves the film by hand, one round is two seconds and a bit; `angle` is where the big wheel is. */
export interface ReelGame { s: Ctl<ReelState>; hold(v: boolean): void; turn(rad: number): void; angle(): number; far(): number; tint(n: number): void; play(n: number): void; keep(): void; cost(): number; stop(): void }
const CX = -0.15; const SW = 3.36; const SH = 2.1; const CY = 2; const Z = -3; const ROUND = 2.2; const SEATX = [-1.62, -0.88, -0.14, 0.6]; const ROWZ = [-0.15, 1.1]; const SEATS = ['seat-0', 'seat-1', 'seat-2', 'seat-3', 'seat-4', 'seat-5', 'seat-6', 'seat-7'];
const seat = (k: number): [number, number, number] => [SEATX[k % 4]!, 0.48, ROWZ[Math.floor(k / 4)]! - 0.04];

const code: PlaceCode = (w, p) => {
  paintingsFrom(() => store.get().paintings); const g = new Play(w, p); const { fx } = g; const props = p.built.props;
  // ---------- the screen: any colour is taken out, then the tint, the grain and the scratches of an old film go in ----------
  const film = document.createElement('canvas'); film.width = W; film.height = H; const ink = film.getContext('2d', { alpha: false })!; const tex = g.keep(new THREE.CanvasTexture(film)); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; const dye = new THREE.Color(TINTS[0][0]); const look = { map: { value: tex }, dye: { value: new THREE.Color(1, 1, 1) }, t: { value: 0 }, on: { value: 0 } };
  const mat = g.keep(new THREE.ShaderMaterial({ uniforms: look, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D map; uniform vec3 dye; uniform float t,on; varying vec2 v; float r(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); } void main(){ float f=floor(t*12.); vec2 q=v+vec2(0.,(r(vec2(f,1.))-.5)*.004*on); vec3 c=texture2D(map,q).rgb; float g=dot(c,vec3(.3,.59,.11)); g=clamp((g-.05)*1.08,0.,1.); g*=1.-.05*on*r(vec2(f,3.)); g+=(r(floor(v*vec2(320.,200.))+f)-.5)*.07*on; float s=r(vec2(f,7.)); g+=on*.22*step(.72,s)*(1.-smoothstep(0.,.0016,abs(v.x-r(vec2(f,9.))))); vec3 o=mix(dye*vec3(.1,.09,.12),mix(dye,vec3(1.),.35),g); gl_FragColor=vec4(pow(o,vec3(1.)),1.); }' }));
  const pic = g.add(new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), mat)); pic.position.set(CX, CY, Z + 0.03); const rest = (): void => { ink.fillStyle = '#d8d8de'; ink.fillRect(0, 0, W, H); tex.needsUpdate = true; }; rest();
  const cur = [props.get('cur0'), props.get('cur1')]; let open = 0.98; let to = 0.17; let ripple = 0; const draw = (k: number): void => { to = k; ripple = 1; sfx.whoosh(); };
  // ---------- posters ----------
  REELS.forEach(({ film: f }, i) => { const c = document.createElement('canvas'); c.width = 200; c.height = 280; const x = c.getContext('2d')!; f.poster(x, 0.6); grey(x, 200, 280); const m = g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.06), g.keep(new THREE.MeshBasicMaterial({ map: g.keep(new THREE.CanvasTexture(c)), color: '#e8d8c4' })))); m.rotation.y = Math.PI / 2; m.position.set(-3.6 + 0.056, 1.63, 0.1 + i * 1.2); });

  // ---------- people: a pianist, somebody with a tray of candy, two in the seats ----------
  const crowd: { q: Person; k: number }[] = []; let pianist: Person | null = null; let seller: Person | null = null; const pose = (q: Person, s: Pose, secs: number): void => { q.doll.pose = s; g.later(secs, () => { if (q.doll.pose === s) q.doll.pose = q === pianist ? 'work' : q.sitting ? 'sit' : 'idle'; }); };
  const put = (f: { q: Person; k: number }, k: number): void => { f.k = k; f.q.sit(seat(k), 180); }; const guest = (look: Partial<Look>, wear: string[], k: number): void => g.join(look, kit(wear), [seat(k)[0], seat(k)[2] - 0.5], 180, (q) => { const f = { q, k: k === at ? (k + 1) % 8 : k }; crowd.push(f); put(f, f.k); }); let at = -1;
  guest({ guy: 1, skin: 6, hair: 5, hairCol: 1, fringe: 3, lash: 0 }, ['breton-tee:0', 'wide-trousers:0', 'high-tops:1'], 1); guest({ skin: 3, hair: 1, hairCol: 4, fringe: 1, eyeCol: 2 }, ['slip-dress:0', 'sequin-beret:1', 'slingbacks:0'], 3);
  g.join({ guy: 1, skin: 11, hair: 0, hairCol: 1, beard: 2, fringe: 3, lash: 0 }, kit(['turtleneck:1', 'waistcoat:0', 'wide-trousers:1', 'chunky-loafers:0']), [-2.44, -1.55], 270, (q) => { pianist = q; q.sit([-2.44, 0.47, -1.55], 270); q.doll.pose = 'work'; });
  const TRAY: Part[] = [{ s: 'box', d: [0.44, 0.05, 0.26], p: [0, 0.72, 0.27], c: '#e8506e', r: 0.01 }, { s: 'box', d: [0.4, 0.02, 0.22], p: [0, 0.76, 0.27], c: '#fff3dc' }, { s: 'tube', d: [0.012], pts: [[-0.21, 0.76, 0.2], [-0.13, 1.06, 0.09], [0.13, 1.06, 0.09], [0.21, 0.76, 0.2]], c: '#e6b450', n: 6 }, ...[0, 1, 2, 3, 4, 5].map((i): Part => ({ s: 'cyl', d: [0.03, 0.09, 0.042], p: [-0.14 + (i % 3) * 0.14, 0.78, 0.22 + Math.floor(i / 3) * 0.1], c: ['#ff8fa8', '#8fd8c0', '#ffd06a'][i % 3]!, n: 9 })), ...[0, 1, 2, 3, 4, 5].map((i): Part => ({ s: 'ball', d: [0.036, 0.03, 0.036], p: [-0.14 + (i % 3) * 0.14, 0.88, 0.22 + Math.floor(i / 3) * 0.1], c: ['#fff6e2', '#ffc2d0', '#c9a0ff'][(i + 1) % 3]!, n: 8 }))];
  const tray = g.make(TRAY); tray.position.set(1.55, 0, -1.62); tray.visible = false; g.join({ skin: 8, hair: 8, hairCol: 1, eyeCol: 1 }, kit(['velvet-midi:1', 'ankle-boots:0']), [1.55, -1.62], 0, (q) => { seller = q; q.doll.pose = 'hold'; tray.visible = true; });
  let slow = 0; p.each(() => { if (slow++ % 20 === 0) for (const q of [pianist, seller, ...crowd.map((f) => f.q)]) if (q) detail(q.doll.group, false, 1.6); if (seller && seller.doll.pose === 'idle') seller.doll.pose = 'hold'; });

  // ---------- the show ----------
  const s = new Ctl<ReelState>({ film: 0, tint: 0, done: false, kept: 'no' }); let on: { n: number; t: number; wait: number; drawn: number; score: ScorePlayer; fed: boolean } | null = null; let held = false; let turned = 0; let rate = 1; let wheel = 0; let back = 0; let quietFor = 0; let laughs = 0; let still = 0;
  const lamps = p.def.lamps!; const full = lamps.map((l) => l.r ?? 3); const flick = { at: new THREE.Vector3(CX, 1.9, -1.7), col: '#000000', r: 5 }; let dark = 0; let goal = 0; const base = new THREE.Color(); const want = new THREE.Color(); const cast = new THREE.Color(); const was = new THREE.Color(-1, 0, 0); const HALL = new THREE.Color('#d8beb0');
  const focus = (): NonNullable<typeof w.focus> => ({ at: new THREE.Vector3(CX, 1.62, -2.4), tall: 3.25, wide: 3.75, pitch: 9, ease: 2, clear: at >= 4 ? 5 : 3.6 });
  const spin = (id: string, a: number): void => { const o = props.get(id); if (o) o.rotation.x = a; };
  p.each((dt, t) => {
    // Lamps down by turning down what everything is lit with; a new time of day is noticed and evened out: it is always evening in here.
    const a = light.uAmbient.value; if (!a.equals(was)) { base.copy(HALL); light.uNight.value = 1; } dark += (goal - dark) * (1 - Math.exp(-dt * 1.7)); want.copy(cast).multiplyScalar(0.5).addScalar(0.13); a.copy(base).lerp(want, dark * 0.88); was.copy(a); lamps.forEach((l, i) => { l.r = full[i]! * (1 - dark * 0.9) + 0.01; }); w.stage.canvas.style.background = 'linear-gradient(#24101f,#3a1a2c 62%)';
    open += (to - open) * (1 - Math.exp(-dt * 1.8)); ripple *= Math.exp(-dt * 1.3); cur.forEach((c, i) => { if (c) c.scale.set(open * (1 + Math.sin(t * 7 + i) * 0.03 * ripple), 1, 1 + ripple * 0.7 * Math.sin(t * 9 + i)); }); (look.dye.value as THREE.Color).lerp(dye, Math.min(1, dt * 4)); look.t.value = t; look.on.value = on ? 1 : 0;
    const q = on; if (!q) { cast.lerp(want.set('#000000'), Math.min(1, dt * 3)); return; } const f = REELS[q.n]!.film; if (q.wait > 0) { q.wait -= dt; turned = 0; if (q.wait > 0) return; q.score.to(q.t); }
    // By hand the film goes as fast as the wheel, either way. Let go, it finds its own pace again.
    const step = Math.min(dt, 0.25); let go: number; if (held) { go = THREE.MathUtils.clamp(turned / (Math.PI * 2) * ROUND, -0.8, 0.8); turned = 0; rate += (go / Math.max(step, 0.004) - rate) * 0.3; } else { rate += (1 - rate) * (1 - Math.exp(-dt * 3)); go = step * rate; } if (dt > 0.25) q.score.to(q.t);
    const from = q.t; q.t = THREE.MathUtils.clamp(q.t + go, 0, f.secs); const real = q.t - from; wheel += real / ROUND * Math.PI * 2; spin('reel0', wheel); spin('reel1', wheel * 1.35); spin('crank', wheel);
    if (real >= 0) q.score.tick(q.t); else { q.score.to(q.t); let n = 0; for (const o of q.score.notes) if (o.v > 0.4 && o.t < from && o.t >= q.t && n++ < 2) { const h = 440 * 2 ** ((o.n - 69) / 12); tone(h, h, 0.17, 0.045, 'triangle'); } }
    if (Math.floor(q.t * 24) !== q.drawn) { q.drawn = Math.floor(q.t * 24); drawFilm(ink, f, Math.min(q.t, f.secs - 0.75)); tex.needsUpdate = true; } let sum = 0; for (const c of f.shots) { sum += c.d; if (q.t < sum) { want.set(c.light); break; } } cast.lerp(want.multiply(dye), Math.min(1, dt * 5)); flick.col = `#${want.copy(cast).multiplyScalar(0.9 + 0.1 * Math.sin(t * 11)).getHexString()}`;
    for (const [when, how] of f.feels) if (from < when && q.t >= when) feel(how);
    // Backwards everybody walks the wrong way, and that is the best joke of all.
    laughs -= dt; if (real < 0) { back -= real; quietFor = 0; if (back > 2 && laughs <= 0) { laughs = 4.5; feel('laugh'); } if (back > 14 && !store.get().done.includes('secret:cinema-back')) fx.secret('cinema-back', [CX, 2.2, -1.6]); } else if ((quietFor += dt) > 3) back = 0;
    if (q.t >= f.secs - 0.02) { still += dt; if (!q.fed) { q.fed = true; const first = store.once(`fr:film:${f.id}`); store.earn(first ? 12 : 5, first ? 1 : 0); sfx.star(); g.later(0.8, () => feel('clap')); s.set({ done: true }); } if (still > 2.2) { goal = 0.3; to = 0.55; } } else { if (still > 2.2) { goal = 1; to = 0.17; } still = 0; }
  });
  const all = (): Person[] => [...crowd.map((f) => f.q), ...(pianist ? [pianist] : []), w.me];
  const feel = (how: Feel): void => { const l = all(); if (how === 'laugh') { l.forEach((q, i) => g.later(i * 0.13, () => pose(q, 'laugh', 2))); sfx.giggle(); } else if (how === 'gasp') { l.forEach((q, i) => g.later(i * 0.05, () => pose(q, 'cheer', 0.9))); tone(300, 620, 0.22, 0.05, 'sine'); } else if (how === 'aww') { crowd.forEach((f, i) => g.later(i * 0.4, () => w.say(f.q, ['heart'], 2))); tone(520, 390, 0.5, 0.04, 'sine'); } else { l.forEach((q, i) => pose(q, i % 2 ? 'cheer' : 'wave', 2.6)); sfx.applause(); fx.burst([CX, 2.4, -0.4], { n: 34, up: 2, out: 1.8, size: 0.06 }); } };
  const start = (n: number): void => { on?.score.stop(); const q = new ScorePlayer(REELS[n]!.film.score, 1.2); q.warm(); on = { n, t: 0, wait: 1.8, drawn: -1, score: q, fed: false }; back = 0; still = 0; rate = 1; turned = 0; music.on(false); goal = 1; draw(0.17); rest(); if (!w.extraLamps.includes(flick)) w.extraLamps.push(flick); s.set({ film: n, done: false, kept: 'no' }); };
  const open2 = (n: number): void => { g.begin(focus()); w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => true }; start(n); w.sheet('fr-cinema', ctl); };
  const slotted = (): number => freeSlot(store.get().paintings);
  const ctl: ReelGame = {
    s, hold: (v) => { held = v; turned = 0; }, turn: (r) => { turned += r; }, angle: () => wheel, far: () => (on ? on.t / REELS[on.n]!.film.secs : 0), tint: (n) => { dye.set(TINTS[n]![0]); s.set({ tint: n }); sfx.tap(); }, play: (n) => { sfx.pop(); start(n); }, cost: () => (store.get().free || !store.get().done.includes('fr:still') ? 0 : ART_COST),
    // One picture of the film, printed and hung at home.
    keep: () => {
      const q = on; if (!q || q.wait > 0) return; const c = ctl.cost(); if (store.get().coins < c) { sfx.nope(); return; } const slot = slotted(); if (slot < 0) { sfx.nope(); s.set({ kept: 'full' }); return; } const cv = document.createElement('canvas'); cv.width = EW; cv.height = EH; const x = cv.getContext('2d', { willReadFrequently: true })!; x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, EW, EH); x.drawImage(film, (W - 310) / 2, 6, 310, 388, 0, 0, EW, EH); grey(x, EW, EH, dye);
      const pic2 = keepable(cv); if (!pic2) { sfx.nope(); return; } if (c) store.set({ coins: store.get().coins - c }); store.once('fr:still'); store.set({ paintings: withPainting(store.get().paintings, slot, pic2) }); sfx.camera(); fx.burst([CX, 2, -2.4], { n: 18, up: 1.2, out: 1.5, cols: ['#ffffff', TINTS[s.get().tint]![0]] }); s.set({ kept: 'home' }); void sendHome(artItem(slot), 3).then((ok) => { s.set({ kept: ok ? 'home' : 'box' }); }); g.later(2.6, () => s.set({ kept: 'no' }));
    },
    stop: () => { if (!on) return; on.score.stop(); on = null; held = false; g.calm(); goal = 0; to = 0.17; g.end(); w.extraLamps.length = 0; music.on(store.get().music); rest(); for (const q of all()) q.doll.pose = q === pianist ? 'work' : q.sitting ? 'sit' : 'idle'; },
  };
  p.leave(() => { ctl.stop(); lamps.forEach((l, i) => { l.r = full[i]!; }); });
  const next = (): number => { const i = REELS.findIndex((r) => !store.get().done.includes(`fr:film:${r.film.id}`)); return i < 0 ? (s.get().film + 1) % REELS.length : i; };
  SEATS.forEach((act, k) => p.on(act, () => { const f = crowd.find((q) => q.k === k); if (f) { const free = [0, 1, 2, 3, 4, 5, 6, 7].find((i) => i !== k && !crowd.some((q) => q.k === i)) ?? 0; w.say(f.q, ['heart']); put(f, free); } at = k; sfx.pop(); w.me.sit(seat(k), 180); g.later(0.5, () => { if (w.me.sitting && !on) open2(next()); }); }));
  p.on('crank', () => { at = 7; w.me.doll.pose = 'work'; open2(next()); });

  // ---------- small things ----------
  p.on('poster0', () => { sfx.sparkle(); w.say(w.me, ['f-cinema', 'heart']); at = 7; g.later(0.7, () => { if (!on) open2(0); }); }); p.on('poster1', () => { sfx.sparkle(); w.say(w.me, ['f-cinema', 'heart']); at = 7; g.later(0.7, () => { if (!on) open2(1); }); });
  const CONE: Part[] = [{ s: 'cone', d: [0.045, 0.13], p: [0, 0.03, 0], e: [180, 0, 0], c: '#ff8fa8', n: 12 }, ...[[0, 0.06, 0, '#fff6e2'], [0.025, 0.05, 0.015, '#8fd8c0'], [-0.025, 0.05, 0.01, '#ffd06a'], [0, 0.05, -0.025, '#c9a0ff']].map((q): Part => ({ s: 'ball', d: [0.022, 0.019, 0.022], p: [q[0] as number, q[1] as number, q[2] as number], c: q[3] as string, n: 8 }))];
  p.on('sweets', () => { if (seller) { seller.act('wave', 1.2); w.say(seller, ['fq-candy', 'heart']); } fx.hold({ parts: CONE }, 12); sfx.pop(); g.later(0.9, () => { sfx.munch(); w.say(w.me, ['heart']); }); });
  const RAG = [[0, 4, 7, 12, 9, 7], [12, 7, 9, 4, 7, 0], [7, 6, 7, 4, 2, 0], [0, 2, 4, 7, 9, 12]]; let rag = 0; p.on('piano', () => { const l = RAG[rag++ % 4]!; l.forEach((n, i) => { const h = 523.25 * 2 ** (n / 12); tone(h, h, 0.22, 0.06, 'triangle', i * 0.13); }); tone(130.8, 130.8, 0.5, 0.06, 'triangle'); if (pianist) { w.say(pianist, ['music', 'heart']); } fx.burst([-3, 1.4, -1.5], { n: 6, up: 0.9, out: 0.5, fall: -0.2, secs: 1.5, cols: ['#ffd98a', '#8fd8c0', '#ff8fa8'] }); });
  p.on('tins', () => { fx.jump(props.get('tins'), 0.12); sfx.shake(); }); p.on('bell', () => { fx.jump(props.get('bell'), 0.05); sfx.ding(); if (!on) { const v = goal < 0.2 ? 0.5 : 0; goal = v; } }); p.on('curtain', () => draw(to > 0.5 ? 0.17 : 0.99));
};
export default code;
/** Take the colour out of a picture, and put a dye in. */
function grey(x: CanvasRenderingContext2D, w: number, h: number, dye?: THREE.Color): void { const d = x.getImageData(0, 0, w, h); const a = d.data; const q = dye ? dye.clone().convertLinearToSRGB() : null; const c = q ? [q.r, q.g, q.b] : [1, 1, 1]; for (let i = 0; i < a.length; i += 4) { const g = a[i]! * 0.3 + a[i + 1]! * 0.59 + a[i + 2]! * 0.11; for (let k = 0; k < 3; k++) a[i + k] = g * (c[k]! * 0.65 + 0.35); } x.putImageData(d, 0, 0); }
