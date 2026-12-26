import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { surprise, THEMES } from '../game/closet';
import { someGuy } from '../game/guys';
import { palettes, randomLook, START, type Look } from '../game/look';
import { CLOTHES, garment, type Outfit } from '../game/outfit';
import { newPlan, score, SHOW_TUNES, type Plan } from '../game/runway';
import { LIGHTS } from '../game/shoot';
import type { Part, Spot2 } from '../game/types';
import { store } from '../store';
import type { Mini, ShowCtl, ShowView } from '../ui/sheets/runway';
import type { StyleCtl } from '../ui/sheets/style';
import { Puffs } from '../view/bits';
import { setLight } from '../view/material';
import { Fx } from '../world/fx';
import { Person } from '../world/person';
import type { PlaceCode } from '../world/world';
import { Bits, Ctl } from '../world/xcity';

const RUG: Spot2[] = [[2.42, -1.5], [3.25, -1.6], [4.08, -1.5]]; const WING: Spot2 = [1.77, -2.86]; const SIDE: Spot2 = [-2.4, 2.1]; const DOOR: Spot2 = [4.7, -2.85];
const box = (w: number, h: number, x: number, y: number, z: number, c: string, g?: string): Part => ({ s: 'box', d: [w, h, 0.02], p: [x, y, z], c, r: 0, ...(g ? { g } : {}) }) as Part;
const flat = (s: string, w: number, h: number, x: number, y: number, z: number, c: string, e?: number, g?: string): Part => ({ s: 'flat', d: [w, h, 0.02], shape: s, p: [x, y, z], c, n: 2, ...(e ? { e: [0, 0, e] } : {}), ...(g ? { g } : {}) }) as Part;
/** The five pictures behind the runway: hearts, a city at sunset, night sky, a garden, a rainbow. The middle of the stage floor is the origin. */
function backdrop(k: number): Part[] {
  const p: Part[] = [box(3.1, 2.85, 0, 0, 0, ['#ff9dc0', '#ff9d6e', '#2f3a78', '#cfeee0', '#fff0c9'][k]!)];
  if (k === 0) for (let i = 0; i < 17; i++) p.push(flat('heart', 0.3 + (i % 3) * 0.13, 0.3 + (i % 3) * 0.13, -1.25 + (i % 5) * 0.62 + (Math.floor(i / 5) % 2) * 0.12, 0.35 + Math.floor(i / 5) * 0.66 + (i % 2) * 0.12, 0.03, ['#ffffff', '#e0487f', '#ffd3e4'][i % 3]!, (i % 5) * 8 - 16));
  if (k === 1) { p.push(box(3.1, 0.8, 0, 2.05, 0.01, '#8f6fc4'), box(3.1, 0.5, 0, 1.6, 0.012, '#d97f9a'), { s: 'cyl', d: [0.72, 0.03], p: [0, 1.25, 0.03], c: '#ffe08a', n: 34, e: [90, 0, 0], g: 'glow' } as Part); [1.1, 0.75, 1.5, 0.95, 0.6, 1.25, 0.85, 1.6, 1.0].forEach((h, i) => { const x = -1.38 + i * 0.345; p.push(box(0.35, h, x, 0, 0.05 + (i % 2) * 0.012, i % 2 ? '#4a3b6e' : '#5d4a86')); for (let y = 0.2; y < h - 0.15; y += 0.24) for (const s of [-0.08, 0.08]) if ((i * 7 + Math.round(y * 9) + (s > 0 ? 1 : 0)) % 3) p.push(box(0.07, 0.1, x + s, y, 0.075, '#ffe08a', 'glow')); }); }
  if (k === 2) { p.push({ ...flat('moon', 0.95, 0.95, 0.75, 1.95, 0.04, '#ffe08a', 0, 'glow'), n: 12 }); for (let i = 0; i < 26; i++) { const s = 0.08 + (i % 4) * 0.05; p.push(flat('star', s, s, Math.sin(i * 12.99) * 1.42, 0.2 + ((i * 0.618) % 1) * 2.4, 0.03, i % 3 ? '#ffffff' : '#ffd45e', i * 20, 'glow')); } p.push(flat('cloud', 1.1, 0.5, -0.9, 0.5, 0.05, '#5a68b0'), flat('cloud', 1.3, 0.5, 0.8, 0.35, 0.05, '#4a5798')); }
  if (k === 3) { for (const [x, h, c] of [[-0.9, 0.9, '#a5d9b4'], [0.9, 1.1, '#a5d9b4'], [0, 0.7, '#7fc49a']] as const) p.push({ ...flat('half', 2.2, h * 1.4, x > 0.5 ? 0.45 : x < -0.5 ? -0.45 : 0, 0.02, 0.03 + (x ? 0 : 0.015), c), n: 14 }); for (let i = 0; i < 11; i++) { const x = -1.32 + i * 0.264; const y = 0.75 + ((i * 0.618) % 1) * 1.4; p.push(box(0.03, y, x, 0, 0.065, '#4f9a6a'), flat('flower', 0.42, 0.42, x, y, 0.08, ['#ff8fb8', '#ffffff', '#ffc62e', '#b48cf0'][i % 4]!, i * 13), flat('heart', 0.12, 0.12, x, y, 0.1, i % 4 === 2 ? '#ff8fb8' : '#ffd45e')); } }
  if (k === 4) ['#f0626c', '#ffb04d', '#ffe05e', '#6fc2a4', '#6f9fe0', '#fff0c9'].forEach((c, i) => p.push({ ...flat('half', 2.95 - i * 0.42, (2.95 - i * 0.42) * 1.5, 0, 0.02, 0.03 + i * 0.012, c), n: 16 })), p.push(flat('cloud', 0.9, 0.45, -1.05, 0.28, 0.12, '#ffffff'), flat('cloud', 0.9, 0.45, 1.05, 0.28, 0.12, '#ffffff'));
  return p;
}
const CLOTH = ['#d9775a', '#8fb8a0', '#7f8fd0', '#ffd45e', '#f078a8', '#4a6fa8', '#fff0c9', '#b06ad0'];

const code: PlaceCode = async (w, p) => {
  let gone = false; const fx = new Fx(w, p); const bits = new Bits(p); const puffs = new Puffs(); w.scene.add(puffs.group); const jobs: { left: number; all: number; f: ((k: number) => void) | null; end: () => void }[] = [];
  const play = (secs: number, f: ((k: number) => void) | null = null): Promise<void> => new Promise((end) => { jobs.push({ left: secs, all: secs, f, end }); });
  p.each((dt) => { puffs.update(dt); for (const j of [...jobs]) { j.left -= dt; j.f?.(Math.min(1, 1 - j.left / j.all)); if (j.left <= 0) { jobs.splice(jobs.indexOf(j), 1); j.end(); } } });
  p.ground((x, z) => (Math.abs(x) < 0.83 && z > -2.6 && z < 2.25) || (Math.abs(x) < 2.1 && z < -2.44) ? 0.17 : 0);

  /* ---------- Small things that answer ---------- */
  // The dress on the form is cut from whichever roll she takes.
  let cloth = 0; let dress: THREE.Group | null = null;
  const sew = (): void => { bits.drop(dress); const c = CLOTH[cloth % CLOTH.length]!; dress = bits.make([{ s: 'lathe', d: [16], p: [0, 0, 0], c, pts: [[0.33, 0.42], [0.3, 0.5], [0.24, 0.72], [0.17, 0.95], [0.12, 1.06], [0.13, 1.1], [0.162, 1.24], [0.15, 1.33], [0.02, 1.4]] }, { s: 'torus', d: [0.125, 0.016], p: [0, 1.06, 0], c: '#fffaf0', n: 14, e: [90, 0, 0] }, { s: 'flat', d: [0.16, 0.12, 0.03], shape: 'bow', p: [0.02, 1.07, 0.135], c: '#fffaf0', n: 2 }, ...Array.from({ length: 9 }, (_, i) => ({ s: 'ball', d: [0.028, 0.028, 0.028], p: [Math.sin(i * 0.698) * 0.325, 0.42, Math.cos(i * 0.698) * 0.325], c: '#fffaf0', n: 6 }))] as Part[], p.built.root, [-2.72, 0, -1.95]); }; sew();
  const newCloth = (): void => { cloth++; sfx.snip(); bits.later(0.25, () => { sew(); bits.pop(dress!); sfx.pop(); fx.burst([-2.72, 1.1, -1.75], { n: 12, cols: [CLOTH[cloth % CLOTH.length]!, '#fffaf0'], out: 0.8 }); }); };
  p.on('form', newCloth); p.on('rolls', () => { fx.jump(p.built.props.get('rolls'), 0.05); sfx.shuffle(); newCloth(); });
  p.on('spools', () => { fx.jump(p.built.props.get('spools'), 0.08); for (let i = 0; i < 6; i++) bits.later(i * 0.09, () => { sfx.tap(); fx.burst([-5 + i * 0.38, 1.9, -3.4], { n: 4, cols: ['#e5484d', '#ffc62e', '#3f9f86', '#4fa3dc', '#b06ad0'], up: 1.2, out: 0.4 }); }); });
  p.on('jar', () => { fx.jump(p.built.props.get('jar'), 0.2); sfx.shuffle(); fx.burst([-3.4, 0.8, 1.55], { n: 26, up: 2.6, out: 0.9, size: 0.05, cols: ['#e5484d', '#ffc62e', '#3f9f86', '#4fa3dc', '#f078a8'] }); });
  p.on('sew', () => { fx.jump(p.built.props.get('machine'), 0.08); sfx.dryer(); w.busy = true; void play(0.6).then(() => { if (!gone) w.sheet('design', { slot: 'dress' }); }); });
  p.on('rail', () => w.sheet('wardrobe'));
  p.on('twirl', () => { sfx.sparkle(); w.busy = true; const from = w.me.ry; void play(1.2, (k) => { w.me.ry = from + k * k * (3 - 2 * k) * Math.PI * 4; }).then(() => { w.busy = false; w.me.faceAngle(-30); w.me.act('model', 1.8); puffs.add('star', w.me.x, 1.5, w.me.z + 0.1, 8, 0.1); }); });
  let song = -1; p.on('radio', () => { song = song === 3 ? -1 : song + 1; music.tune(song < 0 ? null : SHOW_TUNES[song]!); sfx.tap(); const r = p.built.props.get('radio'); fx.jump(r, 0.15); if (song >= 0) w.say(new THREE.Vector3(4.95, 1.05, 1.0), ['music'], 1.6); });
  // Pull the red thread and a line of little dresses drops from the beam.
  let line: THREE.Group | null = null; let sway = 0; p.each((dt) => { if (line) { sway += dt; line.rotation.x = Math.sin(sway * 1.6) * 0.06 + Math.exp(-sway * 1.4) * Math.sin(sway * 9) * 0.4; } });
  p.on('thread', () => { const t = p.built.props.get('thread'); fx.jump(t, 0.25); sfx.zip(); if (line) { line = bits.drop(line); return; } sway = 0; line = bits.make(Array.from({ length: 9 }, (_, i): Part[] => { const x = -5 + i * 0.36; const c = CLOTH[i % CLOTH.length]!; return [{ s: 'cone', d: [0.13, 0.26], p: [x, -0.42, 0], c, n: 8 } as Part, { s: 'box', d: [0.11, 0.12, 0.05], p: [x, -0.24, 0], c, r: 0 } as Part, { s: 'box', d: [0.36, 0.01, 0.01], p: [x, -0.1, 0], c: '#e5484d', r: 0 } as Part]; }).flat(), p.built.root, [0, 2.75, -2.75]); fx.secret('atelier-thread', [-2.55, 1.8, -2.4]); });

  /* ---------- Who is here: two women who model, and the tailor, who walks too ---------- */
  const season = store.get().season; const guy = someGuy(season); const looks: Look[] = [{ ...randomLook(START), skin: 9, hair: 11, hairCol: 1, mouth: 0 }, { ...randomLook(START), skin: 2, hair: 8, hairCol: 5, mouth: 0 }, guy.look]; const wears: Outfit[] = [surprise(CLOTHES.filter((g) => !g.warm && !g.beach), { season }), surprise(CLOTHES.filter((g) => !g.warm && !g.beach), { season }), guy.outfit]; const ready = [false, false, false];
  const crew: Person[] = []; const crowd: Person[] = [];
  const add = async (look: Look, o: Outfit, at: Spot2, face: number): Promise<Person | null> => { const q = await Person.sure(look, o); if (gone) { q.doll.dispose(); return null; } q.doll.group.traverse((m) => { m.castShadow = false; }); q.put(at, face); w.add(q); return q; };
  const home = (i: number): void => { const q = crew[i]; if (!q) return; q.doll.group.visible = true; q.pace = 2.65; if (i === 2) q.put([-2.4, -0.95], 5); else q.put(RUG[i]!, i ? -12 : 14); };

  /* ---------- The show ---------- */
  let plan: Plan = newPlan(null); let state: 'off' | 'plan' | 'live' = 'off'; let dressing = false; let stop = false; const lamps = w.extraLamps; let mine: { at: THREE.Vector3; col: string; r: number }[] = [];
  const mini = (i: number): Mini => { const o = wears[i]!; const col = (s: keyof Outfit): string => { const x = o[s]; return (x && garment.get(x.id)?.cols[x.col]?.[0]) || '#e8dcc8'; }; const l = looks[i]!; return { skin: palettes.skin[l.skin]!, hair: palettes.hair[l.hairCol] ?? '#5a3a2a', top: o.dress ? col('dress') : o.coat ? col('coat') : col('top'), low: col('bottom'), dress: !!o.dress, guy: !!l.guy, ready: ready[i]! }; };
  const view = new Ctl<ShowView>({ on: 'plan', plan, minis: [0, 1, 2].map(mini), left: 3 });
  let back: THREE.Group | null = null; const hang = (pop = false): void => { bits.drop(back); back = bits.make(backdrop(plan.back), p.built.root, [0, 0.17, -3.12]); if (pop) bits.pop(back); }; hang();
  // Three beams of light from the beams, in the color she picked.
  const cone = new THREE.CylinderGeometry(0.07, 0.75, 3.6, 24, 1, true); cone.translate(0, -1.8, 0); const beamMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.055, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); const disc = new THREE.CircleGeometry(0.8, 28); disc.rotateX(-Math.PI / 2); const discMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false });
  const beams = [-1.5, 0, 1.5].map((x) => { const m = new THREE.Mesh(cone, beamMat); m.position.set(x, 3.95, -1.2); m.visible = false; m.renderOrder = 5; w.scene.add(m); return m; }); const pool = new THREE.Mesh(disc, discMat); pool.position.set(0, 0.2, 0); pool.visible = false; pool.renderOrder = 4; w.scene.add(pool);
  const spot = new THREE.Vector3(0, 0.2, -0.6); let star: Person | null = null; let clock = 0; const down = new THREE.Vector3(0, -1, 0); const dir = new THREE.Vector3();
  const shine = (on: boolean): void => { for (const m of [...beams, pool]) m.visible = on; for (const l of mine) { const i = lamps.indexOf(l); if (i >= 0) lamps.splice(i, 1); } mine = []; if (!on) { w.setTime(store.get().time); return; } setLight('night', true); const c = LIGHTS[plan.light]!.c; beamMat.color.set(c); discMat.color.set(c); mine = [{ at: new THREE.Vector3(0, 2.2, -0.4), col: c, r: 3.6 }, { at: new THREE.Vector3(0, 2.2, 1.6), col: c, r: 3.2 }]; lamps.push(...mine); };
  p.each((dt) => {
    if (state === 'off') return; clock += dt; if (star) spot.lerp(dir.set(star.x, 0.2, star.z), 1 - Math.exp(-dt * 6)); else spot.set(Math.sin(clock * 0.7) * 0.25, 0.2, -0.4 + Math.sin(clock * 0.5) * 1.2); pool.position.copy(spot).setY(0.19);
    beams.forEach((m, i) => { dir.copy(spot).sub(m.position); dir.x += i === 1 ? 0 : Math.sin(clock * 1.3 + i) * 0.25; m.scale.y = dir.length() / 3.6; m.quaternion.setFromUnitVectors(down, dir.normalize()); });
    if (star && state === 'live') w.focus = { at: new THREE.Vector3(star.x * 0.4, 1.12, star.z * 0.86 - 0.1), tall: 3.1, wide: 2.3, pitch: 9, clear: 3.4, ease: 6 };
  });
  p.leave(() => { gone = true; view.set({ on: 'over' }); music.tune(null); puffs.dispose(); for (const m of [...beams, pool]) m.removeFromParent(); for (const o of [cone, disc, beamMat, discMat]) o.dispose(); for (const l of mine) { const i = lamps.indexOf(l); if (i >= 0) lamps.splice(i, 1); } w.hidePins(false); });

  const look = (): void => { w.focus = { at: new THREE.Vector3(0, 1.72, -1.9), tall: 3.9, wide: 3.6, pitch: 9, clear: 5 }; };
  const tune = (): void => music.tune(SHOW_TUNES[plan.tune]!);
  const open = (): void => { state = 'plan'; dressing = false; view.set({ on: 'plan', left: 3 }); look(); shine(true); w.sheet('runway', ctl); };
  const end = (): void => { state = 'off'; star = null; shine(false); w.focus = null; w.busy = false; w.hidePins(false); music.tune(song < 0 ? null : SHOW_TUNES[song]!); crew.forEach((_, i) => home(i)); w.me.put(SIDE, 160); };
  /** The room has to be the size of its crowd: two people come up the stairs and take a seat. */
  const invite = (): void => {
    if (crowd.length || gone) return; crowd.length = 0; const g = someGuy(season); void add({ ...randomLook(START), skin: 5, hair: 5, hairCol: 3, mouth: 1 }, surprise(CLOTHES, { season, style: 'chic' }), DOOR, 0).then((q) => { if (q) { q.sit([-1.42, 0.62, -0.55], 90); crowd.push(q); } }); void add(g.look, g.outfit, DOOR, 0).then((q) => { if (q) { q.sit([1.42, 0.62, 0.25], -90); crowd.push(q); } });
  };
  const leave = (): void => { if (state !== 'off' || dressing) return; for (const q of crowd.splice(0)) { q.stand(); q.put([q.x + Math.sign(q.x) * 0.75, q.z], 0); q.go(p.grid, DOOR, () => { if (!gone && p.people.includes(q)) w.remove(q); }); } };
  const clap = (n = 1): void => { sfx.applause(); for (const q of crowd) for (let i = 0; i < n; i++) puffs.add('heart', q.x, 1.7, q.z, 2, 0.12); };
  const flash = (): void => { sfx.camera(); const s = star ?? w.me; const a = Math.random() * 6; puffs.add('star', s.x + Math.sin(a) * 0.55, 1.35 + Math.cos(a) * 0.35, s.z + 0.3, 3, 0.2, ['#ffffff', '#fff3b0']); const m = beamMat; m.opacity = 0.16; void play(0.35, (k) => { m.opacity = 0.16 - k * 0.105; }); };
  const petals = (): void => { sfx.whoosh(); const s = star ?? w.me; fx.burst([s.x, 2.1, s.z + 0.15], { n: 22, up: 0.8, out: 1.1, fall: 1.6, secs: 2, cols: ['#ff9dc0', '#ffd3e4', '#ffffff', '#f6b9ae'] }); };
  /** A straight walk, with nobody finding a way around anything. */
  const stride = async (q: Person, to: Spot2, pace = 1.45): Promise<void> => { const [x, z] = [q.x, q.z]; const d = Math.hypot(to[0] - x, to[1] - z); const a = Math.atan2(to[0] - x, to[1] - z) * 180 / Math.PI; q.pace = pace; q.stand(); await play(Math.max(0.05, stop ? 0.05 : d / pace), (k) => { q.x = x + (to[0] - x) * k; q.z = z + (to[1] - z) * k; q.faceAngle(a); q.doll.pose = 'walk'; }); q.doll.pose = 'idle'; };
  const stage = async (q: Person): Promise<void> => { q.doll.group.visible = true; q.put(WING, -90); star = q; sfx.whoosh(); await stride(q, [0, -2.82], 1.7); q.faceAngle(0); await wait(0.35); await stride(q, [0, 1.6]); q.faceAngle(0); };
  const wait = (t: number): Promise<void> => play(stop ? 0.02 : t); const off = async (q: Person): Promise<void> => { await stride(q, [0, -2.82], 2.1); await stride(q, WING, 2.1); q.doll.group.visible = false; };
  let strike: ((k: 'model' | 'wave' | 'dance' | 'cheer' | 'laugh') => void) | null = null;
  async function show(): Promise<void> {
    state = 'live'; stop = false; const t = THEMES[plan.theme]!; const s = score(wears, t); tune(); view.set({ on: 'live', left: 3 }); w.me.put(SIDE, 130); crew.forEach((q) => { q.doll.group.visible = false; q.put(WING, -90); }); clap(); const over = (): boolean => gone || stop;
    for (let i = 0; i < crew.length && !over(); i++) {
      const q = crew[i]!; await stage(q); if (over()) break; for (const pose of (['model', 'cheer'] as const).slice(0, 2)) { q.act(i === 2 && pose === 'model' ? 'wave' : i === 1 && pose === 'cheer' ? 'dance' : pose, 1.25); flash(); await wait(0.55); if (Math.random() < 0.6) flash(); await wait(0.75); if (over()) break; }
      if (over()) break; const from = q.ry; await play(0.7, (k) => { q.faceAngle(from * 180 / Math.PI + k * 360); q.ry = from + k * Math.PI * 2; }); clap(s.hearts[i]!); for (let h = 0; h < s.hearts[i]!; h++) { puffs.add('heart', q.x - 0.3 + h * 0.3, 1.95, q.z + 0.1, 3, 0.17); sfx.pop(); await wait(0.16); } await off(q);
    }
    // And now she walks herself. Three poses, any she likes.
    if (!over()) {
      const me = w.me; me.doll.group.visible = true; await stage(me); if (!over()) {
        let left = 3; view.set({ on: 'me', left }); w.say(me, ['k-camera'], 2);
        while (left && !over()) { const k = await Promise.race([new Promise<'model' | 'wave' | 'dance' | 'cheer' | 'laugh'>((r) => { strike = r; }), play(9).then(() => 'model' as const)]); strike = null; if (over()) break; me.act(k, 1.3); view.set({ left: --left }); flash(); await wait(0.45); flash(); clap(); await wait(0.75); }
        view.set({ on: 'live' });
      }
    }
    if (!over()) { // everyone together
      const me = w.me; star = null; const all = [crew[0]!, me, crew[2]!, crew[1]!]; me.put([-0.32, -2.55]); all.forEach((q, i) => { q.doll.group.visible = true; q.put([-1.02 + i * 0.68, -2.55], 0); }); w.focus = { at: new THREE.Vector3(0, 1.3, -2.4), tall: 3.3, wide: 2.9, pitch: 8, clear: 4, ease: 7 }; sfx.star(); clap(3);
      for (let i = 0; i < 4 && !over(); i++) { all.forEach((q, k) => q.act(((['cheer', 'wave', 'dance', 'laugh'] as const)[(i + k) % 4])!, 0.95)); puffs.party(-0.9 + i * 0.6, 2.3, -2.2, 24); if (i % 2) clap(2); await wait(0.9); }
      if (!over()) { store.earn(s.coins, store.once(`runway:${t.id}`) ? 1 : 0); sfx.coin(); w.say(w.me, ['coin', 'star', 'heart'], 3); await wait(1.7); }
    }
    if (gone) return; const seen = !stop; view.set({ on: 'over' }); end(); if (seen) { ready.fill(false); plan = newPlan(plan); hang(); view.set({ plan, minis: [0, 1, 2].map(mini) }); }
    bits.later(5, leave);
  }
  const ctl: ShowCtl = {
    get: view.get, sub: view.sub,
    plan: (n) => { const old = plan; plan = { ...plan, ...n }; view.set({ plan }); if (plan.back !== old.back) hang(true); if (plan.light !== old.light) shine(true); if (n.tune !== undefined) tune(); if (plan.theme !== old.theme) { ready.fill(false); view.set({ minis: [0, 1, 2].map(mini) }); } },
    dress: (i) => {
      const q = crew[i]; if (!q) return; dressing = true; shine(false); state = 'off'; const at: Spot2 = [3.1, -1.35]; crew.forEach((o, k) => { if (k !== i) o.doll.group.visible = false; }); q.put(at, 0);
      w.sheet('style', { who: q, look: looks[i]!, start: wears[i]!, done: (o) => { if (gone) return; if (o) { wears[i] = o; ready[i] = true; sfx.sparkle(); } else void q.doll.dress(looks[i]!, wears[i]!); crew.forEach((_, k) => home(k)); view.set({ minis: [0, 1, 2].map(mini) }); bits.later(0.05, open); } } satisfies StyleCtl);
    },
    begin: () => { if (state === 'plan' && crew.length === 3) void show(); },
    cheer: (k) => { if (k === 'flash') flash(); else if (k === 'clap') clap(2); else petals(); },
    pose: (k) => { strike?.(k); },
    closed: () => { if (dressing) return; if (state === 'live') { stop = true; for (const j of jobs) j.left = 0; strike?.('model'); } else if (state === 'plan') end(); },
  };
  p.on('show', () => { if (state !== 'off' || crew.length < 3) return; sfx.sparkle(); invite(); w.me.halt(); w.me.put(SIDE, 130); tune(); open(); });

  for (let i = 0; i < 3; i++) { const q = await add(looks[i]!, wears[i]!, RUG[i]!, 0); if (!q) return; crew.push(q); home(i); }
  bits.later(1.2, () => { if (w.busy) return; crew[2]?.act('wave', 1.6); const q = crew[1]; if (q) { q.act('wave', 1.6); w.say(q, ['t-runway', '?'], 3); } });
  let chat = 14; p.each((dt) => { if (w.busy || (chat -= dt) > 0 || crew.length < 3) return; chat = 11 + Math.random() * 8; const i = Math.floor(Math.random() * 3); crew[i]!.act((['model', 'laugh', 'work'] as const)[i]!, 2.4); w.say(crew[i]!, [['w-dress', '?'], ['music', 'heart'], ['t-scissors', 'heart']][i]!, 2); });
};
export default code;
